// Synthetic source only. No workbook, credentials or live service calls.
import {fixture,schema} from './clinical-fixture.mjs';
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const {api}=fixture(),read=p=>fs.readFileSync(p,'utf8');
for(const file of ['master-trackers-model.js','register-dashboard-model.js','master-dashboard-model.js'])vm.runInContext(read('src/'+file),api);
const r=schema.registers.find(r=>r.tab==='OPD'),projection=api.mdProjection_(r);
const input={from:'2026-01-01',to:'2026-12-31',facilities:['Camp 21'],rule:{keys:['facilities'],text:'NOT 1'}};
const query=api.masterDashboardQuery_('ALL',input,[r.formNumber]);
function* source(n){
 for(let i=0;i<n;i++)yield {projection,row:{values:{[projection.date]:'2026-05-05',serviceFacility:i%2?'Camp 21':'Camp 4',patientId:'PHD-'+String(i).padStart(10,'0')},receipt:'00000000-0000-4000-8000-'+String(i).padStart(12,'0'),flags:''}};
}
for(const n of [10000,50000,100000]){
 const start=performance.now();
 const report=api.masterDashboardAggregate_(query,source(n),{permissions:{[r.formNumber]:'all'},warnings:[]});
 assert.equal(report.summary.records,n/2);
 console.log(JSON.stringify({syntheticRows:n,matched:report.summary.records,elapsedMs:Math.round(performance.now()-start),processPeakRSSKiB:process.resourceUsage().maxRSS}));
}
