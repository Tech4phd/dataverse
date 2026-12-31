// Register data quality, not a vaccination prescription. Scheduled ages are
// advisory only: catch-up, campaigns and documented exceptions may differ.
const epiChildDoseIds=['epiBcg','epiPenta1','epiPenta2','epiPenta3','epiPcv1','epiPcv2','epiPcv3','epiOpv0','epiOpv1','epiOpv2','epiOpv3','epiIpv1','epiIpv2','epiMr1','epiMr2'];
const epiAdultDoseIds=['epiTd1','epiTd2','epiTd3','epiTd4','epiTd5'];
function epiAgeMonths(values,dobValid,serviceDate){
 return ipdMonthsAtService(values,dobValid,serviceDate);
}
function epiCalculate(field,values,dobValid,serviceDate){
 const child=values.epiBeneficiary==='Child Immunization',months=epiAgeMonths(values,dobValid,serviceDate);
 const ids=child?epiChildDoseIds:epiAdultDoseIds;
 switch(field.calculation){
 case 'epiChildAge':{
  if(!child||months===null)return '';
  if(!dobValid)return String(values.c4)+' (estimated; exact days unknown)';
  const [year,month,day]=values.dob.split('-').map(Number),start=new Date(Date.UTC(year,month-1+months,1));
  start.setUTCDate(Math.min(day,new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate()));
  return months+' months '+Math.round((Date.parse(serviceDate+'T00:00:00Z')-start.getTime())/86400000)+' days';
 }
 case 'epiAdultAge':return child||months===null?'':Math.floor(months/12);
 case 'epiReceived':return ids.filter(id=>values[id]==='1').length;
 case 'epiNotReceived':return ids.filter(id=>values[id]==='0').length;
 case 'epiUnknown':return ids.filter(id=>!values[id]).length;
 case 'epiChildChecklist':{
  if(!child||months===null||(!dobValid&&String(values.c4).endsWith(' years'))||months<12||months>=14||values.epiScope!=='Verified cumulative vaccination history')return '';
  // Source requires 12–13 months and excludes MR2. This is the literal
  // source checklist, not a national fully-immunized clinical classification.
  const required=ids.filter(id=>id!=='epiMr2'), statuses=required.map(id=>values[id]);
  return statuses.some(v=>v==='0')?'No':statuses.every(v=>v==='1')?'Yes':'';
 }
 }
}
function epiRowValidation(register,input,values,errors,warnings,dobValid,serviceDate){
 if(register.department!=='epi')return;
 const child=values.epiBeneficiary==='Child Immunization',adult=values.epiBeneficiary==='Adolescents PLW 15–49 Years';
 const months=epiAgeMonths(values,dobValid,serviceDate);
 if(values.epiRegistration&&!/^[\p{L}\p{N}][\p{L}\p{N} ./_-]{0,79}$/u.test(values.epiRegistration))errors.epiRegistration='Enter the registration number exactly as documented.';
 if(/^(?:0+|na|n\/a|unknown|none)$/i.test(values.epiRegistration||'')||/^[+-]?\d+(\.\d+)?e[+-]?\d+$/i.test(values.epiRegistration||''))errors.epiRegistration='Use a valid unique registration number, not a placeholder or Excel scientific notation.';
 if(validDate(values.epiRegistrationDate)&&validDate(serviceDate)&&values.epiRegistrationDate>serviceDate)errors.epiRegistrationDate='Registration cannot be after the service date.';
 if(dobValid&&validDate(values.epiRegistrationDate)&&values.epiRegistrationDate<values.dob)errors.epiRegistrationDate='Registration cannot be before the reported date of birth.';
 if(months!==null&&child&&months>=60)errors.epiBeneficiary='Child immunization section requires age under 5 years.';
 if(months!==null&&adult&&(months<180||months>=600))errors.epiBeneficiary='This source section is for adolescents and women aged 15–49 years.';
 if(adult&&values.c5&&!['Girl','Female'].includes(values.c5))errors.c5='This source section applies to female adolescents and women.';
 if(child&&values.c5&&!['Boy','Girl','Male','Female'].includes(values.c5))errors.c5='Select the documented sex.';
 if(!child&&!adult)return;
 const active=child?epiChildDoseIds:epiAdultDoseIds;
 if(values.epiMode==='Mark received doses only (unselected = not received)'){
   for(const id of active)if(!errors[id]&&!values[id])values[id]='0';
 }
 // Inapplicable fields are not counted. Leave unknown blank (not zero).
 if(values.epiScope==='Current service only'){
  for(const group of [['epiPenta1','epiPenta2','epiPenta3'],['epiPcv1','epiPcv2','epiPcv3'],['epiOpv0','epiOpv1','epiOpv2','epiOpv3'],['epiIpv1','epiIpv2'],['epiMr1','epiMr2'],epiAdultDoseIds])if(group.filter(id=>values[id]==='1').length>1)warnings.push('Multiple dose numbers of the same vaccine are marked received at this visit. Verify the service record and history scope.');
 }
 if(values.epiScope==='Verified cumulative vaccination history'){
  for(const group of [['epiPenta1','epiPenta2','epiPenta3'],['epiPcv1','epiPcv2','epiPcv3'],['epiOpv1','epiOpv2','epiOpv3'],['epiIpv1','epiIpv2'],['epiMr1','epiMr2'],epiAdultDoseIds]){
   if(!active.includes(group[0]))continue;
   for(let i=1;i<group.length;i++)if(values[group[i]]==='1'&&group.slice(0,i).some(id=>values[id]!=='1')){
    warnings.push('Cumulative history: '+group[i].replace('epi','')+' is recorded as received but an earlier dose is not confirmed. Verify the source; do not invent earlier doses.');break;
   }
  }
 }
 // WHO Bangladesh routine schedule (2024 profile; campaign/catch-up exceptions).
 // Only flag markedly early recorded routine-dose timing, never block a valid exception.
 if(dobValid&&validDate(serviceDate)&&child){
  const days=(Date.parse(serviceDate+'T00:00:00Z')-Date.parse(values.dob+'T00:00:00Z'))/86400000;
  const scheduled={epiPenta1:42,epiPenta2:70,epiPenta3:98,epiPcv1:42,epiPcv2:70,epiPcv3:98,epiOpv1:42,epiOpv2:70,epiOpv3:98,epiIpv1:42,epiIpv2:98};
  for(const [id,min] of Object.entries(scheduled))if(values[id]==='1'&&days<min)warnings.push('Check '+id.replace('epi','')+' against documented age and vaccine record (earlier than routine schedule).');
  if((values.epiMr1==='1'&&months<9)||(values.epiMr2==='1'&&months<15))warnings.push('MR dose recorded before routine scheduled age. Verify campaign/catch-up documentation; this is not a clinical eligibility decision.');
 }
 if(values.epiNonVaccination&&!values.epiReason)errors.epiReason='Record the documented reason or clear the reason category.';
 if(values.epiScope==='Current service only'&&values.epiNonVaccination==='No vaccination given'&&active.some(id=>values[id]==='1'))errors.epiNonVaccination='A dose is marked received. Verify the non-vaccination category.';
 if(values.epiScope==='Current service only'&&active.every(id=>values[id]==='0')&&!values.epiReason)errors.epiReason='No vaccine received at this visit. Document the reason (e.g. screening-only visit).';
}
