import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {addScanuRegisters} from '../src/scanu-schema.mjs';
// Unit tests use only the source schema and synthetic neonatal entries.
// No workbook/network access is needed. The integrated build adds its own
// tests of raw form and bulk normalization and server relationship indexes.
const schema=JSON.parse(readFileSync(new URL('../src/schema.json',import.meta.url),'utf8'));
addScanuRegisters(schema);
const [admission,referral]=schema.registers.filter(r=>r.department==='scanu');
assert.equal(admission.tab,'SCANU Admission');
assert.equal(referral.tab,'SCANU Referral Out');
const fieldsFor=r=>r.groups.flatMap(g=>g.fields);
const af=fieldsFor(admission),rf=fieldsFor(referral);
for(const f of [...af,...rf])assert.equal(typeof f.id,'string');
assert.equal(new Set(af.map(f=>f.id)).size,af.length);
assert.equal(new Set(rf.map(f=>f.id)).size,rf.length);
assert.equal(af.find(f=>f.id==='c4').ageUnit,'days');
assert.deepEqual(rf.find(f=>f.id==='c4').ageUnits,['years','months','days']);
assert.deepEqual(schema.options.scanuSex.map(o=>o.value),['Boy','Girl','Other']);
const ctx=vm.createContext({fieldsFor,Date,validDate:s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z')),
 patientIdValid:s=>/^PHD-[A-Z0-9]{10}$/.test(s),differentIdentity:(a,b)=>!!(a.patient&&b.patient&&a.patient!==b.patient)});
vm.runInContext(readFileSync(new URL('../src/scanu-validation.js',import.meta.url),'utf8'),ctx);
const valid={c2:'2025-06-02',dob:'2025-06-01',c4:'1 days',c5:'Boy',scanuAdmissionTime:'09:30',scanuBirthTime:'09:30',
 scanuAdmissionNo:'00013',scanuWeight:2.4,scanuApgar1:3,scanuApgar5:5,scanuApgar10:7,
 scanuPreterm:'Yes',scanuGestationWeeks:33,scanuGestationDays:4,scanuReferIn:'No',
 scanuAdmissionReason:'LBW (Low Birth Weight); Jaundice',scanuResuscitation:'No',scanuComplications:'None',
 scanuAnomalies:'None / N/A',scanuTreatment:'Thermal Care; Oxygen Therapy',
 scanuReferralMade:'No',scanuDischarged:'Yes',scanuResult:'Discharge with Advice',
 scanuDischargeDiagnosis:'Neonatal Jaundice (P59.9)',scanuExitDate:'2025-06-04',scanuExitTime:'12:30',scanuDischargeWeight:2.5,
 scanuFollow1:'Yes',scanuFollow1Outcome:'Healthy'};
function check(patch={},register=admission,dob=true){
 const values={...valid,...patch},errors={},warnings=[];
 ctx.scanuRowValidation(register,values,values,errors,warnings,dob,values.c2,'2026-12-31');
 return {values,errors,warnings};
}
assert.equal(Object.keys(check().errors).length,0);
assert.equal(ctx.scanuCalculate({calculation:'scanuAdmissionAgeDays'},valid,{},true,valid.c2),1);
assert.equal(ctx.scanuCalculate({calculation:'scanuDischargeAgeDays'},valid,{},true,valid.c2),3);
assert.equal(ctx.scanuCalculate({calculation:'scanuLengthStayDays'},valid,{},true,valid.c2),2);
assert.equal(ctx.scanuCalculate({calculation:'scanuLengthStayMinutes'},valid,{},true,valid.c2),3060);
assert.equal(ctx.scanuCalculate({calculation:'scanuDischargeAgeDays'},valid,{},false,valid.c2),'');
assert.equal(ctx.scanuCalculate({calculation:'scanuLengthStayDays'},{...valid,scanuExitDate:'2025-05-01'},{},true,valid.c2),'');
for(const [patch,field] of [
 [{scanuAdmissionNo:'1.234E+16'},'scanuAdmissionNo'],
 [{scanuWeight:0},'scanuWeight'],
 [{scanuGestationWeeks:38},'scanuPreterm'],
 [{scanuPreterm:'No'},'scanuPreterm'],
 [{scanuGestationWeeks:'',scanuGestationDays:1},'scanuGestationWeeks'],
 [{dob:'2025-06-02',scanuBirthTime:'10:30'},'scanuBirthTime'],
 [{scanuComplications:'None; Jaundice'},'scanuComplications'],
 [{scanuTreatment:'Thermal Care; thermal care'},'scanuTreatment'],
 [{scanuAdmissionReason:'Unsupported diagnosis'},'scanuAdmissionReason'],
 [{scanuAnomalies:'Others',scanuAnomalyOther:''},'scanuAnomalyOther'],
 [{scanuAnomalies:'None / N/A',scanuAnomalyOther:'Synthetic details'},'scanuAnomalyOther'],
 [{scanuReferralMade:'Yes',scanuReferralDate:'2025-06-01',scanuReferralTime:'10:30'},'scanuReferralDate'],
 [{scanuReferralMade:'Yes',scanuReferralDate:'2025-06-02',scanuReferralTime:'08:30'},'scanuReferralTime'],
 [{scanuReferralMade:'Yes',scanuReferralDate:'2025-06-05',scanuReferralTime:'10:30'},'scanuReferralDate'],
 [{scanuExitDate:'2025-06-01'},'scanuExitDate'],
 [{scanuExitDate:'2025-06-02',scanuExitTime:'08:30'},'scanuExitTime'],
 [{scanuResult:'Referred (as documented)'},'scanuReferralMade'],
 [{scanuResult:'Death'},'scanuFollow1'],
 [{scanuFollow1Outcome:'Death',scanuFollow2:'Yes',scanuFollow2Outcome:'Healthy'},'scanuFollow2']
])assert.ok(check(patch).errors[field],field);
const normalization=check({scanuTreatment:'thermal care ; OXYGEN THERAPY'});
assert.equal(normalization.values.scanuTreatment,'Thermal Care; Oxygen Therapy');
assert.equal(normalization.values.scanuAdmissionNo,'00013');
assert.ok(check({scanuDischargeDiagnosis:'Meningitis (P36.0)'}).warnings.some(x=>x.includes('clinical coder')));
assert.ok(check({c4:'0 months'},admission,false).errors.c4);
assert.ok(!check({c4:'1 days',dob:'',scanuBirthTime:''},admission,false).errors.c4);
const rs=patch=>check({...patch,scanuReferralCategory:'SCANU',scanuReferralNumber:'REF-0001'},referral);
assert.ok(rs({scanuAdmissionRef:''}).errors.scanuAdmissionRef);
assert.ok(rs({scanuAdmissionRef:'-1'}).errors.scanuAdmissionRef);
assert.ok(!rs({scanuAdmissionRef:'13'}).errors.scanuAdmissionRef);
const visit={patient:'PHD-ABC1234567',date:'2025-06-03',time:'12:00'},
 prior={patient:visit.patient,date:'2025-06-02',time:'09:00',scanuExitDate:'2025-06-04',scanuExitTime:'12:30'};
assert.equal(ctx.scanuReferenceIssue(referral,visit,prior),null);
assert.match(ctx.scanuReferenceIssue(referral,{...visit,date:'2025-06-01'},prior),/precede/);
assert.match(ctx.scanuReferenceIssue(referral,{...visit,date:'2025-06-04',time:'13:00'},prior),/after/);
assert.match(ctx.scanuReferenceIssue(referral,{...visit,patient:'PHD-DIFF123456'},prior),/identity/);
assert.match(ctx.scanuReferenceIssue(referral,visit,null),/not found/);
console.log('PASS SCANU source schema, days-age calculation, source controlled multichoice normalization, contradictory dates/times, preterm consistency, follow-up & referral relationships.');
