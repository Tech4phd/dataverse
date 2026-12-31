// Optional documented facts needed for donor indicator coverage. These are NOT
// grant attribution, approved donor definitions, medical thresholds or outcomes
// inferred from other clinical fields. Existing registers and headers are untouched.
export function addDonorCoverage(schema){
 const map=new Map(schema.registers.map(r=>[r.tab,r]));
 const yn='donorDocumentedYesNoUnknown';
 const opt=(key,choices)=>schema.options[key]=choices.map(value=>({value,label:value}));
 opt(yn,['Yes','No','Unknown / not documented']);
 opt('donorSamEpisodeOutcome',['Ongoing treatment','Recovered (clinician documented)','Not recovered (clinician documented)','Treatment completed (outcome not classified)','Referred / transferred','Left before completion','Died','Unknown / not documented']);
 opt('donorOtpLinkStatus',['Verified linked to OTP','Not linked','Pending verification','Unknown / not documented']);
 opt('donorTraumaCategory',['Major trauma surgery','Minor trauma surgery / procedure','Other trauma surgical procedure','Unknown / not classified']);
 opt('donorCaregiverNutritionStatus',['Pregnant','Lactating','Pregnant and lactating','Neither','Unknown / not documented']);
 const sel=(id,label,options=yn,more={})=>({id,label,type:'select',options,donorExtension:true,...more});
 const txt=(id,label,more={})=>({id,label,type:'text',donorExtension:true,...more});
 const date=(id,label,more={})=>({id,label,type:'date',past:true,donorExtension:true,...more});
 const ifYes=id=>({when:id,whenValue:'Yes'});
 const group=(tab,fields)=>{const r=map.get(tab);if(!r)throw new Error('Missing donor coverage register '+tab);const old=new Set(r.groups.flatMap(g=>g.fields).map(f=>f.id));if(fields.some(f=>old.has(f.id)))throw new Error('Existing field conflict '+tab);let g=r.groups.find(g=>g.donorExtension);if(!g){g={title:'Additional documented service information (optional)',donorExtension:true,fields:[]};r.groups.push(g);}g.fields.push(...fields);};
 group('IPD Register',[
  sel('donorSamTreatment','SAM inpatient management provided as documented?',yn,{hint:'Select Yes only if documented inpatient SAM treatment was actually provided; diagnosis alone does not establish treatment.'}),
  txt('donorSamEpisodeRef','SAM treatment episode reference (if documented)',{...ifYes('donorSamTreatment'),hint:'Existing clinical episode reference only; do not invent a new ID.'}),
  sel('donorSamEpisodeOutcome','Documented SAM treatment status / disposition','donorSamEpisodeOutcome',{...ifYes('donorSamTreatment'),hint:'Does not establish recovery or donor-defined successful treatment.'}),
  date('donorSamOutcomeDate','Documented treatment status / disposition date',{...ifYes('donorSamTreatment')})]);
 for(const tab of ['IPD Referral Out','IYCF - Referral Out']){
  const fields=[sel('donorOtpReferral','Referral actually issued to an Outpatient Therapeutic Programme (OTP)?',yn,{hint:'A referral destination alone does not establish that linkage occurred.'})];
  if(tab==='IYCF - Referral Out')fields.push(txt('donorOtpEpisodeRef','Source SAM admission / episode reference (if documented)',{...ifYes('donorOtpReferral'),hint:'As documented in the source; not a system-verified clinical link.'}));
  fields.push(sel('donorOtpLinkStatus','OTP linkage status (documented evidence)','donorOtpLinkStatus',ifYes('donorOtpReferral')),
   date('donorOtpLinkDate','Verified OTP linkage date',{when:'donorOtpLinkStatus',whenValue:'Verified linked to OTP',required:true}),
   txt('donorOtpEvidence','Verification reference / non-identifying evidence code',{when:'donorOtpLinkStatus',whenValue:'Verified linked to OTP',required:true,hint:'Reference only, not names, phone numbers or clinical notes.'}));
  group(tab,fields);
 }
 for(const tab of ['IYCF - CIMAMI 0-6 Months','IYCF - Child 6-23 Months'])group(tab,[
  sel('donorCaregiverCounselling','IYCF counselling actually provided to mother / caregiver?'),
  txt('donorCaregiverCode','Approved pseudonymous caregiver program identifier (optional)',{...ifYes('donorCaregiverCounselling'),hint:'Only enter an existing approved pseudonym. Do not enter name, phone, national ID, household ID or the child’s patient ID. Leave blank if unavailable or not authorized.'}),
  sel('donorCaregiverMaternalStatus','Documented mother / caregiver maternal status','donorCaregiverNutritionStatus'),
  sel('donorMaternalNutritionSupport','Nutrition support actually delivered to mother / caregiver?'),
  sel('donorChildNutritionSupport','Nutrition support / counselling actually delivered to child or caregiver for the child?')]);
 group('IYCF - Growth Monitoring 24-59',[sel('donorChildNutritionSupport','Nutrition support / counselling actually delivered to child or caregiver for the child?')]);
 group('IYCF - Pregnant Women',[sel('donorMaternalNutritionSupport','Nutrition support actually delivered to the pregnant woman?')]);
 for(const tab of ['Emergency Day Shift','Emergency Night Shift'])group(tab,[
  sel('donorTraumaProcedure','Trauma surgical procedure actually performed and documented?',yn,{hint:'Do not infer from dressing, burn management, referral or diagnosis.'}),
  sel('donorTraumaCategory','Documented trauma procedure classification','donorTraumaCategory',{...ifYes('donorTraumaProcedure'),hint:'Only select a classification explicitly recorded by the treating clinician; do not classify independently for donor reporting.'}),
  txt('donorTraumaProcedureRef','Performed procedure source reference (if documented)',{...ifYes('donorTraumaProcedure')})]);
 for(const tab of ['SRH Maternity Admission','SRH High Risk'])group(tab,[
  sel('donorObstetricComplicationManagement','Documented obstetric complication management actually delivered?',yn,{hint:'Does not establish the donor-defined appropriate-management criterion.'}),
  sel('donorSpecializedObstetricCare','Specialized obstetric care actually delivered as documented?'),
  txt('donorPregnancyEpisodeRef','Pregnancy episode reference (if documented)',{hint:'Existing authorized reference only; saved ANC serial remains separate.'})]);
 group('SRH Ultrasound',[
  sel('donorObstetricUltrasound','Obstetric ultrasound examination actually completed?'),
  sel('donorUltrasoundHighRisk','Clinically documented high-risk pregnancy at this examination?',yn,ifYes('donorObstetricUltrasound')),
  txt('srhAncRef','Linked ANC register serial (if available)',{...ifYes('donorObstetricUltrasound'),inputMode:'numeric',hint:'Use the saved ANC register serial, not the paper ANC number. The server verifies the patient and chronology.'})]);
 group('SRH Normal Delivery',[sel('srhSkilledAttendant','Assisted by skilled birth attendant (documented status)?',yn,{hint:'Do not infer skilled status from facility or attendant name.'})]);
 // Only donor-relevant primary encounter or referral forms without an existing
 // recorded disability field. Never add it to confidential GBV or ancillary tests/echoes.
 for(const tab of ['Referred Out','IYCF - Referral Out','IPD Referral Out','SRH PAC','SRH High Risk','EPI Immunization','SCANU Admission','SCANU Referral Out'])group(tab,[
  sel('donorDisabilityStatus','Person with disability (documented status)',yn,{hint:'Record only documented disability status. Unknown is not No; do not infer disability from a diagnosis.'})]);
}
