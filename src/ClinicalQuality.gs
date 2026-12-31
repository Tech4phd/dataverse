// No clinical payloads or direct patient identifiers go into the checks log.
const checkLogTab_ = '_Dataverse Entry Checks';
const restrictedCheckLogTab_ = '_Dataverse GBV Checks';

function recordChecks_(book,tab,items,today) {
  const rows = items.filter(item=>!item.result.ok).map(item=>
    [item.id,today,tab,sheetText_(item.user),item.result.state]);
  if (!rows.length) return;
  const logTab=schema.registers.find(r=>r.tab===tab)?.sensitive?restrictedCheckLogTab_:checkLogTab_;
  const sheet = book.getSheetByName(logTab) || book.insertSheet(logTab);
  if (!sheet.getLastRow()) {
    sheet.appendRow(['Request','Checked on','Register','Operator','Status']);
    sheet.hideSheet();
  }
  const last = sheet.getLastRow();
  assertWorkbookCapacity_(book,sheet,last+rows.length,5);
  const more = last+rows.length-sheet.getMaxRows();
  if (more>0) sheet.insertRowsAfter(sheet.getMaxRows(),more);
  sheet.getRange(last+1,1,rows.length,5).setNumberFormat('@').setValues(rows);
  SpreadsheetApp.flush();
}

function reportPeriod_(date,interval) {
  if (interval === 'month') return date.slice(0,7);
  if (interval !== 'week') return date;
  const d = new Date(date+'T00:00:00Z');
  d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
  return d.toISOString().slice(0,10);
}

function clinicalQuality(token,filters) {
  const operator = operator_(token,null,'search');
  const {from,to,tab,interval} = filters || {};
  if (operator.iycfBridge || !validDate(from) || !validDate(to) || from>to ||
      !['day','week','month'].includes(interval) || (tab && !schema.registers.some(r=>r.tab===tab))) throw new Error('Invalid request.');
  const allowed = (name,user) => {
    const rule = operator.permissions[name];
    return (!tab || tab===name) && (rule?.read === 'all' || (rule?.read==='own' && user===operator.userId));
  };
  const books = clinicalBooks_(operator);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) throw new Error(entryErrors_[3]);
  let index, checks;
  try {
    if (operator.admin && filters.rebuild===true) clearEntryIndex_();
    const selected=schema.registers.find(r=>r.tab===tab);
    if(selected?.sensitive&&(!operator.permissions[tab]||operator.permissions[tab].read==='none'))throw Error('Access denied for this register.');
    index = entryIndex_(books,selected?.sensitive?selected:null);
    const sheet = (selected?.sensitive?requiredRegisterBook_(books,selected):books.general).getSheetByName(selected?.sensitive?restrictedCheckLogTab_:checkLogTab_);
    checks = sheet && sheet.getLastRow()>1 ? sheet.getRange(2,1,sheet.getLastRow()-1,5).getDisplayValues() : [];
  } finally { lock.releaseLock(); }
  const groups = {totals:new Map(),registers:new Map(),operators:new Map(),periods:new Map()};
  function group(map,name) {
    if (!map.has(name)) map.set(name,{name,visits:0,unique:new Set(),newVisits:0,follow:0,missing:0,flags:0,
      pending:0,errors:0,conflicts:0,duplicates:0,review:0,checked:0,firstErrors:0});
    return map.get(name);
  }
  const periodCache=new Map();
  function periodFor(date){if(!periodCache.has(date))periodCache.set(date,reportPeriod_(date,interval));return periodCache.get(date);}
  function buckets(name,user,date) {
    return [group(groups.totals,'All'),group(groups.registers,name),group(groups.operators,user),
      group(groups.periods,periodFor(date))];
  }
  group(groups.totals,'All');
  let undated = 0;
  for (const [name,table] of Object.entries(index.snapshot.tables)) {
    if(tab&&name!==tab)continue;
    if(!['all','own'].includes(operator.permissions[name]?.read))continue;
    for (const v of table.visits) {
      if (!allowed(name,v.user)) continue;
      if (!validDate(v.date)) { undated++; continue; }
      if (v.date<from || v.date>to) continue;
      for (const row of buckets(name,v.user,v.date)) {
        row.visits++;
        if (patientIdValid(v.patient)) row.unique.add(v.patient);
        if (v.kind==='new') row.newVisits++;
        if (v.kind==='follow') row.follow++;
        if (v.missing) row.missing++;
        if (v.flagged) row.flags++;
      }
    }
  }
  // Use a stable denominator even after an operator corrects the row.
  // Revalidation and receipt retries are not new attempts.
  const latest = new Map();
  for (const [id,date,name,user,state] of checks) {
    if (!allowed(name,user)) continue;
    const key=JSON.stringify([id,name,user]);
    if (!latest.has(key) && state!=='discarded' && validDate(date) && date>=from && date<=to) {
      for (const row of buckets(name,user,date)) {
        row.checked++;
        if (state==='error' || state==='conflict') row.firstErrors++;
      }
    }
    latest.set(key,{id,date,name,user,state});
  }
  for (const {id,date,name,user,state} of latest.values()) {
    if (index.receipts.has(id) || state==='discarded' || !validDate(date) || date<from || date>to) continue;
    for (const row of buckets(name,user,date)) {
      row.pending++;
      if (state==='error') row.errors++;
      if (state==='conflict') row.conflicts++;
      if (state==='duplicate') row.duplicates++;
      if (state==='review') row.review++;
    }
  }
  const summary = map=>Array.from(map.values(),row=>({...row,unique:row.unique.size})).sort((a,b)=>a.name.localeCompare(b.name));
  return {totals:summary(groups.totals)[0],registers:summary(groups.registers),operators:summary(groups.operators),
    periods:summary(groups.periods).reverse(),undated};
}
