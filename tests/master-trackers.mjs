import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {fixture,schema,sample} from './clinical-fixture.mjs';
const {api,props}=fixture(),read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
vm.runInContext(read('src/master-trackers-model.js')+'\nconst masterColumnMap_='+read('src/master-columns.json')+';\n'+read('src/MasterTrackers.gs'),api);
const counts={T1:0,T2:0,T3:0,T4:0,T5:1};
const all=api.masterLayout_('ALL'),groupLayouts=Object.fromEntries(Object.keys(counts).map(k=>[k,api.masterLayout_(k)]));
assert.equal(new Set(all.headers).size,all.headers.length);
let records=0;
for(const r of schema.registers){
 const group=api.masterTrackerFor(r.formNumber);counts[group]++;
 if(r.sensitive){assert.throws(()=>api.masterOrdinary_(r,['fake']));continue;}
 const fields=api.sheetFields_(r),source=['receipt-'+r.formNumber,'2026-12-31T01:02:03Z','user','',5,...fields.map((f,i)=>f.id==='c1'?'5':f.id==='serviceFacility'?'Camp 21':f.id===r.serviceDateField?'2026-12-31':f.id==='patientId'?'PHD-AB12345678':i%2===0?'':'synthetic-'+i)];
 const m=api.masterOrdinary_(r,source),g=groupLayouts[group],row=api.masterAlign_(g,m),grand=api.masterAlign_(all,m);
 assert.equal(row[g.positions.get('@form')],r.formNumber);assert.equal(row[g.positions.get('@service')],r.tab);
 assert.equal(row[g.positions.get('@facility')],'Camp 21');assert.equal(row[g.positions.get('@date')],'2026-12-31');
 assert.equal(new Set(m.keys()).size,fields.length+11);
 for(const [key,value] of m){assert.equal(row[g.positions.get(key)],value);assert.equal(grand[all.positions.get(key)],value);}
 for(const key of g.keys)if(!m.has(key))assert.equal(row[g.positions.get(key)],'Not applicable');
 assert(grand.includes('Not applicable'));assert(grand.includes(''));
 records++;
}
assert.deepEqual(counts,{T1:15,T2:17,T3:7,T4:7,T5:2});assert.equal(records,46);
const agg=api.masterAggregateRow_('CR-040','MHPSS','2026-12','Delivered individual contacts',3);
assert.equal(agg.get('@count'),'');assert(!agg.has('@patient'));assert.equal(api.masterAlign_(all,agg)[all.positions.get('@patient')],'Not applicable');
assert.equal(api.masterAggregateRow_('CR-016','SRH GBV Confidential','2026-12','Saved rows',5).get('@count'),5);
// Master mirror failure keeps the source acknowledgement and marks pending.
props.set('MASTER_TRACKER_FOLDER_ID','mock_folder_012345678901');props.set('MASTER_ACTIVE_FOLDER_ID','mock_folder_012345678901');props.set('MASTER_YEAR_PARTITION_VERSION','2');props.set('MASTER_YEAR_FOLDER_LAYOUT','3');
const reg=schema.registers.find(r=>r.tab==='OPD'),fields=api.sheetFields_(reg);
const row=['test','2026-12-31','user','',1,...fields.map(f=>f.id==='c1'?1:'')];
const logs=[];api.masterUpsert_=(target,maps)=>logs.push([target,maps]);
assert.equal(api.masterMirror_(reg,[row],true),'synced');assert.deepEqual(logs.map(x=>x[0]),['T1','ALL']);
api.masterUpsert_=target=>{if(target==='ALL')throw Error('simulated capacity');};
api.console.warn=()=>{};
assert.equal(api.masterMirror_(reg,[row],true),'pending');assert(props.get('MASTER_TRACKER_DIRTY_T1'));assert(props.get('MASTER_TRACKER_DIRTY_ALL'));
console.log('PASS 48 assignments; all 46 ordinary source schemas mapped without overwrites; missing vs N/A; same keys in Grand; confidential suppression; partial sync failure.');
console.log('Columns',Object.fromEntries([...Object.entries(groupLayouts),['ALL',all]].map(([k,v])=>[k,v.headers.length])));
