// MHPSS is deliberately outside ordinary clinical patient lookup, generic
// records export, offline clinical templates, and general-record edit/audit.
const mhpssBootstrapId_='';
const mhpssConfigError_='MHPSS storage is not configured or unavailable.';
const mhpssSafeErrors_=[mhpssConfigError_,'MHPSS clinical access is not assigned.','MHPSS report access is not assigned.','MHPSS record could not be validated.','MHPSS receipt already exists with different content.','MHPSS storage headers do not match.','MHPSS participant not found in your assigned facility.','The participant is already registered. Use Returning Participant.','The episode is closed. Select relapse / new episode.','Close the existing episode before creating a relapse episode.','Event date precedes the latest case record.','MHPSS is busy. Retry using the same form.'];
function mhpssAccess_(token){
 const a=operator_(token,'','profile');
 if(a.iycfBridge||a.role==='hr')throw Error('MHPSS clinical access is not assigned.');
 const prop=PropertiesService.getScriptProperties(), account=account_(a.userId);
 let assigned={};
 try{assigned=JSON.parse(prop.getProperty('MHPSS_CLINICAL_ACCESS')||'{}');}catch{}
 const explicit=Object.prototype.hasOwnProperty.call(assigned,a.userId)&&Array.isArray(assigned[a.userId])?assigned[a.userId]:[];
 const station=account?.profile?.station||'';
 const mappedStation=/^camp\s*[- ]?\s*(\d{1,2}[a-z]?)$/i.exec(station.trim());
 const automatic=!a.admin&&a.tools.includes('mhpssClinical')&&mappedStation?['Camp '+mappedStation[1].toUpperCase()]:[];
 // The owner grants all MHPSS permissions to built-in full-access
 // administrator/coordinator roles. Custom clinical roles remain facility scoped.
 const allFacilities=a.admin===true;
 let known=[];if(allFacilities){try{const x=JSON.parse(prop.getProperty('MHPSS_FACILITIES')||'[]');if(Array.isArray(x))known=x;}catch{}}
 const facilities=(allFacilities?[...new Set(['Camp 21','Camp 4','Camp 5','Camp 12',...(mappedStation?['Camp '+mappedStation[1].toUpperCase()]:[]),...known,...explicit])]:a.tools.includes('mhpssClinical')?[...new Set([...explicit,...automatic])]:[]).filter(mhFacilityName);
 // Download/export/bulk authority is derived from an admin-managed account
 // designation or explicit audit-ID approval, never the submitted provider label.
 let approvedOffline=[];try{const x=JSON.parse(prop.getProperty('MHPSS_OFFLINE_USERS')||'[]');if(Array.isArray(x))approvedOffline=x;}catch{}
 const designation=typeof account?.profile?.designation==='string'?account.profile.designation.trim():'';
 const bulk=allFacilities||facilities.length>0&&(/^(?:senior\s+|junior\s+)?clinical psychologist(?:\s*\([^)]*\))?$/i.test(designation)||approvedOffline.includes(a.userId));
 return {a,facilities,allFacilities,clinical:allFacilities||facilities.length>0,review:allFacilities||facilities.length>0&&a.tools.includes('mhpssReview'),report:allFacilities||a.tools.includes('mhpssReport'),bulk,provider:a.userId};
}
function mhpssBook_(actor){
 const prop=PropertiesService.getScriptProperties(),id=mhpssBootstrapId_||prop.getProperty('MHPSS_SPREADSHEET_ID')||'';
 if(!/^[A-Za-z0-9_-]{20,}$/.test(id)||[actor.spreadsheetId,iycfWorkbookId,emergencyWorkbookId,...['IYCF','IPD','SRH','EPI','LAB','SCANU','REHAB','CHW'].map(k=>prop.getProperty(k+'_SPREADSHEET_ID'))].includes(id))throw Error(mhpssConfigError_);
 try{const b=SpreadsheetApp.openById(id);if(mhpssBootstrapId_&&prop.getProperty('MHPSS_SPREADSHEET_ID')!==id)prop.setProperty('MHPSS_SPREADSHEET_ID',id);return b;}catch{throw Error(mhpssConfigError_);}
}
function mhpssSheet_(book,name,headers=mhpssHeaders){
 const sheet=book.getSheetByName(name);
 if(!sheet||sheet.getLastRow()<1||JSON.stringify(sheet.getRange(1,1,1,headers.length).getDisplayValues()[0])!==JSON.stringify(headers))throw Error('MHPSS storage headers do not match.');
 return sheet;
}
function mhpssFind_(sheet,column,value){
 if(sheet.getLastRow()<2)return [];
 return sheet.getRange(2,column,sheet.getLastRow()-1,1).createTextFinder(value).matchEntireCell(true).matchCase(true).useRegularExpression(false).findAll().map(r=>sheet.getRange(r.getRow(),1,1,mhpssHeaders.length).getDisplayValues()[0]);
}
function mhpssObject_(r){
 const [receipt,hash,submitted,user,action,facility,date,participantId,paperId,name,community,dob,estimatedDob,age,ageUnit,gender,disability,location,respondent,guardian,episode,status,referralSource,primary,extra,screening,note,instrument,preScore,postScore,feedback,destination,slip,referralStatus,followOutcome,closure,groupId,sessionMode,phase,attendance,anonymous,staffCode,provider,eventStatus,sequence,assessmentDate,medication,nextContact]=r;
 function parse(v){try{const a=JSON.parse(v||'[]');return Array.isArray(a)?a:[];}catch{return [];}}
 return {receipt,hash,submitted,user,action,facility,date,participantId,paperId,name,community,dob,estimatedDob,age,ageUnit,gender,disability,location,respondent,guardian,episode,status,referralSource,primary,extra:parse(extra),screening:parse(screening),note,instrument,preScore,postScore,feedback,destination,slip,referralStatus,followOutcome,closure,groupId,sessionMode,phase,attendance:parse(attendance),anonymous:parse(anonymous),staffCode,provider,eventStatus,sequence,assessmentDate,medication,nextContact};
}
function mhpssParticipant_(book,id,facilities,batch=null){
 if(!mhId(id))return null;
 const found=batch?batch.find(mhpssTables.new,8,id):mhpssFind_(mhpssSheet_(book,mhpssTables.new),8,id);
 if(found.length!==1)return null;
 const p=mhpssObject_(found[0]);return (facilities===null||facilities.includes(p.facility))?p:null;
}
function mhpssCaseHistory_(book,id,facilities,batch=null){
 const p=mhpssParticipant_(book,id,facilities,batch);
 if(!p)throw Error('MHPSS participant not found in your assigned facility.');
 const visits=(batch?batch.find(mhpssTables.returning,8,id):mhpssFind_(mhpssSheet_(book,mhpssTables.returning),8,id)).map(mhpssObject_).filter(x=>x.facility===p.facility);
 visits.sort((x,y)=>Number(x.sequence)-Number(y.sequence));
 const latest=visits[visits.length-1]||p;
 return {p,visits,latest};
}
function mhpssLookup_(book,id,access){
 const q=mhText(id,40).toUpperCase();
 let p;
 if(mhId(q))p=mhpssParticipant_(book,q,access.allFacilities?null:access.facilities);
 else if(/^[A-Z0-9-]{3,40}$/.test(q)){
  const rs=mhpssFind_(mhpssSheet_(book,mhpssTables.new),9,q).map(mhpssObject_).filter(x=>access.allFacilities||access.facilities.includes(x.facility));
  if(rs.length===1)p=rs[0];
 }
 if(!p)return null;
 const {latest,visits}=mhpssCaseHistory_(book,p.participantId,access.allFacilities?null:access.facilities);
 // Restricted clinical account, exact ID lookup. No names or case details
 // appear in global patient lookup, reporting, or general audit.
 const corrected=mhpssApprovedCorrections_(book,[p,...visits]);
 return {participantId:p.participantId,name:p.name,paperId:p.paperId,facility:p.facility,community:p.community,gender:p.gender,disability:p.disability,dob:p.dob,estimatedDob:p.estimatedDob,episode:latest.episode,status:latest.status,lastDate:latest.date,sequence:Number(latest.sequence)||1,
  history:corrected.slice(-30).reverse().map(x=>({receipt:x.receipt,date:x.date,episode:x.episode,sequence:x.sequence,service:mhCodeLabel(x.primary),additional:x.extra.map(mhCodeLabel),screening:x.screening.map(mhCodeLabel),eventStatus:x.eventStatus,note:x.note,medication:x.medication,preScore:x.preScore,postScore:x.postScore,instrument:x.instrument,feedback:x.feedback,followOutcome:x.followOutcome,closure:x.closure,referralStatus:x.referralStatus,destination:x.destination,nextContact:x.nextContact}))};
}
function mhpssSave_(book,access,input,receipt,bulk=false,batch=null){
 if(!mhUUID(receipt))throw Error('MHPSS record could not be validated.');
 const lock=batch?null:LockService.getScriptLock();if(lock&&!lock.tryLock(20000))throw Error('MHPSS is busy. Retry using the same form.');
 try{
  const find=(name,column,value)=>batch?batch.find(name,column,value):mhpssFind_(mhpssSheet_(book,name),column,value);
  const today=Utilities.formatDate(new Date(),'Asia/Dhaka','yyyy-MM-dd');
  const checked=mhValidate(input,today,mhAllowedFacilities(access,input));
  if(!checked.ok)return {ok:false,errors:checked.errors};
  const v=checked.values;
  if(input.offlineParticipantId){if(!bulk||!access.bulk||v.action!=='new'||!mhId(input.offlineParticipantId))return {ok:false,errors:{offlineParticipantId:'Invalid or unauthorized offline participant ID.'}};v.offlineParticipantId=input.offlineParticipantId;}
  const hash=digest_(JSON.stringify(v));
  for(const n of Object.values(mhpssTables)){
   const old=find(n,1,receipt);
   if(old.length){const r=mhpssObject_(old[0]);if(old.length!==1||r.user!==access.a.userId||r.hash!==hash)throw Error('MHPSS receipt already exists with different content.');
    return {ok:true,receipt,participantId:r.participantId,sequence:r.sequence,replay:true};}
  }
  const participants=mhpssTables.new;
  let p={},episode='',status='',sequence='',previousServices=[];
  if(v.action==='new'){
   v.paperId=v.paperId.toUpperCase();
   if(v.paperId&&find(participants,9,v.paperId).length)throw Error('The participant is already registered. Use Returning Participant.');
   if(v.dob&&find(participants,10,v.name).map(mhpssObject_).some(x=>x.dob===v.dob&&x.community===v.community&&x.facility===v.facility))throw Error('The participant is already registered. Use Returning Participant.');
   let id=v.offlineParticipantId;
   if(id&&find(participants,8,id).length)throw Error('The participant is already registered. Use Returning Participant.');
   if(!id){do{id='MH-'+Utilities.getUuid().replace(/-/g,'').slice(0,16).toUpperCase();}while(find(participants,8,id).length);}
   v.participantId=id;p=v;episode=Utilities.getUuid();status='Open';sequence=1;
  }
  if(v.action==='returning'){
   const h=mhpssCaseHistory_(book,v.participantId,access.allFacilities?null:access.facilities,batch);p=h.p;previousServices=[h.p,...h.visits];
   if(p.facility!==v.facility)throw Error('MHPSS participant not found in your assigned facility.');
   if(h.visits.some(x=>x.date===v.date&&x.hash===hash))return {ok:false,errors:{record:'Identical encounter already exists. Check the earlier receipt; do not enter it again.'}};
   if(v.date<h.latest.date)throw Error('Event date precedes the latest case record.');
   if(v.episodeAction==='Existing episode'&&h.latest.status==='Closed')throw Error('The episode is closed. Select relapse / new episode.');
   if(v.episodeAction==='Relapse / new episode'&&h.latest.status!=='Closed')throw Error('Close the existing episode before creating a relapse episode.');
   episode=v.episodeAction==='Relapse / new episode'?Utilities.getUuid():h.latest.episode;
   sequence=(Number(h.latest.sequence)||1)+1;status=v.closure?'Closed':'Open';
  }
  if(v.action==='group'){
   for(const id of v.attendance){const member=mhpssParticipant_(book,id,access.allFacilities?null:access.facilities,batch);if(!member||member.facility!==v.facility||member.date>v.date)throw Error('MHPSS participant not found in your assigned facility.');}
  }
  if(['new','returning'].includes(v.action)){v.primary=mhServiceClassification(v.primary,previousServices);v.extra=[...new Set(v.extra.map(code=>mhServiceClassification(code,previousServices)))].filter(code=>code!==v.primary);}
  // Identifying demographics are written only once in Participants. Subsequent
  // event rows contain the opaque participant reference, not duplicative names.
  const row=[receipt,hash,new Date().toISOString(),access.a.userId,v.action,v.facility,v.date,v.participantId||'',v.paperId||'',v.name||'',v.community||'',v.dob||'',v.estimatedDob||'',v.age??'',v.ageUnit||'',v.gender||'',v.disability||'',v.location||'',v.respondent||'',v.guardian||'',episode,status,v.referralSource||'',v.primary||'',JSON.stringify(v.extra||[]),JSON.stringify(v.screening||[]),v.note||'',v.instrument||'',v.preScore||'',v.postScore||'',v.feedback||'',v.destination||'',v.slip||'',v.referralStatus||'',v.followOutcome||'',v.closure||'',v.groupId||'',v.sessionMode||'',v.phase||'',JSON.stringify(v.attendance||[]),JSON.stringify(v.anonymous||[]),v.action==='staff'?v.primary:'',v.provider||'',v.status||'',sequence,v.assessmentDate||'',v.medication||'',v.nextContact||''];
  if(batch){batch.add(mhpssTables[v.action],row);return {ok:true,receipt,participantId:v.participantId||'',sequence};}
  const sheet=mhpssSheet_(book,mhpssTables[v.action]),next=sheet.getLastRow()+1;
  assertWorkbookCapacity_(book,sheet,next,mhpssHeaders.length);
  if(next>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),next-sheet.getMaxRows());
  if(typeof masterMarkConfidential_==='function')masterMarkConfidential_();
  sheet.getRange(next,1,1,row.length).setNumberFormat('@').setValues([row.map(sheetText_)]);
  SpreadsheetApp.flush();
  if(typeof liveAuditRecord_==='function')liveAuditRecord_(access.a,'record saved',{tab:'MHPSS Support Services',sensitive:true,groups:[]},1,[],[]);
  return {ok:true,receipt,participantId:v.participantId||'',sequence};
 }finally{if(lock)lock.releaseLock();}
}
function mhpssReport_(book,access,filters){
 if(!access.report)throw Error('MHPSS report access is not assigned.');
 const {from,to,facility}=filters||{};
 if(!mhDate(from)||!mhDate(to)||from>to||typeof facility!=='string'||facility.length>80)throw Error('MHPSS record could not be validated.');
 const tables=Object.fromEntries(Object.entries(mhpssTables).map(([k,n])=>[k,mhpssSheet_(book,n)]));
 const rows=k=>tables[k].getLastRow()>1?tables[k].getRange(2,1,tables[k].getLastRow()-1,mhpssHeaders.length).getDisplayValues().filter(r=>r[0]).map(mhpssObject_):[];
 const participants=rows('new'),byId=new Map(participants.map(p=>[p.participantId,p]));
 const events=mhpssApprovedCorrections_(book,[...participants,...rows('returning'),...rows('group'),...rows('staff')]);
 const ruleSheet=mhpssSheet_(book,'MHPSS Indicator Rules',mhpssRuleHeaders);
 const ruleRows=ruleSheet.getLastRow()>1?ruleSheet.getRange(2,1,ruleSheet.getLastRow()-1,mhpssRuleHeaders.length).getDisplayValues():[];
 const approved=ruleRows.filter(r=>r[0]&&r[1]&&r[2]&&mhDate(r[3])&&mhDate(r[4])&&r[3]<=r[4]&&mhValidCode(r[5],Object.keys(mhpssCatalog))&&['Contact','Unique person','Consultation','Session'].includes(r[6])&&r[7]&&mhDate(r[8]));
 const r=mhAggregate(events,byId,approved,from,to,facility);
 // No participant IDs, details, record notes or names leave this endpoint.
 return {...r,facilities:[...new Set([...access.facilities,"Camp 21","Camp 4","Camp 5","Camp 12",...events.map(e=>e.facility).filter(Boolean)])].sort()};
}
function mhpssWorkspace(token,action,input,receipt){
 const access=mhpssAccess_(token);
 if(action==='access'){
  let facilities=access.facilities;
  if(access.allFacilities){const book=mhpssBook_(access.a);const found=new Set(facilities);
   for(const n of Object.values(mhpssTables)){const sh=mhpssSheet_(book,n);if(sh.getLastRow()>1)for(const [v] of sh.getRange(2,6,sh.getLastRow()-1,1).getDisplayValues())if(mhFacilityName(v))found.add(v);}
   facilities=[...found].sort();
  }
  return {clinical:access.clinical,review:access.review,report:access.report,bulk:access.bulk,allFacilities:access.allFacilities,facilities};
 }
 if(action==='adminRecords'||action==='adminRecordDetail'||action==='adminReference'){
  if(!access.allFacilities)throw Error('MHPSS clinical access is not assigned.');
  const book=mhpssBook_(access.a);
  if(action==='adminReference'){
   const name=input==='rules'?'MHPSS Indicator Rules':input==='codes'?'MHPSS Codebook':'';
   if(!name)throw Error('MHPSS record could not be validated.');
   const headers=input==='rules'?mhpssRuleHeaders:['Code','Component','Source label'],sh=mhpssSheet_(book,name,headers);
   return {headers,rows:sh.getLastRow()>1?sh.getRange(2,1,sh.getLastRow()-1,headers.length).getDisplayValues():[]};
  }
  return action==='adminRecords'?mhpssAdminRecords_(book,input):mhpssAdminRecordDetail_(book,input);
 }
 if(action==='report'){if(!access.report)throw Error('MHPSS report access is not assigned.');return mhpssReport_(mhpssBook_(access.a),access,input);}
 if(!access.clinical||action==='bulk'&&!access.bulk)throw Error('MHPSS clinical access is not assigned.');
 const book=mhpssBook_(access.a);
 if(action==='bulk')return mhpssBatch_(book,access,input);
 if(action==='correctionDetail')return mhpssCorrectionDetail_(book,access,input);
 if(action==='corrections')return mhpssCorrections_(book,access,input);
 if(action==='requestCorrection')return mhpssRequestCorrection_(book,access,input);
 if(action==='reviewCorrection'){const result=mhpssReviewCorrection_(book,access,input);if(typeof masterMarkConfidential_==='function')masterMarkConfidential_();return result;}
 if(action==='lookup')return mhpssLookup_(book,input,access);
 if(action==='save')return mhpssSave_(book,access,input,receipt);
 throw Error('Invalid request.');
}
// Append-only approved amendments. Original record rows and counting keys
// remain intact. Only clinical follow-up/notes fields are amendable here.
function mhpssCorrectionSheet_(book){return mhpssSheet_(book,'MHPSS Corrections',mhpssCorrectionHeaders);}
function mhpssCorrectionRows_(book){const s=mhpssCorrectionSheet_(book);return s.getLastRow()>1?s.getRange(2,1,s.getLastRow()-1,mhpssCorrectionHeaders.length).getDisplayValues():[];}
function mhpssApprovedCorrections_(book,records){
 const byReceipt=new Map(records.map(r=>[r.receipt,{...r}]));
 for(const row of mhpssCorrectionRows_(book)){if(row[8]!=='Approved'||!byReceipt.has(row[1]))continue;const rec=byReceipt.get(row[1]);try{const patch=JSON.parse(row[7]);for(const k of Object.keys(mhpssCorrectionFields))if(typeof patch[k]==='string')rec[k]=patch[k];}catch{}}
 return records.map(r=>byReceipt.get(r.receipt));
}
function mhpssFindRecord_(book,receipt,access){
 if(!mhUUID(receipt))throw Error('MHPSS record could not be validated.');
 for(const n of [mhpssTables.new,mhpssTables.returning]){
  const r=mhpssFind_(mhpssSheet_(book,n),1,receipt);
  if(r.length===1){const rec=mhpssObject_(r[0]);if(!access.allFacilities&&!access.facilities.includes(rec.facility))break;return mhpssApprovedCorrections_(book,[rec])[0];}
 }
 throw Error('MHPSS participant not found in your assigned facility.');
}
function mhpssCorrectionVersion_(record){return digest_(JSON.stringify(Object.fromEntries(Object.keys(mhpssCorrectionFields).map(k=>[k,record[k]||'']))));}
function mhpssRequestCorrection_(book,access,input){
 const lock=LockService.getScriptLock();if(!lock.tryLock(20000))throw Error('MHPSS is busy. Retry using the same form.');
 try{
  const r=mhpssFindRecord_(book,input?.receipt,access),reason=mhText(input?.reason,300),changes=input?.changes;
  if(!reason||!changes||typeof changes!=='object'||Array.isArray(changes)||!Object.keys(changes).length||Object.keys(changes).some(k=>!Object.prototype.hasOwnProperty.call(mhpssCorrectionFields,k)||typeof changes[k]!=='string'||changes[k].length>mhpssCorrectionFields[k]))throw Error('MHPSS record could not be validated.');
  const patch={};for(const k of Object.keys(changes))if(changes[k]!==r[k])patch[k]=changes[k].trim();
  if(!Object.keys(patch).length)throw Error('MHPSS record could not be validated.');
  const combined={...r,...patch};
  if((combined.preScore||combined.postScore||combined.feedback)&&!combined.instrument||combined.nextContact&&(!mhDate(combined.nextContact)||combined.nextContact<r.date)||Object.prototype.hasOwnProperty.call(patch,'referralStatus')&&(!r.destination||!['Issued','Accepted','Completed','Not completed','Unknown'].includes(patch.referralStatus)))throw Error('MHPSS record could not be validated.');
  const s=mhpssCorrectionSheet_(book),next=s.getLastRow()+1,correction=Utilities.getUuid(),rev=mhpssCorrectionVersion_(r);
  const existing=mhpssCorrectionRows_(book).find(x=>x[1]===r.receipt&&x[3]===access.a.userId&&x[5]===reason&&x[6]===rev&&x[7]===JSON.stringify(patch)&&x[8]==='Pending');
  if(existing)return {ok:true,id:existing[0],replay:true};
  assertWorkbookCapacity_(book,s,next,mhpssCorrectionHeaders.length);if(next>s.getMaxRows())s.insertRowsAfter(s.getMaxRows(),next-s.getMaxRows());
  s.getRange(next,1,1,mhpssCorrectionHeaders.length).setNumberFormat('@').setValues([[correction,r.receipt,r.facility,access.a.userId,new Date().toISOString(),reason,rev,JSON.stringify(patch),'Pending','','',''].map(sheetText_)]);
  SpreadsheetApp.flush();return {ok:true,id:correction};
 }finally{lock.releaseLock();}
}
function mhpssCorrections_(book,access){
 const rows=mhpssCorrectionRows_(book).filter(r=>(access.allFacilities||access.facilities.includes(r[2]))&&(access.review||r[3]===access.a.userId)).slice(-100).reverse();
 return rows.map(r=>({id:r[0],receipt:r[1],facility:r[2],requestedBy:r[3],requestedAt:r[4],reason:r[5],changes:access.review?JSON.parse(r[7]):{},status:r[8],reviewedBy:r[9],reviewedAt:r[10]}));
}
function mhpssReviewCorrection_(book,access,input){
 if(!access.review||!mhUUID(input?.id)||!['Approved','Rejected'].includes(input?.decision))throw Error('MHPSS clinical access is not assigned.');
 const lock=LockService.getScriptLock();if(!lock.tryLock(20000))throw Error('MHPSS is busy. Retry using the same form.');
 try{
  const rows=mhpssCorrectionRows_(book),i=rows.findIndex(r=>r[0]===input.id),r=rows[i];
  if(!r||r[8]!=='Pending'||!access.allFacilities&&!access.facilities.includes(r[2])||r[3]===access.a.userId)throw Error('MHPSS record could not be validated.');
  if(input.decision==='Approved'&&mhpssCorrectionVersion_(mhpssFindRecord_(book,r[1],access))!==r[6])throw Error('MHPSS record could not be validated.');
  mhpssCorrectionSheet_(book).getRange(i+2,9,1,4).setNumberFormat('@').setValues([[input.decision,access.a.userId,new Date().toISOString(),mhText(input.reason,300)].map(sheetText_)]);
  SpreadsheetApp.flush();if(input.decision==='Approved'&&typeof liveAuditRecord_==='function')liveAuditRecord_(access.a,'record edited',{tab:'MHPSS Support Services',sensitive:true,groups:[]},1,[],[]);return {ok:true};
 }finally{lock.releaseLock();}
}

function mhpssCorrectionDetail_(book,access,id){
 if(!access.review||!mhUUID(id))throw Error('MHPSS clinical access is not assigned.');
 const r=mhpssCorrectionRows_(book).find(x=>x[0]===id&&(access.allFacilities||access.facilities.includes(x[2])));
 if(!r)throw Error('MHPSS record could not be validated.');
 const rec=mhpssFindRecord_(book,r[1],access),changes=JSON.parse(r[7]);
 return {status:r[8],reason:r[5],requestedBy:r[3],stale:mhpssCorrectionVersion_(rec)!==r[6],changes:Object.fromEntries(Object.keys(changes).filter(k=>Object.prototype.hasOwnProperty.call(mhpssCorrectionFields,k)).map(k=>[k,{old:rec[k]||'',next:changes[k]}]))};
}

// Individual entries remain receipt-idempotent. Batch requests are bounded,
// ordered and resumable; no overall row limit is imposed on the client's file.

function mhpssBatch_(book,access,entries){
 if(!access.bulk)throw Error('MHPSS clinical access is not assigned.');
 if(!Array.isArray(entries)||!entries.length||entries.length>25||JSON.stringify(entries).length>110000)throw Error('MHPSS record could not be validated.');
 const lock=LockService.getScriptLock();if(!lock.tryLock(20000))throw Error('MHPSS is busy. Retry using the same form.');
 try{
  // One private, request-local index of each required key column. Do not
  // cache identifiers or patient names in shared/global caches.
  const sheets=new Map(),indices=new Map(),pending=new Map(),readRows=new Map(),pendingReceipts=new Map();
  const sheet=name=>{if(!sheets.has(name))sheets.set(name,mhpssSheet_(book,name));return sheets.get(name);};
  function index(name,col){const key=name+'|'+col;if(!indices.has(key)){const sh=sheet(name),map=new Map(),last=sh.getLastRow();if(last>1){const values=sh.getRange(2,col,last-1,1).getDisplayValues();for(let i=0;i<values.length;i++){const value=values[i][0];if(!value)continue;if(!map.has(value))map.set(value,[]);map.get(value).push(i+2);}}indices.set(key,map);}return indices.get(key);}
  const batch={
   find(name,col,value){const hits=index(name,col).get(value)||[];const existing=hits.map(n=>{const k=name+'|'+n;if(!readRows.has(k))readRows.set(k,sheet(name).getRange(n,1,1,mhpssHeaders.length).getDisplayValues()[0]);return readRows.get(k);});return existing.concat((pending.get(name)||[]).filter(r=>String(r[col-1])===value));},
   add(name,row){if(!pending.has(name))pending.set(name,[]);pending.get(name).push(row);pendingReceipts.set(row[0],name);}
  };
  const results=[];
  for(const entry of entries){
   if(!entry||!mhUUID(entry.receipt)){results.push({ok:false,errors:{receipt:'Invalid submission receipt.'}});continue;}
   try{results.push(mhpssSave_(book,access,entry.input,entry.receipt,true,batch));}
   catch(e){const known=mhpssSafeErrors_.includes(e.message);results.push({ok:false,uncertain:!known,errors:{record:known?e.message:'Save not confirmed. Retry this exact receipt.'}});}
  }
  const confirmed=new Set();let stopped=false;
  // Commit participants before dependent encounters/session attendance.
  for(const name of Object.values(mhpssTables)){
   const rows=pending.get(name)||[];if(!rows.length||stopped)continue;
   try{const sh=sheet(name),next=sh.getLastRow()+1,last=next+rows.length-1;assertWorkbookCapacity_(book,sh,last,mhpssHeaders.length);
    if(last>sh.getMaxRows())sh.insertRowsAfter(sh.getMaxRows(),last-sh.getMaxRows());
    if(typeof masterMarkConfidential_==='function')masterMarkConfidential_();
    sh.getRange(next,1,rows.length,mhpssHeaders.length).setNumberFormat('@').setValues(rows.map(r=>r.map(sheetText_)));
    SpreadsheetApp.flush();confirmed.add(name);
    if(typeof liveAuditRecord_==='function')liveAuditRecord_(access.a,'batch saved',{tab:'MHPSS Support Services',sensitive:true,groups:[]},rows.length,[],[]);
   }catch{stopped=true;}
  }
  return {results:results.map(r=>r.ok&&pendingReceipts.has(r.receipt)&&!confirmed.has(pendingReceipts.get(r.receipt))?{ok:false,uncertain:true,errors:{record:'Save not confirmed. Retry the same receipt.'}}:r)};
 }finally{lock.releaseLock();}
}

// Restricted administrator register browser. Only summary columns are sent in
// a bounded page; complete record values are returned only for selected receipt.
function mhpssAdminRecords_(book,input){
 const {table,facility='',from='',to='',query='',cursor=null}=input||{};
 if(!Object.prototype.hasOwnProperty.call(mhpssTables,table)||facility&&!mhFacilityName(facility)||from&&!mhDate(from)||to&&!mhDate(to)||from&&to&&from>to||typeof query!=='string'||query.length>160||cursor!==null&&(!Number.isSafeInteger(cursor)||cursor<2))throw Error('MHPSS record could not be validated.');
 const sheet=mhpssSheet_(book,mhpssTables[table]),last=sheet.getLastRow(),q=query.trim().toLowerCase(),rows=[];
 let end=Math.min(cursor??last,last),scanned=0;
 while(end>=2&&rows.length<30&&scanned<600){
  const start=Math.max(2,end-99);
  const values=sheet.getRange(start,1,end-start+1,mhpssHeaders.length).getDisplayValues();
  let i=values.length-1;
  for(;i>=0&&rows.length<30;i--){scanned++;const r=mhpssObject_(values[i]);if(!r.receipt||facility&&r.facility!==facility||from&&r.date<from||to&&r.date>to||q&&![r.receipt,r.participantId,r.paperId,r.name,r.user,r.provider,r.groupId,mhCodeLabel(r.primary)].some(x=>String(x||'').toLowerCase().includes(q)))continue;
   rows.push({receipt:r.receipt,submitted:r.submitted,user:r.user,action:r.action,facility:r.facility,date:r.date,participantId:r.participantId,paperId:r.paperId,name:r.name,service:mhCodeLabel(r.primary),eventStatus:r.eventStatus,episodeStatus:r.status,provider:r.provider,attendance:r.attendance.length+r.anonymous.reduce((a,x)=>a+(Number(x.count)||0),0)});
  }
  end=start+i;
 }
 return {rows,next:end>=2?end:null,scanned};
}
function mhpssAdminRecordDetail_(book,input){
 const {table,receipt}=input||{};
 if(!Object.prototype.hasOwnProperty.call(mhpssTables,table)||!mhUUID(receipt))throw Error('MHPSS record could not be validated.');
 const found=mhpssFind_(mhpssSheet_(book,mhpssTables[table]),1,receipt);if(found.length!==1)throw Error('MHPSS record could not be validated.');
 const original=mhpssObject_(found[0]),current=mhpssApprovedCorrections_(book,[original])[0];
 // The server holds request hashes, never expose those internal values.
 const sanitize=({hash,...r})=>({...r,primaryLabel:mhCodeLabel(r.primary),extraLabels:r.extra.map(mhCodeLabel),screeningLabels:r.screening.map(mhCodeLabel),referralSourceLabel:mhCodeLabel(r.referralSource)});
 const amendments=mhpssCorrectionRows_(book).filter(r=>r[1]===receipt).map(r=>({id:r[0],requestedBy:r[3],requestedAt:r[4],reason:r[5],changes:JSON.parse(r[7]),status:r[8],reviewedBy:r[9],reviewedAt:r[10],reviewReason:r[11]}));
 return {original:sanitize(original),current:sanitize(current),amendments};
}
