// Structural and chronological checks for the source rehabilitation
// consultation form. No diagnosis, disability classification, treatment
// recommendation or assessment interpretation is inferred.
function rehabPresent(v){return v!==''&&v!==null&&v!==undefined;}
function rehabAgeMonths(values,dobValid,serviceDate){
 if(dobValid&&validDate(values.dob)&&validDate(serviceDate))return Number(ageFromBirth(values.dob,serviceDate,'months'));
 const m=/^(\d+) (years|months)$/.exec(String(values.c4||''));
 return m?Number(m[1])*(m[2]==='years'?12:1):null;
}
function rehabDetailedBand(months){
 if(months===null)return '';
 return months<6?'0-5M':months<12?'6-11M':months<60?'12-59M':months<120?'5-9Y':
 months<180?'10-14Y':months<216?'15-17Y':months<240?'18-19Y':months<612?'20-50Y':months<720?'51-59Y':'60+Y';
}
function rehabCalculate(field,values,dobValid,serviceDate){
 switch(field.calculation){
  case 'rehabYear':return validDate(values.c2)?Number(values.c2.slice(0,4)):'';
  case 'rehabAgeBand':return rehabDetailedBand(rehabAgeMonths(values,dobValid,serviceDate));
  case 'rehabAdultMembers':return Number(values.rehabFamilyMembers)>=Number(values.rehabChildren)?Number(values.rehabFamilyMembers)-Number(values.rehabChildren):'';
  case 'rehabFimChange':return Number(values.rehabPostFim)-Number(values.rehabPreFim);
  default:return undefined;
 }
}
function rehabRegistrationKey(value){return String(value||'').trim().replace(/\s+/g,' ').toUpperCase();}
function rehabRowValidation(register,input,values,errors,warnings,dobValid,serviceDate,today){
 if(register.department!=='rehab')return;
 const need=(id,message)=>{if(!rehabPresent(values[id])&&!errors[id])errors[id]=message;};
 const any=ids=>ids.some(id=>rehabPresent(values[id]));
 const norm=x=>String(x||'').trim().replace(/\s+/g,' ').toUpperCase();
 const age=rehabAgeMonths(values,dobValid,serviceDate);
 const status=values.rehabSessionStatus;
 if(values.rehabConsent&&values.rehabConsent!=='Yes')errors.rehabConsent='An identifiable rehabilitation questionnaire requires documented consent. Follow the approved facility procedure if consent is declined or absent; never invent consent.';
 if(!dobValid&&values.c4==='0 years'&&!errors.c4)errors.c4='For an infant, enter age in completed months or the reported date of birth.';
 if(values.rehabRegistration&&(!/^[\p{L}\p{N}][\p{L}\p{N} ._:/+#()\-]{0,119}$/u.test(values.rehabRegistration)||/^(?:0+|n\/a|na|unknown|not documented|none|null)$/i.test(values.rehabRegistration)||/^[+-]?\d+(?:\.\d+)?e[+-]?\d+$/i.test(values.rehabRegistration)))
 errors.rehabRegistration='Enter the actual full rehabilitation registration number, preserving leading zeros, or leave blank if undocumented.';
 if(values.rehabRegistration&&[values.c6,values.c7,values.hostHolding,values.hostNid,values.hostBirthRegistration,values.patientId].filter(Boolean).some(v=>norm(v)===norm(values.rehabRegistration)))
 errors.rehabRegistration='Organisation registration number is separate from patient, household and individual identifiers. Verify the source.';
 if(['OLD','Discharge','FU-AD'].includes(status)&&!values.patientId)errors.patientId='Link the already verified Dataverse Patient ID for this continuing service.';
 if(values.rehabMobile){
  const raw=values.rehabMobile,digits=raw.replace(/\D/g,'');
  if(!/^\+?[\d ()-]+$/.test(raw)||digits.length<7||digits.length>15)errors.rehabMobile='Enter a valid recorded telephone number, including country code if applicable.';
 }
 if(values.rehabGuardianRelation&&!values.rehabGuardianName)need('rehabGuardianName','Record the documented guardian name or clear the relationship.');
 if(values.rehabGuardianName&&!values.rehabGuardianRelation)need('rehabGuardianRelation','Record the guardian relationship if known, or enter Not documented.');
 if(values.rehabMajhi&&values.c9==='HC')warnings.push('Majhi is recorded with host-community status. Verify the documented community information.');
 if(rehabPresent(values.rehabChildren)&&!rehabPresent(values.rehabFamilyMembers))need('rehabFamilyMembers','Enter the total family members when recording the number of children.');
 if(rehabPresent(values.rehabChildren)&&rehabPresent(values.rehabFamilyMembers)&&Number(values.rehabChildren)>Number(values.rehabFamilyMembers))errors.rehabChildren='Number of children cannot exceed the total family members.';
 for(const [frequency,intensity] of [['rehabAnxietyFrequency','rehabAnxietyIntensity'],['rehabDepressionFrequency','rehabDepressionIntensity']]){
  const f=values[frequency],i=values[intensity];
  if(i&&!f)need(frequency,'Record the corresponding frequency when an intensity is documented.');
  if(['Never','Refused','Not ascertained',"Don't know"].includes(f)&&['A little','A lot','Somewhere between a little and a lot'].includes(i))
   errors[intensity]='The recorded frequency does not establish an episode to rate. Verify the source response or clear the intensity.';
  if(['Daily','Weekly','Monthly','A few times a year'].includes(f)&&!i)warnings.push('A well-being symptom frequency is documented without intensity. Verify the record; do not infer a response.');
 }
 if(age!==null&&age<216&&any(['rehabSeeing','rehabHearing','rehabWalking','rehabRemembering','rehabSelfCare','rehabUnderstanding','rehabAnxietyFrequency','rehabDepressionFrequency']))
 warnings.push('Child / adolescent functional or emotional well-being responses are documentation only. Use the approved age-appropriate assessment; do not interpret this adult-style questionnaire as a diagnosis or disability classification.');
 if(status==='H.Modification'&&!any(['rehabHomeModification','rehabPhysiotherapy','rehabComments']))need('rehabHomeModification','Record the documented home modification details.');
 const training=status==='Cargiver Training'||any(['rehabTrainingType','rehabTrainingDate']);
 if(training){
  need('rehabCaregiverName','Record the caregiver name as documented.');
  need('rehabCaregiverRelation','Record the caregiver relationship, or enter Not documented.');
  need('rehabTrainingType','Record the caregiver training provided.');
  need('rehabTrainingDate','Record the actual date of training.');
 }
 const discharge=status==='Discharge'||any(['rehabDischargeDate','rehabDischargeReason']);
 if(discharge){
  need('rehabDischargeDate','Record the actual discharge date.');
  need('rehabDischargeReason','Record the actual reason for discharge.');
 }
 if(rehabPresent(values.rehabPostFim)&&!rehabPresent(values.rehabPreFim))warnings.push('A post Functional Independence Measure score is recorded without a pre score. Record the pre score only if documented; change remains uncalculated.');
 const referred=status==='Refrral'||any(['rehabReferredFrom','rehabReferredTo','rehabReferralReason','rehabReferralDate','rehabReferralConfirmed']);
 if(referred){
  if(!any(['rehabReferredFrom','rehabReferredTo']))need('rehabReferredTo','Record the actual referring or receiving facility / service.');
  need('rehabReferralReason','Record the documented referral reason.');
  need('rehabReferralDate','Record the actual referral date.');
  need('rehabReferralConfirmed','Record whether referral was confirmed, pending or undocumented.');
  if(values.rehabReferredFrom&&values.rehabReferredTo&&norm(values.rehabReferredFrom)===norm(values.rehabReferredTo))warnings.push('Referring and receiving facilities are identical. Verify the service pathway.');
 }
 const distributed=status==='AD'||any(['rehabDeviceName','rehabDeviceQty','rehabDeviceDate']);
 if(distributed){
  need('rehabDeviceName','Record the actual assistive device provided.');
  need('rehabDeviceQty','Record the positive whole-number quantity distributed.');
  need('rehabDeviceDate','Record the actual distribution date.');
 }
 const followed=status==='FU-AD'||any(['rehabFollowupDevice','rehabFollowupDate','rehabDeviceUse','rehabDeviceNoUseReason','rehabDeviceCondition','rehabDeviceSatisfaction']);
 if(followed){
  need('rehabFollowupDevice','Record the assistive device reviewed.');
  need('rehabFollowupDate','Record the actual device follow-up date.');
  need('rehabDeviceUse','Record the actual use status or choose Not documented.');
 }
 for(const id of ['rehabTrainingDate','rehabDischargeDate','rehabReferralDate','rehabDeviceDate','rehabFollowupDate']){
  if(validDate(values[id])&&validDate(values.c2)&&values[id]>values.c2)errors[id]='A recorded completed event cannot be after the visit date. Verify the event and visit dates.';
  if(dobValid&&validDate(values.dob)&&validDate(values[id])&&values[id]<values.dob)errors[id]='The event date cannot precede the reported date of birth.';
 }
 if(validDate(values.rehabDeviceDate)&&validDate(values.rehabFollowupDate)&&values.rehabFollowupDate<values.rehabDeviceDate)errors.rehabFollowupDate='Assistive device follow-up must be on or after the recorded distribution date.';
}
