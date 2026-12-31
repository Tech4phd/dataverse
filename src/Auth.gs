const sessionSeconds = 1800;
const dummyPasswordHash = '$2b$12$OAKriZ9YLSAxA1Nl/OjNgu2tHIquql9v5CaSAJz/vUMTbHvtbXACy';

function propertyJson_(name) {
  const content = PropertiesService.getScriptProperties().getProperty(name);
  return content ? JSON.parse(content) : null;
}

function account_(userId) {
  const account = propertyJson_('USER.' + userId);
  return account?.removed !== true && account?.enabled === true &&
    (account.credentialEpoch === undefined || (typeof account.credentialEpoch === 'string' && /^[a-f0-9-]{36}$/i.test(account.credentialEpoch))) &&
    (account.loginId === undefined || (typeof account.loginId === 'string' && accessUserIdPattern_.test(account.loginId))) &&
    typeof account.role === 'string' && /^[a-z][a-z0-9_-]{0,39}$/.test(account.role) &&
    typeof account.hash === 'string' && /^\$2b\$12\$[./A-Za-z0-9]{53}$/.test(account.hash)
    ? account : null;
}

const standardRoles_ = {
  'assistant-officer-mis': 'Assistant Officer MIS',
  'officer-mis': 'Officer MIS',
  'program-team': 'Program Team'
};
const isStandardRole_ = role => Object.prototype.hasOwnProperty.call(standardRoles_, role);

function rolePermissions_(name) {
  if (name === 'hr') return {};
  if (hasFullAccess_(name)) return Object.fromEntries(schema.registers.map(register => [
    register.tab, { read: 'all', write: true }
  ]));
  const role = propertyJson_('ROLE.' + name);
  if (!role && isStandardRole_(name)) {
    const entry = name === 'assistant-officer-mis';
    return Object.fromEntries(schema.registers.filter(register=>!register.sensitive).map(register => [
      register.tab, { read: entry ? 'none' : 'all', write: entry }
    ]));
  }
  if (!role || role.removed === true || typeof role.registers !== 'object' || !role.registers) return Object.create(null);
  const permissions = Object.create(null);
  for (const register of schema.registers) {
    const rule = role.registers[register.tab];
    if (rule && ['own', 'all', 'none'].includes(rule.read) && typeof rule.write === 'boolean') {
      permissions[register.tab] = { read: rule.read, write: rule.write };
    }
  }
  return permissions;
}

const assignableTools_ = {
  staff:'Staff Database', staffEdit:'Staff enrollment and editing', forms:'Form Creator',
  training:'Training Database, invitations and attendance', photo:'Photo Archive',
  review:'Review clinical edit requests', mhpssClinical:'MHPSS confidential clinical entry (assigned facility)', mhpssReport:'MHPSS aggregate reports', mhpssReview:'MHPSS restricted correction review (clinical assignment required)'
};

function toolPermissions_(role) {
  if (hasFullAccess_(role)) return Object.keys(assignableTools_);
  if (role === 'hr') return ['staff','staffEdit','forms'];
  const config = propertyJson_('ROLE.' + role);
  if (config?.removed === true) return [];
  if (!Array.isArray(config?.tools)) return role.startsWith('custom-') ? [] : ['staff'];
  return config.tools.filter(tool => Object.prototype.hasOwnProperty.call(assignableTools_, tool));
}

function isManagedRole_(role) {
  return role.startsWith('custom-') || Array.isArray(propertyJson_('ROLE.' + role)?.tools);
}

function hasRoleAccess_(role) {
  return role === 'hr' || (isManagedRole_(role) && toolPermissions_(role).length > 0) ||
    Object.values(rolePermissions_(role)).some(rule => rule.write || rule.read !== 'none');
}

// Access removal reserves the historical ID without retaining its password hash,
// profile or role permissions. These private tombstones also preserve who
// revoked the credential/role and when, in the same atomic property write.
const accessUserIdPattern_ = /^[a-z0-9][a-z0-9._@-]{2,63}$/;
const accessRoleKeyPattern_ = /^[a-z][a-z0-9_-]{0,39}$/;
const managedProfileLimits_ = {fullName:160,email:254,phone:30,designation:120,station:160,supervisorName:160,supervisorPhone:30};
const accountManagementErrors_ = {
  stale:'This account has changed. Reload the account dashboard and try again.',
  role:'Choose an available non-administrator role.',
  invalid:'Enter valid account details and choose at least one change.',
  protected:'This administrator or system account is protected and cannot be edited or reset here.'
};

function managedLoginId_(userId,account) {
  return account?.loginId === undefined ? userId : account.loginId;
}

// The USER key is immutable and remains the audit/ownership identifier. An
// alias is an internal reservation, not a credential: the account's current
// loginId must also match on every sign-in. Old aliases can never grant access.
function resolveLoginAccount_(loginId) {
  const settings = PropertiesService.getScriptProperties();
  const direct = settings.getProperty('USER.'+loginId);
  const alias = settings.getProperty('LOGIN.'+loginId);
  // A collision introduced manually is ambiguous; deny both interpretations.
  if (direct !== null && direct !== undefined && alias !== null && alias !== undefined) return null;
  const userId = direct !== null && direct !== undefined ? loginId : alias;
  if (typeof userId !== 'string' || !accessUserIdPattern_.test(userId)) return null;
  const account = account_(userId);
  if (!account || managedLoginId_(userId,account) !== loginId) return null;
  return {userId,account};
}

function accountCredentialVersion_(secret,account) {
  // Preserve existing sessions for accounts without an epoch. Once a
  // credential or access state changes, rotate an epoch even if values later
  // change back; old sessions must not become valid again.
  return digest_(secret + account.hash + (account.credentialEpoch ? ':'+account.credentialEpoch : ''));
}

function unavailableLoginId_(settings,loginId) {
  return settings.getProperty('USER.'+loginId) != null || settings.getProperty('LOGIN.'+loginId) != null;
}

const accessRemovalErrors_ = {
  accountMissing:'That account is unavailable or has already been removed.',
  accountProtected:'This account is protected and cannot be removed here.',
  roleProtected:'Only administrator-created custom roles can be removed here.',
  roleMissing:'That custom role is unavailable or has already been removed.',
  roleAssigned:'This role is assigned to one or more accounts. Remove those accounts before removing the role.',
  directoryInvalid:'An account configuration could not be verified. Ask a Dataverse deployment administrator to review the configuration.'
};

// Read the directory in one snapshot. Never expose raw property data. A
// malformed account is not safely removable or proof of an unassigned role.
function accessDirectory_(settings) {
  const snapshot = settings.getProperties();
  const accounts = [];
  let invalid = false;
  for (const key of Object.keys(snapshot)) {
    if (!key.startsWith('USER.')) continue;
    const userId = key.slice(5);
    let account;
    try { account = JSON.parse(snapshot[key]); } catch {}
    if (!accessUserIdPattern_.test(userId) || !account || typeof account !== 'object' || Array.isArray(account) ||
        typeof account.role !== 'string' || !accessRoleKeyPattern_.test(account.role)) {
      invalid = true;
      continue;
    }
    if (account.removed === true) {
      // Valid tombstones neither authenticate nor count as assigned accounts.
      if (account.enabled !== false || Object.prototype.hasOwnProperty.call(account,'hash') ||
          Object.prototype.hasOwnProperty.call(account,'profile')) invalid = true;
      continue;
    }
    const loginId=managedLoginId_(userId,account);
    if (typeof loginId!=='string'||!accessUserIdPattern_.test(loginId)||
        (loginId===userId&&Object.prototype.hasOwnProperty.call(snapshot,'LOGIN.'+loginId))||
        (loginId!==userId&&(snapshot['LOGIN.'+loginId]!==userId||Object.prototype.hasOwnProperty.call(snapshot,'USER.'+loginId)))) {
      invalid=true;
      continue;
    }
    accounts.push({userId,account});
  }
  return {accounts,invalid};
}

function protectedAccessAccount_(userId, role, actorId) {
  // HR is a fixed role, but an individual HR account is not a system admin.
  return userId === actorId || hasFullAccess_(role) ||
    /^(?:chw-|photo-admin-)/.test(userId);
}

function accessRoleLabel_(role) {
  if (role === 'admin') return 'Administrator (full access)';
  if (role === 'project-coordinator') return 'Project Coordinator (full access)';
  if (role === 'hr') return 'HR (staff records)';
  const label = propertyJson_('ROLE.' + role)?.label;
  return typeof label === 'string' && label.length <= 80 ? label : isStandardRole_(role) ? standardRoles_[role] : role;
}

function accountAdminList(token) {
  const actor = operator_(token, '', 'admin-edit');
  const directory = accessDirectory_(PropertiesService.getScriptProperties());
  if (directory.invalid) throw new Error(accessRemovalErrors_.directoryInvalid);
  const roleLabels = new Map();
  return {accounts:directory.accounts.map(({userId,account})=>{
    if (!roleLabels.has(account.role)) roleLabels.set(account.role,accessRoleLabel_(account.role));
    const removable = !protectedAccessAccount_(userId,account.role,actor.userId);
    const fullName = typeof account.profile?.fullName === 'string' ? account.profile.fullName.slice(0,160) : '';
    return {userId,loginId:managedLoginId_(userId,account),fullName,role:account.role,roleLabel:roleLabels.get(account.role),
      enabled:account.enabled === true,removable,reason:removable?'':accessRemovalErrors_.accountProtected};
  }).sort((a,b)=>a.userId.localeCompare(b.userId))};
}

function managementProfile_(account) {
  return Object.fromEntries(Object.entries(managedProfileLimits_).map(([key,max])=>
    [key, typeof account.profile?.[key]==='string'?account.profile[key].slice(0,max):'']));
}

function accountManagementRevision_(userId,account) {
  // This optimistic revision does not hash or include a password hash, photo,
  // session token or secret. The account update nonce changes on management edits.
  return digest_(JSON.stringify([userId,managedLoginId_(userId,account),account.role,
    account.enabled===true,managementProfile_(account),account.managementRevision||'']));
}

// Private deploy-time fallback; the public repository never carries a real address.
// Changing ADMIN_OTP_EMAIL in Script Properties requires deployment-owner access.
const adminOtpBootstrapEmail_ = '';
const adminOtpErrors_ = {
  required:'Administrator changes require a fresh OTP verification code.',
  unavailable:'Administrator OTP is not configured. Ask the deployment owner.',
  wait:'Too many OTP requests. Wait before requesting another code.',
  invalid:'The OTP is incorrect, expired, or no longer valid. Request a new code if necessary.',
  delivery:'OTP delivery failed. No administrator change was made.',
  last:'At least one other active, valid administrator must remain. Create and verify a replacement first.',
  totpUnavailable:'Google Authenticator is not set up. Use email verification or enroll the security phone.',
  totpSetup:'Authenticator setup expired or was replaced. Start setup again using email OTP.',
  totpInvalid:'Authenticator code is incorrect, expired or already used. Wait for a new code and try again.'
};
function adminOtpEmail_(settings=PropertiesService.getScriptProperties()) {
  const value=(settings.getProperty('ADMIN_OTP_EMAIL')||adminOtpBootstrapEmail_).trim();
  return /^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(value)&&value.length<=254?value:'';
}
function systemAccessAccount_(id){return /^(?:chw-|photo-admin-)/.test(id);}
function privilegedAccount_(role){return hasFullAccess_(role);}
function adminOtpMac_(value,secret){
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(value,secret));
}
function adminOtpEqual_(a,b){
  if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;
  let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;
}
// RFC 4226 / RFC 6238, SHA-1, six digits, 30-second step. The single
// institutional security phone belongs to the same designated verifier as the
// fixed mailbox. No enrolled secret is ever included in a list or audit event.
const adminTotpAlphabet_='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function adminTotpEncode_(bytes){
  let bits=0,acc=0,result='';
  for(const raw of bytes){acc=(acc<<8)|(raw&255);bits+=8;while(bits>=5){bits-=5;result+=adminTotpAlphabet_[(acc>>>bits)&31];}acc&=(1<<bits)-1;}
  if(bits)result+=adminTotpAlphabet_[(acc<<(5-bits))&31];return result;
}
function adminTotpDecode_(text){
  if(typeof text!=='string'||!/^[A-Z2-7]{32}$/.test(text))throw new Error(adminOtpErrors_.totpUnavailable);
  let acc=0,bits=0;const bytes=[];
  for(const ch of text){acc=(acc<<5)|adminTotpAlphabet_.indexOf(ch);bits+=5;if(bits>=8){bits-=8;const n=(acc>>>bits)&255;bytes.push(n>127?n-256:n);acc&=(1<<bits)-1;}}
  return bytes;
}
function adminTotpAt_(secret,step,digits=6){
  if(!Number.isSafeInteger(step)||step<0)throw new Error(adminOtpErrors_.totpInvalid);
  const counter=Array(8).fill(0);let n=step;
  for(let i=7;i>=0;i--){const b=n%256;counter[i]=b>127?b-256:b;n=Math.floor(n/256);}
  const mac=Utilities.computeHmacSignature(Utilities.MacAlgorithm.HMAC_SHA_1,counter,adminTotpDecode_(secret));
  const offset=mac[mac.length-1]&15;
  const binary=((mac[offset]&127)*16777216+(mac[offset+1]&255)*65536+(mac[offset+2]&255)*256+(mac[offset+3]&255));
  return String(binary%(10**digits)).padStart(digits,'0');
}
function adminTotpMatch_(secret,code,now,lastStep){
  const step=Math.floor(now/30000);
  // Accept at most one adjacent step for phone clock skew, but never replay
  // an accepted step, even from a different account or browser session.
  let match=-1;
  for(const candidate of [step-1,step,step+1])if(candidate>=0&&adminOtpEqual_(adminTotpAt_(secret,candidate),code)&&candidate>lastStep)match=Math.max(match,candidate);
  return match;
}
function adminTotpConfig_(){
  const config=propertyJson_('ADMIN_TOTP_CONFIG');
  return config&&typeof config.version==='string'&&/^[a-f0-9-]{36}$/i.test(config.version)&&
    typeof config.secret==='string'&&/^[A-Z2-7]{32}$/.test(config.secret)&&Number.isSafeInteger(config.lastStep)?config:null;
}
function adminVerificationOptions(token){
  operator_(token,'','admin-edit');
  return {email:!!adminOtpEmail_(),authenticator:!!adminTotpConfig_()};
}
function adminTotpSeed_(id,serverSecret){
  return adminTotpEncode_(Utilities.computeHmacSha256Signature('dataverse-admin-totp:'+id,serverSecret).slice(0,20));
}
function beginAdminTotpSetup(token,otp){
  return locked_(()=>{
    const actor=operator_(token,'','admin-edit'),settings=PropertiesService.getScriptProperties();
    // Enrolling/replacing the security phone must be authorized by the
    // preconfigured EMAIL mailbox, never by a new or existing TOTP code.
    if(otp?.method==='authenticator')throw new Error(adminOtpErrors_.required);
    consumeAdminOtp_(settings,actor,token,'totp-setup',actor.userId,'',otp);
    const id=Utilities.getUuid(),existing=adminTotpConfig_(),secret=adminTotpSeed_(id,settings.getProperty('SESSION_SECRET'));
    settings.setProperty('ADMIN_TOTP_PENDING.'+actor.userId,JSON.stringify({id,session:digest_(token),expires:Date.now()+600000,
      attempts:0,priorVersion:existing?.version||''}));
    return {setupId:id,setupKey:secret,accountName:'PHD Dataverse Security',expiresSeconds:600,replacing:!!existing};
  });
}
function finishAdminTotpSetup(token,setupId,code){
  if(typeof setupId!=='string'||typeof code!=='string'||!/^\d{6}$/.test(code))throw new Error(adminOtpErrors_.totpInvalid);
  return locked_(()=>{
    const actor=operator_(token,'','admin-edit'),settings=PropertiesService.getScriptProperties(),key='ADMIN_TOTP_PENDING.'+actor.userId;
    const pending=propertyJson_(key),existing=adminTotpConfig_();
    if(!pending||pending.id!==setupId||pending.session!==digest_(token)||pending.expires<=Date.now()||pending.attempts>=5||
      pending.priorVersion!==(existing?.version||''))throw new Error(adminOtpErrors_.totpSetup);
    const secret=adminTotpSeed_(pending.id,settings.getProperty('SESSION_SECRET')),step=adminTotpMatch_(secret,code,Date.now(),-1);
    pending.attempts++;
    settings.setProperty(key,JSON.stringify(pending));
    if(step<0)throw new Error(adminOtpErrors_.totpInvalid);
    // New key becomes active only after a real matching code. Existing key is
    // retained until that moment. Enrollment code itself is already consumed.
    settings.setProperty('ADMIN_TOTP_CONFIG',JSON.stringify({version:pending.id,secret,lastStep:step,activatedAt:new Date().toISOString()}));
    pending.expires=0;settings.setProperty(key,JSON.stringify(pending));
    if(typeof liveAuditRecord_==='function')liveAuditRecord_(actor,existing?'authenticator replaced':'authenticator enrolled',null,1,[],[],actor.userId);
    return {enabled:true,replaced:!!existing};
  });
}
function issueAdminTotpChallenge_(settings,actor,token,action,target,revision){
  const config=adminTotpConfig_();
  if(!config)throw new Error(adminOtpErrors_.totpUnavailable);
  const now=Date.now(),key='ADMIN_TOTP_CHALLENGE.'+actor.userId,old=propertyJson_(key);
  if(old&&!old.used&&now-old.sentAt<5000)throw new Error(adminOtpErrors_.wait);
  const id=Utilities.getUuid();
  settings.setProperty(key,JSON.stringify({id,session:digest_(token),action,target,revision,version:config.version,sentAt:now,
    expires:now+300000,attempts:0,used:false}));
  return {challengeId:id,method:'authenticator',expiresSeconds:300};
}
function consumeAdminTotp_(settings,actor,token,action,target,revision,otp){
  if(action==='totp-setup')throw new Error(adminOtpErrors_.required);
  const config=adminTotpConfig_(),now=Date.now(),key='ADMIN_TOTP_CHALLENGE.'+actor.userId,record=propertyJson_(key);
  if(!config||!record||record.used||record.attempts>=5||record.expires<=now||record.id!==otp.challengeId||record.version!==config.version||
    record.session!==digest_(token)||record.action!==action||record.target!==target||record.revision!==revision)throw new Error(adminOtpErrors_.totpInvalid);
  const window=Math.floor(now/300000),failures=config.failureWindow===window?Number(config.failures||0):0;
  if(failures>=10)throw new Error(adminOtpErrors_.wait);
  record.attempts++;
  const step=adminTotpMatch_(config.secret,otp.code,now,config.lastStep);
  if(step<0){
    config.failureWindow=window;config.failures=failures+1;
    settings.setProperty('ADMIN_TOTP_CONFIG',JSON.stringify(config));
    if(record.attempts>=5)record.used=true;
    settings.setProperty(key,JSON.stringify(record));throw new Error(adminOtpErrors_.totpInvalid);
  }
  // This global replay marker is persisted BEFORE allowing any protected
  // change, within that change's lock. A failed mutation still consumes OTP.
  config.lastStep=step;settings.setProperty('ADMIN_TOTP_CONFIG',JSON.stringify(config));
  record.used=true;settings.setProperty(key,JSON.stringify(record));
}

// One challenge per actor, bound to the authenticated session, operation,
// exact target and optimistic revision. No code, token or recipient is logged.
function requestAdminOtp(token,action,target,revision,method='email'){
  operator_(token,'','admin-edit');
  if(!['email','authenticator'].includes(method)||!['create','update','reset','remove','totp-setup'].includes(action)||typeof target!=='string'||!accessUserIdPattern_.test(target)||systemAccessAccount_(target)||
      typeof revision!=='string'||revision.length>100)throw new Error('Invalid request.');
  const challenge=locked_(()=>{
    const actor=operator_(token,'','admin-edit'),settings=PropertiesService.getScriptProperties();
    const email=adminOtpEmail_(settings),secret=settings.getProperty('SESSION_SECRET');
    if(!/^([a-f0-9]{64})$/.test(secret||'')||(method==='email'&&!email))throw new Error(adminOtpErrors_.unavailable);
    if(action==='totp-setup'){
      if(method!=='email'||target!==actor.userId||revision!=='')throw new Error('Invalid request.');
    }else if(action==='create'){
      if(revision!==''||unavailableLoginId_(settings,target))throw new Error(accountCreatorErrors[4]);
    }else{
      const current=editableAccount_(settings,actor,target);
      if(revision!==accountManagementRevision_(target,current))throw new Error(accountManagementErrors_.stale);
    }
    if(method==='authenticator')return issueAdminTotpChallenge_(settings,actor,token,action,target,revision);
    const now=Date.now(), key='ADMIN_OTP.'+actor.userId;
    const previous=propertyJson_(key);
    if(previous&&now-previous.sentAt<60000)throw new Error(adminOtpErrors_.wait);
    const hour=Math.floor(now/3600000),budget=propertyJson_('ADMIN_OTP_BUDGET');
    const count=budget?.hour===hour?Number(budget.count):0;
    if(count>=20)throw new Error(adminOtpErrors_.wait);
    const id=Utilities.getUuid(),seed=Utilities.getUuid()+Utilities.getUuid();
    const bytes=Utilities.computeHmacSha256Signature('admin-otp-code:'+id+':'+seed,secret);
    const n=(((bytes[0]&255)*16777216+(bytes[1]&255)*65536+(bytes[2]&255)*256+(bytes[3]&255))%1000000);
    const code=String(n).padStart(6,'0');
    const record={id,session:digest_(token),action,target,revision,sentAt:now,expires:now+300000,attempts:0,used:false,
      proof:adminOtpMac_('admin-otp-proof:'+id+':'+code,secret)};
    settings.setProperty('ADMIN_OTP_BUDGET',JSON.stringify({hour,count:count+1}));
    settings.setProperty(key,JSON.stringify(record));
    return {id,code,email,key};
  });
  if(method==='authenticator')return challenge;
  try{
    if(MailApp.getRemainingDailyQuota()<1)throw new Error('quota');
    MailApp.sendEmail(challenge.email,'PHD Dataverse | Administrator change verification',
      'Verification code: '+challenge.code+'\n\nRequested operation: '+action+'\nAccount: '+target+'\nExpires in 5 minutes. This code authorizes only this operation. If you did not request it, do not share the code.',{name:'PHD Dataverse Security'});
  }catch(error){
    // Retain the throttle but invalidate the failed challenge.
    locked_(()=>{const settings=PropertiesService.getScriptProperties(),record=propertyJson_(challenge.key);
      if(record?.id===challenge.id){record.used=true;delete record.proof;settings.setProperty(challenge.key,JSON.stringify(record));}});
    throw new Error(adminOtpErrors_.delivery);
  }
  return {challengeId:challenge.id,expiresSeconds:300,method:'email',destination:challenge.email.replace(/^(.{1,2})[^@]*@/,'$1***@')};
}
function consumeAdminOtp_(settings,actor,token,action,target,revision,otp){
  if(!otp||typeof otp.challengeId!=='string'||typeof otp.code!=='string'||!/^\d{6}$/.test(otp.code))throw new Error(adminOtpErrors_.required);
  if(otp.method==='authenticator')return consumeAdminTotp_(settings,actor,token,action,target,revision,otp);
  if(otp.method!==undefined&&otp.method!=='email')throw new Error(adminOtpErrors_.invalid);
  if(!adminOtpEmail_(settings))throw new Error(adminOtpErrors_.unavailable);
  const key='ADMIN_OTP.'+actor.userId,record=propertyJson_(key),secret=settings.getProperty('SESSION_SECRET');
  if(!record||record.used||record.attempts>=5||record.expires<=Date.now()||record.id!==otp.challengeId||
    record.session!==digest_(token)||record.action!==action||record.target!==target||record.revision!==revision)throw new Error(adminOtpErrors_.invalid);
  record.attempts++;
  const valid=adminOtpEqual_(record.proof,adminOtpMac_('admin-otp-proof:'+record.id+':'+otp.code,secret));
  if(valid||record.attempts>=5){record.used=true;delete record.proof;}
  settings.setProperty(key,JSON.stringify(record));
  if(!valid)throw new Error(adminOtpErrors_.invalid);
}
function preserveAdministrator_(settings,userId,previous,role,enabled){
  if(!privilegedAccount_(previous.role)||previous.enabled!==true||
    (enabled&&privilegedAccount_(role)&&!(previous.role==='admin'&&role!=='admin')))return;
  const directory=accessDirectory_(settings);
  if(directory.invalid)throw new Error(accessRemovalErrors_.directoryInvalid);
  const another=directory.accounts.some(item=>item.userId!==userId&&
    (previous.role==='admin'?item.account.role==='admin':privilegedAccount_(item.account.role))&&
    item.account.enabled===true&&!!account_(item.userId));
  if(!another)throw new Error(adminOtpErrors_.last);
}

function adminVerificationConfigured_(settings=PropertiesService.getScriptProperties()){return !!adminOtpEmail_(settings)||!!adminTotpConfig_();}

function accountManagementRow_(actor,userId,account,roleLabel=accessRoleLabel_(account.role)) {
  const editable=!protectedAccessAccount_(userId,account.role,actor.userId)||(privilegedAccount_(account.role)&&!systemAccessAccount_(userId)&&adminVerificationConfigured_());
  return {userId,loginId:managedLoginId_(userId,account),role:account.role,roleLabel,
    enabled:account.enabled===true,profile:managementProfile_(account),
    editable,removable:editable,passwordResettable:editable,reason:editable?'':accountManagementErrors_.protected,
    revision:accountManagementRevision_(userId,account)};
}

function editableManagedRoles_() {
  return manageableRoles_().filter(({value})=>!hasFullAccess_(value)||adminVerificationConfigured_());
}

function accountManagementList(token) {
  const actor=operator_(token,'','admin-edit');
  const settings=PropertiesService.getScriptProperties();
  const directory=accessDirectory_(settings);
  if (directory.invalid) throw new Error(accessRemovalErrors_.directoryInvalid);
  const labels=new Map();
  const accounts=directory.accounts.map(({userId,account})=>{
    if (!labels.has(account.role)) labels.set(account.role,accessRoleLabel_(account.role));
    return accountManagementRow_(actor,userId,account,labels.get(account.role));
  }).sort((a,b)=>a.loginId.localeCompare(b.loginId));
  return {accounts,roles:editableManagedRoles_(),verification:{email:!!adminOtpEmail_(settings),authenticator:!!adminTotpConfig_()}};
}

function editableAccount_(settings,actor,userId) {
  if (typeof userId!=='string'||!accessUserIdPattern_.test(userId)) throw new Error('Invalid request.');
  const raw=settings.getProperty('USER.'+userId);
  if (!raw) throw new Error(accessRemovalErrors_.accountMissing);
  let account;
  try { account=JSON.parse(raw); } catch {}
  if (!account||typeof account!=='object'||Array.isArray(account)||typeof account.role!=='string'||
      !accessRoleKeyPattern_.test(account.role)) throw new Error(accessRemovalErrors_.directoryInvalid);
  if (account.removed===true) throw new Error(accessRemovalErrors_.accountMissing);
  if (protectedAccessAccount_(userId,account.role,actor.userId)&&!(privilegedAccount_(account.role)&&!systemAccessAccount_(userId)&&adminVerificationConfigured_(settings))) throw new Error(accountManagementErrors_.protected);
  const loginId=managedLoginId_(userId,account);
  if (typeof loginId!=='string'||!accessUserIdPattern_.test(loginId)||
      (loginId===userId&&settings.getProperty('LOGIN.'+loginId)!=null)||
      (loginId!==userId&&(settings.getProperty('LOGIN.'+loginId)!==userId||settings.getProperty('USER.'+loginId)!=null))) {
    throw new Error(accessRemovalErrors_.directoryInvalid);
  }
  return account;
}

function updateManagedAccount(token,userId,input,otp) {
  operator_(token,'','admin-edit');
  if (!input||typeof input!=='object'||Array.isArray(input)||
      Object.keys(input).some(key=>!['loginId','role','enabled','profile','expectedRevision'].includes(key))||
      typeof input.expectedRevision!=='string'||input.expectedRevision.length>100) throw new Error(accountManagementErrors_.invalid);
  const has=key=>Object.prototype.hasOwnProperty.call(input,key);
  if (!['loginId','role','enabled','profile'].some(has)) throw new Error(accountManagementErrors_.invalid);
  return locked_(()=>{
    const actor=operator_(token,'','admin-edit');
    const settings=PropertiesService.getScriptProperties();
    const previous=editableAccount_(settings,actor,userId);
    if (input.expectedRevision!==accountManagementRevision_(userId,previous)) throw new Error(accountManagementErrors_.stale);
    const currentLogin=managedLoginId_(userId,previous);
    const loginId=has('loginId')&&typeof input.loginId==='string'?input.loginId.trim().toLowerCase():currentLogin;
    if (has('loginId')&&(typeof input.loginId!=='string'||!accessUserIdPattern_.test(loginId)||/^(?:chw-|photo-admin-)/.test(loginId))) {
      throw new Error(accountCreatorErrors[1]);
    }
    if (loginId!==currentLogin&&unavailableLoginId_(settings,loginId)) throw new Error(accountCreatorErrors[4]);
    const role=has('role')?input.role:previous.role;
    if (typeof role!=='string'||!accessRoleKeyPattern_.test(role)||(hasFullAccess_(role)&&!adminVerificationConfigured_(settings))) throw new Error(accountManagementErrors_.role);
    if (has('enabled')&&typeof input.enabled!=='boolean') throw new Error(accountManagementErrors_.invalid);
    const enabled=has('enabled')?input.enabled:previous.enabled===true;
    if ((role!==previous.role||enabled&&previous.enabled!==true)&&!editableManagedRoles_().some(item=>item.value===role)) {
      throw new Error(accountManagementErrors_.role);
    }
    if(enabled&&previous.enabled!==true&&(typeof previous.hash!=='string'||!/^\$2b\$12\$[./A-Za-z0-9]{53}$/.test(previous.hash))) {
      throw new Error(accountManagementErrors_.invalid);
    }
    let profile=previous.profile;
    if (has('profile')) {
      if (!input.profile||typeof input.profile!=='object'||Array.isArray(input.profile)||
          Object.keys(input.profile).some(key=>!Object.prototype.hasOwnProperty.call(managedProfileLimits_,key)||typeof input.profile[key]!=='string')) {
        throw new Error(accountManagementErrors_.invalid);
      }
      const current=managementProfile_(previous);
      const proposed={...current,...input.profile};
      if (Object.keys(current).some(key=>proposed[key]!==current[key])) {
        // Retain the user's existing profile photo and unrelated private metadata;
        // the account editor cannot submit a photo, hash or other hidden fields.
        profile={...previous.profile,...accountProfile_(proposed)};
      }
    }
    const accessChanged=loginId!==currentLogin||role!==previous.role||enabled!==(previous.enabled===true);
    const profileChanged=profile!==previous.profile;
    if (!accessChanged&&!profileChanged) return accountManagementRow_(actor,userId,previous);
    preserveAdministrator_(settings,userId,previous,role,enabled);
    if(privilegedAccount_(previous.role)||privilegedAccount_(role))consumeAdminOtp_(settings,actor,token,'update',userId,input.expectedRevision,otp);
    const updated={...previous,role,enabled,profile,managementRevision:Utilities.getUuid(),
      updatedAt:new Date().toISOString(),updatedBy:actor.userId};
    if (loginId!==currentLogin) updated.loginId=loginId;
    if (accessChanged) updated.credentialEpoch=Utilities.getUuid();
    // Legacy reviewers are assigned by static User ID. A role reassignment
    // should not silently preserve that old, independent review privilege;
    // a managed role with the explicit review tool can still grant it.
    if (role!==previous.role) updated.disableLegacyReview=true;
    if (loginId!==currentLogin) {
      // Reserve first, then atomically switch the account. While only the
      // reservation exists, old login works and the new alias cannot. If a
      // later write fails, the unused alias remains reserved, never transferable.
      settings.setProperty('LOGIN.'+loginId,userId);
    }
    settings.setProperty('USER.'+userId,JSON.stringify(updated));
    if(typeof liveAuditRecord_==='function'){
      const fields=[];
      if(loginId!==currentLogin)fields.push('loginId');
      if(role!==previous.role)fields.push('role');
      if(enabled!==(previous.enabled===true))fields.push('enabled');
      const beforeProfile=managementProfile_(previous),afterProfile=managementProfile_(updated);
      for(const field of Object.keys(beforeProfile))if(beforeProfile[field]!==afterProfile[field])fields.push(field);
      const action=fields.length===1&&fields[0]==='enabled'?(enabled?'account enabled':'account disabled'):'account updated';
      liveAuditRecord_(actor,action,null,1,[],fields,userId);
    }
    return accountManagementRow_(actor,userId,updated);
  });
}

function validateManagedPassword_(password) {
  if (typeof password!=='string'||password.length>72||Array.from(password).length<12||
      !password.trim()||globalThis.bcrypt.truncates(password)) throw new Error(accountCreatorErrors[3]);
}

function dataversePasswordHash_(password,settings) {
  const secret=settings.getProperty('SESSION_SECRET');
  if (!/^[a-f0-9]{64}$/.test(secret||'')) throw new Error('Staff access has not been configured.');
  const saltSeed='dataverse-account-salt:'+Utilities.getUuid()+':'+Utilities.getUuid();
  const saltBytes=Utilities.computeHmacSha256Signature(saltSeed,secret).slice(0,16).map(byte=>byte&255);
  const salt='$2b$12$'+globalThis.bcrypt.encodeBase64(saltBytes,16);
  return globalThis.bcrypt.hashSync(password,salt);
}

function resetManagedPassword(token,userId,password,expectedRevision,otp) {
  const actor=operator_(token,'','admin-edit');
  const settings=PropertiesService.getScriptProperties();
  const previous=editableAccount_(settings,actor,userId);
  const revision=accountManagementRevision_(userId,previous);
  if (expectedRevision!==undefined&&expectedRevision!==revision) throw new Error(accountManagementErrors_.stale);
  validateManagedPassword_(password);
  const hash=dataversePasswordHash_(password,settings);
  return locked_(()=>{
    const currentActor=operator_(token,'','admin-edit');
    const current=editableAccount_(settings,currentActor,userId);
    if (accountManagementRevision_(userId,current)!==revision||current.hash!==previous.hash||
        current.credentialEpoch!==previous.credentialEpoch) throw new Error(accountManagementErrors_.stale);
    if(privilegedAccount_(current.role))consumeAdminOtp_(settings,currentActor,token,'reset',userId,revision,otp);
    const updated={...current,hash,credentialEpoch:Utilities.getUuid(),managementRevision:Utilities.getUuid(),
      passwordResetAt:new Date().toISOString(),passwordResetBy:currentActor.userId};
    settings.setProperty('USER.'+userId,JSON.stringify(updated));
    if(typeof liveAuditRecord_==='function')liveAuditRecord_(currentActor,'password reset',null,1,[],[],userId);
    return {userId,reset:true,legacyIycfSessionMaxSeconds:345,photoBridgeSessionMaxSeconds:945};
  });
}

function removeAccount(token, userId, expectedRevision, otp) {
  operator_(token, '', 'admin-edit');
  if (typeof userId !== 'string' || !accessUserIdPattern_.test(userId)) throw new Error('Invalid request.');
  return locked_(()=>{
    const actor = operator_(token, '', 'admin-edit');
    const settings = PropertiesService.getScriptProperties();
    const key = 'USER.' + userId;
    const raw = settings.getProperty(key);
    if (!raw) throw new Error(accessRemovalErrors_.accountMissing);
    let previous;
    try { previous = JSON.parse(raw); } catch {}
    if (!previous || typeof previous !== 'object' || Array.isArray(previous) ||
        typeof previous.role !== 'string' || !accessRoleKeyPattern_.test(previous.role)) {
      throw new Error(accessRemovalErrors_.directoryInvalid);
    }
    if (previous.removed === true) {
      // A retried successful removal is idempotent; no credential can reappear.
      if (previous.enabled !== false || Object.prototype.hasOwnProperty.call(previous,'hash') ||
          Object.prototype.hasOwnProperty.call(previous,'profile')) throw new Error(accessRemovalErrors_.directoryInvalid);
      return {userId,removed:true,legacyIycfSessionMaxSeconds:345,photoBridgeSessionMaxSeconds:945};
    }
    if (protectedAccessAccount_(userId,previous.role,actor.userId)&&!(privilegedAccount_(previous.role)&&!systemAccessAccount_(userId)&&adminVerificationConfigured_(settings))) throw new Error(accessRemovalErrors_.accountProtected);
    if (expectedRevision!==undefined&&expectedRevision!==accountManagementRevision_(userId,previous)) {
      throw new Error(accountManagementErrors_.stale);
    }
    preserveAdministrator_(settings,userId,previous,previous.role,false);
    if(privilegedAccount_(previous.role))consumeAdminOtp_(settings,actor,token,'remove',userId,accountManagementRevision_(userId,previous),otp);
    settings.setProperty(key, JSON.stringify({enabled:false,removed:true,role:previous.role,
      removedAt:new Date().toISOString(),removedBy:actor.userId}));
    if(typeof liveAuditRecord_==='function')liveAuditRecord_(actor,'account removed',null,1,[],[],userId);
    // All main sessions consult account_ for each authenticated request. Older
    // separately issued IYCF/Photo bridge credentials are time bounded by their
    // receiver and cannot be revoked remotely by this deployment alone.
    return {userId,removed:true,legacyIycfSessionMaxSeconds:345,photoBridgeSessionMaxSeconds:945};
  });
}

function removeRole(token, roleKey) {
  operator_(token, '', 'admin-edit');
  if (typeof roleKey !== 'string' || !accessRoleKeyPattern_.test(roleKey) || !roleKey.startsWith('custom-')) {
    throw new Error(accessRemovalErrors_.roleProtected);
  }
  return locked_(()=>{
    const actor = operator_(token, '', 'admin-edit');
    const settings = PropertiesService.getScriptProperties();
    const key = 'ROLE.'+roleKey;
    const previous = propertyJson_(key);
    if (!previous) throw new Error(accessRemovalErrors_.roleMissing);
    if (previous.removed === true) return {key:roleKey,removed:true};
    const directory = accessDirectory_(settings);
    if (directory.invalid) throw new Error(accessRemovalErrors_.directoryInvalid);
    if (directory.accounts.some(({account})=>account.role===roleKey)) throw new Error(accessRemovalErrors_.roleAssigned);
    settings.setProperty(key, JSON.stringify({removed:true,removedAt:new Date().toISOString(),removedBy:actor.userId}));
    if(typeof liveAuditRecord_==='function')liveAuditRecord_(actor,'role removed',null,1,[],[],roleKey);
    return {key:roleKey,removed:true};
  });
}

function roleCreator(token, input) {
  operator_(token, '', 'admin-edit');
  const settings = PropertiesService.getScriptProperties();
  if (input == null) {
    const directory = accessDirectory_(settings);
    const assignments = new Map();
    for (const {account} of directory.accounts) assignments.set(account.role,(assignments.get(account.role)||0)+1);
    const roles = [...new Set([
      ...Object.keys(standardRoles_),
      ...settings.getKeys().filter(key => /^ROLE\.[a-z][a-z0-9_-]{0,39}$/.test(key)).map(key => key.slice(5))
    ])].sort().filter(name => !hasFullAccess_(name) && name!=='hr')
      .map(key=>({key,config:propertyJson_('ROLE.'+key)})).filter(({config})=>config?.removed!==true)
      .map(({key,config})=>{
        const assignedCount = assignments.get(key)||0;
        const removable = key.startsWith('custom-') && !assignedCount && !directory.invalid;
        const removeReason = removable?'':!key.startsWith('custom-')?accessRemovalErrors_.roleProtected:
          directory.invalid?accessRemovalErrors_.directoryInvalid:accessRemovalErrors_.roleAssigned;
        return {key, id:key.startsWith('custom-') ? key.slice(7) : key,
          label:config?.label || (isStandardRole_(key) ? standardRoles_[key] : key),
          tools:toolPermissions_(key), registers:rolePermissions_(key), assignedCount, removable, removeReason};
      });
    return {tools:assignableTools_,registers:schema.registers.map(({tab,title})=>({tab,title})),includesStandardRoles:true,roles};
  }
  const id = typeof input.id === 'string' ? input.id.trim().toLowerCase() : '';
  const label = typeof input.label === 'string' ? input.label.trim() : '';
  const existing = input.update === true ? input.key ?? 'custom-' + id : null;
  const name = existing ?? 'custom-' + id;
  const validName = typeof name === 'string' && /^[a-z][a-z0-9_-]{0,39}$/.test(name) &&
    !hasFullAccess_(name) && name!=='hr';
  const validId = existing !== null ? validName && id === (name.startsWith('custom-') ? name.slice(7) : name) :
    /^[a-z][a-z0-9-]{1,31}$/.test(id);
  if (!validName || !validId || !label || label.length > 80 ||
      !Array.isArray(input.tools) || input.tools.some(tool => !Object.prototype.hasOwnProperty.call(assignableTools_, tool)) ||
      !Array.isArray(input.registers)) throw new Error(accountCreatorErrors[6]);
  const registers = Object.create(null);
  for (const item of input.registers) {
    if (!schema.registers.some(register => register.tab === item?.tab) || !['none','own','all'].includes(item.read) ||
        typeof item.write !== 'boolean') throw new Error(accountCreatorErrors[6]);
    if (item.read !== 'none' || item.write) registers[item.tab] = {read:item.read,write:item.write};
  }
  const tools = [...new Set(input.tools)];
  if(tools.includes('mhpssReview')&&!tools.includes('mhpssClinical'))throw new Error(accountCreatorErrors[6]);
  if (tools.includes('staffEdit') && !tools.includes('staff')) throw new Error(accountCreatorErrors[10]);
  if (!tools.length && !Object.keys(registers).length && input.update!==true) throw new Error(accountCreatorErrors[2]);
  if (tools.includes('review') && !schema.registers.some(register=>(centralClinicalEnabled_() || register.department!=='iycf') && registers[register.tab]?.read==='all')) throw new Error(accountCreatorErrors[7]);
  const key = 'ROLE.' + name;
  return locked_(() => {
    const actor=operator_(token, '', 'admin-edit');
    const previous = propertyJson_(key);
    if (previous?.removed === true || Boolean(previous || isStandardRole_(name)) !== (input.update === true)) throw new Error(accountCreatorErrors[8]);
    const directory = accessDirectory_(settings);
    const assignedCount = directory.accounts.filter(({account})=>account.role===name).length;
    const removable = name.startsWith('custom-') && !assignedCount && !directory.invalid;
    const removeReason = removable?'':!name.startsWith('custom-')?accessRemovalErrors_.roleProtected:
      directory.invalid?accessRemovalErrors_.directoryInvalid:accessRemovalErrors_.roleAssigned;
    const changed=[];
    if(input.update!==true||label!==(previous?.label||standardRoles_[name]))changed.push('label');
    if(input.update!==true||JSON.stringify(tools)!==JSON.stringify(toolPermissions_(name)))changed.push('tools');
    if(input.update!==true||JSON.stringify(registers)!==JSON.stringify(rolePermissions_(name)))changed.push('registers');
    settings.setProperty(key, JSON.stringify({...previous,label,tools,registers}));
    if(typeof liveAuditRecord_==='function'&&changed.length)liveAuditRecord_(actor,input.update===true?'role updated':'role created',null,1,[],changed,name);
    return {key:name,id,label,tools,registers,assignedCount,removable,removeReason};
  });
}

function accountProfile_(profile) {
  const result = {};
  for (const [key, max] of Object.entries(managedProfileLimits_)) {
    const value = typeof profile?.[key] === 'string' ? profile[key].trim() : '';
    if (value.length > max || (!key.startsWith('supervisor') && !value)) throw new Error(accountCreatorErrors[5]);
    result[key] = value;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email) ||
      [result.phone,result.supervisorPhone].some(value=>value&&(!/^\+?[0-9 ().-]+$/.test(value)||value.replace(/\D/g,'').length<7))) {
    throw new Error(accountCreatorErrors[5]);
  }
  return result;
}

function myProfile(token, input) {
  const actor = operator_(token, '', 'profile');
  const key = 'USER.' + actor.userId;
  if (input == null) {
    const profile = account_(actor.userId).profile || {};
    return {userId:actor.userId, ...profile};
  }
  if (typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).length !== 1 || !Object.prototype.hasOwnProperty.call(input, 'photo')) {
    throw new Error(accountCreatorErrors[11]);
  }
  const photo = input.photo;
  if (typeof photo !== 'string' || photo.length > 6000 ||
      (photo && !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo))) {
    throw new Error(accountCreatorErrors[9]);
  }
  return locked_(() => {
    operator_(token, '', 'profile');
    const account=account_(actor.userId);
    const profile={...account.profile};
    if (photo) profile.photo=photo;
    else delete profile.photo;
    PropertiesService.getScriptProperties().setProperty(key, JSON.stringify({...account,profile}));
    return {userId:actor.userId, ...profile};
  });
}

function digest_(value) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value));
}

function throttleLogin_(userId) {
  const cache = CacheService.getScriptCache();
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const now = Date.now();
    const budgets = [
      { key: 'login:all:' + Math.floor(now / 60000), max: 60, seconds: 60 },
      { key: 'login:user:' + digest_(userId) + ':' + Math.floor(now / 900000), max: 8, seconds: 900 }
    ];
    const counts = budgets.map(budget => Number(cache.get(budget.key) || 0));
    if (budgets.some((budget, index) => counts[index] >= budget.max)) return false;
    budgets.forEach((budget, index) => cache.put(budget.key, String(counts[index] + 1), budget.seconds));
    return true;
  } finally {
    lock.releaseLock();
  }
}

function login(userId, password) {
  if (PropertiesService.getScriptProperties().getProperty('IYCF_BRIDGE_ROLE') === 'receiver') return null;
  if (typeof userId !== 'string' || typeof password !== 'string' || password.length > 72) return null;
  userId = userId.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(userId) || !password || globalThis.bcrypt.truncates(password)) return null;
  if (!throttleLogin_(userId)) return null;
  const loginId=userId;
  const resolved=resolveLoginAccount_(loginId);
  if (!globalThis.bcrypt.compareSync(password,resolved?.account.hash||dummyPasswordHash)||!resolved) return null;
  // BCrypt is deliberately outside the global lock. Re-read the authoritative
  // account/alias after verification, so a changed password or login ID cannot
  // mint a session for the replacement credential.
  const fresh=resolveLoginAccount_(loginId);
  if (!fresh||fresh.userId!==resolved.userId||fresh.account.hash!==resolved.account.hash||
      fresh.account.credentialEpoch!==resolved.account.credentialEpoch||fresh.account.role!==resolved.account.role) return null;
  userId=fresh.userId;
  const account=fresh.account;
  const settings = PropertiesService.getScriptProperties();
  const secret = settings.getProperty('SESSION_SECRET');
  if (!secret || !/^[a-f0-9]{64}$/.test(secret) || !settings.getProperty('SPREADSHEET_ID')) {
    throw new Error('Staff access has not been configured.');
  }
  const permissions = rolePermissions_(account.role);
  if (!hasRoleAccess_(account.role)) return null;
  const entropy = Utilities.getUuid() + Utilities.getUuid() + Date.now();
  const token = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(entropy, secret)).replace(/=+$/, '');
  const expires = Date.now() + sessionSeconds * 1000;
  CacheService.getScriptCache().put('session:' + digest_(token), JSON.stringify({
    userId, expires, role: account.role, version: accountCredentialVersion_(secret,account)
  }), sessionSeconds);
  const tools = toolPermissions_(account.role);
  const managedRole = isManagedRole_(account.role);
  return { token, userId, loginId, role: account.role, permissions, tools, managedRole, expires,
    canManageRecords: hasFullAccess_(account.role), canReviewEdits: account.role !== 'hr' && (tools.includes('review') || (!managedRole && account.disableLegacyReview!==true && canReviewEdits_(userId))) };
}

// Central routing is an explicit cutover switch on the main project only.
function centralClinicalEnabled_() {
  const settings = PropertiesService.getScriptProperties();
  return settings.getProperty('IYCF_BRIDGE_ROLE') !== 'receiver' &&
    settings.getProperty('CLINICAL_CENTRALIZED') === 'true';
}

function operator_(token, tab, action) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error('Sign in again.');
  const cached = CacheService.getScriptCache().get('session:' + digest_(token));
  if (!cached) throw new Error('Sign in again.');
  const session = JSON.parse(cached);
  const settings = PropertiesService.getScriptProperties();
  if (session.expires <= Date.now()) throw new Error('Sign in again.');
  const mode = settings.getProperty('IYCF_BRIDGE_ROLE');
  const central = centralClinicalEnabled_();
  if (mode === 'receiver' && !session.iycfBridge) throw new Error('Sign in again.');
  let permissions, admin, reviewer, managedRole=false, tools=[];
  if (session.iycfBridge) {
    const secret = settings.getProperty('IYCF_BRIDGE_SECRET');
    if (mode !== 'receiver' || !secret || session.iycfBridge !== digest_(secret)) throw new Error('Sign in again.');
    permissions = session.permissions;
    admin = session.admin;
    reviewer = session.reviewer;
  } else {
    const account = account_(session.userId);
    const secret = settings.getProperty('SESSION_SECRET');
    if (!account || !secret || session.role !== account.role ||
        session.version !== accountCredentialVersion_(secret,account)) throw new Error('Sign in again.');
    permissions = rolePermissions_(account.role);
    admin = hasFullAccess_(account.role);
    tools = toolPermissions_(account.role);
    managedRole = isManagedRole_(account.role);
    reviewer = tools.includes('review') || (!managedRole && account.disableLegacyReview!==true && canReviewEdits_(session.userId));
  }
  if (session.role === 'hr' && !['staff-directory', 'form-creator', 'profile'].includes(action)) {
    throw new Error('Access denied for this register.');
  }
  const isIycfRegister = schema.registers.some(register => register.tab === tab && register.department === 'iycf');
  if ((mode === 'issuer' && !central && isIycfRegister && !['iycf-ticket','clinical-write'].includes(action)) ||
      (session.iycfBridge && ((tab && !isIycfRegister) || (!tab && action === 'admin-edit')))) throw new Error('Access denied for this register.');
  const permission = permissions[tab];
  const allowed = action === 'profile' ? !session.iycfBridge :
    action === 'staff-directory' ? tools.includes('staff') :
    action === 'training-tool' ? tools.includes('training') :
    action === 'photo-tool' ? tools.includes('photo') :
    action === 'iycf-ticket' ? mode === 'issuer' && !central && !session.iycfBridge :
    action === 'form-creator' ? tools.includes('forms') :
    action === 'admin-edit' ? admin :
    action === 'edit-review' ? reviewer :
    action === 'edit-own' ? Object.values(permissions).some(rule => rule.write) :
    action === 'search' ? Object.values(permissions).some(rule => rule.read !== 'none') :
    permission && (['write','clinical-write'].includes(action) ? permission.write : permission.read !== 'none');
  if (!allowed) {
    throw new Error('Access denied for this register.');
  }
  const spreadsheetId = settings.getProperty('SPREADSHEET_ID');
  if (!spreadsheetId && !session.iycfBridge) throw new Error('The PHD data store has not been configured.');
  return { userId: session.userId, role:session.role, spreadsheetId, readScope: permission?.read, permissions, tools, admin, reviewer, managedRole, expires:session.expires, iycfBridge:Boolean(session.iycfBridge), editScope:session.iycfBridge ? 'iycf' : mode === 'issuer' && !central ? 'general' : '' };
}

function logout(token) {
  if (typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token)) {
    CacheService.getScriptCache().remove('session:' + digest_(token));
  }
}

const accountCreatorErrors = [
  'Access denied for this register.',
  'Use a valid Dataverse User ID with 3–64 characters.',
  'Choose access to at least one tool or register.',
  'Use a password with at least 12 characters and no more than 72 UTF-8 bytes.',
  'That User ID is already registered.',
  'Enter valid profile details, including name, email, contact number, designation and work station.',
  'Enter a valid role name and choose supported permissions.',
  'Edit review requires full read access to at least one eligible clinical register.',
  'That role ID already exists or is unavailable.',
  'Choose a valid profile photo.',
  'Enable Staff Database before allowing staff enrollment and editing.',
  'Only the profile photo can be changed in My Profile.'
];

function hasFullAccess_(role) {
  return role === 'admin' || role === 'project-coordinator';
}

function manageableRoles_() {
  const roles = new Map([
    ['project-coordinator', 'Project Coordinator (full access)'],
    ['admin', 'Administrator (full access)'],
    ['hr', 'HR (staff records)'],
    ...Object.entries(standardRoles_)
  ]);
  for (const key of PropertiesService.getScriptProperties().getKeys()) {
    const match = /^ROLE\.([a-z][a-z0-9_-]{0,39})$/.exec(key);
    if (!match || hasFullAccess_(match[1]) || match[1]==='hr') continue;
    roles.set(match[1], propertyJson_(key)?.label || roles.get(match[1]) || match[1]);
  }
  return Array.from(roles, ([value, label]) => ({ value, label })).filter(({ value }) =>
    hasRoleAccess_(value));
}

function accountCreatorRoles(token, profileSupport) {
  operator_(token, '', 'admin-edit');
  const roles=manageableRoles_();
  return profileSupport===true ? {roles,profiles:true} : roles;
}

function createDataverseAccount(token, input, otp) {
  const actor = operator_(token, '', 'admin-edit');
  const userId = typeof input?.userId === 'string' ? input.userId.trim().toLowerCase() : '';
  if (!/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(userId) || /^(chw-|photo-admin-)/.test(userId)) {
    throw new Error(accountCreatorErrors[1]);
  }
  const { role, password } = input || {};
  const profile = accountProfile_(input?.profile);
  if (!manageableRoles_().some(item => item.value === role)) throw new Error(accountCreatorErrors[2]);
  validateManagedPassword_(password);
  const key = 'USER.' + userId;
  const settings = PropertiesService.getScriptProperties();
  if (unavailableLoginId_(settings,userId)) throw new Error(accountCreatorErrors[4]);
  const hash=dataversePasswordHash_(password,settings);
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    operator_(token, '', 'admin-edit');
    if (unavailableLoginId_(settings,userId)) throw new Error(accountCreatorErrors[4]);
    // The role may have been removed while bcrypt was running. Revalidate in the same lock.
    if (!manageableRoles_().some(item => item.value === role)) throw new Error(accountCreatorErrors[2]);
    if(privilegedAccount_(role))consumeAdminOtp_(settings,actor,token,'create',userId,'',otp);
    settings.setProperty(key, JSON.stringify({ enabled:true, role, hash, profile, createdBy:actor.userId, createdAt:new Date().toISOString() }));
    if(typeof liveAuditRecord_==='function')liveAuditRecord_(actor,'account created',null,1,[],['loginId','role','enabled','profile'],userId);
    return { userId, role };
  } finally {
    lock.releaseLock();
  }
}
