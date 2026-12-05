const schema = {"registers":[{"tab":"OPD","title":"Outpatient department","description":"Consultations, examinations and treatment","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"text","required":true},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient name","type":"text","required":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Type of Community","type":"select","options":"community"},{"id":"c10","label":"Sub-block/ Village","type":"text"},{"id":"c11","label":"Houshold Number/ Union","type":"text"}]},{"title":"Assessment","fields":[{"id":"c12","label":"Camp/Upazila","type":"text"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability"},{"id":"c15","label":"BP / MUAC (mm)","type":"text"},{"id":"c16","label":"Respiratory Rate","type":"number","min":0},{"id":"c17","label":"Pulse Rate","type":"number","min":0},{"id":"c18","label":"Temp","type":"number","min":0},{"id":"c19","label":"Under-5 Weight(kg)","type":"number","min":0},{"id":"c20","label":"Chief complaint","type":"textarea"},{"id":"c21","label":"Past/ Family History","type":"textarea"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"}]},{"title":"Diagnosis and care","fields":[{"id":"c23","label":"Primary Diagnosis","type":"text"},{"id":"c24","label":"Secondary Diagnosis","type":"text"},{"id":"c25","label":"Disease-01","type":"select","options":"disease"},{"id":"c26","label":"Disease-02","type":"select","options":"disease"},{"id":"c27","label":"Disease-03","type":"select","options":"disease"},{"id":"c28","label":"Disease-04","type":"select","options":"disease"},{"id":"c29","label":"CVD Risk Percentage (Non Lab Based)","type":"number","min":0,"max":100},{"id":"c30","label":"Medication","type":"textarea"},{"id":"c31","label":"Follow up outcome/Date","type":"textarea"},{"id":"c32","label":"Clinician on that date","type":"text"},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"text"},{"id":"c35","label":"Remarks","type":"textarea"}]}]},{"tab":"NCD","title":"Noncommunicable diseases","description":"Assessments, counselling and follow-up","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"text","required":true},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient name","type":"text","required":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Type of Community","type":"select","options":"community"},{"id":"c10","label":"Sub-block/Village","type":"text"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"c12","label":"Camp/ Upazila","type":"text"}]},{"title":"Assessment","fields":[{"id":"c13","label":"Person with Disability","type":"select","options":"yesno"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability"},{"id":"c15","label":"BP","type":"text"},{"id":"c16","label":"RR","type":"number","min":0},{"id":"c17","label":"PR","type":"number","min":0},{"id":"c18","label":"Temp","type":"number","min":0},{"id":"c19","label":"Patient Complaint","type":"textarea"},{"id":"c20","label":"Past/ Family History","type":"textarea"},{"id":"c21","label":"Lab Investigation/ Examination findings","type":"textarea"}]},{"title":"Diagnosis and risk","fields":[{"id":"c22","label":"Primary Diagnosis","type":"text"},{"id":"c23","label":"Disease-01","type":"select","options":"ncd"},{"id":"c24","label":"Disease-02","type":"select","options":"ncd"},{"id":"c25","label":"Disease-03","type":"select","options":"ncd"},{"id":"c26","label":"Disease-04","type":"select","options":"ncd"},{"id":"c27","label":"CVD Risk Percentage          (Lab Based)","type":"number","min":0,"max":100},{"id":"c28","label":"CVD Risk Percentage          (Non Lab Based)","type":"number","min":0,"max":100}]},{"title":"Follow-up and treatment","fields":[{"id":"c29","label":"Lifestyle counselling provided","type":"select","options":"binary"},{"id":"c30","label":"Follow-up RBS (mmol/L)","type":"number","min":0},{"id":"c31","label":"Stopped tobacco","type":"select","options":"binary"},{"id":"c32","label":"Medication taken yesterday","type":"select","options":"binary"},{"id":"c33","label":"Change in medication","type":"select","options":"binary"},{"id":"c34","label":"Uninterrupted NCD treatment","type":"select","options":"binary"},{"id":"c35","label":"Medication","type":"textarea"},{"id":"c36","label":"Follow-up outcome / date","type":"textarea"},{"id":"c37","label":"Clinician on that date","type":"text"},{"id":"c38","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c39","label":"Registrar","type":"text"},{"id":"c40","label":"Remarks","type":"textarea"}]},{"title":"Lifestyle and measurements","fields":[{"id":"c41","label":"Current use of Tobacco","type":"select","options":"tobacco"},{"id":"c42","label":"Current Use of Added Salt","type":"select","options":"binary"},{"id":"c43","label":"Weight (kg)","type":"number","min":0},{"id":"c44","label":"Height (cm)","type":"number","min":0},{"id":"c45","label":"BMI (kg/m²)","type":"calculated","min":0},{"id":"c46","label":"Assessment RBS (mmol/L)","type":"number","min":0},{"id":"c47","label":"Serum creatinine (mg/dL)","type":"number","min":0}]}]},{"tab":"Referred In","title":"Referred in","description":"Incoming referrals and services received","groups":[{"title":"Referral and identity","fields":[{"id":"c1","label":"Register serial number","type":"text","required":true},{"id":"c2","label":"Client ID / referral form number","type":"text"},{"id":"c3","label":"Date","type":"date","required":true,"past":true},{"id":"c4","label":"Time","type":"time"},{"id":"c5","label":"Name Of Patient","type":"text","required":true},{"id":"c6","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c7","label":"Sex","type":"select","options":"sex","required":true},{"id":"c8","label":"Contact (Number)","type":"text"},{"id":"c9","label":"Sub-block/ Village","type":"text"},{"id":"c10","label":"Houshold Number/ Union","type":"text"},{"id":"c11","label":"Camp/Upazila","type":"text"}]},{"title":"Receiving details","fields":[{"id":"c12","label":"Diagnosis at Initiating Facility","type":"text"},{"id":"c13","label":"Summary of Service Received at Initiating Facility","type":"textarea"},{"id":"c14","label":"Referred From","type":"text","required":true}]}]},{"tab":"Referred Out","title":"Referred out","description":"Outgoing referrals and follow-up outcomes","groups":[{"title":"Referral and identity","fields":[{"id":"c1","label":"Register serial number","type":"text","required":true},{"id":"c2","label":"Number on Referral Form","type":"text"},{"id":"c3","label":"OPD Register Serial","type":"text"},{"id":"c4","label":"Date","type":"date","required":true,"past":true},{"id":"c5","label":"Time","type":"time"},{"id":"c6","label":"Name","type":"text","required":true},{"id":"c7","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c8","label":"Sex","type":"select","options":"sex","required":true},{"id":"c9","label":"Sub-block/ Village","type":"text"},{"id":"c10","label":"Houshold Number/ Union","type":"text"},{"id":"c11","label":"Camp/ Upazila","type":"text"}]},{"title":"Transfer and follow-up","fields":[{"id":"c12","label":"Patient Complaint","type":"textarea"},{"id":"c13","label":"Name of Attendents & Contact Number","type":"text"},{"id":"c14","label":"Reason Of Refer","type":"select","required":true,"options":"referral"},{"id":"c15","label":"Refer Hospital","type":"text","required":true},{"id":"c16","label":"F/U Outcome","type":"textarea"},{"id":"c17","label":"Remarks","type":"textarea"}]}]},{"tab":"PWD","title":"Persons with disabilities","description":"Disability register and consultations","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"text","required":true},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Name","type":"text","required":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN","type":"text"},{"id":"c7","label":"Progress ID/ NID","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Community","type":"select","options":"community"},{"id":"c10","label":"Sub-block/ Village","type":"text"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"c12","label":"Camp/Upazila","type":"text"}]},{"title":"Consultation details","fields":[{"id":"c13","label":"Chief Complains","type":"textarea"},{"id":"c14","label":"Types of Disability","type":"select","options":"disability","required":true},{"id":"c15","label":"Remarks","type":"textarea"},{"id":"c16","label":"Clinician On Day","type":"text"}]}]},{"tab":"Circumcision","title":"Circumcision","description":"Procedure register and follow-up","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"text","required":true},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient Name","type":"text","required":true},{"id":"c4","label":"AGE","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"MOHA / Progress ID / NID","type":"text"},{"id":"c8","label":"Address","type":"textarea"},{"id":"c9","label":"Person with Disability","type":"select","options":"yesno"}]},{"title":"Assessment and treatment","fields":[{"id":"c10","label":"RR","type":"number","min":0},{"id":"c11","label":"PR","type":"number","min":0},{"id":"c12","label":"Temp","type":"number","min":0},{"id":"c13","label":"Patient Complaint","type":"textarea"},{"id":"c14","label":"Past/Family History","type":"textarea"},{"id":"c15","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c16","label":"Diagnosis","type":"text"},{"id":"c17","label":"Medication","type":"textarea"}]},{"title":"Referral and follow-up","fields":[{"id":"c18","label":"Referral Reason","type":"text"},{"id":"c19","label":"Referred From","type":"text"},{"id":"c20","label":"Referred To","type":"text"},{"id":"c21","label":"Follow up outcome","type":"textarea"},{"id":"c22","label":"Clinical site","type":"text"},{"id":"c23","label":"Clinician on that date","type":"text"},{"id":"c24","label":"Registrar","type":"text"}]}]},{"tab":"Hep-C","title":"Hepatitis C","description":"Treatment and follow-up milestones","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"text","required":true},{"id":"c2","label":"1st Visit Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient Name","type":"text","required":true},{"id":"c4","label":"Age (years)","type":"number","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"MOHA / Progress ID / NID","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Community","type":"select","options":"community"},{"id":"c10","label":"Address","type":"textarea"},{"id":"c11","label":"Camp No","type":"text"},{"id":"c12","label":"Person with Disability","type":"select","options":"yesno"}]},{"title":"Assessment and treatment","fields":[{"id":"c13","label":"BP","type":"text"},{"id":"c14","label":"RR","type":"number","min":0},{"id":"c15","label":"PR","type":"number","min":0},{"id":"c16","label":"Temp","type":"number","min":0},{"id":"c17","label":"Patient Complaint","type":"textarea"},{"id":"c18","label":"Past/ Family History","type":"textarea"},{"id":"c19","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c20","label":"CVD Risk % (>40 Years old)","type":"number","min":0,"max":100},{"id":"c21","label":"Primary Diagnosis","type":"text"},{"id":"c22","label":"Secondary Diagnosis","type":"text"},{"id":"c23","label":"Medication","type":"textarea"},{"id":"c24","label":"Regimen Weeks","type":"number","min":0}]},{"title":"Follow-up visits","fields":[{"id":"c25","label":"1st Follow-Up Visit","type":"date"},{"id":"c26","label":"2nd Follow-Up Visit","type":"date"},{"id":"c27","label":"3rd Follow-Up Visit","type":"date"},{"id":"c28","label":"12 Weeks Completed Dose Receive Date","type":"date"},{"id":"c29","label":"4th Follow-Up Visit","type":"date"},{"id":"c30","label":"5th Follow-Up Visit","type":"date"},{"id":"c31","label":"6th Follow-Up Visit","type":"date"},{"id":"c32","label":"24 Weeks Completed Dose Receive Date","type":"date"},{"id":"c33","label":"Post-assessment sample collection","type":"text"},{"id":"c34","label":"Post-assessment report on EWARS","type":"text"}]},{"title":"Treatment outcome","fields":[{"id":"c35","label":"Treatment Status","type":"text"},{"id":"c36","label":"Clinical site","type":"text"},{"id":"c37","label":"Clinician on that date","type":"text"},{"id":"c38","label":"Remarks","type":"textarea"}]}]}],"options":{"sex":[{"value":"Boy","label":"Boy"},{"value":"Girl","label":"Girl"},{"value":"Male","label":"Male"},{"value":"Female","label":"Female"},{"value":"Others","label":"Others"}],"disability":[{"value":"Vision","label":"Vision"},{"value":"Hearing","label":"Hearing"},{"value":"Mobility / Walking","label":"Mobility / Walking"},{"value":"Cognition / Remembering","label":"Cognition / Remembering"},{"value":"Self-care","label":"Self-care"},{"value":"Communication","label":"Communication"},{"value":"Not applicable","label":"Not applicable"}],"disease":[{"value":"URTI","label":"URTI"},{"value":"Pneumonia","label":"Pneumonia"},{"value":"LRTI","label":"LRTI"},{"value":"Skin diseases","label":"Skin diseases"},{"value":"Acute watery diarrhoea","label":"Acute watery diarrhoea"},{"value":"Gastroenteric problems/PUD","label":"Gastroenteric problems/PUD"},{"value":"Musculoskeletal problem","label":"Musculoskeletal problem"},{"value":"Generalised weakness","label":"Generalised weakness"},{"value":"Urinary tract infection","label":"Urinary tract infection"},{"value":"Others","label":"Others"},{"value":"Measles / rubella","label":"Measles / rubella"},{"value":"Hepatobiliary Diseases","label":"Hepatobiliary Diseases"},{"value":"Eye infection","label":"Eye infection"},{"value":"Eye problem- Acute Eye Injury","label":"Eye problem- Acute Eye Injury"},{"value":"Eye problem Other","label":"Eye problem Other"},{"value":"Ear infection","label":"Ear infection"},{"value":"Intestinal parasitosis","label":"Intestinal parasitosis"},{"value":"Gynaecological disease","label":"Gynaecological disease"},{"value":"Physical assault (Non-GBV)","label":"Physical assault (Non-GBV)"},{"value":"Chicken Pox","label":"Chicken Pox"},{"value":"Dengue (Suspected)","label":"Dengue (Suspected)"},{"value":"Dengue (Confirmed)","label":"Dengue (Confirmed)"},{"value":"Acute bloody diarrhoea","label":"Acute bloody diarrhoea"},{"value":"Mumps","label":"Mumps"},{"value":"Abscess","label":"Abscess"},{"value":"Arthritis","label":"Arthritis"},{"value":"Acute Conditions","label":"Acute Conditions"},{"value":"Dental related complaint","label":"Dental related complaint"},{"value":"Diarrhoea: other","label":"Diarrhoea: other"},{"value":"Acute flaccid paralysis","label":"Acute flaccid paralysis"},{"value":"Meningitis","label":"Meningitis"},{"value":"Acute jaundice syndrome","label":"Acute jaundice syndrome"},{"value":"Hemorrhagic fever","label":"Hemorrhagic fever"},{"value":"Neonatal tetanus","label":"Neonatal tetanus"},{"value":"Tetanus (Adult)","label":"Tetanus (Adult)"},{"value":"Malaria (Suspected)","label":"Malaria (Suspected)"},{"value":"Malaria (Confirmed)","label":"Malaria (Confirmed)"},{"value":"Unexplained fever>38.5oC (101oF)","label":"Unexplained fever>38.5oC (101oF)"},{"value":"SAM with complications","label":"SAM with complications"},{"value":"SAM without complications","label":"SAM without complications"},{"value":"Injuries / Wounds","label":"Injuries / Wounds"},{"value":"Accidents (Including Road accidents)","label":"Accidents (Including Road accidents)"},{"value":"Acute encephalitis syndrome","label":"Acute encephalitis syndrome"},{"value":"AIDS (suspected or confirmed)","label":"AIDS (suspected or confirmed)"},{"value":"Allergic reaction","label":"Allergic reaction"},{"value":"Anaemia","label":"Anaemia"},{"value":"Bites (Dogs)","label":"Bites (Dogs)"},{"value":"Bites (Snake)","label":"Bites (Snake)"},{"value":"Bites (Others)","label":"Bites (Others)"},{"value":"Burns","label":"Burns"},{"value":"Cancer","label":"Cancer"},{"value":"Cardiovascular Disease","label":"Cardiovascular Disease"},{"value":"Cerebrovascular Diseases","label":"Cerebrovascular Diseases"},{"value":"Epilepsy","label":"Epilepsy"},{"value":"Headache/ unspecific Symptom","label":"Headache/ unspecific Symptom"},{"value":"MAM with Complication","label":"MAM with Complication"},{"value":"MAM without complications","label":"MAM without complications"},{"value":"Pertussis","label":"Pertussis"},{"value":"Renal Diseases","label":"Renal Diseases"},{"value":"STI","label":"STI"},{"value":"Suspected COVID-19","label":"Suspected COVID-19"},{"value":"Thyroid Diseases","label":"Thyroid Diseases"},{"value":"Tuberculosis (Known case)","label":"Tuberculosis (Known case)"},{"value":"Tuberculosis (Suspected)","label":"Tuberculosis (Suspected)"},{"value":"Typhoid fever (suspected)","label":"Typhoid fever (suspected)"},{"value":"Wound Infection (Post Operative)","label":"Wound Infection (Post Operative)"},{"value":"Cholera","label":"Cholera"},{"value":"Chronic Condition","label":"Chronic Condition"},{"value":"Congenital Diseases","label":"Congenital Diseases"},{"value":"Diphtheria","label":"Diphtheria"},{"value":"Alcohol or other substance use disorder","label":"Alcohol or other substance use disorder"},{"value":"Dementia or delirium","label":"Dementia or delirium"},{"value":"Epilepsy or seizure","label":"Epilepsy or seizure"},{"value":"Developmental disorder or intellectual disability","label":"Developmental disorder or intellectual disability"},{"value":"Medically unexplained somatic complaint","label":"Medically unexplained somatic complaint"},{"value":"Moderate to severe emotional disorder","label":"Moderate to severe emotional disorder"},{"value":"Psychosis (including bipolar disorder)","label":"Psychosis (including bipolar disorder)"},{"value":"Self-harm or suicidal thoughts/Suicide","label":"Self-harm or suicidal thoughts/Suicide"},{"value":"Other psychological complaint","label":"Other psychological complaint"},{"value":"Not Applicable","label":"Not Applicable"}],"ncd":[{"value":"COPD","label":"COPD"},{"value":"Asthma","label":"Asthma"},{"value":"Diabetes (DM)","label":"Diabetes (DM)"},{"value":"Hypertension (HTN)","label":"Hypertension (HTN)"},{"value":"Cardiovascular Disease","label":"Cardiovascular Disease"},{"value":"Not Applicable","label":"Not Applicable"}],"yesno":[{"value":"Yes","label":"Yes"},{"value":"No","label":"No"}],"binary":[{"value":"1 Yes","label":"1 Yes"},{"value":"0 No","label":"0 No"},{"value":"NA","label":"NA"},{"value":"NM","label":"NM"}],"tobacco":[{"value":"Smoking","label":"Smoking"},{"value":"Smokeless","label":"Smokeless"},{"value":"No","label":"No"},{"value":"Not Applicable","label":"Not Applicable"}],"referral":[{"value":"Diagnostic Testing","label":"Diagnostic Testing"},{"value":"Surgical Service","label":"Surgical Service"},{"value":"Medical Service","label":"Medical Service"},{"value":"N/A","label":"N/A"}],"status":[{"value":"Red","label":"Red · High priority"},{"value":"Yellow","label":"Yellow · Medium priority"},{"value":"Green","label":"Green · Low priority"},{"value":"Black","label":"Black · Death"}],"consultation":[{"value":"NC","label":"New consultation (NC)"},{"value":"FC","label":"Follow-up consultation (FC)"}],"community":[{"value":"RC","label":"Rohingya community (RC)"},{"value":"HC","label":"Host community (HC)"}]}};

function fieldsFor(register) {
  return register.groups.flatMap(group => group.fields);
}

function checkRecord(register, input, today) {
  const values = {};
  const errors = {};
  const warnings = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { values, errors: { record: 'Enter a valid record.' }, warnings };
  }
  for (const field of fieldsFor(register)) {
    if (field.type === 'calculated') continue;
    const raw = input[field.id] ?? '';
    if (typeof raw !== 'string') {
      errors[field.id] = 'Enter a valid value.';
      continue;
    }
    const value = raw.trim();
    values[field.id] = value;
    if (!value) {
      if (field.required) errors[field.id] = 'This field is required.';
      continue;
    }
    if (value.length > (field.type === 'textarea' ? 2000 : 250)) {
      errors[field.id] = 'This entry is too long.';
    } else if (field.type === 'select' && !schema.options[field.options].some(option => option.value === value)) {
      errors[field.id] = 'Choose an option from the list.';
    } else if (field.type === 'number' || field.type === 'age') {
      const number = Number(value);
      const unit = input[field.id + 'unit'];
      const max = field.type === 'age' && unit === 'months' ? 125 * 12 : field.max;
      if (!/^\d+(\.\d+)?$/.test(value) || !Number.isFinite(number) || number < field.min || number > (max ?? 1000000)) {
        errors[field.id] = max === undefined ? 'Enter a valid non-negative number.' : 'Enter a number between ' + field.min + ' and ' + max + '.';
      } else if (field.type === 'age' && !['years', 'months'].includes(unit)) {
        errors[field.id] = 'Select years or months.';
      } else {
        values[field.id] = field.type === 'age' ? number + ' ' + unit : number;
      }
    } else if (field.type === 'date') {
      const parsed = new Date(value + 'T00:00:00Z');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
        errors[field.id] = 'Enter a valid date.';
      } else if (field.past && value > today) {
        errors[field.id] = 'This date cannot be in the future.';
      }
    } else if (field.type === 'time' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
      errors[field.id] = 'Enter a valid time.';
    }
  }
  if (['OPD', 'NCD'].includes(register.tab)) {
    if (values.c13 === 'Yes' && (!values.c14 || values.c14 === 'Not applicable')) {
      errors.c14 = 'Choose the applicable disability type.';
    }
    if (values.c13 === 'No' && values.c14 && values.c14 !== 'Not applicable') {
      errors.c14 = 'Use Not applicable when disability is marked No.';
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
  if (register.tab === 'NCD' && values.c43 > 0 && values.c44 > 0) {
    values.c45 = Math.round(values.c43 / (values.c44 / 100) ** 2 * 10) / 10;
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
  return { values, errors, warnings };
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('PHD Dataverse');
}

function operator_() {
  const settings = PropertiesService.getScriptProperties();
  const email = Session.getActiveUser().getEmail().toLowerCase();
  const allowed = (settings.getProperty('ALLOWED_EMAILS') || '').toLowerCase().split(',').map(value => value.trim());
  if (!email || !allowed.includes(email)) throw new Error('This Google account is not authorized for PHD Dataverse.');
  const spreadsheetId = settings.getProperty('SPREADSHEET_ID');
  if (!spreadsheetId) throw new Error('The PHD data store has not been configured.');
  return { email, spreadsheetId };
}

function openSession() {
  return { email: operator_().email };
}

function saveRecord(tab, input, requestId) {
  const operator = operator_();
  const register = schema.registers.find(item => item.tab === tab);
  if (!register || typeof requestId !== 'string' || !/^[\da-f-]{36}$/i.test(requestId)) {
    throw new Error('Invalid register or submission ID.');
  }
  const today = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd');
  const result = checkRecord(register, input, today);
  if (Object.keys(result.errors).length) return { errors: result.errors };
  const workbook = SpreadsheetApp.openById(operator.spreadsheetId);
  const fields = fieldsFor(register);
  const headers = ['Submission ID', 'Submitted at', 'Submitted by', 'DQA flags', 'Serial key', ...fields.map(field => field.label)];
  const serialKey = result.values.c1.toLowerCase();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = workbook.getSheetByName(tab) || workbook.insertSheet(tab);
    if (!sheet.getLastRow()) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    const actual = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    if (actual.some((header, index) => header !== headers[index])) {
      throw new Error('This tab has unexpected headers. Contact your PHD administrator.');
    }
    const count = sheet.getLastRow() - 1;
    if (count > 0) {
      const match = (column, value) => sheet.getRange(2, column, count, 1)
        .createTextFinder(value).matchCase(true).matchEntireCell(true).findNext();
      const prior = match(1, requestId);
      if (prior && sheet.getRange(prior.getRow(), 3).getValue() === operator.email) return { ok: true, id: requestId };
      if (prior || match(5, serialKey)) return { errors: { c1: 'This serial number already exists in this register.' } };
    }
    const cell = value => typeof value === 'string' && value !== '' ? "'" + value : (value ?? '');
    sheet.appendRow([requestId, new Date(), operator.email, cell(result.warnings.join(' | ')), cell(serialKey),
      ...fields.map(field => cell(result.values[field.id]))]);
    SpreadsheetApp.flush();
    return { ok: true, id: requestId };
  } finally {
    lock.releaseLock();
  }
}
