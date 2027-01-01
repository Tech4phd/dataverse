// Register-specific full-field table uses the same bounded scanner, cursor,
// server-side exact filters and source edit authorization as master trackers.
function registerDashboardRecords(token,tab,input){return registerDashboardRecordsInternal_(token,tab,input,false);}
function registerDashboardRecordsInternal_(token,tab,input,fullHistory){
 const register=schema.registers.find(r=>r.tab===tab);
 if(!register||register.sensitive)throw Error('Access denied for this register.');
 const actor=operator_(token,tab,'read');
 if(!['own','all'].includes(actor.readScope))throw Error('Access denied for this register.');
 const raw=input||{};
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||JSON.stringify(raw).length>120000||Object.keys(raw).some(k=>!['from','to','rule','interval','filters','groupBy','splitBy','search','columnFilters','cursor','pageSize'].includes(k)))throw Error(masterRecordsError_);
 const dims=registerDashboardDimensions_(register,rdLocationOptions_());
 const query=rdQuery_(register,Object.fromEntries(Object.entries(raw).filter(([k])=>['from','to','rule','interval','filters','groupBy','splitBy'].includes(k))),dims);
 const fields=sheetFields_(register),keys=['@receipt','@submitted','@by','@flags','@serialkey',...fields.map(f=>f.id)],headers=['Submission ID','Submitted at','Submitted by','DQA flags','Serial key',...fields.map(f=>f.displayLabel||f.label)];
 const layout={keys,headers,positions:new Map(keys.map((key,i)=>[key,i]))};
 const {search,filters,ordered,pageSize}=dashboardRecordFilters_(raw,layout);
 const services=[{code:register.formNumber}],scope={allowed:[register.formNumber],permissions:{[register.formNumber]:actor.readScope}};
 const binding=digest_(JSON.stringify([actor.userId,actor.role,actor.admin,actor.readScope,tab,query.from,query.to,query.interval,raw.rule,[...query.selected].map(([key,values])=>[key,[...values].sort()]).sort(),search,ordered,fullHistory]));
 const {index,row}=dashboardRecordCursor_(raw.cursor,binding,1);
 const opts={scope,layout,services,binding,pageSize,index,row,search:dashboardSearchKey_(search),filters,totalServices:1};
 const project=()=>rawRow=>{
  const values=rdStoredValues_(fields,rawRow),date=values[register.serviceDateField];
  if(!fullHistory&&(!validDate(date)||date<query.from||date>query.to||rdSelectedFailures_(values,date,query,dims).length))return null;
  const map=new Map(keys.slice(0,5).map((key,i)=>[key,rawRow[i] instanceof Date?rawRow[i].toISOString():rawRow[i]??'']));
  for(const f of fields)map.set(f.id,values[f.id]);
  return map;
 };
 const recheck=()=>{
  const current=operator_(token,tab,'read');
  if(current.userId!==actor.userId||current.role!==actor.role||current.readScope!==actor.readScope||current.admin!==actor.admin||current.editScope!==actor.editScope)throw Error('Access denied for this register.');
 };
 return dashboardRecordPage_(token,tab,actor,opts,project,recheck);
}

// Explicit, private owner allowlist for raw export; a UI flag or an ordinary
// read privilege alone can never authorize download of clinical records.
const dashboardExportError_='Raw record export requires explicit owner approval and full administrative read access.';
const dashboardExportUnavailable_='Export stopped because an authorized source is unavailable. No complete dataset was released.';
function dashboardExportAuthorize_(token){
 const actor=operator_(token,'','admin-edit');
 let approved=[];
 try{approved=JSON.parse(PropertiesService.getScriptProperties().getProperty('DASHBOARD_RAW_EXPORT_USERS')||'[]');}catch{}
 if(!actor.admin||actor.iycfBridge||!Array.isArray(approved)||!approved.includes(actor.userId))throw Error(dashboardExportError_);
 return actor;
}
function dvExportScope_(actor){
 return digest_(JSON.stringify([actor.userId,actor.role,actor.editScope,Object.keys(actor.permissions).sort().map(k=>[k,actor.permissions[k]?.read])]));
}
function dashboardExportConfirm(token,stamp){
 if(typeof stamp!=='string'||stamp!==dvExportScope_(dashboardExportAuthorize_(token)))throw Error(dashboardExportError_);
 return true;
}
function dashboardExportRecords(token,kind,target,scope,format,input){
 const actor=dashboardExportAuthorize_(token);
 if(!['master','register'].includes(kind)||!['filtered','full','current','selected'].includes(scope)||!['xlsx','csv','json','python','r','zip','rds','parquet'].includes(format)||!input||typeof input!=='object'||Array.isArray(input))throw Error(masterRecordsError_);
 const full=scope==='full';
 // Full history deliberately includes legacy rows with invalid/missing event
 // dates. It uses the same authorization, source reader and bounded cursor.
 const args=full?{from:'2000-01-01',to:'2000-12-31',cursor:input.cursor??null,pageSize:input.pageSize??50}:input;
 let page,register=null;
 if(kind==='register'){
  register=schema.registers.find(r=>r.tab===target);
  if(!register||register.sensitive||actor.permissions[target]?.read!=='all')throw Error(dashboardExportError_);
  page=registerDashboardRecordsInternal_(token,target,args,full);
 }else{
  if(target==='T5')throw Error(dashboardExportError_);
  const access=masterDashboardScope_(actor,target);
  if(Object.values(access.permissions).some(v=>v!=='all'))throw Error(dashboardExportError_);
  page=masterTrackerRecordsInternal_(token,target,args,full);
 }
 if(page.scope.unavailable.length)throw Error(dashboardExportUnavailable_);
 const current=dashboardExportAuthorize_(token);
 if(current.userId!==actor.userId||current.admin!==actor.admin||current.editScope!==actor.editScope||JSON.stringify(current.permissions)!==JSON.stringify(actor.permissions))throw Error(dashboardExportError_);
 // Record metadata only, never clinical content or receipt IDs. Fail closed
 // if the restricted audit store cannot record this export page.
 liveAuditRecord_(current,'dashboard export',register,page.records.length,[],[],kind==='master'?target:'',true);
 return {...page,exportScope:dvExportScope_(current)};
}

// Optional monthly close for ordinary register submissions and corrections.
// Owner sets a per-form cutoff in Script Properties. No default cutoff.
function dashboardCheckPeriod_(register,...dates){
 if(register.sensitive)return;
 const cutoff=PropertiesService.getScriptProperties().getProperty('DASHBOARD_CLOSED_THROUGH_'+register.formNumber);
 if(!cutoff)return;
 if(!validDate(cutoff)||dates.some(date=>!validDate(date)||date<=cutoff))throw Error(dashboardClosedError_);
}
const dashboardClosedError_='Reporting period closed or service date unverified. Contact the MIS administrator.';
