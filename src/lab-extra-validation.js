// Documented laboratory data checks only; never derive diagnostic results.
function labExtraRowValidation(register,input,values,errors,warnings,dobValid,serviceDate,today){
 if(!register.labExtraKind)return;
 const kind=register.labExtraKind;
 for(const id of ['labRegistrationId','labPreSampleId','labSampleId','labCaseId']){
  if(values[id]&&!labIdentifierValid(values[id]))errors[id]='Enter the exact documented identifier (no placeholder or spreadsheet scientific notation).';
 }
 if(kind==='general'){
  if(values.labReportDelivery==='Done'&&!values.labExtraResult)errors.labExtraResult='A report is marked delivered. Record the documented result, or correct the delivery status.';
  if(values.labReportDelivery==='Done'&&/^(?:pending|unknown|not done|not given|not documented|n\/a)$/i.test(values.labExtraResult||''))errors.labExtraResult='The delivered report is marked pending or unavailable. Confirm the documented result and delivery status.';
  if(values.labPlateletCount&&values.labTestName&&!['CBC','Other'].includes(values.labTestName))warnings.push('A separate platelet count is recorded alongside this test. Confirm it against the source report; do not assume a unit or interpret the value.');
  const age=String(values.c4||''),n=parseFloat(age);
  if(!errors.c4&&age&&Number.isFinite(n)){
   if(validDate(values.dob)&&validDate(serviceDate))values.labUnderFive=Number(ageFromBirth(values.dob,serviceDate,'years'))<5?'Yes':'No';
   else if(age.endsWith(' years'))values.labUnderFive=n<5?'Yes':'No';
   else if(age.endsWith(' months'))values.labUnderFive=n<60?'Yes':'No';
   else if(age.endsWith(' days')&&validDate(serviceDate)){
    const estimated=new Date(Date.parse(serviceDate+'T00:00:00Z')-n*86400000);
    if(Number.isFinite(estimated.getTime()))values.labUnderFive=Number(ageFromBirth(estimated.toISOString().slice(0,10),serviceDate,'years'))<5?'Yes':'No';
   }
  }
 }
 for(const id of ['labCollectionDate','labSentDate']){
  if(validDate(values[id])&&dobValid&&validDate(values.dob)&&values[id]<values.dob)errors[id]='Specimen date cannot precede the reported date of birth.';
 }
 if(validDate(values.labCollectionDate)&&validDate(values.labSentDate)&&values.labSentDate<values.labCollectionDate)
  errors.labSentDate='Sample cannot be sent before collection.';
 if(validDate(values.labCollectionDate)&&validDate(serviceDate)&&values.labCollectionDate>serviceDate)
  warnings.push('The recorded specimen collection date is after the register date. Confirm the original registration and specimen dates.');
 if(kind==='cholera'&&values.labCholeraRdtResult&&values.labCholeraRdtResult!=='Positive')errors.labCholeraRdtResult='This source register requires a documented positive rapid diagnostic test result; use General Laboratory Test Register for another result.';
}
