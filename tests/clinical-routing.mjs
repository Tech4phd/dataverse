import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {schema} from './clinical-fixture.mjs';

const props=new Map([['IYCF_BRIDGE_ROLE','issuer'],['SPREADSHEET_ID','general'],['SESSION_SECRET','test-secret']]);
const cache=new Map();
const digest=s=>createHash('sha256').update(s).digest('base64url');
const iycf=schema.registers.find(r=>r.department==='iycf').tab;
const ctx=vm.createContext({
  schema, console, Date,
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k)})},
  CacheService:{getScriptCache:()=>({get:k=>cache.get(k)})},
  Utilities:{DigestAlgorithm:{SHA_256:'sha256'},computeDigest:(_,s)=>Buffer.from(digest(s),'base64url'),base64EncodeWebSafe:b=>b.toString('base64url')},
  canReviewEdits_:()=>false
});
for(const file of ['Auth.gs','Server.gs']) vm.runInContext(readFileSync(new URL('../src/'+file,import.meta.url),'utf8'),ctx);
const hash='$2b$12$'+'a'.repeat(53);
function session(user,role,char) {
  const token=char.repeat(43);
  props.set('USER.'+user,JSON.stringify({enabled:true,role,hash}));
  cache.set('session:'+digest(token),JSON.stringify({userId:user,role,expires:Date.now()+300000,version:digest('test-secret'+hash)}));
  return token;
}
const admin=session('admin','admin','a');
const worker=session('worker','custom-worker','b');
const outsider=session('outside','custom-outside','c');
props.set('ROLE.custom-worker',JSON.stringify({registers:{[iycf]:{read:'own',write:true}}}));
props.set('ROLE.custom-outside',JSON.stringify({registers:{OPD:{read:'all',write:true}}}));
assert.equal(ctx.clinicalRoutingStatus().centralClinical,false);
const legacyId=ctx.selectedIycfWorkbookId_({spreadsheetId:'general'});
const newId='test_workbook_new_0123456789';
props.set('IYCF_SPREADSHEET_ID',newId);
assert.equal(ctx.selectedIycfWorkbookId_({spreadsheetId:'general'}),legacyId);
assert.equal(ctx.selectedIycfWorkbookId_({spreadsheetId:'general',stagedIycf:true}),newId);
assert.throws(()=>ctx.operator_(admin,iycf,'read'),/Access denied/);
assert.equal(ctx.operator_(admin,null,'search').editScope,'general');
props.set('CLINICAL_CENTRALIZED','true');
assert.equal(ctx.clinicalRoutingStatus().centralClinical,true);
assert.equal(ctx.selectedIycfWorkbookId_({spreadsheetId:'general'}),newId);
assert.equal(ctx.selectedIycfWorkbookId_({spreadsheetId:'general',iycfBridge:true}),legacyId);
props.delete('IYCF_SPREADSHEET_ID');
assert.throws(()=>ctx.selectedIycfWorkbookId_({spreadsheetId:'general'}),/Configure IYCF_SPREADSHEET_ID/);
props.set('IYCF_SPREADSHEET_ID',newId);
assert.equal(ctx.operator_(admin,iycf,'read').readScope,'all');
assert.equal(ctx.operator_(worker,iycf,'write').readScope,'own');
assert.equal(ctx.operator_(worker,null,'search').editScope,'');
assert.throws(()=>ctx.operator_(outsider,iycf,'read'),/Access denied/);
assert.throws(()=>ctx.operator_(outsider,iycf,'clinical-write'),/Access denied/);
assert.throws(()=>ctx.iycfAccessTicket(admin),/not configured/);
props.set('IYCF_BRIDGE_ROLE','receiver');
assert.equal(ctx.clinicalRoutingStatus().centralClinical,false);
assert.throws(()=>ctx.operator_(admin,iycf,'write'),/Sign in again/);
assert.equal(ctx.rolePermissions_('program-team')['SRH GBV Confidential'],undefined);
assert.ok(ctx.rolePermissions_('admin')['SRH GBV Confidential'].read==='all');
console.log('PASS central/legacy cutover, valid staff sessions, role-scoped IYCF access and receiver isolation.');

// Test the actual browser dispatch and refresh functions without any network.
const client=readFileSync(new URL('../src/client.js',import.meta.url),'utf8');
const extract=(from,to)=>client.slice(client.indexOf(from),client.indexOf(to));
const calls=[];
const current={token:'current',permissions:{[iycf]:{write:true,read:'own'}}};
const register={tab:iycf};
const frontend=vm.createContext({
  centralClinical:true, iycfUrl:'legacy-url', iycfTabs:new Set([iycf]), operator:current,
  getIycfSession:async()=>{calls.push('bridge');return {token:'legacy'}},
  callBackend:async(action,...args)=>{calls.push(['main',action,...args]);return {ok:true}},
  callDeployment:async()=>{calls.push('receiver');return {ok:true}},
  registers:new Map([[iycf,register]]), saving:false, applyingHistory:false, restoringDraft:false, historyReplay:Promise.resolve(),historyReplayVersion:0,navigationSessionId:'session',activeEdit:null,
  trainingDialog:{close(){}}, active:null,
  renderRegister:async r=>calls.push(['render',r.tab]),
  goToRegisters:()=>calls.push('landing'), handleExpired:()=>false, updateNavigation:()=>{}
});
vm.runInContext(extract('async function callRegisterBackend','const form = byId'),frontend);
vm.runInContext(extract('async function restorePage','window.addEventListener(\'popstate\''),frontend);
for(const action of ['saveRecord','listRecords','lookupPatient','requestRecordEdit','reviewRecordEdit','editRecordHistory','clinicalConnector']) {
  await frontend.callRegisterBackend(iycf,action,current,iycf);
  assert.deepEqual(calls.at(-1),['main',action,'current',iycf]);
}
await frontend.restorePage({page:'workspace',tab:iycf,sessionId:'session'});
assert.deepEqual(calls.at(-1),['render',iycf]);
assert.ok(!calls.includes('bridge')&&!calls.includes('receiver')&&!calls.includes('landing'));
frontend.centralClinical=false;
await frontend.callRegisterBackend(iycf,'listRecords',current,iycf);
assert.deepEqual(calls.slice(-2),['bridge','receiver']);
console.log('PASS central IYCF frontend dispatch, workspace refresh and backward-compatible legacy dispatch.');
