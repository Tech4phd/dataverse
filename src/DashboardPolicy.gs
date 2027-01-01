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
 return {release:9,chart:c.chart,version:c.version,goal:exact?t.rows:null,editable:!!(actor.admin&&!actor.iycfBridge&&complete),canSetGoal:!!(complete&&!filtered)};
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
 const result={release:9,registers:counts.length,ordinaryDemoRows:summary.records,columns:masterLayout_('ALL').keys.length,
  registerChecks:counts.every(n=>n===15),masterReady:masterConfigured_(),centralRouting:centralClinicalEnabled_(),
  embeddedUI:dataverseHtml.includes('dvSettingsPanel_')};
 console.log(JSON.stringify(result));return result;
}

// Dropdown entry points. Never expose these via doPost.
function dashboardPreflight(){
 masterRequireOwner_();
 return dashboardPreflight_();
}
// Owner-only resumable audit. The ledger has salted digests and controlled
// metadata only. It is private, temporary, and never part of a clinical sheet.
function dvAuditLedger_(state,create=false){
 const root=masterFolder_(new Map()),name='Dataverse temporary audit '+state.job;
 let file=masterFindFile_(root.folder,name);
 if(!file){
  if(!create)throw Error('Audit ledger missing. Reset and restart.');
  const book=SpreadsheetApp.create(name,2,5);
  file=DriveApp.getFileById(book.getId());file.moveTo(root.folder);
 }
 masterValidateFile_(file,root);
 const book=SpreadsheetApp.openById(file.getId()),sheets=book.getSheets();
 if(sheets.length!==1||sheets[0].getMaxColumns()!==5)throw Error('Unexpected audit ledger layout.');
 return sheets[0];
}
function dvAuditCleanup_(state){
 const root=masterFolder_(new Map()),file=masterFindFile_(root.folder,'Dataverse temporary audit '+state.job);
 if(file){masterValidateFile_(file,root);file.setTrashed(true);}
}
function dashboardHistoryAuditReset(){
 masterRequireOwner_();const lock=LockService.getScriptLock();if(!lock.tryLock(1500))throw Error('Audit busy.');
 try{
  const p=masterProperties_(),state=JSON.parse(p.getProperty('DV_HISTORY_JOB')||'null');
  if(state)dvAuditCleanup_(state);
  p.setProperty('DV_HISTORY_JOB','null');return {reset:true};
 }finally{lock.releaseLock();}
}
function dvAuditVersion_(sheet){
 // Drive modification time and row count are change detection, not a snapshot.
 const file=DriveApp.getFileById(sheet.getParent().getId());
 return [sheet.getParent().getId(),sheet.getName(),sheet.getLastRow(),sheet.getLastColumn(),file.getLastUpdated().getTime()];
}
function dvAuditPlan_(target,year){
 const cache=new Map(),actor=masterSourceActor_(),layout=masterLayout_(target),inputs=[],unavailable=[];
 for(const r of schema.registers){
  if(r.sensitive||masterTrackerFor(r.formNumber)==='T5'||target!=='ALL'&&masterTrackerFor(r.formNumber)!==target)continue;
  const sheet=requiredRegisterBook_(clinicalBooks_(actor,r),r).getSheetByName(r.tab);
  if(!sheet||sheet.getLastRow()<1){unavailable.push(r.formNumber);continue;}
  const heads=headers_(r);verifyHeaders_(sheet,heads,r);
  inputs.push({sheet,r,width:Math.min(heads.length,sheet.getLastColumn()),source:true});
 }
 const partitions=masterPartList_(target,cache);
 if(!partitions.length)unavailable.push(target);
 for(const desc of partitions){
  if(year&&year!==desc.year)continue;
  const p=dvReadPartition_(target,desc,cache);
  inputs.push({sheet:p.sheet,desc,width:layout.keys.length,source:false});
 }
 const signature=digest_(JSON.stringify([target,year,unavailable,partitions.map(p=>[p.year,p.part,p.id]),inputs.map(x=>dvAuditVersion_(x.sheet)),masterProperties_().getProperty('MASTER_TRACKER_DIRTY_'+target)||'']));
 return {inputs,unavailable,signature,layout};
}
function dvAuditCounters_(target,unavailable){
 return {target,gaps:dvGapCounters_(),sourceRows:0,mirrorRows:0,excludedRows:0,unavailable,missing:0,extra:0,duplicateSource:0,duplicateMirror:0,invalidKeys:0,wrongYear:0,changed:0};
}
function dvAuditKey_(salt,key){
 // Encode all characters to lowercase hex, avoiding case-insensitive sheet sort.
 return 'k'+Array.from(digest_(salt+'|key|'+key),c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('');
}
function dvAuditScan_(state,plan,ledger){
 const x=plan.inputs[state.input],result=state.result;
 if(!x){state.phase='sort';return;}
 const last=x.sheet.getLastRow();
 if(state.row>last){state.input++;state.row=2;return;}
 const n=Math.min(300,Math.max(1,Math.floor(50000/x.width)),last-state.row+1),rows=x.sheet.getRange(state.row,1,n,x.width).getValues(),out=[];
 const fingerprint=row=>'h'+digest_(state.job+'|row|'+JSON.stringify(row)),key=k=>dvAuditKey_(state.job,k);
 const fields=x.source?(x.fields||(x.fields=sheetFields_(x.r))):null,probe=x.source?(x.probe||(x.probe=dvSourceProbe_(x.r))):null;
 const excluded=x.source?(x.excluded||(x.excluded=dvJournal_(x.sheet,x.r))):null;
 for(const row of rows){
  if(x.source){
   if(!probe(row,result.gaps,state.year))continue;
   const map=masterOrdinary_(x.r,row,fields),y=map.get('@year');
   if(state.year&&state.year!==y)continue;
   result.sourceRows++;if(excluded.has(String(row[0])))result.excludedRows++;
   if(!rdReceiptValid_(String(row[0])))result.invalidKeys++;
   out.push([key(map.get('@key')),0,'y'+y,fingerprint(masterAlign_(plan.layout,map)),0]);
  }else{
   if(!row[0]){if(row.some(v=>v!==''&&v!=null))result.invalidKeys++;continue;}
   const k=String(row[0]);if(result.target==='ALL'&&/^CR-(016|040)\|/.test(k))continue;
   result.mirrorRows++;
   out.push([key(k),1,'y'+x.desc.year,fingerprint(row),Number(String(row[plan.layout.positions.get('@year')])!==x.desc.year)]);
  }
 }
 if(out.length){
  const end=state.count+out.length;
  if(end>ledger.getMaxRows())ledger.insertRowsAfter(ledger.getMaxRows(),Math.max(1000,end-ledger.getMaxRows()));
  // Writes use the checkpoint offset. If execution stops before checkpoint,
  // the exact same range is overwritten on retry rather than appended twice.
  ledger.getRange(state.count+1,1,out.length,5).setValues(out);SpreadsheetApp.flush();
  state.count=end;
 }
 state.row+=n;
}
function dvAuditFinishGroup_(state){
 const g=state.group;if(!g)return;
 const r=state.result;
 if(g.source&&!g.mirror)r.missing++;
 if(!g.source&&g.mirror)r.extra++;
 state.group=null;
}
function dvAuditCompare_(state,ledger){
 const n=Math.min(2000,state.count-state.compare+1);
 if(n<=0){
  if((state.comparedSource||0)!==state.result.sourceRows||(state.comparedMirror||0)!==state.result.mirrorRows)throw Error('Audit ledger counts changed. Reset and restart.');
  dvAuditFinishGroup_(state);state.phase='finish';return;
 }
 for(const [k,side,year,hash,bad] of ledger.getRange(state.compare,1,n,5).getValues()){
  if(!k||!(side===0||side===1))throw Error('Audit ledger incomplete. Reset and restart.');
  if(state.group&&state.group.key>k)throw Error('Audit ledger sort order invalid.');
  if(state.group?.key!==k){dvAuditFinishGroup_(state);state.group={key:k,source:false,mirror:false};}
  const g=state.group,r=state.result;
  if(side===0){
   state.comparedSource=(state.comparedSource||0)+1;
   if(g.mirror)throw Error('Audit ledger sort order invalid.');
   if(g.source)r.duplicateSource++;
   else {g.source=true;g.year=year;g.hash=hash;}
  }else{
   state.comparedMirror=(state.comparedMirror||0)+1;
   if(g.mirror)r.duplicateMirror++;
   else {g.mirror=true;if(g.source){if(g.year!==year||bad)r.wrongYear++;if(g.hash!==hash)r.changed++;}}
  }
 }
 state.compare+=n;
}
function dvAuditOutput_(state,complete){
 return {complete,ordinaryMatch:complete&&state.checks.every(c=>c.match),year:state.year||'All years',checks:state.checks,progress:complete?null:{target:state.target,phase:state.phase,rowsIndexed:state.count||0},confidential:'Separate verification required'};
}
function dashboardHistoryAudit(){
 masterRequireOwner_();
 if(!masterConfigured_()||!centralClinicalEnabled_())throw Error('Check central routing and master setup first.');
 const lock=LockService.getScriptLock();if(!lock.tryLock(1500))throw Error('Audit busy.');
 try{
  const p=masterProperties_(),year=p.getProperty('DV_AUDIT_YEAR')||'';
  if(year&&!/^(?:[0-9]{4}|Unallocated)$/.test(year))throw Error('Invalid audit year.');
  const targets=['T1','T2','T3','T4','ALL'],started=Date.now();
  let state=JSON.parse(p.getProperty('DV_HISTORY_JOB')||'null');
  if(state&&state.year!==year)throw Error('Audit year changed. Reset the previous audit first.');
  const save=()=>p.setProperty('DV_HISTORY_JOB',JSON.stringify(state));
  if(!state){state={job:Utilities.getUuid(),year,index:0,target:targets[0],phase:'start',checks:[],signatures:[]};save();}
  let steps=0;
  while(Date.now()-started<30000&&steps++<250){
   if(state.phase==='complete'){
    // Revalidate every completed target, including changes between executions.
    for(let i=0;i<targets.length;i++)if(dvAuditPlan_(targets[i],year).signature!==state.signatures[i])throw Error('Audit inputs changed. Reset and restart.');
    dvAuditCleanup_(state);
    const result=dvAuditOutput_(state,true);p.setProperty('DV_HISTORY_JOB','null');console.log(JSON.stringify(result));return result;
   }
   const plan=dvAuditPlan_(state.target,year);
   if(state.phase==='start'){
    dvAuditCleanup_(state);dvAuditLedger_(state,true);
    Object.assign(state,{signature:plan.signature,input:0,row:2,count:0,compare:1,comparedSource:0,comparedMirror:0,group:null,result:dvAuditCounters_(state.target,plan.unavailable),phase:'scan'});save();
   }
   if(plan.signature!==state.signature)throw Error('Audit inputs changed. Reset and restart.');
   const ledger=dvAuditLedger_(state);
   // Reuse the validated plan and ledger within this invocation.
   while(Date.now()-started<30000&&steps++<250){
    if(state.phase==='scan')dvAuditScan_(state,plan,ledger);
    else if(state.phase==='sort'){
     if(state.count)ledger.getRange(1,1,state.count,5).sort([{column:1,ascending:true},{column:2,ascending:true}]);
     SpreadsheetApp.flush();state.phase='compare';
    }else if(state.phase==='compare')dvAuditCompare_(state,ledger);
    else break;
    save();
   }
   if(dvAuditPlan_(state.target,year).signature!==state.signature)throw Error('Audit inputs changed. Reset and restart.');
   if(state.phase!=='finish')break;
   const r=state.result;r.dirty=!!p.getProperty('MASTER_TRACKER_DIRTY_'+state.target);
   r.gaps.unavailableSources=r.unavailable.length;r.provisional=Object.values(r.gaps).some(Boolean);
   r.match=!r.provisional&&!r.dirty&&!r.unavailable.length&&!['missing','extra','duplicateSource','duplicateMirror','invalidKeys','wrongYear','changed'].some(k=>r[k]);
   state.checks.push(r);state.signatures.push(state.signature);state.index++;
   state.target=targets[state.index]||null;state.phase=state.target?'start':'complete';save();
  }
  return dvAuditOutput_(state,false);
 }finally{lock.releaseLock();}
}
