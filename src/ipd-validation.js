// Deterministic IPD register calculations and row validation.
// No diagnosis, treatment, lab threshold, or undocumented clinical conclusion is inferred.
function ipdMonthsAtService(values, dobValid, serviceDate) {
  if (dobValid && validDate(values.dob) && validDate(serviceDate)) return Number(ageFromBirth(values.dob,serviceDate,'months'));
  const m=/^(\d+) (years|months)$/.exec(String(values.c4||''));
  return m?Number(m[1])*(m[2]==='years'?12:1):null;
}
function ipdDetailedBand(months){
  if(months===null)return '';
  return months<6?'0-5M':months<12?'6-11M':months<60?'12-59M':months<120?'5-9Y':
    months<180?'10-14Y':months<216?'15-17Y':months<240?'18-19Y':months<612?'20-50Y':months<720?'51-59Y':'60+Y';
}
function ipdDateMinutes(day,time){
  if(!validDate(day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time||''))return null;
  return Date.parse(day+'T'+time+':00Z')/60000;
}
function ipdDays(start,end){
  if(!validDate(start)||!validDate(end)||end<start)return null;
  return (Date.parse(end+'T00:00:00Z')-Date.parse(start+'T00:00:00Z'))/86400000;
}
function ipdNumberPresent(v){return v!==''&&v!=null;}
function ipdCalculate(field,values,errors,dobValid,serviceDate){
  const m=ipdMonthsAtService(values,dobValid,serviceDate);
  switch(field.calculation){
    case 'ipdNewFlag':return values.ipdAdmissionType==='New'?1:0;
    case 'ipdRevisitFlag':return values.ipdAdmissionType==='Revisit'?1:0;
    case 'ipdAgeCategory':return ipdDetailedBand(m);
    case 'ipdUnder5':return m===null?'':Number(m<60);
    case 'ipd5To17':return m===null?'':Number(m>=60&&m<216);
    case 'ipd18Plus':return m===null?'':Number(m>=216);
    case 'ipdRefugee':return Number(values.c9==='RC');
    case 'ipdHost':return Number(values.c9==='HC');
    case 'ipdChildPwd':return m===null?'':m<216||values.ipdDisability==='Yes'?1:values.ipdDisability==='No'?0:'';
    case 'ipdMuacMm':return Math.round(Number(values.ipdMuacValue)*(values.ipdMuacUnit==='cm'?10:1)*100)/100;
    case 'ipdLengthStay':return ipdDays(values.c2,values.ipdExitDate)??'';
    case 'ipdObservationMinutes':{
      const start=ipdDateMinutes(values.c2,values.ipdObservationInTime),end=ipdDateMinutes(values.ipdObservationOutDate,values.ipdObservationOutTime);
      return start===null||end===null||end<start?'':end-start;
    }
    default:return undefined;
  }
}
function ipdRelationshipRequired(register,values){
  return register.ipdKind==='referral-out'&&values.ipdSourceDepartment==='IPD'||
    register.ipdKind==='ecg'&&values.ipdEcgDepartment==='IPD';
}
function ipdRowValidation(register,input,values,errors,warnings,dobValid,serviceDate,today){
  if(register.department!=='ipd')return;
  // Whole-year age zero cannot distinguish the two source infant age groups.
  if(!dobValid&&values.c4==='0 years'&&!errors.c4)errors.c4='Enter completed age in months for infants under one year, or the reported date of birth.';
  if(values.ipdAdmissionRef){
    const raw=String(values.ipdAdmissionRef);
    if(!/^\d{1,15}$/.test(raw)||Number(raw)<1||!Number.isSafeInteger(Number(raw)))
      errors.ipdAdmissionRef='Enter the positive IPD Register serial number from the saved admission receipt.';
    else values.ipdAdmissionRef=String(Number(raw));
  }
  if(ipdRelationshipRequired(register,values)&&!values.ipdAdmissionRef)errors.ipdAdmissionRef='Link the existing IPD admission serial for an inpatient encounter.';
  if(values.ipdReferralNumber&&(!/^[\p{L}\p{N}#][\p{L}\p{N} #()._\/-]{0,79}$/u.test(values.ipdReferralNumber)||/^(?:na|n\/a|none|unknown|0+)$/i.test(values.ipdReferralNumber)))
    errors.ipdReferralNumber='Enter the actual referral form number, or select No if unavailable.';
  if(values.ipdAttendantPhone){
    const p=values.ipdAttendantPhone,digits=p.replace(/\D/g,'');
    if(!/^\+?[\d ()-]+$/.test(p)||digits.length<7||digits.length>15)errors.ipdAttendantPhone='Enter a valid contact number including country code if applicable, or leave blank.';
  }
  if(register.ipdKind==='admission'){
    // Revisit is linked to an earlier patient encounter via the common identity engine.
    if(values.ipdAdmissionType==='Revisit'&&!values.patientId)
      errors.patientId='Use the existing Patient ID or verified individual identifier for a revisit.';
    if(ipdNumberPresent(values.ipdMuacValue)){
      if(!(values.ipdMuacValue>0))errors.ipdMuacValue='MUAC must be a positive measured value, or leave it blank.';
      if(!values.ipdMuacUnit)errors.ipdMuacUnit='Choose the recorded MUAC unit (mm or cm).';
      if(values.ipdMuacUnit==='cm'&&values.ipdMuacValue>100)errors.ipdMuacValue='Check the measurement and selected unit.';
    }else if(values.ipdMuacUnit)errors.ipdMuacValue='Enter the measurement or clear its unit.';
    if(ipdNumberPresent(values.ipdHb)){
      if(!(values.ipdHb>0))errors.ipdHb='Enter a positive measured Hb value, or leave blank if not documented.';
      if(!values.ipdHbUnit)errors.ipdHbUnit='Choose the unit documented by the laboratory.';
    }else if(values.ipdHbUnit)errors.ipdHb='Enter the measured Hb value or clear the unit.';
    if(values.ipdRdtType&&(!values.ipdRdt||['Not done','Not applicable'].includes(values.ipdRdt)))errors.ipdRdt='Record the RDT result or clear the assay type.';
    if(values.ipdExitRecorded==='Yes'){
      if(validDate(values.c2)&&validDate(values.ipdExitDate)&&values.ipdExitDate<values.c2)errors.ipdExitDate='Exit date cannot be before admission date.';
      const start=ipdDateMinutes(values.c2,values.ipdAdmissionTime),end=ipdDateMinutes(values.ipdExitDate,values.ipdExitTime);
      if(start!==null&&end!==null&&end<start)errors.ipdExitTime='Exit time cannot be before admission time.';
      if(values.ipdExitReason==='Referred'&&values.ipdReferralMade!=='Yes')errors.ipdReferralMade='A referred exit requires the referral reason and destination.';
    }
    if(['Positive','Negative','Indeterminate'].includes(values.ipdPregnancyTest)&&['Male','Boy'].includes(values.c5))
      warnings.push('Verify the documented pregnancy test result and patient record. Do not infer a test result from sex.');
  }
  if(register.ipdKind==='observation'&&values.ipdObservationComplete==='Yes'){
    const start=ipdDateMinutes(values.c2,values.ipdObservationInTime),end=ipdDateMinutes(values.ipdObservationOutDate,values.ipdObservationOutTime);
    if(start!==null&&end!==null&&end<start)errors.ipdObservationOutTime='Observation end must be on or after the recorded start date and time.';
  }
  if(register.ipdKind==='referral-out'&&values.ipdRhuSent==='Yes'&&values.ipdReferralDestination&&!/rhu|rohingya|cox.?s bazar/i.test(values.ipdReferralDestination))
    warnings.push('RHU referral is selected. Confirm the recorded receiving facility and RHU status.');
  // Dates, times, quantities, controlled options, conditional requirements and
  // out-of-scope values are independently checked by the shared entry validator.
}
function ipdEpisodesOverlap(a,b){
  if(!a.date||!b.date)return false;
  const aEnd=a.ipdExitDate||'9999-12-31',bEnd=b.ipdExitDate||'9999-12-31';
  if(a.date>bEnd||b.date>aEnd)return false;
  if(a.date===b.date&&aEnd===a.date&&bEnd===b.date&&a.time&&a.ipdExitTime&&b.time&&b.ipdExitTime)
    return a.time<b.ipdExitTime&&b.time<a.ipdExitTime;
  // Same-day discharge and later readmission require actual times if available;
  // one open admission ending on the same day is not assumed to overlap.
  if(aEnd===b.date&&aEnd!=='9999-12-31')return Boolean(a.ipdExitTime&&b.time&&a.ipdExitTime>b.time);
  if(bEnd===a.date&&bEnd!=='9999-12-31')return Boolean(b.ipdExitTime&&a.time&&b.ipdExitTime>a.time);
  return true;
}
function ipdSameDayBoundary(a,b){
 return Boolean(a.ipdExitDate===b.date&&(!a.ipdExitTime||!b.time)||b.ipdExitDate===a.date&&(!b.ipdExitTime||!a.time));
}
function ipdReferenceIssue(register,visit,admission){
  if(!admission)return 'IPD admission serial not found. Save the admission first.';
  if(!patientIdValid(admission.patient))return 'The referenced admission is not linked to a Patient ID. Ask the administrator to review it.';
  if(differentIdentity(visit,admission))return 'Patient identity does not match the referenced IPD admission.';
  if(register.ipdKind==='referral-in'){
    if(visit.date>admission.date||visit.date===admission.date&&visit.time&&admission.time&&visit.time>admission.time)
      return 'Incoming referral must not be after the linked admission.';
    return null;
  }
  if(visit.date<admission.date||visit.date===admission.date&&visit.time&&admission.time&&visit.time<admission.time)
    return 'Encounter is before the linked admission.';
  if(admission.ipdExitDate&&(visit.date>admission.ipdExitDate||visit.date===admission.ipdExitDate&&visit.time&&admission.ipdExitTime&&visit.time>admission.ipdExitTime))
    return 'Encounter is after the linked admission exit.';
  const endDate=visit.ipdObservationOutDate,endTime=visit.ipdObservationOutTime;
  if(endDate&&admission.ipdExitDate&&(endDate>admission.ipdExitDate||endDate===admission.ipdExitDate&&endTime&&admission.ipdExitTime&&endTime>admission.ipdExitTime))
    return 'Observation end is after the linked admission exit.';
  return null;
}
