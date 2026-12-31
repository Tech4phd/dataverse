// Operational month/register packages. This is a review ledger, not an access
// grant, frozen source snapshot, clinical approval, or donor transmission.
// Restricted registers remain outside this common workflow.
const owStages_=['entry','assistant_mis','mis_officer','mis_manager','meal'];
const owLabels_=['Service point staff','Assistant Officer MIS','MIS Officer','MIS Manager','MEAL Coordinator'];
const owReasons_={ready:'Data entry complete for review','dqa-reviewed':'DQA checks reviewed','reconciled':'Source and totals reconciled','report-reviewed':'Report quality checked','release-approved':'Internal release approved','missing-data':'Missing data / source documents','validation-issues':'Validation / DQA issues','source-changed':'Source changed since review','correction-needed':'Correction or clarification required','other-review-needed':'Further review needed','assignment-changed':'Assigned responsibility changed'};
const owApproveReasons_=new Set(['ready','dqa-reviewed','reconciled','report-reviewed','release-approved']);
const owReturnReasons_=new Set(Object.keys(owReasons_).filter(x=>!owApproveReasons_.has(x)));
const owErrors_=['Workflow assignment or current permission required.','Choose an eligible register, site and month.','An operational package already exists for this scope and month.','This package has changed. Refresh before continuing.','This operation is not available at the current workflow stage.','Choose a reason appropriate to this action.','A reviewer cannot review their own entry or an earlier stage of this package.','The source changed. Reopen the package for a new review cycle.','Unverified dates, sites or receipt integrity remain. Correct source records before approval.','A review package requires five independent assigned people with appropriate register permissions.','The workflow ledger is unavailable or invalid. Contact the deployment administrator.','The source cannot be verified. Check the configured source register.','The workflow is unavailable for this restricted register.','An administrator must confirm the coded service facility and source before review.','The source connection differs from the facility attestation. An administrator must confirm it again.'];
const owFail_=i=>{throw new Error(owErrors_[i]);};
const owHeader_=['Event ID','UTC time','Actor audit ID','Event JSON'];
const owBookProperty_='OPERATIONAL_WORKFLOW_SPREADSHEET_ID';
const owSheetName_='Operational review ledger';
const owFacilities_=['Camp 21','Camp 4','Camp 5','Camp 12'];
const owSiteLabel_={...Object.fromEntries(owFacilities_.map(x=>[x,x])),'MCH':'Legacy Camp 21 · MCH (read-only)','register-wide':'Legacy Camp 21 · unallocated (read-only)'};
function owRegisters_(){
 return schema.registers.filter(r=>!r.sensitive&&r.serviceDateField).flatMap(r=>owFacilities_.map(site=>({register:r,site,siteField:'serviceFacility'})));
}
function owScope_(site,tab){
 const scope=owRegisters_().find(r=>r.register.tab===tab&&r.site===site);
 if(scope)return scope;
 // Existing pilot ledger entries remain readable; they cannot be reused as
 // coded-facility approvals. New packages require the canonical field.
 if(['MCH','register-wide'].includes(site)){
  const register=schema.registers.find(r=>r.tab===tab&&!r.sensitive&&r.serviceDateField);
  if(register)return {register,site,legacy:true};
 }
 owFail_(1);
}
function owNewScope_(site,tab){
 const scope=owScope_(site,tab);
 if(scope.legacy)owFail_(1);
 return scope;
}
function owMonth_(month){
 if(typeof month!=='string'||!/^(20\d\d)-(0[1-9]|1[0-2])$/.test(month)||month>new Date(Date.now()+6*3600000).toISOString().slice(0,7))owFail_(1);
 return month;
}
function owPermission_(permissions,tab,stage){
 const rule=permissions[tab];
 return stage==='entry'?rule?.write===true:rule?.read==='all';
}
function owCurrentAccount_(id,tab,stage){
 const a=account_(id);
 return a&&owPermission_(rolePermissions_(a.role),tab,stage);
}
function owActor_(token){
 const actor=operator_(token,'','profile');
 if(actor.iycfBridge||PropertiesService.getScriptProperties().getProperty('IYCF_BRIDGE_ROLE')==='receiver')owFail_(0);
 return actor;
}
function owBook_(create){
 const p=PropertiesService.getScriptProperties(),id=p.getProperty(owBookProperty_);
 if(id)return SpreadsheetApp.openById(id);
 if(!create)return null;
 const book=SpreadsheetApp.create('PHD Dataverse — Operational review metadata');
 const sheet=book.getSheets()[0];
 sheet.setName(owSheetName_);
 sheet.getRange(1,1,1,owHeader_.length).setValues([owHeader_]).setFontWeight('bold');sheet.setFrozenRows(1);
 p.setProperty(owBookProperty_,book.getId());return book;
}
function owSheet_(create){
 const book=owBook_(create);if(!book)return null;
 const sheet=book.getSheetByName(owSheetName_);
 if(!sheet||sheet.getLastRow()<1||JSON.stringify(sheet.getRange(1,1,1,4).getDisplayValues()[0])!==JSON.stringify(owHeader_))owFail_(10);
 return sheet;
}
const owAssignKey_=(site,tab,stage,id)=>JSON.stringify([site,tab,stage,id]);
const owScopeKey_=(site,tab)=>JSON.stringify([site,tab]);
const owPackageKey_=(site,tab,month)=>JSON.stringify([site,tab,month]);
function owRead_(){
 const state={assignments:new Map(),attestations:new Map(),items:new Map(),keys:new Set()};
 const sheet=owSheet_(false);if(!sheet)return state;
 const end=sheet.getLastRow();
 for(let start=2;start<=end;start+=1000){
  const rows=sheet.getRange(start,1,Math.min(1000,end-start+1),4).getDisplayValues();
  for(const row of rows){
   let e;try{e=JSON.parse(row[3]);}catch{owFail_(10);}
   if(!isReceipt_(row[0])||!Number.isFinite(Date.parse(row[1]))||!accessUserIdPattern_.test(row[2])||!e||typeof e!=='object')owFail_(10);
   if(e.kind==='assignment'){
    if(!owStages_.includes(e.stage)||!accessUserIdPattern_.test(e.userId)||typeof e.enabled!=='boolean')owFail_(10);
    owScope_(e.site,e.tab);
    state.assignments.set(owAssignKey_(e.site,e.tab,e.stage,e.userId),{site:e.site,tab:e.tab,stage:e.stage,userId:e.userId,enabled:e.enabled});
   }else if(e.kind==='attestation'){
    owScope_(e.site,e.tab);
    if(typeof e.verified!=='boolean'||!isReceipt_(e.revision)||typeof e.sourceKey!=='string')owFail_(10);
    state.attestations.set(owScopeKey_(e.site,e.tab),{site:e.site,tab:e.tab,verified:e.verified,revision:e.revision,sourceKey:e.sourceKey,at:row[1],userId:row[2]});
   }else if(e.kind==='package'){
    const item=e.item;const prior=state.items.get(item?.id);
    if(!item||!isReceipt_(item.id)||item.revision!==(prior?prior.revision+1:1)||!owStages_.includes(item.stage)||!['draft','review','returned','released'].includes(item.status)||!Array.isArray(item.participants)||!item.participants.every(id=>accessUserIdPattern_.test(id)))owFail_(10);
    owScope_(item.site,item.tab);owMonth_(item.month);
    const key=owPackageKey_(item.site,item.tab,item.month);
    if(!prior&&state.keys.has(key)||prior&&key!==owPackageKey_(prior.site,prior.tab,prior.month))owFail_(10);
    const history=(prior?.history||[]).concat({at:row[1],userId:row[2],action:e.action,reason:e.reason,stage:e.previousStage||item.stage});
    state.keys.add(key);state.items.set(item.id,{...item,history});
   }else owFail_(10);
  }
 }
 return state;
}
function owAppend_(actor,e){
 const sheet=owSheet_(true),last=sheet.getLastRow();
 if(last+1>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),100);
 const at=new Date().toISOString();
 const row=[Utilities.getUuid(),at,actor.userId,JSON.stringify(e)];
 sheet.getRange(last+1,1,1,4).setNumberFormat('@').setValues([row.map(sheetText_)]);
 SpreadsheetApp.flush();
 return at;
}
function owAssigned_(state,actor,item,stage){
 return owPermission_(actor.permissions,item.tab,stage)&&state.assignments.get(owAssignKey_(item.site,item.tab,stage,actor.userId))?.enabled===true;
}
function owEligible_(state,actor,item){
 return actor.admin||owStages_.some(stage=>owAssigned_(state,actor,item,stage));
}
function owReady_(state,item){
 // Five independently assigned eligible accounts. No one may hold two stages
 // of the same scope; inactive or downgraded accounts are not eligible.
 const eligible=owStages_.map(stage=>[...state.assignments.values()].filter(a=>a.site===item.site&&a.tab===item.tab&&a.stage===stage&&a.enabled&&owCurrentAccount_(a.userId,a.tab,a.stage)).map(a=>a.userId));
 return eligible.every(ids=>ids.length>0)&&new Set(eligible.flat()).size===eligible.flat().length;
}
function owAttestation_(state,item){
 return state.attestations.get(owScopeKey_(item.site,item.tab));
}
function owEvidenceStatus_(state,item){
 const att=owAttestation_(state,item);
 return ['review','released'].includes(item.status)&&(!att?.verified||att.revision!==item.attestationRevision)?'changed':item.evidenceStatus;
}
function owActions_(state,actor,item){
 const actions=[];
 if(!owEligible_(state,actor,item)||!owFacilities_.includes(item.site))return actions;
 const att=owAttestation_(state,item),evidence=owEvidenceStatus_(state,item);
 if(att?.verified&&(actor.admin||owStages_.some(stage=>owAssigned_(state,actor,item,stage))))actions.push('verify');
 const current=owAssigned_(state,actor,item,item.stage);
 if(['draft','returned'].includes(item.status)&&current&&att?.verified)actions.push('submit');
 else if(item.status==='review'&&current){
  if(evidence!=='changed'&&!item.participants.includes(actor.userId))actions.push('approve','return');
  if(evidence==='changed')actions.push('reopen');
 }
 if(item.status==='released'&&owStages_.slice(1).some(stage=>owAssigned_(state,actor,item,stage)))actions.push('reopen');
 if(item.status==='review'&&evidence==='changed'&&owStages_.slice(1).some(stage=>owAssigned_(state,actor,item,stage))&&!actions.includes('reopen'))actions.push('reopen');
 return actions;
}
function owPublic_(state,actor,item){
 // Fingerprints and all underlying patient/source values remain server-only.
 const {fingerprint,participants,attestationRevision,...out}=item;
 const att=owAttestation_(state,item);
 return {...out,evidenceStatus:owEvidenceStatus_(state,item),attestationStatus:att?.verified?'confirmed':'unconfirmed',actions:owActions_(state,actor,item)};
}
function owCatalog_(state,actor){
 const all=owRegisters_();
 const legacyKeys=new Map();
 for(const x of [...state.assignments.values(),...state.attestations.values(),...state.items.values()])
   if(!owFacilities_.includes(x.site))legacyKeys.set(owScopeKey_(x.site,x.tab),owScope_(x.site,x.tab));
 const eligible=all.concat([...legacyKeys.values()]).filter(x=>actor.admin||owStages_.some(stage=>owAssigned_(state,actor,{tab:x.register.tab,site:x.site},stage)));
 const registers=new Map();
 for(const x of eligible){
  if(!registers.has(x.register.tab))registers.set(x.register.tab,{value:x.register.tab,label:x.register.displayTitle||x.register.title||x.register.tab,sites:[]});
  registers.get(x.register.tab).sites.push(x.site);
 }
 const directory=actor.admin?accessDirectory_(PropertiesService.getScriptProperties()):{accounts:[],invalid:false};
 if(directory.invalid)owFail_(10);
 return {admin:actor.admin,stages:owStages_.map((value,i)=>({value,label:owLabels_[i]})),sites:[...new Set(eligible.map(x=>x.site))].map(value=>({value,label:owSiteLabel_[value]})),
  registers:[...registers.values()],
  accounts:directory.accounts.filter(({userId,account})=>account.enabled===true&&!systemAccessAccount_(userId)).map(({userId,account})=>({userId,displayName:typeof account.profile?.fullName==='string'?account.profile.fullName.slice(0,160):userId,role:account.role})),
  assignments:[...state.assignments.values()].filter(a=>actor.admin||a.userId===actor.userId),attestations:[...state.attestations.values()].filter(a=>eligible.some(x=>x.site===a.site&&x.register.tab===a.tab)).map(({sourceKey,revision,...a})=>a),reasons:Object.entries(owReasons_).map(([value,label])=>({value,label}))};
}
function owSource_(actor,item){
 const scope=owNewScope_(item.site,item.tab),r=scope.register;
 if(r.department==='iycf'&&!centralClinicalEnabled_())owFail_(11);
 const ss=requiredRegisterBook_(clinicalBooks_(actor,r),r),sheet=ss.getSheetByName(r.tab);
 if(!sheet||sheet.getLastRow()<1)owFail_(11);
 const heads=headers_(r),fields=sheetFields_(r);verifyHeaders_(sheet,heads,r);
 if(!fields.some(f=>f.id==='serviceFacility')||sheet.getLastColumn()<heads.length)owFail_(11);
 const secret=PropertiesService.getScriptProperties().getProperty('SESSION_SECRET');
 if(!/^[a-f0-9]{64}$/.test(secret||''))owFail_(11);
 const mac=v=>Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(JSON.stringify(v),secret));
 return {scope,r,ss,sheet,heads,fields,mac,sourceKey:mac([ss.getId(),r.tab,item.site,"serviceFacility-v1"])};
}
function owSnapshot_(actor,item,attestation){
 const {scope,r,ss,sheet,heads,fields,mac,sourceKey}=owSource_(actor,item);
 if(!attestation?.verified||attestation.sourceKey!==sourceKey)owFail_(14);
 const width=Math.min(sheet.getLastColumn(),heads.length),dateIndex=fields.findIndex(f=>f.id===r.serviceDateField)+5,siteIndex=scope.siteField?fields.findIndex(f=>f.id===scope.siteField)+5:-1;
 if(dateIndex<5||dateIndex>=width||scope.siteField&&(siteIndex<5||siteIndex>=width))owFail_(11);
 let fingerprint=mac([ss.getId(),r.tab,heads.slice(0,width),item.site,item.month]);
 const counts={rows:0,flagged:0,unverifiedDates:0,unverifiedSites:0,invalidReceipts:0,duplicateReceipts:0};
 const receipts=new Set(),authors=new Set(),last=sheet.getLastRow();
 let chunk=[];
 for(let start=2;start<=last;start+=500){
  const rows=sheet.getRange(start,1,Math.min(500,last-start+1),width).getDisplayValues();
  for(const row of rows){
   if(!row.some(v=>v!==''))continue;
   const site=row[siteIndex];
   if(owFacilities_.includes(site)&&site!==item.site)continue;
   const goodDate=validDate(row[dateIndex]);
   if(goodDate&&row[dateIndex].slice(0,7)!==item.month)continue;
   // Undated/uncoded legacy rows are explicitly unallocated; never silently
   // count them as another site or silently certify a month's completeness.
   if(!goodDate)counts.unverifiedDates++;
   else if(site!==item.site)counts.unverifiedSites++;
   else {
    counts.rows++;if(row[3])counts.flagged++;
    if(!isReceipt_(row[0]))counts.invalidReceipts++;
    else if(receipts.has(row[0]))counts.duplicateReceipts++;
    else receipts.add(row[0]);
    if(accessUserIdPattern_.test(row[2]))authors.add(row[2]);
   }
   chunk.push(row);
   if(chunk.length===250){fingerprint=mac([fingerprint,chunk]);chunk=[];}
  }
 }
 if(chunk.length)fingerprint=mac([fingerprint,chunk]);
 return {fingerprint:mac([fingerprint,counts]),counts,authors};
}
function owReason_(action,reason,stage){
 if(action==='verify')return '';
 if(typeof reason!=='string'||!Object.prototype.hasOwnProperty.call(owReasons_,reason))owFail_(5);
 const expected=action==='submit'?'ready':{assistant_mis:'dqa-reviewed',mis_officer:'reconciled',mis_manager:'report-reviewed',meal:'release-approved'}[stage];
 if(['submit','approve'].includes(action)?reason!==expected:!owReturnReasons_.has(reason))owFail_(5);
 return reason;
}
function owStorePackage_(state,actor,item,action,reason,stage){
 const {history,...persist}=item;
 const at=owAppend_(actor,{kind:'package',item:persist,action,reason,previousStage:stage||item.stage});
 item.history=(history||[]).concat({at,userId:actor.userId,action,reason,stage:stage||item.stage});
 state.items.set(item.id,item);return owPublic_(state,actor,item);
}
function workflowStages(token,operation,input){
 let actor=owActor_(token);
 if(!['catalog','list','assign','attest','create','transition'].includes(operation))throw Error('Invalid request.');
 // All mutations, including source fingerprint checks, reauthenticate inside
 // the same script lock used by existing clinical writes/edits and access edits.
 const lock=LockService.getScriptLock();
 lock.waitLock(30000);
 try{
  actor=owActor_(token);
  const state=owRead_();
  if(operation==='catalog')return owCatalog_(state,actor);
  if(operation==='list')return {items:[...state.items.values()].filter(i=>owEligible_(state,actor,i)).map(i=>owPublic_(state,actor,i)).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))};
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid request.');
  if(operation==='attest'){
   actor=operator_(token,'','admin-edit');
   const {site,tab,verified}=input;owNewScope_(site,tab);
   if(typeof verified!=='boolean')throw Error('Invalid request.');
   const sourceKey=verified?owSource_(actor,input).sourceKey:'';
   const entry={kind:'attestation',site,tab,verified,sourceKey,revision:Utilities.getUuid()};
   const at=owAppend_(actor,entry);
   return {attestation:{site,tab,verified,at,userId:actor.userId}};
  }
  if(operation==='assign'){
   actor=operator_(token,'','admin-edit');
   const {site,tab,stage,userId,enabled}=input;
   owNewScope_(site,tab);
   if(!owStages_.includes(stage)||!accessUserIdPattern_.test(userId||'')||typeof enabled!=='boolean'||systemAccessAccount_(userId))owFail_(0);
   if(enabled&&!owCurrentAccount_(userId,tab,stage))owFail_(0);
   if(enabled&&[...state.assignments.values()].some(a=>a.enabled&&a.site===site&&a.tab===tab&&a.userId===userId&&a.stage!==stage))owFail_(9);
   const assignment={site,tab,stage,userId,enabled};
   owAppend_(actor,{kind:'assignment',...assignment});return {assignment};
  }
  if(operation==='create'){
   const {site,tab}=input,month=owMonth_(input.month);
   owNewScope_(site,tab);
   if(!owAssigned_(state,actor,{site,tab},'entry'))owFail_(0);
   if(!owAttestation_(state,{site,tab})?.verified)owFail_(13);
   if(state.keys.has(owPackageKey_(site,tab,month)))owFail_(2);
   const now=new Date().toISOString();
   const item={id:Utilities.getUuid(),revision:1,site,tab,month,stage:'entry',status:'draft',createdBy:actor.userId,updatedBy:actor.userId,updatedAt:now,createdAt:now,evidenceStatus:'unchecked',checkedAt:'',counts:null,fingerprint:'',attestationRevision:'',participants:[],history:[]};
   return {item:owStorePackage_(state,actor,item,'create','','entry')};
  }
  const item=state.items.get(input.id);
  if(!item||!owEligible_(state,actor,item))owFail_(0);
  if(!Number.isInteger(input.revision)||item.revision!==input.revision)owFail_(3);
  const {action}=input;
  if(!owActions_(state,actor,item).includes(action))owFail_(4);
  const reason=owReason_(action,input.reason,item.stage),previousStage=item.stage;
  if(['submit','approve'].includes(action)&&!owReady_(state,item))owFail_(9);
  // Reopen/return never assert freshness and clear old approvals/baseline.
  if(['return','reopen'].includes(action)){
   item.status='returned';item.stage='entry';item.participants=[];item.evidenceStatus='unchecked';item.fingerprint='';item.attestationRevision='';item.checkedAt='';item.counts=null;
  }else {
   const attestation=owAttestation_(state,item);
   if(!attestation?.verified)owFail_(13);
   let snapshot;
   try{snapshot=owSnapshot_(actor,item,attestation);}catch(error){
    if(error.message===owErrors_[14]&&['review','released'].includes(item.status)){
     actor=owActor_(token);if(!owEligible_(state,actor,item))owFail_(0);
     item.evidenceStatus='changed';item.checkedAt=new Date().toISOString();item.revision++;item.updatedAt=item.checkedAt;item.updatedBy=actor.userId;
     owStorePackage_(state,actor,item,'source-changed','source-changed',previousStage);
    }
    throw error;
   }
   // Recheck the active session after the scan before appending anything.
   actor=owActor_(token);
   if(!owActions_(state,actor,item).includes(action))owFail_(0);
   if(action==='verify'){
    item.evidenceStatus=owEvidenceStatus_(state,item)==='changed'?'changed':item.fingerprint?(item.fingerprint===snapshot.fingerprint?'verified':'changed'):'unchecked';
    item.counts=snapshot.counts;item.checkedAt=new Date().toISOString();
   }else if(action==='submit'){
    item.fingerprint=snapshot.fingerprint;item.attestationRevision=attestation.revision;item.counts=snapshot.counts;item.checkedAt=new Date().toISOString();item.evidenceStatus='verified';
    item.participants=[actor.userId];item.stage='assistant_mis';item.status='review';
   }else {
    if(item.participants.includes(actor.userId)||snapshot.authors.has(actor.userId))owFail_(6);
    if(item.fingerprint!==snapshot.fingerprint){
     item.evidenceStatus='changed';item.counts=snapshot.counts;item.checkedAt=new Date().toISOString();
     item.revision++;item.updatedAt=new Date().toISOString();item.updatedBy=actor.userId;
     owStorePackage_(state,actor,item,'source-changed','source-changed',previousStage);
     owFail_(7);
    }
    if(snapshot.counts.unverifiedDates||snapshot.counts.unverifiedSites||snapshot.counts.invalidReceipts||snapshot.counts.duplicateReceipts)owFail_(8);
    item.counts=snapshot.counts;item.checkedAt=new Date().toISOString();item.evidenceStatus='verified';item.participants.push(actor.userId);
    if(item.stage==='meal')item.status='released';
    else item.stage=owStages_[owStages_.indexOf(item.stage)+1];
   }
  }
  item.revision++;item.updatedAt=new Date().toISOString();item.updatedBy=actor.userId;
  return {item:owStorePackage_(state,actor,item,action,reason,previousStage)};
 }finally{lock.releaseLock();}
}
