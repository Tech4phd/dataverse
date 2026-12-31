import assert from 'node:assert/strict';
import {fixture,schema,sample} from './clinical-fixture.mjs';
import {randomUUID} from 'node:crypto';
const {api,sheets}=fixture(),facilities=['Camp 21','Camp 4','Camp 5','Camp 12'];
assert.deepEqual(schema.options.serviceFacilities.map(x=>x.value),facilities);
for(const r of schema.registers){
 const field=r.groups.flatMap(g=>g.fields).find(f=>f.id==='serviceFacility');
 assert(field?.required&&field.type==='select'&&field.options==='serviceFacilities',r.tab);
 const fields=Array.from(api.sheetFields_(r)),cols=Array.from(api.entryColumns(r));
 assert.equal(fields.at(-1).id,'serviceFacility',r.tab);assert.equal(cols.at(-1).id,'serviceFacility',r.tab);
 assert(api.compatibleEntryHeaders(cols.slice(0,-1).map(c=>c.header),cols));
 const raw=sample(r,101);delete raw.serviceFacility;
 assert(api.entryCheck(r,raw,'2026-12-31',true).errors.serviceFacility,r.tab);
 assert(!api.checkRecord(r,raw,'2026-12-31').errors.serviceFacility,'legacy edit not blocked for missing historic scope');
 for(const site of facilities){
  const res=api.entryCheck(r,{...raw,serviceFacility:site},'2026-12-31',true);
  assert(!res.errors.serviceFacility,r.tab);assert.equal(res.values.serviceFacility,site);
  for(const mirror of fields.filter(f=>f.calculation==='serviceFacilityMirror')) assert.equal(res.values[mirror.id],site);
 }
 assert(api.entryCheck(r,{...raw,serviceFacility:'Camp 99'},'2026-12-31',true).errors.serviceFacility);
}
const reg=schema.registers.find(r=>r.tab==='OPD');
const data=sample(reg,501);
const sub=(data,id=randomUUID())=>api.clinicalBatch('admin',reg.tab,[{id,data,confirm:true}],'submit').rows[0];
const rows=facilities.map(serviceFacility=>sub({...data,serviceFacility}));
for(const r of rows)assert.equal(r.state,'saved',JSON.stringify(r));
assert.equal(new Set(rows.map(r=>r.patientId)).size,1,'patient identity continues across facilities');
assert.equal(sheets.get('OPD').rows.length,5);
const legacy={...data};delete legacy.serviceFacility;assert.equal(sub(legacy).state,'error');
const a={name:'synthetic',date:'2026-01-01',sex:'Female',patient:'PHD-AB12345678',facility:'Camp 21'};
const b={...a,facility:'Camp 4'};const c={...a,facility:''};
assert.equal(api.sameVisit(a,b),false);assert.equal(api.sameVisit(a,c),true);
assert.equal(api.visitMatchIndex([a,b]).matches(a,true),false);
assert.equal(api.visitMatchIndex([a,c]).matches(a,true),true);
console.log('PASS 47 forms, four controlled facilities, missing/invalid rows rejected, legacy append-only headers, same verified person across all four facilities, facility-aware duplicate checks, legacy unknown conservative fallback.');
