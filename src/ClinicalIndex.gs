// All new clinical visits use the main deployment's script lock, including IYCF-E.
// Cache only a rebuildable projection. The register rows remain authoritative.
const entryIndexVersion_ = 'clinical-index-v13-multi-facility';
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
  return [entryIndexVersion_, books.general.getId(), books.iycf.getId(), books.emergency.getId(), books.ipd?.getId()||'ipd-not-configured', books.srh?.getId()||'srh-not-configured', books.epi?.getId()||'epi-not-configured', books.lab?.getId()||'lab-not-configured',books.scanu?.getId()||'scanu-not-configured',books.rehab?.getId()||'rehab-not-configured',books.chw?.getId()||'chw-not-configured', PropertiesService.getScriptProperties().getProperty('CLINICAL_INDEX_EPOCH') || '0', remote].join('/');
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
      const legacy = register.sensitive?'':clinicalKey(values[register.clinicalIdentity.progress]);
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
  if((books.ipdConfigured||target?.department==='ipd')&&!books.ipd)throw new Error(ipdConfigurationError_);
  if((books.scanuConfigured||target?.department==='scanu')&&!books.scanu)throw new Error(scanuConfigurationError_);
  if((books.rehabConfigured||target?.department==='rehab')&&!books.rehab)throw new Error(rehabConfigurationError_);
  if((books.chwConfigured||target?.department==='chw')&&!books.chw)throw new Error(chwConfigurationError_);
  if((books.labConfigured||target?.department==='lab')&&!books.lab)throw new Error(labConfigurationError_);
  if((books.epiConfigured||target?.department==='epi')&&!books.epi)throw new Error(epiConfigurationError_);
  if((books.srhConfigured||target?.srh)&&!books.srh)throw new Error(srhConfigurationError_);
  const epoch = entryEpoch_(books), scope=target?.sensitive?'restricted-gbv':'ordinary', cacheEpoch=epoch+'|'+scope;
  const snapshot = indexCacheRead_(cacheEpoch) || {built:Date.now(),tables:{}};
  let changed = false;
  let destination;
  for (const register of schema.registers) {
    if(target?.sensitive?register!==target:register.sensitive)continue;
    if(register.department==='ipd'&&!books.ipd)continue;
    if(register.srh&&!books.srh)continue;
    if(register.department==='epi'&&!books.epi)continue;
    if(register.department==='scanu'&&!books.scanu)continue;
    if(register.department==='rehab'&&!books.rehab)continue;
    if(register.department==='chw'&&!books.chw)continue;
    if(register.department==='lab'&&!books.lab)continue;
    const table = snapshot.tables[register.tab];
    if (table && register !== target) continue;
    const source = entrySource_(books,register);
    if (register === target) destination = source;
    if (!table || table.last !== source.last || table.source !== source.source) {
      snapshot.tables[register.tab] = readEntryTable_(register,source);
      changed = true;
    }
  }
  if (changed) indexCachePut_(cacheEpoch,snapshot);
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
  return {epoch,scope,cacheEpoch,snapshot,destination,byKey,byPatient,byDate,receipts,ipd:['ipd','lab'].includes(target?.department)?ipdIndex_(snapshot):null,lab:target?.tab==='Lab Blood Transfusion Issue'?labIndex_(snapshot):null,srh:target?.srh&&!target.sensitive?srhIndex_(snapshot):null,epi:target?.department==='epi'?epiIndex_(snapshot):null,scanu:target?.department==='scanu'?scanuIndex_(snapshot):null,rehab:target?.department==='rehab'?rehabIndex_(snapshot):null};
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

// Rebuild from authoritative admission rows; serials stay stable through edits
// and the existing sheet connector. Do not expose linked patient details to callers.
function srhIndex_(snapshot){
 const refs=new Map(),links=new Map();
 const add=(map,k,v)=>{if(!k)return;if(!map.has(k))map.set(k,[]);map.get(k).push(v);};
 for(const [tab,table] of Object.entries(snapshot.tables)){
   const reg=schema.registers.find(r=>r.tab===tab);
   if(!reg?.srh||reg.sensitive)continue;
   const rules=srhReferenceRules(reg);
   for(const v of table.visits){
     if(v.serial)add(refs,tab+'|'+String(v.serial),v);
     for(const [id,value] of Object.entries(v.srhRefs||{}))if(rules[id])add(links,rules[id]+'|'+String(value),{...v,tab,field:id});
   }
 }
 return {refs,links};
}
function srhLinkEntry_(register,item,index){
 if(!register.srh||register.sensitive)return null;
 const rules=srhReferenceRules(register);
 for(const [id,ref] of Object.entries(item.visit.srhRefs||{})){
   const prior=index.srh.refs.get(rules[id]+'|'+ref)||[];
   if(prior.length!==1)return entryReview_('conflict',{[id]:'Referenced register serial not found or ambiguous. Save the original encounter first.'});
   const issue=srhReferenceIssue(register,id,item.visit,prior[0]);
   if(issue)return entryReview_('conflict',{[id]:issue});
   item.visit.patient=prior[0].patient;
 }
 return null;
}
function srhEditRelations_(books,register,values,receipt,serial){
 if(!register.srh||register.sensitive)return null;
 const index=entryIndex_(books,register),visit={...visitSummary(register,values),receipt,serial},item={visit};
 const error=srhLinkEntry_(register,item,index);
 if(error)return error.errors;
 for(const linked of index.srh.links.get(register.tab+'|'+String(serial))||[]){
   const target=schema.registers.find(r=>r.tab===linked.tab);
   if(target&&srhReferenceIssue(target,linked.field,linked,visit))return {c2:'This edit conflicts with a linked SRH encounter. Review that encounter first.'};
 }
 return null;
}
function ipdIndex_(snapshot){
 const serials=new Map(), byPatient=new Map(), byKey=new Map(), byDemographics=new Map(), linked=new Map(), referralForms=new Map();
 const add=(map,k,v)=>{if(!k)return;if(!map.has(k))map.set(k,[]);map.get(k).push(v);};
 const person=v=>v.name&&v.sex&&v.dob?JSON.stringify([v.name,v.sex,v.dob]):'';
 const put=v=>{add(serials,String(v.serial||''),v);add(byPatient,v.patient,v);add(byKey,v.key,v);add(byDemographics,person(v),v);};
 for(const v of snapshot.tables['IPD Register']?.visits||[])put(v);
 for(const [tab,table] of Object.entries(snapshot.tables))if(tab!=='IPD Register')
   for(const v of table.visits){if(v.ipdAdmissionRef)add(linked,v.ipdAdmissionRef,{...v,tab});if(v.ipdReferralKey)add(referralForms,v.ipdReferralKey,v);}
 return {serials,byPatient,byKey,byDemographics,person,linked,put,referralForms,putReferral:v=>add(referralForms,v.ipdReferralKey,v)};
}
function ipdOverlap_(ipd,visit,excludeReceipt){
 const candidates=new Set([...(ipd.byPatient.get(visit.patient)||[]),...(ipd.byKey.get(visit.key)||[])]);
 return [...candidates].some(v=>v.receipt!==excludeReceipt&&ipdEpisodesOverlap(v,visit));
}
function ipdTimelineWarnings_(ipd,visit){
 const known=new Set([...(ipd.byPatient.get(visit.patient)||[]),...(ipd.byKey.get(visit.key)||[])]);
 if([...known].some(v=>ipdSameDayBoundary(v,visit)))return ['A same-day end and new admission have incomplete times. Verify that these are separate, non-overlapping stays.'];
 const possible=ipd.byDemographics.get(ipd.person(visit))||[];
 if(possible.some(v=>!known.has(v)&&ipdEpisodesOverlap(v,visit)))return ['An overlapping admission has the same reported name, sex and DOB. Verify the Patient ID; do not merge solely on demographics.'];
 return [];
}
function ipdLinkEntry_(register,item,index){
 if(!['ipd','lab'].includes(register.department)||!item.visit.ipdAdmissionRef)return null;
 const matches=index.ipd.serials.get(item.visit.ipdAdmissionRef)||[];
 if(matches.length!==1)return entryReview_('conflict',{ipdAdmissionRef:'IPD admission serial is unavailable or ambiguous. Check the saved admission receipt.'});
 const admission=matches[0],msg=ipdReferenceIssue(register,item.visit,admission);
 if(msg)return entryReview_('conflict',{ipdAdmissionRef:msg});
 item.visit.patient=admission.patient;
 return null;
}
function ipdEditRelations_(books,register,values,receipt,serial){
 if(!['ipd','lab'].includes(register.department))return null;
 const index=entryIndex_(books,register),ipd=index.ipd,visit={...visitSummary(register,values),receipt,serial};
 if(register.ipdKind==='admission'){
   if(ipdOverlap_(ipd,visit,receipt))return {c2:'This admission overlaps another recorded admission. Resolve its dates or enter the earlier exit first.'};
   for(const existing of ipd.linked.get(String(serial))||[]){
     const other=schema.registers.find(r=>r.tab===existing.tab);
     if(other&&ipdReferenceIssue(other,existing,visit))return {ipdExitDate:'This change conflicts with an existing linked referral, observation or ECG. Resolve the linked encounter first.'};
   }
 }else if(visit.ipdAdmissionRef){
   const matches=ipd.serials.get(visit.ipdAdmissionRef)||[];
   if(matches.length!==1)return {ipdAdmissionRef:'Referenced admission is unavailable or ambiguous.'};
   const msg=ipdReferenceIssue(register,visit,matches[0]);
   if(msg)return {ipdAdmissionRef:msg};
 }
 return null;
}

// Keep EPI registration number and registration date tied to one identity.
function epiIndex_(snapshot){
 const byRegistration=new Map();
 const put=v=>{if(!v.epiRegistration)return;if(!byRegistration.has(v.epiRegistration))byRegistration.set(v.epiRegistration,[]);byRegistration.get(v.epiRegistration).push(v);};
 for(const v of snapshot.tables['EPI Immunization']?.visits||[])put(v);
 return {byRegistration,put};
}
function epiRelationIssue_(visit,prior){
 if(differentIdentity(visit,prior))return 'This EPI registration number is already associated with a different patient. Verify the identifier and demographics.';
 if(visit.epiRegistrationDate!==prior.epiRegistrationDate)return 'Registration date differs from the earlier entry for this registration number.';
 return '';
}
function epiLinkEntry_(register,item,index){
 if(register.department!=='epi')return null;
 const matches=index.epi.byRegistration.get(item.visit.epiRegistration)||[];
 const ids=new Set(matches.map(v=>v.patient).filter(Boolean));
 if(ids.size>1||matches.some(v=>!patientIdValid(v.patient)))return entryReview_('conflict',{epiRegistration:'Registration number has ambiguous patient linkage. Ask an administrator to review.'});
 for(const v of matches){
  const error=epiRelationIssue_(item.visit,v);
  if(error)return entryReview_('conflict',{epiRegistration:error});
 }
 if(matches.length)item.visit.patient=matches[0].patient;
 return null;
}
function epiEditRelations_(books,register,values,receipt){
 if(register.department!=='epi')return null;
 const index=entryIndex_(books,register),visit=visitSummary(register,values);
 const matches=(index.epi.byRegistration.get(visit.epiRegistration)||[]).filter(v=>v.receipt!==receipt);
 for(const v of matches){
   const msg=epiRelationIssue_(visit,v);
   if(msg)return {epiRegistration:msg};
 }
 const original=index.receipts.get(receipt)?.visit;
 if(original?.epiRegistration!==visit.epiRegistration&&(index.epi.byRegistration.get(original?.epiRegistration)||[]).some(v=>v.receipt!==receipt))return {epiRegistration:'Other EPI records share the previous registration number. Coordinate the correction before changing it.'};
 if(visit.kind==='follow'&&!matches.some(v=>v.date<=visit.date))return {epiRegistration:'Follow-up must reference an earlier EPI record for this registration number.'};
 return null;
}
// Bag identity is independent of patient/date: multiple distinct bags in one
// encounter are allowed, but the same physical unit cannot be issued twice.
function labIndex_(snapshot){
 const bags=new Map(),monthly=new Map();
 const put=v=>{if(v.labBagNo){if(!bags.has(v.labBagNo))bags.set(v.labBagNo,[]);bags.get(v.labBagNo).push(v);}
   if(v.date&&Number.isSafeInteger(v.labMonthlySerial)&&v.labMonthlySerial>0){const month=v.date.slice(0,7);monthly.set(month,Math.max(monthly.get(month)||0,v.labMonthlySerial));}};
 for(const v of snapshot.tables['Lab Blood Transfusion Issue']?.visits||[])put(v);
 return {bags,monthly,put,next:month=>{const n=(monthly.get(month)||0)+1;if(!Number.isSafeInteger(n))throw Error('Monthly issue serial limit reached.');monthly.set(month,n);return n;}};
}
function labEditRelations_(books,register,values,receipt){
 if(register.tab!=='Lab Blood Transfusion Issue')return null;
 const index=entryIndex_(books,register),visit=visitSummary(register,values);
 const original=index.receipts.get(receipt)?.visit;
 if(!original)return {record:'Original issue record not found.'};
 if((index.lab.bags.get(visit.labBagNo)||[]).some(v=>v.receipt!==receipt))return {labBagNo:'This physical unit already has a recorded issue. Review the original receipt; do not create another issue.'};
 if(original.date.slice(0,7)!==visit.date.slice(0,7))return {c2:'A saved monthly issue serial cannot be moved to another month. Ask the laboratory administrator to reconcile the month and issue log before correction.'};
 return null;
}
// Index the source-specific registration identifiers, not family IDs.
function scanuIndex_(snapshot){
  const serials=new Map(),byRegistration=new Map(),byPatient=new Map(),byKey=new Map(),linked=new Map();
  const add=(map,key,value)=>{if(!key)return;if(!map.has(key))map.set(key,[]);map.get(key).push(value);};
  const put=v=>{if(v.serial)add(serials,String(v.serial),v);add(byRegistration,v.scanuAdmissionNo,v);add(byPatient,v.patient,v);add(byKey,v.key,v);};
  for(const v of snapshot.tables['SCANU Admission']?.visits||[])put(v);
  for(const v of snapshot.tables['SCANU Referral Out']?.visits||[])add(linked,v.scanuAdmissionRef,v);
  return {serials,byRegistration,byPatient,byKey,linked,put};
}
function scanuAdmissionIssue_(index,visit,excludeReceipt){
  const registration=index.byRegistration.get(visit.scanuAdmissionNo)||[];
  if(registration.some(v=>v.receipt!==excludeReceipt&&differentIdentity(v,visit)))return {scanuAdmissionNo:'This registration number is already linked to a different newborn identity. Verify the source.'};
  if(registration.some(v=>v.receipt!==excludeReceipt&&!visit.patient&&patientIdValid(v.patient)))return {patientId:'This facility registration already has an infant Patient ID. Link that verified ID before saving a new admission.'};
  // A shared number or name alone NEVER establishes patient identity. Check
  // overlapping episodes for linked individual identities. Unknown exit time
  // on the same calendar date is handled as a review, not a false overlap.
  const candidates=new Set([...registration,...(index.byPatient.get(visit.patient)||[]),...(index.byKey.get(visit.key)||[])]);
  const overlaps=(a,b)=>{
    if(a.scanuExitDate&&a.scanuExitDate<b.date||b.scanuExitDate&&b.scanuExitDate<a.date)return false;
    if(a.scanuExitDate===b.date&&(!a.scanuExitTime||!b.time||a.scanuExitTime<=b.time))return false;
    if(b.scanuExitDate===a.date&&(!b.scanuExitTime||!a.time||b.scanuExitTime<=a.time))return false;
    return true;
  };
  if([...candidates].some(v=>v.receipt!==excludeReceipt&&overlaps(v,visit)))return {c2:'This newborn has an overlapping admission. Resolve the earlier exit or verify a separate episode.'};
  return null;
}
function scanuLinkEntry_(register,item,index){
  if(register.scanuKind!=='referral-out'||!item.visit.scanuAdmissionRef)return null;
  const matches=index.scanu.serials.get(item.visit.scanuAdmissionRef)||[];
  if(matches.length!==1)return entryReview_('conflict',{scanuAdmissionRef:'Linked SCANU admission is unavailable or ambiguous. Verify its saved serial.'});
  const issue=scanuReferenceIssue(register,item.visit,matches[0]);
  if(issue)return entryReview_('conflict',{scanuAdmissionRef:issue});
  item.visit.patient=matches[0].patient;
  return null;
}
function scanuEditRelations_(books,register,values,receipt,serial){
  if(register.department!=='scanu')return null;
  const index=entryIndex_(books,register).scanu,visit={...visitSummary(register,values),receipt,serial};
  if(register.scanuKind==='admission'){
    const issue=scanuAdmissionIssue_(index,visit,receipt);if(issue)return issue;
    for(const linked of index.linked.get(String(serial))||[]){const msg=scanuReferenceIssue(register,linked,visit);if(msg)return {scanuExitDate:'This change conflicts with an existing linked referral. Resolve the linked record first.'};}
  }else if(visit.scanuAdmissionRef){
    const matches=index.serials.get(visit.scanuAdmissionRef)||[];
    if(matches.length!==1)return {scanuAdmissionRef:'Linked SCANU admission is unavailable or ambiguous.'};
    const msg=scanuReferenceIssue(register,visit,matches[0]);if(msg)return {scanuAdmissionRef:msg};
  }
  return null;
}
function rehabIndex_(snapshot){
  const byRegistration=new Map();
  const put=v=>{if(!v.rehabRegistration)return;if(!byRegistration.has(v.rehabRegistration))byRegistration.set(v.rehabRegistration,[]);byRegistration.get(v.rehabRegistration).push(v);};
  for(const v of snapshot.tables['Rehabilitation Consultation']?.visits||[])put(v);
  return {byRegistration,put};
}
function rehabRegistrationIssue_(index,visit,excludeReceipt){
  if(!visit.rehabRegistration)return null;
  const matches=(index.byRegistration.get(visit.rehabRegistration)||[]).filter(v=>v.receipt!==excludeReceipt);
  if(matches.some(v=>differentIdentity(visit,v)))return {rehabRegistration:'This organisation registration is associated with a different identity. Verify both records.'};
  if(matches.length&&(!visit.patient||matches.some(v=>!v.patient||v.patient!==visit.patient)))return {patientId:'Link the existing verified Patient ID from the rehabilitation registration; the organisation number alone cannot merge identities.'};
  return null;
}
function rehabEditRelations_(books,register,values,receipt){
  if(register.department!=='rehab')return null;
  const index=entryIndex_(books,register),visit=visitSummary(register,values);
  const original=index.receipts.get(receipt)?.visit;
  if(original?.rehabRegistration&&original.rehabRegistration!==visit.rehabRegistration&&
    (index.rehab.byRegistration.get(original.rehabRegistration)||[]).some(v=>v.receipt!==receipt))return {rehabRegistration:'Other visits share the old registration number. Reconcile those records before changing it.'};
  return rehabRegistrationIssue_(index.rehab,visit,receipt);
}

function prepareEntries_(register,items,index,commit) {
  const pending = [];
  for (const item of items) {
    const prior = index.receipts.get(item.id);
    if (prior) {
      const v = prior.visit;
      if (prior.tab !== register.tab || v.user !== item.user || (v.signature && v.signature !== item.signature)) {
        item.result = entryReview_('conflict',{record:'This receipt already belongs to a different submission. Check saved records.'});
      } else item.result = {state:'saved',ok:true,id:item.id,serial:v.serial,patientId:v.patient,...(v.labMonthlySerial?{monthlySerial:v.labMonthlySerial}:{})};
      continue;
    }
    if (Object.keys(item.errors).length) { item.result = entryReview_('error',item.errors,item.warnings); continue; }
    item.result = epiLinkEntry_(register,item,index) || ipdLinkEntry_(register,item,index) || srhLinkEntry_(register,item,index) || scanuLinkEntry_(register,item,index) || matchEntry_(item,index);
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
  const {conflicts,duplicates,bagConflicts} = batchRelationships(pending);
  if(register.department==='epi'){
    const groups=new Map();
    for(const item of pending){const k=item.visit.epiRegistration;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(item);}
    for(const group of groups.values()){
      const ref=group[0].visit;
      // All distinct recorded identity values must agree, including missing-ID cases.
      if(group.some(i=>epiRelationIssue_(i.visit,ref))||['patient','name','sex','dob','key'].some(k=>new Set(group.map(i=>i.visit[k]).filter(Boolean)).size>1))
        for(const item of group)conflicts.add(item);
    }
  }
  const ready = [];
  const chwSlipKey=v=>v.chwReferralIssued==='Yes'&&v.chwReferralSlip?JSON.stringify([v.chwFacility,v.chwReferralDestination,v.chwReferralSlip]):'';
  const chwSlips=register.department==='chw'?new Set((index.snapshot.tables[register.tab]?.visits||[]).map(chwSlipKey).filter(Boolean)):null;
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
    const epiPrior=register.department==='epi'?(index.epi.byRegistration.get(visit.epiRegistration)||[]):[];
    const epiEarlier=epiPrior.filter(v=>v.date<=visit.date);
    const sibling = (visit.key && assigned.get(visit.key)) || (register.department==='epi'?epiEarlier[0]:null);
    if(register.tab==='Lab Blood Transfusion Issue'&&(index.lab.bags.get(visit.labBagNo)||[]).length){
      item.result=entryReview_('conflict',{labBagNo:'This blood-unit number already has an issue record. Check the original receipt. A documented return/reissue requires the laboratory reconciliation process.'});continue;
    }
    if(bagConflicts.has(item)){item.result=entryReview_('conflict',{labBagNo:'The same physical blood unit appears more than once in this batch. Review the duplicated unit records.'});continue;}
    if (conflicts.has(item)) {
      item.result = entryReview_('conflict',{patientId:'Different identities in this batch share an ID. Review both rows.'});
      continue;
    }
    if(register.department==='epi'){
      const mismatch=epiPrior.map(v=>epiRelationIssue_(visit,v)).find(Boolean);
      if(mismatch){item.result=entryReview_('conflict',{epiRegistration:mismatch});continue;}
      if(visit.kind==='follow'&&!epiEarlier.length){item.result=entryReview_('error',{epiRegistration:'Follow-up requires an earlier EPI visit under this registration number.'});continue;}
      if(visit.epiScope==='Current service only'){
        const earlierDoses=new Set(epiPrior.filter(v=>v.epiScope==='Current service only').flatMap(v=>v.epiReceivedDoses||[]));
        if(visit.epiReceivedDoses.some(id=>earlierDoses.has(id)))item.warnings.push('A received dose was already recorded at another visit for this EPI registration. Verify before accepting a distinct administration.');
      }
    }
    if (visit.kind === 'follow' && !history.concat(sibling ? [sibling] : []).some(previous=>
        previous.date && (previous.date < visit.date || previous.date === visit.date &&
         (!previous.time || !visit.time || previous.time <= visit.time)))) {
      item.result = entryReview_('error',{patientId:'Follow-up needs a verified earlier visit. Submit or link that visit first.'});
      continue;
    }
    if(register.scanuKind==='admission'){const issue=scanuAdmissionIssue_(index.scanu,visit,null);if(issue){item.result=entryReview_('conflict',issue);continue;}
      const earlier=new Set([...(index.scanu.byPatient.get(visit.patient)||[]),...(index.scanu.byKey.get(visit.key)||[])]);
      if([...earlier].some(v=>v.scanuExitDate===visit.date&&!v.scanuExitTime||visit.scanuExitDate===v.date&&!visit.scanuExitTime))item.warnings.push('A same-day exit and admission have missing exit time. Verify the distinct episodes.');}
    if(register.department==='chw'){const issue=chwReferralIssue(visit,index);if(issue){item.result=entryReview_('conflict',issue);continue;}if(chwSlipKey(visit)&&chwSlips.has(chwSlipKey(visit))){item.result=entryReview_('conflict',{chwReferralSlip:'This referral slip and destination already have a saved or pending referral. Check the receipt.'});continue;}}
    if(register.department==='rehab'){const issue=rehabRegistrationIssue_(index.rehab,visit,null);if(issue){item.result=entryReview_('conflict',issue);continue;}}
    if(register.ipdKind==='admission'&&ipdOverlap_(index.ipd,visit,null)){
      item.result=entryReview_('conflict',{c2:'This admission overlaps an earlier or pending admission. Verify and record the earlier discharge before creating another admission.'});
      continue;
    }
    if(register.ipdKind==='admission')item.warnings.push(...ipdTimelineWarnings_(index.ipd,visit));
    if(visit.ipdReferralKey&&index.ipd.referralForms.has(visit.ipdReferralKey))item.warnings.push('The same referral form number, date and facility already occur in this register. Verify the source before accepting a distinct referral.');
    if(register.tab==='Lab Blood Transfusion Issue'&&visit.labPatientGroup!=='Not mentioned'&&history.some(v=>v.labPatientGroup&&v.labPatientGroup!=='Not mentioned'&&v.labPatientGroup!==visit.labPatientGroup))item.warnings.push('Patient blood group differs from an earlier documented Lab issue record. Verify the laboratory source and patient identity.');
    const duplicate = register.tab==='Lab Blood Transfusion Issue'?false:duplicates.has(item) || existsEarlier(visit);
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
    if(chwSlips&&chwSlipKey(visit))chwSlips.add(chwSlipKey(visit));
    if(register.scanuKind==='admission')index.scanu.put(visit);
    if(register.department==='rehab')index.rehab.put(visit);
    if(register.department==='epi')index.epi.put(visit);
    if(register.tab==='Lab Blood Transfusion Issue')index.lab.put(visit);
    if(register.ipdKind==='admission')index.ipd.put(visit);
    if(visit.ipdReferralKey)index.ipd.putReferral(visit);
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
    if(register.tab==='Lab Blood Transfusion Issue'){const n=index.lab.next(visit.date.slice(0,7));values.labMonthlySerial=n;visit.labMonthlySerial=n;}
    table.visits.push({...visit,receipt:id,user,serial,signature,flagged:Boolean(warnings.length),missing:!visit.name || !visit.date});
    item.result = {state:'saved',ok:true,id,serial,patientId:visit.patient,...(visit.labMonthlySerial?{monthlySerial:visit.labMonthlySerial}:{})};
    return [id,new Date(),sheetText_(user),sheetText_(warnings.join(' | ')),String(serial),...fields.map(f=>sheetText_(values[f.id]))];
  });
  table.last = start+rows.length-1;
  if (sheet.getMaxRows() < table.last) sheet.insertRowsAfter(sheet.getMaxRows(),table.last-sheet.getMaxRows());
  // Mark old snapshots unusable BEFORE writing. A lost response can always
  // recover the receipt from the actual tab, even after a cold restart.
  const masterPrior=typeof masterBeforeWrite_==='function'?masterBeforeWrite_(register):null;
  clearEntryIndex_();
  sheet.getRange(start,1,rows.length,rows[0].length).setValues(rows);
  SpreadsheetApp.flush();
  if(typeof masterMirror_==='function'){
    // Read committed data for exact escaping/type normalization.
    const status=masterMirrorCommitted_(register,sheet,start,rows.length,rows[0].length,true,masterPrior);
    for(const item of ready)item.result.masterSync=status;
  }
  const next = entryEpoch_(books);
  if (next.split('/').pop() === index.epoch.split('/').pop()) indexCachePut_(next+'|'+index.scope,index.snapshot);
  if (next!==index.epoch) discardIndexCache_(index.cacheEpoch);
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
    // An account/role may have been revoked while validation was waiting for the lock.
    clinicalOperator_(token,tab);
    const checkedAt = Date.now();
    const index = entryIndex_(books,register);
    const ready = prepareEntries_(register,items,index,mode==='submit');
    if (mode==='submit' && ready.length) {
      if(typeof dashboardCheckPeriod_==='function')dashboardCheckPeriod_(register,...ready.map(item=>item.values[register.serviceDateField]));
      commitEntries_(books,index,register,ready);
      if(typeof liveAuditRecord_==='function'){
        const submittedFields=fieldsFor(register).filter(field=>!field.fixed&&field.type!=='calculated'&&ready.some(item=>String(item.values?.[field.id]??'')!=='')).map(field=>field.id);
        liveAuditRecord_(user,bulk?'batch saved':'record saved',register,ready.length,ready.map(item=>item.id),submittedFields);
      }
    }
    if (mode==='discard') for (const item of items) if (!item.result.ok) item.result = {state:'discarded'};
    if (bulk) recordChecks_(register.sensitive?requiredRegisterBook_(books,register):books.general,tab,items,today);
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
