function editableRecordFields(register) {
  return fieldsFor(register).filter(field => !field.fixed &&
    !['calculated', 'serial', 'patientId'].includes(field.type));
}

// Clinical definitions are immutable for the lifetime of this build. Reuse
// field projections and canonical option sets across repeated DQA checks.
const clinicalFieldCache=new WeakMap(),clinicalOptionCache=new WeakMap();
function fieldsFor(register) {
  let fields=clinicalFieldCache.get(register);
  if(!fields){fields=register.groups.flatMap(group=>group.fields);clinicalFieldCache.set(register,fields);}
  return fields;
}
function clinicalOptionAllowed(options,value){
  let values=clinicalOptionCache.get(options);
  if(!values){values=new Set(options.map(option=>option.value));clinicalOptionCache.set(options,values);}
  return values.has(value);
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function allowedAgeUnits(field){return field.ageUnit?[field.ageUnit]:field.ageUnits||['years','months'];}
function ageUnitMaximum(field,unit){return field.ageUnit?field.max:unit==='months'?125*12:unit==='days'?125*366:field.max;}
function ageFromBirth(dob, today, unit) {
  if(unit==='days')return String((Date.parse(today+'T00:00:00Z')-Date.parse(dob+'T00:00:00Z'))/86400000);
  const [year, month, day] = today.split('-').map(Number);
  const [birthYear, birthMonth, birthDay] = dob.split('-').map(Number);
  const months = (year - birthYear) * 12 + month - birthMonth;
  const age = unit === 'years' ? Math.floor(months / 12) : months;
  const matchingMonth = unit === 'months' || month === birthMonth;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return String(age - (matchingMonth && day < Math.min(birthDay, daysInMonth) ? 1 : 0));
}

function birthFromAge(age, today, unit) {
  if(unit==='days')return new Date(Date.parse(today+'T00:00:00Z')-Number(age)*86400000).toISOString().slice(0,10);
  const [year, month, day] = today.split('-').map(Number);
  const target = new Date(Date.UTC(year, month - 1 - Number(age) * (unit === 'years' ? 12 : 1), 1));
  const monthEnd = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, monthEnd));
  return target.toISOString().slice(0, 10);
}

// A clinician-recorded EDD is the 40-week reference date. Completed weeks
// alone do not establish the exact day of gestation or a confirmed EDD.
function pregnancyTiming(serviceDate, recordedEdd, completedWeeks) {
  if (!validDate(serviceDate)) return null;
  const dayMs=86400000, start=Date.parse(serviceDate+'T00:00:00Z');
  const iso=t=>new Date(t).toISOString().slice(0,10);
  if (recordedEdd) {
    if (!validDate(recordedEdd)) return null;
    const days=280+(start-Date.parse(recordedEdd+'T00:00:00Z'))/dayMs;
    if (days<0||days>=43*7) return {invalid:true};
    return {weeks:Math.floor(days/7),days:days%7};
  }
  const raw=String(completedWeeks??'').trim();
  if(!/^\d+$/.test(raw)||Number(raw)>42)return null;
  const remaining=280-Number(raw)*7;
  // With whole weeks alone the gestational day is unknown (0–6).
  return {earliest:iso(start+(remaining-6)*dayMs),latest:iso(start+remaining*dayMs)};
}

function patientIdValid(value) {
  return typeof value === 'string' && /^PHD-(?:[A-Z0-9]{10}|[A-F0-9]{32})$/.test(value);
}

function patientSearchPrefix(value) {
  const text = value.trim().toUpperCase();
  if (text === 'PHD') return '';
  const suffix = text.replace(/^PHD-/, '');
  return /^[A-Z0-9]{3,32}$/.test(suffix) ? 'PHD-' + suffix : '';
}

function sexOptions(age, unit, serviceDate) {
  if (age === '' || age == null || !/^\d+(?:\.0+)?$/.test(String(age)) ||
      !['years', 'months','days'].includes(unit)) return [];
  const adult = unit==='days'?(validDate(serviceDate)?Number(ageFromBirth(birthFromAge(age,serviceDate,'days'),serviceDate,'years'))>=19:Number(age)>=Math.ceil(365.25*19)):Number(age)>=(unit==='years'?19:228);
  return schema.options.sex.filter(option => (adult ? ['Male', 'Female', 'GDP'] : ['Boy', 'Girl', 'GDP']).includes(option.value));
}

function matchesConditional(field,parentValue){return field.whenContains?String(parentValue||'').split(';').some(value=>value.trim().toLowerCase()===field.whenContains.toLowerCase()):parentValue===conditionalValue(field);}
function recordConditionActive(register,field,input){
  if(!field.when)return true;
  const parent=fieldsFor(register).find(f=>f.id===field.when);
  return (!parent?.when||recordConditionActive(register,parent,input))&&matchesConditional(field,input[field.when]);
}
function conditionalValue(field) {
  return field.whenValue || 'Yes';
}

function workbookAgeCategory(years) {
  if (years < 5) return '';
  if (years < 10) return '5-9Y';
  if (years < 15) return '10-14Y';
  if (years < 18) return '15-17Y';
  if (years < 20) return '18-19Y';
  if (years < 51) return '20-50Y';
  return years < 60 ? '51-59Y' : '60+Y';
}

function applyRegisterCalculations(register, values, errors, dobValid, serviceDate) {
  for (const field of fieldsFor(register)) {
    if (!field.calculation || field.derivedFrom.some(id => errors[id] || values[id] === '' || values[id] == null)) continue;
    const input = values[field.derivedFrom[0]];
    const number = parseFloat(input);
    if(field.calculation.startsWith('scanu')){
      const output=scanuCalculate(field,values,errors,dobValid,serviceDate);
      if(output!==undefined)values[field.id]=output;
      continue;
    }
    if(field.calculation.startsWith('chw')){const output=chwCalculate(field,values,dobValid,serviceDate);if(output!==undefined)values[field.id]=output;continue;}
    if(field.calculation.startsWith('rehab')){
      const output=rehabCalculate(field,values,dobValid,serviceDate);
      if(output!==undefined)values[field.id]=output;
      continue;
    }
    if(field.calculation.startsWith('epi')){
      const output=epiCalculate(field,values,dobValid,serviceDate);
      if(output!==undefined)values[field.id]=output;
      continue;
    }
    if(field.calculation.startsWith('srh')){
      const output=srhCalculated(field,register,values,errors,dobValid,serviceDate);
      if(output!==undefined)values[field.id]=output;
      continue;
    }
    if(field.calculation.startsWith('ipd')){
      const output=ipdCalculate(field,values,errors,dobValid,serviceDate);
      if(output!==undefined)values[field.id]=output;
      continue;
    }
    switch (field.calculation) {
      case 'emergencyAgeBand': {
        const months = number * (String(input).endsWith(' years') ? 12 : 1);
        values[field.id] = months < 6 ? '0–5 months' : months < 12 ? '6–11 months' :
          months < 60 ? '12–59 months' : months < 120 ? '5–9 years' :
          months < 180 ? '10–14 years' : months < 216 ? '15–17 years' :
          months < 240 ? '18–19 years' : months < 612 ? '20–50 years' :
          months < 720 ? '51–59 years' : '60+ years';
        break;
      }
      case 'ageCategory': values[field.id] = workbookAgeCategory(number); break;
      case 'femaleAgeBand': values[field.id] = number < 18 ? 'Girl' : 'Female'; break;
      case 'childMuac':
      case 'maternalMuac': {
        const child = field.calculation === 'childMuac';
        if (number > 0) values[field.id] = number < (child ? 11.5 : 21) ? 'Severe Acute Malnutrition (SAM)' :
          number < (child ? 12.5 : 23) ? 'Moderate Acute Malnutrition (MAM)' :
          child ? 'Not Wasted' : 'Normal Nutritional Status';
        break;
      }
      case 'ageInMonthsAndDays': {
        if (!dobValid) break;
        const months = Number(ageFromBirth(values.dob, serviceDate, 'months'));
        const [year, month, day] = values.dob.split('-').map(Number);
        const start = new Date(Date.UTC(year, month - 1 + months, 1));
        const lastDay = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate();
        start.setUTCDate(Math.min(day, lastDay));
        const days = (Date.parse(serviceDate + 'T00:00:00Z') - start.getTime()) / 86400000;
        values[field.id] = months + ' months ' + days + ' days';
        break;
      }
    }
  }
}

function checkRecord(register, input, today) {
  const values = {};
  const errors = {};
  const warnings = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { values, errors: { record: 'Enter a valid record.' }, warnings };
  }
  const ageField = fieldsFor(register).find(field => field.id === register.ageField);
  const unit = ageField.ageUnit || input[register.ageField + 'unit'];
  const enteredServiceDate = register.serviceDateField && input[register.serviceDateField];
  const serviceDate = validDate(enteredServiceDate) && enteredServiceDate <= today ? enteredServiceDate : today;
  const suppliedDob = input.dobMode === 'age' ? '' : input.dob;
  const validDob = validDate(suppliedDob) && suppliedDob <= serviceDate;
  if (validDob && allowedAgeUnits(ageField).includes(unit)) {
    input = { ...input, [register.ageField]: ageFromBirth(suppliedDob, serviceDate, unit) };
  } else if (input.dobMode === 'age') {
    input = { ...input, dob: '' };
  }
  const location = register.clinicalLocation;
  const community = location && input[location.community];
  const inactiveLocations = community === 'RC' ? Object.values(location.host).filter(id => !Object.values(location.refugee).includes(id)) :
    community === 'HC' ? Object.values(location.refugee).filter(id => !Object.values(location.host).includes(id)) : [];
  const identity = register.clinicalIdentity;
  const idType = identity && input[identity.hostType];
  const activeHostId = idType === 'NID' ? identity.nid :
    idType === 'Birth registration' ? identity.birthRegistration : '';
  const inactiveIdentifiers = identity ? [
    ...(community === 'HC' && Object.prototype.hasOwnProperty.call(input, identity.hostType) ? [identity.progress, identity.fcn] : []),
    ...(community !== 'HC' ? [identity.holding] : []),
    ...[identity.hostType, identity.nid, identity.birthRegistration].filter(id =>
      community !== 'HC' || (id !== identity.hostType && id !== activeHostId))
  ] : [];
  if (community === 'HC' && activeHostId && !/^\d{1,30}$/.test(String(input[activeHostId] || '').trim())) {
    errors[activeHostId] = 'Enter the number using digits only.';
  }
  if (community === 'RC' && location.refugee.upazila && input[location.refugee.upazila] && typeof CAMP_UPAZILAS !== 'undefined') {
    const key = String(input[location.refugee.camp] || '').toLowerCase().replace(/[\s_-]+/g, '');
    const known = Object.keys(CAMP_UPAZILAS).find(upazila => CAMP_UPAZILAS[upazila].some(camp =>
      camp.toLowerCase().replace(/[\s_-]+/g, '') === key));
    if (known && known !== input[location.refugee.upazila]) errors[location.refugee.camp] = 'Choose a camp in the selected upazila.';
  }
  for (const field of fieldsFor(register)) {
    if (['calculated', 'serial'].includes(field.type) || inactiveLocations.includes(field.id) || inactiveIdentifiers.includes(field.id) || !srhActiveField(register,field,input)) continue;
    if(field.when&&!recordConditionActive(register,field,input))continue;
    if (['OPD', 'NCD'].includes(register.tab) && field.id === 'c14' && input.c13 !== 'Yes') {
      if (input.c13 === 'No') values.c14 = 'Not applicable';
      continue;
    }
    const raw = field.fixed ?? input[field.id] ?? '';
    if (typeof raw !== 'string') {
      errors[field.id] = 'Enter a valid value.';
      continue;
    }
    const value = raw.trim();
    values[field.id] = value;
    if (!value) {
      if ((field.required&&!field.facilityExtension) || (field.when && !field.whenValue)) errors[field.id] = 'This field is required.';
      continue;
    }
    if (value.length > (field.type === 'textarea' ? 2000 : 250)) {
      errors[field.id] = 'This entry is too long.';
    } else if (field.type === 'patientId') {
      values[field.id] = value.toUpperCase();
      if (!patientIdValid(values[field.id])) errors[field.id] = 'Enter a valid Dataverse Patient ID.';
    } else if (field.multiChoices) {
      const parts=value.split(';').map(part=>part.trim());
      const choices=parts.map(part=>field.multiChoices.find(choice=>choice.toLowerCase()===part.toLowerCase()));
      if(!choices.length||choices.some(part=>!part)||new Set(choices).size!==choices.length)errors[field.id]='Choose exact documented options once each; separate multiple items with semicolon.';
      else values[field.id]=choices.join('; ');
    } else if (field.type === 'select' && !clinicalOptionAllowed(schema.options[field.options],value)) {
      errors[field.id] = 'Choose an option from the list.';
    } else if (field.type === 'number' || field.type === 'age') {
      const number = Number(value);
      const max = field.type==='age'?ageUnitMaximum(field,unit):field.max;
      if (!/^\d+(\.\d+)?$/.test(value) || ((field.type === 'age' || field.integer) && !Number.isInteger(number)) || !Number.isFinite(number) || number < field.min || number > (max ?? 1000000)) {
        errors[field.id] = max === undefined ? 'Enter a valid non-negative number.' : 'Enter a number between ' + field.min + ' and ' + max + '.';
      } else if (field.type === 'age' && !allowedAgeUnits(field).includes(unit)) {
        errors[field.id] = 'Select an approved age unit.';
      } else {
        values[field.id] = field.type === 'age' ? number + ' ' + unit : number;
      }
    } else if (field.type === 'date') {
      if (!validDate(value)) {
        errors[field.id] = 'Enter a valid date.';
      } else if (field.past && value > today) {
        errors[field.id] = 'This date cannot be in the future.';
      }
    } else if (field.type === 'month' && !/^\d{4}-(?:0[1-9]|1[0-2])$/.test(value)) {
      errors[field.id] = 'Enter a valid reporting month.';
    } else if (field.type === 'time' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
      errors[field.id] = 'Enter a valid time.';
    }
  }
  const age = String(input[register.ageField] ?? '').trim();
  const sexField = fieldsFor(register).find(field => field.options === 'sex');
  if (sexField && values[sexField.id] && !errors[register.ageField] &&
      !sexOptions(age, unit,serviceDate).some(option => option.value === values[sexField.id])) {
    errors[sexField.id] = 'Choose a sex option that matches the patient’s age.';
  }
  if (register.serviceDateField && validDate(suppliedDob) && suppliedDob > serviceDate) {
    errors.dob = 'Date of birth cannot be after the service date.';
  }
  if (!register.sensitive && !validDob && values[register.ageField] && !errors[register.ageField] && !errors.dob) {
    values.dob = birthFromAge(age, serviceDate, unit);
    values.dobSource = 'Estimated from age';
  } else if (validDob) {
    values.dobSource = 'Reported';
  }
  const consultation = fieldsFor(register).find(field => field.options === 'consultation');
  const followUp = consultation && values[consultation.id] === 'FC' || register.department === 'iycf' && values.iycfServiceType === 'Follow-up';
  if (followUp && !values.patientId) {
    errors.patientId = 'Enter the Patient ID from an earlier visit for this follow-up.';
  }
  if (['OPD', 'NCD'].includes(register.tab)) {
    if (values.c13 === 'Yes' && (!values.c14 || values.c14 === 'Not applicable')) {
      errors.c14 = 'Choose the applicable disability type.';
    }
    const firstDisease = register.tab === 'OPD' ? 25 : 23;
    const codes = Array.from({length: 4}, (_, index) => values['c' + (firstDisease + index)])
      .filter(code => code && code !== 'Not Applicable');
    if (new Set(codes).size < codes.length) warnings.push('One or more disease codes repeat.');
    if (register.tab === 'OPD' && values.c4 && !errors.c4) {
      const months = Number(input.c4) * (input.c4unit === 'years' ? 12 : 1);
      if (months < 60 && !values.c19) warnings.push('Review the weight entry for this under-five patient.');
    }
  }
  if (register.tab==='IYCF - Pregnant Women' && values.expectedDelivery &&
      !errors.expectedDelivery && !errors[register.serviceDateField] && validDate(values[register.serviceDateField])) {
    const timing=pregnancyTiming(values[register.serviceDateField],values.expectedDelivery);
    if(timing?.invalid)errors.expectedDelivery='The recorded due date implies gestational age outside the register’s 0–42 completed weeks. Verify the clinical record.';
    else if(timing){values.pregnancyWeeks=timing.weeks;delete errors.pregnancyWeeks;}
  }
  if (register.tab === 'NCD' && !errors.c43 && !errors.c44 && values.c43 > 0 && values.c44 > 0) {
    values.c45 = Math.round(values.c43 / (values.c44 / 100) ** 2 * 10) / 10;
  }
  if (register.department === 'emergency') {
    if (values.c2 && values.emergencyFollowUpDate && values.emergencyFollowUpDate < values.c2) {
      errors.emergencyFollowUpDate = 'Follow-up date cannot be before the date of service.';
    }
    if (values.emergencyService === 'Emergency Referral' && values.emergencyReferralOut !== 'Yes') {
      errors.emergencyReferralOut = 'Confirm the onward referral for this service.';
    }
    if (values.c4 && !errors.c4) {
      const months = Number(age) * (unit === 'years' ? 12 : 1);
      if (months < 60 && !values.c19) warnings.push('Review the weight entry for this under-five patient.');
      if (months < 480 && values.emergencyCvdRisk !== '' && !errors.emergencyCvdRisk) {
        errors.emergencyCvdRisk = 'The register records CVD risk only for patients age 40 years or older.';
      }
    }
    const codes = ['c25','c26','c27','c28'].map(id=>values[id]).filter(code=>code&&code!=='Not Applicable');
    if (new Set(codes).size < codes.length) warnings.push('One or more disease codes repeat.');
  }
  const cvd=whoRiskAssessment(register,values,errors);
  if(cvd){
    for(const id of cvd.outputs){values[id]='';delete errors[id];}
    if(Object.keys(cvd.issues).length)Object.assign(errors,cvd.issues);
    else Object.assign(values,cvd.scores);
    if(Object.prototype.hasOwnProperty.call(values,'cvdChoice')||fieldsFor(register).some(f=>f.id==='cvdChoice')){
      values.cvdChoice=cvd.nonlab?'Yes':'Not Applicable';
    }
  } else if(values.cvdMethod==='Not assessed'){
    const ids=whoRiskFields(register);
    if(ids)for(const id of [ids.lab,ids.nonlab,ids.single].filter(Boolean)){values[id]='';delete errors[id];}
    if(fieldsFor(register).some(f=>f.id==='cvdChoice'))values.cvdChoice='Not Applicable';
  }
  if (register.tab === 'Hep-C') {
    let previous = values.c2;
    for (let index = 25; index <= 32; index++) {
      const id = 'c' + index;
      if (!values[id] || errors[id]) continue;
      if (previous && values[id] < previous) errors[id] = 'Use a date on or after the previous recorded milestone.';
      previous = values[id];
    }
  }
  ipdRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today);
  srhRowValidation(register,input,values,errors,warnings,today);
  epiRowValidation(register,input,values,errors,warnings,validDob,serviceDate);
  labRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today);
  scanuRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today);
  rehabRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today);
  labExtraRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today);
  if(register.department==='chw')chwRowValidation(register,input,values,errors,warnings,validDob,serviceDate,today);
  if(typeof donorCoverageCheck==='function'){
    donorCoverageCheck(register,input,errors,today); // reject tampered inactive inputs before normalization
    donorCoverageCheck(register,values,errors,today);
  }
  for(const field of fieldsFor(register).filter(f=>f.calculation==='serviceFacilityMirror'))
    values[field.id]=values.serviceFacility||'';
  if (register.serviceDateField) {
    if (!errors[register.serviceDateField] && validDate(values[register.serviceDateField])) {
      if (fieldsFor(register).some(f=>f.id==='reportingMonth') || !values.reportingMonth && !errors.reportingMonth) {
        values.reportingMonth=values[register.serviceDateField].slice(0,7);
        delete errors.reportingMonth;
      }
    }
    applyRegisterCalculations(register, values, errors, validDob, serviceDate);
  }
  return { values, errors, warnings };
}
