// Synthetic Apps Script backend tests; no network, real accounts, sheets or credentials.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createHash,createHmac,randomUUID} from 'node:crypto';
import {schema} from './clinical-fixture.mjs';

const props=new Map([['SESSION_SECRET','a'.repeat(64)],['SPREADSHEET_ID','synthetic-sheet'],['CLINICAL_CENTRALIZED','true'],['PHOTO_ADMIN_BRIDGE_SECRET','b'.repeat(64)]]);
const cache=new Map();
let locked=false,acquireHook=null,hashHook=null,compareHook=null,failedWrite=null,spreadsheetCalls=0,nonce=0;
const set=(key,value)=>{
  if(/^(?:USER|LOGIN|ROLE)\./.test(key))assert.equal(locked,true,'authorization writes must be locked');
  if(key===failedWrite){failedWrite=null;throw Error('Synthetic write unavailable');}
  props.set(key,value);
};
const settings={getProperty:key=>props.has(key)?props.get(key):null,getProperties:()=>Object.fromEntries(props),
  getKeys:()=>[...props.keys()],setProperty:set,setProperties:(values,deleteAllOthers)=>{
    assert.notEqual(deleteAllOthers,true);for(const [key,value] of Object.entries(values))set(key,value);
  }};
const initialPassword='Synthetic old password';
const replacementPassword='Synthetic new password';
const originalHash='$2b$12$'+'a'.repeat(53);
const bcryptPasswords=new Map([[originalHash,initialPassword]]);
const bcrypt={
  compareSync:(password,hash)=>{const hook=compareHook;compareHook=null;hook?.();return bcryptPasswords.get(hash)===password;},
  truncates:password=>Buffer.byteLength(password,'utf8')>72,encodeBase64:()=> 'a'.repeat(22),
  hashSync:password=>{const hook=hashHook;hashHook=null;hook?.();const hash='$2b$12$'+String(++nonce).padStart(53,'0');bcryptPasswords.set(hash,password);return hash;}
};
const context=vm.createContext({
  schema,Date,console,bcrypt,entryErrors_:[],staffDirectoryErrors:[],formsErrors:[],sheetConnectorErrors:[],
  PropertiesService:{getScriptProperties:()=>settings},
  CacheService:{getScriptCache:()=>({get:key=>cache.get(key),put:(key,value)=>cache.set(key,value),remove:key=>cache.delete(key)})},
  LockService:{getScriptLock:()=>({waitLock(){assert.equal(locked,false);locked=true;const fn=acquireHook;acquireHook=null;fn?.();},releaseLock(){assert.equal(locked,true);locked=false;}})},
  Utilities:{DigestAlgorithm:{SHA_256:'sha256'},computeDigest:(_,text)=>createHash('sha256').update(text).digest(),
    base64EncodeWebSafe:value=>Buffer.from(value).toString('base64url'),
    computeHmacSha256Signature:(text,secret)=>createHmac('sha256',secret).update(text).digest(),getUuid:randomUUID},
  canReviewEdits_:id=>id==='legacy-worker',
  SpreadsheetApp:{openById(){spreadsheetCalls++;throw Error('Unexpected spreadsheet access');}},
  ContentService:{MimeType:{JSON:'application/json'},createTextOutput:text=>({setMimeType:()=>JSON.parse(text)})}
});
for(const file of ['FormsUtilities.gs','Auth.gs','Server.gs'])vm.runInContext(readFileSync(new URL('../src/'+file,import.meta.url),'utf8'),context,{filename:file});
const profile={fullName:'Synthetic Person',email:'synthetic@example.invalid',phone:'01234567890',designation:'Assistant',station:'Demo',supervisorName:'Synthetic Supervisor',supervisorPhone:'01234567891',photo:'data:image/jpeg;base64,FAKE'};
const account=(id,role,enabled=true,withProfile=true)=>props.set('USER.'+id,JSON.stringify({enabled,role,hash:originalHash,...(withProfile?{profile}:{}),createdBy:'admin-demo',createdAt:'2026-01-01'}));
const configuredRole=key=>props.set('ROLE.'+key,JSON.stringify({label:'Synthetic Role',registers:{OPD:{read:'own',write:true}},tools:['staff','training','photo','forms']}));
account('admin-demo','admin');account('coordinator-demo','project-coordinator');account('hr-demo','hr');
account('staff-demo','custom-worker');account('staff-second','assistant-officer-mis');account('disabled-demo','custom-worker',false);
account('legacy-worker','officer-mis',true,false);account('chw-protected','assistant-officer-mis');
props.set('USER.retired-demo',JSON.stringify({enabled:false,removed:true,role:'assistant-officer-mis',removedAt:'2026-01-01',removedBy:'admin-demo'}));
configuredRole('custom-worker');configuredRole('custom-unused');
const posted=(action,args)=>context.doPost({postData:{contents:JSON.stringify({action,args})}});
const parse=key=>JSON.parse(props.get(key));
const admin=context.login('admin-demo',initialPassword).token;
const coordinator=context.login('coordinator-demo',initialPassword).token;
const worker=context.login('staff-demo',initialPassword);
const legacy=context.login('legacy-worker',initialPassword);
const adminList=()=>posted('accountManagementList',[admin]);
const row=id=>adminList().data.accounts.find(a=>a.userId===id);
const update=(id,change,revision=row(id).revision)=>posted('updateManagedAccount',[admin,id,{...change,expectedRevision:revision}]);
const reset=(id,password,revision=row(id).revision)=>posted('resetManagedPassword',[admin,id,password,revision]);
const expectDenied=(action,args)=>assert.equal(posted(action,args).ok,false);
const clearThrottle=()=>{for(const key of cache.keys())if(key.startsWith('login:'))cache.delete(key);};
const login=(id,password)=>{clearThrottle();return context.login(id,password);};

// Admin-only view, minimal explicit profile fields, no stored photo/password/hash/token.
for(const token of [worker.token,legacy.token,context.login('hr-demo',initialPassword).token,'bad-token']) {
  expectDenied('accountManagementList',[token]);
  expectDenied('updateManagedAccount',[token,'staff-demo',{loginId:'attacker',expectedRevision:row('staff-demo').revision}]);
  expectDenied('resetManagedPassword',[token,'staff-demo',replacementPassword]);
}
assert.equal(posted('accountManagementList',[coordinator]).ok,true);
const initialList=adminList();
assert.equal(initialList.data.accounts.length,8);
assert.equal(initialList.data.accounts.some(a=>a.userId==='retired-demo'),false);
assert.equal(initialList.data.accounts.find(a=>a.userId==='disabled-demo').enabled,false);
assert.equal(initialList.data.roles.some(r=>['admin','project-coordinator'].includes(r.value)),false);
assert.equal(initialList.data.roles.some(r=>r.value==='hr'),true);
assert.equal(posted('status',[]).data.accountManagement,true);
for(const item of initialList.data.accounts) {
  assert.equal(Object.keys(item.profile).sort().join(','),'designation,email,fullName,phone,station,supervisorName,supervisorPhone');
  assert.equal(Object.keys(item).sort().join(','),'editable,enabled,loginId,passwordResettable,profile,reason,removable,revision,role,roleLabel,userId');
}
assert.equal(JSON.stringify(initialList).includes(originalHash),false);
assert.equal(JSON.stringify(initialList).includes(profile.photo),false);
assert.equal(JSON.stringify(initialList).includes(initialPassword),false);
assert.equal(JSON.stringify(initialList).includes(admin),false);
for(const id of ['admin-demo','coordinator-demo','chw-protected']) {
  assert.equal(row(id).editable,false);assert.equal(row(id).passwordResettable,false);assert.equal(row(id).removable,false);
  expectDenied('updateManagedAccount',[admin,id,{enabled:false,expectedRevision:row(id).revision}]);
  expectDenied('resetManagedPassword',[admin,id,replacementPassword]);
}
assert.equal(row('hr-demo').editable,true);assert.equal(row('hr-demo').passwordResettable,true);
expectDenied('updateManagedAccount',[admin,'staff-demo',{role:'admin',expectedRevision:row('staff-demo').revision}]);
expectDenied('updateManagedAccount',[admin,'staff-demo',{role:'project-coordinator',expectedRevision:row('staff-demo').revision}]);
expectDenied('updateManagedAccount',[admin,'staff-demo',{hash:'attack',expectedRevision:row('staff-demo').revision}]);
expectDenied('updateManagedAccount',[admin,'staff-demo',{profile:{photo:'attack'},expectedRevision:row('staff-demo').revision}]);
expectDenied('updateManagedAccount',[admin,'staff-demo',{profile:{email:'invalid'},expectedRevision:row('staff-demo').revision}]);
expectDenied('updateManagedAccount',[admin,'staff-demo',{enabled:'false',expectedRevision:row('staff-demo').revision}]);
expectDenied('updateManagedAccount',[admin,'staff-demo',{enabled:false}]);

// Profile-only edit preserves private photo, credentials, historical ID and sessions.
const before=row('staff-demo');
const profileUpdate=update('staff-demo',{profile:{fullName:'Updated synthetic name',email:'updated@example.invalid'}},before.revision);
assert.equal(profileUpdate.ok,true);
assert.equal(profileUpdate.data.userId,'staff-demo');
assert.equal(profileUpdate.data.profile.fullName,'Updated synthetic name');
assert.equal(parse('USER.staff-demo').profile.photo,profile.photo);
assert.equal(parse('USER.staff-demo').hash,originalHash);
assert.equal(context.operator_(worker.token,'OPD','write').userId,'staff-demo');
assert.notEqual(profileUpdate.data.revision,before.revision);
assert.match(update('staff-demo',{profile:{fullName:'Stale change'}},before.revision).error,/changed/);

// New login ID is an alias for immutable USER ID, revokes old login and sessions.
const renamed=update('staff-demo',{loginId:'staff-renamed'});
assert.equal(renamed.ok,true);
assert.equal(renamed.data.userId,'staff-demo');assert.equal(renamed.data.loginId,'staff-renamed');
assert.equal(props.get('LOGIN.staff-renamed'),'staff-demo');
assert.equal(props.has('USER.staff-renamed'),false);
assert.equal(parse('USER.staff-demo').createdBy,'admin-demo');
assert.throws(()=>context.operator_(worker.token,'OPD','write'),/Sign in again/);
assert.equal(login('staff-demo',initialPassword),null);
const renamedSession=login('staff-renamed',initialPassword);
assert.equal(renamedSession.loginId,'staff-renamed');assert.equal(renamedSession.userId,'staff-demo');
assert.equal(context.operator_(renamedSession.token,'OPD','write').userId,'staff-demo');
assert.equal(posted('myProfile',[renamedSession.token]).data.userId,'staff-demo');
assert.equal(posted('accountAdminList',[admin]).data.accounts.find(a=>a.userId==='staff-demo').loginId,'staff-renamed');
const duplicate=update('staff-second',{loginId:'staff-renamed'});
assert.match(duplicate.error,/already registered/);
assert.match(update('staff-second',{loginId:'staff-demo'}).error,/already registered/);
assert.match(update('staff-second',{loginId:'retired-demo'}).error,/already registered/);
expectDenied('updateManagedAccount',[admin,'staff-renamed',{loginId:'hijack',expectedRevision:renamed.data.revision}]);
const renamedAgain=update('staff-demo',{loginId:'staff-renamed-again'});
assert.equal(renamedAgain.ok,true);assert.equal(login('staff-renamed',initialPassword),null);
assert.match(update('staff-demo',{loginId:'staff-renamed'}).error,/already registered/);
assert.match(update('staff-second',{loginId:'staff-renamed'}).error,/already registered/);
assert.equal(props.get('LOGIN.staff-renamed'),'staff-demo');
const activeAlias=login('staff-renamed-again',initialPassword);
assert.equal(activeAlias.userId,'staff-demo');
const createProfile={...profile};delete createProfile.photo;
for(const id of ['staff-demo','staff-renamed','staff-renamed-again','retired-demo']){
  assert.match(posted('createDataverseAccount',[admin,{userId:id,role:'assistant-officer-mis',password:replacementPassword,profile:createProfile}]).error,/already registered/);
}

// Access changes rotate epochs; changing back or disabling/re-enabling cannot
// resurrect previously issued sessions.
const roleChange=update('staff-demo',{role:'officer-mis'});
assert.equal(roleChange.ok,true);
assert.throws(()=>context.operator_(activeAlias.token,'OPD','read'),/Sign in again/);
const readOnly=login('staff-renamed-again',initialPassword);
assert.equal(context.operator_(readOnly.token,'OPD','read').readScope,'all');
assert.throws(()=>context.operator_(readOnly.token,'OPD','write'),/Access denied/);
assert.equal(update('staff-demo',{role:'custom-worker'}).ok,true);
assert.throws(()=>context.operator_(readOnly.token,'OPD','read'),/Sign in again/);
const beforeDisable=login('staff-renamed-again',initialPassword);
assert.equal(update('staff-demo',{enabled:false}).ok,true);
assert.equal(login('staff-renamed-again',initialPassword),null);
assert.throws(()=>context.operator_(beforeDisable.token,'OPD','write'),/Sign in again/);
assert.equal(update('staff-demo',{enabled:true}).ok,true);
assert.throws(()=>context.operator_(beforeDisable.token,'OPD','write'),/Sign in again/);
assert.ok(login('staff-renamed-again',initialPassword));

// Role reassignment removes an independent legacy reviewer grant.
assert.equal(legacy.canReviewEdits,true);
assert.equal(update('legacy-worker',{role:'assistant-officer-mis'}).ok,true);
assert.equal(login('legacy-worker',initialPassword).canReviewEdits,false);

// Password reset returns no password or hash, keeps canonical identity, and
// revokes existing sessions even if role and login ID are unchanged.
const beforePassword=login('staff-renamed-again',initialPassword);
const staleRevision=row('staff-demo').revision;
assert.equal(update('staff-demo',{profile:{designation:'Updated designation'}}).ok,true);
assert.match(reset('staff-demo',replacementPassword,staleRevision).error,/changed/);
assert.equal(reset('staff-demo','short').ok,false);
assert.equal(reset('staff-demo','é'.repeat(37)).ok,false);
const result=reset('staff-demo',replacementPassword);
assert.equal(result.ok,true);
assert.equal(result.data.userId,'staff-demo');assert.equal(result.data.reset,true);
assert.equal(result.data.legacyIycfSessionMaxSeconds,345);assert.equal(result.data.photoBridgeSessionMaxSeconds,945);
assert.equal(JSON.stringify(result).includes(replacementPassword),false);
assert.equal(JSON.stringify(result).includes(parse('USER.staff-demo').hash),false);
assert.notEqual(parse('USER.staff-demo').hash,originalHash);
assert.throws(()=>context.operator_(beforePassword.token,'OPD','write'),/Sign in again/);
assert.equal(login('staff-renamed-again',initialPassword),null);
assert.equal(login('staff-renamed-again',replacementPassword).userId,'staff-demo');
assert.equal(parse('USER.staff-demo').profile.photo,profile.photo);

// Recheck permissions, revision, and alias reservation under lock. The
// synthetic concurrent callbacks run immediately before acquisition returns.
const actorBefore=props.get('USER.admin-demo');
acquireHook=()=>props.set('USER.admin-demo',JSON.stringify({...JSON.parse(actorBefore),enabled:false}));
assert.match(update('staff-second',{enabled:false},row('staff-second').revision).error,/Sign in again/);
props.set('USER.admin-demo',actorBefore);
assert.equal(parse('USER.staff-second').enabled,true);
const raceRevision=row('staff-second').revision;
acquireHook=()=>props.set('LOGIN.race-alias','legacy-worker');
assert.match(update('staff-second',{loginId:'race-alias'},raceRevision).error,/already registered/);
assert.equal(parse('USER.staff-second').loginId,undefined);
const partialRevision=row('staff-second').revision;
failedWrite='USER.staff-second';
assert.equal(update('staff-second',{loginId:'reserved-after-failure'},partialRevision).ok,false);
assert.equal(props.get('LOGIN.reserved-after-failure'),'staff-second');
assert.equal(parse('USER.staff-second').loginId,undefined);
assert.equal(login('reserved-after-failure',initialPassword),null);
assert.equal(login('staff-second',initialPassword).userId,'staff-second');
assert.match(update('disabled-demo',{loginId:'reserved-after-failure'}).error,/already registered/);

const beforeRaceReset=props.get('USER.staff-second');
hashHook=()=>props.set('USER.staff-second',JSON.stringify({...JSON.parse(beforeRaceReset),managementRevision:randomUUID()}));
assert.match(reset('staff-second',replacementPassword).error,/changed/);
assert.equal(parse('USER.staff-second').hash,originalHash);
// Credential changes during password comparison cannot mint old sessions.
compareHook=()=>props.set('USER.staff-second',JSON.stringify({...parse('USER.staff-second'),credentialEpoch:randomUUID(),enabled:false}));
assert.equal(login('staff-second',initialPassword),null);
assert.equal(update('staff-second',{enabled:true}).ok,true);

// Permanent removal from either dashboard uses canonical ID, and all alias
// reservations remain unavailable for account creation or future reassignment.
assert.match(posted('removeAccount',[admin,'staff-demo','stale-revision']).error,/changed/);
assert.equal(posted('removeAccount',[admin,'staff-demo',row('staff-demo').revision]).ok,true);
assert.equal(row('staff-demo'),undefined);
assert.equal(login('staff-renamed-again',replacementPassword),null);
assert.equal(parse('USER.staff-demo').hash,undefined);
assert.match(update('staff-second',{loginId:'staff-renamed-again'}).error,/already registered/);
assert.equal(spreadsheetCalls,0);
assert.equal(locked,false);
console.log('PASS account dashboard authorization, safe profiles, protected accounts, stable audit IDs, alias reservations, stale revisions and lock races, role/enable/password session invalidation, and no spreadsheet access.');

// One-time administrator authorization: deploy-owner-only fixed recipient,
// fresh challenge per session/target/action/revision, persistent throttling.
props.set('ADMIN_OTP_EMAIL','security@example.invalid');
const mailed=[];
context.MailApp={getRemainingDailyQuota:()=>100,sendEmail:(to,subject,body)=>mailed.push({to,subject,body})};
const otpRequest=(token,action,target,revision='')=>posted('requestAdminOtp',[token,action,target,revision]);
function advanceOtp(actorId='admin-demo'){
  const key='ADMIN_OTP.'+actorId,record=props.has(key)?parse(key):null;
  if(record)props.set(key,JSON.stringify({...record,sentAt:Date.now()-61000}));
}
function issue(token,action,target,revision='',actorId='admin-demo'){
  advanceOtp(actorId);
  const result=otpRequest(token,action,target,revision);
  assert.equal(result.ok,true,result.error);
  assert.equal(mailed.at(-1).to,'security@example.invalid');
  const code=mailed.at(-1).body.match(/Verification code: (\d{6})/)[1];
  assert.equal('code' in result.data,false);
  assert.equal('code' in parse('ADMIN_OTP.'+actorId),false);
  return {challengeId:result.data.challengeId,code};
}
assert.equal(row('admin-demo').editable,true);
assert.equal(row('coordinator-demo').editable,true);
assert.equal(row('chw-protected').editable,false);
assert.equal(adminList().data.roles.some(r=>r.value==='admin'),true);
expectDenied('requestAdminOtp',[worker.token,'create','new-admin','']);
const newInput={userId:'new-admin',role:'admin',password:replacementPassword,profile:createProfile};
assert.match(posted('createDataverseAccount',[admin,newInput]).error,/OTP/);
assert.match(update('staff-second',{role:'admin'}).error,/OTP/);
assert.match(posted('removeAccount',[admin,'admin-demo',row('admin-demo').revision]).error,/other active/);
assert.match(update('admin-demo',{enabled:false}).error,/other active/);
const createOtp=issue(admin,'create','new-admin');
assert.match(otpRequest(admin,'create','new-admin').error,/Too many/);
assert.match(posted('createDataverseAccount',[admin,{...newInput,userId:'wrong-admin'},createOtp]).error,/incorrect/);
const secondSession=login('admin-demo',initialPassword).token;
assert.match(posted('createDataverseAccount',[secondSession,newInput,createOtp]).error,/incorrect/);
const badCode=createOtp.code==='000000'?'000001':'000000';
assert.match(posted('createDataverseAccount',[admin,newInput,{...createOtp,code:badCode}]).error,/incorrect/);
assert.equal(posted('createDataverseAccount',[admin,newInput,createOtp]).ok,true);
assert.equal(parse('ADMIN_OTP.admin-demo').used,true);
assert.equal(parse('ADMIN_OTP.admin-demo').proof,undefined);
assert.ok(login('new-admin',replacementPassword));
const target='admin-demo',rev=row(target).revision;
const updateOtp=issue(admin,'update',target,rev);
assert.match(posted('resetManagedPassword',[admin,target,replacementPassword,rev,updateOtp]).error,/incorrect/);
assert.equal(posted('updateManagedAccount',[admin,target,{profile:{designation:'New job title'},expectedRevision:rev},updateOtp]).ok,true);
assert.equal(row(target).profile.designation,'New job title');
assert.match(posted('updateManagedAccount',[admin,target,{profile:{designation:'Replay'},expectedRevision:row(target).revision},updateOtp]).error,/incorrect/);
const newAdminToken=login('new-admin',replacementPassword).token;
const removeRev=row('new-admin').revision;
const removeOtp=issue(admin,'remove','new-admin',removeRev);
assert.equal(posted('removeAccount',[admin,'new-admin',removeRev,removeOtp]).ok,true);
assert.throws(()=>context.operator_(newAdminToken,'','admin-edit'),/Sign in again/);
assert.match(update('admin-demo',{role:'project-coordinator'}).error,/other active/);
const resetRev=row('coordinator-demo').revision;
const resetOtp=issue(admin,'reset','coordinator-demo',resetRev);
for(let i=0;i<5;i++)assert.match(posted('resetManagedPassword',[admin,'coordinator-demo',replacementPassword,resetRev,{...resetOtp,code:resetOtp.code==='000000'?'000001':'000000'}]).error,/incorrect/);
assert.match(posted('resetManagedPassword',[admin,'coordinator-demo',replacementPassword,resetRev,resetOtp]).error,/incorrect/);
const expired=issue(admin,'reset','coordinator-demo',resetRev);
props.set('ADMIN_OTP.admin-demo',JSON.stringify({...parse('ADMIN_OTP.admin-demo'),expires:Date.now()-1}));
assert.match(posted('resetManagedPassword',[admin,'coordinator-demo',replacementPassword,resetRev,expired]).error,/incorrect/);
const goodReset=issue(admin,'reset','coordinator-demo',resetRev);
assert.equal(posted('resetManagedPassword',[admin,'coordinator-demo',replacementPassword,resetRev,goodReset]).ok,true);
assert.throws(()=>context.operator_(coordinator,'','admin-edit'),/Sign in again/);
advanceOtp();
context.MailApp.sendEmail=()=>{throw Error('Synthetic mail unavailable');};
assert.match(otpRequest(admin,'update',target,row(target).revision).error,/delivery failed/);
assert.equal(parse('ADMIN_OTP.admin-demo').used,true);
assert.equal(parse('ADMIN_OTP.admin-demo').proof,undefined);
console.log('PASS administrator OTP fixed destination; non-admin denied; creation/promotion guarded; throttle, incorrect attempts, session/action/target binding, replay, expiry, delivery failure, last-administrator protection and session revocation.');

// RFC 6238 reference vectors and institutional security-phone enrollment.
// The phone key is generated only after fixed-mailbox authorization; setup
// confirmation, replay state, rotation and mutation all use the script lock.
context.Utilities.MacAlgorithm={HMAC_SHA_1:'sha1'};
context.Utilities.computeHmacSignature=(algorithm,bytes,key)=>createHmac(algorithm,Buffer.from(key.map(x=>x&255))).update(Buffer.from(bytes.map(x=>x&255))).digest();
const rfcSecret='GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
assert.equal(context.adminTotpEncode_(Buffer.from('12345678901234567890')),rfcSecret);
for(const [seconds,expected] of [[59,'94287082'],[1111111109,'07081804'],[1111111111,'14050471'],[1234567890,'89005924'],[2000000000,'69279037'],[20000000000,'65353130']]){
  assert.equal(context.adminTotpAt_(rfcSecret,Math.floor(seconds/30),8),expected);
}
let fakeNow=Date.now()+120000;
context.Date=class extends Date{static now(){return fakeNow;}};
context.MailApp.sendEmail=(to,subject,body)=>mailed.push({to,subject,body});
assert.equal(posted('adminVerificationOptions',[admin]).data.authenticator,false);
expectDenied('adminVerificationOptions',[worker.token]);
expectDenied('beginAdminTotpSetup',[admin,{}]);
expectDenied('requestAdminOtp',[admin,'totp-setup','coordinator-demo','','email']);
expectDenied('requestAdminOtp',[admin,'totp-setup','admin-demo','','authenticator']);
const setupOtp=issue(admin,'totp-setup','admin-demo');
const setupResult=posted('beginAdminTotpSetup',[admin,setupOtp]);
assert.equal(setupResult.ok,true,setupResult.error);
const setup=setupResult.data;
assert.match(setup.setupKey,/^[A-Z2-7]{32}$/);
assert.equal(posted('adminVerificationOptions',[admin]).data.authenticator,false);
assert.equal(JSON.stringify(parse('ADMIN_TOTP_PENDING.admin-demo')).includes(setup.setupKey),false);
const setupCode=context.adminTotpAt_(setup.setupKey,Math.floor(fakeNow/30000));
expectDenied('finishAdminTotpSetup',[secondSession,setup.setupId,setupCode]);
expectDenied('finishAdminTotpSetup',[admin,setup.setupId,setupCode==='000000'?'000001':'000000']);
assert.equal(posted('finishAdminTotpSetup',[admin,setup.setupId,setupCode]).data.enabled,true);
assert.equal(posted('adminVerificationOptions',[admin]).data.authenticator,true);
assert.equal(JSON.stringify(adminList()).includes(setup.setupKey),false);
assert.equal(JSON.stringify(posted('adminVerificationOptions',[admin])).includes(setup.setupKey),false);
expectDenied('finishAdminTotpSetup',[admin,setup.setupId,setupCode]);
expectDenied('beginAdminTotpSetup',[admin,setupOtp]);
const phoneRequest=(token,action,target,revision)=>posted('requestAdminOtp',[token,action,target,revision,'authenticator']);
const phoneProof=(challenge,code)=>({method:'authenticator',challengeId:challenge.data.challengeId,code});
const revision1=row('admin-demo').revision;
let challenge=phoneRequest(admin,'update','admin-demo',revision1);
assert.equal(challenge.ok,true,challenge.error);
assert.equal(challenge.data.method,'authenticator');
assert.equal('destination' in challenge.data,false);
assert.equal('code' in challenge.data,false);
assert.equal('setupKey' in challenge.data,false);
// Initial setup code must not also authorize an account mutation.
expectDenied('updateManagedAccount',[admin,'admin-demo',{profile:{designation:'Replay setup code'},expectedRevision:revision1},phoneProof(challenge,setupCode)]);
fakeNow+=30000;
const currentCode=context.adminTotpAt_(setup.setupKey,Math.floor(fakeNow/30000));
const proof=phoneProof(challenge,currentCode);
expectDenied('updateManagedAccount',[secondSession,'admin-demo',{profile:{designation:'Wrong session'},expectedRevision:revision1},proof]);
expectDenied('resetManagedPassword',[admin,'admin-demo',replacementPassword,revision1,proof]);
assert.equal(posted('updateManagedAccount',[admin,'admin-demo',{profile:{designation:'Phone approved'},expectedRevision:revision1},proof]).ok,true);
assert.equal(row('admin-demo').profile.designation,'Phone approved');
const revision2=row('admin-demo').revision;
challenge=phoneRequest(admin,'update','admin-demo',revision2);
assert.equal(challenge.ok,true,challenge.error);
expectDenied('updateManagedAccount',[admin,'admin-demo',{profile:{designation:'Replay'},expectedRevision:revision2},phoneProof(challenge,currentCode)]);
// Rotation needs EMAIL authorization, keeps previous key until confirmation,
// and rejects the previous key and any already-issued previous-version challenge.
fakeNow+=120000;
const rotateOtp=issue(admin,'totp-setup','admin-demo');
const rotation=posted('beginAdminTotpSetup',[admin,rotateOtp]).data;
assert.ok(rotation.replacing);
assert.notEqual(rotation.setupKey,setup.setupKey);
assert.equal(parse('ADMIN_TOTP_CONFIG').secret,setup.setupKey);
const rotationCode=context.adminTotpAt_(rotation.setupKey,Math.floor(fakeNow/30000));
assert.equal(posted('finishAdminTotpSetup',[admin,rotation.setupId,rotationCode]).data.replaced,true);
assert.equal(parse('ADMIN_TOTP_CONFIG').secret,rotation.setupKey);
expectDenied('updateManagedAccount',[admin,'admin-demo',{profile:{designation:'Old key'},expectedRevision:revision2},phoneProof(challenge,context.adminTotpAt_(setup.setupKey,Math.floor(fakeNow/30000)))]);
fakeNow+=30000;
challenge=phoneRequest(admin,'update','admin-demo',revision2);
assert.equal(challenge.ok,true,challenge.error);
const rotatedCode=context.adminTotpAt_(rotation.setupKey,Math.floor(fakeNow/30000));
assert.equal(posted('updateManagedAccount',[admin,'admin-demo',{profile:{designation:'Rotated phone'},expectedRevision:revision2},phoneProof(challenge,rotatedCode)]).ok,true);
// Global failure budget and per-challenge attempt count survive sessions.
fakeNow+=30000;
const revision3=row('admin-demo').revision;
challenge=phoneRequest(admin,'update','admin-demo',revision3);
const validNow=context.adminTotpAt_(rotation.setupKey,Math.floor(fakeNow/30000));
const wrong=validNow==='000000'?'000001':'000000';
for(let i=0;i<5;i++)expectDenied('updateManagedAccount',[admin,'admin-demo',{profile:{designation:'invalid'},expectedRevision:revision3},phoneProof(challenge,wrong)]);
expectDenied('updateManagedAccount',[admin,'admin-demo',{profile:{designation:'locked challenge'},expectedRevision:revision3},phoneProof(challenge,validNow)]);
fakeNow+=6000;
challenge=phoneRequest(admin,'update','admin-demo',revision3);
assert.equal(challenge.ok,true,challenge.error);
for(let i=0;i<5;i++)expectDenied('updateManagedAccount',[admin,'admin-demo',{profile:{designation:'invalid'},expectedRevision:revision3},phoneProof(challenge,wrong)]);
const budget=parse('ADMIN_TOTP_CONFIG');
assert.ok(budget.failures>=5);
assert.equal(row('admin-demo').profile.designation,'Rotated phone');
assert.equal(locked,false);
console.log('PASS RFC 6238 vectors, email-only enrollment, secret confidentiality, real matching phone code, replay prevention, session/action binding, rotation and throttled attempts.');
