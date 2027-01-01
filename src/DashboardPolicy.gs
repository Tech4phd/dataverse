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
