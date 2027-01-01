import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {fixture,schema} from './clinical-fixture.mjs';
const {api,ops,props}=fixture(),read=name=>fs.readFileSync('src/'+name,'utf8');
vm.runInContext('const masterColumnMap_='+read('master-columns.json')+';',api);
for(const name of ['master-trackers-model.js','register-dashboard-model.js','master-dashboard-model.js','MasterTrackers.gs','MasterDashboard.gs','DashboardPolicy.gs'])vm.runInContext(read(name),api);
let owner='review@example.test';
api.Session={getActiveUser:()=>({getEmail:()=>owner}),getEffectiveUser:()=>({getEmail:()=>'owner@example.test'})};
props.set('MASTER_APPROVED_PRINCIPALS','["owner@example.test"]');
for(const f of [api.dashboardHistoryAudit,api.dashboardPreflight])assert.throws(()=>f(),/Restricted master/);
owner='owner@example.test';
api.masterConfigured_=api.centralClinicalEnabled_=()=>true;
const book=api.SpreadsheetApp.openById('synthetic'),mirrors={};
api.clinicalBooks_=()=>({});
api.requiredRegisterBook_=(_,r)=>{assert(!r.sensitive);return book;};
const regs=schema.registers.filter(x=>!x.sensitive);
for(const r of regs)book.insertSheet(r.tab).rows.push(api.headers_(r));
const r=regs.find(x=>x.tab==='OPD'),sheet=book.getSheetByName(r.tab),fields=api.sheetFields_(r);
const id='00000000-0000-4000-8000-000000000001';
const row=[id,'2026-01-02','private-name','','1',...fields.map(f=>f.id===r.serviceDateField?'2026-01-01':f.id==='serviceFacility'?'Camp 21':'')];
sheet.rows.push(row);
for(const target of ['T1','T2','T3','T4','ALL']){
 const layout=api.masterLayout_(target),sh=book.insertSheet('mirror'+target);
 sh.rows.push(layout.headers);
 if(['ALL','T1'].includes(target))sh.rows.push(api.masterAlign_(layout,api.masterOrdinary_(r,row)));
 mirrors[target]={sheet:sh,layout};
}
api.masterPartList_=target=>[{target,part:1,year:'2026'}];
api.dvReadPartition_=target=>mirrors[target];
// Isolated in-memory substitute for the private temporary Drive ledger.
const liveLedgerAdapter=api.dvAuditLedger_,liveCleanupAdapter=api.dvAuditCleanup_;
let ledger,ledgerWrites=0,interruptAfterWrite=false;
api.dvAuditVersion_=sheet=>[sheet.name,sheet.getLastRow(),sheet.getLastColumn()];
api.dvAuditCleanup_=()=>{ledger=null;};
api.dvAuditLedger_=(state,create)=>{
 if(create)ledger={rows:[],capacity:2};
 assert(ledger);
 return {
  getMaxRows:()=>ledger.capacity,
  insertRowsAfter:(_,n)=>{ledger.capacity+=n;},
  getRange:(start,col,n,width)=>({
   setValues:rows=>{ledgerWrites++;for(let i=0;i<rows.length;i++)ledger.rows[start+i-1]=rows[i];if(interruptAfterWrite){interruptAfterWrite=false;throw Error('Simulated interruption');}},
   getValues:()=>ledger.rows.slice(start-1,start+n-1),
   sort:()=>{ledger.rows.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]);}
  })
 };
};
function finishAudit(){let result;for(let run=0;run<2000;run++){result=api.dashboardHistoryAudit();if(result.complete)return result;assert.equal(result.ordinaryMatch,false);}throw Error('Audit did not finish');}
const audit=finishAudit,logs=[];
api.console={log:t=>logs.push(t)};
assert.equal(audit().ordinaryMatch,true);
const original=mirrors.ALL.sheet.rows[1],bad=original.slice();
bad[mirrors.ALL.layout.positions.get('@by')]='different';
bad[mirrors.ALL.layout.positions.get('@year')]='2027';
mirrors.ALL.sheet.rows[1]=bad;
mirrors.ALL.sheet.rows.push(original, ['extra'],['','missing-key']);
mirrors.T1.sheet.rows.pop();
sheet.rows.push(row);
const checks=audit().checks,last=checks.at(-1);
assert.equal(checks[0].missing,1);
for(const key of ['duplicateSource','duplicateMirror','wrongYear','extra','changed','invalidKeys'])assert.equal(last[key],1,key);
assert.equal(last.match,false);
assert(!JSON.stringify(logs).includes(id)&&!JSON.stringify(logs).includes('private-name'));
assert.equal(ops.writes,0);
props.set('DV_AUDIT_YEAR','BAD');assert.throws(audit,/year/);
console.log('PASS owner gate, read-only reconciliation, stale field, wrong year, missing, extra, duplicate and blank keys, aggregate-only log.');
props.delete('DV_AUDIT_YEAR');
api.console.info=api.console.log;
const parts=new Map();
api.masterFolder_=()=>({});
api.masterPartList_=target=>Array.from(parts.values()).filter(x=>x.target===target);
api.masterPart_=(target,year,part)=>{
 const key=target+year;
 if(!parts.has(key)){
  const layout=api.masterLayout_(target),copy=book.insertSheet(key);
  copy.rows.push(layout.headers);
  parts.set(key,{target,year,part,sheet:copy,layout});
 }
 return parts.get(key);
};
api.masterPartMaxRow_=()=>1000;
api.masterPartWrite_=(p,start,rows)=>p.sheet.getRange(start,1,rows.length,p.layout.keys.length).setValues(rows);
api.SpreadsheetApp.flush=()=>{};
api.dvReadPartition_=(_,p)=>p;
function pilot(i,date,facility='Camp 21'){
 const a=row.slice();a[0]=i?id.slice(0,-1)+i:'';
 a[5+fields.findIndex(f=>f.id===r.serviceDateField)]=date;
 a[5+fields.findIndex(f=>f.id==='serviceFacility')]=facility;
 return a;
}
sheet.rows.splice(1,2,pilot(1,'2026-12-31'),pilot(2,'2027-01-01'),pilot(3,'2027-02-30'),pilot(4,'',''),pilot(0,'2027-01-03'),[]);
const before=JSON.stringify(sheet.rows);
for(let retry=0;retry<2;retry++){
 const sweep=api.reconcileMasterTrackers();
 assert(sweep.done&&sweep.provisional);
 assert.equal(sweep.gaps.receiptless,1);
 assert.equal(sweep.gaps.unallocatedYear,2);
 assert.equal(sweep.gaps.unallocatedFacility,1);
 for(const check of api.verifyMasterTrackerCoverage().filter(c=>['T1','ALL'].includes(c.tracker))){
  assert(check.keysMatch&&check.provisional&&!check.correct);
  assert.equal(check.masterCount,4);
  for(const [year,n] of [['2026',1],['2027',1],['Unallocated',2]])assert.equal(parts.get(check.tracker+year).sheet.rows.length,n+1);
 }
 assert.equal(audit().ordinaryMatch,false);
 assert.equal(JSON.stringify(sheet.rows),before);
}
console.log('PASS synthetic Dec/Jan boundary, missing/invalid dates, receiptless and blank rows, facility gap, unchanged source and idempotent retry.');
assert.equal(api.masterDashboardStorage_('ALL').state,'pending');

// Larger audit: generated rows avoid allocating a 100k x 780-column grid.
// Actual audit scans, sorts, compares and checkpoints; only source IO and
// projection are mocked. Verify both target and Grand, with full-key matching.
const realPlan=api.dvAuditPlan_,realAlign=api.masterAlign_,realOrdinary=api.masterOrdinary_;
const compact={keys:['@key','@year','@value'],positions:new Map([['@year',1]])};
let total=50001,sourceRevision=0,mutated=false,injectDuplicate=false;
const source={getLastRow:()=>total+1,getRange:(start,col,n,width)=>({getValues:()=>Array.from({length:n},(_,i)=>[receipt(start+i-2),'2026',String(start+i-2)])})};
function receipt(i){return '00000000-0000-4000-8000-'+String(i).padStart(12,'0');}
const mirror={getLastRow:()=>total+1,getRange:(start,col,n,width)=>({getValues:()=>Array.from({length:n},(_,i)=>{const x=start+i-2;return ['CR-001|'+receipt(injectDuplicate&&x===total-1?0:x),'2026',mutated&&x===5?'changed':String(x)];})})};
api.dvAuditPlan_=(target,year)=>({layout:compact,signature:String(sourceRevision),unavailable:[],inputs:['T1','ALL'].includes(target)?[{source:true,r,width:3,sheet:source},{source:false,desc:{year:'2026'},width:3,sheet:mirror}]:[]});
api.dvSourceProbe_=()=>()=> '2026';
api.masterOrdinary_=(r,row)=>new Map([['@key','CR-001|'+row[0]],['@year','2026'],['@value',row[2]]]);
api.masterAlign_=(layout,map)=>layout.keys.map(k=>map.get(k));
api.dvJournal_=()=>new Set();
for(const key of ['T1','T2','T3','T4','ALL'])props.delete('MASTER_TRACKER_DIRTY_'+key);
props.set('DV_AUDIT_YEAR','2026');
interruptAfterWrite=true;assert.throws(()=>api.dashboardHistoryAudit(),/Simulated interruption/);
assert.equal(JSON.parse(props.get('DV_HISTORY_JOB')).count,0);
let result=api.dashboardHistoryAudit();assert(!result.complete&&!result.ordinaryMatch);
result=finishAudit();assert(result.ordinaryMatch);assert.equal(result.checks.at(-1).sourceRows,50001);
console.log('PASS 50,001 records, interruption after write, restart from persisted checkpoint.');
total=100000;
result=finishAudit();assert(result.ordinaryMatch);assert.equal(result.checks.at(-1).mirrorRows,total);
console.log('PASS 100,000 records with resumable sort/compare.');
total=3001;mutated=true;injectDuplicate=true;
result=finishAudit();assert(!result.ordinaryMatch);
for(const c of [result.checks[0],result.checks.at(-1)]){assert.equal(c.changed,1);assert.equal(c.duplicateMirror,1);assert.equal(c.missing,1);}
total=50001;result=api.dashboardHistoryAudit();assert(!result.complete);
sourceRevision++;assert.throws(()=>api.dashboardHistoryAudit(),/inputs changed/);
assert(api.dashboardHistoryAuditReset().reset);assert.equal(ledger,null);
console.log('PASS duplicate/missing/changed key and mutation detection, owner reset.');
// Dirty ordinary records must not monopolize hourly maintenance, including
// when the selected lane raises an exception.
api.masterYearFolder_=()=>({});
props.set('MASTER_TRACKER_DIRTY_T1','gap');props.set('MASTER_TRACKER_DIRTY_T5','pending');
const turns=[];api.reconcileMasterTrackers_=()=>{turns.push('ordinary');throw Error('ordinary failed');};
api.reconcileConfidentialMasters_=()=>{turns.push('confidential');return {done:false};};
for(let i=0;i<4;i++){try{api.runMasterTrackerMaintenance_();}catch(e){assert.match(e.message,/ordinary failed/);}}
assert.equal(turns.join(','),'confidential,ordinary,confidential,ordinary');
console.log('PASS fair scheduling across four wakes with persistent ordinary gaps/failures.');

// Exercise the actual temporary ledger adapter in isolated Drive mocks.
// An unapproved file must fail before a sheet is accessed or cleaned up.
const scratch={job:'synthetic-job'},file={name:'Dataverse temporary audit synthetic-job',moved:false,trashed:false,getId:()=> 'fake-ledger',moveTo:()=>{file.moved=true;},setTrashed:v=>{file.trashed=v;}};
const fakeSheet={getMaxColumns:()=>5},root={folder:{},id:'test-root',approved:new Set(['owner@example.test'])};
let created=false,allowed=true,opened=0;
api.masterFolder_=()=>root;
api.masterFindFile_=(_,name)=>created&&!file.trashed&&name===file.name?file:null;
api.masterValidateFile_=(f,ctx)=>{assert(f===file&&ctx===root&&file.moved);if(!allowed)throw Error('Unapproved sharing');};
api.SpreadsheetApp.create=(name,rows,cols)=>{assert.equal(name,file.name);assert.equal(cols,5);created=true;return {getId:()=>file.getId()};};
api.SpreadsheetApp.openById=()=>{opened++;return {getSheets:()=>[fakeSheet]};};
api.DriveApp={getFileById:()=>file};
assert.equal(liveLedgerAdapter(scratch,true),fakeSheet);
allowed=false;assert.throws(()=>liveLedgerAdapter(scratch),/Unapproved sharing/);assert.equal(opened,1);
assert.throws(()=>liveCleanupAdapter(scratch),/Unapproved sharing/);assert(!file.trashed);
allowed=true;liveCleanupAdapter(scratch);assert(file.trashed);
owner='review@example.test';assert.throws(()=>api.dashboardHistoryAuditReset(),/Restricted master/);
console.log('PASS private scratch creation, permission recheck before read/cleanup, owner-only reset.');
