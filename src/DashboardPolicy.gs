// Per-register append-only exclusion journal in the register's own workbook.
// Clinical linkage, source records and restricted T5 are untouched.
function dvJournal_(sheet,register){
 const excluded=new Set();
 if(!sheet?.getParent||register.sensitive)return excluded;
 const log=sheet.getParent().getSheetByName('_Report_'+register.formNumber);
 if(!log)return excluded;
 if(log.getRange(1,1,1,5).getDisplayValues()[0].join('|')!=='Receipt|State|UTC|Actor|Reason')throw Error('Invalid request.');
 for(let i=2,last=log.getLastRow();i<=last;i+=2000){
  for(const [receipt,state] of log.getRange(i,1,Math.min(2000,last-i+1),2).getDisplayValues()){
   if(state==='exclude')excluded.add(receipt);else if(state==='restore')excluded.delete(receipt);else throw Error('Invalid request.');
  }
 }
 return excluded;
}
function dashboardReview(token,tab,action,ids,reason){
 const register=schema.registers.find(r=>r.tab===tab);
 if(!register||register.sensitive||masterTrackerFor(register.formNumber)==='T5'||!['list','exclude','restore'].includes(action))throw Error('Invalid request.');
 const check=()=>{
  const actor=operator_(token,tab,'admin-edit');
  if(!actor.admin||actor.iycfBridge||actor.permissions[tab]?.read!=='all')throw Error('Access denied for this register.');
  return actor;
 };
 const actor=check(),lock=LockService.getScriptLock();lock.waitLock(10000);
 try{
  const book=requiredRegisterBook_(clinicalBooks_(actor,register),register),sheet=book.getSheetByName(tab);
  if(!sheet)throw Error('Invalid register.');
  const excluded=dvJournal_(sheet,register);
  if(check().userId!==actor.userId)throw Error('Sign in again.');
  if(action==='list')return [...excluded];
  if(!Array.isArray(ids)||!ids.length||ids.length>50||new Set(ids).size!==ids.length||typeof reason!=='string'||reason.trim().length<5||reason.length>250)throw Error('Invalid request.');
  for(const id of ids){
   if(!rdReceiptValid_(id)||excluded.has(id)!==(action==='restore')||findExactRows_(sheet,1,id).length!==1)throw Error('Invalid request.');
   const record=submittedRow_(book,tab,id,null);
   dashboardCheckPeriod_(register,recordFromRow_(register,record.row).values[register.serviceDateField]);
  }
  if(check().userId!==actor.userId)throw Error('Sign in again.');
  const name='_Report_'+register.formNumber,log=book.getSheetByName(name)||book.insertSheet(name);
  if(!log.getLastRow()){log.appendRow(['Receipt','State','UTC','Actor','Reason']);log.hideSheet();}
  const first=log.getLastRow()+1,now=new Date().toISOString();
  if(first+ids.length-1>log.getMaxRows())log.insertRowsAfter(log.getMaxRows(),ids.length);
  log.getRange(first,1,ids.length,5).setNumberFormat('@').setValues(ids.map(id=>[id,action,now,sheetText_(actor.userId),sheetText_(reason.trim())]));
  SpreadsheetApp.flush();return ids.length;
 }finally{lock.releaseLock();}
}
// Owner-defined reviewed targets are only valid for an exact period and
// complete, unsliced register. Never evaluate arbitrary expressions.
function dvIndicators_(register,q,actor,report){
 if(register.sensitive||actor.readScope!=='all'||q.selected.size)return [];
 const raw=PropertiesService.getScriptProperties().getProperty('DASHBOARD_INDICATORS_'+register.formNumber);
 if(!raw)return [];
 const rules=JSON.parse(raw);
 if(!Array.isArray(rules))throw Error('Invalid request.');
 return rules.filter(r=>r&&r.from===q.from&&r.to===q.to&&typeof r.version==='string'&&typeof r.definition==='string'&&typeof r.code==='string'&&Number.isFinite(r.target)&&r.target>0).flatMap(r=>{
  const metric={...report.totals,...report.specific}[r.metric];
  if(!Number.isFinite(metric)||r.metric==='undatedRows')return [];
  return [{code:r.code,definition:r.definition,version:r.version,actual:metric,target:r.target,metric:r.metric}];
 });
}
// Only controlled, explicitly previewed fields. Use existing receipt, revision,
// relationship checks, edit history and mirror write. Abort on side effects.
function dashboardCorrect(token,tab,request){
 const actor=operator_(token,tab,'admin-edit'),r=schema.registers.find(x=>x.tab===tab);
 if(!r||r.sensitive||!actor.admin||actor.iycfBridge||actor.permissions[tab]?.read!=='all')throw Error('Access denied for this register.');
 const {receipt,revision,field,value,before,reason}=request||{};
 const f=fieldsFor(r).find(x=>x.id===field);
 if(!f||f.type!=='select'||f.fixed||!rdReceiptValid_(receipt)||typeof reason!=='string'||reason.trim().length<5||reason.length>250||typeof value!=='string'||!clinicalOptionAllowed(schema.options[f.options],value))throw Error('Invalid request.');
 const edit=openAdminEdit(token,tab,receipt);
 if(edit.revision!==revision||String(edit.values[field]??'')!==before)return {error:'Record changed. Reload before correcting.'};
 const input={...edit.values,[field]:value,dobMode:edit.values.dobSource==='Reported'?'reported':'age'};
 const age=/^(\d+) (years|months|days)$/.exec(input[r.ageField]);
 if(age){input[r.ageField]=age[1];input[r.ageField+'unit']=age[2];}
 return dvSaveEdit_(token,edit.id,input,revision,{field,reason:reason.trim(),value});
}

// One small revisioned setting per ordinary dashboard. No raw rows or filters.
function dvConfigRead_(key){
 const raw=PropertiesService.getScriptProperties().getProperty('DV_VIEW_'+key);
 if(!raw)return {version:0,chart:'line',target:null};
 const c=JSON.parse(raw);
 if(!Number.isSafeInteger(c.version)||c.version<1||!['line','area','bars'].includes(c.chart))throw Error('Invalid request.');
 return c;
}
function dvConfigFor_(key,actor,query,complete){
 const c=dvConfigRead_(key),t=c.target;
 const filtered=query.selected?query.selected.size>0:Object.values(query.filters).some(v=>v.size);
 const exact=complete&&!filtered&&t&&t.from===query.from&&t.to===query.to;
 return {release:8,chart:c.chart,version:c.version,goal:exact?t.rows:null,editable:!!(actor.admin&&!actor.iycfBridge&&complete),canSetGoal:!!(complete&&!filtered)};
}
function dashboardSettings(token,key,request){
 const r=schema.registers.find(item=>item.formNumber===key);
 if(!['T1','T2','T3','T4','ALL'].includes(key)&&(!r||r.sensitive||masterTrackerFor(key)==='T5'))throw Error('Invalid request.');
 function verify(){
  const a=operator_(token,r?r.tab:'','admin-edit');
  if(!a.admin||a.iycfBridge)throw Error('Access denied for this register.');
  const required=r?[r]:schema.registers.filter(item=>!item.sensitive&&(key==='ALL'||masterTrackerFor(item.formNumber)===key));
  if(!required.length||required.some(item=>a.permissions[item.tab]?.read!=='all'||a.editScope==='general'&&item.department==='iycf'))throw Error('Access denied for this register.');
  return a.userId;
 }
 const user=verify(),lock=LockService.getScriptLock();lock.waitLock(10000);
 try{
  if(user!==verify())throw Error('Sign in again.');
  const old=dvConfigRead_(key);
  const snapshot=({version,chart,target,at,by})=>({version,chart,target,at:at||'',by:by||''});
  if(!request)return {...snapshot(old),previous:old.previous||null};
  if(request.version!==old.version)return {conflict:true};
  let next;
  if(request.restore===true&&old.previous)next=old.previous;
  else{
   const {chart,target}=request;
   if(!['line','area','bars'].includes(chart))throw Error('Invalid request.');
   if(target!==null&&(!target||!validDate(target.from)||!validDate(target.to)||target.from>target.to||!Number.isSafeInteger(target.rows)||target.rows<1))throw Error('Invalid request.');
   next={chart,target:target?{from:target.from,to:target.to,rows:target.rows}:null};
  }
  const saved={chart:next.chart,target:next.target,version:old.version+1,by:user,at:new Date().toISOString(),previous:snapshot(old)};
  PropertiesService.getScriptProperties().setProperty('DV_VIEW_'+key,JSON.stringify(saved));
  return {ok:true,version:saved.version};
 }finally{lock.releaseLock();}
}

// Run from the Apps Script editor. Only synthetic data and readiness flags.
function dashboardPreflight_(){
 const end='2026-12-31',q={from:'2026-12-01',to:end};
 const counts=schema.registers.map(r=>registerDashboardDemo_(r,q,end).totals.rows);
 const summary=masterDashboardDemo('ALL',q,end).summary;
 const result={release:8,registers:counts.length,ordinaryDemoRows:summary.records,columns:masterLayout_('ALL').keys.length,
  registerChecks:counts.every(n=>n===15),masterReady:masterConfigured_(),centralRouting:centralClinicalEnabled_(),
  embeddedUI:dataverseHtml.includes('dvSettingsPanel_')};
 console.log(JSON.stringify(result));return result;
}

// Dropdown entry points. Never expose these via doPost.
function dashboardPreflight(){
 masterRequireOwner_();
 return dashboardPreflight_();
}
function dashboardHistoryAudit(){
 masterRequireOwner_();
 if(!masterConfigured_()||!centralClinicalEnabled_())throw Error('Check central routing and master setup first.');
 const props=masterProperties_(),year=props.getProperty('DV_AUDIT_YEAR')||'';
 if(year&&!/^(?:[0-9]{4}|Unallocated)$/.test(year))throw Error('Invalid audit year.');
 const started=Date.now(),cache=new Map(),checks=[];
 function budget(){
  if(Date.now()-started>210000)throw Error('Audit incomplete. Narrow DV_AUDIT_YEAR and retry.');
 }
 for(const target of ['T1','T2','T3','T4','ALL']){
  budget();
  const result=dvCompareHistory_(target,year,cache,budget);
  checks.push(result);
  console.log(JSON.stringify(result));
 }
 const result={complete:true,year:year||'All years',ordinaryMatch:checks.every(c=>c.match),checks,confidential:'Separate verification required'};
 console.log(JSON.stringify({complete:true,ordinaryMatch:result.ordinaryMatch,elapsedMs:Date.now()-started}));
 return result;
}
function dvCompareHistory_(target,year,cache,budget){
 const expected=new Map(),seen=new Set(),layout=masterLayout_(target),actor=masterSourceActor_();
 const result={target,gaps:dvGapCounters_(),sourceRows:0,mirrorRows:0,excludedRows:0,unavailable:[],missing:0,extra:0,duplicateSource:0,duplicateMirror:0,invalidKeys:0,wrongYear:0,changed:0};
 const fingerprint=row=>digest_(JSON.stringify(row));
 const nonempty=row=>row.some(v=>v!==''&&v!=null);
 function scan(sheet,width,visit,source=false){
  const step=Math.min(300,Math.max(1,Math.floor(50000/width)));
  for(let i=2,last=sheet.getLastRow();i<=last;i+=step){
   budget();
   const rows=sheet.getRange(i,1,Math.min(step,last-i+1),width).getValues();
   for(const row of rows){
    if(!source&&!row[0]){if(nonempty(row))result.invalidKeys++;continue;}
    visit(row);
    if(expected.size+seen.size>100000)throw Error('Audit incomplete. Narrow DV_AUDIT_YEAR and retry.');
   }
  }
 }
 for(const r of schema.registers){
  if(r.sensitive||masterTrackerFor(r.formNumber)==='T5'||target!=='ALL'&&masterTrackerFor(r.formNumber)!==target)continue;
  budget();
  const sheet=requiredRegisterBook_(clinicalBooks_(actor,r),r).getSheetByName(r.tab);
  if(!sheet||sheet.getLastRow()<1){result.unavailable.push(r.formNumber);continue;}
  const heads=headers_(r),fields=sheetFields_(r);
  verifyHeaders_(sheet,heads,r);
  const excluded=dvJournal_(sheet,r),probe=dvSourceProbe_(r);
  scan(sheet,Math.min(heads.length,sheet.getLastColumn()),row=>{
   if(!probe(row,result.gaps,year))return;
   const map=masterOrdinary_(r,row,fields),key=map.get('@key'),y=map.get('@year');
   if(year&&year!==y)return;
   result.sourceRows++;
   if(excluded.has(String(row[0])))result.excludedRows++;
   if(!rdReceiptValid_(String(row[0])))result.invalidKeys++;
   if(expected.has(key)){result.duplicateSource++;return;}
   expected.set(key,{year:y,hash:fingerprint(masterAlign_(layout,map))});
  },true);
 }
 const partitions=masterPartList_(target,cache);
 if(!partitions.length)result.unavailable.push(target);
 for(const desc of partitions){
  if(year&&year!==desc.year)continue;
  budget();
  const p=dvReadPartition_(target,desc,cache);
  scan(p.sheet,layout.keys.length,row=>{
   const key=String(row[0]);
   if(target==='ALL'&&/^CR-(016|040)\|/.test(key))return;
   result.mirrorRows++;
   if(seen.has(key)){result.duplicateMirror++;return;}
   seen.add(key);
   const source=expected.get(key);
   if(!source){result.extra++;return;}
   if(source.year!==desc.year||String(row[layout.positions.get('@year')])!==desc.year)result.wrongYear++;
   if(source.hash!==fingerprint(row))result.changed++;
  });
 }
 for(const key of expected.keys())if(!seen.has(key))result.missing++;
 result.dirty=!!masterProperties_().getProperty('MASTER_TRACKER_DIRTY_'+target);
 result.gaps.unavailableSources=result.unavailable.length;
 result.provisional=Object.values(result.gaps).some(Boolean);
 result.match=!result.provisional&&!result.dirty&&!result.unavailable.length&&!['missing','extra','duplicateSource','duplicateMirror','invalidKeys','wrongYear','changed'].some(k=>result[k]);
 return result;
}
