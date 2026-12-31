import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {fixture,schema,sample} from './clinical-fixture.mjs';
const {api,sheetOwners,props}=fixture(),r=schema.registers.find(r=>r.department==='epi');
const base={...sample(r,99),dob:'2024-04-28',c2:'2025-05-01',c4:'12',c4unit:'months',epiRegistrationDate:'2025-04-28'};
const check=(d)=>api.entryCheck(r,d,'2026-12-31',true);
const run=(d,extra={})=>api.clinicalBatch('admin',r.tab,[{id:randomUUID(),data:d,...extra}],'submit').rows[0];
let v=check(base);assert.deepEqual(Object.keys(v.errors),[]);assert.equal(v.values.epiChildAge,'12 months 3 days');assert.equal(v.values.reportingMonth,'2025-05');assert.equal(v.values.epiReceived,1);assert.equal(v.values.epiNotReceived,14);assert.equal(v.values.epiUnknown,0);
assert.ok(check({...base,epiRegistrationDate:'2025-05-02'}).errors.epiRegistrationDate);
assert.ok(check({...base,epiTd1:'1'}).errors.epiTd1);
assert.ok(check({...base,epiBeneficiary:'Adolescents PLW 15–49 Years'}).errors.epiBeneficiary);
let adult=check({...sample(r,100),epiBeneficiary:'Adolescents PLW 15–49 Years',c4:'20',c4unit:'years',c5:'Female',epiBcg:'',epiTd1:'1'});assert.equal(adult.values.epiAdultAge,20);assert.equal(adult.values.epiReceived,1);
assert.ok(check({...base,epiBcg:'',epiReason:''}).errors.epiReason);
const individual='Record each documented status (blank = unknown)',cumulative='Verified cumulative vaccination history';
v=check({...base,epiMode:individual,epiScope:cumulative});assert.equal(v.values.epiUnknown,14);assert.equal(v.values.epiChildChecklist,'');
const all=Object.fromEntries(api.epiChildDoseIds?.map(id=>[id,'1'])||['epiBcg','epiPenta1','epiPenta2','epiPenta3','epiPcv1','epiPcv2','epiPcv3','epiOpv0','epiOpv1','epiOpv2','epiOpv3','epiIpv1','epiIpv2','epiMr1'].map(id=>[id,'1']));
v=check({...base,...all,epiMode:individual,epiScope:cumulative});assert.equal(v.values.epiChildChecklist,'Yes');assert.equal(check({...base,...all,epiMode:individual,epiScope:cumulative,epiPenta1:'0'}).values.epiChildChecklist,'No');
assert.ok(check({...base,epiPenta1:'1',dob:'2025-04-28',c4:'0',epiRegistrationDate:'2025-04-28'}).warnings.length);
const save=run(base);assert.equal(save.state,'saved',JSON.stringify(save));assert.equal(sheetOwners.get(r.tab),'epi_test_workbook_0123456789');
let next=run({...base,c2:'2025-06-01',c4:'13',c8:'FC',epiBcg:'',epiPenta1:'1',c7:''});assert.equal(next.state,'saved',JSON.stringify(next));assert.equal(next.patientId,save.patientId);
assert.equal(run({...base,c3:'Different person',c7:'DEMO-DIFFERENT',c2:'2025-06-01',c4:'13'}).state,'conflict');
assert.equal(run({...base,c2:'2025-06-01',c4:'13',epiRegistrationDate:'2025-04-30'}).state,'conflict');
assert.equal(run({...base,c2:'2025-07-01',c4:'14',c8:'FC'}).state,'review');
assert.equal(run({...base,epiRegistration:'EPI-UNKNOWN',c2:'2025-06-01',c4:'13',c8:'FC'}).state,'error');
const lookup=api.lookupPatient('admin',r.tab,'epiRegistration',base.epiRegistration);assert.equal(lookup.matches[0].data.epiRegistration,base.epiRegistration);assert.equal(lookup.matches[0].id,save.patientId);
props.set('EPI_SPREADSHEET_ID','general');assert.throws(()=>api.clinicalBatch('admin',r.tab,[{id:randomUUID(),data:base}],'submit'),/EPI_SPREADSHEET_ID/);
console.log('PASS EPI beneficiary branches, age/month, code normalization, unknowns, cumulative checklist, warning-only schedule, registration linkage, duplicate dose warning and dedicated fail-closed routing.');
// Exhaustive binary combinations: no statistical assumptions or hidden doses.
const ids=['epiBcg','epiPenta1','epiPenta2','epiPenta3','epiPcv1','epiPcv2','epiPcv3','epiOpv0','epiOpv1','epiOpv2','epiOpv3','epiIpv1','epiIpv2','epiMr1','epiMr2'];
for(let mask=0;mask<2**ids.length;mask++){
 const values={epiBeneficiary:'Child Immunization',epiScope:cumulative,c4:'12 months'};
 let received=0;ids.forEach((id,i)=>{const bit=(mask>>i)&1;received+=bit;values[id]=String(bit);});
 assert.equal(api.epiCalculate({calculation:'epiReceived'},values,false,'2025-05-01'),received);
 assert.equal(api.epiCalculate({calculation:'epiNotReceived'},values,false,'2025-05-01'),15-received);
 assert.equal(api.epiCalculate({calculation:'epiChildChecklist'},values,false,'2025-05-01'),(mask&16383)===16383?'Yes':'No');
}
for(let mask=0;mask<32;mask++){
 const values={epiBeneficiary:'Adolescents PLW 15–49 Years',c4:'25 years'};let received=0;
 for(let i=0;i<5;i++){const bit=(mask>>i)&1;received+=bit;values['epiTd'+(i+1)]=String(bit);}
 assert.equal(api.epiCalculate({calculation:'epiReceived'},values,false,'2025-05-01'),received);
 assert.equal(api.epiCalculate({calculation:'epiNotReceived'},values,false,'2025-05-01'),5-received);
}
console.log('PASS exhaustive 32,768 child + 32 Td combinations; counts and source checklist.');
