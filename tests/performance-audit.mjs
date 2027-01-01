import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {performance} from 'node:perf_hooks';
const counts=vm.runInNewContext(readFileSync('training-tracker/dashboard-counts.js','utf8')+'\ntrainingDashboardCounts');
const events=Array.from({length:1000},(_,i)=>({id:'batch'+i,project:'Programme '+i%7,start:'2025-'+String(i%12+1).padStart(2,'0')+'-01'}));
const rows=Array.from({length:50000},(_,i)=>({trainingId:events[i%events.length].id,start:events[i%events.length].start,attendance:i%4?'Present':'Absent',type:i%3?'Staff':'Volunteer'}));
const present=rows.filter(r=>r.attendance==='Present');
const t0=performance.now(),oldProgramme=new Map();for(const event of events)oldProgramme.set(event.project,(oldProgramme.get(event.project)||0)+present.filter(r=>r.trainingId===event.id).length);
const oldMs=performance.now()-t0,t1=performance.now(),next=counts(events,rows,present),newMs=performance.now()-t1;
assert.equal(JSON.stringify([...next.programme]),JSON.stringify([...oldProgramme]));
for(const [key,total] of next.status)assert.equal(total,rows.filter(r=>r.attendance===key).length);
assert.equal([...next.presentMonth.values()].reduce((a,b)=>a+b,0),present.length);
assert.equal([...next.batchesMonth.values()].reduce((a,b)=>a+b,0),events.length);
console.log('Training dashboard:',events.length,'batches,',rows.length,'synthetic records;',Math.round(oldMs),'ms before →',Math.round(newMs),'ms indexed (programme aggregation before vs all counts after).');

const {fixture,schema}=await import('./clinical-fixture.mjs');
const {api,ops}=fixture();
const books=api.clinicalBooks_({spreadsheetId:'general'});
const full=ops.bookOpens;
for(const reg of schema.registers){
 const before=ops.bookOpens;
 api.listRecords('admin',reg.tab,null);
 assert.equal(ops.bookOpens-before,1,reg.tab+' should open only its routed workbook for a register page');
}
const workbooks=['general','iycf','emergency','ipd','srh','epi','lab','scanu','rehab','chw'];
assert.equal(new Set(workbooks.map(k=>books[k].getId())).size,workbooks.length);
assert.equal(full,workbooks.length,'Full checks open each configured workbook once');
console.log('Single-register page: '+full+' workbook opens → 1; full cross-register DQA remains '+full+'.');
