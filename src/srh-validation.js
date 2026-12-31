// SRH/Maternity/OT validation. Calculations are based on documented dates,
// units and source categories, never inferred diagnosis or treatment.
function srhReferenceDay(register,values){
  return register.srhKind==='delivery'&&validDate(values.srhDeliveryDate)?values.srhDeliveryDate:values.c2;
}
function srhDating(register,values){
 const day=srhReferenceDay(register,values), source=values.srhDateMethod;
 if(!validDate(day))return null;
 if(source==='Recorded LMP'&&validDate(values.srhLmp)){
   const days=(Date.parse(day+'T00:00:00Z')-Date.parse(values.srhLmp+'T00:00:00Z'))/86400000;
   if(days<0||days>=43*7)return {invalid:true};
   return {weeks:Math.floor(days/7),days:days%7,edd:new Date(Date.parse(values.srhLmp+'T00:00:00Z')+280*86400000).toISOString().slice(0,10)};
 }
 if(source==='Recorded clinical EDD'&&validDate(values.srhEdd))return pregnancyTiming(day,values.srhEdd);
 if(source==='Reported completed weeks')return pregnancyTiming(day,'',values.srhGestationWeeks);
 return null;
}
function srhBirthCounts(value){
 switch(value){
 case 'Livebirth (single)':return [1,0];
 case 'Livebirth (twins)':return [2,0];
 case 'Stillbirth (single)':return [0,1];
 case 'Stillbirth (twins)':return [0,2];
 case 'Mixed twin outcome':return [1,1];
 default:return null;
 }
}
function srhActiveField(register,field,values){
 if(register.srhKind==='delivery'){
   const counts=srhBirthCounts(values.srhBirthOutcome);
   if(/^srhBaby2/.test(field.id)&&(!counts||counts[0]+counts[1]<2))return false;
 }
 if(field.id==='srhGestationWeeks'&&register.srh&&values.srhDateMethod==='Not documented')return false;
 return true;
}
function srhDays(start,end){
 if(!validDate(start)||!validDate(end)||end<start)return null;
 return (Date.parse(end+'T00:00:00Z')-Date.parse(start+'T00:00:00Z'))/86400000;
}
function srhDateMinutes(d,t){return ipdDateMinutes(d,t);}
function srhCalculated(field,register,values,errors,dobValid,serviceDate){
 const n=Number(values.srhAncVisits||values.srhPncVisits);
 const a=ipdMonthsAtService(values,dobValid,serviceDate);
 const timing=srhDating(register,values);
 switch(field.calculation){
 case 'srhVisitBand':return n>=5?'4 Plus Visit':n>=1?String(n)+({1:'st',2:'nd',3:'rd'}[n]||'th')+' Visit':'';
 case 'srhMuacMm':return Math.round(Number(values.srhMuac)*(values.srhMuacUnit==='cm'?10:1)*100)/100;
 case 'srhUnder18':return a===null?'':Number(a<216);
 case 'srh18Plus':return a===null?'':Number(a>=216);
 case 'srhDays':return srhDays(values.srhDeliveryDate,values.c2)??'';
 case 'srhGestationExact':return timing&&!timing.invalid&&Number.isInteger(timing.weeks)?timing.weeks+' weeks '+timing.days+' days':'';
 case 'srhEddEstimate':return timing?.edd||'';
 case 'srhEddRange':return timing?.earliest?timing.earliest+' to '+timing.latest:'';
 case 'srhLiveBirths':return srhBirthCounts(values.srhBirthOutcome)?.[0]??'';
 case 'srhStillBirths':return srhBirthCounts(values.srhBirthOutcome)?.[1]??'';
 case 'srhGHours':case 'srhGTimeBand':case 'srhGRape72Code':{
   const start=ipdDateMinutes(values.srhGIncidentDate,values.srhGIncidentTime),end=ipdDateMinutes(values.c2,values.srhGConsultTime);
   if(start===null||end===null||end<start)return '';
   const hours=(end-start)/60;
   if(field.calculation==='srhGRape72Code')return values.srhGRape==='Yes'&&hours<=72?'72':'';
   return field.calculation==='srhGHours'?Math.round(hours*100)/100:hours<=72?'Within 72 hours':hours<=120?'Over 72 to 120 hours':'Over 120 hours';
 }
 case 'srhDuration':{
 const s=srhDateMinutes(values.srhOtStartDate,values.srhOtStartTime),e=srhDateMinutes(values.srhOtEndDate,values.srhOtEndTime);
 return s===null||e===null||e<s?'':e-s;
 }
 default:return undefined;
 }
}
function srhRowValidation(register,input,values,errors,warnings,today){
 if(!register.srh)return;
 if(register.sensitive){
   const code=String(values.c3||'');
   if(!/^[A-Za-z0-9][A-Za-z0-9._/-]{2,39}$/.test(code)||/^\d{10,}$/.test(code)||/^PHD-/i.test(code))errors.c3='Enter an assigned non-identifying client code, not a name, phone, NID or ordinary Patient ID.';
   if(validDate(values.srhGIncidentDate)&&validDate(values.c2)&&values.srhGIncidentDate>values.c2)errors.srhGIncidentDate='Incident date cannot be after consultation.';
   if(values.srhGIncidentTime&&!values.srhGIncidentDate)errors.srhGIncidentDate='Record the incident date if its time is documented.';
   const start=ipdDateMinutes(values.srhGIncidentDate,values.srhGIncidentTime),end=ipdDateMinutes(values.c2,values.srhGConsultTime);
   if(start!==null&&end!==null&&end<start)errors.srhGConsultTime='Consultation cannot precede the recorded incident.';
   if(values.srhGRape==='Yes'&&values.srhGSexual==='No')errors.srhGSexual='Rape is recorded; verify the documented sexual-violence category.';
   for(const f of fieldsFor(register)){
     if(f.id==='patientId'||f.id==='c3'||!['text','textarea'].includes(f.type))continue;
     const v=String(values[f.id]||'');
     if(/(?:[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|https?:\/\/|\d{10,})/i.test(v))errors[f.id]='Use only non-identifying code / category; remove phone, national ID, email or external links.';
   }
   if(values.srhGVisit==='Follow-up'&&!values.patientId)errors.patientId='Link the existing coded client record (previous GBV receipt).';
   return;
 }

 const present=v=>v!==''&&v!=null;
 function pairQuantity(id,unit){
   if(present(values[id])){
      if(!(Number(values[id])>0))errors[id]='Enter the positive measured value, or leave blank if not documented.';
      if(!values[unit])errors[unit]='Choose the documented measurement unit.';
   }else if(values[unit])errors[id]='Enter the measurement or clear its unit.';
 }
 if(fieldsFor(register).some(f=>f.id==='srhMuac')){
   pairQuantity('srhMuac','srhMuacUnit');
   if(values.srhMuacUnit==='cm'&&Number(values.srhMuac)>100)errors.srhMuac='Verify the value and unit.';
 }
 if(fieldsFor(register).some(f=>f.id==='srhHb'))pairQuantity('srhHb','srhHbUnit');
 if(fieldsFor(register).some(f=>f.id==='srhRbs'))pairQuantity('srhRbs','srhRbsUnit');
 if(values.c13==='Yes'&&(!values.c14||values.c14==='Not applicable'))errors.c14='Choose the documented disability type.';
 if(present(values.srhParity)&&present(values.srhGravida)&&Number(values.srhParity)>Number(values.srhGravida))errors.srhParity='Parity cannot exceed total pregnancies.';
 if(validDate(values.srhDeliveryDate)&&validDate(values.c2)&&values.srhDeliveryDate>values.c2)errors.srhDeliveryDate='The actual delivery date cannot be after this recorded visit.';
 const timing=errors.srhDeliveryDate?null:srhDating(register,values);
 if(values.srhDateMethod){
   if(timing?.invalid)errors.srhDateMethod='The recorded dating source implies gestation outside 0–42 completed weeks. Verify the clinical record.';
   if(values.srhDateMethod==='Reported completed weeks'&&!present(values.srhGestationWeeks))errors.srhGestationWeeks='Enter documented completed gestational weeks.';
   if(values.srhDateMethod==='Not documented'&&present(input.srhGestationWeeks))errors.srhGestationWeeks='Select the documented dating source before recording gestation.';
   if(timing&&!timing.invalid&&Number.isInteger(timing.weeks)){values.srhGestationWeeks=timing.weeks;delete errors.srhGestationWeeks;}
   else if(['Recorded LMP','Recorded clinical EDD'].includes(values.srhDateMethod))values.srhGestationWeeks='';
 }
 if(validDate(values.srhDeliveryDate)&&validDate(values.c2)&&values.srhDeliveryDate>values.c2)errors.srhDeliveryDate='The actual delivery date cannot be after this recorded visit.';
 if(values.srhPmtctScreen==='No'&&['Positive (Reactive)','Negative (Non-reactive)','Indeterminate'].includes(values.srhPmtctResult))errors.srhPmtctScreen='A test result is recorded. Verify the screening status and result.';
 if(values.srhPartnerTreated==='Yes'&&values.srhSyphilis!=='Positive (Reactive)')warnings.push('Partner treatment is recorded without a positive syphilis result here. Verify the source clinical record.');
 const unique=(ids,exclusive=[])=>{
  const items=ids.map(id=>[id,values[id]]).filter(([,v])=>v&&v!=='Not applicable');
  for(const [id,v] of items)if(items.filter(([,x])=>x===v).length>1)errors[id]='This selection is repeated; choose the distinct recorded item or leave blank.';
  if(items.length>1&&items.some(([,v])=>exclusive.includes(v)))for(const [id] of items)errors[id]='An exclusive none/declined choice cannot be combined with another method.';
 };
 if(register.srhKind==='fp'){
  unique(['srhFp1','srhFp2']);
  if(values.srhFp3&&values.srhFp3!=='Not applicable'&&!['srhFp1','srhFp2'].some(id=>/IUD/i.test(values[id]||'')))errors.srhFp3='The postpartum IUD timing/removal category requires a documented IUD service.';
  if(validDate(values.srhFollowupDate)&&validDate(values.c2)&&values.srhFollowupDate<values.c2)errors.srhFollowupDate='Follow-up date cannot precede the visit date.';
  if(validDate(values.srhNextDate)&&validDate(values.c2)&&values.srhNextDate<(validDate(values.srhFollowupDate)?values.srhFollowupDate:values.c2))errors.srhNextDate='Next appointment cannot precede the actual visit or follow-up.';
 }
 if(register.srhKind==='pac'){
   unique(['srhPacComp1','srhPacComp2','srhPacComp3']);
   unique(['srhContraception1','srhContraception2'],['No method accepted']);
   if([values.srhContraception1,values.srhContraception2].includes('Other')&&!values.srhRemarks)errors.srhRemarks='Describe the documented other contraceptive method.';
   if(['srhPacComp1','srhPacComp2','srhPacComp3'].some(i=>values[i]==='Other')&&!values.srhPacCompOther)errors.srhPacCompOther='Describe the documented other complication.';
 }
 if(register.srhKind==='delivery'){
   const count=srhBirthCounts(values.srhBirthOutcome);
   if(values.srhBirthOutcome==='Mixed twin outcome'&&values.srhTwin1Status&&values.srhTwin2Status&&values.srhTwin1Status===values.srhTwin2Status)errors.srhTwin2Status='Mixed twin birth outcome requires one livebirth and one stillbirth. Verify the recorded outcomes.';
   for(let i=1;i<=2;i++){
     if(!count||i>count[0]+count[1])continue;
     const w='srhBaby'+i+'Weight',out='srhBaby'+i+'Outcome';
     if(present(values[w])&&!(Number(values[w])>0))errors[w]='Enter a positive measured birth weight in grams.';
     if((count[0]===0||values['srhTwin'+i+'Status']==='Stillbirth')&&values[out]&&!['Not applicable','Unknown'].includes(values[out]))errors[out]='The birth outcome records stillbirth. Verify the documented outcome; do not classify stillbirth as later neonatal death.';
   }
   if(count&&count[0]===count[0]+count[1]&&['srhBaby1Outcome','srhBaby2Outcome'].slice(0,count[0]).some(id=>values[id]==='Not applicable'))warnings.push('Live birth with a not-applicable neonatal outcome: verify the source record.');
 }
 if(register.srhKind==='asrh'){
   const months=ipdMonthsAtService(values,values.dobSource==='Reported',values.c2);
   if(months!==null&&(months<120||months>=240))warnings.push('Age is outside the usual adolescent range 10–19 years. Verify the programme eligibility and source age.');
 }
 if(register.srhKind==='referral-in'||register.srhKind==='referral-out'){
   if(values.srhReferralFormAvailable==='Unknown'||values.srhReferralFormAvailable==='Not applicable')errors.srhReferralFormAvailable='Choose Yes or No; record the reason if the form number is unavailable.';
   if(values.srhReferralNumber&&(!/^[\p{L}\p{N}#][\p{L}\p{N} #()._\/-]{0,79}$/u.test(values.srhReferralNumber)||/^(?:na|n\/a|none|unknown|0+)$/i.test(values.srhReferralNumber)))errors.srhReferralNumber='Enter the exact form number, or choose No and document the reason.';
   if(values.srhAttendantPhone&&(!/^\+?[\d ()-]+$/.test(values.srhAttendantPhone)||values.srhAttendantPhone.replace(/\D/g,'').length<7||values.srhAttendantPhone.replace(/\D/g,'').length>15))errors.srhAttendantPhone='Enter a valid phone number or leave blank if unavailable.';
 }
 if(['pre-op','post-op'].includes(register.srhKind)){
   const inTime=values.srhPreInTime||values.srhPostInTime;
   if(values.srhExitDate&&!values.srhExitTime)errors.srhExitTime='Record exit time with the exit date.';
   if(values.srhExitTime&&!values.srhExitDate)errors.srhExitDate='Record exit date to establish the correct chronology.';
   if(validDate(values.srhExitDate)&&values.srhExitDate<values.c2)errors.srhExitDate='Exit date cannot precede the encounter date.';
   const start=srhDateMinutes(values.c2,inTime), end=srhDateMinutes(values.srhExitDate,values.srhExitTime);
   if(start!==null&&end!==null&&end<start)errors.srhExitTime='Exit time cannot precede entry.';
 }
 if(register.srhKind==='post-op'){
   for(const [d,t] of [['srhOtStartDate','srhOtStartTime'],['srhOtEndDate','srhOtEndTime']]){
     if(values[d]&&!values[t])errors[t]='Enter the recorded time.';
     if(values[t]&&!values[d])errors[d]='Enter the recorded date to support overnight procedures.';
   }
   const start=srhDateMinutes(values.srhOtStartDate,values.srhOtStartTime),end=srhDateMinutes(values.srhOtEndDate,values.srhOtEndTime);
   if(end!==null&&start===null)errors.srhOtStartDate='A documented OT end requires the recorded start date and time.';
   if(start!==null&&end!==null&&end<start)errors.srhOtEndTime='OT end must not precede OT start.';
 }
 if(register.srhKind==='observation'&&validDate(values.srhFollowupPlan)&&validDate(values.c2)&&values.srhFollowupPlan<values.c2)errors.srhFollowupPlan='Follow-up plan cannot precede the visit.';
 for(const id of ['srhAncRef','srhAdmissionRef','srhDeliveryRef','srhOtRef','srhPreOpRef'])if(values[id]){
   const raw=String(values[id]);
   if(!/^\d{1,15}$/.test(raw)||Number(raw)<1||!Number.isSafeInteger(Number(raw)))errors[id]='Enter the positive register serial from the saved receipt.';
   else values[id]=String(Number(raw));
 }
}

function srhReferenceRules(register){
 const targets={srhAncRef:'SRH ANC',srhDeliveryRef:'SRH Normal Delivery',srhAdmissionRef:'SRH Maternity Admission',srhOtRef:'SRH OT',srhPreOpRef:'SRH Pre-Operative'};
 return Object.fromEntries(Object.entries(targets).filter(([field])=>fieldsFor(register).some(f=>f.id===field)));
}
function srhReferenceIssue(register,field,visit,prior){
 if(!prior||!patientIdValid(prior.patient))return 'Referenced register serial is unavailable or is not linked to a verified patient.';
 if(differentIdentity(visit,prior))return 'Patient identity differs from the referenced clinical encounter.';
 const date=visit.srhEventDate||visit.date, before=prior.srhEventDate||prior.date;
 if(register.srhKind==='referral-in'&&field==='srhAdmissionRef'){
   if(date>before||date===before&&visit.time&&prior.time&&visit.time>prior.time)return 'Incoming referral cannot be after the referenced maternity admission.';
 }else if(date<before||date===before&&visit.time&&prior.time&&visit.time<prior.time)return 'This encounter cannot precede the referenced encounter.';
 if(field==='srhDeliveryRef'&&visit.srhDeliveryDate&&prior.srhDeliveryDate&&visit.srhDeliveryDate!==prior.srhDeliveryDate)return 'Recorded delivery date differs from the linked delivery register.';
 return null;
}
