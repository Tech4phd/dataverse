// All new clinical visits use the main deployment's script lock, including IYCF-E.
// Cache only a rebuildable projection. The register rows remain authoritative.
const entryIndexVersion_ = 'clinical-index-v5';
const entryEpochTab_ = '_Dataverse IYCF revision';
const entryErrors_ = [
  'Clinical identity check unavailable. The main deployment needs access to all three clinical workbooks.',
  'Update the main Dataverse deployment and reload the register before submitting.',
  'The register changed. Please validate again.',
  'The clinical register is busy. Retry with the same receipt.',
  'The destination workbook has reached its Google Sheets cell capacity. Keep the batch and ask the administrator to allocate more capacity.'
];

function clearEntryIndex_() {
  PropertiesService.getScriptProperties().setProperty('CLINICAL_INDEX_EPOCH',Utilities.getUuid());
}

// IYCF edits run in a different Apps Script project. Publish the revision in the
// IYCF workbook, where it is visible to both projects.
function clinicalEditRevision_(books, register, busy) {
  if (register.department !== 'iycf') { clearEntryIndex_(); return; }
  const home = books.iycf;
  let stamp = home.getSheetByName(entryEpochTab_);
  if (!stamp) { stamp = home.insertSheet(entryEpochTab_); stamp.hideSheet(); }
  stamp.getRange(1,1).setValue((busy ? 'editing:'+Date.now()+':' : '') + Utilities.getUuid());
  SpreadsheetApp.flush();
}

function entryEpoch_(books) {
  const remote = books.iycf.getSheetByName(entryEpochTab_)?.getRange(1,1).getValue() || '';
  if (String(remote).startsWith('editing:') && Date.now()-Number(remote.split(':')[1])<420000) throw new Error(entryErrors_[2]);
  return [entryIndexVersion_, books.general.getId(), books.iycf.getId(), books.emergency.getId(), PropertiesService.getScriptProperties().getProperty('CLINICAL_INDEX_EPOCH') || '0', remote].join('/');
}

// Bound key length and remove superseded projections. Thousands of small
// requests should not leave hundreds of near-identical cache generations alive.
function indexCacheKey_(epoch) { return 'clinical:' + digest_(epoch); }

function discardIndexCache_(epoch) {
  try {
    const cache = CacheService.getScriptCache(), key = indexCacheKey_(epoch);
    const previous = JSON.parse(cache.get(key) || 'null');
    cache.removeAll([key, ...(Array.isArray(previous?.parts) ? previous.parts : [])]);
  } catch { /* A cache is never authoritative. */ }
}

function indexCacheRead_(epoch) {
  try {
    const cache = CacheService.getScriptCache(), key = indexCacheKey_(epoch);
    const head = JSON.parse(cache.get(key) || 'null');
    if (!head || Date.now()-head.built >= 300000 || !Array.isArray(head.parts)) return null;
    const parts = cache.getAll(head.parts);
    if (!head.parts.every(id=>parts[id])) return null;
    const text = head.parts.map(id=>parts[id]).join('');
    return JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(text),'application/x-gzip')).getDataAsString());
  } catch { return null; }
}

function indexCachePut_(epoch, snapshot) {
  try {
    const cache = CacheService.getScriptCache(), key = indexCacheKey_(epoch);
    const text = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(snapshot))).getBytes());
    if (text.length > 8000000) { discardIndexCache_(epoch); return; }
    const previous = JSON.parse(cache.get(key) || 'null');
    const chunks = {};
    // One generation ID ensures a partial cache replacement cannot be mistaken
    // for a complete snapshot. Discard the old shards once the new head is set.
    const prefix=key+':'+Utilities.getUuid()+':';
    for (let i=0;i<text.length;i+=90000) chunks[prefix+i] = text.slice(i,i+90000);
    cache.putAll(chunks,300);
    cache.put(key,JSON.stringify({built:snapshot.built,parts:Object.keys(chunks)}),300);
    if (Array.isArray(previous?.parts)) cache.removeAll(previous.parts);
  } catch { /* Cache eviction or quota never invalidates a confirmed write. */ }
}

// Google Sheets' grid capacity is a workbook-wide physical limit, not a
// Dataverse per-paste limit. Validate before a chunk changes the register.
function assertWorkbookCapacity_(book,sheet,requiredRows,requiredColumns) {
  const rows=sheet.getMaxRows(), columns=sheet.getMaxColumns();
  const extra=Math.max(rows,requiredRows)*Math.max(columns,requiredColumns)-rows*columns;
  if (!extra) return;
  const used=book.getSheets().reduce((n,tab)=>n+tab.getMaxRows()*tab.getMaxColumns(),0);
  if (used+extra>20000000) throw new Error(entryErrors_[4]);
}

function entrySource_(books, register) {
  const book = requiredRegisterBook_(books,register);
  const sheet = book.getSheetByName(register.tab);
  return {book, sheet, last:sheet?.getLastRow() || 0, source:book.getId()};
}

function readEntryTable_(register, source) {
  const {sheet,last} = source;
  const table = {source:source.source, last, serial:0, visits:[]};
  if (!last) return table;
  const headers = headers_(register);
  verifyHeaders_(sheet,headers,register);
  const fields = sheetFields_(register);
  const width = Math.min(sheet.getLastColumn(),headers.length);
  for (let start=2;start<=last;start+=1000) {
    const data = sheet.getRange(start,1,Math.min(1000,last-start+1),width).getValues();
    for (const row of data) {
      if (Number.isSafeInteger(Number(row[5]))) table.serial = Math.max(table.serial,Number(row[5]));
      if (!row[0]) continue;
      const values = {};
      fields.forEach((f,i)=>{
        const value = row[i+5];
        values[f.id] = value instanceof Date ? Utilities.formatDate(value,'Asia/Dhaka',f.type === 'time' ? 'HH:mm' : 'yyyy-MM-dd') : value ?? '';
      });
      const visit = visitSummary(register,values);
      const mode = patientLocation_(register,values)?.mode;
      const legacy = clinicalKey(values[register.clinicalIdentity.progress]);
      if (legacy && !visit.key) {
        if (mode === 'RC') visit.key = 'progress:'+legacy;
        else visit.legacy = legacy;
      }
      table.visits.push({...visit, receipt:String(row[0]),user:String(row[2]), serial:row[5],
        signature:values.entrySignature || '', flagged:Boolean(row[3]), missing:!patientIdValid(visit.patient) || !visit.name || !visit.date});
    }
  }
  return table;
}

function entryIndex_(books, target) {
  if (!books.general || !books.iycf || !books.emergency) throw new Error(entryErrors_[0]);
  const epoch = entryEpoch_(books);
  const snapshot = indexCacheRead_(epoch) || {built:Date.now(),tables:{}};
  let changed = false;
  let destination;
  for (const register of schema.registers) {
    const table = snapshot.tables[register.tab];
    if (table && register !== target) continue;
    const source = entrySource_(books,register);
    if (register === target) destination = source;
    if (!table || table.last !== source.last || table.source !== source.source) {
      snapshot.tables[register.tab] = readEntryTable_(register,source);
      changed = true;
    }
  }
  if (changed) indexCachePut_(epoch,snapshot);
  const byKey = new Map(), byPatient = new Map(), byDate = new Map(), receipts = new Map();
  const add = (map,key,item) => {
    if (!key) return;
    if (!map.has(key)) map.set(key,[]);
    map.get(key).push(item);
  };
  for (const [tab,table] of Object.entries(snapshot.tables)) {
    for (const v of table.visits) {
      add(byKey,v.key,v);
      if (v.legacy) for (const type of ['progress','nid','birthRegistration']) add(byKey,type+':'+v.legacy,{...v,ambiguous:true});
      add(byPatient,v.patient,v);
      if (tab === target?.tab) add(byDate,v.date,v);
      receipts.set(v.receipt,{tab,visit:v});
    }
  }
  return {epoch,snapshot,destination,byKey,byPatient,byDate,receipts};
}

function clinicalOperator_(token,tab) {
  const operator = operator_(token,tab,'clinical-write');
  if (operator.iycfBridge) throw new Error(entryErrors_[1]);
  return operator;
}

function entrySignature_(data) {
  return digest_(JSON.stringify(Object.keys(data).sort().map(k=>[k,data[k]])));
}

function entryReview_(state, errors, warnings=[]) {
  return {state, errors, warnings};
}

function matchEntry_(item,index) {
  const visit = item.visit;
  const matches = index.byKey.get(visit.key) || [];
  const ids = new Set(matches.map(v=>v.patient));
  if (matches.some(v=>v.ambiguous || !patientIdValid(v.patient)) || ids.size>1) {
    return entryReview_('conflict',{patientId:'Ambiguous or unlinked ID in earlier records. Ask an administrator to review.'});
  }
  if (visit.patient && !index.byPatient.has(visit.patient)) {
    return entryReview_('conflict',{patientId:'Patient ID not found. Check the previous receipt.'});
  }
  if (!visit.patient) visit.patient = matches[0]?.patient || '';
  const history = index.byPatient.get(visit.patient) || [];
  if (matches.concat(history).some(v=>differentIdentity(visit,v))) {
    return entryReview_('conflict',{patientId:'Identifier, name, reported birth date or sex differs from earlier records. Check Patient Lookup.'});
  }
  item.history = history;
  return null;
}

function prepareEntries_(register,items,index,commit) {
  const pending = [];
  for (const item of items) {
    const prior = index.receipts.get(item.id);
    if (prior) {
      const v = prior.visit;
      if (prior.tab !== register.tab || v.user !== item.user || (v.signature && v.signature !== item.signature)) {
        item.result = entryReview_('conflict',{record:'This receipt already belongs to a different submission. Check saved records.'});
      } else item.result = {state:'saved',ok:true,id:item.id,serial:v.serial,patientId:v.patient};
      continue;
    }
    if (Object.keys(item.errors).length) { item.result = entryReview_('error',item.errors,item.warnings); continue; }
    item.result = matchEntry_(item,index);
    if (!item.result) pending.push(item);
  }
  // A known patient may present an identifier for the first time. Don't
  // assign a second ID to a sibling row which omitted that Patient ID.
  const supplied = new Map();
  for (const {visit} of pending) if (visit.key && visit.patient) supplied.set(visit.key,visit.patient);
  for (const item of pending) {
    const known = supplied.get(item.visit.key);
    if (known && !item.visit.patient) {
      item.visit.patient = known;
      item.result = matchEntry_(item,index);
    }
  }
  const {conflicts,duplicates} = batchRelationships(pending);
  const ready = [];
  // When a service date has many earlier records, reuse an indexed same-visit
  // matcher for that date within this locked request instead of a per-row scan.
  const dateMatches=new Map();
  const existsEarlier=v=>{
    const earlier=index.byDate.get(v.date)||[];
    if(earlier.length<200)return earlier.some(old=>sameVisit(v,old));
    if(!dateMatches.has(v.date))dateMatches.set(v.date,visitMatchIndex(earlier));
    return dateMatches.get(v.date).matches(v);
  };
  // Establish earlier encounters first, irrespective of paste order.
  pending.sort((a,b)=>a.visit.date.localeCompare(b.visit.date) || a.visit.time.localeCompare(b.visit.time));
  const assigned = new Map();
  for (const item of pending) {
    if (item.result) continue;
    const {visit,history} = item;
    const sibling = visit.key && assigned.get(visit.key);
    if (conflicts.has(item)) {
      item.result = entryReview_('conflict',{patientId:'Different identities in this batch share an ID. Review both rows.'});
      continue;
    }
    if (visit.kind === 'follow' && !history.concat(sibling ? [sibling] : []).some(previous=>
        previous.date && (previous.date < visit.date || previous.date === visit.date &&
         (!previous.time || !visit.time || previous.time <= visit.time)))) {
      item.result = entryReview_('error',{patientId:'Follow-up needs a verified earlier visit. Submit or link that visit first.'});
      continue;
    }
    const duplicate = duplicates.has(item) || existsEarlier(visit);
    if (duplicate && !item.distinct) {
      item.result = entryReview_('duplicate',{record:'Possible repeat visit on the same date. Check the time and previous record.'});
      continue;
    }
    if (duplicate) item.warnings.push('Same-day visit confirmed as distinct.');
    if (item.warnings.length && !item.confirm && (!duplicate || item.warnings.length>1)) {
      item.result = entryReview_('review',{},item.warnings);
      continue;
    }
    if (commit && !visit.patient) {
      visit.patient = sibling?.patient || createPatientId_(index.byPatient);
      if (!index.byPatient.has(visit.patient)) index.byPatient.set(visit.patient,[]);
    }
    if (visit.key && !sibling) assigned.set(visit.key,visit);
    item.result = {state:'ready',warnings:item.warnings,link:history.length?'Existing patient':sibling?'Same batch':'New patient'};
    ready.push(item);
  }
  return ready;
}

function commitEntries_(books,index,register,ready) {
  const tab = register.tab;
  const table = index.snapshot.tables[tab];
  const {book,sheet:existing,last} = index.destination;
  if (entryEpoch_(books) !== index.epoch || (existing && existing.getLastRow() !== last)) throw new Error(entryErrors_[2]);
  const sheet = existing || book.insertSheet(tab);
  const start = Math.max(last,1)+1;
  const fields = sheetFields_(register);
  assertWorkbookCapacity_(book,sheet,start+ready.length-1,fields.length+5);
  ensureRegisterHeaders_(sheet,register);
  const rows = ready.map(item=>{
    const {visit,values,signature,id,user,warnings} = item;
    const serial = ++table.serial;
    if (!Number.isSafeInteger(serial)) throw new Error('Register serial limit reached.');
    Object.assign(values,{c1:serial,patientId:visit.patient,entrySignature:signature});
    table.visits.push({...visit,receipt:id,user,serial,signature,flagged:Boolean(warnings.length),missing:!visit.name || !visit.date});
    item.result = {state:'saved',ok:true,id,serial,patientId:visit.patient};
    return [id,new Date(),sheetText_(user),sheetText_(warnings.join(' | ')),String(serial),...fields.map(f=>sheetText_(values[f.id]))];
  });
  table.last = start+rows.length-1;
  if (sheet.getMaxRows() < table.last) sheet.insertRowsAfter(sheet.getMaxRows(),table.last-sheet.getMaxRows());
  // Mark old snapshots unusable BEFORE writing. A lost response can always
  // recover the receipt from the actual tab, even after a cold restart.
  clearEntryIndex_();
  sheet.getRange(start,1,rows.length,rows[0].length).setValues(rows);
  SpreadsheetApp.flush();
  const next = entryEpoch_(books);
  if (next.split('/').pop() === index.epoch.split('/').pop()) indexCachePut_(next,index.snapshot);
  if (next!==index.epoch) discardIndexCache_(index.epoch);
}

function processClinicalEntries_(token,tab,entries,mode,bulk) {
  const started = Date.now();
  const user = clinicalOperator_(token,tab);
  const register = schema.registers.find(r=>r.tab===tab);
  if (!register || !Array.isArray(entries) || !entries.length || entries.length>100 ||
      !['preview','submit','discard'].includes(mode) || JSON.stringify(entries).length>122000) throw new Error('Invalid request.');
  const today = Utilities.formatDate(new Date(),'Asia/Dhaka','yyyy-MM-dd');
  const seen = new Set();
  const columns=bulk ? entryColumns(register) : null;
  const columnIds = columns && new Set(columns.map(f=>f.id));
  const items = entries.map(entry=>{
    if (!isReceipt_(entry?.id) || seen.has(entry.id)) throw new Error('Invalid request.');
    seen.add(entry.id);
    const data = entry.data;
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        Object.values(data).some(v=>typeof v!=='string')) throw new Error('Invalid request.');
    if (bulk && Object.keys(data).some(k=>!columnIds.has(k))) throw new Error('Invalid request.');
    return {id:entry.id,user:user.userId,signature:entrySignature_(data),confirm:entry.confirm===true,distinct:entry.distinct===true,
      ...entryCheck(register,data,today,bulk,columns)};
  });
  const books = clinicalBooks_(user);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) throw new Error(entryErrors_[3]);
  try {
    const checkedAt = Date.now();
    const index = entryIndex_(books,register);
    const ready = prepareEntries_(register,items,index,mode==='submit');
    if (mode==='submit' && ready.length) commitEntries_(books,index,register,ready);
    if (mode==='discard') for (const item of items) if (!item.result.ok) item.result = {state:'discarded'};
    if (bulk) recordChecks_(books.general,tab,items,today);
    const elapsed = Date.now()-started;
    console.info(JSON.stringify({event:'clinical-entry',tab,mode,count:items.length,preparationMs:checkedAt-started,totalMs:elapsed}));
    return {rows:items.map(item=>({...item.result,id:item.id})),serverMs:elapsed};
  } finally { lock.releaseLock(); }
}

function clinicalBatch(token,tab,entries,mode) {
  return processClinicalEntries_(token,tab,entries,mode,true);
}

function saveRecord(token,tab,input,requestId,confirmation) {
  const item = {id:requestId,data:input,confirm:confirmation?.confirm,distinct:confirmation?.distinct};
  return processClinicalEntries_(token,tab,[item],'submit',false).rows[0];
}

// Run from the Apps Script editor before upgrading. Private to project editors.
// Only examines access, routing and headers. Does not create tabs or read visits.
function checkClinicalSetup_() {
  const settings=PropertiesService.getScriptProperties();
  const receiver=settings.getProperty('IYCF_BRIDGE_ROLE')==='receiver';
  const books=clinicalBooks_({spreadsheetId:settings.getProperty('SPREADSHEET_ID'),iycfBridge:receiver,stagedIycf:!receiver && Boolean(settings.getProperty('IYCF_SPREADSHEET_ID'))});
  const checked=[];
  for (const register of schema.registers) {
    if (receiver && register.department!=='iycf') continue;
    const book=requiredRegisterBook_(books,register);
    const sheet=book.getSheetByName(register.tab);
    try {
      if (sheet?.getLastRow()) verifyHeaders_(sheet,headers_(register),register);
      if (!(sheet||book.getSheets()[0]).getRange(1,1).canEdit()) throw new Error('Check edit access.');
    } catch (e) {
      throw new Error(register.tab+' — '+e.message);
    }
    checked.push(register.tab);
  }
  console.info('Clinical access and header checks completed for '+checked.length+' registers.');
  return checked;
}
