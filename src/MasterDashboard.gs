// Read-only master reporting. Do not use replica rows for ordinary totals:
// authoritative, permission-scoped source reads avoid mirror lag or rollover
// duplication and correctly deduplicate patient IDs across registers.
function masterDashboardScope_(profile,target){
 if(profile.role==='hr'||profile.iycfBridge)throw Error('Access denied for this register.');
 const allowed=[],permissions={};
 for(const s of masterDashboardServices_(target)){
  if(s.code==='CR-040'){
   if(profile.admin){allowed.push(s.code);permissions[s.code]='all';}
   continue;
  }
  // Confidential master aggregates are global monthly, not a facility- or
  // submitter-scoped view. Only full-access admins may read them here.
  if(s.confidential&&!profile.admin)continue;
  if(profile.editScope==='general'&&schema.registers.find(r=>r.formNumber===s.code)?.department==='iycf')continue;
  const read=profile.permissions[s.tab]?.read;
  if(read==='all'||read==='own'&&!s.confidential){allowed.push(s.code);permissions[s.code]=read;}
 }
 return {allowed,permissions};
}
function masterDashboardBudget_(budget,rows=0){
 budget.rows+=rows;
 if(budget.rows>200000||Date.now()-budget.started>180000)throw Error(masterDashboardLimitError_);
}
function mdSourceDate_(value){
 if(value instanceof Date&&!Number.isNaN(value.getTime()))return Utilities.formatDate(value,'Asia/Dhaka','yyyy-MM-dd');
 return String(value??'');
}
// Read just the required metadata and category columns in bounded runs. No
// patient names, clinical notes or addresses are loaded by this projection.
function* masterDashboardRows_(sheet,register,actor,budget){
 if(!sheet||sheet.getLastRow()<2)return;
 const excluded=typeof dvJournal_==='function'?dvJournal_(sheet,register):new Set();
 const heads=headers_(register),fields=sheetFields_(register),p=mdProjection_(register);verifyHeaders_(sheet,heads,register);
 const width=Math.min(heads.length,sheet.getLastColumn()),selected=new Map([[0,'@receipt'],[2,'@author'],[3,'@flags']]);
 for(const id of [p.date,'patientId','serviceFacility',p.sex?.id,p.age?.id,p.community,'dob','dobSource'].filter(Boolean)){
  const idx=fields.findIndex(f=>String(f.id)===String(id))+5;if(idx>=5&&idx<width)selected.set(idx,id);
 }
 // Combine only contiguous columns. This avoids reading intervening notes
 // while keeping metadata, birth/age/etc. batches aligned.
 const sorted=[...selected.keys()].sort((a,b)=>a-b),runs=[];
 for(const col of sorted){const last=runs[runs.length-1];if(last&&col===last.end+1)last.end=col;else runs.push({start:col,end:col});}
 const last=sheet.getLastRow();
 for(let start=2;start<=last;start+=2000){
  const n=Math.min(2000,last-start+1);masterDashboardBudget_(budget,n);
  const batch=runs.map(r=>({start:r.start,values:sheet.getRange(start,r.start+1,n,r.end-r.start+1).getValues()}));
  for(let i=0;i<n;i++){
   const values={};let receipt='',author='',flags='';
   for(const group of batch)for(let j=0;j<group.values[i].length;j++){
    const key=selected.get(group.start+j),raw=group.values[i][j];
    if(key==='@receipt')receipt=String(raw??'');else if(key==='@author')author=String(raw??'');else if(key==='@flags')flags=String(raw??'');
    else values[key]=(key===p.date||key==='dob')?mdSourceDate_(raw):String(raw??'');
   }
   if(!receipt||actor.readScope!=='all'&&author!==actor.userId)continue;
   yield {projection:p,row:{receipt,flags,values,excluded:excluded.has(receipt)}};
  }
 }
}
function masterDashboardStorage_(target){
 try{
  if(!masterConfigured_())return {state:'not-configured'};
  const p=masterProperties_(),codes=target==='ALL'?Object.keys(masterTrackerNames):[target];
  const provisional=target!=='T5'&&Object.values(JSON.parse(p.getProperty('MASTER_TRACKER_LAST_GAPS')||'{}')).some(Boolean);
  return {state:provisional||codes.some(k=>Boolean(p.getProperty('MASTER_TRACKER_DIRTY_'+k)))?'pending':'configured',lastOrdinarySweep:p.getProperty('MASTER_TRACKER_LAST_SWEEP')||''};
 }catch{return {state:'unavailable'};}
}
// Read protected, threshold-suppressed T5 master aggregates only. Never
// recompute confidential records over arbitrary date ranges or allow small
// counts to be recovered through facility/demographic slicing.
function masterDashboardConfidential_(query,profile,budget){
 const plan=masterDashboardConfidentialPlan_(query);
 if(plan.state!=='available')return {state:plan.state,rows:[]};
 if(!profile.admin)return {state:'restricted',rows:[]};
 try{
  if(!masterConfigured_())return {state:'not-configured',rows:[]};
  if(masterProperties_().getProperty('MASTER_TRACKER_DIRTY_T5'))return {state:'pending',rows:[]};
  const services=new Map(plan.selected.map(s=>[s.code,s])),months=new Set(plan.months),years=new Set(plan.months.map(m=>m.slice(0,4))),cache=new Map(),out=new Map();
  const metrics={'CR-016':['Saved confidential service records'],'CR-040':['Delivered individual contacts','Delivered group sessions','Delivered staff activities']};
  for(const desc of masterPartList_('T5',cache)){
   if(!years.has(desc.year))continue;
   // Use a read-only open, not masterPart_(), which may relocate an old
   // root file or initialize a header. Dashboard reads must never mutate Drive.
   const p=dvReadPartition_('T5',desc,cache),last=p.sheet.getLastRow(),pos=p.layout.positions;
   for(let start=2;start<=last;start+=1000){
    const n=Math.min(1000,last-start+1);masterDashboardBudget_(budget,n);
    const rows=p.sheet.getRange(start,1,n,p.layout.headers.length).getDisplayValues();
    for(const row of rows){
     const code=row[pos.get('@form')],month=row[pos.get('@period')],metric=row[pos.get('@metric')],receipt=row[pos.get('@key')];
     if(!services.has(code)||!months.has(month)||desc.year!==month.slice(0,4)||!metrics[code]?.includes(metric)||row[pos.get('@kind')]!=='Confidential monthly aggregate'||receipt!==code+'|'+month+'|'+metric)continue;
     const disclosure=row[pos.get('@suppression')],raw=row[pos.get('@count')],released=disclosure==='Released aggregate'&&/^\d+$/.test(raw)&&Number(raw)>=5&&Number.isSafeInteger(Number(raw));
     const value={code,label:services.get(code).label,month,metric,count:released?Number(raw):null,disclosure:released?'Released aggregate':'Suppressed (fewer than 5)'};
     // A duplicated key from an interrupted move is not a credible count.
     if(out.has(receipt))throw Error('Confidential duplicate aggregate key.');
     out.set(receipt,value);
    }
   }
  }
  if(masterProperties_().getProperty('MASTER_TRACKER_DIRTY_T5'))return {state:'pending',rows:[]};
  return {state:'available',rows:[...out.values()].sort((a,b)=>a.month.localeCompare(b.month)||a.code.localeCompare(b.code)||a.metric.localeCompare(b.metric))};
 }catch(e){if(e.message===masterDashboardLimitError_)throw e;return {state:'unavailable',rows:[]};}
}
function masterTrackerDashboard(token,target,input){
 const profile=operator_(token,'','profile'),scope=masterDashboardScope_(profile,target);
 if(!scope.allowed.length)throw Error('Access denied for this register.');
 const query=masterDashboardQuery_(target,input,scope.allowed),budget={rows:0,started:Date.now()},unavailable=[],booksByScope=new Map(),warnings=[];
 const ordinary=query.services.filter(s=>!s.confidential&&(!query.filters.services.size||query.filters.services.has(s.code)));
 function* rows(){
  // A service selection narrows physical source reads. Other facet counts
  // remain self-excluding; unselected service counts are not estimated.
  for(const s of ordinary){
   masterDashboardBudget_(budget);const register=schema.registers.find(r=>r.formNumber===s.code);
   const actor=operator_(token,register.tab,'read');
   if(actor.userId!==profile.userId||actor.readScope!==scope.permissions[s.code])throw Error('Access denied for this register.');
   const key=register.srh?'srh':['iycf','emergency','ipd','epi','lab','scanu','rehab','chw'].includes(register.department)?register.department:'general';
   let sheet;
   try{
    if(!booksByScope.has(key))booksByScope.set(key,clinicalBooks_(actor,register));
    sheet=requiredRegisterBook_(booksByScope.get(key),register).getSheetByName(register.tab);
    if(sheet&&sheet.getLastRow()>0)verifyHeaders_(sheet,headers_(register),register);
   }catch{unavailable.push(s.code);continue;}
   // If a read fails mid-stream, fail the whole operation rather than present
   // a partly scanned register as complete.
   yield* masterDashboardRows_(sheet,register,actor,budget);
  }
 }
 const storage=masterDashboardStorage_(target),confidential=masterDashboardConfidential_(query,profile,budget);
 const report=masterDashboardAggregate_(query,rows(),{permissions:scope.permissions,partial:scope.allowed.length<masterDashboardServices_(target).length||Object.values(scope.permissions).includes('own'),unavailable,storage,confidential,warnings});
 if(query.filters.services.size)for(const item of report.facets.services)if(!query.filters.services.has(item.value))item.count=null;
 if(unavailable.length){report.scope.partial=true;warnings.push('Some authorized source registers were unavailable; all totals are partial. Unavailable services: '+unavailable.join(', ')+'.');}
 warnings.push('Ordinary totals reflect authorized saved source rows, not replicated master rows or official donor contacts. Distinct patients means distinct recorded valid Patient IDs across the selected scope; subtotals may overlap.');
 if(report.scope.partial&&!unavailable.length)warnings.push('Only the registers and read scope assigned to your account are included.');
 if(storage.state==='pending')warnings.push('Reporting copies are provisional. Review source gaps and Master Tracker reconciliation before sign-off.');
 if(report.summary.undatedRecords)warnings.push('Undated or invalid service-date source rows are excluded from the selected period.');
 if(confidential.state==='available')warnings.push('Confidential measures cover wholly selected months only, are suppressed below five, and must not be added to ordinary totals.');
 // Revalidate session, permissions, IYCF cutover and user identity after all
 // reads. Revocation while scanning must never yield an aggregate response.
 const after=operator_(token,'','profile'),now=masterDashboardScope_(after,target);
 if(after.userId!==profile.userId||after.admin!==profile.admin||after.role!==profile.role||after.editScope!==profile.editScope||JSON.stringify(now)!==JSON.stringify(scope))throw Error('Access denied for this register.');
 if(target!=='T5'&&typeof dvConfigFor_==='function'){
  const complete=!unavailable.length&&masterDashboardServices_(target).every(s=>s.confidential||scope.permissions[s.code]==='all');
  report.settings=dvConfigFor_(target,after,query,complete);
 }
 return report;
}


function dvReadPartition_(target,desc,cache){
   const root=masterFolder_(cache),folderId=masterProperties_().getProperty('MASTER_YEAR_FOLDER_ID_'+desc.year);
   if(!folderId)throw Error('Missing year-folder registration.');
   const folder=DriveApp.getFolderById(folderId);
   masterAssertRestricted_(folder,root.approved);
   if(folder.getName()!==desc.year||!masterHasParent_(folder,root.id))throw Error('Unexpected year-folder routing.');
   const file=DriveApp.getFileById(desc.id);
   masterValidateFile_(file,{id:folderId,approved:root.approved});
   if(file.getName()!==masterPartTitle_(target,desc.year,desc.part))throw Error('Unexpected master partition.');
   return masterHeaderSheet_(SpreadsheetApp.openById(desc.id),target,false);
}
