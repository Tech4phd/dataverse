// Source Guide DQA. Clinician-recorded findings remain authoritative.
function scanuIdentifierKey(value){return String(value||'').trim().replace(/\s+/g,' ').toUpperCase();}
function scanuIdentifierValid(value){
 return typeof value==='string'&&/^[\p{L}\p{N}#][\p{L}\p{N} #()._:/+\-]{0,119}$/u.test(value)&&
  !/^(?:0+|na|n\/a|unknown|none|null|not documented|not available)$/i.test(value)&&!/^[-+]?\d+(\.\d+)?e[-+]?\d+$/i.test(value);
}
function scanuDateMinutes(day,time){
 if(!validDate(day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time||''))return null;
 return Date.parse(day+'T'+time+':00Z')/60000;
}
function scanuDays(start,end){
 if(!validDate(start)||!validDate(end)||end<start)return '';
 return (Date.parse(end+'T00:00:00Z')-Date.parse(start+'T00:00:00Z'))/86400000;
}
function scanuCalculate(field,values,errors,dobValid,serviceDate){
 switch(field.calculation){
  case 'scanuAdmissionAgeDays':return dobValid?scanuDays(values.dob,serviceDate):'';
  case 'scanuDischargeAgeDays':return dobValid?scanuDays(values.dob,values.scanuExitDate):'';
  case 'scanuLengthStayDays':return scanuDays(values.c2,values.scanuExitDate);
  case 'scanuLengthStayMinutes':{
   const start=scanuDateMinutes(values.c2,values.scanuAdmissionTime),end=scanuDateMinutes(values.scanuExitDate,values.scanuExitTime);
   return start===null||end===null||end<start?'':end-start;
  }
  default:return undefined;
 }
}
function scanuRelationshipRequired(register,values){
 return register.scanuKind==='referral-out'&&values.scanuReferralCategory==='SCANU';
}
function scanuReferenceIssue(register,visit,admission){
 if(!admission)return 'SCANU admission serial not found. Save the admission first.';
 if(!patientIdValid(admission.patient))return 'The linked admission is missing a verified Patient ID. Ask an administrator to review it.';
 if(differentIdentity(visit,admission))return 'The newborn identity does not match the linked SCANU admission.';
 if(visit.date<admission.date||visit.date===admission.date&&visit.time&&admission.time&&visit.time<admission.time)return 'Referral cannot precede the linked admission.';
 if(admission.scanuExitDate&&(visit.date>admission.scanuExitDate||visit.date===admission.scanuExitDate&&visit.time&&admission.scanuExitTime&&visit.time>admission.scanuExitTime))return 'Referral cannot be after the linked admission exit.';
 return null;
}
function scanuRowValidation(register,input,values,errors,warnings,dobValid,serviceDate,today){
 if(register.department!=='scanu')return;
 const present=v=>v!==''&&v!=null;
 const badId=(field,label)=>{if(values[field]&&!scanuIdentifierValid(values[field]))errors[field]='Enter the actual '+label+' exactly as documented, retaining leading zeros.';};
 badId('scanuAdmissionNo','facility registration number');badId('scanuReferralNumber','referral form number');
 if(values.scanuContactPhone){
  const p=values.scanuContactPhone, digits=p.replace(/\D/g,'');
  if(!/^\+?[\d ()-]+$/.test(p)||digits.length<7||digits.length>15)errors.scanuContactPhone='Enter the documented telephone number with 7–15 digits or leave blank if unavailable.';
 }
 if(values.scanuSourceIndividualId||values.scanuMotherRegistration){
  const own=[values.c7,values.hostNid,values.hostBirthRegistration].map(scanuIdentifierKey).filter(Boolean);
  const family=[values.scanuSourceIndividualId,values.scanuMotherRegistration].map(scanuIdentifierKey).filter(Boolean);
  if(own.some(v=>family.includes(v)))errors.scanuSourceIndividualId='A source or maternal identifier is also entered as the newborn’s own identifier. Verify ownership, clear the ambiguous identifier and never merge family members.';
 }
 if(!dobValid&&register.scanuKind==='admission'&&!/^\d+ days$/.test(String(values.c4||''))&&!errors.c4)
  errors.c4='Enter the documented newborn age in days or the reported date of birth.';
 if(register.scanuKind==='referral-out'){
  if(values.scanuAdmissionRef){
   if(!/^[1-9]\d{0,14}$/.test(String(values.scanuAdmissionRef))||!Number.isSafeInteger(Number(values.scanuAdmissionRef)))
    errors.scanuAdmissionRef='Enter the saved SCANU admission receipt serial (positive whole number).';
  }else if(scanuRelationshipRequired(register,values))errors.scanuAdmissionRef='Link the saved SCANU admission for this newborn referral.';
  return;
 }
 for(const [field,label] of [['scanuWeight','Weight'],['scanuDischargeWeight','Discharge weight']]){
  if(present(values[field])&&!errors[field]&&(!(values[field]>0)))errors[field]=label+' must be positive if recorded.';
  if(present(values[field])&&!errors[field]&&values[field]>10)warnings.push(label+' is above 10 kg in a newborn register. Verify the source value and unit.');
 }
 const birth=scanuDateMinutes(dobValid?values.dob:'',values.scanuBirthTime),admit=scanuDateMinutes(values.c2,values.scanuAdmissionTime);
 if(birth!==null&&admit!==null&&birth>admit)errors.scanuBirthTime='Birth time cannot follow the admission time on the same date.';
 if(values.scanuBirthTime&&!dobValid)errors.scanuBirthTime='Enter the reported date of birth to record its time.';
 if((dobValid&&scanuDays(values.dob,values.c2)>=28)||(!dobValid&&parseFloat(values.c4)>=28))warnings.push('Admission is 28 calendar days or more after birth. Verify the recorded age and that the case belongs in SCANU; this is not an eligibility decision.');
 if(present(values.scanuGestationDays)&&!present(values.scanuGestationWeeks))errors.scanuGestationWeeks='Enter the corresponding completed gestational weeks or clear additional days.';
 if(values.scanuPreterm==='Yes'&&!present(values.scanuGestationWeeks))warnings.push('Pre-term is documented but gestational weeks are missing. Verify the source; do not estimate gestation.');
 if(present(values.scanuGestationWeeks)&&!errors.scanuGestationWeeks){
  if(values.scanuGestationWeeks<20||values.scanuGestationWeeks>42)warnings.push('Gestational weeks are outside a usual newborn register range. Verify the documented clinical assessment.');
  // WHO standard: preterm before 37 completed weeks; check inconsistency,
  // never assign a clinical assessment based on weight or a coded diagnosis.
  if(values.scanuPreterm==='Yes'&&values.scanuGestationWeeks>=37||values.scanuPreterm==='No'&&values.scanuGestationWeeks<37)
   errors.scanuPreterm='The recorded pre-term answer conflicts with completed weeks (WHO definition: before 37 completed weeks). Verify both documented entries.';
 }
 if(present(values.scanuApgar5)&&!present(values.scanuApgar1))warnings.push('5-minute Apgar score recorded without the 1-minute value. Verify the source; do not invent a missing score.');
 if(present(values.scanuApgar10)&&!present(values.scanuApgar5))warnings.push('10-minute Apgar score recorded without the 5-minute value. Verify the source.');
 const otherFields={scanuAnomalies:'scanuAnomalyOther',scanuAdmissionReason:'scanuAdmissionOther',scanuComplications:'scanuComplicationOther',scanuTreatment:'scanuTreatmentOther',scanuDischargeDiagnosis:'scanuDiagnosisOther'};
 for(const field of fieldsFor(register)){
  if(!Array.isArray(field.multiChoices))continue;
  const raw=String(values[field.id]||'').trim(),parts=raw?raw.split(';').map(x=>x.trim()):[];
  const options=new Map(field.multiChoices.map(v=>[v.toLowerCase(),v]));
  const chosen=parts.map(x=>options.get(x.toLowerCase()));
  if(parts.some((v,i)=>!v||!chosen[i]))errors[field.id]='Select only the documented source choices, separated by semicolon (;). Use Others with details for an unlisted finding.';
  else if(new Set(chosen).size!==chosen.length)errors[field.id]='Remove duplicate choices.';
  else if(chosen.length>1&&chosen.some(v=>v==='None'||v==='None / N/A'))errors[field.id]='None / N/A cannot be combined with a documented condition.';
  else if(raw)values[field.id]=chosen.join('; ');
  const other=otherFields[field.id],selected=chosen.includes('Others');
  if(selected&&!values[other])errors[other]='Specify the other documented item.';
  if(!selected&&values[other])errors[other]='Choose Others or clear these details.';
 }
 if(String(values.scanuDischargeDiagnosis||'').includes('Meningitis (P36.0)'))
  warnings.push('The source Guide labels Meningitis with P36.0. Have the responsible clinical coder verify the exact recorded ICD-10 code before reporting.');
 if(values.scanuReferralMade==='Yes'){
  if(validDate(values.scanuReferralDate)&&validDate(values.c2)&&values.scanuReferralDate<values.c2)errors.scanuReferralDate='Referral date cannot precede admission.';
  const referral=scanuDateMinutes(values.scanuReferralDate,values.scanuReferralTime);
  if(admit!==null&&referral!==null&&referral<admit)errors.scanuReferralTime='Referral time cannot precede the recorded admission.';
 }
 if(values.scanuDischarged==='Yes'){
  if(validDate(values.scanuExitDate)&&validDate(values.c2)&&values.scanuExitDate<values.c2)errors.scanuExitDate='Discharge date cannot precede admission.';
  const exit=scanuDateMinutes(values.scanuExitDate,values.scanuExitTime),ref=scanuDateMinutes(values.scanuReferralDate,values.scanuReferralTime);
  if(exit!==null&&admit!==null&&exit<admit)errors.scanuExitTime='Discharge time cannot precede admission.';
  if(values.scanuReferralMade==='Yes'&&(validDate(values.scanuReferralDate)&&validDate(values.scanuExitDate)&&values.scanuReferralDate>values.scanuExitDate||exit!==null&&ref!==null&&ref>exit))errors.scanuReferralDate='Referral cannot follow the documented discharge / exit.';
  if(values.scanuResult==='Referred (as documented)'&&values.scanuReferralMade!=='Yes')errors.scanuReferralMade='A documented referred exit requires referral details.';
  if(values.scanuResult==='Death'&&[values.scanuFollow1,values.scanuFollow2].includes('Yes'))errors.scanuFollow1='Verify follow-up entries: the documented inpatient outcome is Death.';
  if(values.scanuFollow1Outcome==='Death'&&values.scanuFollow2==='Yes')errors.scanuFollow2='A completed later follow-up conflicts with the first recorded outcome of Death.';
  if(values.scanuFollow2==='Yes'&&values.scanuFollow1!=='Yes')warnings.push('Second follow-up was documented without a completed first follow-up. Confirm this is a missed first visit, not a numbering error.');
 }
 // Bangladesh timestamp coherence, not clinical evaluation.
 const future=(day,time)=>validDate(day)&&day===today&&/^([01]\d|2[0-3]):[0-5]\d$/.test(time||'')&&Date.parse(day+'T'+time+':00+06:00')>Date.now()+60000;
 for(const [date,time] of [['c2','scanuAdmissionTime'],['dob','scanuBirthTime'],['scanuReferralDate','scanuReferralTime'],['scanuExitDate','scanuExitTime']])
  if(future(values[date],values[time]))errors[time]='Recorded time cannot be in the future (Bangladesh time).';
}
