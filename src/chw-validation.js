// CHW assessment and referral checks apply identically online, offline, bulk
// and server. No health diagnosis or vulnerability classification is inferred.
function chwAgeYears(values,dobValid,date){
 if(dobValid&&validDate(values.dob)&&validDate(date))return Number(ageFromBirth(values.dob,date,'years'));
 const m=/^(\d+) (years|months|days)$/.exec(String(values.c4||''));if(!m)return null;
 if(m[2]==='years')return Number(m[1]);if(m[2]==='months')return Math.floor(Number(m[1])/12);
 return validDate(date)?Number(ageFromBirth(birthFromAge(Number(m[1]),date,'days'),date,'years')):Math.floor(Number(m[1])/365.25);
}
function chwCodes(value){return String(value||'').split(';').map(v=>v.trim()).filter(Boolean);}
function chwCalculate(field,values,dobValid,date){
 const age=chwAgeYears(values,dobValid,date);
 switch(field.calculation){
  case 'chwAgeBand':return age===null?'':age<18?'0–17':'18+';
  case 'chwUnder18':return age===null?'':age<18?1:0;
  case 'chwAdult':return age===null?'':age>=18?1:0;
  case 'chwAdolescent':return age===null?'':age>=10&&age<=19?1:0;
  case 'chwGDP':return values.c5==='GDP'?1:0;
  case 'chwANC':return chwCodes(values.chwMaternal).includes('ANC (Antenatal care)')?1:chwCodes(values.chwMaternal).includes('Not assessed / unknown')?'':0;
  case 'chwPNC':return chwCodes(values.chwMaternal).includes('PNC / Lactating (Postnatal care)')?1:chwCodes(values.chwMaternal).includes('Not assessed / unknown')?'':0;
  case 'chwServiceCount':return new Set(chwCodes(values.chwServices)).size;
  default:return undefined;
 }
}
function chwRowValidation(register,input,values,errors,warnings,dobValid,serviceDate,today){
 if(register.department!=='chw')return;
 if(!['Documented consent','Program-authorized record'].includes(values.chwPermission))errors.chwPermission='Identifiable collection requires documented permission or an approved program basis; do not invent permission.';
 const domains=chwCodes(values.chwPwdDomains),ncd=chwCodes(values.chwNcdTypes),maternal=chwCodes(values.chwMaternal);
 if(maternal.length>1&&maternal.some(v=>['Neither / not applicable','Not assessed / unknown'].includes(v)))errors.chwMaternal='Choose the documented ANC/PNC status or a single not-applicable/unknown category.';
 if(domains.includes('Not documented')&&domains.length>1)errors.chwPwdDomains='Not documented cannot be combined with a recorded domain.';
 if(ncd.includes('Type not documented')&&ncd.length>1)errors.chwNcdTypes='Select the actual known type(s) or Type not documented, not both.';
 if(values.chwHouseholdReference&&[values.c6,values.c7,values.hostNid,values.hostBirthRegistration,values.patientId].some(v=>v&&clinicalKey(v)===clinicalKey(values.chwHouseholdReference)))errors.chwHouseholdReference='This separate household reference duplicates an existing FCN or individual ID. Clear the duplicate.';
 if(values.chwHouseholdNo&&[values.c11,values.hostHolding].some(v=>v&&clinicalKey(v)===clinicalKey(values.chwHouseholdNo)))errors.chwHouseholdNo='The household number is already recorded in the address / holding field.';
 if(values.chwHouseholdReference&&!values.chwHouseholdType)errors.chwHouseholdType='Document the type of household reference.';
 if(values.chwAction==='Referral follow-up'){
  if(values.c8!=='FC')errors.c8='Referral follow-up must be an existing participant follow-up (FC).';
  if(!values.patientId)errors.patientId='Link the verified earlier CHW participant ID.';
  if(!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(String(values.chwPreviousReferral||'')))errors.chwPreviousReferral='Use the actual earlier CHW referral receipt.';
  if(values.chwReceivedDate&&validDate(serviceDate)&&values.chwReceivedDate>serviceDate)errors.chwReceivedDate='Verified completion cannot be later than the current follow-up date.';
 }
 if(values.chwReferralIssued==='Yes'&&!chwCodes(values.chwServices).length)errors.chwServices='Select at least one actual referral service.';
 if(values.chwSpecificNeed==='Yes'&&!chwCodes(values.chwNeedTypes).length)errors.chwNeedTypes='Document the actual identified specific need category.';
 if(values.chwReferralIssued!=='Yes'){values.chwServiceCount=0;}
 if(maternal.some(v=>['ANC (Antenatal care)','PNC / Lactating (Postnatal care)'].includes(v))&&chwAgeYears(values,dobValid,serviceDate)!==null&&chwAgeYears(values,dobValid,serviceDate)<10)warnings.push('Review the documented maternal/lactating status and age. Do not infer or change a clinical record automatically.');
}
function chwReferralIssue(visit,index){
 if(!visit.chwPreviousReferral)return null;
 const original=index.receipts.get(visit.chwPreviousReferral);
 if(!original||original.tab!=='CHW Outreach and Referral'||original.visit.chwReferralIssued!=='Yes')return {chwPreviousReferral:'Original CHW receipt must be a saved referral-issued encounter.'};
 if(!visit.patient||original.visit.patient!==visit.patient)return {chwPreviousReferral:'Original referral belongs to a different participant ID.'};
 if(visit.date<original.visit.date||visit.chwReceivedDate&&visit.chwReceivedDate<original.visit.date)return {chwPreviousReferral:'Follow-up and verified service receipt cannot precede the original referral date.'};
 return null;
}
