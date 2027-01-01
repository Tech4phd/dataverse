const editQueueName = '_Dataverse Edit Requests';
const editHistoryHeaders = ['Change history 1', 'Change history 2', 'Change history 3', 'Change history 4'];
const editHeaders = ['Request ID', 'Register', 'Receipt', 'Requested by', 'Reason', 'Requested at', 'Status', 'Reviewed by', 'Reviewed at', 'Applied at', 'Edit kind',
  'Editor name', 'Editor email', 'Editor contact number', 'Requested fields', 'Approved fields',
  'Reviewer name', 'Reviewer email', ...editHistoryHeaders];

function isReceipt_(value) {
  return typeof value === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

function sheetText_(value) {
  return typeof value === 'string' && value !== '' ? "'" + value : (value ?? '');
}

function findExactRows_(sheet, column, value) {
  if (!column || sheet.getLastColumn() < column || sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, column, sheet.getLastRow() - 1, 1).createTextFinder(value)
    .matchCase(false).matchEntireCell(true).findAll().map(range => range.getRow());
}

function patientFields_(register) {
  const definitions = {
    name: /^(patient name|name of patient|name)$/i,
    sex: /^sex$/i,
    contact: /^contact\s*\(number\)/i
  };
  const fields = fieldsFor(register);
  const mapped = {};
  for (const [key, pattern] of Object.entries(definitions)) {
    const field = fields.find(item => pattern.test(item.label));
    if (field) mapped[key] = field.id;
  }
  if(register.department==='epi')Object.assign(mapped,{epiRegistration:'epiRegistration',epiRegistrationDate:'epiRegistrationDate',epiBeneficiary:'epiBeneficiary'});
  return mapped;
}

function patientLocation_(register, values) {
  const config = register.clinicalLocation;
  if (!config) return null;
  const rawIds = [...new Set([config.community, config.address, config.legacySubBlock,
    ...Object.values(config.refugee), ...Object.values(config.host)].filter(Boolean))];
  const raw = Object.fromEntries(rawIds.filter(id => values[id]).map(id => [id, values[id]]));
  if (!Object.keys(raw).length) return null;
  const upazila = values[config.host.upazila] || values[config.refugee.camp] || '';
  const camp = values[config.refugee.camp] || '';
  const mode = values[config.community] || (/^(ukhia|ukhiya|teknaf)$/i.test(upazila) ? 'HC' :
    /^(camp[ -]|kutupalong rc$|nayapara rc$)/i.test(camp) ? 'RC' : '');
  const fields = mode === 'RC' ? config.refugee : mode === 'HC' ? config.host : {};
  const data = Object.fromEntries(Object.entries(fields).map(([key, id]) => [key, values[id] || '']));
  if (mode === 'RC' && !data.subblock && config.legacySubBlock) data.subblock = values[config.legacySubBlock] || '';
  if (mode === 'HC' && !data.upazila && /^(ukhia|ukhiya|teknaf)$/i.test(upazila)) data.upazila = upazila;
  return { mode, data, raw, tab: register.tab, address: config.address && values[config.address] };
}

function copyPatientLocation_(target, previous, data) {
  const config = target.clinicalLocation;
  if (!config || !previous) return;
  if (!['RC', 'HC'].includes(previous.mode)) {
    if (target.tab === previous.tab) Object.assign(data, previous.raw);
    return;
  }
  data[config.community] = previous.mode;
  const fields = previous.mode === 'RC' ? config.refugee : config.host;
  for (const [key, id] of Object.entries(fields)) if (previous.data[key]) data[id] = previous.data[key];
  if (config.address && previous.address) data[config.address] = previous.address;
}

function patientIdentifierColumns_(register, method) {
  const id = register.clinicalIdentity;
  if (method === 'epiRegistration') return register.department==='epi'?['epiRegistration']:[];
  if (method === 'patientId') return ['patientId'];
  if (method === 'fcn') return [id.fcn];
  if (method === 'refugeeProgress') return [id.progress];
  if (method === 'nid' || method === 'birthRegistration') return [id[method], id.progress];
  if (method === 'progress') return [id.progress, id.nid, id.birthRegistration];
  const fallback = patientFields_(register)[method];
  return fallback ? [fallback] : [];
}

function patientIdentifierMatches_(register, values, method, query, location) {
  const identity = register.clinicalIdentity;
  const same = value => String(value ?? '').toLowerCase() === query.toLowerCase();
  const mode = location?.mode;
  if (method === 'refugeeProgress' || method === 'fcn') {
    return mode !== 'HC' && same(values[method === 'fcn' ? identity.fcn : identity.progress]);
  }
  if (method === 'nid' || method === 'birthRegistration') {
    const expected = method === 'nid' ? 'NID' : 'Birth registration';
    return mode !== 'RC' && (values[identity.hostType] === expected && same(values[identity[method]]) ||
      !values[identity.hostType] && same(values[identity.progress]));
  }
  return patientIdentifierColumns_(register, method).some(field => same(values[field]));
}

function patientIdentity_(register, values, mode) {
  const id = register.clinicalIdentity;
  const type = values[id.hostType];
  if (mode === 'RC' && (values[id.progress] || values[id.fcn])) {
    return { mode, progress:values[id.progress], fcn:values[id.fcn] };
  }
  if (mode === 'HC') {
    const holding = values[id.holding];
    const key = type === 'NID' ? 'nid' : type === 'Birth registration' ? 'birthRegistration' : '';
    if (key && values[id[key]]) return { mode, hostType:type, [key]:values[id[key]], holding };
    if (holding) return { mode, holding };
  }
  return null;
}

function copyPatientIdentity_(target, identity, community, data) {
  if (!identity || identity.mode !== community) return;
  const ids = target.clinicalIdentity;
  for (const key of ['progress', 'fcn', 'holding', 'hostType', 'nid', 'birthRegistration']) {
    if (identity[key]) data[ids[key]] = identity[key];
  }
}

// Authorized journey metadata is derived only from the exact selected Patient ID.
 // Do not fold separate encounters into one record or expose confidential GBV/MHPSS data.
function patientJourneyEvent_(register, record) {
  const raw=record.values[register.serviceDateField];
  const date=raw instanceof Date?Utilities.formatDate(raw,'Asia/Dhaka','yyyy-MM-dd'):String(raw||'');
  const serial=String(record.values.c1||'');
  if(!validDate(date))return null;
  return {tab:register.tab,date,serial:/^[1-9]\d{0,14}$/.test(serial)?serial:'',
    ...(register.department==='chw'&&record.values.chwReferralIssued==='Yes'&&isReceipt_(record.receipt)
      ?{referralReceipt:record.receipt}: {})};
}
function journeyLinks_(target,events) {
  const rules={...srhReferenceRules(target)};
  const fields=fieldsFor(target);
  if(fields.some(f=>f.id==='ipdAdmissionRef'))rules.ipdAdmissionRef='IPD Register';
  if(fields.some(f=>f.id==='scanuAdmissionRef'))rules.scanuAdmissionRef='SCANU Admission';
  if(fields.some(f=>f.id==='chwPreviousReferral'))rules.chwPreviousReferral='CHW Outreach and Referral';
  const links=[];
  for(const [field,source] of Object.entries(rules)){
    const list=events.filter(e=>e.tab===source&&(field==='chwPreviousReferral'?e.referralReceipt:e.serial));
    for(const e of list.slice(0,10))links.push({field,tab:e.tab,date:e.date,
      value:field==='chwPreviousReferral'?e.referralReceipt:e.serial,serial:e.serial});
  }
  return links;
}

function patientMatches_(books, method, value, readable = null) {
  const patients = new Map();
  let unlinked = false;
  for (const register of schema.registers) {
    if(register.sensitive)continue;
    if (readable && !readable(register.tab)) continue;
    const sheet = registerBook_(books, register)?.getSheetByName(register.tab);
    if (!sheet) continue;
    const fields = sheetFields_(register);
    const map = patientFields_(register);
    const rows = new Set();
    for (const id of patientIdentifierColumns_(register, method)) {
      const column = fields.findIndex(field => field.id === id);
      if (column >= 0) for (const row of findExactRows_(sheet, column + 6, value)) rows.add(row);
    }
    if (!rows.size) continue;
    const headers = headers_(register);
    const width = Math.min(headers.length, sheet.getLastColumn());
    verifyHeaders_(sheet, headers, register);
    for (const number of rows) {
      const row = sheet.getRange(number, 1, 1, width).getValues()[0];
      const record = recordFromRow_(register, row);
      if (!record.receipt || (readable && !readable(register.tab, row[2]))) continue;
      const location = patientLocation_(register, record.values);
      if (!patientIdentifierMatches_(register, record.values, method, value, location)) continue;
      if (!patientIdValid(record.values.patientId)) {
        unlinked = true;
        continue;
      }
      const time = row[1] instanceof Date ? row[1].getTime() : Date.parse(String(row[1]));
      const previous = patients.get(record.values.patientId);
      const ipdAdmissions=previous?.ipdAdmissions||[];
      const journey=previous?.journey||{total:0,events:[]};
      if(readable&&method==='patientId'){
        const event=patientJourneyEvent_(register,record);
        if(event){journey.total++;journey.events.push(event);}
      }
      if(register.ipdKind==='admission'&&Number.isSafeInteger(Number(record.values.c1))){
        const iso=v=>v instanceof Date?Utilities.formatDate(v,'Asia/Dhaka','yyyy-MM-dd'):String(v||'');
        const date=iso(record.values[register.serviceDateField]),exit=iso(record.values.ipdExitDate);
        if(validDate(date))ipdAdmissions.push({serial:String(record.values.c1),date,exit:validDate(exit)?exit:''});
      }
      const identity = patientIdentity_(register, record.values, location?.mode);
      const identityByMode = previous?.identityByMode || {};
      if (identity && (!identityByMode[identity.mode] || time >= identityByMode[identity.mode].time)) {
        identityByMode[identity.mode] = { identity, time };
      }
      const details = Object.fromEntries(Object.entries(map).map(([key, id]) => [key, record.values[id] instanceof Date?Utilities.formatDate(record.values[id],'Asia/Dhaka','yyyy-MM-dd'):String(record.values[id] || '')]));
      if (record.values.dobSource === 'Reported' && validDate(record.values.dob)) details.dob = record.values.dob;
      if (previous && previous.time > time) {
        for (const [key, value] of Object.entries(details)) if (!previous.details[key]) previous.details[key] = value;
        if (location && (!previous.location || time > previous.locationTime)) {
          previous.location = location;
          previous.locationTime = time;
        }
      } else {
        if (previous) {
          for (const [key, value] of Object.entries(previous.details)) if (!details[key]) details[key] = value;
        }
        patients.set(record.values.patientId, { id: record.values.patientId, time, details,
          location: location || previous?.location, locationTime: location ? time : previous?.locationTime, identityByMode, ipdAdmissions, journey });
      }
    }
  }
  return { patients, unlinked };
}

function lookupPatient(token, tab, method, value) {
  const operator = operator_(token, tab, 'write');
  if(schema.registers.find(r=>r.tab===tab)?.sensitive)throw Error('Coded GBV records do not use ordinary Patient Lookup.');
  if (!['patientId', 'progress', 'refugeeProgress', 'fcn', 'nid', 'birthRegistration', 'epiRegistration'].includes(method) || typeof value !== 'string') throw new Error('Invalid lookup.');
  if(method==='epiRegistration'&&schema.registers.find(r=>r.tab===tab)?.department!=='epi')throw Error('Invalid lookup.');
  value = value.trim();
  if (method === 'patientId') value = value.toUpperCase();
  if (method === 'patientId' ? !patientIdValid(value) : !/^[\p{L}\p{N}][\p{L}\p{N} ./_-]{0,79}$/u.test(value)) {
    return { error: 'Enter a complete identifier.' };
  }
  const books = clinicalBooks_(operator);
  // Identity validation still consults every workbook internally. Lookup returns
  // demographics only from records this operator is allowed to read.
  const { patients, unlinked } = patientMatches_(books, method, value, (name, owner) => {
    const rule = operator.permissions[name];
    return rule?.read === 'all' || (rule?.read === 'own' && (owner === undefined || owner === operator.userId));
  });
  if (patients.size > 12) return { error: 'Several patients share this identifier. Search by Patient ID or Progress ID instead.' };
  const target = schema.registers.find(register => register.tab === tab);
  const mapped = patientFields_(target);
  const matches = Array.from(patients.values(), ({ id, details, location, identityByMode, ipdAdmissions, journey }) => {
    const data = { patientId: id };
    for (const [key, targetId] of Object.entries(mapped)) {
      if (details[key]) data[targetId] = details[key];
    }
    copyPatientLocation_(target, location, data);
    copyPatientIdentity_(target, identityByMode[location?.mode]?.identity, location?.mode, data);
    if (details.dob) data.dob = details.dob;
    const events=(journey?.events||[]).sort((a,b)=>b.date.localeCompare(a.date)||a.tab.localeCompare(b.tab)||Number(b.serial)-Number(a.serial));
    return { id, name: details.name || '', dob: details.dob || '', data,
      ...(method==='patientId'?{journey:{total:journey?.total||0,events:events.slice(0,80).map(({tab,date,serial})=>({tab,date,serial})),links:journeyLinks_(target,events)}}:{}),
      ...(['ipd','lab'].includes(target.department)&&target.ipdKind!=='admission'?{ipdAdmissions:(ipdAdmissions||[]).sort((a,b)=>b.date.localeCompare(a.date)||Number(b.serial)-Number(a.serial)).slice(0,20)}:{}) };
  });
  return { matches, unlinked };
}

function canReviewEdits_(userId) {
  const value = PropertiesService.getScriptProperties().getProperty('EDIT_ADMIN_USERS') || '';
  return value.split(',').some(entry => entry.trim().toLowerCase() === userId);
}

function editQueue_(workbook, create = false) {
  const sheet = workbook.getSheetByName(editQueueName) || (create ? workbook.insertSheet(editQueueName) : null);
  if (sheet && create && sheet.getMaxColumns() < editHeaders.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), editHeaders.length - sheet.getMaxColumns());
  }
  if (sheet && create && !sheet.getLastRow()) {
    sheet.getRange(1, 1, 1, editHeaders.length).setValues([editHeaders]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  } else if (sheet && create && sheet.getLastColumn() < editHeaders.length) {
    const columns = sheet.getLastColumn();
    sheet.getRange(1, columns + 1, 1, editHeaders.length - columns).setValues([editHeaders.slice(columns)]);
  }
  return sheet;
}

function editRow_(sheet, number) {
  const width = Math.min(sheet.getLastColumn(), editHeaders.length - editHistoryHeaders.length);
  const [id, tab, receipt, user, reason, requestedAt, status, reviewedBy, reviewedAt, appliedAt, kind,
    editorName, editorEmail, editorPhone, requestedFields, approvedFields, reviewerName, reviewerEmail] =
    sheet.getRange(number, 1, 1, width).getDisplayValues()[0];
  return { id, tab, receipt, user, reason, requestedAt, status, reviewedBy, reviewedAt, appliedAt, kind, number,
    editorName, editorEmail, editorPhone, requestedFields: editFieldList_(requestedFields),
    approvedFields: editFieldList_(approvedFields), reviewerName, reviewerEmail };
}

function editFieldList_(value) {
  return typeof value === 'string' ? value.split(',').filter(Boolean) : [];
}

function editPerson_(input) {
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  const email = typeof input?.email === 'string' ? input.email.trim() : '';
  return name && name.length <= 120 && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? { name, email } : null;
}

function validEditFields_(register, selection) {
  const allowed = new Set(editableRecordFields(register).map(field => field.id));
  return Array.isArray(selection) && selection.length > 0 && new Set(selection).size === selection.length &&
    selection.every(id => allowed.has(id));
}

function submittedRow_(workbook, tab, receipt, userId) {
  if (!isReceipt_(receipt)) throw new Error('Invalid receipt.');
  const register = schema.registers.find(item => item.tab === tab);
  const sheet = workbook.getSheetByName(tab);
  if (!register || !sheet) throw new Error('Record not found.');
  const headers = headers_(register);
  verifyHeaders_(sheet, headers, register);
  const number = findExactRows_(sheet, 1, receipt)[0];
  if (!number) throw new Error('Record not found.');
  const row = sheet.getRange(number, 1, 1, Math.min(headers.length, sheet.getLastColumn())).getDisplayValues()[0];
  if (userId !== null && row[2] !== userId) throw new Error('Access denied for this record.');
  return { sheet, register, row, number, headers };
}

function requestRecordEdit(token, tab, receipt, reason, details) {
  operator_(token, tab, 'write');
  if (typeof reason !== 'string' || !reason.trim() || reason.length > 500) return { error: 'Enter a reason of up to 500 characters.' };
  const person = editPerson_(details);
  const phone = typeof details?.phone === 'string' ? details.phone.trim() : '';
  if (!person || !/^\+?[0-9][0-9 ()-]{5,29}$/.test(phone)) {
    return { error: 'Enter your name, email and contact number.' };
  }
  const register = schema.registers.find(item => item.tab === tab);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const operator = operator_(token, tab, 'write');
    const books = clinicalBooks_(operator);
    const workbook = clinicalBaseBook_(books,register);
    const record = submittedRow_(requiredRegisterBook_(books,register), tab, receipt, operator.userId);
    if (!validEditFields_(record.register, details.fields)) return { error: 'Select the specific fields you want to edit.' };
    const queue = editQueue_(workbook, true);
    const current = findExactRows_(queue, 3, receipt).map(number => editRow_(queue, number))
      .find(item => item.tab === tab && item.user === operator.userId && ['Pending', 'Approved'].includes(item.status) && item.requestedFields.length);
    if (current) return { status: current.status };
    queue.appendRow([Utilities.getUuid(), sheetText_(tab), record.row[0], operator.userId, sheetText_(reason.trim()), new Date(), 'Pending', '', '', '', '',
      sheetText_(person.name), sheetText_(person.email), sheetText_(phone), details.fields.join(',')]);
    SpreadsheetApp.flush();
    return { status: 'Pending' };
  } finally {
    lock.releaseLock();
  }
}

function editWorkbooks_(books) {
  const workbooks = books.editScope === 'iycf' ? [books.iycf] :
    books.editScope === 'general' ? [books.general, books.emergency, books.ipd, books.srh, books.epi, books.lab, books.scanu, books.rehab, books.chw] : [books.general, books.iycf, books.emergency, books.ipd, books.srh, books.epi, books.lab, books.scanu, books.rehab, books.chw];
  return [...new Set(workbooks.filter(Boolean))];
}

function findEditRequest_(books, id) {
  for (const workbook of editWorkbooks_(books)) {
    const queue = editQueue_(workbook);
    const number = queue && findExactRows_(queue, 1, id)[0];
    if (number) return { workbook, queue, number };
  }
  throw new Error('Request not found.');
}

function listEditRequests(token, review, before) {
  const operator = operator_(token, null, review === true ? 'edit-review' : 'edit-own');
  const workbooks = editWorkbooks_(clinicalBooks_(operator));
  const cursor = typeof before === 'number' ? {book:0, row:before} : before;
  if (cursor !== null && (!Number.isSafeInteger(cursor?.book) || cursor.book < 0 ||
      (cursor.row !== null && (!Number.isSafeInteger(cursor.row) || cursor.row < 2)))) {
    throw new Error('Invalid page.');
  }
  const requests = [];
  for (let book = cursor?.book ?? 0; book < workbooks.length; book++) {
    const queue = editQueue_(workbooks[book]);
    if (!queue || queue.getLastRow() < 2) continue;
    const end = Math.min((book === cursor?.book && cursor.row) || queue.getLastRow(), queue.getLastRow());
    const start = Math.max(2, end - 49);
    for (let row = end; row >= start; row--) {
      const item = editRow_(queue, row);
      if ((review === true && (!operator.managedRole || operator.permissions[item.tab]?.read==='all') && (!schema.registers.find(r=>r.tab===item.tab)?.sensitive||operator.permissions[item.tab]?.read==='all')) || (review !== true && item.user === operator.userId && operator.permissions[item.tab]?.write)) requests.push(item);
    }
    if (start > 2) return { requests, next: {book, row:start - 1} };
  }
  return { requests, next: null };
}

function reviewRecordEdit(token, id, decision, details) {
  operator_(token, null, 'edit-review');
  if (!isReceipt_(id) || !['Approved', 'Rejected'].includes(decision)) throw new Error('Invalid decision.');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const operator = operator_(token, null, 'edit-review');
    const books = clinicalBooks_(operator);
    const { workbook: workspace, queue, number } = findEditRequest_(books, id);
    const request = editRow_(queue, number);
    if ((operator.managedRole||schema.registers.find(r=>r.tab===request.tab)?.sensitive) && operator.permissions[request.tab]?.read!=='all') throw new Error('Access denied for this register.');
    if (request.user === operator.userId) throw new Error('A different administrator must review this request.');
    if (request.status === decision) return { status: decision };
    if (request.status !== 'Pending') throw new Error('Request already reviewed.');
    const person = editPerson_(details);
    if (!person) return { error: 'Enter the reviewer name and email.' };
    let approved = [];
    if (decision === 'Approved') {
      const target = schema.registers.find(item=>item.tab===request.tab);
      const { register } = submittedRow_(requiredRegisterBook_(books,target), request.tab, request.receipt, request.user);
      approved = details.fields;
      if (!validEditFields_(register, approved) || !approved.every(field => request.requestedFields.includes(field))) {
        return { error: 'Approve at least one requested field. Older requests without fields need to be resubmitted.' };
      }
    }
    editQueue_(workspace, true);
    const audit = queue.getRange(number, 7, 1, editHeaders.length - editHistoryHeaders.length - 6);
    const values = audit.getValues()[0];
    values.splice(0, 3, decision, operator.userId, new Date());
    values.splice(9, 3, approved.join(','), sheetText_(person.name), sheetText_(person.email));
    // Preserve existing editor details as literal text when writing the decision.
    for (const index of [5, 6, 7, 8]) values[index] = sheetText_(values[index]);
    audit.setValues([values]);
    SpreadsheetApp.flush();
    return { status: decision };
  } finally {
    lock.releaseLock();
  }
}

function approvedEdit_(token, id) {
  const operator = operator_(token, null, 'edit-own');
  if (!isReceipt_(id)) throw new Error('Invalid edit request.');
  const books = clinicalBooks_(operator);
  const { workbook, queue, number } = findEditRequest_(books, id);
  const request = editRow_(queue, number);
  if (request.user !== operator.userId || !operator.permissions[request.tab]?.write ||
      !['Approved', 'Applied'].includes(request.status)) throw new Error('Edit approval required.');
  const direct = request.kind === 'Admin';
  if (!direct && !request.approvedFields.length) throw new Error('Submit a new request with specific fields.');
  if (direct && !operator.admin) throw new Error('Administrator access required.');
  const target = schema.registers.find(item=>item.tab===request.tab);
  const record = submittedRow_(requiredRegisterBook_(books,target), request.tab, request.receipt, direct ? null : operator.userId);
  return { queue, request, record, workbook, books };
}

function openApprovedEdit(token, id) {
  const { request, record } = approvedEdit_(token, id);
  if (request.status !== 'Approved') throw new Error('Edit approval already used.');
  return editPayload_(request, record);
}

function editPayload_(request, record) {
  const values = recordFromRow_(record.register, record.row).values;
  return { id: request.id, tab: request.tab, receipt: request.receipt,
    revision: values.lastEditRequest, direct: request.kind === 'Admin', approvedFields: request.approvedFields, values };
}

function openAdminEdit(token, tab, receipt) {
  operator_(token, tab, 'admin-edit');
  const register = schema.registers.find(item => item.tab === tab);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const operator = operator_(token, tab, 'admin-edit');
    const books = clinicalBooks_(operator);
    const workbook = clinicalBaseBook_(books,register);
    const record = submittedRow_(requiredRegisterBook_(books,register), tab, receipt, null);
    const queue = editQueue_(workbook, true);
    const current = findExactRows_(queue, 3, receipt).map(number => editRow_(queue, number))
      .find(item => item.kind === 'Admin' && item.tab === tab && item.user === operator.userId && item.status === 'Approved');
    if (current) return editPayload_(current, record);
    const id = Utilities.getUuid();
    const now = new Date();
    queue.appendRow([id, sheetText_(tab), record.row[0], operator.userId, 'Direct administrator edit',
      now, 'Approved', operator.userId, now, '', 'Admin']);
    SpreadsheetApp.flush();
    return editPayload_({ id, tab, receipt: record.row[0], kind: 'Admin' }, record);
  } finally {
    lock.releaseLock();
  }
}

function scopedEditResult_(register, original, input, approved, today) {
  if (!validEditFields_(register, approved)) return { error: 'The approved field list is invalid.' };
  const scope = new Set(approved);
  const ageId = register.ageField;
  const ageUnit = ageId + 'unit';
  const allowedInputs = new Set(approved);
  if (scope.has(ageId)) allowedInputs.add(ageUnit);
  if (scope.has('dob')) allowedInputs.add('dobMode');
  if (Object.keys(input).some(key => !allowedInputs.has(key))) {
    return { error: 'Only approved fields may be changed.' };
  }
  const age = /^(\d+) (years|months|days)$/.exec(original[ageId]);
  const existing = { ...original, [ageId]: age?.[1] ?? original[ageId], [ageUnit]: age?.[2] ?? 'years',
    dobMode: original.dobSource === 'Estimated from age' ? 'age' : 'reported' };
  const baseline = checkRecord(register, existing, today);
  const result = checkRecord(register, { ...existing, ...input }, today);
  const errors = Object.fromEntries(Object.entries(result.errors).filter(([field, message]) =>
    scope.has(field) || baseline.errors[field] !== message));
  if (Object.keys(errors).length) return { errors };
  const comparable = value => String(value ?? '');
  const changedDependency = editableRecordFields(register).find(field => !scope.has(field.id) &&
    comparable(baseline.values[field.id]) !== comparable(result.values[field.id]));
  if (changedDependency) return { error: 'This edit also affects ' + (changedDependency.displayLabel || changedDependency.label) +
    '. Ask the administrator to approve that field as well.' };
  const values = { ...original };
  for (const field of scope) {
    if (Object.prototype.hasOwnProperty.call(input, field) ||
        comparable(baseline.values[field]) !== comparable(result.values[field])) values[field] = result.values[field] ?? '';
  }
  if (scope.has('dob') || scope.has(ageId)) {
    values.dobSource = (values.dob && result.values.dobSource) || original.dobSource;
  }
  for (const field of fieldsFor(register)) {
    if (field.derivedFrom?.some(id => scope.has(id))) values[field.id] = result.values[field.id] ?? '';
  }
  if (register.tab === 'NCD' && (scope.has('c43') || scope.has('c44'))) values.c45 = result.values.c45 ?? '';
  return { values, warnings: result.warnings };
}

function editHistoryColumn_() {
  return editHeaders.length - editHistoryHeaders.length + 1;
}

function writeEditHistory_(queue, request, fields, original, values, updated) {
  const changes = fields.filter(field => field.id !== 'lastEditRequest' && updated.has(field.id))
    .flatMap(field => {
      const before = String(original[field.id] ?? '');
      const after = String(values[field.id] ?? '');
      return before === after ? [] : [{ field: field.id, before, after }];
    });
  const json = JSON.stringify({ at: new Date().toISOString(), changes, reason:request.correctionReason })
    .replace(/[\uD800-\uDFFF]/g, character => '\\u' + character.charCodeAt(0).toString(16));
  const size = 40000;
  if (json.length > size * editHistoryHeaders.length) throw new Error('The edit history is too large to save.');
  const chunks = editHistoryHeaders.map((_, i) => sheetText_(json.slice(i * size, (i + 1) * size)));
  queue.getRange(request.number, editHistoryColumn_(), 1, chunks.length).setValues([chunks]);
  SpreadsheetApp.flush();
}

function markEditApplied_(queue, number) {
  queue.getRange(number, 10).setValue(new Date());
  queue.getRange(number, 7).setValue('Applied');
  SpreadsheetApp.flush();
}

function editRecordHistory(token, tab, receipt) {
  const operator = operator_(token, tab, 'admin-edit');
  const register = schema.registers.find(item => item.tab === tab);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const books = clinicalBooks_(operator);
    const workbook = clinicalBaseBook_(books,register);
    const record = submittedRow_(requiredRegisterBook_(books,register), tab, receipt, null);
    const queue = editQueue_(workbook);
    if (!queue) return { fields: [], legacy: false };
    const latest = recordFromRow_(record.register, record.row).values.lastEditRequest;
    const historyWidth = Math.min(editHistoryHeaders.length,
      Math.max(0, queue.getLastColumn() - editHistoryColumn_() + 1));
    const groups = new Map();
    const labels = new Map(sheetFields_(record.register).map(field => [field.id, field.displayLabel || field.label]));
    let legacy = false;
    for (const number of findExactRows_(queue, 3, receipt)) {
      const request = editRow_(queue, number);
      if (request.tab !== tab || (request.status !== 'Applied' && request.id !== latest)) continue;
      const json = historyWidth ? queue.getRange(number, editHistoryColumn_(), 1, historyWidth).getDisplayValues()[0].join('') : '';
      if (!json) {
        legacy = true;
        continue;
      }
      const entry = JSON.parse(json);
      for (const change of entry.changes) {
        if (!groups.has(change.field)) groups.set(change.field, []);
        groups.get(change.field).push({ before: change.before, after: change.after, at: entry.at,
          reason:entry.reason||request.reason||'',editor: request.editorName || request.user });
      }
    }
    return { fields: [...groups].map(([id, changes]) => ({ id, label: labels.get(id) || id,
      count: changes.length, changes: changes.sort((a, b) => b.at.localeCompare(a.at)) })), legacy };
  } finally {
    lock.releaseLock();
  }
}

function saveApprovedEdit(token,id,input,revision){return dvSaveEdit_(token,id,input,revision,null);}
function dvSaveEdit_(token, id, input, revision, guard) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const { queue, request, record, workbook, books } = approvedEdit_(token, id);
    const { register, sheet, number, row } = record;
    const fields = sheetFields_(register);
    const original = recordFromRow_(register, row).values;
    if (request.status === 'Applied' || original.lastEditRequest === id) {
      if (request.status !== 'Applied') markEditApplied_(queue, request.number);
      return { ok: true, id: request.receipt, serial: row[5], patientId: original.patientId,...(register.tab==='Lab Blood Transfusion Issue'?{monthlySerial:original.labMonthlySerial}:{}) };
    }
    if ((revision ?? '') !== original.lastEditRequest) {
      return { error: 'This record changed while it was open. Reopen the edit to load the latest values.' };
    }
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid record.');
    const today = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd');
    const direct = request.kind === 'Admin';
    const result = direct ? checkRecord(register, { ...input, patientId: original.patientId }, today) :
      scopedEditResult_(register, original, input, request.approvedFields, today);
    if (result.error) return { error: result.error };
    const errors = result.errors || {};
    if (direct && !original.patientId) delete errors.patientId;
    // Existing pre-upgrade rows are deliberately unallocated until an authorized
    // correction establishes the actual facility; never erase a verified site.
    if(original.serviceFacility&&!result.values.serviceFacility)errors.serviceFacility='A recorded service facility cannot be cleared.';
    for(const f of fieldsFor(register).filter(f=>f.calculation==='serviceFacilityMirror'))
      if(!result.values.serviceFacility)result.values[f.id]=original[f.id]||'';
    if (Object.keys(errors).length) return { errors };
    if(typeof dashboardCheckPeriod_==='function')dashboardCheckPeriod_(register,original[register.serviceDateField],result.values[register.serviceDateField]);
    const identityFields = [...Object.values(register.clinicalIdentity), register.clinicalLocation?.community];
    const conflict = (direct || request.approvedFields.some(field => identityFields.includes(field))) && patientIdentifierConflict_(books, register, result.values, original.patientId, request.kind === 'Admin' && !original.patientId);
    if (conflict) return { errors: conflict };
    const serial = sheet.getRange(number, 6).getValue();
    const ipdConflict=ipdEditRelations_(books,register,{...result.values,patientId:original.patientId},request.receipt,serial);
    if(ipdConflict)return {errors:ipdConflict};
    const srhConflict=srhEditRelations_(books,register,{...result.values,patientId:original.patientId},request.receipt,serial);
    if(srhConflict)return {errors:srhConflict};
    const epiConflict=epiEditRelations_(books,register,{...result.values,patientId:original.patientId},request.receipt);
    if(epiConflict)return {errors:epiConflict};
    const scanuConflict=scanuEditRelations_(books,register,{...result.values,patientId:original.patientId},request.receipt,serial);
    if(scanuConflict)return {errors:scanuConflict};
    const rehabConflict=rehabEditRelations_(books,register,{...result.values,patientId:original.patientId},request.receipt);
    if(rehabConflict)return {errors:rehabConflict};
    if(register.department==='chw'){const index=entryIndex_(books,register),v=visitSummary(register,{...result.values,patientId:original.patientId});const issue=chwReferralIssue(v,index);if(issue)return {errors:issue};const linked=(index.snapshot.tables[register.tab]?.visits||[]).filter(x=>x.chwPreviousReferral===request.receipt);if(linked.some(x=>v.chwReferralIssued!=='Yes'||x.date<v.date||x.chwReceivedDate&&x.chwReceivedDate<v.date))return {errors:{chwReferralIssued:'A saved follow-up links this referral. Preserve the documented referral and chronology.'}};if(v.chwReferralIssued==='Yes'&&v.chwReferralSlip&&(index.snapshot.tables[register.tab]?.visits||[]).some(x=>x.receipt!==request.receipt&&x.chwReferralIssued==='Yes'&&x.chwReferralSlip===v.chwReferralSlip&&x.chwReferralDestination===v.chwReferralDestination&&x.chwFacility===v.chwFacility))return {errors:{chwReferralSlip:'Referral slip and destination already used.'}};}
    const labConflict=labEditRelations_(books,register,{...result.values,patientId:original.patientId},request.receipt);
    if(labConflict)return {errors:labConflict};
    if(register.tab==='Lab Blood Transfusion Issue')result.values.labMonthlySerial=original.labMonthlySerial;
    ensureRegisterHeaders_(sheet, register);
    const serialKey = sheet.getRange(number, 5).getValue();
    const identity = register.clinicalIdentity;
    const community = register.clinicalLocation?.community;
    if (direct && register.clinicalLocation && (input[community] || '') === original[community] &&
        !Object.prototype.hasOwnProperty.call(input, identity.holding) && original[identity.holding]) {
      result.values[identity.holding] = original[identity.holding];
    }
    if (direct && register.clinicalLocation && (input[community] || '') === original[community] && input[community] !== 'RC') {
      const legacyFields = [identity.progress, identity.fcn];
      if (!Object.prototype.hasOwnProperty.call(input, identity.hostType)) {
        legacyFields.push(identity.hostType, identity.nid, identity.birthRegistration);
      }
      for (const field of legacyFields) {
        if (!Object.prototype.hasOwnProperty.call(input, field) && original[field]) result.values[field] = original[field];
      }
    }
    Object.assign(result.values, { c1: serial, patientId: original.patientId, lastEditRequest: id, entrySignature: original.entrySignature });
    if(guard){
      const permitted=new Set([guard.field,...fields.filter(f=>f.type==='calculated'&&f.derivedFrom?.includes(guard.field)).map(f=>f.id)]);
      if(!direct||result.values[guard.field]!==guard.value||fields.some(f=>f.id!=='lastEditRequest'&&!permitted.has(f.id)&&String(original[f.id]??'')!==String(result.values[f.id]??'')))return {error:'Additional fields would change. Review this row in its original form.'};
      request.correctionReason=guard.reason;
    }
    const currentFields = direct ? null : sheet.getRange(number, 6, 1, fields.length);
    const preserved = currentFields?.getValues()[0];
    const formulas = currentFields?.getFormulas()[0];
    const updated = new Set([...request.approvedFields, 'lastEditRequest']);
    if (updated.has('dob') || updated.has(register.ageField)) updated.add('dobSource');
    for (const field of fields) {
      if (field.derivedFrom?.some(id => updated.has(id))) updated.add(field.id);
    }
    if (register.tab === 'NCD' && (updated.has('c43') || updated.has('c44'))) updated.add('c45');
    const update = [sheetText_(result.warnings.join(' | ')), sheetText_(serialKey),
      ...fields.map((field, index) => direct || updated.has(field.id)
        ? sheetText_(result.values[field.id]) : formulas[index] || sheetText_(preserved[index]))];
    editQueue_(workbook, true);
    if (original.lastEditRequest) {
      const previousNumber = findExactRows_(queue, 1, original.lastEditRequest)[0];
      const previous = previousNumber && editRow_(queue, previousNumber);
      if (previous && previous.status === 'Approved' && previous.tab === request.tab &&
          previous.receipt === request.receipt) markEditApplied_(queue, previousNumber);
    }
    const changedFields = direct ? new Set(fields.map(field => field.id)) : updated;
    writeEditHistory_(queue, request, fields, original, result.values, changedFields);
    const masterPrior=typeof masterBeforeWrite_==='function'?masterBeforeWrite_(register):null;
    clinicalEditRevision_(books,register,true);
    try {
      sheet.getRange(number, 4, 1, update.length).setValues([update]);
      SpreadsheetApp.flush();
    } finally {
      if (register.department==='iycf') clinicalEditRevision_(books,register,false);
    }
    const masterSync=typeof masterMirrorCommitted_==='function'?masterMirrorCommitted_(register,sheet,number,1,fields.length+5,false,masterPrior):undefined;
    markEditApplied_(queue, request.number);
    if(typeof liveAuditRecord_==='function'){
      const actualChanges=fields.filter(field=>field.id!=='lastEditRequest'&&changedFields.has(field.id)&&String(original[field.id]??'')!==String(result.values[field.id]??'')).map(field=>field.id);
      liveAuditRecord_({userId:request.user,iycfBridge:!books.general&&register.department==='iycf'},'record edited',register,1,[request.receipt],actualChanges);
    }
    return { ok: true, id: request.receipt, serial: row[5], patientId: original.patientId,masterSync,...(register.tab==='Lab Blood Transfusion Issue'?{monthlySerial:original.labMonthlySerial}:{}) };
  } finally {
    lock.releaseLock();
  }
}

function patientIdentifierConflict_(books, register, values, patientId, allowUnlinked = false) {
  if(register.sensitive){
    const index=entryIndex_(books,register),matches=index.byKey.get(entryIdentity(register,values))||[];
    return matches.some(v=>v.patient!==patientId)?{c3:'This confidential client code is already linked to another coded GBV record.'}:null;
  }
  const identity = register.clinicalIdentity;
  const mode = values[register.clinicalLocation.community];
  const type = values[identity.hostType];
  const method = mode === 'RC' ? 'refugeeProgress' : type === 'NID' ? 'nid' : type === 'Birth registration' ? 'birthRegistration' : 'progress';
  const field = method === 'nid' || method === 'birthRegistration' ? identity[method] : identity.progress;
  const identifier = values[field];
  if (!identifier) return null;
  const { patients, unlinked } = patientMatches_(books, method, identifier);
  if (Array.from(patients.keys()).some(id => id !== patientId)) {
    return { [field]: 'This identifier belongs to an existing Patient ID. Use Patient Lookup to link the visit.' };
  }
  if (unlinked && !patientId && !allowUnlinked) return { [field]: 'A historical record uses this identifier without a Patient ID. Ask the administrator to link it before creating a patient.' };
  return null;
}
