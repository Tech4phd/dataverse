import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync,readdirSync} from 'node:fs';
import {addRehabRegisters} from '../src/rehab-schema.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const schema=JSON.parse(read('dataverse/app.js').split('\n')[0].slice('const schema = '.length,-1));
if(!schema.registers.some(r=>r.department==='rehab'))addRehabRegisters(schema);
const ctx=vm.createContext({schema,Date,console});
for(const path of ['abbreviations.js','who-cvd-south-asia.js',...readdirSync(new URL('../src/',import.meta.url)).filter(name=>name.endsWith('-validation.js'))]){
 vm.runInContext(read('src/'+path),ctx,{filename:path});
}
let validation=read('src/validation.js');
// Standalone module test before shared build integration; use actual shared
// validator and its existing calculation/validation hooks.
if(!validation.includes("field.calculation.startsWith('rehab')"))validation=validation.replace("    switch (field.calculation) {","    if(field.calculation.startsWith('rehab')){const output=rehabCalculate(field,values,dobValid,serviceDate);if(output!==undefined)values[field.id]=output;continue;}\n    switch (field.calculation) {");
if(!validation.includes('rehabRowValidation(register,input,'))validation=validation.replace('  labRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today);','  labRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today);\n  rehabRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today);');
vm.runInContext(validation,ctx,{filename:'validation.js'});
vm.runInContext(read('src/clinical-entry.js'),ctx);
const r=schema.registers.find(r=>r.department==='rehab');
const fields=r.groups.flatMap(g=>g.fields);
assert.equal(new Set(fields.map(f=>f.id)).size,fields.length);
assert.ok(fields.filter(f=>f.type==='select').every(f=>Array.isArray(schema.options[f.options])));
const base={serviceFacility:'Camp 21',c2:'2025-05-01',c3:'Synthetic Patient',dob:'1990-04-29',c4:'35',c4unit:'years',c5:'Female',c9:'RC',c7:'DEMO-1234',
 rehabProject:'CBM',rehabConsent:'Yes',rehabNationality:'Myanmarese',rehabRegistration:'REG-0001',rehabSessionStatus:'New',
 rehabFamilyMembers:'7',rehabChildren:'3',rehabPreFim:'60',rehabPostFim:'72'};
const check=patch=>ctx.entryCheck(r,{...base,...patch},'2026-12-31',true);
let out=check({});
assert.deepEqual(Object.keys(out.errors),[],JSON.stringify(out.errors));
assert.equal(out.values.reportingMonth,'2025-05');assert.equal(out.values.rehabReportingYear,2025);
assert.equal(out.values.rehabAdultMembers,4);assert.equal(out.values.rehabAgeBand,'20-50Y');assert.equal(out.values.rehabFimChange,12);
assert.equal(out.values.rehabRegistration,'REG-0001');
for(const [patch,key] of [
 [{serviceFacility:''},'serviceFacility'],[{rehabProject:'Others'},'rehabOtherProject'],[{rehabConsent:'No'},'rehabConsent'],[{rehabConsent:'Not documented'},'rehabConsent'],
 [{rehabChildren:'8'},'rehabChildren'],[{rehabMobile:'123'},'rehabMobile'],[{rehabRegistration:'1.23E+15'},'rehabRegistration'],
 [{rehabSessionStatus:'Discharge'},'rehabDischargeReason'],[{rehabSessionStatus:'Cargiver Training'},'rehabTrainingType'],
 [{rehabSessionStatus:'Refrral'},'rehabReferralReason'],[{rehabSessionStatus:'AD'},'rehabDeviceName'],
 [{rehabSessionStatus:'FU-AD'},'rehabFollowupDevice'],[{rehabSessionStatus:'H.Modification'},'rehabHomeModification'],
 [{rehabDeviceUse:'Not using'},'rehabDeviceNoUseReason'],[{rehabTrainingDate:'2025-05-02'},'rehabTrainingDate'],
 [{rehabPreFim:'127'},'rehabPreFim'],[{rehabPostFim:'17'},'rehabPostFim'],
 [{rehabAnxietyFrequency:'Never',rehabAnxietyIntensity:'A lot'},'rehabAnxietyIntensity'],
 [{rehabDepressionIntensity:'A lot'},'rehabDepressionFrequency'],
 [{rehabDeviceName:'Synthetic aid',rehabDeviceQty:'1',rehabDeviceDate:'2025-05-01',rehabFollowupDevice:'Synthetic aid',rehabFollowupDate:'2025-04-30',rehabDeviceUse:'AD are being used'},'rehabFollowupDate']
])assert.ok(check(patch).errors[key],key);
out=check({rehabSessionStatus:'AD',rehabDeviceName:'Synthetic aid',rehabDeviceQty:'2',rehabDeviceDate:'2025-05-01',
 rehabCaregiverName:'Synthetic Parent',rehabCaregiverRelation:'Parent',rehabTrainingType:'Synthetic training',rehabTrainingDate:'2025-05-01'});
assert.deepEqual(Object.keys(out.errors),[],JSON.stringify(out.errors));
assert.equal(out.values.rehabDeviceQty,2,'Optional events may co-occur; no record loss');
out=check({rehabPwd:'No',rehabSeeing:'S_Cannot_do_at_all',rehabHearing:'H_Yes_a_lot_of_difficulty'});
assert.equal(out.values.rehabPwd,'No','Recorded status must never be inferred from response');
out=check({rehabPreFim:'',rehabPostFim:'70'});
assert.equal(out.values.rehabFimChange,undefined);
assert.equal(out.values.rehabPostFim,70);
assert.ok(out.warnings.some(w=>w.includes('without a pre score')));
out=check({c4:'5',c4unit:'years',c5:'Girl',dob:'',rehabHearing:'H_Yes_some_difficulty'});
assert.ok(out.warnings.some(w=>w.includes('age-appropriate')));
assert.equal(out.values.rehabAgeBand,'5-9Y');
assert.ok(!ctx.entryColumns(r).some(f=>['rehabAgeBand','rehabReportingYear','rehabAdultMembers','rehabFimChange'].includes(f.id)));
console.log('PASS rehabilitation active source schema; deterministic reporting, household, age, FIM calculations; consent, conditional encounter/service relationships, chronological and identity constraints, and screening preservation.');
