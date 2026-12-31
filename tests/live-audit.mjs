import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

// Synthetic auth, cache, and private Sheets test. No production calls.
let time=Date.parse('2026-12-31T06:00:00Z');
class Clock extends Date { constructor(...args){super(...(args.length?args:[time]));} static now(){return time;} }
const register={tab:'TEST',title:'Test register',groups:[{fields:[{id:'age',label:'Age'},{id:'note',label:'Notes'}]}]};
const gbv={tab:'GBV',title:'Confidential',sensitive:true,groups:[{fields:[{id:'note',label:'Notes'}]}]};
const schema={registers:[register,gbv]};
const accounts={
  'synthetic-admin':{role:'admin',enabled:true,version:'a-version',profile:{fullName:'Synthetic Admin',email:'private@example.invalid'}},
  'synthetic-user':{role:'staff',enabled:true,version:'u-version',loginId:'new-login',profile:{fullName:'Synthetic Staff',phone:'secret-phone'}},
  'synthetic-other':{role:'none',enabled:true,version:'none-version'}
};
const permissions=role=>role==='admin'?{TEST:{read:'all',write:true},GBV:{read:'all',write:true}}:
  role==='staff'?{TEST:{read:'own',write:true}}:{};
const tools=role=>role==='staff'||role==='admin'?['staff','forms']:[];
const tokenFor={'admin-token':'synthetic-admin','staff-token':'synthetic-user','other-token':'synthetic-other'};
const prop=new Map([['SESSION_SECRET','synthetic-secret'],...Object.keys(accounts).map(id=>['USER.'+id,'dummy'])]);
const cache=new Map(Object.entries(tokenFor).map(([token,id])=>['session:'+token,JSON.stringify({expires:time+300000,version:accounts[id].version})]));
const records=[];
const sheet={setName(){},setFrozenRows(){},getLastRow:()=>records.length,getMaxRows:()=>1000,insertRowsAfter(){},
  getRange(i,j,n,m){return {getDisplayValues:()=>records.slice(i-1,i+n-1).map(r=>r.slice(j-1,j+m-1)),
    setValues(rows){for(let index=0;index<rows.length;index++)records[i-1+index]=rows[index].map(v=>String(v).replace(/^'/,''));return this;},
    setNumberFormat(){return this;},setFontWeight(){return this;}};}};
const book={getId:()=>'private-audit-book',getSheets:()=>[sheet],getSheetByName:()=>sheet};
let created=0,opened=0,failWrite=false,detailReads=0;
const actorFor=(token,tab,action)=>{
  const id=tokenFor[token],a=accounts[id];if(!a?.enabled)throw Error('Sign in again.');
  if(action==='admin-edit'&&a.role!=='admin')throw Error('Access denied');
  return {userId:id,permissions:permissions(a.role),role:a.role,tools:tools(a.role),admin:a.role==='admin',reviewer:false,expires:time+300000,iycfBridge:false};
};
const context=vm.createContext({schema,Date:Clock,console:{warn(){}},
  operator_:actorFor,PropertiesService:{getScriptProperties:()=>({getProperty:key=>prop.get(key)||null,getKeys:()=>[...prop.keys()],setProperty:(k,v)=>prop.set(k,v)})},
  CacheService:{getScriptCache:()=>({get:k=>cache.get(k)||null,put:(k,v)=>cache.set(k,v),getAll:ks=>Object.fromEntries(ks.filter(k=>cache.has(k)).map(k=>[k,cache.get(k)]))})},
  account_:id=>accounts[id]?.enabled?accounts[id]:null,digest_:token=>token,accountCredentialVersion_:(_,a)=>a.version,
  rolePermissions_:permissions,hasFullAccess_:role=>role==='admin',toolPermissions_:tools,isManagedRole_:()=>true,canReviewEdits_:()=>false,
  accessUserIdPattern_:/^[a-z0-9][a-z0-9._@-]{2,63}$/,accessRoleKeyPattern_:/^[a-z][a-z0-9_-]{0,39}$/,
  managedLoginId_:(id,a)=>a.loginId||id,fieldsFor:r=>r.groups.flatMap(g=>g.fields),sheetText_:v=>"'"+v,
  isReceipt_:v=>typeof v==='string'&&/^[a-f0-9-]{36}$/.test(v),
  SpreadsheetApp:{create(){created++;return book;},openById(id){opened++;if(failWrite)throw Error('Failure');assert.equal(id,'private-audit-book');return book;}},
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
  clinicalBooks_:(_actor,r)=>{assert.equal(r.tab,'TEST');detailReads++;return {};},
  requiredRegisterBook_:()=>({}),submittedRow_:(_book,tab,receipt)=>({row:[tab,receipt]}),
  recordFromRow_:()=>({values:{age:'42',note:'Saved test value',privateKey:'Do not return'}})
});
vm.runInContext(readFileSync(new URL('../src/LiveAudit.gs',import.meta.url),'utf8'),context);
const {livePresence,livePresenceList,liveAuditRecord_,liveAuditEvents,liveAuditRecordDetail}=context;
const plain=x=>JSON.parse(JSON.stringify(x));
assert.throws(()=>livePresence('staff-token',{area:'clinical',tab:'TEST',field:'note',activity:'working',value:'UNSAVED SECRET'}));
assert.throws(()=>livePresence('staff-token',{area:'clinical',tab:'GBV',field:'note',activity:'working'}));
assert.throws(()=>livePresence('staff-token',{area:'audit',activity:'viewing'}));
assert.throws(()=>livePresence('staff-token',{area:'clinical',tab:'TEST',field:'secret',activity:'working'}));
assert.equal(livePresence('staff-token',{area:'clinical',tab:'TEST',field:'note',activity:'working'}).accepted,true);
assert.equal(livePresence('staff-token',{area:'clinical',tab:'TEST',field:'age',activity:'working'}).accepted,false,'rate limit');
assert.throws(()=>livePresenceList('staff-token'));
let list=plain(livePresenceList('admin-token'));
assert.equal(list.rows.length,1);assert.equal(list.rows[0].field,'Notes');assert.equal(list.rows[0].loginId,'new-login');
assert(!JSON.stringify(list).includes('secret-phone'));assert(!JSON.stringify(list).includes('u-version'));
time+=15000;
assert.equal(livePresence('staff-token',{area:'bulk',tab:'TEST',field:'age',activity:'working'}).accepted,true);
assert.equal(plain(livePresenceList('admin-token')).rows[0].field,'Age');
accounts['synthetic-user'].version='revoked-version';
assert.equal(plain(livePresenceList('admin-token')).rows.length,0,'credential change invalidates previous presence');
accounts['synthetic-user'].version='u-version';
time+=46000;
assert.equal(plain(livePresenceList('admin-token')).rows.length,0,'expired heartbeat');
assert.equal(livePresence('staff-token',{area:'staff',activity:'idle'}).accepted,true);
assert.equal(plain(livePresenceList('admin-token')).rows[0].area,'Staff Database');
const receipt='12345678-1234-1234-1234-123456789abc',actor=actorFor('staff-token','TEST','write'),admin=actorFor('admin-token','','admin-edit');
assert.equal(liveAuditEvents('admin-token').initialized,false);
liveAuditRecord_(actor,'batch saved',register,100,[receipt,'not valid'],['age','note','SECRET']);
liveAuditRecord_(actor,'record edited',gbv,1,[receipt],['note']);
liveAuditRecord_(admin,'password reset',null,1,[],[],'synthetic-user');
assert.equal(created,1,'one private workbook');
const events=plain(liveAuditEvents('admin-token'));
assert.equal(events.rows.length,3);
assert.equal(events.rows[0].target,'synthetic-user');
assert.equal(events.rows[1].restricted,true);assert.equal(events.rows[1].receipts.length,0);
assert.equal(events.rows[2].count,100);assert.deepEqual(events.rows[2].receipts,[receipt]);
assert.deepEqual(events.rows[2].fields,['Age','Notes']);assert(!JSON.stringify(records).includes('SECRET'));
assert.throws(()=>liveAuditEvents('staff-token'));
assert.throws(()=>liveAuditRecordDetail('staff-token','TEST',receipt));
assert.throws(()=>liveAuditRecordDetail('admin-token','GBV',receipt));
assert.equal(detailReads,0,'denied detail never reads record');
const snapshot=plain(liveAuditRecordDetail('admin-token','TEST',receipt));
assert.equal(detailReads,1);assert.equal(snapshot.current,true);
assert.deepEqual(snapshot.fields,[{label:'Age',value:'42'},{label:'Notes',value:'Saved test value'}]);
assert(!JSON.stringify(snapshot).includes('privateKey'));
failWrite=true;
liveAuditRecord_(actor,'record saved',register,1,[receipt],[]);
assert(prop.has('LIVE_AUDIT_LAST_FAILURE'),'write failure marked without disrupting original write');
console.log('PASS authenticated permission-scoped heartbeat, field IDs only, rate limit, expiry/revocation, admin-only presence and metadata, private grouped log, restricted receipt privacy, targeted authorized saved snapshot, failure isolation');
