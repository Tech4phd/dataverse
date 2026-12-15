const editQueueName = '_Dataverse Edit Requests';
const editHeaders = ['Request ID', 'Register', 'Receipt', 'Requested by', 'Reason', 'Requested at', 'Status', 'Reviewed by', 'Reviewed at', 'Applied at', 'Edit kind'];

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
  if (mode === 'RC' && (values[id.progress] || values[id.fcn] || values[id.holding])) {
    return { mode, progress:values[id.progress], fcn:values[id.fcn], holding:values[id.fcn] ? '' : values[id.holding] };
  }
  if (mode === 'HC' && ['NID', 'Birth registration'].includes(type)) {
    const key = type === 'NID' ? 'nid' : 'birthRegistration';
    if (values[id[key]]) return { mode, hostType:type, [key]:values[id[key]] };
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

function patientMatches_(workbook, method, value) {
  const patients = new Map();
  let unlinked = false;
  for (const register of schema.registers) {
    const sheet = workbook.getSheetByName(register.tab);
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
      if (!record.receipt) continue;
      const location = patientLocation_(register, record.values);
      if (!patientIdentifierMatches_(register, record.values, method, value, location)) continue;
      if (!patientIdValid(record.values.patientId)) {
        unlinked = true;
        continue;
      }
      const time = row[1] instanceof Date ? row[1].getTime() : Date.parse(String(row[1]));
      const previous = patients.get(record.values.patientId);
      const identity = patientIdentity_(register, record.values, location?.mode);
      const identityByMode = previous?.identityByMode || {};
      if (identity && (!identityByMode[identity.mode] || time >= identityByMode[identity.mode].time)) {
        identityByMode[identity.mode] = { identity, time };
      }
      const details = Object.fromEntries(Object.entries(map).map(([key, id]) => [key, String(record.values[id] || '')]));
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
          location: location || previous?.location, locationTime: location ? time : previous?.locationTime, identityByMode });
      }
    }
  }
  return { patients, unlinked };
}

function lookupPatient(token, tab, method, value) {
  const operator = operator_(token, tab, 'write');
  if (!['patientId', 'progress', 'refugeeProgress', 'fcn', 'nid', 'birthRegistration'].includes(method) || typeof value !== 'string') throw new Error('Invalid lookup.');
  value = value.trim();
  if (method === 'patientId') value = value.toUpperCase();
  if (method === 'patientId' ? !patientIdValid(value) : !/^[\p{L}\p{N}][\p{L}\p{N} ./-]{0,79}$/u.test(value)) {
    return { error: 'Enter a complete identifier.' };
  }
  const workbook = SpreadsheetApp.openById(operator.spreadsheetId);
  const { patients, unlinked } = patientMatches_(workbook, method, value);
  if (patients.size > 12) return { error: 'Several patients share this identifier. Search by Patient ID or Progress ID instead.' };
  const target = schema.registers.find(register => register.tab === tab);
  const mapped = patientFields_(target);
  const matches = Array.from(patients.values(), ({ id, details, location, identityByMode }) => {
    const data = { patientId: id };
    for (const [key, targetId] of Object.entries(mapped)) {
      if (details[key]) data[targetId] = details[key];
    }
    copyPatientLocation_(target, location, data);
    copyPatientIdentity_(target, identityByMode[location?.mode]?.identity, location?.mode, data);
    if (details.dob) data.dob = details.dob;
    return { id, name: details.name || '', dob: details.dob || '', data };
  });
  return { matches, unlinked };
}

function canReviewEdits_(userId) {
  const value = PropertiesService.getScriptProperties().getProperty('EDIT_ADMIN_USERS') || '';
  return value.split(',').some(entry => entry.trim().toLowerCase() === userId);
}

function editQueue_(workbook, create = false) {
  const sheet = workbook.getSheetByName(editQueueName) || (create ? workbook.insertSheet(editQueueName) : null);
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
  const values = sheet.getRange(number, 1, 1, editHeaders.length).getDisplayValues()[0];
  const [id, tab, receipt, user, reason, requestedAt, status, reviewedBy, reviewedAt, appliedAt, kind] = values;
  return { id, tab, receipt, user, reason, requestedAt, status, reviewedBy, reviewedAt, appliedAt, kind, number };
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

function requestRecordEdit(token, tab, receipt, reason) {
  const operator = operator_(token, tab, 'write');
  if (typeof reason !== 'string' || !reason.trim() || reason.length > 500) return { error: 'Enter a reason of up to 500 characters.' };
  const workbook = SpreadsheetApp.openById(operator.spreadsheetId);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const record = submittedRow_(workbook, tab, receipt, operator.userId);
    const queue = editQueue_(workbook, true);
    const current = findExactRows_(queue, 3, receipt).map(number => editRow_(queue, number))
      .find(item => item.tab === tab && item.user === operator.userId && ['Pending', 'Approved'].includes(item.status));
    if (current) return { status: current.status };
    queue.appendRow([Utilities.getUuid(), sheetText_(tab), record.row[0], operator.userId, sheetText_(reason.trim()), new Date(), 'Pending']);
    SpreadsheetApp.flush();
    return { status: 'Pending' };
  } finally {
    lock.releaseLock();
  }
}

function listEditRequests(token, review, before) {
  const operator = operator_(token, null, review === true ? 'edit-review' : 'edit-own');
  const queue = editQueue_(SpreadsheetApp.openById(operator.spreadsheetId));
  if (!queue || queue.getLastRow() < 2) return { requests: [], next: null };
  if (before !== null && (!Number.isSafeInteger(before) || before < 2)) throw new Error('Invalid page.');
  const end = Math.min(before ?? queue.getLastRow(), queue.getLastRow());
  const start = Math.max(2, end - 49);
  const requests = [];
  for (let row = end; row >= start; row--) {
    const item = editRow_(queue, row);
    if (review === true || (item.user === operator.userId && operator.permissions[item.tab]?.write)) requests.push(item);
  }
  return { requests, next: start > 2 ? start - 1 : null };
}

function reviewRecordEdit(token, id, decision) {
  const operator = operator_(token, null, 'edit-review');
  if (!isReceipt_(id) || !['Approved', 'Rejected'].includes(decision)) throw new Error('Invalid decision.');
  const workspace = SpreadsheetApp.openById(operator.spreadsheetId);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const queue = editQueue_(workspace);
    const number = queue && findExactRows_(queue, 1, id)[0];
    if (!number) throw new Error('Request not found.');
    const request = editRow_(queue, number);
    if (request.user === operator.userId) throw new Error('A different administrator must review this request.');
    if (request.status === decision) return { status: decision };
    if (request.status !== 'Pending') throw new Error('Request already reviewed.');
    if (decision === 'Approved') submittedRow_(workspace, request.tab, request.receipt, request.user);
    queue.getRange(number, 7, 1, 3).setValues([[decision, operator.userId, new Date()]]);
    SpreadsheetApp.flush();
    return { status: decision };
  } finally {
    lock.releaseLock();
  }
}

function approvedEdit_(token, id) {
  const operator = operator_(token, null, 'edit-own');
  if (!isReceipt_(id)) throw new Error('Invalid edit request.');
  const workbook = SpreadsheetApp.openById(operator.spreadsheetId);
  const queue = editQueue_(workbook);
  const number = queue && findExactRows_(queue, 1, id)[0];
  if (!number) throw new Error('Request not found.');
  const request = editRow_(queue, number);
  if (request.user !== operator.userId || !operator.permissions[request.tab]?.write ||
      !['Approved', 'Applied'].includes(request.status)) throw new Error('Edit approval required.');
  const direct = request.kind === 'Admin';
  if (direct && !operator.admin) throw new Error('Administrator access required.');
  const record = submittedRow_(workbook, request.tab, request.receipt, direct ? null : operator.userId);
  return { queue, request, record, workbook };
}

function openApprovedEdit(token, id) {
  const { request, record } = approvedEdit_(token, id);
  if (request.status !== 'Approved') throw new Error('Edit approval already used.');
  return editPayload_(request, record);
}

function editPayload_(request, record) {
  const values = recordFromRow_(record.register, record.row).values;
  return { id: request.id, tab: request.tab, receipt: request.receipt,
    revision: values.lastEditRequest, direct: request.kind === 'Admin', values };
}

function openAdminEdit(token, tab, receipt) {
  const operator = operator_(token, tab, 'admin-edit');
  const workbook = SpreadsheetApp.openById(operator.spreadsheetId);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const record = submittedRow_(workbook, tab, receipt, null);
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

function saveApprovedEdit(token, id, input, revision) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const { queue, request, record, workbook } = approvedEdit_(token, id);
    const { register, sheet, number, row } = record;
    const fields = sheetFields_(register);
    const original = recordFromRow_(register, row).values;
    if (request.status === 'Applied' || original.lastEditRequest === id) {
      if (request.status !== 'Applied') {
        queue.getRange(request.number, 7).setValue('Applied');
        queue.getRange(request.number, 10).setValue(new Date());
        SpreadsheetApp.flush();
      }
      return { ok: true, id: request.receipt, serial: row[5], patientId: original.patientId };
    }
    if ((revision ?? '') !== original.lastEditRequest) {
      return { error: 'This record changed while it was open. Reopen the edit to load the latest values.' };
    }
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid record.');
    const today = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd');
    const result = checkRecord(register, { ...input, patientId: original.patientId }, today);
    if (request.kind === 'Admin' && !original.patientId) delete result.errors.patientId;
    if (Object.keys(result.errors).length) return { errors: result.errors };
    const conflict = patientIdentifierConflict_(workbook, register, result.values, original.patientId, request.kind === 'Admin' && !original.patientId);
    if (conflict) return { errors: conflict };
    ensureRegisterHeaders_(sheet, register);
    const serial = sheet.getRange(number, 6).getValue();
    const serialKey = sheet.getRange(number, 5).getValue();
    const identity = register.clinicalIdentity;
    const community = register.clinicalLocation.community;
    if (input[community] === 'RC' && original[community] === 'RC' && !result.values[identity.fcn] &&
        !Object.prototype.hasOwnProperty.call(input, identity.holding) && original[identity.holding]) {
      result.values[identity.holding] = original[identity.holding];
    }
    if ((input[community] || '') === original[community] && input[community] !== 'RC') {
      const legacyFields = [identity.progress, identity.fcn];
      if (!Object.prototype.hasOwnProperty.call(input, identity.hostType)) {
        legacyFields.push(identity.hostType, identity.nid, identity.birthRegistration);
      }
      for (const field of legacyFields) {
        if (!Object.prototype.hasOwnProperty.call(input, field) && original[field]) result.values[field] = original[field];
      }
    }
    Object.assign(result.values, { c1: serial, patientId: original.patientId, lastEditRequest: id });
    const update = [sheetText_(result.warnings.join(' | ')), sheetText_(serialKey),
      ...fields.map(field => sheetText_(result.values[field.id]))];
    sheet.getRange(number, 4, 1, update.length).setValues([update]);
    SpreadsheetApp.flush();
    queue.getRange(request.number, 7).setValue('Applied');
    queue.getRange(request.number, 10).setValue(new Date());
    SpreadsheetApp.flush();
    return { ok: true, id: request.receipt, serial: row[5], patientId: original.patientId };
  } finally {
    lock.releaseLock();
  }
}

function patientIdentifierConflict_(workbook, register, values, patientId, allowUnlinked = false) {
  const identity = register.clinicalIdentity;
  const mode = values[register.clinicalLocation.community];
  const type = values[identity.hostType];
  const method = mode === 'RC' ? 'refugeeProgress' : type === 'NID' ? 'nid' : type === 'Birth registration' ? 'birthRegistration' : 'progress';
  const field = method === 'nid' || method === 'birthRegistration' ? identity[method] : identity.progress;
  const identifier = values[field];
  if (!identifier) return null;
  const { patients, unlinked } = patientMatches_(workbook, method, identifier);
  if (Array.from(patients.keys()).some(id => id !== patientId)) {
    return { [field]: 'This identifier belongs to an existing Patient ID. Use Patient Lookup to link the visit.' };
  }
  if (unlinked && !patientId && !allowUnlinked) return { [field]: 'A historical record uses this identifier without a Patient ID. Ask the administrator to link it before creating a patient.' };
  return null;
}
