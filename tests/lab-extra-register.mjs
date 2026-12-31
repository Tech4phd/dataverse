import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import {addLabExtraRegisters} from '../src/lab-extra-schema.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const schema=JSON.parse(read('src/schema.json'));addLabExtraRegisters(schema);
const ctx=createContext({schema,Date,console});
for(const name of ['abbreviations.js','who-cvd-south-asia.js','ipd-validation.js','srh-validation.js','epi-validation.js','lab-validation.js','lab-extra-validation.js','scanu-validation.js','rehab-validation.js','validation.js','clinical-entry.js']){
 let text=read('src/'+name);
 // Standalone test also works before the root's integration hook lands.
 if(name==='validation.js'&&!text.includes('labExtraRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today)'))
  text=text.replace('labRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today);','labRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today); labExtraRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today);');
 runInContext(text,ctx,{filename:name});
}
const tabs=schema.registers.filter(r=>r.labExtraKind);
assert.equal(tabs.length,6);
assert.equal(schema.options.labExtraTestNames.length,42);
for(const r of tabs){
 assert.ok(r.department==='lab'&&r.ageField==='c4');
 const fields=r.groups.flatMap(g=>g.fields);
 assert.equal(new Set(fields.map(f=>f.id)).size,fields.length);
 assert.ok(fields.find(f=>f.id==='c4').ageUnits.includes('days'));
 assert.ok(!fields.some(f=>f.id==='labBagNo'||f.id==='labMonthlySerial'));
 for(const field of fields.filter(f=>f.type==='select'))assert.ok(schema.options[field.options]?.length,field.id);
 assert.ok(r.duplicateKeyFields.every(id=>fields.some(f=>f.id===id)));
}
const today='2026-12-31';
function synthetic(r,patch={}){
 const v={c2:'2026-12-15',c3:'Synthetic Person',c4:'25',c4unit:'years',c5:'Female',dob:'2001-01-01',c9:'RC'};
 for(const f of r.groups.flatMap(g=>g.fields))if(f.required&&!f.when&&v[f.id]===undefined){
  if(f.type==='select')v[f.id]=schema.options[f.options][0].value;
  else if(f.type==='date')v[f.id]='2026-12-15';
  else if(f.type==='text')v[f.id]='SYNTH-ID-001';
 }
 return {...v,...patch};
}
const lab=tabs.find(r=>r.labExtraKind==='general'),check=(r,patch={})=>ctx.entryCheck(r,synthetic(r,patch),today,true);
let out=check(lab,{labReportDelivery:'Done',labExtraResult:'Reported result as documented'});
assert.deepEqual(Object.keys(out.errors),[]);
assert.equal(out.values.labUnderFive,'No');
assert.equal(out.values.reportingMonth,'2026-12');
assert.ok(check(lab,{labReportDelivery:'Done',labExtraResult:''}).errors.labExtraResult);
assert.ok(check(lab,{labReportDelivery:'Done',labExtraResult:'Pending'}).errors.labExtraResult);
assert.deepEqual(Object.keys(check(lab,{labReportDelivery:'Not Done',labExtraResult:''}).errors),[]);
assert.ok(check(lab,{labRegistrationId:'1.23E+17',labReportDelivery:'Not Done'}).errors.labRegistrationId);
assert.ok(check(lab,{labTestName:'Other',labReportDelivery:'Not Given'}).errors.labOtherTestName);
assert.ok(check(lab,{labTestName:'CBC',labOtherTestName:'Hidden other',labReportDelivery:'Not Done'}).errors.labOtherTestName);
const child=check(lab,{c4:'59',c4unit:'months',dob:'2022-01-01',c5:'Girl',labReportDelivery:'Not Done'});
assert.equal(child.values.labUnderFive,'Yes');
assert.equal(check(lab,{c4:'5',c4unit:'years',dob:'2021-12-15',c5:'Girl',labReportDelivery:'Not Done'}).values.labUnderFive,'No');
// Direct day-age consistency check independent of prior shared age parser.
const dayValues={c4:'30 days',dob:'2026-11-15',c2:'2026-12-15'};
ctx.labExtraRowValidation(lab,{},dayValues,{},[],true,'2026-12-15',today);
assert.equal(dayValues.labUnderFive,'Yes');
const post=tabs.find(r=>r.labExtraKind==='hep-post');
assert.ok(check(post,{labCollectionDate:'2026-12-20',labSentDate:'2026-12-19'}).errors.labSentDate);
assert.ok(check(post,{labCollectionDate:'2027-01-01'}).errors.labCollectionDate);
assert.ok(check(post,{labCollectionDate:'2000-01-01'}).errors.labCollectionDate);
assert.ok(check(post,{labSampleId:'0'}).errors.labSampleId);
const cholera=tabs.find(r=>r.labExtraKind==='cholera');
assert.ok(check(cholera,{labCholeraRdtResult:'Negative'}).errors.labCholeraRdtResult);
assert.deepEqual(Object.keys(check(cholera,{labCholeraCsResult:''}).errors),[]);
for(const r of tabs.filter(r=>!['general','hep-post','cholera'].includes(r.labExtraKind)))assert.deepEqual(Object.keys(check(r).errors),[],r.tab);
for(const opt of schema.options.labExtraTestNames){
 out=check(lab,{labReportDelivery:'Done',labTestName:opt.value,labOtherTestName:opt.value==='Other'?'Documented other test':'',labExtraResult:'Reported unchanged'});
 assert.deepEqual(Object.keys(out.errors),[],opt.value);assert.equal(out.values.labExtraResult,'Reported unchanged');
}
console.log('PASS lab source register definitions, non-overlap with blood-transfusion, 42 source test options including Other, conditional reporting, age boundary, exact documented values/IDs, specimen-date order and positive-only source routing.');
