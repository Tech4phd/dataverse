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
const audit=()=>api.dashboardHistoryAudit(),logs=[];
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
