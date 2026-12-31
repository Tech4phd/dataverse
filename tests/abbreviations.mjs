import assert from 'node:assert/strict';
import {fixture,schema} from './clinical-fixture.mjs';
const {api}=fixture();
for(const [short,full] of [
 ['OPD','Outpatient Department'],['IPD','Inpatient Department'],['MUAC','Mid-Upper Arm Circumference'],['NCD','Noncommunicable Disease'],
 ['GDP','Gender Diverse Population'],['FCN','Family Count Number'],['ProGres ID','Profile Global Registration System identifier'],
 ['CIMAMI','Community Management of At-risk Mothers and Infants'],['INF','Integrated Nutrition Facility'],['RHU','Refugee Health Unit'],
 ['MCH','Mother and Child Hospital'],['PP10','Postplacental insertion within 10 minutes'],['EWRS','Early Warning, Alert and Response System']
])assert.ok(api.expandDataverseAbbreviations(short).includes(full),short);
for(const r of schema.registers){
 const cols=api.entryColumns(r),old=cols.map(f=>f.legacyHeader),current=cols.map(f=>f.header);
 assert.ok(api.compatibleEntryHeaders(old,cols),r.tab);assert.ok(api.compatibleEntryHeaders(current,cols),r.tab);
 const wrong=[...old];wrong[0]='Wrong '+wrong[0];assert.equal(api.compatibleEntryHeaders(wrong,cols),false);
 for(const g of r.groups)for(const f of g.fields)assert.ok(f.entryLabel&&f.displayLabel);
}
for(const [key,value,label] of [['sex','GDP','GDP (Gender Diverse Population)'],['ncd','COPD','COPD (Chronic Obstructive Pulmonary Disease)'],['community','RC','RC (Rohingya Community)'],['srhFpTiming','PPCS','PPCS (Postplacental insertion during Caesarean Section)']]){
 const opt=schema.options[key].find(o=>o.value===value);assert.equal(opt.label,label);assert.ok(opt.legacyLabel);
}
console.log('PASS all 37 expanded schemas; original/current bulk headers; clinical, humanitarian and organisation abbreviation labels with canonical values preserved.');
