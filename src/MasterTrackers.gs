// Private reporting replicas. Existing per-service registers remain the
// authoritative record/permission/validation layer. No web RPC returns master
// rows or changes sharing. Run setup/sweep only from the owning script editor.
const masterNA_ = 'Not applicable';
const masterBase_ = [
 ['@key','Record key'],['@form','Form ID'],['@service','Service'],['@tracker','Master group'],
 ['@kind','Record type'],['@receipt','Source submission ID'],['@serial','Source SL'],
 ['@date','Event date'],['@facility','Service facility'],['@patient','Patient ID'],
 ['@submitted','Submitted at'],['@by','Submitted by'],['@flags','DQA flags'],
 ['@serialkey','Serial key'],['@dobsource','Date of birth source'],['@edit','Last edit request ID'],
 ['@fingerprint','Entry fingerprint'],['@period','Reporting month'],['@metric','Count type'],
 ['@count','Count'],['@suppression','Disclosure status']
];
function masterLayout_(target){
 if(!masterTrackerNames[target])throw Error('Unknown tracker.');
 const ids=new Set();
 if(target!=='T5')for(const r of schema.registers){
  if(r.sensitive||target!=='ALL'&&masterTrackerFor(r.formNumber)!==target)continue;
  const fields=masterColumnMap_.forms[r.formNumber];
  if(!fields||Object.keys(fields).length!==fieldsFor(r).length||fieldsFor(r).some(f=>!fields[String(f.id)]))throw Error('Unmapped master schema: '+r.formNumber);
  Object.values(fields).forEach(v=>ids.add(v));
 }
 const cols=[...masterBase_,...masterColumnMap_.columns.filter(c=>ids.has(c.id)).map(c=>[c.id,c.label+' ['+c.id+']'])];
 return {headers:cols.map(c=>c[1]),keys:cols.map(c=>c[0]),positions:new Map(cols.map((c,i)=>[c[0],i]))};
}
function masterOrdinary_(register,row){
 if(register.sensitive||masterTrackerFor(register.formNumber)==='T5')throw Error('Confidential row excluded.');
 const m=masterColumnMap_.forms[register.formNumber],fields=sheetFields_(register);
 if(!m||!row[0])throw Error('Missing source receipt or field map.');
 const map=new Map([['@key',register.formNumber+'|'+String(row[0])],['@form',register.formNumber],['@service',register.tab],['@tracker',masterTrackerFor(register.formNumber)],['@kind','Register record'],['@receipt',row[0]],['@submitted',row[1]],['@by',row[2]],['@flags',row[3]],['@serialkey',row[4]]]);
 const system={dobSource:'@dobsource',lastEditRequest:'@edit',entrySignature:'@fingerprint'};
 for(let i=0;i<fields.length;i++){
  const f=fields[i],key=m[String(f.id)]||system[String(f.id)];
  if(!key||map.has(key))throw Error('Ambiguous master field: '+register.formNumber);
  let value=row[i+5]??'';
  // Existing Sheet values are often stored as text. Keep IDs exact; only
  // explicitly numeric source types become numbers for analytics.
  if(value instanceof Date)value=Utilities.formatDate(value,'Asia/Dhaka',f.type==='time'?'HH:mm':'yyyy-MM-dd');
  if(['number','serial'].includes(f.type)&&typeof value==='string'&&/^-?\d+(?:\.\d+)?$/.test(value)&&Number.isFinite(Number(value)))value=Number(value);
  map.set(key,value);
 }
 if(map.get('@submitted') instanceof Date)map.set('@submitted',map.get('@submitted').toISOString());
 return map;
}
function masterAggregateRow_(code,service,month,metric,count){
 return new Map([['@key',code+'|'+month+'|'+metric],['@form',code],['@service',service],['@tracker','T5'],['@kind','Confidential monthly aggregate'],['@period',month],['@metric',metric],['@count',count>=5?count:''],['@suppression',count>=5?'Released aggregate':'Suppressed (fewer than 5)']]);
}
function masterAlign_(layout,map){
 return layout.keys.map(key=>map.has(key)?(map.get(key)??''):masterNA_);
}
function masterProperties_(){return PropertiesService.getScriptProperties();}
function masterConfigured_(){return ['T1','T2','T3','T4','T5','ALL'].every(k=>Boolean(masterProperties_().getProperty('MASTER_TRACKER_ID_'+k)));}
function masterDirty_(target){masterProperties_().setProperty('MASTER_TRACKER_DIRTY_'+target,Utilities.getUuid());}
function masterBeforeWrite_(register){
 if(!masterConfigured_())return null;
 const keys=[masterTrackerFor(register.formNumber),'ALL'],p=masterProperties_();
 const prior=keys.map(k=>[k,p.getProperty('MASTER_TRACKER_DIRTY_'+k)||'']);
 keys.forEach(masterDirty_);return prior;
}
function masterAfterWrite_(prior,result){if(prior&&result==='synced')for(const [k,v] of prior)masterProperties_().setProperty('MASTER_TRACKER_DIRTY_'+k,v||'');}
function masterSheet_(target){
 const id=masterProperties_().getProperty('MASTER_TRACKER_ID_'+target);
 if(!id)throw Error('Master tracker is not initialized.');
 const book=SpreadsheetApp.openById(id),sheet=book.getSheetByName(target==='ALL'?'Grand Master':'Master Tracker'),layout=masterLayout_(target);
 if(!sheet||JSON.stringify(sheet.getRange(1,1,1,layout.headers.length).getDisplayValues()[0])!==JSON.stringify(layout.headers)||sheet.getLastColumn()!==layout.headers.length)throw Error('Master tracker headers changed. Stop and reconcile.');
 return {book,sheet,layout};
}
// Script-editor only. Creates private, separate files (one sheet per tracker).
// The executing owner must confirm restricted sharing in Drive and never share
// these identifiable workbooks with general register-only accounts.
function initializeMasterTrackers(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(10000))throw Error('Master tracker busy.');
 try{
  if(!centralClinicalEnabled_())throw Error('Enable central clinical routing before initializing master trackers.');
  const props=masterProperties_(),result=[];
  for(const k of Object.keys(masterTrackerNames)){
   const key='MASTER_TRACKER_ID_'+k,configured=props.getProperty(key);
   if(!configured){
    const layout=masterLayout_(k);
    const book=SpreadsheetApp.create('PHD Dataverse — '+k+' — '+masterTrackerNames[k],2,layout.headers.length);
    const sh=book.getSheets()[0];
    sh.setName(k==='ALL'?'Grand Master':'Master Tracker');
    sh.getRange(1,1,1,layout.headers.length).setValues([layout.headers]).setFontWeight('bold').setBackground('#0b625a').setFontColor('#ffffff');
    sh.setFrozenRows(1);sh.setFrozenColumns(3);
    props.setProperty(key,book.getId());masterDirty_(k);
   }
   const {book,layout}=masterSheet_(k);
   result.push({tracker:k,columns:layout.headers.length,url:book.getUrl(),maximumRows:Math.floor(20000000/layout.headers.length)-1});
  }
  console.info(JSON.stringify(result));return result;
 }finally{lock.releaseLock();}
}
// Called inside the existing clinical write lock. Use receipt-key indexed
// upserts for repair/edit, and a contiguous append for genuinely new rows.
// Formula-safe writes preserve leading zeros and never execute source strings.
function masterUpsert_(target,maps,knownNew=false,cache=null){
 if(!maps.length)return;
 const current=cache?.get(target)||masterSheet_(target);if(cache&&!cache.has(target))cache.set(target,current);
 const {book,sheet,layout}=current,append=[],patch=[],keys=new Set();
 if(!knownNew&&sheet.getLastRow()>1){
  const last=sheet.getLastRow(),found=current.index||new Map();
  if(!current.index){for(let start=2;start<=last;start+=5000){
   const values=sheet.getRange(start,1,Math.min(5000,last-start+1),1).getDisplayValues();
   values.forEach(([key],i)=>{if(key){if(found.has(key))throw Error('Duplicate master record key; reconcile before continuing.');found.set(key,start+i);}});
  }current.index=found;}
  for(const m of maps){const key=m.get('@key');if(keys.has(key))throw Error('Duplicate source key.');keys.add(key);const row=masterAlign_(layout,m);if(found.has(key))patch.push([found.get(key),row]);else append.push(row);}
 }else for(const m of maps){const key=m.get('@key');if(keys.has(key))throw Error('Duplicate source key.');keys.add(key);append.push(masterAlign_(layout,m));}
 const end=Math.max(sheet.getLastRow(),1)+append.length;
 assertWorkbookCapacity_(book,sheet,end,layout.headers.length);
 if(end>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),end-sheet.getMaxRows());
 const write=(start,rows)=>sheet.getRange(start,1,rows.length,layout.headers.length).setValues(rows.map(r=>r.map(sheetText_)));
 patch.sort((a,b)=>a[0]-b[0]);let block=[],start=0;
 for(const [n,row] of patch){if(block.length&&n!==start+block.length){write(start,block);block=[];}if(!block.length)start=n;block.push(row);}
 if(block.length)write(start,block);
 if(append.length){const first=end-append.length+1;write(first,append);if(current.index)append.forEach((r,i)=>current.index.set(String(r[0]),first+i));}
 SpreadsheetApp.flush();
}
// The source receipt is committed first. A failure does not falsely reject a
// saved clinical record; the owner can resume reconciliation from the source.
function masterMirror_(register,rows,knownNew,cache=null){
 if(!masterConfigured_())return 'not-configured';
 const group=masterTrackerFor(register.formNumber);
 if(group==='T5'){masterDirty_('T5');masterDirty_('ALL');return 'aggregate-pending';}
 try{
  const maps=rows.map(r=>masterOrdinary_(register,r));
  masterUpsert_(group,maps,knownNew,cache);masterUpsert_('ALL',maps,knownNew,cache);
  return 'synced';
 }catch(e){masterDirty_(group);masterDirty_('ALL');console.warn('Master tracker synchronization pending for '+register.formNumber);return 'pending';}
}
function masterMarkConfidential_(){if(masterConfigured_()){masterDirty_('T5');masterDirty_('ALL');}}
function masterMirrorCommitted_(register,sheet,start,count,width,knownNew,prior){
 if(!masterConfigured_())return 'not-configured';
 let status;try{status=register.sensitive?masterMirror_(register,[],knownNew):masterMirror_(register,sheet.getRange(start,1,count,width).getValues(),knownNew);}
 catch(e){masterDirty_(masterTrackerFor(register.formNumber));masterDirty_('ALL');status='pending';}
 masterAfterWrite_(prior,status);return status;
}
function masterSourceActor_(){return {spreadsheetId:masterProperties_().getProperty('SPREADSHEET_ID'),stagedIycf:false};}
// One bounded chunk per editor run, with a durable cursor. No source cells or
// source permissions are changed. Retrying a chunk upserts the same keys.
function reconcileMasterTrackers(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(15000))throw Error('Master tracker busy.');
 try{
  if(!masterConfigured_()||!centralClinicalEnabled_())throw Error('Initialize master trackers and central routing first.');
  const props=masterProperties_(),ordinary=schema.registers.filter(r=>!r.sensitive).sort((a,b)=>a.formNumber.localeCompare(b.formNumber));
  const state=JSON.parse(props.getProperty('MASTER_TRACKER_SWEEP')||'{"index":0,"row":2}');
  if(!state.epochs)state.epochs=Object.fromEntries(['T1','T2','T3','T4','ALL'].map(k=>[k,props.getProperty('MASTER_TRACKER_DIRTY_'+k)||'']));
  const started=Date.now(),cache=new Map();let checked=0;
  while(state.index<ordinary.length&&Date.now()-started<170000){
   const r=ordinary[state.index],sheet=requiredRegisterBook_(clinicalBooks_(masterSourceActor_(),r),r).getSheetByName(r.tab);
   if(!sheet||sheet.getLastRow()<state.row){state.index++;state.row=2;props.setProperty('MASTER_TRACKER_SWEEP',JSON.stringify(state));continue;}
   const heads=headers_(r);verifyHeaders_(sheet,heads,r);
   const count=Math.min(100,sheet.getLastRow()-state.row+1),width=Math.min(sheet.getLastColumn(),heads.length);
   const rows=sheet.getRange(state.row,1,count,width).getValues().filter(row=>row[0]);
   const result=masterMirror_(r,rows,false,cache);if(result!=='synced')throw Error('Master sync pending: '+r.formNumber+'. Check sheet access or capacity, then retry.');
   checked+=rows.length;state.row+=count;props.setProperty('MASTER_TRACKER_SWEEP',JSON.stringify(state));
  }
  const done=state.index===ordinary.length;
  if(done){props.setProperty('MASTER_TRACKER_SWEEP','{"index":0,"row":2}');props.setProperty('MASTER_TRACKER_LAST_SWEEP',new Date().toISOString());
   for(const k of ['T1','T2','T3','T4','ALL'])if((props.getProperty('MASTER_TRACKER_DIRTY_'+k)||'')===state.epochs[k]&&(k!=='ALL'||!props.getProperty('MASTER_TRACKER_DIRTY_T5')))props.setProperty('MASTER_TRACKER_DIRTY_'+k,'');
  }
  const result={checked,done,next:done?'Complete ordinary source sweep':ordinary[state.index].formNumber,nextRow:state.row,warning:'Sources remain authoritative. Review out-of-band changes and confidential aggregates separately.'};
  console.info(JSON.stringify(result));return result;
 }finally{lock.releaseLock();}
}
// Monthly totals only, no identity, facility, free text, exact individual date,
// receipt, participant ID or demographic cells. Suppress small counts. These
// are operational event counts, not approved donor indicators or unique reach.
function refreshConfidentialMasterMonth(month){
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(month)))throw Error('Enter a YYYY-MM month.');
 const lock=LockService.getScriptLock();if(!lock.tryLock(15000))throw Error('Master tracker busy.');
 try{
  if(!masterConfigured_())throw Error('Initialize master trackers first.');
  const first=month+'-01',last=new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(5)),0)).toISOString().slice(0,10);
  const actor=masterSourceActor_(),gbv=schema.registers.find(r=>r.formNumber==='CR-016');
  const sh=requiredRegisterBook_(clinicalBooks_(actor,gbv),gbv).getSheetByName(gbv.tab);
  let count=0;
  if(sh&&sh.getLastRow()>1){verifyHeaders_(sh,headers_(gbv),gbv);const col=sheetFields_(gbv).findIndex(f=>String(f.id)===gbv.serviceDateField)+6;
   if(col<6)throw Error('Missing confidential service date.');
   for(let i=2;i<=sh.getLastRow();i+=1000){const data=sh.getRange(i,col,Math.min(1000,sh.getLastRow()-i+1),1).getValues();
    count+=data.filter(([v])=>{const d=v instanceof Date?Utilities.formatDate(v,'Asia/Dhaka','yyyy-MM-dd'):String(v);return validDate(d)&&d>=first&&d<=last;}).length;}
  }
  const report=mhpssReport_(mhpssBook_(actor),{report:true,facilities:[]},{from:first,to:last,facility:''});
  // A single non-overlapping monthly service measure per subtype. Suppress
  // each independently; do not include a recoverable complementary total.
  const rows=[masterAggregateRow_('CR-016',gbv.tab,month,'Saved confidential service records',count),
    masterAggregateRow_('CR-040','MHPSS',month,'Delivered individual contacts',report.totals.individualContacts),
    masterAggregateRow_('CR-040','MHPSS',month,'Delivered group sessions',report.totals.sessions),
    masterAggregateRow_('CR-040','MHPSS',month,'Delivered staff activities',report.totals.staffActivities)];
  masterUpsert_('T5',rows);masterUpsert_('ALL',rows);
  propsMasterMonth_(month);
  console.info('Confidential monthly summary refreshed: '+month);
  return {month,rows:rows.length};
 }finally{lock.releaseLock();}
}
// Run current month conveniently from the editor dropdown. For past periods,
// set MASTER_REPORT_MONTH in Script Properties before running this function.
function propsMasterMonth_(month){masterProperties_().setProperty('MASTER_CONFIDENTIAL_LAST_MONTH',month);}
function refreshConfidentialMaster(){
 return refreshConfidentialMasterMonth(masterProperties_().getProperty('MASTER_REPORT_MONTH')||Utilities.formatDate(new Date(),'Asia/Dhaka','yyyy-MM'));
}
function masterTrackerStatus(){
 const p=masterProperties_();return Object.keys(masterTrackerNames).map(k=>({tracker:k,configured:Boolean(p.getProperty('MASTER_TRACKER_ID_'+k)),requiresReconciliation:Boolean(p.getProperty('MASTER_TRACKER_DIRTY_'+k)),lastOrdinarySweep:p.getProperty('MASTER_TRACKER_LAST_SWEEP')||''}));
}

function masterConfidentialMonths_(){
 const actor=masterSourceActor_(),gbv=schema.registers.find(r=>r.formNumber==='CR-016');
 const months=new Set([Utilities.formatDate(new Date(),'Asia/Dhaka','yyyy-MM')]);
 function collect(sheet,col){
  if(!sheet||sheet.getLastRow()<2)return;
  const last=sheet.getLastRow();for(let i=2;i<=last;i+=2000){
   for(const [v] of sheet.getRange(i,col,Math.min(2000,last-i+1),1).getValues()){
    const date=v instanceof Date?Utilities.formatDate(v,'Asia/Dhaka','yyyy-MM-dd'):String(v);
    if(validDate(date))months.add(date.slice(0,7));
   }
  }
 }
 const gbvSheet=requiredRegisterBook_(clinicalBooks_(actor,gbv),gbv).getSheetByName(gbv.tab);
 if(gbvSheet&&gbvSheet.getLastRow()>1){verifyHeaders_(gbvSheet,headers_(gbv),gbv);collect(gbvSheet,sheetFields_(gbv).findIndex(f=>String(f.id)===gbv.serviceDateField)+6);}
 const book=mhpssBook_(actor);
 for(const tab of Object.values(mhpssTables))collect(mhpssSheet_(book,tab),7);
 return [...months].sort();
}
function reconcileConfidentialMasters(){
 if(!masterConfigured_())throw Error('Initialize master trackers first.');
 const p=masterProperties_();let state=JSON.parse(p.getProperty('MASTER_CONFIDENTIAL_SWEEP')||'null');
 if(!state){state={months:masterConfidentialMonths_(),index:0,epoch:p.getProperty('MASTER_TRACKER_DIRTY_T5')||'',allEpoch:p.getProperty('MASTER_TRACKER_DIRTY_ALL')||''};}
 const month=state.months[state.index];if(!month)throw Error('Confidential reconciliation state invalid.');
 refreshConfidentialMasterMonth(month);
 state.index++;
 const done=state.index===state.months.length;
 if(done){
  p.setProperty('MASTER_CONFIDENTIAL_SWEEP','null');
  if((p.getProperty('MASTER_TRACKER_DIRTY_T5')||'')===state.epoch)p.setProperty('MASTER_TRACKER_DIRTY_T5','');
  if(['T1','T2','T3','T4','T5'].every(k=>!p.getProperty('MASTER_TRACKER_DIRTY_'+k))&&(p.getProperty('MASTER_TRACKER_DIRTY_ALL')||'')===state.allEpoch)p.setProperty('MASTER_TRACKER_DIRTY_ALL','');
 }else p.setProperty('MASTER_CONFIDENTIAL_SWEEP',JSON.stringify(state));
 const result={month,done,remaining:state.months.length-state.index};console.info(JSON.stringify(result));return result;
}
// Optional time-driven Apps Script trigger (set by the owner). At most one
// bounded ordinary sweep or one confidential month per invocation.
function runMasterTrackerMaintenance(){
 if(!masterConfigured_())return {configured:false};
 const p=masterProperties_(),ordinary=['T1','T2','T3','T4'].some(k=>p.getProperty('MASTER_TRACKER_DIRTY_'+k));
 if(ordinary)return reconcileMasterTrackers();
 if(p.getProperty('MASTER_TRACKER_DIRTY_T5'))return reconcileConfidentialMasters();
 if(p.getProperty('MASTER_TRACKER_DIRTY_ALL'))return reconcileMasterTrackers();
 return {configured:true,pending:false};
}

// Owner-only reconciliation check: source receipt keys are compared against
// both tracker copies. No source values, keys or workbook IDs are logged.
// Any duplicate, extra or missing key means reporting must remain provisional.
function verifyMasterTrackerCoverage(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(15000))throw Error('Master tracker busy.');
 try{
  if(!masterConfigured_())throw Error('Initialize master trackers first.');
  const expected={T1:new Set(),T2:new Set(),T3:new Set(),T4:new Set(),ALL:new Set()};
  const duplicate={T1:0,T2:0,T3:0,T4:0,ALL:0};
  for(const r of schema.registers.filter(r=>!r.sensitive)){
   const k=masterTrackerFor(r.formNumber),sh=requiredRegisterBook_(clinicalBooks_(masterSourceActor_(),r),r).getSheetByName(r.tab);
   if(!sh||sh.getLastRow()<2)continue;
   verifyHeaders_(sh,headers_(r),r);
   for(let i=2;i<=sh.getLastRow();i+=5000)for(const [receipt] of sh.getRange(i,1,Math.min(5000,sh.getLastRow()-i+1),1).getDisplayValues()){
    if(!receipt)continue;const key=r.formNumber+'|'+receipt;
    for(const group of [k,'ALL']){if(expected[group].has(key))duplicate[group]++;expected[group].add(key);}
   }
  }
  const result=[];
  for(const k of Object.keys(expected)){
   const sh=masterSheet_(k).sheet,actual=new Set();let duplicates=0;
   for(let i=2;i<=sh.getLastRow();i+=5000)for(const [key] of sh.getRange(i,1,Math.min(5000,sh.getLastRow()-i+1),1).getDisplayValues()){
    if(!key||k==='ALL'&&(/^CR-(016|040)\|/.test(key)))continue;
    if(actual.has(key))duplicates++;actual.add(key);
   }
   const missing=[...expected[k]].filter(x=>!actual.has(x)).length,extra=[...actual].filter(x=>!expected[k].has(x)).length;
   const correct=!missing&&!extra&&!duplicates&&!duplicate[k];if(!correct)masterDirty_(k);
   result.push({tracker:k,sourceCount:expected[k].size,masterCount:actual.size,missing,extra,duplicateSourceKeys:duplicate[k],duplicateMasterKeys:duplicates,correct});
  }
  console.info(JSON.stringify(result));return result;
 }finally{lock.releaseLock();}
}
