import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {randomUUID,createHmac} from 'node:crypto';

const ledger=[], sourceRows=[], users=new Map(), sourceHeader=['Submission ID','Submitted at','Submitted by','DQA flags','Serial key','Service date','Service facility','Patient name','Patient identifier'];
const actors=['entry-user','assistant-user','officer-user','manager-user','meal-user','admin-user','unassigned-user','own-scope-user','replacement-user'];
for(const id of actors)users.set(id,{role:id==='entry-user'?'entry':id==='admin-user'?'admin':id==='own-scope-user'?'own':'read',enabled:true,profile:{fullName:id}});
const props=new Map([['SESSION_SECRET','a'.repeat(64)]]);
const permission=role=>({OPD:{read:role==='entry'?'none':role==='own'?'own':'all',write:['entry','admin'].includes(role)},Restricted:{read:'all',write:true}});
const reg={tab:'OPD',title:'OPD',serviceDateField:'date',groups:[]};
const restricted={...reg,tab:'Restricted',sensitive:true};
const fields=[{id:'date',label:'Service date'},{id:'serviceFacility',label:'Service facility'},{id:'name',label:'Patient name'},{id:'pid',label:'Patient identifier'}];
const receipt=v=>typeof v==='string'&&/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(v);
const header=['Event ID','UTC time','Actor audit ID','Event JSON'];
let privateBookCreated=0,locked=false,flushed=0;
function sheet(rows,heads){
 const all=()=>[heads,...rows];
 return {getLastRow:()=>all().length,getLastColumn:()=>heads.length,getMaxRows:()=>100000,setName(){},setFrozenRows(){},
  getRange(start,col,n,width){return {getDisplayValues:()=>all().slice(start-1,start-1+n).map(row=>Array.from({length:width},(_,i)=>String(row[col-1+i]??''))),
  setValues(v){assert(locked);assert(start>=2||heads===header);if(start>=2)rows.push(...v);return this;},setFontWeight(){return this;},setNumberFormat(){return this;}};}};
}
const ledgerSheet=sheet(ledger,header), sourceSheet=sheet(sourceRows,sourceHeader);
const privateBook={getSheets:()=>[ledgerSheet],getSheetByName:()=>ledgerSheet,getId:()=> 'private-meta'};
let sourceId='clinical-book';
const clinicalBook={getId:()=> sourceId,getSheetByName:()=>sourceSheet};
const ctx=vm.createContext({
 schema:{registers:[reg,restricted]},fieldsFor:()=>fields,sheetFields_:()=>fields,headers_:()=>sourceHeader,verifyHeaders_:()=>{},isReceipt_:receipt,
 accessUserIdPattern_:/^[a-z0-9][a-z0-9._@-]{2,63}$/,systemAccessAccount_:()=>false,
 account_:id=>users.get(id)?.enabled?users.get(id):null,rolePermissions_:permission,accessDirectory_:()=>({accounts:[...users].map(([userId,account])=>({userId,account})),invalid:false}),
 PropertiesService:{getScriptProperties:()=>({getProperty:key=>props.get(key)||null,setProperty:(k,v)=>props.set(k,v)})},
 LockService:{getScriptLock:()=>({waitLock(){assert(!locked);locked=true;},releaseLock(){assert(locked);locked=false;}})},
 operator_:(token,tab,action)=>{const u=users.get(token);if(!u?.enabled||action==='admin-edit'&&u.role!=='admin')throw Error('Access denied');return {userId:token,role:u.role,permissions:permission(u.role),admin:u.role==='admin'};},
 SpreadsheetApp:{create:()=>{assert(locked);privateBookCreated++;return privateBook;},openById:id=>{assert.equal(id,'private-meta');return privateBook;},flush:()=>flushed++},
 requiredRegisterBook_:()=>clinicalBook,clinicalBooks_:()=>clinicalBook,centralClinicalEnabled_:()=>true,sheetText_:x=>String(x),
 validDate:x=>/^20\d\d-\d\d-\d\d$/.test(x),Utilities:{getUuid:randomUUID,base64EncodeWebSafe:x=>Buffer.from(x).toString('base64url'),computeHmacSha256Signature:(v,key)=>createHmac('sha256',key).update(v).digest()}
});
vm.runInContext(readFileSync(new URL('../src/OperationalWorkflow.gs',import.meta.url),'utf8'),ctx);
const call=(actor,op,input)=>JSON.parse(JSON.stringify(ctx.workflowStages(actor,op,input)));
const scope={site:'Camp 21',tab:'OPD'},month=new Date().toISOString().slice(0,7);
const assign=(stage,userId,enabled=true)=>call('admin-user','assign',{...scope,stage,userId,enabled});
const stages=['entry','assistant_mis','mis_officer','mis_manager','meal'];
const participants=actors.slice(0,5);
assert.deepEqual(call('entry-user','catalog').registers,[]);
assert.equal(privateBookCreated,0);
assert.equal(call('admin-user','catalog').sites.length,4);
assert.equal(call('admin-user','catalog').registers[0].sites.length,4);
assert.throws(()=>call('admin-user','assign',{site:'MCH',tab:'OPD',stage:'entry',userId:'entry-user',enabled:true}),/eligible register/);
assert.throws(()=>call('entry-user','assign',{...scope,stage:'entry',userId:'entry-user',enabled:true}),/Access denied/);
assert.throws(()=>assign('meal','own-scope-user'),/permission required/);
assert.throws(()=>call('admin-user','assign',{...scope,tab:'Restricted',stage:'entry',userId:'entry-user',enabled:true}),/eligible register/);
for(let i=0;i<stages.length;i++)assign(stages[i],participants[i]);
assert.equal(privateBookCreated,1);
assert.throws(()=>assign('meal','assistant-user'),/five independent/);
assert.deepEqual(call('entry-user','catalog').assignments,[{...scope,stage:'entry',userId:'entry-user',enabled:true}]);
assert.equal(call('unassigned-user','catalog').registers.length,0);
assert.throws(()=>call('admin-user','create',{...scope,month}),/permission required/);
assert.throws(()=>call('entry-user','create',{...scope,month}),/administrator must confirm/);
assert.throws(()=>call('entry-user','attest',{...scope,verified:true}),/Access denied/);
call('admin-user','attest',{...scope,verified:true});
let item=call('entry-user','create',{...scope,month}).item;
assert.equal(item.status,'draft');assert.deepEqual(item.actions,['verify','submit']);
assert.throws(()=>call('entry-user','create',{...scope,month}),/already exists/);
assert.deepEqual(call('unassigned-user','list').items,[]);
sourceRows.push([randomUUID(),'now','entry-user','','1',month+'-01','Camp 21','PRIVATE PATIENT A','private-id-a']);
const trans=(actor,action,reason,rev=item.revision)=>call(actor,'transition',{id:item.id,revision:rev,action,reason}).item;
assert.throws(()=>trans('assistant-user','approve','dqa-reviewed'),/current workflow stage/);
sourceRows.push([randomUUID(),'now','unassigned-user','','99',month+'-01','Camp 4','OTHER SITE','private-other-site']);
item=trans('entry-user','submit','ready');
assert.equal(item.stage,'assistant_mis');assert.equal(item.counts.rows,1);sourceRows.pop();
assert.throws(()=>trans('assistant-user','approve','dqa-reviewed',1),/package has changed/);
assert.throws(()=>trans('entry-user','approve','dqa-reviewed'),/current workflow stage/);
assert.throws(()=>trans('assistant-user','approve','Patient name or free text'),/Choose a reason/);
assert.throws(()=>trans('assistant-user','approve','release-approved'),/Choose a reason/);
sourceRows[0][7]='Changed PRIVATE NAME';
assert.throws(()=>trans('assistant-user','approve','dqa-reviewed'),/source changed/);
item=call('assistant-user','list').items[0];assert.equal(item.evidenceStatus,'changed');
assert(item.actions.includes('reopen'));
item=trans('assistant-user','reopen','source-changed');assert.equal(item.status,'returned');assert.equal(item.counts,null);
sourceRows.push([randomUUID(),'now','assistant-user','','2',month+'-01','Camp 21','PRIVATE PATIENT B','private-id-b']);
item=trans('entry-user','submit','ready');
assert.throws(()=>trans('assistant-user','approve','dqa-reviewed'),/own entry/);
item=trans('assistant-user','return','correction-needed');assert.equal(item.status,'returned');
sourceRows[1][2]='entry-user';
sourceRows.push([randomUUID(),'now','entry-user','','3','','Camp 21','UNDATED PATIENT','private-id-c']);
item=trans('entry-user','submit','ready');
assert.equal(item.counts.unverifiedDates,1);
assert.throws(()=>trans('assistant-user','approve','dqa-reviewed'),/Unverified dates/);
item=trans('assistant-user','return','validation-issues');sourceRows[2][5]=month+'-01';
item=trans('entry-user','submit','ready');
item=trans('assistant-user','approve','dqa-reviewed');assert.equal(item.stage,'mis_officer');
users.get('officer-user').enabled=false;
assert.throws(()=>trans('officer-user','approve','reconciled'),/Access denied/);
assign('mis_officer','officer-user',false);assign('mis_officer','replacement-user');
item=trans('replacement-user','approve','reconciled');assert.equal(item.stage,'mis_manager');
item=trans('manager-user','approve','report-reviewed');assert.equal(item.stage,'meal');
item=trans('meal-user','approve','release-approved');assert.equal(item.status,'released');
sourceRows[0][7]='Another private change';
item=trans('meal-user','verify','');assert.equal(item.evidenceStatus,'changed');
assert(item.actions.includes('reopen'));
item=trans('meal-user','reopen','source-changed');assert.equal(item.status,'returned');
item=trans('entry-user','submit','ready');
call('admin-user','attest',{...scope,verified:false});
item=call('assistant-user','list').items[0];assert.equal(item.evidenceStatus,'changed');assert(!item.actions.includes('approve'));
item=trans('assistant-user','reopen','source-changed');assert.equal(item.status,'returned');
assert(!item.actions.includes('submit'));
call('admin-user','attest',{...scope,verified:true});
item=call('entry-user','list').items[0];assert(item.actions.includes('submit'));
item=trans('entry-user','submit','ready');sourceId='misrouted-source';
assert.throws(()=>trans('assistant-user','verify',''),/source connection differs/);
item=call('assistant-user','list').items[0];assert.equal(item.evidenceStatus,'changed');
assert(!item.actions.includes('approve'));
assert(!JSON.stringify(ledger).includes('PRIVATE PATIENT'));
assert(!JSON.stringify(ledger).includes('private-id-'));
assert(!JSON.stringify(call('admin-user','list')).includes('fingerprint'));
assert(!JSON.stringify(call('admin-user','list')).includes('participants'));
assert.equal(flushed,ledger.length);
assert(!locked);
console.log('PASS operational workflow: explicit scope permissions, five independent stages, revocation, stale revisions, source HMAC change detection, source author rejection, DQA integrity checks, return/reopen, internal release and confidential-free ledger.');
