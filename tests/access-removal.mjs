// Synthetic Apps Script authorization checks. No real accounts, network, or spreadsheet data.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createHash, createHmac, randomUUID} from 'node:crypto';
import {schema} from './clinical-fixture.mjs';

const props = new Map([
  ['SESSION_SECRET','a'.repeat(64)], ['SPREADSHEET_ID','synthetic-sheet'],
  ['IYCF_BRIDGE_ROLE','issuer'], ['IYCF_BRIDGE_SECRET','b'.repeat(64)],
  ['PHOTO_ADMIN_BRIDGE_SECRET','c'.repeat(64)], ['CLINICAL_CENTRALIZED','true']
]);
const cache = new Map();
const property = {
  getProperty:key=>props.has(key)?props.get(key):null,
  getProperties:()=>Object.fromEntries(props),
  getKeys:()=>[...props.keys()],
  setProperty:(key,value)=>props.set(key,value)
};
const digest = text=>createHash('sha256').update(text).digest('base64url');
const hash = '$2b$12$'+'d'.repeat(53);
let acquireHook=null,locked=false,protectedWrites=0,spreadsheetCalls=0;
function lock() {
  return {
    waitLock() {
      assert.equal(locked,false,'nested lock');
      locked=true;
      const callback=acquireHook;acquireHook=null;
      callback?.();
    },
    releaseLock() {assert.equal(locked,true);locked=false;}
  };
}
const wrappedProperty={...property,setProperty:(key,value)=>{
  if(key.startsWith('USER.')||key.startsWith('ROLE.')) {
    assert.equal(locked,true,'access state write must use the script lock');
    protectedWrites++;
  }
  props.set(key,value);
}};
const context=vm.createContext({
  schema,Date,console,
  entryErrors_:[],staffDirectoryErrors:[],formsErrors:[],sheetConnectorErrors:[],
  PropertiesService:{getScriptProperties:()=>wrappedProperty},
  CacheService:{getScriptCache:()=>({get:key=>cache.get(key),put:(key,value)=>cache.set(key,value),remove:key=>cache.delete(key)})},
  LockService:{getScriptLock:lock},
  Utilities:{
    DigestAlgorithm:{SHA_256:'sha256'},
    computeDigest:(_,text)=>createHash('sha256').update(text).digest(),
    base64EncodeWebSafe:value=>Buffer.from(value).toString('base64url'),
    computeHmacSha256Signature:(text,secret)=>createHmac('sha256',secret).update(text).digest(),
    getUuid:randomUUID
  },
  // Only session/config behavior is tested; bcrypt correctness is untouched.
  bcrypt:{compareSync:(password,h)=>password==='synthetic-password'&&h===hash,
    truncates:()=>false,encodeBase64:()=> 'a'.repeat(22),hashSync:()=>hash},
  canReviewEdits_:()=>false,
  SpreadsheetApp:{openById(){spreadsheetCalls++;throw Error('Unexpected sheet access');}},
  ContentService:{MimeType:{JSON:'application/json'},createTextOutput:text=>({setMimeType:()=>JSON.parse(text)})}
});
for (const file of ['FormsUtilities.gs','Auth.gs','Server.gs']) {
  vm.runInContext(readFileSync(new URL('../src/'+file,import.meta.url),'utf8'),context,{filename:file});
}

function account(userId,role,enabled=true) {
  props.set('USER.'+userId,JSON.stringify({enabled,role,hash,profile:{fullName:'Synthetic '+userId,email:'private@example.invalid',phone:'0000000',photo:'secret-photo'},createdBy:'synthetic-admin',createdAt:'2026-01-01'}));
}
function session(userId,role,char) {
  const token=char.repeat(43);
  cache.set('session:'+digest(token),JSON.stringify({userId,role,expires:Date.now()+300000,
    version:digest(props.get('SESSION_SECRET')+hash)}));
  return token;
}
function role(key) {props.set('ROLE.'+key,JSON.stringify({label:'Synthetic role',registers:{OPD:{read:'own',write:true}},tools:['staff','staffEdit','forms','training','photo']}));}
function posted(action,args) {return context.doPost({postData:{contents:JSON.stringify({action,args})}});}
function parsed(key){return JSON.parse(props.get(key));}
const json=value=>JSON.parse(JSON.stringify(value));
account('admin-demo','admin');
account('coordinator-demo','project-coordinator');
account('hr-demo','hr');
account('chw-protected','custom-assigned');
account('staff-demo','custom-assigned');
account('disabled-demo','custom-assigned',false);
account('staff-two','assistant-officer-mis');
account('worker-demo','custom-worker');
role('custom-assigned');role('custom-worker');role('custom-unused');role('custom-race');
const admin=session('admin-demo','admin','a');
const coord=session('coordinator-demo','project-coordinator','b');
const hr=session('hr-demo','hr','c');
const worker=session('worker-demo','custom-worker','d');
const staff=session('staff-demo','custom-assigned','e');
const staffTwo=session('staff-two','assistant-officer-mis','f');

// Endpoints are all admin privileged and never expose a raw account object.
for(const token of [worker,hr,'bad-token']) {
  const listing=posted('accountAdminList',[token]);assert.equal(listing.ok,false);
  assert.equal(posted('removeAccount',[token,'staff-demo']).ok,false);
  assert.equal(posted('removeRole',[token,'custom-unused']).ok,false);
}
const listing=posted('accountAdminList',[admin]);
assert.equal(listing.ok,true);
assert.equal(posted('accountAdminList',[coord]).ok,true);
assert.equal(posted('status',[]).data.accessRemoval,true);
assert.equal(listing.data.accounts.length,8);
assert.ok(listing.data.accounts.every(item=>Object.keys(item).sort().join(',')==='enabled,fullName,loginId,reason,removable,role,roleLabel,userId'));
assert.equal(JSON.stringify(listing).includes('private@example.invalid'),false);
assert.equal(JSON.stringify(listing).includes(hash),false);
assert.equal(JSON.stringify(listing).includes('secret-photo'),false);
for(const id of ['admin-demo','coordinator-demo','chw-protected']) {
  assert.equal(listing.data.accounts.find(a=>a.userId===id).removable,false);
  assert.equal(posted('removeAccount',[admin,id]).ok,false);
}
assert.equal(listing.data.accounts.find(a=>a.userId==='hr-demo').removable,true);
assert.equal(listing.data.accounts.find(a=>a.userId==='disabled-demo').enabled,false);
assert.equal(listing.data.accounts.find(a=>a.userId==='disabled-demo').removable,true);

// Role deletion cannot create the default-role fallback, or strand assigned users.
for(const key of ['assistant-officer-mis','officer-mis','program-team','admin','hr','project-coordinator','legacy-role','custom-unknown']) {
  assert.equal(posted('removeRole',[admin,key]).ok,false,key);
}
const roles=context.roleCreator(admin).roles;
assert.equal(roles.find(r=>r.key==='custom-assigned').assignedCount,3);
assert.equal(roles.find(r=>r.key==='custom-assigned').removable,false);
assert.match(posted('removeRole',[admin,'custom-assigned']).error,/assigned/);
assert.equal(roles.find(r=>r.key==='custom-unused').removable,true);
for(const key of ['assistant-officer-mis','officer-mis','program-team']) assert.equal(roles.find(r=>r.key===key).removable,false);

// Existing main access, tools, and future ticket issuance are blocked by removing
// a credential. The former password/profile are not retained in a tombstone.
assert.equal(context.operator_(staff,'OPD','write').userId,'staff-demo');
assert.equal(context.operator_(staff,'','training-tool').userId,'staff-demo');
assert.ok(context.photoAdminTicket(staff));
assert.equal(context.login('staff-demo','synthetic-password').userId,'staff-demo');
const granted = context.login('worker-demo','synthetic-password');
assert.equal(granted.userId,'worker-demo');
const removed=posted('removeAccount',[admin,'worker-demo']);
assert.equal(removed.ok,true);
assert.equal(removed.data.userId,'worker-demo');
assert.equal(removed.data.legacyIycfSessionMaxSeconds,345);
assert.equal(removed.data.photoBridgeSessionMaxSeconds,945);
const entry=parsed('USER.worker-demo');
assert.deepEqual(Object.keys(entry).sort(),['enabled','removed','removedAt','removedBy','role']);
assert.equal(entry.enabled,false);assert.equal(entry.removed,true);assert.equal(entry.removedBy,'admin-demo');
assert.ok(Number.isFinite(Date.parse(entry.removedAt)));
assert.equal(context.login('worker-demo','synthetic-password'),null);
for(const token of [worker,granted.token]) {
  for(const [tab,action] of [['OPD','read'],['OPD','write'],['','staff-directory'],['','training-tool'],['','form-creator'],['','photo-tool'],['','profile']]) {
    assert.throws(()=>context.operator_(token,tab,action),/Sign in again/);
  }
  assert.equal(posted('photoAdminTicket',[token]).ok,false);
  assert.equal(posted('trainingGateway',[token,'workspace',[]]).ok,false);
}
assert.equal(posted('accountAdminList',[admin]).data.accounts.some(a=>a.userId==='worker-demo'),false);
const originalTombstone=props.get('USER.worker-demo');
assert.equal(posted('removeAccount',[admin,'worker-demo']).ok,true,'uncertain response retry');
assert.equal(props.get('USER.worker-demo'),originalTombstone);
const profile={fullName:'Synthetic replacement',email:'replace@example.invalid',phone:'01234567890',designation:'Tester',station:'Demo'};
const accountInput={userId:'worker-demo',role:'assistant-officer-mis',password:'synthetic-password',profile};
assert.match(posted('createDataverseAccount',[admin,accountInput]).error,/already registered/);

// After revoking every ordinary account assigned to a role, deletion removes
// configuration and reserves its ID. An assigned protected user still blocks.
assert.equal(posted('removeRole',[admin,'custom-worker']).ok,true);
const retiredRole=parsed('ROLE.custom-worker');
assert.deepEqual(Object.keys(retiredRole).sort(),['removed','removedAt','removedBy']);
assert.equal(retiredRole.removedBy,'admin-demo');
assert.deepEqual(json(context.rolePermissions_('custom-worker')),{});
assert.deepEqual(json(context.toolPermissions_('custom-worker')),[]);
assert.equal(context.roleCreator(admin).roles.some(r=>r.key==='custom-worker'),false);
assert.equal(context.accountCreatorRoles(admin,true).roles.some(r=>r.value==='custom-worker'),false);
const roleInput={id:'worker',label:'Replacement',tools:['staff'],registers:[],update:false,key:'custom-worker'};
assert.match(posted('roleCreator',[admin,roleInput]).error,/unavailable/);
assert.match(posted('roleCreator',[admin,{...roleInput,update:true}]).error,/unavailable/);
assert.equal(posted('removeRole',[admin,'custom-worker']).ok,true);
assert.equal(posted('removeAccount',[admin,'staff-demo']).ok,true);
assert.equal(posted('removeAccount',[admin,'disabled-demo']).ok,true);
assert.equal(posted('removeRole',[admin,'custom-assigned']).ok,false);
assert.throws(()=>context.operator_(staff,'OPD','write'),/Sign in again/);
assert.equal(context.operator_(staffTwo,'OPD','write').userId,'staff-two');

// Role creation and account creation recheck state under the same lock.
acquireHook=()=>props.set('ROLE.custom-race',JSON.stringify({removed:true,removedAt:'2026-01-01',removedBy:'admin-demo'}));
assert.match(posted('createDataverseAccount',[admin,{...accountInput,userId:'race-user',role:'custom-race'}]).error,/Choose access/);
assert.equal(props.has('USER.race-user'),false);
acquireHook=()=>props.set('USER.newly-assigned',JSON.stringify({enabled:false,role:'custom-unused',hash}));
assert.match(posted('removeRole',[admin,'custom-unused']).error,/assigned/);
assert.equal(parsed('ROLE.custom-unused').removed,undefined);
props.delete('USER.newly-assigned');
const adminState=props.get('USER.admin-demo');
acquireHook=()=>props.set('USER.admin-demo',JSON.stringify({...JSON.parse(adminState),enabled:false}));
assert.match(posted('removeAccount',[admin,'staff-two']).error,/Sign in again/);
assert.equal(parsed('USER.staff-two').enabled,true);
props.set('USER.admin-demo',adminState);

// Fail closed if any assignment cannot be determined from malformed USER config.
props.set('USER.malformed','not-json');
assert.match(posted('removeRole',[admin,'custom-unused']).error,/could not be verified/);
assert.equal(context.roleCreator(admin).roles.find(r=>r.key==='custom-unused').removable,false);
assert.match(posted('accountAdminList',[admin]).error,/could not be verified/);
props.delete('USER.malformed');
assert.equal(posted('removeRole',[admin,'custom-unused']).ok,true);

// A main account removal does not delete a clinical/staff row, a public
// invitation, another user's account, or a separate Photo Archive credential.
assert.equal(spreadsheetCalls,0);
assert.equal(parsed('USER.staff-two').enabled,true);
assert.equal(parsed('USER.hr-demo').enabled,true);
assert.equal(context.operator_(hr,'','staff-directory').role,'hr');
assert.equal(posted('removeAccount',[admin,'hr-demo']).ok,true);
assert.throws(()=>context.operator_(hr,'','staff-directory'),/Sign in again/);
assert.equal(parsed('USER.hr-demo').removed,true);
assert.equal(context.accountCreatorRoles(admin,true).roles.some(r=>r.value==='hr'),true,'fixed HR role remains available');
assert.ok(protectedWrites>=5);
assert.equal(locked,false);
console.log('PASS synthetic admin-only access removals, protected accounts/roles, role assignment safety, immediate main session revocation, lock races, audit tombstones, no credential exposure or spreadsheet access.');
