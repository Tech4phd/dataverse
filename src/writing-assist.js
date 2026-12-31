const writingStarters = {
  general: [],
  mhpssClinical: ['The participant reported ', 'The clinical observations recorded were ', 'The session focused on ', 'অংশগ্রহণকারী জানান যে '],
  mhpssFollowup: ['During the follow-up, ', 'The participant reported ', 'The follow-up observations were ', 'পরবর্তী সাক্ষাতে '],
  mhpssMedication: ['Medication information as documented: ', 'The reported medication information was '],
  mhpssStaff: ['The activity focused on ', 'The operational observations were ', 'কার্যক্রমের বিষয় ছিল '],
  mhpssCorrection: ['The original record should be corrected because ', 'The source record documents '],
  complaint: ['Patient reports ', 'The symptoms began ', 'রোগী জানান যে '],
  history: ['Relevant medical history includes ', 'Family history includes ', 'পূর্বের চিকিৎসার ইতিহাসে '],
  followup: ['At follow-up, the patient reported ', 'The next review is scheduled for ', 'ফলো-আপে রোগী জানান যে '],
  findings: ['On examination, ', 'Investigation results showed ', 'পরীক্ষায় দেখা গেছে যে '],
  provisionalDiagnosis: ['Suspected ', 'Provisional diagnosis: '],
  additionalDiagnosis: ['Additional diagnosis: ', 'Associated condition: '],
  differentialDiagnosis: ['Consider ', 'Differential diagnoses include '],
  emergencyManagement: ['Emergency care provided: ', 'Wound care included ', 'On reassessment, ', 'জরুরি বিভাগে দেওয়া সেবা: '],
  referral: ['The patient was referred for ', 'Services provided included ', 'রোগীকে রেফার করা হয়েছে '],
  notes: ['Additional observations include ', 'অতিরিক্ত পর্যবেক্ষণ '],
  caption: ['The photo shows ', 'ছবিতে দেখা যাচ্ছে '],
  story: ['The team conducted ', 'The photo was taken during ', 'এই ছবির পেছনের গল্প হলো ']
};

const diagnosisTopics = new Set(['provisionalDiagnosis','additionalDiagnosis','differentialDiagnosis']);
const diagnosisTerms = [
  'Acute abdominal pain','Acute bloody diarrhoea','Acute gastroenteritis','Acute watery diarrhoea',
  'Allergic reaction','Anaemia','Asthma exacerbation','Burn injury','Cellulitis','Chest pain',
  'Community-acquired pneumonia','Dehydration','Dengue fever','Epistaxis','Febrile illness',
  'Fracture','Gastroenteritis','Head injury','Hypertension','Hypoglycaemia','Laceration',
  'Lower respiratory tract infection','Musculoskeletal pain','Otitis media','Pneumonia',
  'Skin abscess','Soft tissue injury','Upper respiratory tract infection','Urinary tract infection',
  'Viral upper respiratory tract infection','Wound infection'
];

const emergencyManagementTerms = [
  'Aseptic dressing','Burn wound dressing','Capillary blood glucose measurement','Direct pressure applied',
  'Dressing change','Emergency referral arranged','Haemostasis achieved','Immobilisation',
  'Incision and drainage','Local anaesthesia administered','Medication administered',
  'Neurovascular status reassessed','Non-adherent dressing applied','Oxygen saturation monitored',
  'Patient observed','Referral handover completed','Sterile dressing applied','Sutures placed',
  'Vital signs reassessed','Wound cleaned','Wound dressing','Wound irrigation','Wound reassessed'
];

// Vocabulary is a local, manually curated terminology aid, not a clinical
// decision engine. No lookups of user-entered text leave the browser.
// A "|" separates phrases, not records. Actual values are only inserted
// when a user selects a suggestion; existing validation remains authoritative.
const contextualVocabulary = Object.fromEntries(Object.entries({
  general: 'Documentation|Information|Communication|Coordination|Assessment|Observation|Verification|Confirmation|Available|Unavailable|Completed|Pending|Scheduled|Participant|Community|Programme|Service|Follow-up',
  complaint: 'Abdominal pain|Chest pain|Cough|Dry cough|Productive cough|Fever|Headache|Dizziness|Nausea|Vomiting|Diarrhoea|Constipation|Shortness of breath|Wheezing|Palpitations|Fatigue|Weakness|Loss of appetite|Sore throat|Runny nose|Rash|Itching|Swelling|Joint pain|Back pain|Painful urination|Frequent urination|Bleeding|Earache|Visual disturbance|Difficulty swallowing|Decreased urine output|Difficulty breathing|Reported symptoms|Duration of symptoms',
  diagnosis: 'Acute respiratory infection|Acute upper respiratory tract infection|Acute lower respiratory tract infection|Acute diarrhoeal disease|Acute gastroenteritis|Acute watery diarrhoea|Acute bloody diarrhoea|Anaemia|Anemia|Asthma|Bronchitis|Cellulitis|Conjunctivitis|Dermatitis|Dehydration|Dental caries|Dengue fever|Diabetes mellitus|Dysentery|Gastritis|Gastroenteritis|Hepatitis|Hypertension|Hypoglycaemia|Influenza|Intestinal parasitosis|Malaria|Measles|Meningitis|Migraine|Otitis media|Pneumonia|Pulmonary tuberculosis|Scabies|Sepsis|Sinusitis|Skin infection|Tonsillitis|Urinary tract infection|Viral infection|Wound infection|Not yet established|Differential diagnosis|Provisional diagnosis|Confirmed diagnosis',
  history: 'Past medical history|Family history|Surgical history|Medication history|Allergy history|Previous admission|Previous diagnosis|Previous surgery|Previous treatment|Chronic disease|Known allergy|Drug allergy|Immunization history|Smoking history|Occupational history|Social history|Previous consultation|Reported history|Duration|Onset|Recurrence|Comorbidity',
  findings: 'Physical examination|General appearance|Clinical observation|Vital signs|Blood pressure|Pulse rate|Respiratory rate|Body temperature|Oxygen saturation|Capillary refill|Hydration status|Level of consciousness|Abdominal examination|Chest examination|Cardiovascular examination|Neurological examination|Respiratory examination|Skin examination|Tenderness|Swelling|Oedema|Pallor|Jaundice|Auscultation|Palpation|Inspection|Percussion|Laboratory investigation|Investigation result|Recorded finding|Reference range',
  laboratory: 'Complete blood count|Haemoglobin|Hemoglobin|White blood cell count|Platelet count|Blood glucose|Random blood sugar|Fasting blood glucose|Serum creatinine|Serum electrolytes|Blood urea|Liver function test|Bilirubin|Alanine aminotransferase|Aspartate aminotransferase|C-reactive protein|Erythrocyte sedimentation rate|Blood culture|Urine culture|Urinalysis|Urine dipstick|Urine microscopy|Proteinuria|Glycosuria|Ketones|Nitrite|Leukocytes|Specific gravity|Red blood cells|White blood cells|Microscopic examination|Rapid diagnostic test|Antigen test|Antibody test|Microscopy|Specimen|Sample collection|Laboratory report|Reference range|Reactive|Non-reactive|Inconclusive|Pending result',
  imaging: 'Ultrasonography|Ultrasound|Abdominal ultrasound|Pelvic ultrasound|Obstetric ultrasound|Transabdominal ultrasound|Transvaginal ultrasound|Chest radiograph|Radiography|X-ray|Electrocardiogram|Echocardiography|Computed tomography|Magnetic resonance imaging|Imaging report|Recorded findings|Image quality|Radiological finding',
  management: 'Clinical assessment|Observation|Monitoring|Counselling|Nursing care|Wound care|Dressing|Aseptic technique|Infection prevention|Medication administration|Fluid balance|Oral rehydration|Patient education|Care documented|Treatment recorded|Referral arranged|Discharge planning|Follow-up appointment|Procedure documented|Clinical review|Investigation requested|Medication reconciliation',
  referral: 'Referral documentation|Referral form|Referring facility|Receiving facility|Referral hospital|Medical service|Surgical service|Diagnostic testing|Specialist consultation|Emergency referral|Inpatient admission|Outpatient consultation|Further assessment|Continuity of care|Referral acknowledgment|Transfer documentation|Clinical handover|Referral status|Follow-up outcome|Transport arrangement|Referral feedback',
  facility: 'Health facility|Hospital|Primary health care centre|Primary healthcare centre|Community clinic|Outpatient department|Inpatient department|Emergency department|Emergency unit|Maternity unit|Operation theatre|Laboratory|Diagnostic centre|Referral hospital|Community health service|Health post|Specialist clinic|Medical college hospital|Healthcare facility',
  followup: 'Follow-up appointment|Follow-up consultation|Follow-up assessment|Patient contacted|Clinical review|Review scheduled|Referral feedback|Referral completed|Follow-up pending|Unable to contact|Appointment scheduled|Appointment missed|Follow-up date|Treatment follow-up|Monitoring|Outcome documented|Discharge summary|Continuity of care',
  notes: 'Clinical documentation|Additional observation|Additional information|Clinical review|Service documentation|Recorded outcome|Attendance|Verification pending|Follow-up|Documentation completed|Source record|Not documented|Not available|Reported by patient|Reported by caregiver',
  counselling: 'Health education|Information sharing|Individual counselling|Group counselling|Caregiver counselling|Nutrition counselling|Breastfeeding counselling|Infant feeding|Family planning counselling|Antenatal counselling|Postnatal counselling|Hygiene education|Handwashing|Infection prevention|Immunization counselling|Responsive feeding|Complementary feeding|Supportive communication|Referral information|Follow-up information',
  nutrition: 'Breastfeeding|Exclusive breastfeeding|Complementary feeding|Responsive feeding|Infant and young child feeding|Lactation|Breast milk|Colostrum|Attachment|Positioning|Breastfeeding difficulties|Food diversity|Meal frequency|Minimum dietary diversity|Growth monitoring|Anthropometry|Mid-upper arm circumference|Weight-for-height|Weight-for-age|Length-for-age|Oedema|Bilateral pitting oedema|Wasting|Stunting|Underweight|Malnutrition|Severe acute malnutrition|Moderate acute malnutrition|Maternal nutrition|Nutrition assessment|Dietary intake|Feeding frequency|Caregiver support|Growth chart',
  maternal: 'Antenatal care|Postnatal care|Obstetric history|Gravidity|Parity|Gestational age|Last menstrual period|Estimated date of delivery|Fetal movement|Fetal heart rate|Fundal height|Cephalic presentation|Breech presentation|Placenta|Amniotic fluid|Pregnancy-induced hypertension|Gestational diabetes|Pre-eclampsia|Eclampsia|Antepartum haemorrhage|Postpartum haemorrhage|Premature rupture of membranes|Prolonged labour|Obstructed labour|Preterm labour|Anaemia in pregnancy|Vaginal bleeding|Abdominal tenderness|Obstetric complication|Perineal tear|Episiotomy|Caesarean section|Spontaneous vaginal delivery|Assisted vaginal delivery|Retained placenta|Postpartum infection|Maternal observation|Maternal referral|Uterine contractions|Postpartum care|Recorded danger signs',
  newborn: 'Newborn assessment|Neonatal assessment|Birth weight|Gestational age|Apgar score|Breastfeeding initiation|Low birth weight|Prematurity|Neonatal jaundice|Neonatal sepsis|Birth asphyxia|Respiratory distress|Hypothermia|Poor feeding|Umbilical cord|Congenital anomaly|Newborn examination|Newborn observation|Skin-to-skin contact|Kangaroo mother care|Neonatal referral|Newborn follow-up|Newborn resuscitation|Neonatal respiratory distress',
  familyPlanning: 'Family planning|Contraception|Contraceptive counselling|Oral contraceptive|Injectable contraceptive|Contraceptive implant|Intrauterine device|Condom|Barrier method|Emergency contraception|Method continuation|Method discontinuation|Method switching|Contraceptive side effect|Menstrual irregularity|Post-abortion care|Reproductive health|Informed choice|Counselling|Follow-up',
  surgery: 'Operation theatre|Surgical procedure|Pre-operative assessment|Post-operative assessment|Surgical consent|Surgical indication|Surgical site|Operating team|General anaesthesia|Regional anaesthesia|Spinal anaesthesia|Local anaesthesia|Sedation|Anaesthetic assessment|Airway assessment|Monitoring|Sterile preparation|Aseptic technique|Wound dressing|Suture|Incision|Excision|Drainage|Debridement|Circumcision|Caesarean section|Surgical repair|Post-operative observation|Recovery room|Surgical complication|Surgical-site infection|Operative findings|Post-operative review',
  anaesthesia: 'General anaesthesia|Local anaesthesia|Regional anaesthesia|Spinal anaesthesia|Epidural anaesthesia|Sedation|Pre-anaesthetic assessment|Anaesthetic history|Airway assessment|Anaesthetic record|Anaesthetic technique|Intraoperative monitoring|Recovery observation|Anaesthetic complication',
  immunization: 'Immunization|Immunisation|Vaccination|Vaccine|Vaccination card|Immunization history|Vaccination session|Routine immunization|Catch-up vaccination|Vaccine eligibility|Vaccination deferred|Caregiver absent|Vaccination status|Adverse event following immunization|Vaccine cold chain|Vaccine batch|Bacille Calmette-Guérin|Oral polio vaccine|Inactivated polio vaccine|Pentavalent vaccine|Pneumococcal conjugate vaccine|Measles-rubella vaccine|Tetanus-diphtheria vaccine|Immunization follow-up|Vaccine stock|Vaccination record',
  transfusion: 'Blood transfusion|Blood group|ABO grouping|Rh typing|Crossmatch|Compatibility testing|Compatibility report|Packed red blood cells|Whole blood|Fresh frozen plasma|Platelet concentrate|Cryoprecipitate|Blood component|Blood unit|Blood bag|Blood bank|Blood issue register|Blood sample|Transfusion documentation|Transfusion reaction|Transfusion-associated circulatory overload|Febrile non-haemolytic transfusion reaction|Haemolytic transfusion reaction|Blood unit identification|Expiry date|Cold chain|Temperature monitoring|Documented discrepancy',
  ncd: 'Diabetes mellitus|Type 1 diabetes mellitus|Type 2 diabetes mellitus|Hypertension|Cardiovascular disease|Coronary artery disease|Ischaemic heart disease|Heart failure|Stroke|Dyslipidaemia|Chronic kidney disease|Chronic obstructive pulmonary disease|Bronchial asthma|Obesity|Body mass index|Blood glucose|Blood pressure|Cholesterol|Tobacco use|Physical activity|Cardiovascular risk|Glycaemic control|Hyperglycaemia|Hypoglycaemia|Risk assessment|Medication adherence',
  emergency: 'Emergency assessment|Triage|Trauma|Laceration|Abrasion|Contusion|Fracture|Dislocation|Soft tissue injury|Burn injury|Head injury|Acute abdominal pain|Acute chest pain|Respiratory distress|Altered consciousness|Seizure|Syncope|Shock|Dehydration|Emergency observation|Vital signs|Injury mechanism|Neurovascular assessment|Emergency transfer|Clinical handover|Resuscitation|Referral documentation',
  inpatient: 'Inpatient admission|Admission assessment|Admission diagnosis|Discharge diagnosis|Discharge summary|Length of stay|Ward round|Clinical progress|Observation unit|Inpatient observation|Nursing observation|Fluid balance|Patient transfer|Clinical handover|Hospital stay|Bed allocation|Discharge plan|Discharge outcome|Readmission|Referral outcome|Medical ward|Surgical ward|Observation chart',
  disability: 'Functional assessment|Mobility difficulty|Hearing difficulty|Visual impairment|Physical disability|Communication difficulty|Assistive device|Rehabilitation|Physiotherapy|Occupational therapy|Accessibility|Functional limitation|Disability assessment|Assistive technology',
  hepatitis: 'Hepatitis C|Hepatitis B|Chronic hepatitis|Hepatitis C antibody|Hepatitis C RNA|Liver function test|Hepatobiliary disease|Cirrhosis|Viral load|Serological testing|Antiviral treatment|Hepatitis follow-up',
  training: 'Capacity building|Orientation|Refresher training|Training of trainers|Workshop|Learning objectives|Training materials|Session facilitation|Attendance|Participant feedback|Skills development|Data quality assurance|Monitoring and evaluation|Information management|Health information system|Clinical documentation|Infection prevention and control|Community engagement|Safeguarding|Data protection|Nutrition|Maternal and child health|Sexual and reproductive health|Public health|Immunization|Emergency preparedness|Referral pathways',
  programme: 'Health programme|Clinical services|Community health|Nutrition programme|Maternal and child health|Sexual and reproductive health|Immunization programme|Health information management|Monitoring and evaluation|Data quality assurance|Human resources|Administration|Logistics|Operations|Emergency response|Health education|Outreach|Programme coordination|Reporting',
  designation: 'Medical officer|Medical assistant|Nurse|Midwife|Community health worker|Health educator|Laboratory technician|Pharmacist|Nutritionist|Counsellor|Clinical supervisor|Information management officer|Management information system officer|Data entry operator|Registrar|Programme officer|Project coordinator|Project manager|Human resources officer|Administrative officer|Monitoring and evaluation officer|Logistics officer|Field officer|Volunteer',
  department: 'Outpatient department|Inpatient department|Emergency unit|Maternity department|Operation theatre|Laboratory|Nutrition unit|Immunization unit|Community health|Mental health and psychosocial support|Administration|Human resources|Information management|Medical records|Pharmacy|Logistics',
  documentation: 'Source documentation|Source record|Previous register|Referral form|Registration record|Record unavailable|Form unavailable|Reference not documented|Pending verification|Copy unavailable|Recorded discrepancy|Documentation incomplete|Documented exception|Record verified|Additional documentation|Data verification',
  photo: 'Community activity|Health education|Awareness session|Group discussion|Training workshop|Field activity|Community outreach|Health facility|Service delivery|Participant engagement|Programme activity|Community consultation|Capacity building|Maternal and child health|Nutrition counselling|Health promotion|Consent documentation|Photo caption',
  ward: 'Medical ward|Surgical ward|Maternity ward|Paediatric ward|Emergency unit|Observation unit|Intensive care unit|Newborn unit|Operation theatre|Inpatient department|Outpatient department|Laboratory',
  chw: 'Community health|Household visit|Home visit|Community outreach|Health education|Health promotion|Community engagement|Reported health concern|Reported symptoms|Reported disease|Reported noncommunicable disease|Screening|Health assessment|Service need|Health care access|Barriers to care|Health information|Referral service|Referral documentation|Referral follow-up|Health facility|Appointment|Follow-up contact|Follow-up visit|Continuity of care|Immunization|Nutrition counselling|Maternal and child health|Hygiene education|Handwashing|Infection prevention|Community awareness|Visit outcome|Participant feedback|Source record|Community health worker|কমিউনিটি স্বাস্থ্য|বাড়ি পরিদর্শন|স্বাস্থ্য শিক্ষা|রেফারাল|পরবর্তী সাক্ষাৎ',
  mhpssClinical: 'Mental health and psychosocial support|Psychosocial support|Presenting concern|Reported concern|Clinical observation|Psychosocial assessment|Supportive listening|Supportive communication|Emotional wellbeing|Psychological wellbeing|Psychosocial wellbeing|Psychological distress|Emotional distress|Reported stress|Coping skills|Coping strategies|Sleep difficulties|Sleep pattern|Daily functioning|Social support|Family support|Peer support|Social connection|Community support|Protective factors|Barriers to care|Accessibility|Participant preference|Informed consent|Confidentiality|Safeguarding|Psychological first aid|Psychoeducation|Individual counselling|Group counselling|Counselling session|Support session|Referral pathway|Service access|Follow-up assessment|Attendance|Reported experience|Participant feedback|Documented observations|Self-reported concerns|মনোসামাজিক সহায়তা|মানসিক স্বাস্থ্য|পরামর্শদান|অনুভূতি|মানসিক চাপ|ঘুমের সমস্যা|সামাজিক সহায়তা|গোপনীয়তা|পর্যবেক্ষণ',
  mhpssFollowup: 'Follow-up appointment|Follow-up assessment|Follow-up contact|Follow-up observations|Home visit|Participant contact|Reported progress|Reported concerns|Self-reported change|Participant feedback|Daily functioning|Social support|Coping strategies|Barriers to care|Referral status|Continuity of support|Next contact|Unable to contact|Appointment scheduled|Attendance|Outcome documented|Support requested|পরবর্তী সাক্ষাৎ|বাড়ি পরিদর্শন|যোগাযোগ|পর্যবেক্ষণ',
  mhpssMedication: 'Medication documentation|Medication history|Medication review|Medication information|Reported medication|Documented prescription|Reported side effects|Reported adherence|Medication reconciliation|Source record|Prescriber documentation|Medication information unavailable|Clinical review|ওষুধের তথ্য|নথিভুক্ত ওষুধ',
  mhpssStaff: 'Awareness session|Community awareness|Community engagement|Group facilitation|Peer support|Staff meeting|Clinical supervision|Case discussion|Capacity building|Training session|Psychoeducation|Service coordination|Referral coordination|Documentation|Safeguarding|Confidentiality|Data protection|Wellbeing activity|Attendance|Monitoring|Service delivery|Operational observation|Logistics|Schedule|Coordination|Reporting|সচেতনতা|প্রশিক্ষণ|কার্যক্রম|সমন্বয়',
  mhpssCorrection: 'Source record|Source documentation|Documented observation|Transcription error|Spelling correction|Incomplete documentation|Recorded discrepancy|Incorrect date|Verification pending|Record verification|Data quality|Correction requested|Previous entry|Verified information|নথি যাচাই|সংশোধন',
  bengali: 'স্বাস্থ্য|হাসপাতাল|চিকিৎসা|চিকিৎসক|স্বাস্থ্যকর্মী|রোগী|পরামর্শ|উপসর্গ|লক্ষণ|পরীক্ষা|পর্যবেক্ষণ|ডায়রিয়া|মাথাব্যথা|কাশি|জ্বর|বমি|পেটব্যথা|রক্তচাপ|ওষুধ|টিকাদান|পুষ্টি|সেবা|কার্যক্রম|অংশগ্রহণকারী|সম্মতি|পরিবার|শিশু|গর্ভকালীন|মাতৃস্বাস্থ্য|কমিউনিটি|সচেতনতা|যোগাযোগ|পরবর্তী পর্যবেক্ষণ|প্রশিক্ষণ|নথিভুক্ত|তথ্য যাচাই'
}).map(([key, terms]) => [key, terms.split('|')]));

const writingTopicLabels = {
  general:'General writing', complaint:'Symptoms and complaints', diagnosis:'Disease and diagnosis terminology',
  provisionalDiagnosis:'Provisional diagnosis terminology', additionalDiagnosis:'Additional diagnosis terminology',
  differentialDiagnosis:'Differential diagnosis terminology', history:'Medical history', findings:'Examination findings',
  laboratory:'Laboratory investigations', imaging:'Imaging and investigations', management:'Recorded treatment and care',
  emergencyManagement:'Emergency care terminology', referral:'Referral terminology', facility:'Health facility terminology',
  followup:'Follow-up and outcomes', notes:'Documentation and remarks', counselling:'Counselling and health education',
  nutrition:'Nutrition and feeding', maternal:'Maternal and obstetric health', newborn:'Newborn and neonatal health',
  familyPlanning:'Family planning and reproductive health', surgery:'Surgical terminology', anaesthesia:'Anaesthesia terminology',
  immunization:'Immunization terminology', transfusion:'Laboratory and blood transfusion',
  ncd:'Noncommunicable disease terminology', emergency:'Emergency health', inpatient:'Inpatient care',
  disability:'Disability and rehabilitation', hepatitis:'Hepatitis terminology', training:'Training and capacity building',
  programme:'Programmes and administration', designation:'Professional designations', department:'Clinical and support departments',
  documentation:'Documentation terminology', caption:'Photo caption', story:'Activity description', photo:'Photo and activity terminology',
  ward:'Hospital wards and units',
  chw:'Community health and outreach',
  mhpssClinical:'Mental health and psychosocial support documentation',
  mhpssFollowup:'Psychosocial follow-up and home-visit documentation',
  mhpssMedication:'Documented medication information (not prescribing guidance)',
  mhpssStaff:'MHPSS operational documentation',
  mhpssCorrection:'Source-record correction documentation'
};
const domainNames = new Set(['nutrition','maternal','newborn','familyPlanning','surgery','immunization','transfusion','ncd','emergency','inpatient','disability','hepatitis','laboratory','chw']);
const primaryWritingTopic = topic => (topic || 'general').split(':')[0];
// Sensitive MHPSS prose uses only embedded terminology. Never load an
// external lexicon or retain typed words in the shared spelling cache.
const isMhpssWritingTopic = topic => /^mhpss[A-Z]/.test(primaryWritingTopic(topic));
function contextTerms(topic) {
  const [key, domain] = (topic || 'general').split(':');
  const base = diagnosisTopics.has(key) ? 'diagnosis' : key === 'emergencyManagement' ? 'management' :
    ['caption','story'].includes(key) ? 'photo' : key;
  const primary = contextualVocabulary[base] || [];
  const supplemental = domainNames.has(domain) && domain !== base ? contextualVocabulary[domain] : [];
  // Domain terms lead in disease/complication notes, while explicit field
  // categories (e.g. imaging, facility) retain the first places.
  const domainFirst = ['diagnosis','notes','complaint','history','counselling','management','findings','followup'].includes(base);
  return [...new Set([...(domainFirst ? supplemental : primary), ...(domainFirst ? primary : supplemental),
    ...(diagnosisTopics.has(key) || key==='diagnosis' ? diagnosisTerms : []),
    ...(key==='emergencyManagement' ? emergencyManagementTerms : [])])];
}
const contextualWritingIndex = new Map();
function contextIndex(topic) {
  if (!contextualWritingIndex.has(topic)) {
    const terms=contextTerms(topic).map(term=>({term,normalized:term.toLowerCase().normalize('NFC')}));
    const words=new Set(terms.flatMap(({normalized})=>normalized.match(/[\p{L}\p{M}]+/gu)||[]));
    contextualWritingIndex.set(topic,{terms,words});
  }
  return contextualWritingIndex.get(topic);
}
function registerWritingDomain(register={}) {
  const s=[register.department,register.tab,register.title].filter(Boolean).join(' ').toLowerCase();
  if (/community health worker|\bchw\b/.test(s)) return 'chw';
  if (/blood transfusion/.test(s)) return 'transfusion';
  if (/hepatitis|hep-c|hepc/.test(s)) return 'hepatitis';
  if (/\blab\b|laboratory/.test(s)) return 'laboratory';
  if (/immuni[sz]ation|\bepi\b|vaccin/.test(s)) return 'immunization';
  if (/iycf|nutrition|growth monitoring|cimami/.test(s)) return 'nutrition';
  if (/newborn|neonat/.test(s)) return 'newborn';
  if (/family planning|post.abortion|\bfp\b|\bpac\b|\basrh\b/.test(s)) return 'familyPlanning';
  if (/operation theatre|pre.operat|post.operat|circumcision|\bot\b/.test(s)) return 'surgery';
  if (/maternity|delivery|antenatal|postnatal|\banc\b|\bpnc\b|\bsrh\b/.test(s)) return 'maternal';
  if (/emergency/.test(s)) return 'emergency';
  if (/\bipd\b|inpatient|observation|\becg\b/.test(s)) return 'inpatient';
  if (/\bncd\b|noncommunicable/.test(s)) return 'ncd';
  if (/rehabilitation|disabilit|\bpwd\b/.test(s)) return 'disability';
  if(/scanu|special care newborn|neonatal/.test(s))return 'newborn';
  if (/hepatitis|hep-c/.test(s)) return 'hepatitis';
  return '';
}
function clinicalWritingTopic(field, register={}) {
  if (!['text','textarea','paragraph'].includes(field.type)||field.medicationPicker||field.multiChoices||field.derivedOnly||field.fixed||field.readOnly||field.options||
      ['numeric','decimal','tel','email'].includes(field.inputMode)) return '';
  const id=field.id||'', label=(field.entryLabel||field.label||field.displayLabel||'').toLowerCase();
  const domain=registerWritingDomain(register);
  // Explicit CHW fields protect household/staff identifiers while preserving
  // relevant recorded disease, referral and outreach documentation vocabulary.
  if(/^chw/i.test(id)){
    if(/householdref|majhi|staff|name|(?:^chw.*id$)|code|phone|contact/i.test(id))return '';
    const chwTopic={chwOtherNcd:'diagnosis:ncd',chwOtherDisease:'diagnosis:chw',
      chwNeedOther:'notes:chw',chwReferralReason:'referral:chw',chwReferralDestination:'facility',
      chwFollowupNotes:'followup:chw',chwRemarks:'notes:chw'}[id];
    if(chwTopic)return chwTopic;
  }
  const locations=register.clinicalLocation||{}, identities=register.clinicalIdentity||{};
  if([...Object.values(locations.host||{}),...Object.values(locations.refugee||{}),...Object.values(identities),locations.legacySubBlock].includes(id))return '';
  const use=topic=>domain&&['diagnosis','provisionalDiagnosis','additionalDiagnosis','differentialDiagnosis','complaint','history','findings','management','emergencyManagement','referral','followup','notes','counselling'].includes(topic) ? topic+':'+domain : topic;
  // Identity, contact, coded and exact-reference values must never be
  // autocorrected or populated with guessed content. Existing searchable
  // directory/location/controlled-field pickers are left intact.
  if (/^srhG/.test(id)||register.sensitive) return id==='srhGRemarks'?'general':'';
  if (/reason.*(?:form|number).*unavailable|why referral form/.test(label)) return 'documentation';
  if (/\b(?:referral|referring|receiving|referred|refer)\b.*\b(?:facility|hospital|destination|from|to)\b|^(?:received from|from \/ originating|referring facility)|^hospital|^referred (?:from|to)|^referral destination|^refer hospital/.test(label)&&!/diagnos|reason|summary|service received/.test(label))return 'facility';
  if (/\b(?:name|initials)\b/.test(label)&&!/name of (?:operation|ot|kit)|name \/ type of usg|facility name/.test(label))return '';
  if (/\b(?:phone|contact|email|address|location details|village|sub.block|block|ward number|camp|upazila|union|municipality|holding|household|nid|fcn|progres|birth registration|birth certificate|password|username|serial|registration number|number|identifier|client code|client id|reference|delivery ref|session id|referral form|provider initials)\b/.test(label)&&!/reason|remarks/.test(label))return '';
  if (/^(?:bp|blood pressure|bp \/ muac|ward|clinical site)|\b(?:responsible person|transferring responsible|receiving responsible|conducted by|attended by|issued by|received by|out doctor|out nurse|receiving doctor|receiving nurse|physician|clinician on duty|duty person|anaesthesiologist|anesthesiologist|surgeon|assistant surgeon)\b/.test(label))return '';
  if (/anaesthe|anesthe/.test(label))return 'anaesthesia';
  if (/ultrasound|ultrason|\busg\b|imaging|radiograph/.test(label))return 'imaging';
  if (/urine analysis|urinalysis|rdt assay|lab investigation|laboratory|examination findings/.test(label))return 'laboratory';
  if(register.department==='lab'&&/result|sample|specimen|test|remarks|reason/.test(label)&&!/identifier|sample id|sample code|test name/.test(label)){
    return domain==='transfusion'||domain==='hepatitis'?'laboratory:'+domain:'laboratory';
  }
  if (/exact component|blood component|blood transfusion/.test(label))return 'transfusion';
  if (/name of (?:ot|operation)|\boperation\b|\bot\b|pre.operat|post.operat/.test(label))return 'surgery';
  if (/newborn|baby [12]|baby note/.test(label))return 'newborn';
  if (/maternal|obstetric|pregnancy|delivery comments|danger sign|high.risk findings/.test(label))return 'maternal';
  if (/vaccin|immuni[sz]ation/.test(label))return 'immunization';
  if (/counsell?ing|counsel/.test(label))return use('counselling');
  if (/differential diagnosis/.test(label))return use('differentialDiagnosis');
  if (/provisional diagnosis/.test(label))return use('provisionalDiagnosis');
  if (/secondary diagnosis|additional diagnosis/.test(label))return use('additionalDiagnosis');
  if (/diagnos|disease|condition|complication/.test(label))return use('diagnosis');
  if (/complain|symptom/.test(label))return use('complaint');
  if (/history/.test(label))return use('history');
  if (/follow[ -]?up|f\/u|outcome|exit reason/.test(label))return use('followup');
  if (/examination|finding|vitals/.test(label))return use('findings');
  if (/referral|referred/.test(label))return use('referral');
  if (/management|care recorded|treatment|service received|received service|recorded advice|other emergency service/.test(label))return use(field.writingTopic==='emergencyManagement'?'emergencyManagement':'management');
  if (/ward|unit/.test(label))return 'ward';
  if (/department/.test(label))return 'department';
  if (/designation|job title|role name/.test(label))return 'designation';
  if (/programme|program|project|award/.test(label))return 'programme';
  if (/session topic/.test(label)&&domain==='familyPlanning')return 'familyPlanning';
  if (/training|session topic/.test(label))return 'training';
  if (/reason|remarks|comments|notes?|details|plan|indication|case|kit|documented mode|recorded category/.test(label))return use('notes');
  return use(field.writingTopic||'general');
}

const writingWords = [...new Set([
  ...[...diagnosisTerms,...emergencyManagementTerms].join(' ').toLowerCase().match(/[a-z]+/g),
  ...Object.values(contextualVocabulary).flat().join(' ').toLowerCase().match(/[\p{L}\p{M}]+/gu),
  ...Object.values(writingStarters).flat().join(' ').match(/[\p{L}\p{M}]+/gu).map(word => word.toLowerCase()),
  ...('assessment examination consultation diagnosis diarrhoea diarrheal dizziness headache vomiting nausea fever cough abdominal follow-up symptoms medication prescribed treatment referral referred respiratory hypertension diabetes blood pressure outreach community participant consent photograph photography education vaccination immunization nutrition antenatal postnatal counselling clinic facility caregiver maternal neonatal pediatric paediatric hospital temperature breathing fatigue swelling bleeding improved appointment attendance received provided completed discharge monitoring screening pain history pregnancy service rehabilitation coordination distribution activity children families household awareness followup observation observations').split(' '),
  ...('স্বাস্থ্য হাসপাতাল চিকিৎসা চিকিৎসক স্বাস্থ্যকর্মী রোগীর পরামর্শ উপসর্গ লক্ষণ পরীক্ষা পর্যবেক্ষণ ডায়রিয়া মাথাব্যথা কাশি জ্বর বমি পেটব্যথা রক্তচাপ ওষুধ টিকাদান পুষ্টি সেবা কার্যক্রম অংশগ্রহণকারী সম্মতি পরিবার শিশু গর্ভকালীন মাতৃস্বাস্থ্য কমিউনিটি কর্মী সচেতনতা যোগাযোগ পরবর্তী অবস্থান ছবিটি তোলা অনুষ্ঠিত হয়েছে').split(' ')
])];

const writingTypos = new Map(Object.entries({
  pateint: 'patient', patinet: 'patient', symtoms: 'symptoms', symtom: 'symptom',
  feaver: 'fever', diarhoea: 'diarrhoea', diarhea: 'diarrhea', nausia: 'nausea',
  vomitting: 'vomiting', referal: 'referral', refered: 'referred', treatement: 'treatment',
  assesment: 'assessment', examinaton: 'examination', recieved: 'received',
  temparature: 'temperature', comunity: 'community', participent: 'participant',
  vaccinatoin: 'vaccination', activty: 'activity', neccessary: 'necessary',
  সাস্থ্য়: 'স্বাস্থ্য', স্বাস্থ: 'স্বাস্থ্য', পরিক্ষা: 'পরীক্ষা', চিকিত্সা: 'চিকিৎসা',
  সন্মতি: 'সম্মতি', জ়্বর: 'জ্বর', পুস্টি: 'পুষ্টি', সচেতনা: 'সচেতনতা'
}));

let englishDictionary;
let englishDictionaryRequest;

function loadEnglishDictionary() {
  if (!englishDictionaryRequest) {
    // The request is identical for every field and never contains any typed text.
    englishDictionaryRequest = fetch(typeof dataverseEnglishDictionaryUrl === 'string' ? dataverseEnglishDictionaryUrl : '/* ENGLISH DICTIONARY URL */', {credentials: 'omit'})
      .then(response => {
        if (!response.ok) throw new Error('English dictionary unavailable');
        return response.text();
      })
      .then(data => {
        const [frequent, alphabetical] = data.trim().split(/\r?\n\r?\n/);
        if (!alphabetical) throw new Error('English dictionary has an invalid format');
        const byFirstLetter = new Map();
        const rank = new Map();
        for (const word of frequent.split(/\r?\n/)) {
          rank.set(word, rank.size);
          if (!byFirstLetter.has(word[0])) byFirstLetter.set(word[0], []);
          byFirstLetter.get(word[0]).push(word);
        }
        englishDictionary = {rank, byFirstLetter, alphabetical: alphabetical.split(/\r?\n/)};
        return true;
      })
      .catch(() => {
        englishDictionaryRequest = null;
        return false;
      });
  }
  return englishDictionaryRequest;
}

function completeWritingWord(prefix, limit, topic = 'general') {
  const matches = new Set();
  const collect = words => {
    for (const word of words) {
      if (matches.size >= limit) break;
      if (word !== prefix && word.startsWith(prefix)) matches.add(word);
    }
  };
  const frequent = isMhpssWritingTopic(topic)?[]:(englishDictionary?.byFirstLetter.get(prefix[0]) ?? []);
  collect(contextIndex(topic).words);
  collect(contextualVocabulary.bengali.map(term=>term.toLowerCase()));
  collect(contextIndex('general').words);
  collect(frequent);

  const words = isMhpssWritingTopic(topic)?null:englishDictionary?.alphabetical;
  if (words && matches.size < limit) {
    let start = 0;
    let end = words.length;
    while (start < end) {
      const middle = Math.floor((start + end) / 2);
      if (words[middle] < prefix) start = middle + 1;
      else end = middle;
    }
    for (let index = start; words[index]?.startsWith(prefix) && matches.size < limit; index++) {
      if (words[index] !== prefix) matches.add(words[index]);
    }
  }
  return matches;
}

function writingSuggestions(value, caret, topic) {
  const base=primaryWritingTopic(topic);
  const starters=writingStarters[base] || [];
  if (!value.trim()) {
    return starters.map(text => ({label: text.trim() + '…', text, start: 0, end: value.length}));
  }

  const before = value.slice(0, caret);
  const after = value.slice(caret);
  const word = before.match(/[\p{L}\p{M}]+$/u)?.[0];
  const previous = before.match(/([\p{L}\p{M}]+)([ \t.,!?।]+)$/u);
  const token = word || previous?.[1];
  const items = [];
  const add = (label, text, start, end) => items.push({label, text, start, end});
  const typed = before.toLowerCase().normalize('NFC');
  if (!after && typed.length >= 4) {
    for (const starter of starters) {
      if (starter.toLowerCase().startsWith(typed) && starter.length > before.length) {
        add(starter.trim() + '…', starter, 0, caret);
      }
    }
  }
  // Match the longest typed phrase suffix rather than the full note. This
  // permits phrase completion midway through a sentence without altering it.
  // Only the matching suffix is replaced, from the caret backwards.
  if (!/^[\p{L}\p{M}\d@_-]/u.test(after) && word) {
    const suffix=before.match(/[\p{L}\p{M}]+(?:[ -]+[\p{L}\p{M}]+){0,5}$/u)?.[0]||'';
    const positions=[0,...Array.from(suffix.matchAll(/ +/g),m=>m.index+m[0].length)];
    for (const offset of positions) {
      const phrase=suffix.slice(offset), key=phrase.toLowerCase().normalize('NFC');
      const matches=contextIndex(topic).terms.filter(({normalized})=>normalized.startsWith(key)&&normalized!==key);
      if(key.length<2||!matches.length) continue;
      for(const {term} of matches.slice(0,5-items.length)) {
        const start=caret-phrase.length;
        const text=start===0||/^[A-Z]/.test(phrase) ? term : term[0].toLowerCase()+term.slice(1);
        add(text,text,start,caret);
      }
      break;
    }
  }
  const repeated = before.match(/(?:^|[^\p{L}\p{M}])(the|and|of|to|in|with|এবং|এর)( +)(\1)( *[.,!?।]?)$/iu);
  if (repeated && !/^[\p{L}\p{M}]/u.test(after)) {
    const [, , spacing, duplicate, tail] = repeated;
    const start = caret - spacing.length - duplicate.length - tail.length;
    add('Remove repeated “' + duplicate + '”', '', start, caret - tail.length);
  }
  const punctuation = before.match(/ {2,}$| +[!?।]$/u);
  if (punctuation) {
    const text = /[!?।]/u.test(punctuation[0]) ? punctuation[0].trim() : ' ';
    add('Fix spacing', text, punctuation.index, caret);
  }
  if (token && !/^[\p{L}\p{M}\d@_-]/u.test(after)) {
    const key = token.toLowerCase().normalize('NFC');
    const end = word ? caret : caret - previous[2].length;
    const start = end - token.length;
    const preceding = value.slice(0, start);
    if (/[\p{L}\p{M}\d@_/'’.-]$/u.test(preceding)) return items;
    const originalCase = text => /^[A-Z]/.test(token) ? text[0].toUpperCase() + text.slice(1) : text;
    const correction = writingTypos.get(key);
    if (correction) add('Spelling: ' + originalCase(correction), originalCase(correction), start, end);
    if (!correction && word && (/^[a-z]+$/.test(key) || Array.from(key).length >= 2)) {
      for (const match of completeWritingWord(key, 5 - items.length, topic)) {
        add(originalCase(match), originalCase(match), start, end);
      }
    }
  }
  return [...new Map(items.map(item=>[item.start+':'+item.end+':'+item.text.toLowerCase(),item])).values()].slice(0,7);
}

let writingPointerDown=false, writingPointerGuardInstalled=false;
function ensureWritingPointerGuard(){
  if(writingPointerGuardInstalled)return;
  writingPointerGuardInstalled=true;
  document.addEventListener('pointerdown',()=>{writingPointerDown=true;},true);
  for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>{writingPointerDown=false;},true);
  window.addEventListener('blur',()=>{writingPointerDown=false;});
}
function addWritingAssist(control, topic, anchor, position = 'beforeend') {
  if (!control || control.dataset.writingAssist || !topic || !anchor || !['INPUT','TEXTAREA'].includes(control.tagName) || (control.tagName==='INPUT'&&control.type!=='text')) return;
  control.dataset.writingAssist = topic;
  ensureWritingPointerGuard();
  const panel = document.createElement('div');
  panel.className = 'writing-assist';
  panel.hidden = true;
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', (writingTopicLabels[primaryWritingTopic(topic)] || 'Writing') + ' suggestions');
  anchor.insertAdjacentElement(position, panel);

  // Spellcheck runs through this local assistant, including on browsers with enhanced online spellcheck.
  const markSpelling = makeSpellingOverlay(control);
  control.spellcheck = false;
  control.setAttribute('autocorrect', 'off');
  let composing = false;
  let dismissed = false;
  let reviewedValue;
  let grammarEdits = [];
  let spellingTimer, hideTimer;

  const hide = () => {
    panel.hidden = true;
    panel.replaceChildren();
  };
  // Keep the target of a pointer click stationary until its click fires.
  // Hiding a panel on pointer-induced blur can resize/recenter a dialog
  // before the click lands on Save, Close or the next field.
  const deferHide=()=>{
    clearTimeout(hideTimer);
    const close=()=>{
      if(!control.isConnected)return;
      if(document.activeElement===control||panel.contains(document.activeElement))return;
      if(writingPointerDown){hideTimer=setTimeout(close,80);return;}
      hide();
    };
    hideTimer=setTimeout(close,100);
  };
  const refresh = (includeActiveWord = false) => {
    if (document.activeElement !== control) return;
    clearTimeout(hideTimer);
    hide();
    if (composing || control.disabled || control.readOnly || control.selectionStart !== control.selectionEnd) return;
    const value = control.value;
    const suggestions = writingSuggestions(value, control.selectionStart, topic);
    if (value !== reviewedValue) {
      reviewedValue = value;
      grammarEdits = control.tagName==='TEXTAREA' ? reviewWritingGrammar(value).slice(0,8) : [];
    }
    const spellingIssues = reviewWritingSpelling(value, includeActiveWord ? -1 : control.selectionStart, topic);
    markSpelling(value, spellingIssues);
    if (!suggestions.length && !grammarEdits.length && !spellingIssues.length) return;
    const title = document.createElement('small');
    const name=writingTopicLabels[primaryWritingTopic(topic)] || 'Writing';
    title.textContent = value.trim() ? name+' · suggestions' : name+' · sentence starters';
    if (suggestions.length) panel.append(title);
    const grammar = document.createElement('div');
    grammar.className = 'writing-grammar';
    grammar.setAttribute('role', 'group');
    grammar.setAttribute('aria-label', 'English grammar review');
    const makeChoice = ({label, text, start, end}, keepOpen = false) => {
      if (control.maxLength >= 0 && value.length - (end - start) + text.length > control.maxLength) return null;
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.textContent = label;
      choice.addEventListener('pointerdown', event => event.preventDefault());
      choice.addEventListener('click', () => {
        if (control.disabled || control.readOnly || control.value !== value || !control.getClientRects().length) {
          hide();
          return;
        }
        control.setRangeText(text, start, end, 'end');
        control.focus();
        control.dispatchEvent(new Event('input', {bubbles: true}));
        if (keepOpen) refresh(true);
        else hide();
      });
      return choice;
    };
    const spelling = document.createElement('div');
    if (spellingIssues.length) {
      spelling.className = 'writing-grammar writing-spelling';
      spelling.setAttribute('role', 'group');
      spelling.setAttribute('aria-label', 'Spelling review');
      const heading = document.createElement('strong');
      heading.textContent = 'Spelling review';
      spelling.append(heading);
      for (const issue of spellingIssues) {
        const row = document.createElement('div');
        row.className = 'writing-spelling-row';
        const original = document.createElement('span');
        original.textContent = issue.original;
        original.className = 'writing-spelling-word';
        row.append(original);
        for (const text of issue.corrections) {
          const choice = makeChoice({...issue, text, label: text}, true);
          if (!choice) continue;
          choice.setAttribute('aria-label', 'Replace ' + issue.original + ' with ' + text);
          row.append(choice);
        }
        if (row.childElementCount === 1) {
          const note = document.createElement('small');
          note.textContent = 'No close match';
          row.append(note);
        }
        spelling.append(row);
      }
    }
    for (const suggestion of [...suggestions, ...grammarEdits]) {
      const choice = makeChoice(suggestion);
      if (!choice) continue;
      const {text} = suggestion;
      if (!suggestion.reasons) {
        panel.append(choice);
        continue;
      }
      const review = document.createElement('div');
      review.className = 'writing-grammar-item';
      const reason = document.createElement('small');
      reason.textContent = suggestion.reasons.join(' ');
      const original = document.createElement('p');
      original.textContent = 'Original: ' + suggestion.original;
      const preview = document.createElement('p');
      preview.textContent = 'Suggested: ' + text;
      review.append(reason, original, preview, choice);
      grammar.append(review);
    }
    if (grammar.childElementCount) {
      const heading = document.createElement('strong');
      heading.textContent = 'English grammar review';
      grammar.prepend(heading);
      panel.append(grammar);
    }
    if (spellingIssues.length) panel.append(spelling);
    panel.hidden = !spellingIssues.length && !panel.querySelector('button');
  };

  control.addEventListener('focus', () => {
    if (englishDictionary || isMhpssWritingTopic(topic)) return;
    loadEnglishDictionary().then(loaded => {
      if (loaded && !dismissed && document.activeElement === control) refresh();
    });
  });
  for (const event of ['focus', 'input', 'click', 'select', 'keyup']) {
    control.addEventListener(event, e => {
      if (event !== 'keyup' || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
        dismissed = false;
        refresh();
        clearTimeout(spellingTimer);
        spellingTimer = setTimeout(() => { if (!dismissed) refresh(true); }, 500);
      }
    });
  }
  control.addEventListener('compositionstart', () => { composing = true; hide(); markSpelling('', []); });
  control.addEventListener('compositionend', () => { composing = false; refresh(true); });
  control.addEventListener('blur', event => {
    if (!panel.contains(event.relatedTarget)) {
      deferHide();
      if(isMhpssWritingTopic(topic)){
        clearTimeout(spellingTimer);reviewedValue=undefined;grammarEdits=[];
        markSpelling('',[]);
      }else markSpelling(control.value, reviewWritingSpelling(control.value, -1, topic));
    }
  });
  panel.addEventListener('focusout', event => {
    if (event.relatedTarget !== control && !panel.contains(event.relatedTarget)) deferHide();
  });
  const dismiss = event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      control.focus();
      dismissed = true;
      hide();
    }
  };
  control.addEventListener('keydown', dismiss);
  panel.addEventListener('keydown', dismiss);
  control.form?.addEventListener('reset', () => { hide(); markSpelling('', []); });
}

// Static tool forms share the same locally processed writing interface.
function attachWritingFields(root, fields) {
  for (const [selector,topic] of Object.entries(fields)) {
    const control=root.querySelector(selector);
    const anchor=control?.closest('label') || control?.parentElement;
    if(!anchor||control.dataset.writingAssist)continue;
    if(anchor.tagName==='LABEL'){
      // Keep label and suggestions together as ONE grid item. The label still
      // owns the control; buttons remain outside its interactive region.
      const block=document.createElement('div');block.className='writing-field-block';
      for(const name of ['wide','opd-wide','full-width'])if(anchor.classList.contains(name))block.classList.add(name);
      anchor.before(block);block.append(anchor);
      addWritingAssist(control,topic,block);
    }else addWritingAssist(control,topic,anchor);
  }
}
