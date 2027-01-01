// Near-real-time workspace presence and committed-operation metadata.
// Never accept a client-entered field value, free-form label, record ID, or patient identifier.
const livePresenceSeconds_ = 45;
const livePresenceMinMs_ = 10000;
const liveAuditSheetName_ = 'Activity metadata';
const liveAuditBookProperty_ = 'LIVE_AUDIT_SPREADSHEET_ID';
const liveAuditHeader_ = ['UTC time','Account','Action','Register','Records','Receipts','Changed field IDs','Target account/role'];
const liveAuditAdminFields_={loginId:'Login User ID',role:'Role',enabled:'Sign-in status',fullName:'Full name',email:'Email',phone:'Contact number',designation:'Designation',station:'Work station',supervisorName:'Supervisor name',supervisorPhone:'Supervisor contact',profile:'Account profile',tools:'Tool permissions',registers:'Register permissions',label:'Role name'};
const liveAuditActions_ = ['record saved','batch saved','record edited','account created','account updated','account enabled','account disabled','password reset','account removed','authenticator enrolled','authenticator replaced','role created','role updated','role removed','dashboard export'];
const liveAreas_ = {
  workspace:'Dataverse workspace', guide:'Guide', clinical:'Clinical register',
  bulk:'Bulk entry', quality:'Clinical dashboard', records:'Saved records',
  editRequests:'Edit requests', account:'Account management', role:'Role management',
  accountCreator:'Account Creator', profile:'My profile', connections:'Google Sheet connections',
  audit:'Live activity & audit', forms:'Form Creator', training:'Training Database',
  staff:'Staff Database', photo:'Photo Archive', mhpss:'MHPSS confidential workspace'
};

function liveMetadata_(actor, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some(k=>!['area','tab','field','activity'].includes(k)) ||
      !Object.prototype.hasOwnProperty.call(liveAreas_,input.area) ||
      !['viewing','working','idle'].includes(input.activity)) throw new Error('Invalid request.');
  const area=input.area;
  const register = ['clinical','bulk','records'].includes(area)
    ? schema.registers.find(r=>r.tab===input.tab) : null;
  if (['clinical','bulk','records'].includes(area)) {
    const rule=actor.permissions[input.tab];
    if (!register || !rule || (!rule.write && !['own','all'].includes(rule.read)) ||
        (area==='bulk' && !rule.write) || (area==='records' && !['own','all'].includes(rule.read))) {
      throw new Error('Invalid request.');
    }
  } else if (input.tab || input.field) throw new Error('Invalid request.');
  if (['account','role','accountCreator','connections','audit'].includes(area) && !actor.admin) throw new Error('Invalid request.');
  if (area==='editRequests' && !actor.reviewer && !Object.values(actor.permissions).some(r=>r.write)) throw new Error('Invalid request.');
  if (area==='quality' && !Object.values(actor.permissions).some(r=>r.read!=='none')) throw new Error('Invalid request.');
  const tool={staff:'staff',forms:'forms',training:'training',photo:'photo'}[area];
  if(area==='mhpss'&&!actor.tools.some(t=>['mhpssClinical','mhpssReport'].includes(t)))throw new Error('Invalid request.');
  if(tool && !actor.tools.includes(tool)) throw new Error('Invalid request.');
  if (input.field && (!['clinical','bulk'].includes(area) || typeof input.field!=='string' || !actor.permissions[input.tab].write)) throw new Error('Invalid request.');
  const field=input.field && register && fieldsFor(register).find(f=>f.id===input.field);
  if(input.field && !field)throw new Error('Invalid request.');
  return {area,tab:register?.tab||'',field:field?.id||'',activity:input.activity};
}

function livePresence(token,input) {
  const actor=operator_(token,'','profile');
  if (actor.iycfBridge) throw new Error('Invalid request.');
  const meta=liveMetadata_(actor,input);
  const cache=CacheService.getScriptCache();
  const key='live-presence:'+actor.userId;
  const old=cache.get(key);
  const now=Date.now();
  if(old) {
    try { if(now-JSON.parse(old).at<livePresenceMinMs_)return {accepted:false}; } catch {}
  }
  const cachedSession=JSON.parse(cache.get('session:'+digest_(token))||'null');
  if (!cachedSession || cachedSession.expires<=now) throw new Error('Sign in again.');
  // Session credential version is one-way auth metadata, remains server cache only.
  cache.put(key,JSON.stringify({...meta,at:now,expires:cachedSession.expires,version:cachedSession.version}),livePresenceSeconds_);
  return {accepted:true,at:now};
}

function livePresenceList(token) {
  const actor=operator_(token,'','admin-edit');
  if (actor.iycfBridge) throw new Error('Invalid request.');
  const settings=PropertiesService.getScriptProperties();
  const ids=settings.getKeys().filter(k=>k.startsWith('USER.')).map(k=>k.slice(5)).filter(id=>accessUserIdPattern_.test(id));
  const cache=CacheService.getScriptCache(), now=Date.now(), rows=[];
  const secret=settings.getProperty('SESSION_SECRET');
  for(let start=0;start<ids.length;start+=100) {
    const keys=ids.slice(start,start+100).map(id=>'live-presence:'+id);
    const entries=cache.getAll(keys);
    for (const [key,raw] of Object.entries(entries)) {
      try {
        const id=key.slice('live-presence:'.length), value=JSON.parse(raw);
        if(!Number.isFinite(value.at)||now-value.at>livePresenceSeconds_*1000||value.expires<=now)continue;
        const account=account_(id);
        if(!account||!secret||value.version!==accountCredentialVersion_(secret,account))continue;
        const meta=liveMetadata_({permissions:rolePermissions_(account.role),admin:hasFullAccess_(account.role),
          reviewer:toolPermissions_(account.role).includes('review')||(!isManagedRole_(account.role)&&canReviewEdits_(id)),
          tools:toolPermissions_(account.role)},value && {area:value.area,tab:value.tab,field:value.field,activity:value.activity});
        const register=schema.registers.find(r=>r.tab===meta.tab);
        const field=meta.field && register && fieldsFor(register).find(f=>f.id===meta.field);
        rows.push({userId:id,loginId:managedLoginId_(id,account),name:typeof account.profile?.fullName==='string'?account.profile.fullName.slice(0,160):'',
          role:account.role,area:liveAreas_[meta.area],register:register?(register.displayTitle||register.title||register.tab):'',
          field:field?(field.displayLabel||field.label):'',activity:meta.activity,lastSeen:new Date(value.at).toISOString()});
      } catch { /* Skip expired or corrupt data, not the whole list. */ }
    }
  }
  return {asOf:new Date(now).toISOString(),expiresAfterSeconds:livePresenceSeconds_,rows:rows.sort((a,b)=>b.lastSeen.localeCompare(a.lastSeen))};
}

// Private separate workbook, owned by this Apps Script's executing account.
// Do not move or share it automatically. Caller already holds the script write lock.
function liveAuditBook_(create) {
  const settings=PropertiesService.getScriptProperties();
  const id=settings.getProperty(liveAuditBookProperty_);
  if(id)return SpreadsheetApp.openById(id);
  if (!create)return null;
  const book=SpreadsheetApp.create('PHD Dataverse — Activity audit metadata');
  const sheet=book.getSheets()[0];
  sheet.setName(liveAuditSheetName_);
  sheet.getRange(1,1,1,liveAuditHeader_.length).setValues([liveAuditHeader_]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  settings.setProperty(liveAuditBookProperty_,book.getId());
  return book;
}

function liveAuditRecord_(actor,action,register,count,receipts,fieldIds,target,strict=false) {
  if(!actor?.userId||actor.iycfBridge||!liveAuditActions_.includes(action))return;
  let lock,locked=false;
  try {
    if(strict){lock=LockService.getScriptLock();locked=lock.tryLock(5000);if(!locked)throw Error('Audit lock unavailable.');}
    const tab=register?.tab||'';
    const permitted=new Set(register?fieldsFor(register).map(f=>f.id):Object.keys(liveAuditAdminFields_));
    const fields=(Array.isArray(fieldIds)?fieldIds:[]).filter(id=>permitted.has(id));
    // Confidential registers never export record references into this metadata log.
    const safeReceipts=register?.sensitive?[]:(Array.isArray(receipts)?receipts:[receipts]).filter(isReceipt_).slice(0,100);
    const book=liveAuditBook_(true), sheet=book.getSheetByName(liveAuditSheetName_);
    const last=sheet.getLastRow();
    const header=sheet.getRange(1,1,1,liveAuditHeader_.length).getDisplayValues()[0];
    if(header.join('\u0000')!==liveAuditHeader_.join('\u0000'))throw new Error('Audit header mismatch');
    if(last+1>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),Math.min(100,last+1-sheet.getMaxRows()+99));
    const row=[new Date().toISOString(),actor.userId,action,tab,String(Math.max(0,Math.min(100,Number(count)||0))),
      JSON.stringify(safeReceipts),JSON.stringify([...new Set(fields)]),
      !register&&typeof target==='string'&&(action==='dashboard export'?/^(ALL|T[1-4])$/.test(target):/^(account|password) /.test(action)?accessUserIdPattern_.test(target):accessRoleKeyPattern_.test(target))?target:''];
    sheet.getRange(last+1,1,1,row.length).setNumberFormat('@').setValues([row.map(sheetText_)]);
  } catch {
    // The actual committed clinical record and authorized edit history retain their
    // existing immutable receipt/operator metadata even if the supplementary log fails.
    try{PropertiesService.getScriptProperties().setProperty('LIVE_AUDIT_LAST_FAILURE',new Date().toISOString());}catch{}
    console.warn('Dataverse activity metadata could not be written.');
    if(strict)throw Error(dashboardExportError_);
  }finally{if(locked)lock.releaseLock();}
}

function liveAuditEvents(token,before) {
  const actor=operator_(token,'','admin-edit');
  if(actor.iycfBridge) throw new Error('Invalid request.');
  const settings=PropertiesService.getScriptProperties();
  const failureAt=settings.getProperty('LIVE_AUDIT_LAST_FAILURE')||'';
  const book=liveAuditBook_(false);
  if(!book)return {rows:[],next:null,failureAt,initialized:false};
  const sheet=book.getSheetByName(liveAuditSheetName_);
  if(!sheet||sheet.getLastRow()<1) throw new Error('Invalid request.');
  if(sheet.getRange(1,1,1,liveAuditHeader_.length).getDisplayValues()[0].join('\u0000')!==liveAuditHeader_.join('\u0000'))throw new Error('Invalid request.');
  if(before!=null&&(!Number.isInteger(before)||before<2))throw new Error('Invalid request.');
  const last=Math.min(sheet.getLastRow(),before==null?sheet.getLastRow():before-1),start=Math.max(2,last-99);
  if(last<2)return {rows:[],next:null,failureAt,initialized:true};
  const rows=[];
  for(const row of sheet.getRange(start,1,last-start+1,liveAuditHeader_.length).getDisplayValues().reverse()) {
    const [at,userId,action,tab,count,receiptsJson,fieldsJson,target]=row;
    if(!liveAuditActions_.includes(action)||!Number.isFinite(Date.parse(at))||!accessUserIdPattern_.test(userId))continue;
    const register=schema.registers.find(r=>r.tab===tab)||(tab==='MHPSS Support Services'?{tab,title:'MHPSS Support Services',sensitive:true,groups:[]}:null);
    if(tab&&!register)continue;
    const fields=register?fieldsFor(register):[];
    let receipts=[],changes=[];
    try {
      if(!register?.sensitive)receipts=JSON.parse(receiptsJson).filter(isReceipt_).slice(0,100);
      changes=register?JSON.parse(fieldsJson).map(id=>fields.find(f=>f.id===id)).filter(Boolean).map(f=>f.displayLabel||f.label):JSON.parse(fieldsJson).filter(id=>Object.prototype.hasOwnProperty.call(liveAuditAdminFields_,id)).map(id=>liveAuditAdminFields_[id]);
    }catch{}
    rows.push({at,userId,action,tab:register?.tab||'',register:register?(register.displayTitle||register.title||register.tab):'',
      count:Number(count)||0,receipts,fields:changes,restricted:Boolean(register?.sensitive),target:!register&&typeof target==='string'&&(action==='dashboard export'?/^(ALL|T[1-4])$/.test(target):/^(account|password) /.test(action)?accessUserIdPattern_.test(target):accessRoleKeyPattern_.test(target))?target:''});
  }
  return {rows,next:start>2?start:null,failureAt,initialized:true};
}

// Explicit, targeted access to a committed current snapshot. No patient values
// enter the presence cache or metadata workbook. Confidential registers are
// excluded even for this consolidated administrator dashboard.
function liveAuditRecordDetail(token,tab,receipt) {
  const actor=operator_(token,tab,'admin-edit');
  const register=schema.registers.find(r=>r.tab===tab);
  if(!register||register.sensitive||!isReceipt_(receipt)||actor.iycfBridge||actor.permissions[tab]?.read!=='all')throw new Error('Invalid request.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try {
    operator_(token,tab,'admin-edit');
    const books=clinicalBooks_(actor,register);
    const record=submittedRow_(requiredRegisterBook_(books,register),tab,receipt,null);
    const values=recordFromRow_(register,record.row).values;
    return {register:register.displayTitle||register.title||register.tab,receipt,current:true,asOf:new Date().toISOString(),
      fields:fieldsFor(register).map(field=>({label:field.displayLabel||field.label,value:String(values[field.id]??'')}))};
  } finally { lock.releaseLock(); }
}
