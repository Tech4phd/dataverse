import {fixture,schema,sample} from './clinical-fixture.mjs';
import assert from 'node:assert/strict';
const {api}=fixture();
const chart=api.whoCvdRisk2019,p={age:60,sex:'Male',smoking:'Yes',sbp:160,bmi:25,diabetes:'Yes',cholesterol:6,established:'No'};
assert.equal(chart({...p,method:'nonlab'}),21);assert.equal(chart({...p,method:'lab'}),35);
assert.equal(chart({...p,method:'lab',age:74,sbp:180,cholesterol:7}),54);
assert.equal(chart({...p,method:'nonlab',age:40,sex:'Female',smoking:'No',sbp:119,bmi:19.9}),1);
assert.equal(chart({...p,method:'nonlab',age:40,sex:'Female',smoking:'No',sbp:120,bmi:20}),2);
assert.equal(chart({...p,method:'nonlab',age:70,sex:'Male',smoking:'No',sbp:180,bmi:35}),32);
for(const q of [{age:39},{age:75},{sex:'GDP'},{smoking:''},{established:'Yes'},{established:''},{sbp:NaN},{sbp:301},{bmi:NaN},{bmi:0}])assert.equal(chart({...p,...q,method:'nonlab'}),null);
for(const q of [{diabetes:''},{cholesterol:0},{cholesterol:NaN}])assert.equal(chart({...p,...q,method:'lab'}),null);
// Independently verify all source-cell indexing across every band, group, and column.
const vm=await import('node:vm');
const source=await import('node:fs');const sandbox={};vm.runInNewContext(source.readFileSync('src/who-cvd-south-asia.js','utf8')+'\nresult=WHO_SOUTH_ASIA_2019',sandbox);
let checked=0;
for(const [table,method,diabetes] of [['labNoDm','lab','No'],['labDm','lab','Yes'],['nonLab','nonlab','No']]){
  for(let a=0;a<7;a++)for(let b=0;b<5;b++)for(let g=0;g<4;g++)for(let c=0;c<5;c++){
    const q={method,diabetes,age:70-5*a,sbp:[180,160,140,120,110][b],sex:g>=2?'Female':'Male',smoking:g%2?'Yes':'No',established:'No',bmi:[19,20,25,30,35][c],cholesterol:[3.9,4,5,6,7][c]};
    assert.equal(chart(q),sandbox.result[table][a*5+b][g*5+c]);checked++;
  }
}
assert.equal(checked,2100);
const today='2026-12-30';
for(const r of schema.registers.filter(r=>api.whoRiskFields(r))){
  const ids=api.whoRiskFields(r),both=r.tab==='NCD',d={...sample(r,555),c4:'60',c4unit:'years',c5:'Male',[ids.bp]:'160/90',cvdMethod:both?'WHO South Asia 2019 both':'WHO South Asia 2019 non-lab',cvdEstablished:'No',cvdSmoking:'Yes'};
  if(r.srhKind==='observation')d.srhCvdEligible='Yes';
  if(both)Object.assign(d,{c43:'81',c44:'180',cvdDiabetes:'Yes',cvdCholesterol:'6'});else Object.assign(d,{cvdWeightKg:'81',cvdHeightCm:'180'});
  const result=api.entryCheck(r,d,today,true);
  assert.deepEqual(Object.keys(result.errors),[],r.tab+JSON.stringify(result.errors));
  assert.equal(result.values[ids.nonlab||ids.single],21);
  if(both)assert.equal(result.values[ids.lab],35);
  const bad=api.entryCheck(r,{...d,[ids.nonlab||ids.single]:'99'},today,true);
  assert.match(bad.errors[ids.nonlab||ids.single],/differs/);
  const ineligible=api.entryCheck(r,{...d,cvdEstablished:'Yes'},today,true);
  assert.equal(ineligible.values[ids.nonlab||ids.single],'');assert.ok(ineligible.errors.cvdEstablished);
  // A pre-CVD workbook predates later donor and facility append-only extensions too.
  const legacy={...r,groups:r.groups.map(g=>({...g,fields:g.fields.filter(f=>!f.cvdExtension&&!f.donorExtension&&!f.facilityExtension)}))};
  const oldHeaders=api.headers_(legacy),newHeaders=api.headers_(r);
  assert.equal(JSON.stringify(newHeaders.slice(0,oldHeaders.length)),JSON.stringify(oldHeaders));
  const oldColumns=api.entryColumns(legacy).map(f=>f.header);
  assert.ok(api.compatibleEntryHeaders(oldColumns,api.entryColumns(r)));
  assert.ok(!api.compatibleEntryHeaders(oldColumns.slice(0,-1),api.entryColumns(r)));
}
console.log('PASS 2,100 WHO chart cells, boundaries, five register calculations, old header compatibility, mismatch and eligibility rules');
