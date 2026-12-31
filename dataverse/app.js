const schema = {"registers":[{"tab":"OPD","title":"Outpatient department","description":"Consultations, examinations and treatment","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"entryLabel":"Date","displayLabel":"Date"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"c8","label":"Consultation","type":"select","options":"consultation","entryLabel":"Consultation","displayLabel":"Consultation"},{"id":"c9","label":"Type of Community","type":"select","options":"community","entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Identity"},{"title":"Assessment","fields":[{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","entryLabel":"Type of Disability","displayLabel":"Type of Disability"},{"id":"c15","label":"BP / MUAC (mm)","type":"text","displayLabel":"Blood pressure mmHg (millimetres of mercury)","sheetLabel":"BP","entryLabel":"Blood pressure (mmHg)"},{"id":"muac","label":"MUAC (mm)","type":"number","min":0,"entryLabel":"MUAC (mm)","displayLabel":"MUAC (Mid-Upper Arm Circumference) (mm)"},{"id":"c16","label":"Respiratory Rate","type":"number","min":0,"displayLabel":"Respiratory rate (breaths/min)","entryLabel":"Respiratory rate (breaths/min)"},{"id":"c17","label":"Pulse Rate","type":"number","min":0,"displayLabel":"Pulse rate (beats/min)","entryLabel":"Pulse rate (beats/min)"},{"id":"c18","label":"Temp","type":"number","min":0,"displayLabel":"Temperature (°C)","entryLabel":"Temperature (°C)"},{"id":"c19","label":"Under-5 Weight(kg)","type":"number","min":0,"entryLabel":"Under-5 Weight(kg)","displayLabel":"Under-5 Weight(kg)"},{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","entryLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno","entryLabel":"Past / Family History","displayLabel":"Past / Family History"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice","entryLabel":"History details"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"}],"displayTitle":"Assessment"},{"title":"Diagnosis and care","fields":[{"id":"c23","label":"Primary Diagnosis","type":"text","entryLabel":"Primary Diagnosis","displayLabel":"Primary Diagnosis"},{"id":"c24","label":"Secondary Diagnosis","type":"text","entryLabel":"Secondary Diagnosis","displayLabel":"Secondary Diagnosis"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-01","displayLabel":"Disease-01"},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-02","displayLabel":"Disease-02"},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-03","displayLabel":"Disease-03"},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-04","displayLabel":"Disease-04"},{"id":"cvdChoice","label":"CVD Risk Percentage (Non Lab Based)","type":"select","options":"cvdChoice","entryLabel":"CVD Risk Percentage (Non Lab Based)","displayLabel":"CVD (Cardiovascular Disease) Risk Percentage — Non Lab (Laboratory) Based"},{"id":"c29","label":"CVD Risk Percentage (Non Lab Based)","type":"number","min":0,"max":100,"displayLabel":"CVD (Cardiovascular Disease) risk (%)","when":"cvdChoice","cvdOutput":true,"hint":"Calculated using WHO (World Health Organization) South Asia 2019 when selected below. Enter a clinician-recorded result only for a recorded clinical assessment.","entryLabel":"CVD risk (%)"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"entryLabel":"Medication","displayLabel":"Medication"},{"id":"c31","label":"Follow up outcome/Date","type":"textarea","when":"c8","whenValue":"FC","entryLabel":"Follow up outcome/Date","displayLabel":"Follow up outcome/Date"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician on that date","displayLabel":"Clinician on that date"},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status","entryLabel":"Patient Status (Color)","displayLabel":"Patient Status (Color)"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"entryLabel":"Registrar","displayLabel":"Registrar"},{"id":"c35","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"}],"displayTitle":"Diagnosis and care"},{"title":"WHO South Asia 2019 CVD assessment","fields":[{"id":"cvdMethod","label":"CVD assessment method","type":"select","options":"cvdNonlabMethod","hint":"WHO (World Health Organization) 2019 South Asia, 10-year first-event risk; age 40–74. Enter verified measurements, not guesses.","cvdExtension":true,"entryLabel":"CVD assessment method","displayLabel":"CVD (Cardiovascular Disease) assessment method"},{"id":"cvdEstablished","label":"Established cardiovascular disease","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Established cardiovascular disease","displayLabel":"Established cardiovascular disease"},{"id":"cvdSmoking","label":"Current smoking (WHO chart)","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Current smoking (WHO chart)","displayLabel":"Current smoking — WHO (World Health Organization) chart"},{"id":"cvdWeightKg","label":"Measured adult weight for CVD (kg)","type":"number","min":0,"max":350,"cvdExtension":true,"entryLabel":"Measured adult weight for CVD (kg)","displayLabel":"Measured adult weight for CVD (Cardiovascular Disease) (kg)"},{"id":"cvdHeightCm","label":"Measured adult height for CVD (cm)","type":"number","min":0,"max":300,"cvdExtension":true,"entryLabel":"Measured adult height for CVD (cm)","displayLabel":"Measured adult height for CVD (Cardiovascular Disease) (cm)"}],"displayTitle":"WHO (World Health Organization) South Asia 2019 CVD (Cardiovascular Disease) assessment"}],"ageField":"c4","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"serviceDateField":"c2","displayTab":"OPD (Outpatient Department)","displayTitle":"Outpatient department","displayDescription":"Consultations, examinations and treatment","template":"dataverse/templates/opd.xlsx","offlineTemplate":"dataverse/templates/opd-offline.html","offlineZip":"dataverse/templates/opd-offline-app.zip"},{"tab":"NCD","title":"Noncommunicable diseases","description":"Assessments, counselling and follow-up","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"entryLabel":"Date","displayLabel":"Date"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"c8","label":"Consultation","type":"select","options":"consultation","entryLabel":"Consultation","displayLabel":"Consultation"},{"id":"c9","label":"Type of Community","type":"select","options":"community","entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c10","label":"Sub-block/Village","type":"text","campLocation":"subblock","entryLabel":"Sub-block/Village","displayLabel":"Sub-block/Village"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"c12","label":"Camp/ Upazila","type":"text","campLocation":"camp","communityField":"c9","entryLabel":"Camp/ Upazila","displayLabel":"Camp/ Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Identity"},{"title":"Assessment","fields":[{"id":"c13","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","entryLabel":"Type of Disability","displayLabel":"Type of Disability"},{"id":"c15","label":"BP","type":"text","displayLabel":"Blood pressure mmHg (millimetres of mercury)","entryLabel":"Blood pressure (mmHg)"},{"id":"c16","label":"RR","type":"number","min":0,"displayLabel":"Respiratory rate (breaths/min)","entryLabel":"Respiratory rate (breaths/min)"},{"id":"c17","label":"PR","type":"number","min":0,"displayLabel":"Pulse rate (beats/min)","entryLabel":"Pulse rate (beats/min)"},{"id":"c18","label":"Temp","type":"number","min":0,"displayLabel":"Temperature (°C)","entryLabel":"Temperature (°C)"},{"id":"c19","label":"Patient Complaint","type":"textarea","entryLabel":"Patient Complaint","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno","entryLabel":"Past / Family History","displayLabel":"Past / Family History"},{"id":"c20","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice","entryLabel":"History details"},{"id":"c21","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"}],"displayTitle":"Assessment"},{"title":"Diagnosis and risk","fields":[{"id":"c22","label":"Primary Diagnosis","type":"text","entryLabel":"Primary Diagnosis","displayLabel":"Primary Diagnosis"},{"id":"c23","label":"Disease-01","type":"select","options":"ncd","searchable":true,"entryLabel":"Disease-01","displayLabel":"Disease-01"},{"id":"c24","label":"Disease-02","type":"select","options":"ncd","searchable":true,"entryLabel":"Disease-02","displayLabel":"Disease-02"},{"id":"c25","label":"Disease-03","type":"select","options":"ncd","searchable":true,"entryLabel":"Disease-03","displayLabel":"Disease-03"},{"id":"c26","label":"Disease-04","type":"select","options":"ncd","searchable":true,"entryLabel":"Disease-04","displayLabel":"Disease-04"},{"id":"c27","label":"CVD Risk Percentage          (Lab Based)","type":"number","min":0,"max":100,"cvdOutput":true,"hint":"Calculated using WHO (World Health Organization) South Asia 2019 when selected below. Enter a clinician-recorded result only for a recorded clinical assessment.","entryLabel":"CVD Risk Percentage          (Lab Based)","displayLabel":"CVD (Cardiovascular Disease) Risk Percentage          — Lab (Laboratory) Based"},{"id":"cvdChoice","label":"CVD Risk Percentage (Non Lab Based)","type":"select","options":"cvdChoice","entryLabel":"CVD Risk Percentage (Non Lab Based)","displayLabel":"CVD (Cardiovascular Disease) Risk Percentage — Non Lab (Laboratory) Based"},{"id":"c28","label":"CVD Risk Percentage          (Non Lab Based)","type":"number","min":0,"max":100,"displayLabel":"CVD (Cardiovascular Disease) risk (%)","when":"cvdChoice","cvdOutput":true,"hint":"Calculated using WHO (World Health Organization) South Asia 2019 when selected below. Enter a clinician-recorded result only for a recorded clinical assessment.","entryLabel":"CVD risk (%)"}],"displayTitle":"Diagnosis and risk"},{"title":"Follow-up and treatment","fields":[{"id":"c29","label":"Lifestyle counselling provided","type":"select","options":"binary","entryLabel":"Lifestyle counselling provided","displayLabel":"Lifestyle counselling provided"},{"id":"c30","label":"Follow-up RBS (mmol/L)","type":"number","min":0,"entryLabel":"Follow-up RBS (mmol/L)","displayLabel":"Follow-up RBS (Random Blood Sugar) mmol/L (millimoles per litre)"},{"id":"c31","label":"Stopped tobacco","type":"select","options":"binary","entryLabel":"Stopped tobacco","displayLabel":"Stopped tobacco"},{"id":"c32","label":"Medication taken yesterday","type":"select","options":"binary","entryLabel":"Medication taken yesterday","displayLabel":"Medication taken yesterday"},{"id":"c33","label":"Change in medication","type":"select","options":"binary","entryLabel":"Change in medication","displayLabel":"Change in medication"},{"id":"c34","label":"Uninterrupted NCD treatment","type":"select","options":"binary","entryLabel":"Uninterrupted NCD treatment","displayLabel":"Uninterrupted NCD (Noncommunicable Disease) treatment"},{"id":"c35","label":"Medication","type":"textarea","medicationPicker":true,"entryLabel":"Medication","displayLabel":"Medication"},{"id":"c36","label":"Follow-up outcome / date","type":"textarea","when":"c8","whenValue":"FC","entryLabel":"Follow-up outcome / date","displayLabel":"Follow-up outcome / date"},{"id":"c37","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician on that date","displayLabel":"Clinician on that date"},{"id":"c38","label":"Patient Status (Color)","type":"select","options":"status","entryLabel":"Patient Status (Color)","displayLabel":"Patient Status (Color)"},{"id":"c39","label":"Registrar","type":"select","options":"registrar","searchable":true,"entryLabel":"Registrar","displayLabel":"Registrar"},{"id":"c40","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"}],"displayTitle":"Follow-up and treatment"},{"title":"Lifestyle and measurements","fields":[{"id":"c41","label":"Current use of Tobacco","type":"select","options":"tobacco","entryLabel":"Current use of Tobacco","displayLabel":"Current use of Tobacco"},{"id":"c42","label":"Current Use of Added Salt","type":"select","options":"binary","entryLabel":"Current Use of Added Salt","displayLabel":"Current Use of Added Salt"},{"id":"c43","label":"Weight (kg)","type":"number","min":0,"entryLabel":"Weight (kg)","displayLabel":"Weight (kg)"},{"id":"c44","label":"Height (cm)","type":"number","min":0,"entryLabel":"Height (cm)","displayLabel":"Height (cm)"},{"id":"c45","label":"BMI (kg/m²)","type":"calculated","min":0,"entryLabel":"BMI (kg/m²)","displayLabel":"BMI (Body Mass Index) kg/m² (kilograms per square metre)"},{"id":"c46","label":"Assessment RBS (mmol/L)","type":"number","min":0,"entryLabel":"Assessment RBS (mmol/L)","displayLabel":"Assessment RBS (Random Blood Sugar) mmol/L (millimoles per litre)"},{"id":"c47","label":"Serum creatinine (mg/dL)","type":"number","min":0,"entryLabel":"Serum creatinine (mg/dL)","displayLabel":"Serum creatinine mg/dL (milligrams per decilitre)"}],"displayTitle":"Lifestyle and measurements"},{"title":"WHO South Asia 2019 CVD assessment","fields":[{"id":"cvdMethod","label":"CVD assessment method","type":"select","options":"cvdBothMethod","hint":"WHO (World Health Organization) 2019 South Asia, 10-year first-event risk; age 40–74. Enter verified measurements, not guesses.","cvdExtension":true,"entryLabel":"CVD assessment method","displayLabel":"CVD (Cardiovascular Disease) assessment method"},{"id":"cvdEstablished","label":"Established cardiovascular disease","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Established cardiovascular disease","displayLabel":"Established cardiovascular disease"},{"id":"cvdSmoking","label":"Current smoking (WHO chart)","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Current smoking (WHO chart)","displayLabel":"Current smoking — WHO (World Health Organization) chart"},{"id":"cvdDiabetes","label":"Diagnosed diabetes (WHO chart)","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Diagnosed diabetes (WHO chart)","displayLabel":"Diagnosed diabetes — WHO (World Health Organization) chart"},{"id":"cvdCholesterol","label":"Measured total cholesterol (mmol/L)","type":"number","min":0,"max":30,"cvdExtension":true,"entryLabel":"Measured total cholesterol (mmol/L)","displayLabel":"Measured total cholesterol mmol/L (millimoles per litre)"}],"displayTitle":"WHO (World Health Organization) South Asia 2019 CVD (Cardiovascular Disease) assessment"}],"ageField":"c4","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"c10","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"serviceDateField":"c2","displayTab":"NCD (Noncommunicable Disease)","displayTitle":"Noncommunicable diseases","displayDescription":"Assessments, counselling and follow-up","template":"dataverse/templates/ncd.xlsx","offlineTemplate":"dataverse/templates/ncd-offline.html","offlineZip":"dataverse/templates/ncd-offline-app.zip"},{"tab":"Referred In","title":"Referred in","description":"Incoming referrals and services received","groups":[{"title":"Referral and identity","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Client ID / referral form number","type":"text","entryLabel":"Client ID / referral form number","displayLabel":"Client ID (Identification) / referral form number"},{"id":"c3","label":"Date","type":"date","required":true,"past":true,"entryLabel":"Date","displayLabel":"Date"},{"id":"c4","label":"Time","type":"time","entryLabel":"Time","displayLabel":"Time"},{"id":"c5","label":"Name Of Patient","type":"text","required":true,"entryLabel":"Name Of Patient","displayLabel":"Name Of Patient"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c6","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c7","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"c8","label":"Contact (Number)","type":"text","entryLabel":"Contact (Number)","displayLabel":"Contact (Number)"},{"id":"c9","label":"Sub-block/ Village","type":"text","campLocation":"subblock","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"c10","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"c11","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"addressCommunity","label":"Community","type":"select","locationExtension":true,"options":"community","entryLabel":"Community","displayLabel":"Community"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"refugeeProgress","label":"ProGres ID","type":"text","identityExtension":true,"entryLabel":"ProGres ID","displayLabel":"ProGres ID (Profile Global Registration System identifier)"},{"id":"refugeeFcn","label":"FCN","type":"text","identityExtension":true,"entryLabel":"FCN","displayLabel":"FCN (Family Count Number)"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Referral and identity"},{"title":"Receiving details","fields":[{"id":"c12","label":"Diagnosis at Initiating Facility","type":"text","entryLabel":"Diagnosis at Initiating Facility","displayLabel":"Diagnosis at Initiating Facility"},{"id":"c13","label":"Summary of Service Received at Initiating Facility","type":"textarea","entryLabel":"Summary of Service Received at Initiating Facility","displayLabel":"Summary of Service Received at Initiating Facility"},{"id":"c14","label":"Referred From","type":"text","required":true,"entryLabel":"Referred From","displayLabel":"Referred From"}],"displayTitle":"Receiving details"}],"ageField":"c6","clinicalLocation":{"community":"addressCommunity","refugee":{"upazila":"refugeeUpazila","camp":"c11","block":"campBlock","subblock":"c9","household":"c10"},"host":{"upazila":"c11","union":"c10","ward":"hostWard","village":"c9"}},"clinicalIdentity":{"progress":"refugeeProgress","fcn":"refugeeFcn","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"serviceDateField":"c3","displayTab":"Referred In","displayTitle":"Referred in","displayDescription":"Incoming referrals and services received","template":"dataverse/templates/referred-in.xlsx","offlineTemplate":"dataverse/templates/referred-in-offline.html","offlineZip":"dataverse/templates/referred-in-offline-app.zip"},{"tab":"Referred Out","title":"Referred out","description":"Outgoing referrals and follow-up outcomes","groups":[{"title":"Referral and identity","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Number on Referral Form","type":"text","entryLabel":"Number on Referral Form","displayLabel":"Number on Referral Form"},{"id":"c3","label":"OPD Register Serial","type":"text","entryLabel":"OPD Register Serial","displayLabel":"OPD (Outpatient Department) Register Serial"},{"id":"c4","label":"Date","type":"date","required":true,"past":true,"entryLabel":"Date","displayLabel":"Date"},{"id":"c5","label":"Time","type":"time","entryLabel":"Time","displayLabel":"Time"},{"id":"c6","label":"Name","type":"text","required":true,"entryLabel":"Name","displayLabel":"Name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c7","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c8","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"c9","label":"Sub-block/ Village","type":"text","campLocation":"subblock","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"c10","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"c11","label":"Camp/ Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/ Upazila","displayLabel":"Camp/ Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"addressCommunity","label":"Community","type":"select","locationExtension":true,"options":"community","entryLabel":"Community","displayLabel":"Community"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"refugeeProgress","label":"ProGres ID","type":"text","identityExtension":true,"entryLabel":"ProGres ID","displayLabel":"ProGres ID (Profile Global Registration System identifier)"},{"id":"refugeeFcn","label":"FCN","type":"text","identityExtension":true,"entryLabel":"FCN","displayLabel":"FCN (Family Count Number)"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Referral and identity"},{"title":"Transfer and follow-up","fields":[{"id":"c12","label":"Patient Complaint","type":"textarea","entryLabel":"Patient Complaint","displayLabel":"Patient Complaint"},{"id":"c13","label":"Name of Attendents & Contact Number","type":"text","entryLabel":"Name of Attendents & Contact Number","displayLabel":"Name of Attendents & Contact Number"},{"id":"c14","label":"Reason Of Refer","type":"select","required":true,"options":"referral","entryLabel":"Reason Of Refer","displayLabel":"Reason Of Refer"},{"id":"c15","label":"Refer Hospital","type":"text","required":true,"entryLabel":"Refer Hospital","displayLabel":"Refer Hospital"},{"id":"c16","label":"F/U Outcome","type":"textarea","entryLabel":"F/U Outcome","displayLabel":"F/U (Follow-up) Outcome"},{"id":"c17","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"}],"displayTitle":"Transfer and follow-up"}],"ageField":"c7","clinicalLocation":{"community":"addressCommunity","refugee":{"upazila":"refugeeUpazila","camp":"c11","block":"campBlock","subblock":"c9","household":"c10"},"host":{"upazila":"c11","union":"c10","ward":"hostWard","village":"c9"}},"clinicalIdentity":{"progress":"refugeeProgress","fcn":"refugeeFcn","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"serviceDateField":"c4","displayTab":"Referred Out","displayTitle":"Referred out","displayDescription":"Outgoing referrals and follow-up outcomes","template":"dataverse/templates/referred-out.xlsx","offlineTemplate":"dataverse/templates/referred-out-offline.html","offlineZip":"dataverse/templates/referred-out-offline-app.zip"},{"tab":"PWD","title":"Persons with disabilities","description":"Disability register and consultations","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"entryLabel":"Date","displayLabel":"Date"},{"id":"c3","label":"Name","type":"text","required":true,"entryLabel":"Name","displayLabel":"Name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"c6","label":"FCN","type":"text","entryLabel":"FCN","displayLabel":"FCN (Family Count Number)"},{"id":"c7","label":"Progress ID/ NID","type":"text","entryLabel":"Progress ID/ NID","displayLabel":"proGres ID (Profile Global Registration System identifier)/ NID (National Identity)"},{"id":"c8","label":"Consultation","type":"select","options":"consultation","entryLabel":"Consultation","displayLabel":"Consultation"},{"id":"c9","label":"Community","type":"select","options":"community","entryLabel":"Community","displayLabel":"Community"},{"id":"c10","label":"Sub-block/ Village","type":"text","campLocation":"subblock","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","communityField":"c9","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Identity"},{"title":"Consultation details","fields":[{"id":"c13","label":"Chief Complains","type":"textarea","displayLabel":"Patient Complaint","entryLabel":"Patient Complaint"},{"id":"c14","label":"Types of Disability","type":"select","options":"disability","required":true,"entryLabel":"Types of Disability","displayLabel":"Types of Disability"},{"id":"c15","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"},{"id":"c16","label":"Clinician On Day","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician On Day","displayLabel":"Clinician On Day"}],"displayTitle":"Consultation details"}],"ageField":"c4","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"c10","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"serviceDateField":"c2","displayTab":"PWD (Persons with Disabilities)","displayTitle":"Persons with disabilities","displayDescription":"Disability register and consultations","template":"dataverse/templates/pwd.xlsx","offlineTemplate":"dataverse/templates/pwd-offline.html","offlineZip":"dataverse/templates/pwd-offline-app.zip"},{"tab":"Circumcision","title":"Circumcision","description":"Procedure register and follow-up","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"entryLabel":"Date","displayLabel":"Date"},{"id":"c3","label":"Patient Name","type":"text","required":true,"entryLabel":"Patient Name","displayLabel":"Patient Name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"AGE","type":"age","min":0,"max":125,"required":true,"entryLabel":"AGE","displayLabel":"AGE"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"MOHA / Progress ID / NID","type":"text","entryLabel":"MOHA / Progress ID / NID","displayLabel":"MOHA (Ministry of Home Affairs) / proGres ID (Profile Global Registration System identifier) / NID (National Identity)"},{"id":"c8","label":"Address","type":"textarea","entryLabel":"Address","displayLabel":"Address"},{"id":"c9","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"addressCommunity","label":"Community","type":"select","locationExtension":true,"options":"community","entryLabel":"Community","displayLabel":"Community"},{"id":"addressCamp","label":"Camp","type":"text","locationExtension":true,"campLocation":"camp","entryLabel":"Camp","displayLabel":"Camp"},{"id":"addressBlock","label":"Block","type":"text","locationExtension":true,"campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"addressSubBlock","label":"Sub-block","type":"text","locationExtension":true,"campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"hostUpazila","label":"Upazila","type":"text","locationExtension":true,"entryLabel":"Upazila","displayLabel":"Upazila"},{"id":"hostUnion","label":"Union","type":"text","locationExtension":true,"entryLabel":"Union","displayLabel":"Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"hostVillage","label":"Village","type":"text","locationExtension":true,"entryLabel":"Village","displayLabel":"Village"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Identity"},{"title":"Assessment and treatment","fields":[{"id":"c10","label":"RR","type":"number","min":0,"displayLabel":"Respiratory rate (breaths/min)","entryLabel":"Respiratory rate (breaths/min)"},{"id":"c11","label":"PR","type":"number","min":0,"displayLabel":"Pulse rate (beats/min)","entryLabel":"Pulse rate (beats/min)"},{"id":"c12","label":"Temp","type":"number","min":0,"displayLabel":"Temperature (°C)","entryLabel":"Temperature (°C)"},{"id":"c13","label":"Patient Complaint","type":"textarea","entryLabel":"Patient Complaint","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno","entryLabel":"Past / Family History","displayLabel":"Past / Family History"},{"id":"c14","label":"Past/Family History","type":"textarea","displayLabel":"History details","when":"historyChoice","entryLabel":"History details"},{"id":"c15","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"},{"id":"c16","label":"Diagnosis","type":"text","entryLabel":"Diagnosis","displayLabel":"Diagnosis"},{"id":"c17","label":"Medication","type":"textarea","medicationPicker":true,"entryLabel":"Medication","displayLabel":"Medication"}],"displayTitle":"Assessment and treatment"},{"title":"Referral and follow-up","fields":[{"id":"c18","label":"Referral Reason","type":"text","entryLabel":"Referral Reason","displayLabel":"Referral Reason"},{"id":"c19","label":"Referred From","type":"text","entryLabel":"Referred From","displayLabel":"Referred From"},{"id":"c20","label":"Referred To","type":"text","entryLabel":"Referred To","displayLabel":"Referred To"},{"id":"c21","label":"Follow up outcome","type":"textarea","entryLabel":"Follow up outcome","displayLabel":"Follow up outcome"},{"id":"c22","label":"Clinical site","type":"text","fixed":"MCH","entryLabel":"Clinical site","displayLabel":"Clinical site","hint":"MCH (Mother and Child Hospital)"},{"id":"c23","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician on that date","displayLabel":"Clinician on that date"},{"id":"c24","label":"Registrar","type":"select","options":"registrar","searchable":true,"entryLabel":"Registrar","displayLabel":"Registrar"}],"displayTitle":"Referral and follow-up"}],"ageField":"c4","clinicalLocation":{"community":"addressCommunity","refugee":{"upazila":"refugeeUpazila","camp":"addressCamp","block":"addressBlock","subblock":"addressSubBlock"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"},"address":"c8"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"serviceDateField":"c2","displayTab":"Circumcision","displayTitle":"Circumcision","displayDescription":"Procedure register and follow-up","template":"dataverse/templates/circumcision.xlsx","offlineTemplate":"dataverse/templates/circumcision-offline.html","offlineZip":"dataverse/templates/circumcision-offline-app.zip"},{"tab":"Hep-C","title":"Hepatitis C","description":"Treatment and follow-up milestones","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"1st Visit Date","type":"date","required":true,"past":true,"entryLabel":"1st Visit Date","displayLabel":"1st Visit Date"},{"id":"c3","label":"Patient Name","type":"text","required":true,"entryLabel":"Patient Name","displayLabel":"Patient Name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age (years)","type":"age","min":0,"max":125,"required":true,"displayLabel":"Age","entryLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"MOHA / Progress ID / NID","type":"text","entryLabel":"MOHA / Progress ID / NID","displayLabel":"MOHA (Ministry of Home Affairs) / proGres ID (Profile Global Registration System identifier) / NID (National Identity)"},{"id":"c8","label":"Consultation","type":"select","options":"consultation","entryLabel":"Consultation","displayLabel":"Consultation"},{"id":"c9","label":"Community","type":"select","options":"community","entryLabel":"Community","displayLabel":"Community"},{"id":"c10","label":"Address","type":"textarea","entryLabel":"Address","displayLabel":"Address"},{"id":"c11","label":"Camp No","type":"text","campLocation":"camp","communityField":"c9","entryLabel":"Camp No","displayLabel":"Camp No"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c12","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"hostUpazila","label":"Upazila","type":"text","locationExtension":true,"entryLabel":"Upazila","displayLabel":"Upazila"},{"id":"hostUnion","label":"Union","type":"text","locationExtension":true,"entryLabel":"Union","displayLabel":"Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"hostVillage","label":"Village","type":"text","locationExtension":true,"entryLabel":"Village","displayLabel":"Village"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Identity"},{"title":"Assessment and treatment","fields":[{"id":"c13","label":"BP","type":"text","displayLabel":"Blood pressure mmHg (millimetres of mercury)","entryLabel":"Blood pressure (mmHg)"},{"id":"c14","label":"RR","type":"number","min":0,"displayLabel":"Respiratory rate (breaths/min)","entryLabel":"Respiratory rate (breaths/min)"},{"id":"c15","label":"PR","type":"number","min":0,"displayLabel":"Pulse rate (beats/min)","entryLabel":"Pulse rate (beats/min)"},{"id":"c16","label":"Temp","type":"number","min":0,"displayLabel":"Temperature (°C)","entryLabel":"Temperature (°C)"},{"id":"c17","label":"Patient Complaint","type":"textarea","entryLabel":"Patient Complaint","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno","entryLabel":"Past / Family History","displayLabel":"Past / Family History"},{"id":"c18","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice","entryLabel":"History details"},{"id":"c19","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"},{"id":"c20","label":"CVD Risk % (>40 Years old)","type":"number","min":0,"max":100,"cvdOutput":true,"hint":"Calculated using WHO (World Health Organization) South Asia 2019 when selected below. Enter a clinician-recorded result only for a recorded clinical assessment.","entryLabel":"CVD Risk % (>40 Years old)","displayLabel":"CVD (Cardiovascular Disease) Risk % (>40 Years old)"},{"id":"c21","label":"Primary Diagnosis","type":"text","entryLabel":"Primary Diagnosis","displayLabel":"Primary Diagnosis"},{"id":"c22","label":"Secondary Diagnosis","type":"text","entryLabel":"Secondary Diagnosis","displayLabel":"Secondary Diagnosis"},{"id":"c23","label":"Medication","type":"textarea","medicationPicker":true,"entryLabel":"Medication","displayLabel":"Medication"},{"id":"c24","label":"Regimen Weeks","type":"number","min":0,"entryLabel":"Regimen Weeks","displayLabel":"Regimen Weeks"}],"displayTitle":"Assessment and treatment"},{"title":"Follow-up visits","fields":[{"id":"c25","label":"1st Follow-Up Visit","type":"date","entryLabel":"1st Follow-Up Visit","displayLabel":"1st Follow-Up Visit"},{"id":"c26","label":"2nd Follow-Up Visit","type":"date","entryLabel":"2nd Follow-Up Visit","displayLabel":"2nd Follow-Up Visit"},{"id":"c27","label":"3rd Follow-Up Visit","type":"date","entryLabel":"3rd Follow-Up Visit","displayLabel":"3rd Follow-Up Visit"},{"id":"c28","label":"12 Weeks Completed Dose Receive Date","type":"date","entryLabel":"12 Weeks Completed Dose Receive Date","displayLabel":"12 Weeks Completed Dose Receive Date"},{"id":"c29","label":"4th Follow-Up Visit","type":"date","entryLabel":"4th Follow-Up Visit","displayLabel":"4th Follow-Up Visit"},{"id":"c30","label":"5th Follow-Up Visit","type":"date","entryLabel":"5th Follow-Up Visit","displayLabel":"5th Follow-Up Visit"},{"id":"c31","label":"6th Follow-Up Visit","type":"date","entryLabel":"6th Follow-Up Visit","displayLabel":"6th Follow-Up Visit"},{"id":"c32","label":"24 Weeks Completed Dose Receive Date","type":"date","entryLabel":"24 Weeks Completed Dose Receive Date","displayLabel":"24 Weeks Completed Dose Receive Date"},{"id":"c33","label":"Post-assessment sample collection","type":"date","displayLabel":"Post-Assessment Sample Collection Date","entryLabel":"Post-Assessment Sample Collection Date"},{"id":"c34","label":"Post-assessment report on EWARS","type":"select","displayLabel":"Post-Assessment Report on EWARS (Early Warning, Alert and Response System; source label EWRS)","options":"ewars","entryLabel":"Post-Assessment Report on EWRS"}],"displayTitle":"Follow-up visits"},{"title":"Treatment outcome","fields":[{"id":"c35","label":"Treatment Status","type":"select","options":"treatment","entryLabel":"Treatment Status","displayLabel":"Treatment Status"},{"id":"c36","label":"Clinical site","type":"text","fixed":"MCH","entryLabel":"Clinical site","displayLabel":"Clinical site","hint":"MCH (Mother and Child Hospital)"},{"id":"c37","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician on that date","displayLabel":"Clinician on that date"},{"id":"c38","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"}],"displayTitle":"Treatment outcome"},{"title":"WHO South Asia 2019 CVD assessment","fields":[{"id":"cvdMethod","label":"CVD assessment method","type":"select","options":"cvdSingleMethod","hint":"WHO (World Health Organization) 2019 South Asia, 10-year first-event risk; age 40–74. Enter verified measurements, not guesses.","cvdExtension":true,"entryLabel":"CVD assessment method","displayLabel":"CVD (Cardiovascular Disease) assessment method"},{"id":"cvdEstablished","label":"Established cardiovascular disease","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Established cardiovascular disease","displayLabel":"Established cardiovascular disease"},{"id":"cvdSmoking","label":"Current smoking (WHO chart)","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Current smoking (WHO chart)","displayLabel":"Current smoking — WHO (World Health Organization) chart"},{"id":"cvdWeightKg","label":"Measured adult weight for CVD (kg)","type":"number","min":0,"max":350,"cvdExtension":true,"entryLabel":"Measured adult weight for CVD (kg)","displayLabel":"Measured adult weight for CVD (Cardiovascular Disease) (kg)"},{"id":"cvdHeightCm","label":"Measured adult height for CVD (cm)","type":"number","min":0,"max":300,"cvdExtension":true,"entryLabel":"Measured adult height for CVD (cm)","displayLabel":"Measured adult height for CVD (Cardiovascular Disease) (cm)"},{"id":"cvdDiabetes","label":"Diagnosed diabetes (WHO chart)","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Diagnosed diabetes (WHO chart)","displayLabel":"Diagnosed diabetes — WHO (World Health Organization) chart"},{"id":"cvdCholesterol","label":"Measured total cholesterol (mmol/L)","type":"number","min":0,"max":30,"cvdExtension":true,"entryLabel":"Measured total cholesterol (mmol/L)","displayLabel":"Measured total cholesterol mmol/L (millimoles per litre)"}],"displayTitle":"WHO (World Health Organization) South Asia 2019 CVD (Cardiovascular Disease) assessment"}],"ageField":"c4","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c11","block":"campBlock","subblock":"campSubBlock"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"},"address":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"serviceDateField":"c2","displayTab":"Hep-C (Hepatitis C)","displayTitle":"Hepatitis C","displayDescription":"Treatment and follow-up milestones","template":"dataverse/templates/hep-c.xlsx","offlineTemplate":"dataverse/templates/hep-c-offline.html","offlineZip":"dataverse/templates/hep-c-offline-app.zip"},{"tab":"IYCF - Pregnant Women","title":"IYCF-E · Pregnant women","description":"Pregnancy assessment, measurements and counselling.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service","entryLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month","entryLabel":"Reporting month","displayLabel":"Reporting month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true,"entryLabel":"Service type","displayLabel":"Service type"},{"id":"beneficiaryType","label":"Beneficiary type","type":"text","fixed":"Pregnant Women (PW)","entryLabel":"Beneficiary type","displayLabel":"Beneficiary type"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name","entryLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"ageUnit":"years","entryLabel":"Age","displayLabel":"Age"},{"id":"beneficiaryAgeCategory","label":"Age category","type":"calculated","calculation":"ageCategory","derivedFrom":["c4"],"entryLabel":"Age category","displayLabel":"Age category"},{"id":"c5","label":"Sex","type":"calculated","calculation":"femaleAgeBand","derivedFrom":["c4"],"options":"sex","entryLabel":"Sex","displayLabel":"Sex"},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text","entryLabel":"Previous register number (if available)","displayLabel":"Previous register number (if available)"}],"displayTitle":"Visit and beneficiary"},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostUpazila","label":"Host upazila","type":"text","entryLabel":"Host upazila","displayLabel":"Host upazila"},{"id":"hostUnion","label":"Host union / municipality","type":"text","entryLabel":"Host union / municipality","displayLabel":"Host union / municipality"},{"id":"hostWard","label":"Host ward","type":"text","entryLabel":"Host ward","displayLabel":"Host ward"},{"id":"hostVillage","label":"Host village / para","type":"text","entryLabel":"Host village / para","displayLabel":"Host village / para"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes","entryLabel":"Location details (with consent)","displayLabel":"Location details (with consent)"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Location and identifiers"},{"title":"Pregnancy and nutrition","fields":[{"id":"pregnancyWeeks","label":"Gestational age (weeks)","type":"number","min":0,"max":42,"integer":true,"entryLabel":"Gestational age (weeks)","displayLabel":"Gestational age (weeks)"},{"id":"expectedDelivery","label":"Expected date of delivery","type":"date","entryLabel":"Expected date of delivery","displayLabel":"Expected date of delivery"},{"id":"iycfDisability","label":"PWD identification","type":"select","options":"iycfDisability","searchable":true,"entryLabel":"PWD identification","displayLabel":"PWD (Persons with Disabilities) identification"},{"id":"assessmentType","label":"Assessment type","type":"select","options":"iycfAssessment","searchable":true,"entryLabel":"Assessment type","displayLabel":"Assessment type"},{"id":"ancCount","label":"ANC check-up number","type":"number","min":0,"max":100,"integer":true,"entryLabel":"ANC check-up number","displayLabel":"ANC (Antenatal Care) check-up number"},{"id":"maternalHeight","label":"Mother’s height (cm)","type":"number","min":0,"max":300,"entryLabel":"Mother’s height (cm)","displayLabel":"Mother’s height (cm)"},{"id":"maternalWeight","label":"Mother’s weight (kg)","type":"number","min":0,"max":350,"entryLabel":"Mother’s weight (kg)","displayLabel":"Mother’s weight (kg)"},{"id":"maternalMuac","label":"Mother’s MUAC (cm)","type":"number","min":0,"max":100,"entryLabel":"Mother’s MUAC (cm)","displayLabel":"Mother’s MUAC (Mid-Upper Arm Circumference) (cm)"},{"id":"maternalNutrition","label":"Nutritional status","type":"select","options":"iycfNutritionStatus","searchable":true,"entryLabel":"Nutritional status","displayLabel":"Nutritional status"},{"id":"counsellingTopic","label":"Counselling topic or code","type":"textarea","writingTopic":"notes","entryLabel":"Counselling topic or code","displayLabel":"Counselling topic or code"},{"id":"iycfFollowUp","label":"Follow-up outcome / date","type":"textarea","writingTopic":"notes","when":"iycfServiceType","whenValue":"Follow-up","entryLabel":"Follow-up outcome / date","displayLabel":"Follow-up outcome / date"}],"displayTitle":"Pregnancy and nutrition"},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","entryLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno","entryLabel":"Past / Family History","displayLabel":"Past / Family History"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice","entryLabel":"History details"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-01","displayLabel":"Disease-01"},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-02","displayLabel":"Disease-02"},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-03","displayLabel":"Disease-03"},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-04","displayLabel":"Disease-04"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"entryLabel":"Medication","displayLabel":"Medication"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician on that date","displayLabel":"Clinician on that date"},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status","entryLabel":"Patient Status (Color)","displayLabel":"Patient Status (Color)"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"entryLabel":"Registrar","displayLabel":"Registrar"},{"id":"c35","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH","entryLabel":"Clinical site","displayLabel":"Clinical site","hint":"MCH (Mother and Child Hospital)"}],"displayTitle":"Clinical details and staff"}],"displayTab":"IYCF (Infant and Young Child Feeding) - Pregnant Women","displayTitle":"IYCF-E (Infant and Young Child Feeding in Emergencies) · Pregnant women","displayDescription":"Pregnancy assessment, measurements and counselling.","template":"dataverse/templates/iycf-pregnant-women.xlsx","offlineTemplate":"dataverse/templates/iycf-pregnant-women-offline.html","offlineZip":"dataverse/templates/iycf-pregnant-women-offline-app.zip"},{"tab":"IYCF - CIMAMI 0-6 Months","title":"CIMAMI · 0–6 months","description":"Infant and caregiver assessment and enrolment.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service","entryLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month","entryLabel":"Reporting month","displayLabel":"Reporting month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true,"entryLabel":"Service type","displayLabel":"Service type"},{"id":"beneficiaryType","label":"Beneficiary type","type":"text","fixed":"Child, 0–6 months","entryLabel":"Beneficiary type","displayLabel":"Beneficiary type"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name","entryLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":6,"required":true,"ageUnit":"months","entryLabel":"Age","displayLabel":"Age"},{"id":"ageInMonthsAndDays","label":"Exact age at service","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2"],"entryLabel":"Exact age at service","displayLabel":"Exact age at service"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"searchable":false,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text","entryLabel":"Previous register number (if available)","displayLabel":"Previous register number (if available)"}],"displayTitle":"Visit and beneficiary"},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostUpazila","label":"Host upazila","type":"text","entryLabel":"Host upazila","displayLabel":"Host upazila"},{"id":"hostUnion","label":"Host union / municipality","type":"text","entryLabel":"Host union / municipality","displayLabel":"Host union / municipality"},{"id":"hostWard","label":"Host ward","type":"text","entryLabel":"Host ward","displayLabel":"Host ward"},{"id":"hostVillage","label":"Host village / para","type":"text","entryLabel":"Host village / para","displayLabel":"Host village / para"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes","entryLabel":"Location details (with consent)","displayLabel":"Location details (with consent)"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Location and identifiers"},{"title":"Caregiver and enrolment","fields":[{"id":"caregiver","label":"Mother / nurse / caregiver name","type":"text","entryLabel":"Mother / nurse / caregiver name","displayLabel":"Mother / nurse / caregiver name"},{"id":"caregiverAge","label":"Caregiver age (years)","type":"number","min":0,"max":125,"entryLabel":"Caregiver age (years)","displayLabel":"Caregiver age (years)"},{"id":"caregiverAgeCategory","label":"Caregiver age category","type":"calculated","calculation":"ageCategory","derivedFrom":["caregiverAge"],"entryLabel":"Caregiver age category","displayLabel":"Caregiver age category"},{"id":"caregiverGender","label":"Caregiver gender from workbook age rule","type":"calculated","calculation":"femaleAgeBand","derivedFrom":["caregiverAge"],"entryLabel":"Caregiver gender from workbook age rule","displayLabel":"Caregiver gender from workbook age rule"},{"id":"fatherName","label":"Father / husband name","type":"text","entryLabel":"Father / husband name","displayLabel":"Father / husband name"},{"id":"iycfDisability","label":"PWD identification","type":"select","options":"iycfDisability","searchable":true,"entryLabel":"PWD identification","displayLabel":"PWD (Persons with Disabilities) identification"},{"id":"infChild","label":"Registered in INF (child)","type":"select","options":"yesno","searchable":true,"entryLabel":"Registered in INF (child)","displayLabel":"Registered in INF (Integrated Nutrition Facility) (child)"},{"id":"infMother","label":"Registered in INF (mother)","type":"select","options":"yesno","searchable":true,"entryLabel":"Registered in INF (mother)","displayLabel":"Registered in INF (Integrated Nutrition Facility) (mother)"},{"id":"pncCount","label":"Number of PNC check-ups","type":"number","min":0,"max":10,"integer":true,"entryLabel":"Number of PNC check-ups","displayLabel":"Number of PNC (Postnatal Care) check-ups"},{"id":"cmamiEnrolment","label":"CMAMI enrolment","type":"select","options":"yesno","searchable":true,"entryLabel":"CMAMI enrolment","displayLabel":"C-MAMI (Community Management of At-risk Mothers and Infants under six months of age) enrolment"}],"displayTitle":"Caregiver and enrolment"},{"title":"Infant and maternal measurements","fields":[{"id":"childHeight","label":"Child’s length / height (cm)","type":"number","min":0,"max":250,"entryLabel":"Child’s length / height (cm)","displayLabel":"Child’s length / height (cm)"},{"id":"childWeight","label":"Child’s weight (kg)","type":"number","min":0,"max":150,"entryLabel":"Child’s weight (kg)","displayLabel":"Child’s weight (kg)"},{"id":"childMuac","label":"Child’s MUAC (cm)","type":"number","min":0,"max":100,"entryLabel":"Child’s MUAC (cm)","displayLabel":"Child’s MUAC (Mid-Upper Arm Circumference) (cm)"},{"id":"oedema","label":"Child’s oedema","type":"select","options":"iycfOedema","searchable":true,"entryLabel":"Child’s oedema","displayLabel":"Child’s oedema"},{"id":"childWhz","label":"Child’s nutritional status (WHZ)","type":"select","options":"iycfNutritionStatus","searchable":false,"entryLabel":"Child’s nutritional status (WHZ)","displayLabel":"Child’s nutritional status WHZ (Weight-for-Height Z-score)"},{"id":"maternalHeight","label":"Mother’s height (cm)","type":"number","min":0,"max":300,"entryLabel":"Mother’s height (cm)","displayLabel":"Mother’s height (cm)"},{"id":"maternalWeight","label":"Mother’s weight (kg)","type":"number","min":0,"max":350,"entryLabel":"Mother’s weight (kg)","displayLabel":"Mother’s weight (kg)"},{"id":"maternalMuac","label":"Mother’s MUAC (cm)","type":"number","min":0,"max":100,"entryLabel":"Mother’s MUAC (cm)","displayLabel":"Mother’s MUAC (Mid-Upper Arm Circumference) (cm)"},{"id":"maternalNutrition","label":"Mother’s nutritional status from MUAC","type":"calculated","calculation":"maternalMuac","derivedFrom":["maternalMuac"],"entryLabel":"Mother’s nutritional status from MUAC","displayLabel":"Mother’s nutritional status from MUAC (Mid-Upper Arm Circumference)"},{"id":"counsellingTopic","label":"Counselling topic or code","type":"textarea","writingTopic":"notes","entryLabel":"Counselling topic or code","displayLabel":"Counselling topic or code"},{"id":"iycfFollowUp","label":"Follow-up outcome / date","type":"textarea","writingTopic":"notes","when":"iycfServiceType","whenValue":"Follow-up","entryLabel":"Follow-up outcome / date","displayLabel":"Follow-up outcome / date"}],"displayTitle":"Infant and maternal measurements"},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","entryLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno","entryLabel":"Past / Family History","displayLabel":"Past / Family History"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice","entryLabel":"History details"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-01","displayLabel":"Disease-01"},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-02","displayLabel":"Disease-02"},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-03","displayLabel":"Disease-03"},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-04","displayLabel":"Disease-04"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"entryLabel":"Medication","displayLabel":"Medication"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician on that date","displayLabel":"Clinician on that date"},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status","entryLabel":"Patient Status (Color)","displayLabel":"Patient Status (Color)"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"entryLabel":"Registrar","displayLabel":"Registrar"},{"id":"c35","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH","entryLabel":"Clinical site","displayLabel":"Clinical site","hint":"MCH (Mother and Child Hospital)"}],"displayTitle":"Clinical details and staff"}],"displayTab":"IYCF (Infant and Young Child Feeding) - C-MAMI (Community Management of At-risk Mothers and Infants under six months of age) 0-6 Months","displayTitle":"C-MAMI (Community Management of At-risk Mothers and Infants under six months of age) · 0–6 months","displayDescription":"Infant and caregiver assessment and enrolment.","template":"dataverse/templates/iycf-cimami-0-6-months.xlsx","offlineTemplate":"dataverse/templates/iycf-cimami-0-6-months-offline.html","offlineZip":"dataverse/templates/iycf-cimami-0-6-months-offline-app.zip"},{"tab":"IYCF - Growth Monitoring 24-59","title":"Growth monitoring · 24–59 months","description":"Growth measurements, nutrition status and counselling.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service","entryLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month","entryLabel":"Reporting month","displayLabel":"Reporting month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true,"entryLabel":"Service type","displayLabel":"Service type"},{"id":"beneficiaryType","label":"Beneficiary type","type":"text","fixed":"Child, 24–59 months","entryLabel":"Beneficiary type","displayLabel":"Beneficiary type"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name","entryLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":24,"max":59,"required":true,"ageUnit":"months","entryLabel":"Age","displayLabel":"Age"},{"id":"ageInMonthsAndDays","label":"Exact age at service","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2"],"entryLabel":"Exact age at service","displayLabel":"Exact age at service"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"searchable":false,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text","entryLabel":"Previous register number (if available)","displayLabel":"Previous register number (if available)"}],"displayTitle":"Visit and beneficiary"},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostUpazila","label":"Host upazila","type":"text","entryLabel":"Host upazila","displayLabel":"Host upazila"},{"id":"hostUnion","label":"Host union / municipality","type":"text","entryLabel":"Host union / municipality","displayLabel":"Host union / municipality"},{"id":"hostWard","label":"Host ward","type":"text","entryLabel":"Host ward","displayLabel":"Host ward"},{"id":"hostVillage","label":"Host village / para","type":"text","entryLabel":"Host village / para","displayLabel":"Host village / para"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes","entryLabel":"Location details (with consent)","displayLabel":"Location details (with consent)"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Location and identifiers"},{"title":"Growth monitoring","fields":[{"id":"householdNumber","label":"Household number (host, if applicable)","type":"text","when":"c9","whenValue":"HC","entryLabel":"Household number (host, if applicable)","displayLabel":"Household number (host, if applicable)"},{"id":"caregiver","label":"Mother / nurse / caregiver name","type":"text","entryLabel":"Mother / nurse / caregiver name","displayLabel":"Mother / nurse / caregiver name"},{"id":"fatherName","label":"Father / husband name","type":"text","entryLabel":"Father / husband name","displayLabel":"Father / husband name"},{"id":"iycfDisability","label":"PWD identification","type":"select","options":"iycfDisability","searchable":true,"entryLabel":"PWD identification","displayLabel":"PWD (Persons with Disabilities) identification"},{"id":"registeredInf","label":"Registered in INF","type":"select","options":"yesno","searchable":true,"entryLabel":"Registered in INF","displayLabel":"Registered in INF (Integrated Nutrition Facility)"},{"id":"childHeight","label":"Child’s length / height (cm)","type":"number","min":0,"max":250,"entryLabel":"Child’s length / height (cm)","displayLabel":"Child’s length / height (cm)"},{"id":"childWeight","label":"Child’s weight (kg)","type":"number","min":0,"max":150,"entryLabel":"Child’s weight (kg)","displayLabel":"Child’s weight (kg)"},{"id":"childMuac","label":"Child’s MUAC (cm)","type":"number","min":0,"max":100,"entryLabel":"Child’s MUAC (cm)","displayLabel":"Child’s MUAC (Mid-Upper Arm Circumference) (cm)"},{"id":"oedema","label":"Child’s oedema","type":"select","options":"iycfOedema","searchable":true,"entryLabel":"Child’s oedema","displayLabel":"Child’s oedema"},{"id":"childWhz","label":"Child’s nutritional status (WHZ)","type":"select","options":"iycfNutritionStatus","searchable":false,"entryLabel":"Child’s nutritional status (WHZ)","displayLabel":"Child’s nutritional status WHZ (Weight-for-Height Z-score)"},{"id":"childMuacStatus","label":"Child’s nutritional status from MUAC","type":"calculated","calculation":"childMuac","derivedFrom":["childMuac"],"entryLabel":"Child’s nutritional status from MUAC","displayLabel":"Child’s nutritional status from MUAC (Mid-Upper Arm Circumference)"},{"id":"counsellingTopic","label":"Counselling topic or code","type":"textarea","writingTopic":"notes","entryLabel":"Counselling topic or code","displayLabel":"Counselling topic or code"},{"id":"iycfFollowUp","label":"Follow-up outcome / date","type":"textarea","writingTopic":"notes","when":"iycfServiceType","whenValue":"Follow-up","entryLabel":"Follow-up outcome / date","displayLabel":"Follow-up outcome / date"}],"displayTitle":"Growth monitoring"},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","entryLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno","entryLabel":"Past / Family History","displayLabel":"Past / Family History"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice","entryLabel":"History details"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-01","displayLabel":"Disease-01"},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-02","displayLabel":"Disease-02"},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-03","displayLabel":"Disease-03"},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-04","displayLabel":"Disease-04"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"entryLabel":"Medication","displayLabel":"Medication"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician on that date","displayLabel":"Clinician on that date"},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status","entryLabel":"Patient Status (Color)","displayLabel":"Patient Status (Color)"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"entryLabel":"Registrar","displayLabel":"Registrar"},{"id":"c35","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH","entryLabel":"Clinical site","displayLabel":"Clinical site","hint":"MCH (Mother and Child Hospital)"}],"displayTitle":"Clinical details and staff"}],"displayTab":"IYCF (Infant and Young Child Feeding) - Growth Monitoring 24-59","displayTitle":"Growth monitoring · 24–59 months","displayDescription":"Growth measurements, nutrition status and counselling.","template":"dataverse/templates/iycf-growth-monitoring-24-59.xlsx","offlineTemplate":"dataverse/templates/iycf-growth-monitoring-24-59-offline.html","offlineZip":"dataverse/templates/iycf-growth-monitoring-24-59-offline-app.zip"},{"tab":"IYCF - Child 6-23 Months","title":"IYCF-E · 6–23 months","description":"Feeding assessment, growth measurements and counselling.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service","entryLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month","entryLabel":"Reporting month","displayLabel":"Reporting month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true,"entryLabel":"Service type","displayLabel":"Service type"},{"id":"beneficiaryType","label":"Beneficiary type","type":"text","fixed":"Child, 6–23 months","entryLabel":"Beneficiary type","displayLabel":"Beneficiary type"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name","entryLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":6,"max":23,"required":true,"ageUnit":"months","entryLabel":"Age","displayLabel":"Age"},{"id":"ageInMonthsAndDays","label":"Exact age at service","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2"],"entryLabel":"Exact age at service","displayLabel":"Exact age at service"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"searchable":false,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text","entryLabel":"Previous register number (if available)","displayLabel":"Previous register number (if available)"}],"displayTitle":"Visit and beneficiary"},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostUpazila","label":"Host upazila","type":"text","entryLabel":"Host upazila","displayLabel":"Host upazila"},{"id":"hostUnion","label":"Host union / municipality","type":"text","entryLabel":"Host union / municipality","displayLabel":"Host union / municipality"},{"id":"hostWard","label":"Host ward","type":"text","entryLabel":"Host ward","displayLabel":"Host ward"},{"id":"hostVillage","label":"Host village / para","type":"text","entryLabel":"Host village / para","displayLabel":"Host village / para"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes","entryLabel":"Location details (with consent)","displayLabel":"Location details (with consent)"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Location and identifiers"},{"title":"Caregiver and assessment","fields":[{"id":"householdNumber","label":"Household number (host, if applicable)","type":"text","when":"c9","whenValue":"HC","entryLabel":"Household number (host, if applicable)","displayLabel":"Household number (host, if applicable)"},{"id":"caregiver","label":"Mother / nurse / caregiver name","type":"text","entryLabel":"Mother / nurse / caregiver name","displayLabel":"Mother / nurse / caregiver name"},{"id":"caregiverAge","label":"Caregiver age (years)","type":"number","min":0,"max":125,"entryLabel":"Caregiver age (years)","displayLabel":"Caregiver age (years)"},{"id":"caregiverAgeCategory","label":"Caregiver age category","type":"calculated","calculation":"ageCategory","derivedFrom":["caregiverAge"],"entryLabel":"Caregiver age category","displayLabel":"Caregiver age category"},{"id":"caregiverGender","label":"Caregiver gender from workbook age rule","type":"calculated","calculation":"femaleAgeBand","derivedFrom":["caregiverAge"],"entryLabel":"Caregiver gender from workbook age rule","displayLabel":"Caregiver gender from workbook age rule"},{"id":"fatherName","label":"Father / husband name","type":"text","entryLabel":"Father / husband name","displayLabel":"Father / husband name"},{"id":"iycfDisability","label":"PWD identification","type":"select","options":"iycfDisability","searchable":true,"entryLabel":"PWD identification","displayLabel":"PWD (Persons with Disabilities) identification"},{"id":"fullAssessment","label":"Underwent full IYCF assessment","type":"select","options":"yesno","searchable":true,"entryLabel":"Underwent full IYCF assessment","displayLabel":"Underwent full IYCF (Infant and Young Child Feeding) assessment"},{"id":"registeredInf","label":"Registered in INF","type":"select","options":"yesno","searchable":true,"entryLabel":"Registered in INF","displayLabel":"Registered in INF (Integrated Nutrition Facility)"}],"displayTitle":"Caregiver and assessment"},{"title":"Child and maternal measurements","fields":[{"id":"childHeight","label":"Child’s length / height (cm)","type":"number","min":0,"max":250,"entryLabel":"Child’s length / height (cm)","displayLabel":"Child’s length / height (cm)"},{"id":"childWeight","label":"Child’s weight (kg)","type":"number","min":0,"max":150,"entryLabel":"Child’s weight (kg)","displayLabel":"Child’s weight (kg)"},{"id":"childMuac","label":"Child’s MUAC (cm)","type":"number","min":0,"max":100,"entryLabel":"Child’s MUAC (cm)","displayLabel":"Child’s MUAC (Mid-Upper Arm Circumference) (cm)"},{"id":"oedema","label":"Child’s oedema","type":"select","options":"iycfOedema","searchable":true,"entryLabel":"Child’s oedema","displayLabel":"Child’s oedema"},{"id":"childWhz","label":"Child’s nutritional status (WHZ)","type":"select","options":"iycfNutritionStatus","searchable":false,"entryLabel":"Child’s nutritional status (WHZ)","displayLabel":"Child’s nutritional status WHZ (Weight-for-Height Z-score)"},{"id":"childMuacStatus","label":"Child’s nutritional status from MUAC","type":"calculated","calculation":"childMuac","derivedFrom":["childMuac"],"entryLabel":"Child’s nutritional status from MUAC","displayLabel":"Child’s nutritional status from MUAC (Mid-Upper Arm Circumference)"},{"id":"maternalHeight","label":"Mother’s height (cm)","type":"number","min":0,"max":300,"entryLabel":"Mother’s height (cm)","displayLabel":"Mother’s height (cm)"},{"id":"maternalWeight","label":"Mother’s weight (kg)","type":"number","min":0,"max":350,"entryLabel":"Mother’s weight (kg)","displayLabel":"Mother’s weight (kg)"},{"id":"maternalMuac","label":"Mother’s MUAC (cm)","type":"number","min":0,"max":100,"entryLabel":"Mother’s MUAC (cm)","displayLabel":"Mother’s MUAC (Mid-Upper Arm Circumference) (cm)"},{"id":"maternalNutrition","label":"Mother’s nutritional status from MUAC","type":"calculated","calculation":"maternalMuac","derivedFrom":["maternalMuac"],"entryLabel":"Mother’s nutritional status from MUAC","displayLabel":"Mother’s nutritional status from MUAC (Mid-Upper Arm Circumference)"},{"id":"counsellingTopic","label":"Counselling topic or code","type":"textarea","writingTopic":"notes","entryLabel":"Counselling topic or code","displayLabel":"Counselling topic or code"},{"id":"iycfFollowUp","label":"Follow-up outcome / date","type":"textarea","writingTopic":"notes","when":"iycfServiceType","whenValue":"Follow-up","entryLabel":"Follow-up outcome / date","displayLabel":"Follow-up outcome / date"}],"displayTitle":"Child and maternal measurements"},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","entryLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno","entryLabel":"Past / Family History","displayLabel":"Past / Family History"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice","entryLabel":"History details"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-01","displayLabel":"Disease-01"},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-02","displayLabel":"Disease-02"},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-03","displayLabel":"Disease-03"},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-04","displayLabel":"Disease-04"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"entryLabel":"Medication","displayLabel":"Medication"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician on that date","displayLabel":"Clinician on that date"},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status","entryLabel":"Patient Status (Color)","displayLabel":"Patient Status (Color)"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"entryLabel":"Registrar","displayLabel":"Registrar"},{"id":"c35","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH","entryLabel":"Clinical site","displayLabel":"Clinical site","hint":"MCH (Mother and Child Hospital)"}],"displayTitle":"Clinical details and staff"}],"displayTab":"IYCF (Infant and Young Child Feeding) - Child 6-23 Months","displayTitle":"IYCF-E (Infant and Young Child Feeding in Emergencies) · 6–23 months","displayDescription":"Feeding assessment, growth measurements and counselling.","template":"dataverse/templates/iycf-child-6-23-months.xlsx","offlineTemplate":"dataverse/templates/iycf-child-6-23-months-offline.html","offlineZip":"dataverse/templates/iycf-child-6-23-months-offline-app.zip"},{"tab":"IYCF - Referral Out","title":"IYCF-E · Referral out","description":"Outgoing referrals and follow-up outcomes.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service","entryLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month","entryLabel":"Reporting month","displayLabel":"Reporting month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true,"entryLabel":"Service type","displayLabel":"Service type"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name","entryLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"searchable":false,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text","entryLabel":"Previous register number (if available)","displayLabel":"Previous register number (if available)"}],"displayTitle":"Visit and beneficiary"},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostUpazila","label":"Host upazila","type":"text","entryLabel":"Host upazila","displayLabel":"Host upazila"},{"id":"hostUnion","label":"Host union / municipality","type":"text","entryLabel":"Host union / municipality","displayLabel":"Host union / municipality"},{"id":"hostWard","label":"Host ward","type":"text","entryLabel":"Host ward","displayLabel":"Host ward"},{"id":"hostVillage","label":"Host village / para","type":"text","entryLabel":"Host village / para","displayLabel":"Host village / para"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes","entryLabel":"Location details (with consent)","displayLabel":"Location details (with consent)"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Location and identifiers"},{"title":"Referral details","fields":[{"id":"referralNumber","label":"Number on referral form","type":"text","entryLabel":"Number on referral form","displayLabel":"Number on referral form"},{"id":"referralTime","label":"Time","type":"time","entryLabel":"Time","displayLabel":"Time"},{"id":"attendant","label":"Attendant name","type":"text","entryLabel":"Attendant name","displayLabel":"Attendant name"},{"id":"attendantPhone","label":"Attendant contact number","type":"text","inputMode":"tel","entryLabel":"Attendant contact number","displayLabel":"Attendant contact number"},{"id":"referralDiagnosis","label":"Diagnosis","type":"textarea","writingTopic":"notes","entryLabel":"Diagnosis","displayLabel":"Diagnosis"},{"id":"referralReason","label":"Reason for referral","type":"textarea","writingTopic":"notes","entryLabel":"Reason for referral","displayLabel":"Reason for referral"},{"id":"referralHospital","label":"Referral hospital","type":"text","entryLabel":"Referral hospital","displayLabel":"Referral hospital"},{"id":"referralName","label":"Referral name","type":"text","entryLabel":"Referral name","displayLabel":"Referral name"},{"id":"referralOutcome","label":"Follow-up outcome","type":"textarea","writingTopic":"notes","entryLabel":"Follow-up outcome","displayLabel":"Follow-up outcome"}],"displayTitle":"Referral details"},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","entryLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno","entryLabel":"Past / Family History","displayLabel":"Past / Family History"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice","entryLabel":"History details"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-01","displayLabel":"Disease-01"},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-02","displayLabel":"Disease-02"},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-03","displayLabel":"Disease-03"},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-04","displayLabel":"Disease-04"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"entryLabel":"Medication","displayLabel":"Medication"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician on that date","displayLabel":"Clinician on that date"},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status","entryLabel":"Patient Status (Color)","displayLabel":"Patient Status (Color)"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"entryLabel":"Registrar","displayLabel":"Registrar"},{"id":"c35","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH","entryLabel":"Clinical site","displayLabel":"Clinical site","hint":"MCH (Mother and Child Hospital)"}],"displayTitle":"Clinical details and staff"}],"displayTab":"IYCF (Infant and Young Child Feeding) - Referral Out","displayTitle":"IYCF-E (Infant and Young Child Feeding in Emergencies) · Referral out","displayDescription":"Outgoing referrals and follow-up outcomes.","template":"dataverse/templates/iycf-referral-out.xlsx","offlineTemplate":"dataverse/templates/iycf-referral-out-offline.html","offlineZip":"dataverse/templates/iycf-referral-out-offline-app.zip"},{"tab":"Emergency Day Shift","title":"Emergency Day Shift","description":"Emergency encounters, management, referrals and follow-up.","department":"emergency","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service","entryLabel":"Date of service"},{"id":"emergencyShift","label":"Shift","type":"text","fixed":"Day Shift","entryLabel":"Shift","displayLabel":"Shift"},{"id":"arrivalTime","label":"Arrival time (if available)","type":"time","entryLabel":"Arrival time (if available)","displayLabel":"Arrival time (if available)"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"emergencyAgeBand","label":"Reporting age band","type":"calculated","calculation":"emergencyAgeBand","derivedFrom":["c4"],"entryLabel":"Reporting age band","displayLabel":"Reporting age band"},{"id":"c8","label":"Consultation","type":"select","options":"consultation","required":true,"entryLabel":"Consultation","displayLabel":"Consultation"}],"displayTitle":"Visit and patient identification"},{"title":"Community, address and disability","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","when":"c13","entryLabel":"Type of Disability","displayLabel":"Type of Disability"}],"displayTitle":"Community, address and disability"},{"title":"Complaint, examination and measurements","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","required":true,"entryLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno","entryLabel":"Past / Family History","displayLabel":"Past / Family History"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice","entryLabel":"History details"},{"id":"physicalExam","label":"Physical examination","type":"textarea","writingTopic":"findings","entryLabel":"Physical examination","displayLabel":"Physical examination"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"},{"id":"c15","label":"BP / MUAC (mm)","type":"text","displayLabel":"Blood pressure mmHg (millimetres of mercury)","sheetLabel":"BP","entryLabel":"Blood pressure (mmHg)"},{"id":"muac","label":"MUAC (mm)","type":"number","min":0,"displayLabel":"MUAC (Mid-Upper Arm Circumference) (mm)","entryLabel":"MUAC (mm)"},{"id":"c16","label":"Respiratory Rate","type":"number","min":0,"displayLabel":"Respiratory rate (breaths/min)","entryLabel":"Respiratory rate (breaths/min)"},{"id":"c17","label":"Pulse Rate","type":"number","min":0,"displayLabel":"Pulse rate (beats/min)","entryLabel":"Pulse rate (beats/min)"},{"id":"c18","label":"Temp","type":"number","min":0,"displayLabel":"Temperature (°C)","entryLabel":"Temperature (°C)"},{"id":"c19","label":"Under-5 Weight(kg)","type":"number","min":0,"displayLabel":"Under-5 weight (kg)","entryLabel":"Under-5 weight (kg)"},{"id":"emergencyCvdRisk","label":"Recorded CVD risk (%)","type":"number","min":0,"max":100,"placeholder":"e.g. 12.5","hint":"Calculated using WHO (World Health Organization) South Asia 2019 when selected below. Enter a clinician-recorded result only for a recorded clinical assessment.","cvdOutput":true,"entryLabel":"Recorded CVD risk (%)","displayLabel":"Recorded CVD (Cardiovascular Disease) risk (%)"}],"displayTitle":"Complaint, examination and measurements"},{"title":"Diagnosis and emergency management","fields":[{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Provisional diagnosis","sheetLabel":"Provisional diagnosis","writingTopic":"provisionalDiagnosis","entryLabel":"Provisional diagnosis"},{"id":"c24","label":"Secondary Diagnosis","type":"text","displayLabel":"Additional diagnosis","sheetLabel":"Additional diagnosis","writingTopic":"additionalDiagnosis","entryLabel":"Additional diagnosis"},{"id":"differentialDiagnosis","label":"Differential diagnosis","type":"textarea","writingTopic":"differentialDiagnosis","entryLabel":"Differential diagnosis","displayLabel":"Differential diagnosis"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-01","displayLabel":"Disease-01"},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-02","displayLabel":"Disease-02"},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-03","displayLabel":"Disease-03"},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-04","displayLabel":"Disease-04"},{"id":"emergencyService","label":"Emergency service category","type":"select","options":"emergencyService","searchable":true,"entryLabel":"Emergency service category","displayLabel":"Emergency service category"},{"id":"emergencyOtherService","label":"Specify the other emergency service","type":"textarea","when":"emergencyService","whenValue":"Others","required":true,"entryLabel":"Specify the other emergency service","displayLabel":"Specify the other emergency service"},{"id":"emergencyManagement","label":"Emergency management recorded","type":"textarea","writingTopic":"emergencyManagement","entryLabel":"Emergency management recorded","displayLabel":"Emergency management recorded"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"entryLabel":"Medication","displayLabel":"Medication"}],"displayTitle":"Diagnosis and emergency management"},{"title":"Referral and follow-up","fields":[{"id":"emergencyReferralIn","label":"Received from a referral?","type":"select","options":"yesno","entryLabel":"Received from a referral?","displayLabel":"Received from a referral?"},{"id":"emergencyReferralSource","label":"Referring facility, CHW or other service","type":"textarea","when":"emergencyReferralIn","entryLabel":"Referring facility, CHW or other service","displayLabel":"Referring facility, CHW (Community Health Worker) or other service"},{"id":"emergencyReferralOut","label":"Referred onward?","type":"select","options":"yesno","entryLabel":"Referred onward?","displayLabel":"Referred onward?"},{"id":"emergencyReferralDestination","label":"Referral destination","type":"textarea","when":"emergencyReferralOut","entryLabel":"Referral destination","displayLabel":"Referral destination"},{"id":"emergencyReferralReason","label":"Referral reason","type":"textarea","when":"emergencyReferralOut","entryLabel":"Referral reason","displayLabel":"Referral reason"},{"id":"emergencyFollowUpDate","label":"Follow-up plan date","type":"date","entryLabel":"Follow-up plan date","displayLabel":"Follow-up plan date"},{"id":"emergencyFollowUpOutcome","label":"Follow-up outcome","type":"textarea","when":"c8","whenValue":"FC","entryLabel":"Follow-up outcome","displayLabel":"Follow-up outcome"}],"displayTitle":"Referral and follow-up"},{"title":"Staff and notes","fields":[{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician on that date","displayLabel":"Clinician on that date"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"entryLabel":"Registrar","displayLabel":"Registrar"},{"id":"c35","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"}],"displayTitle":"Staff and notes"},{"title":"WHO South Asia 2019 CVD assessment","fields":[{"id":"cvdMethod","label":"CVD assessment method","type":"select","options":"cvdSingleMethod","hint":"WHO (World Health Organization) 2019 South Asia, 10-year first-event risk; age 40–74. Enter verified measurements, not guesses.","cvdExtension":true,"entryLabel":"CVD assessment method","displayLabel":"CVD (Cardiovascular Disease) assessment method"},{"id":"cvdEstablished","label":"Established cardiovascular disease","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Established cardiovascular disease","displayLabel":"Established cardiovascular disease"},{"id":"cvdSmoking","label":"Current smoking (WHO chart)","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Current smoking (WHO chart)","displayLabel":"Current smoking — WHO (World Health Organization) chart"},{"id":"cvdWeightKg","label":"Measured adult weight for CVD (kg)","type":"number","min":0,"max":350,"cvdExtension":true,"entryLabel":"Measured adult weight for CVD (kg)","displayLabel":"Measured adult weight for CVD (Cardiovascular Disease) (kg)"},{"id":"cvdHeightCm","label":"Measured adult height for CVD (cm)","type":"number","min":0,"max":300,"cvdExtension":true,"entryLabel":"Measured adult height for CVD (cm)","displayLabel":"Measured adult height for CVD (Cardiovascular Disease) (cm)"},{"id":"cvdDiabetes","label":"Diagnosed diabetes (WHO chart)","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Diagnosed diabetes (WHO chart)","displayLabel":"Diagnosed diabetes — WHO (World Health Organization) chart"},{"id":"cvdCholesterol","label":"Measured total cholesterol (mmol/L)","type":"number","min":0,"max":30,"cvdExtension":true,"entryLabel":"Measured total cholesterol (mmol/L)","displayLabel":"Measured total cholesterol mmol/L (millimoles per litre)"}],"displayTitle":"WHO (World Health Organization) South Asia 2019 CVD (Cardiovascular Disease) assessment"}],"displayTab":"Emergency Day Shift","displayTitle":"Emergency Day Shift","displayDescription":"Emergency encounters, management, referrals and follow-up.","template":"dataverse/templates/emergency-day-shift.xlsx","offlineTemplate":"dataverse/templates/emergency-day-shift-offline.html","offlineZip":"dataverse/templates/emergency-day-shift-offline-app.zip"},{"tab":"Emergency Night Shift","title":"Emergency Night Shift","description":"Emergency encounters, management, referrals and follow-up.","department":"emergency","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service","entryLabel":"Date of service"},{"id":"emergencyShift","label":"Shift","type":"text","fixed":"Night Shift","entryLabel":"Shift","displayLabel":"Shift"},{"id":"arrivalTime","label":"Arrival time (if available)","type":"time","entryLabel":"Arrival time (if available)","displayLabel":"Arrival time (if available)"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"emergencyAgeBand","label":"Reporting age band","type":"calculated","calculation":"emergencyAgeBand","derivedFrom":["c4"],"entryLabel":"Reporting age band","displayLabel":"Reporting age band"},{"id":"c8","label":"Consultation","type":"select","options":"consultation","required":true,"entryLabel":"Consultation","displayLabel":"Consultation"}],"displayTitle":"Visit and patient identification"},{"title":"Community, address and disability","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","when":"c13","entryLabel":"Type of Disability","displayLabel":"Type of Disability"}],"displayTitle":"Community, address and disability"},{"title":"Complaint, examination and measurements","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","required":true,"entryLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno","entryLabel":"Past / Family History","displayLabel":"Past / Family History"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice","entryLabel":"History details"},{"id":"physicalExam","label":"Physical examination","type":"textarea","writingTopic":"findings","entryLabel":"Physical examination","displayLabel":"Physical examination"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"},{"id":"c15","label":"BP / MUAC (mm)","type":"text","displayLabel":"Blood pressure mmHg (millimetres of mercury)","sheetLabel":"BP","entryLabel":"Blood pressure (mmHg)"},{"id":"muac","label":"MUAC (mm)","type":"number","min":0,"displayLabel":"MUAC (Mid-Upper Arm Circumference) (mm)","entryLabel":"MUAC (mm)"},{"id":"c16","label":"Respiratory Rate","type":"number","min":0,"displayLabel":"Respiratory rate (breaths/min)","entryLabel":"Respiratory rate (breaths/min)"},{"id":"c17","label":"Pulse Rate","type":"number","min":0,"displayLabel":"Pulse rate (beats/min)","entryLabel":"Pulse rate (beats/min)"},{"id":"c18","label":"Temp","type":"number","min":0,"displayLabel":"Temperature (°C)","entryLabel":"Temperature (°C)"},{"id":"c19","label":"Under-5 Weight(kg)","type":"number","min":0,"displayLabel":"Under-5 weight (kg)","entryLabel":"Under-5 weight (kg)"},{"id":"emergencyCvdRisk","label":"Recorded CVD risk (%)","type":"number","min":0,"max":100,"placeholder":"e.g. 12.5","hint":"Calculated using WHO (World Health Organization) South Asia 2019 when selected below. Enter a clinician-recorded result only for a recorded clinical assessment.","cvdOutput":true,"entryLabel":"Recorded CVD risk (%)","displayLabel":"Recorded CVD (Cardiovascular Disease) risk (%)"}],"displayTitle":"Complaint, examination and measurements"},{"title":"Diagnosis and emergency management","fields":[{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Provisional diagnosis","sheetLabel":"Provisional diagnosis","writingTopic":"provisionalDiagnosis","entryLabel":"Provisional diagnosis"},{"id":"c24","label":"Secondary Diagnosis","type":"text","displayLabel":"Additional diagnosis","sheetLabel":"Additional diagnosis","writingTopic":"additionalDiagnosis","entryLabel":"Additional diagnosis"},{"id":"differentialDiagnosis","label":"Differential diagnosis","type":"textarea","writingTopic":"differentialDiagnosis","entryLabel":"Differential diagnosis","displayLabel":"Differential diagnosis"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-01","displayLabel":"Disease-01"},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-02","displayLabel":"Disease-02"},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-03","displayLabel":"Disease-03"},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true,"entryLabel":"Disease-04","displayLabel":"Disease-04"},{"id":"emergencyService","label":"Emergency service category","type":"select","options":"emergencyService","searchable":true,"entryLabel":"Emergency service category","displayLabel":"Emergency service category"},{"id":"emergencyOtherService","label":"Specify the other emergency service","type":"textarea","when":"emergencyService","whenValue":"Others","required":true,"entryLabel":"Specify the other emergency service","displayLabel":"Specify the other emergency service"},{"id":"emergencyManagement","label":"Emergency management recorded","type":"textarea","writingTopic":"emergencyManagement","entryLabel":"Emergency management recorded","displayLabel":"Emergency management recorded"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"entryLabel":"Medication","displayLabel":"Medication"}],"displayTitle":"Diagnosis and emergency management"},{"title":"Referral and follow-up","fields":[{"id":"emergencyReferralIn","label":"Received from a referral?","type":"select","options":"yesno","entryLabel":"Received from a referral?","displayLabel":"Received from a referral?"},{"id":"emergencyReferralSource","label":"Referring facility, CHW or other service","type":"textarea","when":"emergencyReferralIn","entryLabel":"Referring facility, CHW or other service","displayLabel":"Referring facility, CHW (Community Health Worker) or other service"},{"id":"emergencyReferralOut","label":"Referred onward?","type":"select","options":"yesno","entryLabel":"Referred onward?","displayLabel":"Referred onward?"},{"id":"emergencyReferralDestination","label":"Referral destination","type":"textarea","when":"emergencyReferralOut","entryLabel":"Referral destination","displayLabel":"Referral destination"},{"id":"emergencyReferralReason","label":"Referral reason","type":"textarea","when":"emergencyReferralOut","entryLabel":"Referral reason","displayLabel":"Referral reason"},{"id":"emergencyFollowUpDate","label":"Follow-up plan date","type":"date","entryLabel":"Follow-up plan date","displayLabel":"Follow-up plan date"},{"id":"emergencyFollowUpOutcome","label":"Follow-up outcome","type":"textarea","when":"c8","whenValue":"FC","entryLabel":"Follow-up outcome","displayLabel":"Follow-up outcome"}],"displayTitle":"Referral and follow-up"},{"title":"Staff and notes","fields":[{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician on that date","displayLabel":"Clinician on that date"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"entryLabel":"Registrar","displayLabel":"Registrar"},{"id":"c35","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"}],"displayTitle":"Staff and notes"},{"title":"WHO South Asia 2019 CVD assessment","fields":[{"id":"cvdMethod","label":"CVD assessment method","type":"select","options":"cvdSingleMethod","hint":"WHO (World Health Organization) 2019 South Asia, 10-year first-event risk; age 40–74. Enter verified measurements, not guesses.","cvdExtension":true,"entryLabel":"CVD assessment method","displayLabel":"CVD (Cardiovascular Disease) assessment method"},{"id":"cvdEstablished","label":"Established cardiovascular disease","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Established cardiovascular disease","displayLabel":"Established cardiovascular disease"},{"id":"cvdSmoking","label":"Current smoking (WHO chart)","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Current smoking (WHO chart)","displayLabel":"Current smoking — WHO (World Health Organization) chart"},{"id":"cvdWeightKg","label":"Measured adult weight for CVD (kg)","type":"number","min":0,"max":350,"cvdExtension":true,"entryLabel":"Measured adult weight for CVD (kg)","displayLabel":"Measured adult weight for CVD (Cardiovascular Disease) (kg)"},{"id":"cvdHeightCm","label":"Measured adult height for CVD (cm)","type":"number","min":0,"max":300,"cvdExtension":true,"entryLabel":"Measured adult height for CVD (cm)","displayLabel":"Measured adult height for CVD (Cardiovascular Disease) (cm)"},{"id":"cvdDiabetes","label":"Diagnosed diabetes (WHO chart)","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Diagnosed diabetes (WHO chart)","displayLabel":"Diagnosed diabetes — WHO (World Health Organization) chart"},{"id":"cvdCholesterol","label":"Measured total cholesterol (mmol/L)","type":"number","min":0,"max":30,"cvdExtension":true,"entryLabel":"Measured total cholesterol (mmol/L)","displayLabel":"Measured total cholesterol mmol/L (millimoles per litre)"}],"displayTitle":"WHO (World Health Organization) South Asia 2019 CVD (Cardiovascular Disease) assessment"}],"displayTab":"Emergency Night Shift","displayTitle":"Emergency Night Shift","displayDescription":"Emergency encounters, management, referrals and follow-up.","template":"dataverse/templates/emergency-night-shift.xlsx","offlineTemplate":"dataverse/templates/emergency-night-shift-offline.html","offlineZip":"dataverse/templates/emergency-night-shift-offline-app.zip"},{"tab":"IPD Register","title":"IPD Admission Register","description":"Inpatient admission, clinical assessment, treatment and discharge. Complete discharge through the approved record editing workflow.","department":"ipd","ipdKind":"admission","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Patient identification and encounter","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Admission date","entryLabel":"Admission date"},{"id":"ipdAdmissionTime","label":"Admission time (if documented)","type":"time","entryLabel":"Admission time (if documented)","displayLabel":"Admission time (if documented)"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"ipdExactAge","label":"Exact age at service (reported DOB)","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2"],"entryLabel":"Exact age at service (reported DOB)","displayLabel":"Exact age at service reported DOB (Date of Birth)"}],"displayTitle":"Patient identification and encounter"},{"title":"Admission and reporting indicators","fields":[{"id":"ipdPaperRegistration","label":"Previous paper registration number (if available)","type":"text","entryLabel":"Previous paper registration number (if available)","displayLabel":"Previous paper registration number (if available)"},{"id":"ipdAdmissionType","label":"Admission type","type":"select","options":"ipdAdmissionType","required":true,"entryLabel":"Admission type","displayLabel":"Admission type"},{"id":"ipdNewFlag","label":"New admission (0/1)","type":"calculated","calculation":"ipdNewFlag","derivedFrom":["ipdAdmissionType"],"entryLabel":"New admission (0/1)","displayLabel":"New admission (0/1)"},{"id":"ipdRevisitFlag","label":"Revisit (0/1)","type":"calculated","calculation":"ipdRevisitFlag","derivedFrom":["ipdAdmissionType"],"entryLabel":"Revisit (0/1)","displayLabel":"Revisit (0/1)"},{"id":"ipdAgeCategory","label":"Detailed reporting age group","type":"calculated","calculation":"ipdAgeCategory","derivedFrom":["c4","dob","c2"],"entryLabel":"Detailed reporting age group","displayLabel":"Detailed reporting age group"},{"id":"ipdAgeUnder5","label":"Age group 0–59 months (0/1)","type":"calculated","calculation":"ipdUnder5","derivedFrom":["c4","dob","c2"],"entryLabel":"Age group 0–59 months (0/1)","displayLabel":"Age group 0–59 months (0/1)"},{"id":"ipdAge5To17","label":"Age group 5–17 years (0/1)","type":"calculated","calculation":"ipd5To17","derivedFrom":["c4","dob","c2"],"entryLabel":"Age group 5–17 years (0/1)","displayLabel":"Age group 5–17 years (0/1)"},{"id":"ipdAge18Plus","label":"Age group 18 years and above (0/1)","type":"calculated","calculation":"ipd18Plus","derivedFrom":["c4","dob","c2"],"entryLabel":"Age group 18 years and above (0/1)","displayLabel":"Age group 18 years and above (0/1)"}],"displayTitle":"Admission and reporting indicators"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"},{"id":"ipdAddressDetail","label":"Additional address details (if documented)","type":"textarea","entryLabel":"Additional address details (if documented)","displayLabel":"Additional address details (if documented)"}],"displayTitle":"Community, individual identification and address"},{"title":"Patient profile and measurements","fields":[{"id":"ipdRefugeeFlag","label":"Refugee (0/1)","type":"calculated","calculation":"ipdRefugee","derivedFrom":["c9"],"entryLabel":"Refugee (0/1)","displayLabel":"Refugee (0/1)"},{"id":"ipdHostFlag","label":"Host community (0/1)","type":"calculated","calculation":"ipdHost","derivedFrom":["c9"],"entryLabel":"Host community (0/1)","displayLabel":"Host community (0/1)"},{"id":"ipdDisability","label":"Person with disability","type":"select","options":"ipdKnown","required":true,"entryLabel":"Person with disability","displayLabel":"Person with disability"},{"id":"ipdChildPwd","label":"Child or person with disability (0/1)","type":"calculated","calculation":"ipdChildPwd","derivedFrom":["c4","dob","c2","ipdDisability"],"entryLabel":"Child or person with disability (0/1)","displayLabel":"Child or person with disability (0/1)"},{"id":"ipdMuacValue","label":"MUAC measured value","type":"number","min":0,"max":1000,"entryLabel":"MUAC measured value","displayLabel":"MUAC (Mid-Upper Arm Circumference) measured value"},{"id":"ipdMuacUnit","label":"MUAC measurement unit","type":"select","options":"ipdMuacUnit","entryLabel":"MUAC measurement unit","displayLabel":"MUAC (Mid-Upper Arm Circumference) measurement unit"},{"id":"ipdMuacMm","label":"MUAC normalized to mm","type":"calculated","calculation":"ipdMuacMm","derivedFrom":["ipdMuacValue","ipdMuacUnit"],"entryLabel":"MUAC normalized to mm","displayLabel":"MUAC (Mid-Upper Arm Circumference) normalized to mm"}],"displayTitle":"Patient profile and measurements"},{"title":"Complaint, investigations and diagnosis","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient complaint","entryLabel":"Patient complaint"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"},{"id":"c23","label":"Primary Diagnosis","type":"text","entryLabel":"Primary Diagnosis","displayLabel":"Primary Diagnosis"},{"id":"c24","label":"Secondary Diagnosis","type":"text","entryLabel":"Secondary Diagnosis","displayLabel":"Secondary Diagnosis"},{"id":"ipdHb","label":"Hb measured value (as documented)","type":"number","min":0,"max":1000,"entryLabel":"Hb measured value (as documented)","displayLabel":"Hb (Haemoglobin) measured value (as documented)"},{"id":"ipdHbUnit","label":"Hb unit (as documented)","type":"select","options":"ipdHbUnit","entryLabel":"Hb unit (as documented)","displayLabel":"Hb (Haemoglobin) unit (as documented)"},{"id":"ipdUrine","label":"Urine analysis (recorded findings)","type":"textarea","entryLabel":"Urine analysis (recorded findings)","displayLabel":"Urine analysis (recorded findings)"},{"id":"ipdPregnancyTest","label":"Pregnancy test result","type":"select","options":"ipdTestResult","entryLabel":"Pregnancy test result","displayLabel":"Pregnancy test result"},{"id":"ipdSyphilis","label":"Syphilis test result","type":"select","options":"ipdTestResult","entryLabel":"Syphilis test result","displayLabel":"Syphilis test result"},{"id":"ipdRdt","label":"RDT result","type":"select","options":"ipdTestResult","entryLabel":"RDT result","displayLabel":"RDT (Rapid Diagnostic Test) result"},{"id":"ipdRdtType","label":"RDT assay / type (if documented)","type":"text","entryLabel":"RDT assay / type (if documented)","displayLabel":"RDT (Rapid Diagnostic Test) assay / type (if documented)"},{"id":"ipdImaging","label":"Imaging investigations","type":"textarea","entryLabel":"Imaging investigations","displayLabel":"Imaging investigations"}],"displayTitle":"Complaint, investigations and diagnosis"},{"title":"Treatment and onward referral","fields":[{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"entryLabel":"Medication","displayLabel":"Medication"},{"id":"ipdReferralMade","label":"Referral made during this admission?","type":"select","options":"ipdBinary","required":true,"entryLabel":"Referral made during this admission?","displayLabel":"Referral made during this admission?"},{"id":"ipdReferralReason","label":"Referral reason","type":"textarea","when":"ipdReferralMade","whenValue":"Yes","required":true,"entryLabel":"Referral reason","displayLabel":"Referral reason"},{"id":"ipdReferralDestination","label":"Referral destination","type":"text","when":"ipdReferralMade","whenValue":"Yes","required":true,"entryLabel":"Referral destination","displayLabel":"Referral destination"},{"id":"ipdComments","label":"Comments","type":"textarea","entryLabel":"Comments","displayLabel":"Comments"}],"displayTitle":"Treatment and onward referral"},{"title":"Exit and discharge","fields":[{"id":"ipdExitRecorded","label":"Patient exited the inpatient unit?","type":"select","options":"ipdBinary","required":true,"entryLabel":"Patient exited the inpatient unit?","displayLabel":"Patient exited the inpatient unit?"},{"id":"ipdExitDate","label":"Exit / discharge date","type":"date","past":true,"when":"ipdExitRecorded","whenValue":"Yes","required":true,"entryLabel":"Exit / discharge date","displayLabel":"Exit / discharge date"},{"id":"ipdExitTime","label":"Exit time (if documented)","type":"time","when":"ipdExitRecorded","whenValue":"Yes","entryLabel":"Exit time (if documented)","displayLabel":"Exit time (if documented)"},{"id":"ipdExitReason","label":"Reason of exit","type":"select","options":"ipdExitReason","when":"ipdExitRecorded","whenValue":"Yes","required":true,"entryLabel":"Reason of exit","displayLabel":"Reason of exit"},{"id":"ipdExitOther","label":"Other exit reason","type":"textarea","when":"ipdExitReason","whenValue":"Other","required":true,"entryLabel":"Other exit reason","displayLabel":"Other exit reason"},{"id":"ipdLengthStay","label":"Length of stay (calendar days)","type":"calculated","calculation":"ipdLengthStay","derivedFrom":["c2","ipdExitDate"],"entryLabel":"Length of stay (calendar days)","displayLabel":"Length of stay (calendar days)"},{"id":"ipdFrom","label":"From / originating facility (if documented)","type":"text","entryLabel":"From / originating facility (if documented)","displayLabel":"From / originating facility (if documented)"}],"displayTitle":"Exit and discharge"},{"title":"Staff and data entry","fields":[{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"entryLabel":"Clinician on that date","displayLabel":"Clinician on that date"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"displayLabel":"Data entry / registrar","entryLabel":"Data entry / registrar"}],"displayTitle":"Staff and data entry"}],"displayTab":"IPD (Inpatient Department) Register","displayTitle":"IPD (Inpatient Department) Admission Register","displayDescription":"Inpatient admission, clinical assessment, treatment and discharge. Complete discharge through the approved record editing workflow.","template":"dataverse/templates/ipd-register.xlsx","offlineTemplate":"dataverse/templates/ipd-register-offline.html","offlineZip":"dataverse/templates/ipd-register-offline-app.zip"},{"tab":"IPD Referral In","title":"IPD Referral In Register","description":"Incoming referrals with verified patient identity and optional admission episode linkage.","department":"ipd","ipdKind":"referral-in","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Patient identification and encounter","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Referral date","entryLabel":"Referral date"},{"id":"ipdReferralTime","label":"Referral time","type":"time","required":true,"entryLabel":"Referral time","displayLabel":"Referral time"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"ipdExactAge","label":"Exact age at service (reported DOB)","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2"],"entryLabel":"Exact age at service (reported DOB)","displayLabel":"Exact age at service reported DOB (Date of Birth)"}],"displayTitle":"Patient identification and encounter"},{"title":"Referral identification","fields":[{"id":"ipdFormAvailable","label":"Referral form number available?","type":"select","options":"ipdBinary","required":true,"entryLabel":"Referral form number available?","displayLabel":"Referral form number available?"},{"id":"ipdReferralNumber","label":"Referral form number","type":"text","when":"ipdFormAvailable","whenValue":"Yes","required":true,"entryLabel":"Referral form number","displayLabel":"Referral form number"},{"id":"ipdMissingFormReason","label":"Why referral form number is unavailable","type":"text","when":"ipdFormAvailable","whenValue":"No","required":true,"entryLabel":"Why referral form number is unavailable","displayLabel":"Why referral form number is unavailable"},{"id":"ipdAdmissionRef","label":"IPD admission serial (from saved IPD Register receipt)","type":"text","inputMode":"numeric","hint":"Use the IPD (Inpatient Department) admission register serial, not Patient ID (Identification) or a referral number. Linked identity and episode dates are verified on the server.","entryLabel":"IPD admission serial (from saved IPD Register receipt)","displayLabel":"IPD (Inpatient Department) admission serial — from saved IPD (Inpatient Department) Register receipt"}],"displayTitle":"Referral identification"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"},{"id":"ipdAddressDetail","label":"Additional address details (if documented)","type":"textarea","entryLabel":"Additional address details (if documented)","displayLabel":"Additional address details (if documented)"}],"displayTitle":"Community, individual identification and address"},{"title":"Referral details","fields":[{"id":"ipdAttendant","label":"Attendant name (if applicable)","type":"text","entryLabel":"Attendant name (if applicable)","displayLabel":"Attendant name (if applicable)"},{"id":"ipdAttendantPhone","label":"Attendant contact number (if available)","type":"text","inputMode":"tel","entryLabel":"Attendant contact number (if available)","displayLabel":"Attendant contact number (if available)"},{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Diagnosis","entryLabel":"Diagnosis"},{"id":"ipdReferralReason","label":"Reason for referral","type":"textarea","required":true,"entryLabel":"Reason for referral","displayLabel":"Reason for referral"},{"id":"ipdReferralFacility","label":"Referring facility","type":"text","required":true,"entryLabel":"Referring facility","displayLabel":"Referring facility"},{"id":"ipdReferralOutcome","label":"Follow-up outcome (if known)","type":"textarea","entryLabel":"Follow-up outcome (if known)","displayLabel":"Follow-up outcome (if known)"}],"displayTitle":"Referral details"}],"displayTab":"IPD (Inpatient Department) Referral In","displayTitle":"IPD (Inpatient Department) Referral In Register","displayDescription":"Incoming referrals with verified patient identity and optional admission episode linkage.","template":"dataverse/templates/ipd-referral-in.xlsx","offlineTemplate":"dataverse/templates/ipd-referral-in-offline.html","offlineZip":"dataverse/templates/ipd-referral-in-offline-app.zip"},{"tab":"IPD Referral Out","title":"IPD Referral Out Register","description":"Outgoing referrals from OPD, inpatient and emergency care; episode verification for IPD referrals.","department":"ipd","ipdKind":"referral-out","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Patient identification and encounter","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Referral date","entryLabel":"Referral date"},{"id":"ipdReferralTime","label":"Referral time","type":"time","required":true,"entryLabel":"Referral time","displayLabel":"Referral time"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"ipdExactAge","label":"Exact age at service (reported DOB)","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2"],"entryLabel":"Exact age at service (reported DOB)","displayLabel":"Exact age at service reported DOB (Date of Birth)"}],"displayTitle":"Patient identification and encounter"},{"title":"Referral identification","fields":[{"id":"ipdSourceDepartment","label":"Originating department","type":"select","options":"ipdReferralSource","required":true,"entryLabel":"Originating department","displayLabel":"Originating department"},{"id":"ipdAdmissionRef","label":"IPD admission serial (from saved IPD Register receipt)","type":"text","inputMode":"numeric","hint":"Use the IPD (Inpatient Department) admission register serial, not Patient ID (Identification) or a referral number. Linked identity and episode dates are verified on the server.","entryLabel":"IPD admission serial (from saved IPD Register receipt)","displayLabel":"IPD (Inpatient Department) admission serial — from saved IPD (Inpatient Department) Register receipt"},{"id":"ipdFormAvailable","label":"Referral form number available?","type":"select","options":"ipdBinary","required":true,"entryLabel":"Referral form number available?","displayLabel":"Referral form number available?"},{"id":"ipdReferralNumber","label":"Referral form number","type":"text","when":"ipdFormAvailable","whenValue":"Yes","required":true,"entryLabel":"Referral form number","displayLabel":"Referral form number"},{"id":"ipdMissingFormReason","label":"Why referral form number is unavailable","type":"text","when":"ipdFormAvailable","whenValue":"No","required":true,"entryLabel":"Why referral form number is unavailable","displayLabel":"Why referral form number is unavailable"}],"displayTitle":"Referral identification"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"},{"id":"ipdAddressDetail","label":"Additional address details (if documented)","type":"textarea","entryLabel":"Additional address details (if documented)","displayLabel":"Additional address details (if documented)"}],"displayTitle":"Community, individual identification and address"},{"title":"Referral details","fields":[{"id":"ipdAttendant","label":"Attendant name (if applicable)","type":"text","entryLabel":"Attendant name (if applicable)","displayLabel":"Attendant name (if applicable)"},{"id":"ipdAttendantPhone","label":"Attendant contact number (if available)","type":"text","inputMode":"tel","entryLabel":"Attendant contact number (if available)","displayLabel":"Attendant contact number (if available)"},{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Diagnosis","entryLabel":"Diagnosis"},{"id":"ipdReferralReason","label":"Reason for referral","type":"textarea","required":true,"entryLabel":"Reason for referral","displayLabel":"Reason for referral"},{"id":"ipdReferralDestination","label":"Receiving facility / hospital","type":"text","required":true,"entryLabel":"Receiving facility / hospital","displayLabel":"Receiving facility / hospital"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"displayLabel":"Duty doctor","entryLabel":"Duty doctor"},{"id":"ipdReferralOutcome","label":"Follow-up outcome (if known)","type":"textarea","entryLabel":"Follow-up outcome (if known)","displayLabel":"Follow-up outcome (if known)"},{"id":"ipdRhuSent","label":"Sent to Cox’s Bazar RHU?","type":"select","options":"ipdKnown","required":true,"entryLabel":"Sent to Cox’s Bazar RHU?","displayLabel":"Sent to Cox’s Bazar RHU (Refugee Health Unit)?"},{"id":"ipdRhuOutcome","label":"RHU follow-up outcome (if known)","type":"textarea","when":"ipdRhuSent","whenValue":"Yes","entryLabel":"RHU follow-up outcome (if known)","displayLabel":"RHU (Refugee Health Unit) follow-up outcome (if known)"}],"displayTitle":"Referral details"}],"displayTab":"IPD (Inpatient Department) Referral Out","displayTitle":"IPD (Inpatient Department) Referral Out Register","displayDescription":"Outgoing referrals from OPD (Outpatient Department), inpatient and emergency care; episode verification for IPD (Inpatient Department) referrals.","template":"dataverse/templates/ipd-referral-out.xlsx","offlineTemplate":"dataverse/templates/ipd-referral-out-offline.html","offlineZip":"dataverse/templates/ipd-referral-out-offline-app.zip"},{"tab":"IPD Observation","title":"IPD Observation Register","description":"Observation encounters, care and verified observation end time; link an admission where applicable.","department":"ipd","ipdKind":"observation","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Patient identification and encounter","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Observation start date","entryLabel":"Observation start date"},{"id":"ipdObservationInTime","label":"In time","type":"time","required":true,"entryLabel":"In time","displayLabel":"In time"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"ipdExactAge","label":"Exact age at service (reported DOB)","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2"],"entryLabel":"Exact age at service (reported DOB)","displayLabel":"Exact age at service reported DOB (Date of Birth)"}],"displayTitle":"Patient identification and encounter"},{"title":"Encounter linkage","fields":[{"id":"ipdAdmissionRef","label":"IPD admission serial (from saved IPD Register receipt)","type":"text","inputMode":"numeric","hint":"Use the IPD (Inpatient Department) admission register serial, not Patient ID (Identification) or a referral number. Linked identity and episode dates are verified on the server.","entryLabel":"IPD admission serial (from saved IPD Register receipt)","displayLabel":"IPD (Inpatient Department) admission serial — from saved IPD (Inpatient Department) Register receipt"}],"displayTitle":"Encounter linkage"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"},{"id":"ipdAddressDetail","label":"Additional address details (if documented)","type":"textarea","entryLabel":"Additional address details (if documented)","displayLabel":"Additional address details (if documented)"}],"displayTitle":"Community, individual identification and address"},{"title":"Observation and management","fields":[{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Diagnosis","entryLabel":"Diagnosis"},{"id":"ipdManagement","label":"Management / care recorded","type":"textarea","entryLabel":"Management / care recorded","displayLabel":"Management / care recorded"},{"id":"ipdObservationComplete","label":"Observation completed?","type":"select","options":"ipdBinary","required":true,"entryLabel":"Observation completed?","displayLabel":"Observation completed?"},{"id":"ipdObservationOutDate","label":"Observation end date","type":"date","past":true,"when":"ipdObservationComplete","whenValue":"Yes","required":true,"entryLabel":"Observation end date","displayLabel":"Observation end date"},{"id":"ipdObservationOutTime","label":"Out time","type":"time","when":"ipdObservationComplete","whenValue":"Yes","required":true,"entryLabel":"Out time","displayLabel":"Out time"},{"id":"ipdObservationMinutes","label":"Observation duration (minutes)","type":"calculated","calculation":"ipdObservationMinutes","derivedFrom":["c2","ipdObservationInTime","ipdObservationOutDate","ipdObservationOutTime"],"entryLabel":"Observation duration (minutes)","displayLabel":"Observation duration (minutes)"},{"id":"ipdRemarks","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"}],"displayTitle":"Observation and management"}],"displayTab":"IPD (Inpatient Department) Observation","displayTitle":"IPD (Inpatient Department) Observation Register","displayDescription":"Observation encounters, care and verified observation end time; link an admission where applicable.","template":"dataverse/templates/ipd-observation.xlsx","offlineTemplate":"dataverse/templates/ipd-observation-offline.html","offlineZip":"dataverse/templates/ipd-observation-offline-app.zip"},{"tab":"ECG","title":"ECG Register","description":"ECG procedure records and paper use, linked to inpatient admission when applicable.","department":"ipd","ipdKind":"ecg","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Patient identification and encounter","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"ECG (Electrocardiography) date","entryLabel":"ECG date"},{"id":"ipdEcgTime","label":"ECG time","type":"time","required":true,"entryLabel":"ECG time","displayLabel":"ECG (Electrocardiography) time"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"ipdExactAge","label":"Exact age at service (reported DOB)","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2"],"entryLabel":"Exact age at service (reported DOB)","displayLabel":"Exact age at service reported DOB (Date of Birth)"}],"displayTitle":"Patient identification and encounter"},{"title":"Department and encounter linkage","fields":[{"id":"ipdEcgDepartment","label":"Department","type":"select","options":"ipdEcgDepartment","required":true,"entryLabel":"Department","displayLabel":"Department"},{"id":"ipdEcgDepartmentOther","label":"Other department","type":"text","when":"ipdEcgDepartment","whenValue":"Other","required":true,"entryLabel":"Other department","displayLabel":"Other department"},{"id":"ipdAdmissionRef","label":"IPD admission serial (from saved IPD Register receipt)","type":"text","inputMode":"numeric","hint":"Use the IPD (Inpatient Department) admission register serial, not Patient ID (Identification) or a referral number. Linked identity and episode dates are verified on the server.","entryLabel":"IPD admission serial (from saved IPD Register receipt)","displayLabel":"IPD (Inpatient Department) admission serial — from saved IPD (Inpatient Department) Register receipt"}],"displayTitle":"Department and encounter linkage"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"},{"id":"ipdAddressDetail","label":"Additional address details (if documented)","type":"textarea","entryLabel":"Additional address details (if documented)","displayLabel":"Additional address details (if documented)"}],"displayTitle":"Community, individual identification and address"},{"title":"ECG procedure","fields":[{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Diagnosis","entryLabel":"Diagnosis"},{"id":"ipdEcgPaper","label":"Number of ECG paper sheets","type":"number","min":0,"max":1000,"integer":true,"required":true,"hint":"Use 0 if no paper was used; enter the actual count.","entryLabel":"Number of ECG paper sheets","displayLabel":"Number of ECG (Electrocardiography) paper sheets"},{"id":"ipdDutyPerson","label":"Duty person name","type":"text","required":true,"entryLabel":"Duty person name","displayLabel":"Duty person name"},{"id":"ipdRemarks","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"}],"displayTitle":"ECG (Electrocardiography) procedure"}],"displayTab":"ECG (Electrocardiography)","displayTitle":"ECG (Electrocardiography) Register","displayDescription":"ECG (Electrocardiography) procedure records and paper use, linked to inpatient admission when applicable.","template":"dataverse/templates/ecg.xlsx","offlineTemplate":"dataverse/templates/ecg-offline.html","offlineZip":"dataverse/templates/ecg-offline-app.zip"},{"tab":"SRH ANC","title":"ANC Register","description":"Antenatal care, pregnancy dating, screening, prevention and counselling.","department":"srh","srh":true,"srhKind":"anc","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Visit date","entryLabel":"Visit date"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"ANC record","fields":[{"id":"srhAncNumber","label":"ANC number from source register (if available)","type":"text","entryLabel":"ANC number from source register (if available)","displayLabel":"ANC (Antenatal Care) number from source register (if available)"},{"id":"c8","label":"Consultation","type":"select","options":"consultation","required":true,"entryLabel":"Consultation","displayLabel":"Consultation"},{"id":"srhParity","label":"Parity (pregnancies beyond 20 weeks)","type":"number","min":0,"max":99,"integer":true,"entryLabel":"Parity (pregnancies beyond 20 weeks)","displayLabel":"Parity (pregnancies beyond 20 weeks)"},{"id":"srhAncVisits","label":"ANC visit number","type":"number","min":1,"max":99,"integer":true,"entryLabel":"ANC visit number","displayLabel":"ANC (Antenatal Care) visit number"},{"id":"srhAncVisitBand","label":"ANC visit reporting category","type":"calculated","calculation":"srhVisitBand","derivedFrom":["srhAncVisits"],"entryLabel":"ANC visit reporting category","displayLabel":"ANC (Antenatal Care) visit reporting category"}],"displayTitle":"ANC (Antenatal Care) record"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Pregnancy assessment","fields":[{"id":"srhDateMethod","label":"Pregnancy dating source","type":"select","options":"srhDateMethod","required":true,"entryLabel":"Pregnancy dating source","displayLabel":"Pregnancy dating source"},{"id":"srhLmp","label":"Recorded last menstrual period (LMP)","type":"date","past":true,"when":"srhDateMethod","whenValue":"Recorded LMP","required":true,"entryLabel":"Recorded last menstrual period (LMP)","displayLabel":"Recorded last menstrual period (LMP)"},{"id":"srhEdd","label":"Clinically recorded EDD","type":"date","when":"srhDateMethod","whenValue":"Recorded clinical EDD","required":true,"entryLabel":"Clinically recorded EDD","displayLabel":"Clinically recorded EDD (Estimated Date of Delivery)"},{"id":"srhGestationWeeks","label":"Gestational age (completed weeks)","type":"number","min":0,"max":42,"integer":true,"entryLabel":"Gestational age (completed weeks)","displayLabel":"Gestational age (completed weeks)"},{"id":"srhGestationExact","label":"Gestation from recorded date (weeks and days)","type":"calculated","calculation":"srhGestationExact","derivedFrom":["srhDateMethod","c2"],"entryLabel":"Gestation from recorded date (weeks and days)","displayLabel":"Gestation from recorded date (weeks and days)"},{"id":"srhEddEstimate","label":"LMP-based estimated due date (not confirmed clinical EDD)","type":"calculated","calculation":"srhEddEstimate","derivedFrom":["srhLmp"],"entryLabel":"LMP-based estimated due date (not confirmed clinical EDD)","displayLabel":"LMP (Last Menstrual Period)-based estimated due date not confirmed clinical EDD (Estimated Date of Delivery)"},{"id":"srhEddRange","label":"Approximate EDD range from reported completed weeks","type":"calculated","calculation":"srhEddRange","derivedFrom":["srhDateMethod","srhGestationWeeks","c2"],"entryLabel":"Approximate EDD range from reported completed weeks","displayLabel":"Approximate EDD (Estimated Date of Delivery) range from reported completed weeks"},{"id":"srhMuac","label":"MUAC measured value","type":"number","min":0,"max":1000,"entryLabel":"MUAC measured value","displayLabel":"MUAC (Mid-Upper Arm Circumference) measured value"},{"id":"srhMuacUnit","label":"MUAC measurement unit","type":"select","options":"srhMuacUnit","entryLabel":"MUAC measurement unit","displayLabel":"MUAC (Mid-Upper Arm Circumference) measurement unit"},{"id":"srhMuacMm","label":"MUAC (mm)","type":"calculated","calculation":"srhMuacMm","derivedFrom":["srhMuac","srhMuacUnit"],"entryLabel":"MUAC (mm)","displayLabel":"MUAC (Mid-Upper Arm Circumference) (mm)"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","when":"c13","whenValue":"Yes","entryLabel":"Type of Disability","displayLabel":"Type of Disability"},{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Diagnosis","entryLabel":"Diagnosis"},{"id":"srhHighRisk","label":"High-risk pregnancy identified?","type":"select","options":"srhYN","entryLabel":"High-risk pregnancy identified?","displayLabel":"High-risk pregnancy identified?"},{"id":"srhHighRiskDetails","label":"Recorded high-risk findings","type":"textarea","when":"srhHighRisk","required":true,"entryLabel":"Recorded high-risk findings","displayLabel":"Recorded high-risk findings"},{"id":"srhDanger","label":"Danger sign identified?","type":"select","options":"srhYN","entryLabel":"Danger sign identified?","displayLabel":"Danger sign identified?"},{"id":"srhDangerDetails","label":"Recorded danger sign(s)","type":"textarea","when":"srhDanger","required":true,"entryLabel":"Recorded danger sign(s)","displayLabel":"Recorded danger sign(s)"}],"displayTitle":"Pregnancy assessment"},{"title":"Screening & investigations","fields":[{"id":"srhSyphilis","label":"Syphilis screening / test result","type":"select","options":"srhReactive","entryLabel":"Syphilis screening / test result","displayLabel":"Syphilis screening / test result"},{"id":"srhPartnerTreated","label":"Partner treated?","type":"select","options":"srhYN","entryLabel":"Partner treated?","displayLabel":"Partner treated?"},{"id":"srhPmtctScreen","label":"PMTCT screening status","type":"select","options":"srhYN","entryLabel":"PMTCT screening status","displayLabel":"PMTCT (Prevention of Mother-to-Child Transmission) screening status"},{"id":"srhPmtctResult","label":"PMTCT testing result","type":"select","options":"srhReactive","entryLabel":"PMTCT testing result","displayLabel":"PMTCT (Prevention of Mother-to-Child Transmission) testing result"},{"id":"srhHb","label":"Measured haemoglobin","type":"number","min":0,"max":1000,"entryLabel":"Measured haemoglobin","displayLabel":"Measured haemoglobin"},{"id":"srhHbUnit","label":"Reported Hb unit","type":"select","options":"srhHbUnit","entryLabel":"Reported Hb unit","displayLabel":"Reported Hb (Haemoglobin) unit"},{"id":"srhRbs","label":"Measured blood glucose / RBS","type":"number","min":0,"max":5000,"entryLabel":"Measured blood glucose / RBS","displayLabel":"Measured blood glucose / RBS (Random Blood Sugar)"},{"id":"srhRbsUnit","label":"Reported blood glucose unit","type":"select","options":"srhSugarUnit","entryLabel":"Reported blood glucose unit","displayLabel":"Reported blood glucose unit"},{"id":"srhBloodGroup","label":"Blood group","type":"select","options":"srhBlood","entryLabel":"Blood group","displayLabel":"Blood group"},{"id":"srhUrine","label":"Urine analysis","type":"textarea","entryLabel":"Urine analysis","displayLabel":"Urine analysis"},{"id":"srhHbv","label":"HBV status","type":"select","options":"srhReactive","entryLabel":"HBV status","displayLabel":"HBV (Hepatitis B Virus) status"},{"id":"srhHcv","label":"HCV status","type":"select","options":"srhReactive","entryLabel":"HCV status","displayLabel":"HCV (Hepatitis C Virus) status"}],"displayTitle":"Screening & investigations"},{"title":"Prevention, commodities and counselling","fields":[{"id":"srhIptp","label":"IPTp-SP recorded dose","type":"select","options":"srhIPTp","entryLabel":"IPTp-SP recorded dose","displayLabel":"IPTp-SP (Intermittent Preventive Treatment in Pregnancy with Sulfadoxine-Pyrimethamine) recorded dose"},{"id":"srhTtDose","label":"Tetanus toxoid dose","type":"select","options":"srhTTDose","entryLabel":"Tetanus toxoid dose","displayLabel":"Tetanus toxoid dose"},{"id":"srhAnthelminthic","label":"Anthelminthic provided?","type":"select","options":"srhYN","entryLabel":"Anthelminthic provided?","displayLabel":"Anthelminthic provided?"},{"id":"srhItn","label":"ITN provided?","type":"select","options":"srhYN","entryLabel":"ITN provided?","displayLabel":"ITN (Insecticide-Treated Net) provided?"},{"id":"srhCdk","label":"CDK provided?","type":"select","options":"srhYN","entryLabel":"CDK provided?","displayLabel":"CDK (Clean Delivery Kit) provided?"},{"id":"srhNewbornKit","label":"Newborn kit distributed?","type":"select","options":"srhYN","entryLabel":"Newborn kit distributed?","displayLabel":"Newborn kit distributed?"},{"id":"srhCounselBirth","label":"Birth plan counselling","type":"select","options":"srhYN","entryLabel":"Birth plan counselling","displayLabel":"Birth plan counselling"},{"id":"srhCounselIycf","label":"IYCF-E counselling","type":"select","options":"srhYN","entryLabel":"IYCF-E counselling","displayLabel":"IYCF-E (Infant and Young Child Feeding in Emergencies) counselling"},{"id":"srhCounselPpFp","label":"Postpartum FP counselling","type":"select","options":"srhYN","entryLabel":"Postpartum FP counselling","displayLabel":"Postpartum FP (Family Planning) counselling"},{"id":"srhCounselOther","label":"Other counselling (recorded)","type":"textarea","entryLabel":"Other counselling (recorded)","displayLabel":"Other counselling (recorded)"},{"id":"srhPostpartumFp","label":"Postpartum FP done?","type":"select","options":"srhYN","entryLabel":"Postpartum FP done?","displayLabel":"Postpartum FP (Family Planning) done?"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"displayLabel":"Provided treatment / medication","entryLabel":"Provided treatment / medication"}],"displayTitle":"Prevention, commodities and counselling"},{"title":"Staff and notes","fields":[{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"displayLabel":"Registrar / data entry","entryLabel":"Registrar / data entry"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"Staff and notes"}],"displayTab":"SRH (Sexual and Reproductive Health) ANC (Antenatal Care)","displayTitle":"ANC (Antenatal Care) Register","displayDescription":"Antenatal care, pregnancy dating, screening, prevention and counselling.","template":"dataverse/templates/srh-anc.xlsx","offlineTemplate":"dataverse/templates/srh-anc-offline.html","offlineZip":"dataverse/templates/srh-anc-offline-app.zip"},{"tab":"SRH PNC","title":"PNC Register","description":"Postnatal visit, maternal and newborn assessment, counselling and onward referral.","department":"srh","srh":true,"srhKind":"pnc","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of visit","entryLabel":"Date of visit"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"Postnatal linkage","fields":[{"id":"srhPncNumber","label":"PNC number (source register)","type":"text","entryLabel":"PNC number (source register)","displayLabel":"PNC (Postnatal Care) number (source register)"},{"id":"srhAncRef","label":"Linked ANC register serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved ANC (Antenatal Care) register serial, not the paper ANC (Antenatal Care) number. The server verifies the patient and chronology.","entryLabel":"Linked ANC register serial (if available)","displayLabel":"Linked ANC (Antenatal Care) register serial (if available)"},{"id":"srhDeliveryRef","label":"Linked delivery register serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved register serial from the receipt. Patient identity and chronology are checked online.","entryLabel":"Linked delivery register serial (if available)","displayLabel":"Linked delivery register serial (if available)"},{"id":"c8","label":"Consultation","type":"select","options":"consultation","required":true,"entryLabel":"Consultation","displayLabel":"Consultation"},{"id":"srhParity","label":"Parity (pregnancies beyond 20 weeks)","type":"number","min":0,"max":99,"integer":true,"entryLabel":"Parity (pregnancies beyond 20 weeks)","displayLabel":"Parity (pregnancies beyond 20 weeks)"},{"id":"srhPncVisits","label":"PNC visit number","type":"number","min":1,"max":99,"integer":true,"entryLabel":"PNC visit number","displayLabel":"PNC (Postnatal Care) visit number"},{"id":"srhPncVisitBand","label":"PNC visit reporting category","type":"calculated","calculation":"srhVisitBand","derivedFrom":["srhPncVisits"],"entryLabel":"PNC visit reporting category","displayLabel":"PNC (Postnatal Care) visit reporting category"}],"displayTitle":"Postnatal linkage"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Delivery and maternal assessment","fields":[{"id":"srhDeliveryKnown","label":"Delivery date documented?","type":"select","options":"srhYN","required":true,"entryLabel":"Delivery date documented?","displayLabel":"Delivery date documented?"},{"id":"srhDeliveryDate","label":"Date of delivery","type":"date","past":true,"when":"srhDeliveryKnown","required":true,"entryLabel":"Date of delivery","displayLabel":"Date of delivery"},{"id":"srhPostpartumDays","label":"Days since delivery","type":"calculated","calculation":"srhDays","derivedFrom":["srhDeliveryDate","c2"],"entryLabel":"Days since delivery","displayLabel":"Days since delivery"},{"id":"srhDeliveryLocation","label":"Location of delivery","type":"select","options":"srhLocationDelivery","entryLabel":"Location of delivery","displayLabel":"Location of delivery"},{"id":"srhSkilledAttendant","label":"Assisted by skilled birth attendant?","type":"select","options":"srhYN","entryLabel":"Assisted by skilled birth attendant?","displayLabel":"Assisted by skilled birth attendant?"},{"id":"srhDeliveryMode","label":"Mode of delivery","type":"select","options":"srhModeDelivery","entryLabel":"Mode of delivery","displayLabel":"Mode of delivery"},{"id":"srhMuac","label":"MUAC measured value","type":"number","min":0,"max":1000,"entryLabel":"MUAC measured value","displayLabel":"MUAC (Mid-Upper Arm Circumference) measured value"},{"id":"srhMuacUnit","label":"MUAC measurement unit","type":"select","options":"srhMuacUnit","entryLabel":"MUAC measurement unit","displayLabel":"MUAC (Mid-Upper Arm Circumference) measurement unit"},{"id":"srhMuacMm","label":"MUAC (mm)","type":"calculated","calculation":"srhMuacMm","derivedFrom":["srhMuac","srhMuacUnit"],"entryLabel":"MUAC (mm)","displayLabel":"MUAC (Mid-Upper Arm Circumference) (mm)"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","when":"c13","whenValue":"Yes","entryLabel":"Type of Disability","displayLabel":"Type of Disability"},{"id":"srhVitals","label":"Recorded vitals","type":"textarea","entryLabel":"Recorded vitals","displayLabel":"Recorded vitals"},{"id":"srhMaternalComplication","label":"Postnatal complications identified","type":"textarea","entryLabel":"Postnatal complications identified","displayLabel":"Postnatal complications identified"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"displayLabel":"Provided treatment / medication","entryLabel":"Provided treatment / medication"}],"displayTitle":"Delivery and maternal assessment"},{"title":"Newborn and counselling","fields":[{"id":"srhBabySex","label":"Baby sex","type":"select","options":"srhBabySex","entryLabel":"Baby sex","displayLabel":"Baby sex"},{"id":"srhBabyKg","label":"Baby weight (kg, as measured)","type":"number","min":0,"max":25,"entryLabel":"Baby weight (kg, as measured)","displayLabel":"Baby weight (kg, as measured)"},{"id":"srhBcg","label":"BCG vaccination taken?","type":"select","options":"srhYN","entryLabel":"BCG vaccination taken?","displayLabel":"BCG (Bacillus Calmette–Guérin Vaccine) vaccination taken?"},{"id":"srhVitK","label":"Vitamin K provided?","type":"select","options":"srhYN","entryLabel":"Vitamin K provided?","displayLabel":"Vitamin K provided?"},{"id":"srhHygiene","label":"Hygiene counselling done?","type":"select","options":"srhYN","entryLabel":"Hygiene counselling done?","displayLabel":"Hygiene counselling done?"},{"id":"srhNewbornDanger","label":"Newborn danger sign?","type":"select","options":"srhYN","entryLabel":"Newborn danger sign?","displayLabel":"Newborn danger sign?"},{"id":"srhNewbornDangerDetails","label":"Newborn danger sign(s)","type":"textarea","when":"srhNewbornDanger","entryLabel":"Newborn danger sign(s)","displayLabel":"Newborn danger sign(s)"},{"id":"srhCounselIycf","label":"IYCF counselling done?","type":"select","options":"srhYN","entryLabel":"IYCF counselling done?","displayLabel":"IYCF (Infant and Young Child Feeding) counselling done?"},{"id":"srhPostpartumFp","label":"Postpartum FP done?","type":"select","options":"srhYN","entryLabel":"Postpartum FP done?","displayLabel":"Postpartum FP (Family Planning) done?"},{"id":"srhReferred","label":"Referred to another facility?","type":"select","options":"srhYN","entryLabel":"Referred to another facility?","displayLabel":"Referred to another facility?"},{"id":"srhReferralDestination","label":"Receiving facility / destination","type":"text","when":"srhReferred","required":true,"entryLabel":"Receiving facility / destination","displayLabel":"Receiving facility / destination"},{"id":"srhReferralReason","label":"Reason for referral","type":"textarea","when":"srhReferred","required":true,"entryLabel":"Reason for referral","displayLabel":"Reason for referral"}],"displayTitle":"Newborn and counselling"},{"title":"Staff and notes","fields":[{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"displayLabel":"Registrar / data entry","entryLabel":"Registrar / data entry"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"Staff and notes"}],"displayTab":"SRH (Sexual and Reproductive Health) PNC (Postnatal Care)","displayTitle":"PNC (Postnatal Care) Register","displayDescription":"Postnatal visit, maternal and newborn assessment, counselling and onward referral.","template":"dataverse/templates/srh-pnc.xlsx","offlineTemplate":"dataverse/templates/srh-pnc-offline.html","offlineZip":"dataverse/templates/srh-pnc-offline-app.zip"},{"tab":"SRH FP","title":"Family Planning Register","description":"Family planning counselling, methods, follow-up and complications.","department":"srh","srh":true,"srhKind":"fp","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Visit date","entryLabel":"Visit date"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Client and assessment","fields":[{"id":"srhFpClient","label":"Type of client","type":"select","options":"srhFpClient","required":true,"entryLabel":"Type of client","displayLabel":"Type of client"},{"id":"srhParity","label":"Parity (pregnancies beyond 20 weeks)","type":"number","min":0,"max":99,"integer":true,"entryLabel":"Parity (pregnancies beyond 20 weeks)","displayLabel":"Parity (pregnancies beyond 20 weeks)"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","when":"c13","whenValue":"Yes","entryLabel":"Type of Disability","displayLabel":"Type of Disability"},{"id":"srhFpCounselled","label":"Counselled on family planning?","type":"select","options":"srhYN","entryLabel":"Counselled on family planning?","displayLabel":"Counselled on family planning?"},{"id":"c15","label":"BP / MUAC (mm)","type":"text","displayLabel":"Blood pressure systolic/diastolic, mmHg (millimetres of mercury)","sheetLabel":"BP","entryLabel":"Blood pressure (systolic/diastolic, mmHg)"},{"id":"c16","label":"Respiratory Rate","type":"number","min":0,"displayLabel":"Respiratory rate (breaths/min)","entryLabel":"Respiratory rate (breaths/min)"},{"id":"c17","label":"Pulse Rate","type":"number","min":0,"displayLabel":"Pulse rate (beats/min)","entryLabel":"Pulse rate (beats/min)"},{"id":"c18","label":"Temp","type":"number","min":0,"displayLabel":"Temperature (°C)","entryLabel":"Temperature (°C)"},{"id":"srhPregnancyTest","label":"Pregnancy test result","type":"select","options":"srhTest","entryLabel":"Pregnancy test result","displayLabel":"Pregnancy test result"}],"displayTitle":"Client and assessment"},{"title":"Services and follow-up","fields":[{"id":"srhFp1","label":"FP service provided (selection 1)","type":"select","options":"srhFpMethod","entryLabel":"FP service provided (selection 1)","displayLabel":"FP (Family Planning) service provided (selection 1)"},{"id":"srhFp2","label":"FP service provided (selection 2)","type":"select","options":"srhFpMethod","entryLabel":"FP service provided (selection 2)","displayLabel":"FP (Family Planning) service provided (selection 2)"},{"id":"srhFp3","label":"FP service timing / selection 3","type":"select","options":"srhFpTiming","entryLabel":"FP service timing / selection 3","displayLabel":"FP (Family Planning) service timing / selection 3"},{"id":"srhFpComplication","label":"Complications recorded","type":"textarea","entryLabel":"Complications recorded","displayLabel":"Complications recorded"},{"id":"srhReferred","label":"Referred to another facility?","type":"select","options":"srhYN","entryLabel":"Referred to another facility?","displayLabel":"Referred to another facility?"},{"id":"srhReferralDestination","label":"Receiving facility / destination","type":"text","when":"srhReferred","required":true,"entryLabel":"Receiving facility / destination","displayLabel":"Receiving facility / destination"},{"id":"srhReferralReason","label":"Reason for referral","type":"textarea","when":"srhReferred","required":true,"entryLabel":"Reason for referral","displayLabel":"Reason for referral"},{"id":"srhFollowupDate","label":"Follow-up date (if occurred)","type":"date","past":true,"entryLabel":"Follow-up date (if occurred)","displayLabel":"Follow-up date (if occurred)"},{"id":"srhNextDate","label":"Next visit date","type":"date","entryLabel":"Next visit date","displayLabel":"Next visit date"},{"id":"srhReceivedService","label":"Service received","type":"textarea","entryLabel":"Service received","displayLabel":"Service received"},{"id":"srhProviderInitials","label":"Health-care provider initials (source record)","type":"text","entryLabel":"Health-care provider initials (source record)","displayLabel":"Health-care provider initials (source record)"}],"displayTitle":"Services and follow-up"},{"title":"Staff and notes","fields":[{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"displayLabel":"Registrar / data entry","entryLabel":"Registrar / data entry"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"Staff and notes"}],"displayTab":"SRH (Sexual and Reproductive Health) FP (Family Planning)","displayTitle":"Family Planning Register","displayDescription":"Family planning counselling, methods, follow-up and complications.","template":"dataverse/templates/srh-fp.xlsx","offlineTemplate":"dataverse/templates/srh-fp-offline.html","offlineZip":"dataverse/templates/srh-fp-offline-app.zip"},{"tab":"SRH Maternity Admission","title":"Maternity Admission Register","description":"Maternity admission, clinical assessment and referral.","department":"maternity","srh":true,"srhKind":"admission","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Admission date","entryLabel":"Admission date"},{"id":["srhAdmissionTime","Admission time"],"label":"In / encounter time","type":"time","entryLabel":"In / encounter time","displayLabel":"In / encounter time"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"Admission linkage","fields":[{"id":"srhFatherName","label":"Father’s name (if documented)","type":"text","entryLabel":"Father’s name (if documented)","displayLabel":"Father’s name (if documented)"},{"id":"srhAncRef","label":"Linked ANC register serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved ANC (Antenatal Care) register serial, not the paper ANC (Antenatal Care) number. The server verifies the patient and chronology.","entryLabel":"Linked ANC register serial (if available)","displayLabel":"Linked ANC (Antenatal Care) register serial (if available)"},{"id":"c8","label":"Consultation","type":"select","options":"consultation","required":true,"entryLabel":"Consultation","displayLabel":"Consultation"},{"id":"srhUnder18","label":"Age under 18 years (0/1)","type":"calculated","calculation":"srhUnder18","derivedFrom":["c4","dob","c2"],"entryLabel":"Age under 18 years (0/1)","displayLabel":"Age under 18 years (0/1)"},{"id":"srh18Plus","label":"Age 18+ years (0/1)","type":"calculated","calculation":"srh18Plus","derivedFrom":["c4","dob","c2"],"entryLabel":"Age 18+ years (0/1)","displayLabel":"Age 18+ years (0/1)"}],"displayTitle":"Admission linkage"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Pregnancy assessment","fields":[{"id":"srhDateMethod","label":"Pregnancy dating source","type":"select","options":"srhDateMethod","required":true,"entryLabel":"Pregnancy dating source","displayLabel":"Pregnancy dating source"},{"id":"srhLmp","label":"Recorded last menstrual period (LMP)","type":"date","past":true,"when":"srhDateMethod","whenValue":"Recorded LMP","required":true,"entryLabel":"Recorded last menstrual period (LMP)","displayLabel":"Recorded last menstrual period (LMP)"},{"id":"srhEdd","label":"Clinically recorded EDD","type":"date","when":"srhDateMethod","whenValue":"Recorded clinical EDD","required":true,"entryLabel":"Clinically recorded EDD","displayLabel":"Clinically recorded EDD (Estimated Date of Delivery)"},{"id":"srhGestationWeeks","label":"Gestational age (completed weeks)","type":"number","min":0,"max":42,"integer":true,"entryLabel":"Gestational age (completed weeks)","displayLabel":"Gestational age (completed weeks)"},{"id":"srhGestationExact","label":"Gestation from recorded date (weeks and days)","type":"calculated","calculation":"srhGestationExact","derivedFrom":["srhDateMethod","c2"],"entryLabel":"Gestation from recorded date (weeks and days)","displayLabel":"Gestation from recorded date (weeks and days)"},{"id":"srhEddEstimate","label":"LMP-based estimated due date (not confirmed clinical EDD)","type":"calculated","calculation":"srhEddEstimate","derivedFrom":["srhLmp"],"entryLabel":"LMP-based estimated due date (not confirmed clinical EDD)","displayLabel":"LMP (Last Menstrual Period)-based estimated due date not confirmed clinical EDD (Estimated Date of Delivery)"},{"id":"srhEddRange","label":"Approximate EDD range from reported completed weeks","type":"calculated","calculation":"srhEddRange","derivedFrom":["srhDateMethod","srhGestationWeeks","c2"],"entryLabel":"Approximate EDD range from reported completed weeks","displayLabel":"Approximate EDD (Estimated Date of Delivery) range from reported completed weeks"},{"id":"srhParity","label":"Parity (pregnancies beyond 20 weeks)","type":"number","min":0,"max":99,"integer":true,"entryLabel":"Parity (pregnancies beyond 20 weeks)","displayLabel":"Parity (pregnancies beyond 20 weeks)"},{"id":"srhGravida","label":"Gravida (total pregnancies)","type":"number","min":0,"max":99,"integer":true,"entryLabel":"Gravida (total pregnancies)","displayLabel":"Gravida (total pregnancies)"},{"id":"srhMuac","label":"MUAC measured value","type":"number","min":0,"max":1000,"entryLabel":"MUAC measured value","displayLabel":"MUAC (Mid-Upper Arm Circumference) measured value"},{"id":"srhMuacUnit","label":"MUAC measurement unit","type":"select","options":"srhMuacUnit","entryLabel":"MUAC measurement unit","displayLabel":"MUAC (Mid-Upper Arm Circumference) measurement unit"},{"id":"srhMuacMm","label":"MUAC (mm)","type":"calculated","calculation":"srhMuacMm","derivedFrom":["srhMuac","srhMuacUnit"],"entryLabel":"MUAC (mm)","displayLabel":"MUAC (Mid-Upper Arm Circumference) (mm)"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","when":"c13","whenValue":"Yes","entryLabel":"Type of Disability","displayLabel":"Type of Disability"},{"id":"c15","label":"BP / MUAC (mm)","type":"text","displayLabel":"Blood pressure systolic/diastolic, mmHg (millimetres of mercury)","sheetLabel":"BP","entryLabel":"Blood pressure (systolic/diastolic, mmHg)"},{"id":"c16","label":"Respiratory Rate","type":"number","min":0,"displayLabel":"Respiratory rate (breaths/min)","entryLabel":"Respiratory rate (breaths/min)"},{"id":"c17","label":"Pulse Rate","type":"number","min":0,"displayLabel":"Pulse rate (beats/min)","entryLabel":"Pulse rate (beats/min)"},{"id":"c18","label":"Temp","type":"number","min":0,"displayLabel":"Temperature (°C)","entryLabel":"Temperature (°C)"},{"id":"srhHb","label":"Measured haemoglobin","type":"number","min":0,"max":1000,"entryLabel":"Measured haemoglobin","displayLabel":"Measured haemoglobin"},{"id":"srhHbUnit","label":"Reported Hb unit","type":"select","options":"srhHbUnit","entryLabel":"Reported Hb unit","displayLabel":"Reported Hb (Haemoglobin) unit"},{"id":"srhUrine","label":"Urinalysis findings","type":"textarea","entryLabel":"Urinalysis findings","displayLabel":"Urinalysis findings"},{"id":"srhPregnancyTest","label":"Pregnancy test","type":"select","options":"srhTest","entryLabel":"Pregnancy test","displayLabel":"Pregnancy test"},{"id":"srhSyphilis","label":"Syphilis test","type":"select","options":"srhReactive","entryLabel":"Syphilis test","displayLabel":"Syphilis test"},{"id":"srhRdt","label":"RDT recorded result","type":"select","options":"srhTest","entryLabel":"RDT recorded result","displayLabel":"RDT (Rapid Diagnostic Test) recorded result"},{"id":"srhRbs","label":"Measured blood glucose / RBS","type":"number","min":0,"max":5000,"entryLabel":"Measured blood glucose / RBS","displayLabel":"Measured blood glucose / RBS (Random Blood Sugar)"},{"id":"srhRbsUnit","label":"Reported blood glucose unit","type":"select","options":"srhSugarUnit","entryLabel":"Reported blood glucose unit","displayLabel":"Reported blood glucose unit"},{"id":"srhFh","label":"Fundal height (cm, if documented)","type":"number","min":0,"max":100,"entryLabel":"Fundal height (cm, if documented)","displayLabel":"Fundal height (cm, if documented)"},{"id":"srhFhr","label":"Fetal heart rate (beats/min, if documented)","type":"number","min":0,"max":300,"entryLabel":"Fetal heart rate (beats/min, if documented)","displayLabel":"Fetal heart rate (beats/min, if documented)"},{"id":"srhPresentation","label":"Fetal presentation","type":"select","options":"srhPresentation","entryLabel":"Fetal presentation","displayLabel":"Fetal presentation"},{"id":"srhLie","label":"Fetal lie","type":"select","options":"srhLie","entryLabel":"Fetal lie","displayLabel":"Fetal lie"}],"displayTitle":"Pregnancy assessment"},{"title":"Complaint and clinical care","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","entryLabel":"Patient Complaint"},{"id":"c23","label":"Primary Diagnosis","type":"text","entryLabel":"Primary Diagnosis","displayLabel":"Primary Diagnosis"},{"id":"c24","label":"Secondary Diagnosis","type":"text","entryLabel":"Secondary Diagnosis","displayLabel":"Secondary Diagnosis"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"displayLabel":"Provided treatment / medication","entryLabel":"Provided treatment / medication"},{"id":"srhReferred","label":"Referred to another facility?","type":"select","options":"srhYN","entryLabel":"Referred to another facility?","displayLabel":"Referred to another facility?"},{"id":"srhReferralDestination","label":"Receiving facility / destination","type":"text","when":"srhReferred","required":true,"entryLabel":"Receiving facility / destination","displayLabel":"Receiving facility / destination"},{"id":"srhReferralReason","label":"Reason for referral","type":"textarea","when":"srhReferred","required":true,"entryLabel":"Reason for referral","displayLabel":"Reason for referral"}],"displayTitle":"Complaint and clinical care"},{"title":"Staff and notes","fields":[{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"displayLabel":"Registrar / data entry","entryLabel":"Registrar / data entry"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"Staff and notes"}],"displayTab":"SRH (Sexual and Reproductive Health) Maternity Admission","displayTitle":"Maternity Admission Register","displayDescription":"Maternity admission, clinical assessment and referral.","template":"dataverse/templates/srh-maternity-admission.xlsx","offlineTemplate":"dataverse/templates/srh-maternity-admission-offline.html","offlineZip":"dataverse/templates/srh-maternity-admission-offline-app.zip"},{"tab":"SRH Normal Delivery","title":"Normal Delivery Register","description":"Delivery, maternal outcome, and separate newborn records including twin outcomes.","department":"maternity","srh":true,"srhKind":"delivery","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Register entry date","entryLabel":"Register entry date"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"Delivery linkage","fields":[{"id":"srhFatherName","label":"Father’s name (if documented)","type":"text","entryLabel":"Father’s name (if documented)","displayLabel":"Father’s name (if documented)"},{"id":"srhAncRef","label":"Linked ANC register serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved ANC (Antenatal Care) register serial, not the paper ANC (Antenatal Care) number. The server verifies the patient and chronology.","entryLabel":"Linked ANC register serial (if available)","displayLabel":"Linked ANC (Antenatal Care) register serial (if available)"},{"id":"srhAdmissionRef","label":"Linked maternity admission serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved register serial from the receipt. Patient identity and chronology are checked online.","entryLabel":"Linked maternity admission serial (if available)","displayLabel":"Linked maternity admission serial (if available)"},{"id":"srhParity","label":"Parity (pregnancies beyond 20 weeks)","type":"number","min":0,"max":99,"integer":true,"entryLabel":"Parity (pregnancies beyond 20 weeks)","displayLabel":"Parity (pregnancies beyond 20 weeks)"},{"id":"srhAncVisits","label":"Number of ANC visits","type":"number","min":0,"max":99,"integer":true,"entryLabel":"Number of ANC visits","displayLabel":"Number of ANC (Antenatal Care) visits"}],"displayTitle":"Delivery linkage"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Pregnancy and delivery","fields":[{"id":"srhDeliveryDate","label":"Actual date of delivery","type":"date","past":true,"required":true,"entryLabel":"Actual date of delivery","displayLabel":"Actual date of delivery"},{"id":"srhDeliveryTime","label":"Actual time of delivery","type":"time","entryLabel":"Actual time of delivery","displayLabel":"Actual time of delivery"},{"id":"srhDateMethod","label":"Pregnancy dating source","type":"select","options":"srhDateMethod","required":true,"entryLabel":"Pregnancy dating source","displayLabel":"Pregnancy dating source"},{"id":"srhLmp","label":"Recorded last menstrual period (LMP)","type":"date","past":true,"when":"srhDateMethod","whenValue":"Recorded LMP","required":true,"entryLabel":"Recorded last menstrual period (LMP)","displayLabel":"Recorded last menstrual period (LMP)"},{"id":"srhEdd","label":"Clinically recorded EDD","type":"date","when":"srhDateMethod","whenValue":"Recorded clinical EDD","required":true,"entryLabel":"Clinically recorded EDD","displayLabel":"Clinically recorded EDD (Estimated Date of Delivery)"},{"id":"srhGestationWeeks","label":"Gestational age (completed weeks)","type":"number","min":0,"max":42,"integer":true,"entryLabel":"Gestational age (completed weeks)","displayLabel":"Gestational age (completed weeks)"},{"id":"srhGestationExact","label":"Gestation from recorded date (weeks and days)","type":"calculated","calculation":"srhGestationExact","derivedFrom":["srhDateMethod","c2"],"entryLabel":"Gestation from recorded date (weeks and days)","displayLabel":"Gestation from recorded date (weeks and days)"},{"id":"srhEddEstimate","label":"LMP-based estimated due date (not confirmed clinical EDD)","type":"calculated","calculation":"srhEddEstimate","derivedFrom":["srhLmp"],"entryLabel":"LMP-based estimated due date (not confirmed clinical EDD)","displayLabel":"LMP (Last Menstrual Period)-based estimated due date not confirmed clinical EDD (Estimated Date of Delivery)"},{"id":"srhEddRange","label":"Approximate EDD range from reported completed weeks","type":"calculated","calculation":"srhEddRange","derivedFrom":["srhDateMethod","srhGestationWeeks","c2"],"entryLabel":"Approximate EDD range from reported completed weeks","displayLabel":"Approximate EDD (Estimated Date of Delivery) range from reported completed weeks"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","when":"c13","whenValue":"Yes","entryLabel":"Type of Disability","displayLabel":"Type of Disability"},{"id":"srhSyphilis","label":"Syphilis screening result","type":"select","options":"srhReactive","entryLabel":"Syphilis screening result","displayLabel":"Syphilis screening result"},{"id":"srhTt","label":"TT vaccination","type":"select","options":"srhTT","entryLabel":"TT vaccination","displayLabel":"TT (Tetanus Toxoid) vaccination"},{"id":"srhIptpTreatment","label":"IPTp-SP treatment recorded?","type":"select","options":"srhYN","entryLabel":"IPTp-SP treatment recorded?","displayLabel":"IPTp-SP (Intermittent Preventive Treatment in Pregnancy with Sulfadoxine-Pyrimethamine) treatment recorded?"},{"id":"srhDeliveryLocation","label":"Location of delivery","type":"select","options":"srhLocationDelivery","entryLabel":"Location of delivery","displayLabel":"Location of delivery"},{"id":"srhDeliveryAttendant","label":"Delivery attended by","type":"text","entryLabel":"Delivery attended by","displayLabel":"Delivery attended by"},{"id":"srhDeliveryMode","label":"Mode of delivery","type":"select","options":"srhModeDelivery","required":true,"entryLabel":"Mode of delivery","displayLabel":"Mode of delivery"},{"id":"srhMaternalComplication","label":"Maternal complication","type":"select","options":"srhMaternalComplication","entryLabel":"Maternal complication","displayLabel":"Maternal complication"},{"id":"srhMaternalComplicationOther","label":"Other complication","type":"textarea","when":"srhMaternalComplication","whenValue":"Other","required":true,"entryLabel":"Other complication","displayLabel":"Other complication"},{"id":"srhMaternalOutcome","label":"Maternal outcome","type":"select","options":"srhMaternalOutcome","required":true,"entryLabel":"Maternal outcome","displayLabel":"Maternal outcome"}],"displayTitle":"Pregnancy and delivery"},{"title":"Birth outcomes and newborn care","fields":[{"id":"srhBirthOutcome","label":"Birth outcome","type":"select","options":"srhBirthOutcome","required":true,"entryLabel":"Birth outcome","displayLabel":"Birth outcome"},{"id":"srhLiveBirths","label":"Live births","type":"calculated","calculation":"srhLiveBirths","derivedFrom":["srhBirthOutcome"],"entryLabel":"Live births","displayLabel":"Live births"},{"id":"srhStillBirths","label":"Stillbirths","type":"calculated","calculation":"srhStillBirths","derivedFrom":["srhBirthOutcome"],"entryLabel":"Stillbirths","displayLabel":"Stillbirths"},{"id":"srhTwin1Status","label":"Mixed twin: first newborn birth status","type":"select","options":"srhTwinStatus","when":"srhBirthOutcome","whenValue":"Mixed twin outcome","required":true,"entryLabel":"Mixed twin: first newborn birth status","displayLabel":"Mixed twin: first newborn birth status"},{"id":"srhTwin2Status","label":"Mixed twin: second newborn birth status","type":"select","options":"srhTwinStatus","when":"srhBirthOutcome","whenValue":"Mixed twin outcome","required":true,"entryLabel":"Mixed twin: second newborn birth status","displayLabel":"Mixed twin: second newborn birth status"},{"id":"srhBaby1Sex","label":"Baby 1 sex","type":"select","options":"srhBabySex","entryLabel":"Baby 1 sex","displayLabel":"Baby 1 sex"},{"id":"srhBaby1Weight","label":"Baby 1 birth weight (grams)","type":"number","min":0,"max":9000,"integer":true,"entryLabel":"Baby 1 birth weight (grams)","displayLabel":"Baby 1 birth weight (grams)"},{"id":"srhBaby1Resuscitated","label":"Baby 1 resuscitated?","type":"select","options":"srhYN","entryLabel":"Baby 1 resuscitated?","displayLabel":"Baby 1 resuscitated?"},{"id":"srhBaby1Complication","label":"Baby 1 complication","type":"select","options":"srhNewbornComplication","entryLabel":"Baby 1 complication","displayLabel":"Baby 1 complication"},{"id":"srhBaby1ComplicationOther","label":"Baby 1 other complication","type":"textarea","when":"srhBaby1Complication","whenValue":"Other","required":true,"entryLabel":"Baby 1 other complication","displayLabel":"Baby 1 other complication"},{"id":"srhBaby1Outcome","label":"Baby 1 neonatal outcome","type":"select","options":"srhNewbornOutcome","entryLabel":"Baby 1 neonatal outcome","displayLabel":"Baby 1 neonatal outcome"},{"id":"srhBaby2Sex","label":"Baby 2 sex","type":"select","options":"srhBabySex","entryLabel":"Baby 2 sex","displayLabel":"Baby 2 sex"},{"id":"srhBaby2Weight","label":"Baby 2 birth weight (grams)","type":"number","min":0,"max":9000,"integer":true,"entryLabel":"Baby 2 birth weight (grams)","displayLabel":"Baby 2 birth weight (grams)"},{"id":"srhBaby2Resuscitated","label":"Baby 2 resuscitated?","type":"select","options":"srhYN","entryLabel":"Baby 2 resuscitated?","displayLabel":"Baby 2 resuscitated?"},{"id":"srhBaby2Complication","label":"Baby 2 complication","type":"select","options":"srhNewbornComplication","entryLabel":"Baby 2 complication","displayLabel":"Baby 2 complication"},{"id":"srhBaby2ComplicationOther","label":"Baby 2 other complication","type":"textarea","when":"srhBaby2Complication","whenValue":"Other","required":true,"entryLabel":"Baby 2 other complication","displayLabel":"Baby 2 other complication"},{"id":"srhBaby2Outcome","label":"Baby 2 neonatal outcome","type":"select","options":"srhNewbornOutcome","entryLabel":"Baby 2 neonatal outcome","displayLabel":"Baby 2 neonatal outcome"}],"displayTitle":"Birth outcomes and newborn care"},{"title":"Post-delivery care","fields":[{"id":"srhPostpartumFp","label":"Postpartum FP counselling","type":"select","options":"srhYN","entryLabel":"Postpartum FP counselling","displayLabel":"Postpartum FP (Family Planning) counselling"},{"id":"srhCounselIycf","label":"IYCF counselling","type":"select","options":"srhYN","entryLabel":"IYCF counselling","displayLabel":"IYCF (Infant and Young Child Feeding) counselling"},{"id":"srhNewbornKit","label":"Newborn kit distributed?","type":"select","options":"srhYN","entryLabel":"Newborn kit distributed?","displayLabel":"Newborn kit distributed?"},{"id":"srhDeliveryComments","label":"Comments / reasons for referral","type":"textarea","entryLabel":"Comments / reasons for referral","displayLabel":"Comments / reasons for referral"},{"id":"srhMinorSurgery","label":"Minor surgical procedure done?","type":"select","options":"srhYN","entryLabel":"Minor surgical procedure done?","displayLabel":"Minor surgical procedure done?"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"displayLabel":"Clinician on duty","entryLabel":"Clinician on duty"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"displayLabel":"Registrar / data entry","entryLabel":"Registrar / data entry"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"Post-delivery care"}],"displayTab":"SRH (Sexual and Reproductive Health) Normal Delivery","displayTitle":"Normal Delivery Register","displayDescription":"Delivery, maternal outcome, and separate newborn records including twin outcomes.","template":"dataverse/templates/srh-normal-delivery.xlsx","offlineTemplate":"dataverse/templates/srh-normal-delivery-offline.html","offlineZip":"dataverse/templates/srh-normal-delivery-offline-app.zip"},{"tab":"SRH Referral In","title":"SRH Referral In","description":"Incoming referral with form number, facility and follow-up.","department":"srh","srh":true,"srhKind":"referral-in","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Referral date","entryLabel":"Referral date"},{"id":["srhReferralTime","Referral time"],"label":"In / encounter time","type":"time","entryLabel":"In / encounter time","displayLabel":"In / encounter time"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"Referral linkage","fields":[{"id":"srhReferralFormAvailable","label":"Referral form number documented?","type":"select","options":"ipdBinary","required":true,"entryLabel":"Referral form number documented?","displayLabel":"Referral form number documented?"},{"id":"srhReferralNumber","label":"Referral form number","type":"text","when":"srhReferralFormAvailable","required":true,"entryLabel":"Referral form number","displayLabel":"Referral form number"},{"id":"srhReferralMissing","label":"Reason referral form number is unavailable","type":"text","when":"srhReferralFormAvailable","whenValue":"No","required":true,"entryLabel":"Reason referral form number is unavailable","displayLabel":"Reason referral form number is unavailable"},{"id":"srhAdmissionRef","label":"Linked maternity admission serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved register serial from the receipt. Patient identity and chronology are checked online.","entryLabel":"Linked maternity admission serial (if available)","displayLabel":"Linked maternity admission serial (if available)"}],"displayTitle":"Referral linkage"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Referral details","fields":[{"id":"srhAttendant","label":"Attendant name (if documented)","type":"text","entryLabel":"Attendant name (if documented)","displayLabel":"Attendant name (if documented)"},{"id":"srhAttendantPhone","label":"Attendant contact (if documented)","type":"text","inputMode":"tel","entryLabel":"Attendant contact (if documented)","displayLabel":"Attendant contact (if documented)"},{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Diagnosis","entryLabel":"Diagnosis"},{"id":"srhColour","label":"Recorded colour / triage category","type":"select","options":"srhColor","entryLabel":"Recorded colour / triage category","displayLabel":"Recorded colour / triage category"},{"id":"srhReferralReason","label":"Reason for referral","type":"textarea","required":true,"entryLabel":"Reason for referral","displayLabel":"Reason for referral"},{"id":"srhReferringFacility","label":"Referring facility","type":"text","required":true,"entryLabel":"Referring facility","displayLabel":"Referring facility"},{"id":"srhReferringOfficer","label":"Name of referring officer","type":"text","entryLabel":"Name of referring officer","displayLabel":"Name of referring officer"},{"id":"srhReferralOutcome","label":"Follow-up outcome","type":"textarea","entryLabel":"Follow-up outcome","displayLabel":"Follow-up outcome"}],"displayTitle":"Referral details"}],"displayTab":"SRH (Sexual and Reproductive Health) Referral In","displayTitle":"SRH (Sexual and Reproductive Health) Referral In","displayDescription":"Incoming referral with form number, facility and follow-up.","template":"dataverse/templates/srh-referral-in.xlsx","offlineTemplate":"dataverse/templates/srh-referral-in-offline.html","offlineZip":"dataverse/templates/srh-referral-in-offline-app.zip"},{"tab":"SRH Referral Out","title":"SRH Referral Out","description":"Outgoing referral, receiving facility and follow-up.","department":"srh","srh":true,"srhKind":"referral-out","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Referral date","entryLabel":"Referral date"},{"id":["srhReferralTime","Referral time"],"label":"In / encounter time","type":"time","entryLabel":"In / encounter time","displayLabel":"In / encounter time"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"Referral linkage","fields":[{"id":"srhReferralFormAvailable","label":"Referral form number documented?","type":"select","options":"ipdBinary","required":true,"entryLabel":"Referral form number documented?","displayLabel":"Referral form number documented?"},{"id":"srhReferralNumber","label":"Referral form number","type":"text","when":"srhReferralFormAvailable","required":true,"entryLabel":"Referral form number","displayLabel":"Referral form number"},{"id":"srhReferralMissing","label":"Reason referral form number is unavailable","type":"text","when":"srhReferralFormAvailable","whenValue":"No","required":true,"entryLabel":"Reason referral form number is unavailable","displayLabel":"Reason referral form number is unavailable"},{"id":"srhAdmissionRef","label":"Linked maternity admission serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved register serial from the receipt. Patient identity and chronology are checked online.","entryLabel":"Linked maternity admission serial (if available)","displayLabel":"Linked maternity admission serial (if available)"}],"displayTitle":"Referral linkage"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Referral details","fields":[{"id":"srhAttendant","label":"Attendant name (if documented)","type":"text","entryLabel":"Attendant name (if documented)","displayLabel":"Attendant name (if documented)"},{"id":"srhAttendantPhone","label":"Attendant contact (if documented)","type":"text","inputMode":"tel","entryLabel":"Attendant contact (if documented)","displayLabel":"Attendant contact (if documented)"},{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Diagnosis","entryLabel":"Diagnosis"},{"id":"srhReferralReason","label":"Reason for referral","type":"textarea","required":true,"entryLabel":"Reason for referral","displayLabel":"Reason for referral"},{"id":"srhReferralDestination","label":"Receiving facility / hospital","type":"text","required":true,"entryLabel":"Receiving facility / hospital","displayLabel":"Receiving facility / hospital"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"displayLabel":"Duty doctor","entryLabel":"Duty doctor"},{"id":"srhReferralOutcome","label":"Follow-up outcome","type":"textarea","entryLabel":"Follow-up outcome","displayLabel":"Follow-up outcome"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"Referral details"}],"displayTab":"SRH (Sexual and Reproductive Health) Referral Out","displayTitle":"SRH (Sexual and Reproductive Health) Referral Out","displayDescription":"Outgoing referral, receiving facility and follow-up.","template":"dataverse/templates/srh-referral-out.xlsx","offlineTemplate":"dataverse/templates/srh-referral-out-offline.html","offlineZip":"dataverse/templates/srh-referral-out-offline-app.zip"},{"tab":"SRH Ultrasound","title":"Ultrasound Register","description":"Ultrasound indication, type and report.","department":"srh","srh":true,"srhKind":"ultrasound","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Ultrasound date","entryLabel":"Ultrasound date"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Investigation","fields":[{"id":"c13","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","when":"c13","whenValue":"Yes","entryLabel":"Type of Disability","displayLabel":"Type of Disability"},{"id":"srhIndication","label":"Indication","type":"textarea","required":true,"entryLabel":"Indication","displayLabel":"Indication"},{"id":"srhUsgName","label":"Name / type of USG","type":"text","required":true,"entryLabel":"Name / type of USG","displayLabel":"Name / type of USG (Ultrasonography)"},{"id":"srhUsgReport","label":"Recorded ultrasound report","type":"textarea","entryLabel":"Recorded ultrasound report","displayLabel":"Recorded ultrasound report"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"Investigation"}],"displayTab":"SRH (Sexual and Reproductive Health) Ultrasound","displayTitle":"Ultrasound Register","displayDescription":"Ultrasound indication, type and report.","template":"dataverse/templates/srh-ultrasound.xlsx","offlineTemplate":"dataverse/templates/srh-ultrasound-offline.html","offlineZip":"dataverse/templates/srh-ultrasound-offline-app.zip"},{"tab":"SRH PAC","title":"PAC Register","description":"Recorded post-abortion care assessment, procedure, complications and contraception.","department":"srh","srh":true,"srhKind":"pac","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Visit date","entryLabel":"Visit date"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Assessment and management","fields":[{"id":"srhParity","label":"Parity (pregnancies beyond 20 weeks)","type":"number","min":0,"max":99,"integer":true,"entryLabel":"Parity (pregnancies beyond 20 weeks)","displayLabel":"Parity (pregnancies beyond 20 weeks)"},{"id":"srhPacWeeks","label":"Gestational weeks as recorded","type":"number","min":0,"max":42,"integer":true,"entryLabel":"Gestational weeks as recorded","displayLabel":"Gestational weeks as recorded"},{"id":"srhPacMode","label":"Primary uterine evacuation mode","type":"select","options":"srhPacMode","entryLabel":"Primary uterine evacuation mode","displayLabel":"Primary uterine evacuation mode"},{"id":"srhPacModeOther","label":"Other documented mode","type":"textarea","when":"srhPacMode","whenValue":"Other","required":true,"entryLabel":"Other documented mode","displayLabel":"Other documented mode"},{"id":"srhPacComp1","label":"Complication 1","type":"select","options":"srhPacComplication","entryLabel":"Complication 1","displayLabel":"Complication 1"},{"id":"srhPacComp2","label":"Complication 2","type":"select","options":"srhPacComplication","entryLabel":"Complication 2","displayLabel":"Complication 2"},{"id":"srhPacComp3","label":"Complication 3","type":"select","options":"srhPacComplication","entryLabel":"Complication 3","displayLabel":"Complication 3"},{"id":"srhPacCompOther","label":"Other complications (if applicable)","type":"textarea","entryLabel":"Other complications (if applicable)","displayLabel":"Other complications (if applicable)"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"displayLabel":"Provided treatment / medication","entryLabel":"Provided treatment / medication"}],"displayTitle":"Assessment and management"},{"title":"Counselling and referral","fields":[{"id":"srhFpCounselled","label":"FP counselling done?","type":"select","options":"srhYN","entryLabel":"FP counselling done?","displayLabel":"FP (Family Planning) counselling done?"},{"id":"srhContraception1","label":"Contraception before discharge (method 1)","type":"select","options":"srhContraception","entryLabel":"Contraception before discharge (method 1)","displayLabel":"Contraception before discharge (method 1)"},{"id":"srhContraception2","label":"Contraception before discharge (method 2)","type":"select","options":"srhContraception","entryLabel":"Contraception before discharge (method 2)","displayLabel":"Contraception before discharge (method 2)"},{"id":"srhReferred","label":"Referred to another facility?","type":"select","options":"srhYN","entryLabel":"Referred to another facility?","displayLabel":"Referred to another facility?"},{"id":"srhReferralDestination","label":"Receiving facility / destination","type":"text","when":"srhReferred","required":true,"entryLabel":"Receiving facility / destination","displayLabel":"Receiving facility / destination"},{"id":"srhReferralReason","label":"Reason for referral","type":"textarea","when":"srhReferred","required":true,"entryLabel":"Reason for referral","displayLabel":"Reason for referral"},{"id":"srhProviderInitials","label":"Health-care provider initials","type":"text","entryLabel":"Health-care provider initials","displayLabel":"Health-care provider initials"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"displayLabel":"Clinician on site","entryLabel":"Clinician on site"},{"id":"srhDutyClinician","label":"Clinician on duty","type":"text","entryLabel":"Clinician on duty","displayLabel":"Clinician on duty"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"Counselling and referral"}],"displayTab":"SRH (Sexual and Reproductive Health) PAC (Post-abortion Care)","displayTitle":"PAC (Post-abortion Care) Register","displayDescription":"Recorded post-abortion care assessment, procedure, complications and contraception.","template":"dataverse/templates/srh-pac.xlsx","offlineTemplate":"dataverse/templates/srh-pac-offline.html","offlineZip":"dataverse/templates/srh-pac-offline-app.zip"},{"tab":"SRH ASRH Session","title":"ASRH Session Register","description":"Adolescent session attendance, topics and kit distribution.","department":"srh","srh":true,"srhKind":"asrh","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Session date","entryLabel":"Session date"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Session attendance and support","fields":[{"id":"srhSession","label":"Session / session ID","type":"text","required":true,"entryLabel":"Session / session ID","displayLabel":"Session / session ID (Identification)"},{"id":"srhMotherName","label":"Mother’s name (only if documented)","type":"text","entryLabel":"Mother’s name (only if documented)","displayLabel":"Mother’s name (only if documented)"},{"id":"srhSessionTopic","label":"Session topic","type":"textarea","required":true,"entryLabel":"Session topic","displayLabel":"Session topic"},{"id":"srhConductedBy","label":"Conducted by","type":"text","required":true,"entryLabel":"Conducted by","displayLabel":"Conducted by"},{"id":"srhKitIssued","label":"Kit distributed?","type":"select","options":"srhYN","entryLabel":"Kit distributed?","displayLabel":"Kit distributed?"},{"id":"srhKitName","label":"Name of kit","type":"text","when":"srhKitIssued","required":true,"entryLabel":"Name of kit","displayLabel":"Name of kit"},{"id":"srhKitSignature","label":"Source distribution signature documented?","type":"select","options":"srhYN","when":"srhKitIssued","entryLabel":"Source distribution signature documented?","displayLabel":"Source distribution signature documented?"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","when":"c13","whenValue":"Yes","entryLabel":"Type of Disability","displayLabel":"Type of Disability"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"displayLabel":"Clinician on site","entryLabel":"Clinician on site"},{"id":"srhDutyClinician","label":"Clinician on duty","type":"text","entryLabel":"Clinician on duty","displayLabel":"Clinician on duty"}],"displayTitle":"Session attendance and support"}],"displayTab":"SRH (Sexual and Reproductive Health) ASRH (Adolescent Sexual and Reproductive Health) Session","displayTitle":"ASRH (Adolescent Sexual and Reproductive Health) Session Register","displayDescription":"Adolescent session attendance, topics and kit distribution.","template":"dataverse/templates/srh-asrh-session.xlsx","offlineTemplate":"dataverse/templates/srh-asrh-session-offline.html","offlineZip":"dataverse/templates/srh-asrh-session-offline-app.zip"},{"tab":"SRH High Risk","title":"High Risk ANC Register","description":"High-risk ANC case, recorded diagnosis, risk colour and follow-up.","department":"maternity","srh":true,"srhKind":"high-risk","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Visit date","entryLabel":"Visit date"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"ANC linkage","fields":[{"id":"srhAncNumber","label":"ANC number from source register (if available)","type":"text","entryLabel":"ANC number from source register (if available)","displayLabel":"ANC (Antenatal Care) number from source register (if available)"},{"id":"srhAncRef","label":"Linked ANC register serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved ANC (Antenatal Care) register serial, not the paper ANC (Antenatal Care) number. The server verifies the patient and chronology.","entryLabel":"Linked ANC register serial (if available)","displayLabel":"Linked ANC (Antenatal Care) register serial (if available)"}],"displayTitle":"ANC (Antenatal Care) linkage"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"High-risk clinical assessment","fields":[{"id":"srhCase","label":"Case / recorded category","type":"text","entryLabel":"Case / recorded category","displayLabel":"Case / recorded category"},{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Diagnosis","entryLabel":"Diagnosis"},{"id":"srhColour","label":"Recorded risk colour","type":"select","options":"srhColor","entryLabel":"Recorded risk colour","displayLabel":"Recorded risk colour"},{"id":"srhTreatment","label":"Treatment as recorded","type":"textarea","entryLabel":"Treatment as recorded","displayLabel":"Treatment as recorded"},{"id":"srhFollowup","label":"Follow-up plan / outcome","type":"textarea","entryLabel":"Follow-up plan / outcome","displayLabel":"Follow-up plan / outcome"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"High-risk clinical assessment"}],"displayTab":"SRH (Sexual and Reproductive Health) High Risk","displayTitle":"High Risk ANC (Antenatal Care) Register","displayDescription":"High-risk ANC (Antenatal Care) case, recorded diagnosis, risk colour and follow-up.","template":"dataverse/templates/srh-high-risk.xlsx","offlineTemplate":"dataverse/templates/srh-high-risk-offline.html","offlineZip":"dataverse/templates/srh-high-risk-offline-app.zip"},{"tab":"SRH Maternity Observation","title":"Maternity Observation Register","description":"Maternity observation, clinical findings, treatment and referral.","department":"maternity","srh":true,"srhKind":"observation","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of visit","entryLabel":"Date of visit"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"Encounter linkage","fields":[{"id":"c8","label":"Consultation","type":"select","options":"consultation","required":true,"entryLabel":"Consultation","displayLabel":"Consultation"},{"id":"srhAdmissionRef","label":"Linked maternity admission serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved register serial from the receipt. Patient identity and chronology are checked online.","entryLabel":"Linked maternity admission serial (if available)","displayLabel":"Linked maternity admission serial (if available)"}],"displayTitle":"Encounter linkage"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Examination","fields":[{"id":"c13","label":"Person with Disability","type":"select","options":"yesno","entryLabel":"Person with Disability","displayLabel":"Person with Disability"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","when":"c13","whenValue":"Yes","entryLabel":"Type of Disability","displayLabel":"Type of Disability"},{"id":"c15","label":"BP / MUAC (mm)","type":"text","displayLabel":"Blood pressure systolic/diastolic, mmHg (millimetres of mercury)","sheetLabel":"BP","entryLabel":"Blood pressure (systolic/diastolic, mmHg)"},{"id":"c16","label":"Respiratory Rate","type":"number","min":0,"displayLabel":"Respiratory rate (breaths/min)","entryLabel":"Respiratory rate (breaths/min)"},{"id":"c17","label":"Pulse Rate","type":"number","min":0,"displayLabel":"Pulse rate (beats/min)","entryLabel":"Pulse rate (beats/min)"},{"id":"c18","label":"Temp","type":"number","min":0,"displayLabel":"Temperature (°C)","entryLabel":"Temperature (°C)"},{"id":"srhMuac","label":"MUAC measured value","type":"number","min":0,"max":1000,"entryLabel":"MUAC measured value","displayLabel":"MUAC (Mid-Upper Arm Circumference) measured value"},{"id":"srhMuacUnit","label":"MUAC measurement unit","type":"select","options":"srhMuacUnit","entryLabel":"MUAC measurement unit","displayLabel":"MUAC (Mid-Upper Arm Circumference) measurement unit"},{"id":"srhMuacMm","label":"MUAC (mm)","type":"calculated","calculation":"srhMuacMm","derivedFrom":["srhMuac","srhMuacUnit"],"entryLabel":"MUAC (mm)","displayLabel":"MUAC (Mid-Upper Arm Circumference) (mm)"},{"id":"srhWeight","label":"Weight (kg)","type":"number","min":0,"max":350,"entryLabel":"Weight (kg)","displayLabel":"Weight (kg)"},{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","entryLabel":"Patient Complaint"},{"id":"srhHistory","label":"Past / family history","type":"textarea","entryLabel":"Past / family history","displayLabel":"Past / family history"},{"id":"srhPhysicalExam","label":"Physical examination","type":"textarea","entryLabel":"Physical examination","displayLabel":"Physical examination"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea","entryLabel":"Lab Investigation/ Examination findings","displayLabel":"Lab (Laboratory) Investigation/ Examination findings"},{"id":"srhRecordedCvd","label":"Recorded CVD risk (%)","type":"number","min":0,"max":100,"hint":"Calculated using WHO (World Health Organization) South Asia 2019 when selected below. Enter a clinician-recorded result only for a recorded clinical assessment.","cvdOutput":true,"entryLabel":"Recorded CVD risk (%)","displayLabel":"Recorded CVD (Cardiovascular Disease) risk (%)"},{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Provisional diagnosis","entryLabel":"Provisional diagnosis"},{"id":"srhDifferential","label":"Differential diagnosis","type":"textarea","entryLabel":"Differential diagnosis","displayLabel":"Differential diagnosis"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"displayLabel":"Provided treatment / medication","entryLabel":"Provided treatment / medication"}],"displayTitle":"Examination"},{"title":"Referral and follow-up","fields":[{"id":"srhReferralReason","label":"Referral reason","type":"textarea","entryLabel":"Referral reason","displayLabel":"Referral reason"},{"id":"srhRefHealth","label":"Received from health facility","type":"text","entryLabel":"Received from health facility","displayLabel":"Received from health facility"},{"id":"srhRefChw","label":"Received from CHW / other services","type":"text","entryLabel":"Received from CHW / other services","displayLabel":"Received from CHW (Community Health Worker) / other services"},{"id":"srhReferralDestination","label":"Referred to (facility name)","type":"text","entryLabel":"Referred to (facility name)","displayLabel":"Referred to (facility name)"},{"id":"srhFollowupPlan","label":"Follow-up plan date","type":"date","entryLabel":"Follow-up plan date","displayLabel":"Follow-up plan date"},{"id":"srhFollowupOutcome","label":"Follow-up outcome","type":"textarea","entryLabel":"Follow-up outcome","displayLabel":"Follow-up outcome"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"displayLabel":"Clinician on duty","entryLabel":"Clinician on duty"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"Referral and follow-up"},{"title":"WHO South Asia 2019 CVD assessment","fields":[{"id":"cvdMethod","label":"CVD assessment method","type":"select","options":"cvdSingleMethod","hint":"WHO (World Health Organization) 2019 South Asia, 10-year first-event risk; age 40–74. Enter verified measurements, not guesses.","cvdExtension":true,"entryLabel":"CVD assessment method","displayLabel":"CVD (Cardiovascular Disease) assessment method"},{"id":"srhCvdEligible","label":"Clinician confirms adult WHO chart appropriate (not pregnant)","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Clinician confirms adult WHO chart appropriate (not pregnant)","displayLabel":"Clinician confirms adult WHO (World Health Organization) chart appropriate (not pregnant)"},{"id":"cvdEstablished","label":"Established cardiovascular disease","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Established cardiovascular disease","displayLabel":"Established cardiovascular disease"},{"id":"cvdSmoking","label":"Current smoking (WHO chart)","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Current smoking (WHO chart)","displayLabel":"Current smoking — WHO (World Health Organization) chart"},{"id":"cvdWeightKg","label":"Measured adult weight for CVD (kg)","type":"number","min":0,"max":350,"cvdExtension":true,"entryLabel":"Measured adult weight for CVD (kg)","displayLabel":"Measured adult weight for CVD (Cardiovascular Disease) (kg)"},{"id":"cvdHeightCm","label":"Measured adult height for CVD (cm)","type":"number","min":0,"max":300,"cvdExtension":true,"entryLabel":"Measured adult height for CVD (cm)","displayLabel":"Measured adult height for CVD (Cardiovascular Disease) (cm)"},{"id":"cvdDiabetes","label":"Diagnosed diabetes (WHO chart)","type":"select","options":"yesno","cvdExtension":true,"entryLabel":"Diagnosed diabetes (WHO chart)","displayLabel":"Diagnosed diabetes — WHO (World Health Organization) chart"},{"id":"cvdCholesterol","label":"Measured total cholesterol (mmol/L)","type":"number","min":0,"max":30,"cvdExtension":true,"entryLabel":"Measured total cholesterol (mmol/L)","displayLabel":"Measured total cholesterol mmol/L (millimoles per litre)"}],"displayTitle":"WHO (World Health Organization) South Asia 2019 CVD (Cardiovascular Disease) assessment"}],"displayTab":"SRH (Sexual and Reproductive Health) Maternity Observation","displayTitle":"Maternity Observation Register","displayDescription":"Maternity observation, clinical findings, treatment and referral.","template":"dataverse/templates/srh-maternity-observation.xlsx","offlineTemplate":"dataverse/templates/srh-maternity-observation-offline.html","offlineZip":"dataverse/templates/srh-maternity-observation-offline-app.zip"},{"tab":"SRH OT","title":"OT Register","description":"Operation theatre register, documented operation, investigations and provider details.","department":"ot","srh":true,"srhKind":"ot","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"OT (Operation Theatre) date","entryLabel":"OT date"},{"id":["srhOtInTime","In time"],"label":"In / encounter time","type":"time","entryLabel":"In / encounter time","displayLabel":"In / encounter time"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"OT linkage","fields":[{"id":"srhPaperReg","label":"Paper OT registration number","type":"text","entryLabel":"Paper OT registration number","displayLabel":"Paper OT (Operation Theatre) registration number"},{"id":"srhAdmissionRef","label":"Linked maternity admission serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved register serial from the receipt. Patient identity and chronology are checked online.","entryLabel":"Linked maternity admission serial (if available)","displayLabel":"Linked maternity admission serial (if available)"},{"id":"srhPreOpRef","label":"Linked pre-operative register serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved register serial from the receipt. Patient identity and chronology are checked online.","entryLabel":"Linked pre-operative register serial (if available)","displayLabel":"Linked pre-operative register serial (if available)"}],"displayTitle":"OT (Operation Theatre) linkage"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Procedure and investigations","fields":[{"id":"srhIndication","label":"Indication","type":"textarea","required":true,"entryLabel":"Indication","displayLabel":"Indication"},{"id":"srhOperation","label":"Name of operation","type":"text","required":true,"entryLabel":"Name of operation","displayLabel":"Name of operation"},{"id":"srhFhr","label":"Fetal heart rate (beats/min, if documented)","type":"number","min":0,"max":300,"entryLabel":"Fetal heart rate (beats/min, if documented)","displayLabel":"Fetal heart rate (beats/min, if documented)"},{"id":"srhBabyNote","label":"Baby note (if applicable)","type":"textarea","entryLabel":"Baby note (if applicable)","displayLabel":"Baby note (if applicable)"},{"id":"srhHiv","label":"HIV test","type":"select","options":"srhReactive","entryLabel":"HIV test","displayLabel":"HIV (Human Immunodeficiency Virus) test"},{"id":"srhHbv","label":"HBsAg status","type":"select","options":"srhReactive","entryLabel":"HBsAg status","displayLabel":"HBsAg (Hepatitis B Surface Antigen) status"},{"id":"srhHcv","label":"HCV status","type":"select","options":"srhReactive","entryLabel":"HCV status","displayLabel":"HCV (Hepatitis C Virus) status"},{"id":"srhBloodGroup","label":"Blood group","type":"select","options":"srhBlood","entryLabel":"Blood group","displayLabel":"Blood group"},{"id":"srhSurgeon","label":"Name of surgeon","type":"text","entryLabel":"Name of surgeon","displayLabel":"Name of surgeon"},{"id":"srhAnaesthesiologist","label":"Name of anaesthesiologist","type":"text","entryLabel":"Name of anaesthesiologist","displayLabel":"Name of anaesthesiologist"},{"id":"srhAssistant","label":"Name of assistant","type":"text","entryLabel":"Name of assistant","displayLabel":"Name of assistant"},{"id":"srhAnesthesia","label":"Nature of anaesthesia","type":"text","entryLabel":"Nature of anaesthesia","displayLabel":"Nature of anaesthesia"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"Procedure and investigations"}],"displayTab":"SRH (Sexual and Reproductive Health) OT (Operation Theatre)","displayTitle":"OT (Operation Theatre) Register","displayDescription":"Operation theatre register, documented operation, investigations and provider details.","template":"dataverse/templates/srh-ot.xlsx","offlineTemplate":"dataverse/templates/srh-ot-offline.html","offlineZip":"dataverse/templates/srh-ot-offline-app.zip"},{"tab":"SRH Pre-Operative","title":"Pre-Operative Register","description":"Pre-operative clinical and transfer records.","department":"ot","srh":true,"srhKind":"pre-op","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Pre-operative date","entryLabel":"Pre-operative date"},{"id":["srhPreInTime","In time"],"label":"In / encounter time","type":"time","entryLabel":"In / encounter time","displayLabel":"In / encounter time"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"Encounter linkage","fields":[{"id":"srhAdmissionRef","label":"Linked maternity admission serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved register serial from the receipt. Patient identity and chronology are checked online.","entryLabel":"Linked maternity admission serial (if available)","displayLabel":"Linked maternity admission serial (if available)"}],"displayTitle":"Encounter linkage"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Pre-operative assessment","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","entryLabel":"Patient Complaint"},{"id":"srhPregnancyTest","label":"Pregnancy test","type":"select","options":"srhTest","entryLabel":"Pregnancy test","displayLabel":"Pregnancy test"},{"id":"srhSyphilis","label":"Syphilis test","type":"select","options":"srhReactive","entryLabel":"Syphilis test","displayLabel":"Syphilis test"},{"id":"srhHiv","label":"HIV test","type":"select","options":"srhReactive","entryLabel":"HIV test","displayLabel":"HIV (Human Immunodeficiency Virus) test"},{"id":"srhMalaria","label":"Malaria test","type":"select","options":"srhTest","entryLabel":"Malaria test","displayLabel":"Malaria test"},{"id":"srhHbv","label":"HBsAg status","type":"select","options":"srhReactive","entryLabel":"HBsAg status","displayLabel":"HBsAg (Hepatitis B Surface Antigen) status"},{"id":"srhHcv","label":"HCV status","type":"select","options":"srhReactive","entryLabel":"HCV status","displayLabel":"HCV (Hepatitis C Virus) status"},{"id":"srhBloodGroup","label":"Blood group","type":"select","options":"srhBlood","entryLabel":"Blood group","displayLabel":"Blood group"},{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Diagnosis at initiating facility","entryLabel":"Diagnosis at initiating facility"},{"id":"srhOtReason","label":"Reason for OT","type":"textarea","entryLabel":"Reason for OT","displayLabel":"Reason for OT (Operation Theatre)"},{"id":"srhAnaestheticCheck","label":"Pre-anaesthetic check-up (recorded)","type":"textarea","entryLabel":"Pre-anaesthetic check-up (recorded)","displayLabel":"Pre-anaesthetic check-up (recorded)"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true,"displayLabel":"Clinician on duty","entryLabel":"Clinician on duty"},{"id":"srhHighRisk","label":"High risk documented?","type":"select","options":"srhYN","entryLabel":"High risk documented?","displayLabel":"High risk documented?"},{"id":"srhAdvice","label":"Recorded advice","type":"textarea","entryLabel":"Recorded advice","displayLabel":"Recorded advice"},{"id":"srhOtPlan","label":"Plan of OT","type":"textarea","entryLabel":"Plan of OT","displayLabel":"Plan of OT (Operation Theatre)"},{"id":"srhPreManagement","label":"Pre-operative management","type":"textarea","entryLabel":"Pre-operative management","displayLabel":"Pre-operative management"},{"id":"srhTransferPerson","label":"Transferring responsible person","type":"text","entryLabel":"Transferring responsible person","displayLabel":"Transferring responsible person"},{"id":"srhReceivingPerson","label":"Receiving responsible person for OT","type":"text","entryLabel":"Receiving responsible person for OT","displayLabel":"Receiving responsible person for OT (Operation Theatre)"},{"id":"srhReceivingDoctor","label":"Patient receiving doctor","type":"text","entryLabel":"Patient receiving doctor","displayLabel":"Patient receiving doctor"},{"id":"srhOutDoctor","label":"Patient out doctor","type":"text","entryLabel":"Patient out doctor","displayLabel":"Patient out doctor"},{"id":"srhReferred","label":"Referred to another facility?","type":"select","options":"srhYN","entryLabel":"Referred to another facility?","displayLabel":"Referred to another facility?"},{"id":"srhReferralDestination","label":"Receiving facility / destination","type":"text","when":"srhReferred","required":true,"entryLabel":"Receiving facility / destination","displayLabel":"Receiving facility / destination"},{"id":"srhReferralReason","label":"Reason for referral","type":"textarea","when":"srhReferred","required":true,"entryLabel":"Reason for referral","displayLabel":"Reason for referral"},{"id":"srhExitDate","label":"Exit date (if known)","type":"date","past":true,"entryLabel":"Exit date (if known)","displayLabel":"Exit date (if known)"},{"id":"srhExitTime","label":"Patient exit time","type":"time","entryLabel":"Patient exit time","displayLabel":"Patient exit time"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"Pre-operative assessment"}],"displayTab":"SRH (Sexual and Reproductive Health) Pre-Operative","displayTitle":"Pre-Operative Register","displayDescription":"Pre-operative clinical and transfer records.","template":"dataverse/templates/srh-pre-operative.xlsx","offlineTemplate":"dataverse/templates/srh-pre-operative-offline.html","offlineZip":"dataverse/templates/srh-pre-operative-offline-app.zip"},{"tab":"SRH Post-Operative","title":"Post-Operative Register","description":"Post-operative care, procedure timing, transfer and exit.","department":"ot","srh":true,"srhKind":"post-op","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Post-operative record date","entryLabel":"Post-operative record date"},{"id":["srhPostInTime","In time"],"label":"In / encounter time","type":"time","entryLabel":"In / encounter time","displayLabel":"In / encounter time"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"}],"displayTitle":"Visit and patient identification"},{"title":"Encounter linkage","fields":[{"id":"srhOtRef","label":"Linked OT register serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved register serial from the receipt. Patient identity and chronology are checked online.","entryLabel":"Linked OT register serial (if available)","displayLabel":"Linked OT (Operation Theatre) register serial (if available)"},{"id":"srhPreOpRef","label":"Linked pre-operative register serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved register serial from the receipt. Patient identity and chronology are checked online.","entryLabel":"Linked pre-operative register serial (if available)","displayLabel":"Linked pre-operative register serial (if available)"},{"id":"srhAdmissionRef","label":"Linked maternity admission serial (if available)","type":"text","inputMode":"numeric","hint":"Use the saved register serial from the receipt. Patient identity and chronology are checked online.","entryLabel":"Linked maternity admission serial (if available)","displayLabel":"Linked maternity admission serial (if available)"}],"displayTitle":"Encounter linkage"},{"title":"Community, individual identification and address","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community, individual identification and address"},{"title":"Procedure and investigations","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","entryLabel":"Patient Complaint"},{"id":"srhPregnancyTest","label":"Pregnancy test","type":"select","options":"srhTest","entryLabel":"Pregnancy test","displayLabel":"Pregnancy test"},{"id":"srhSyphilis","label":"Syphilis test","type":"select","options":"srhReactive","entryLabel":"Syphilis test","displayLabel":"Syphilis test"},{"id":"srhHiv","label":"HIV test","type":"select","options":"srhReactive","entryLabel":"HIV test","displayLabel":"HIV (Human Immunodeficiency Virus) test"},{"id":"srhMalaria","label":"Malaria test","type":"select","options":"srhTest","entryLabel":"Malaria test","displayLabel":"Malaria test"},{"id":"srhHbv","label":"HBsAg status","type":"select","options":"srhReactive","entryLabel":"HBsAg status","displayLabel":"HBsAg (Hepatitis B Surface Antigen) status"},{"id":"srhHcv","label":"HCV status","type":"select","options":"srhReactive","entryLabel":"HCV status","displayLabel":"HCV (Hepatitis C Virus) status"},{"id":"srhBloodGroup","label":"Blood group","type":"select","options":"srhBlood","entryLabel":"Blood group","displayLabel":"Blood group"},{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Diagnosis at initiating facility","entryLabel":"Diagnosis at initiating facility"},{"id":"srhOperation","label":"Name of OT / operation","type":"text","entryLabel":"Name of OT / operation","displayLabel":"Name of OT (Operation Theatre) / operation"},{"id":"srhOtStartDate","label":"OT starting date","type":"date","past":true,"entryLabel":"OT starting date","displayLabel":"OT (Operation Theatre) starting date"},{"id":"srhOtStartTime","label":"OT starting time","type":"time","entryLabel":"OT starting time","displayLabel":"OT (Operation Theatre) starting time"},{"id":"srhOtEndDate","label":"OT ending date","type":"date","past":true,"entryLabel":"OT ending date","displayLabel":"OT (Operation Theatre) ending date"},{"id":"srhOtEndTime","label":"OT ending time","type":"time","entryLabel":"OT ending time","displayLabel":"OT (Operation Theatre) ending time"},{"id":"srhOtMinutes","label":"OT duration (minutes)","type":"calculated","calculation":"srhDuration","derivedFrom":["srhOtStartDate","srhOtStartTime","srhOtEndDate","srhOtEndTime"],"entryLabel":"OT duration (minutes)","displayLabel":"OT (Operation Theatre) duration (minutes)"},{"id":"srhSurgeon","label":"Surgeon","type":"text","entryLabel":"Surgeon","displayLabel":"Surgeon"},{"id":"srhAssistantSurgeon","label":"Assistant surgeon","type":"text","entryLabel":"Assistant surgeon","displayLabel":"Assistant surgeon"},{"id":"srhAnaesthesiologist","label":"Anaesthesiologist","type":"text","entryLabel":"Anaesthesiologist","displayLabel":"Anaesthesiologist"},{"id":"srhAssistantAnaesthesiologist","label":"Assistant anaesthesiologist","type":"text","entryLabel":"Assistant anaesthesiologist","displayLabel":"Assistant anaesthesiologist"},{"id":"srhTransfusion","label":"Blood transfusion recorded?","type":"select","options":"srhYN","entryLabel":"Blood transfusion recorded?","displayLabel":"Blood transfusion recorded?"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true,"displayLabel":"Provided treatment / medication","entryLabel":"Provided treatment / medication"},{"id":"srhBabyNote","label":"Baby note (if applicable)","type":"textarea","entryLabel":"Baby note (if applicable)","displayLabel":"Baby note (if applicable)"}],"displayTitle":"Procedure and investigations"},{"title":"Transfer and exit","fields":[{"id":"srhReceivingDoctor","label":"Receiving doctor","type":"text","entryLabel":"Receiving doctor","displayLabel":"Receiving doctor"},{"id":"srhReceivingNurse","label":"Receiving nurse","type":"text","entryLabel":"Receiving nurse","displayLabel":"Receiving nurse"},{"id":"srhOutDoctor","label":"Out doctor","type":"text","entryLabel":"Out doctor","displayLabel":"Out doctor"},{"id":"srhOutNurse","label":"Out nurse","type":"text","entryLabel":"Out nurse","displayLabel":"Out nurse"},{"id":"srhReferred","label":"Referred to another facility?","type":"select","options":"srhYN","entryLabel":"Referred to another facility?","displayLabel":"Referred to another facility?"},{"id":"srhReferralDestination","label":"Receiving facility / destination","type":"text","when":"srhReferred","required":true,"entryLabel":"Receiving facility / destination","displayLabel":"Receiving facility / destination"},{"id":"srhReferralReason","label":"Reason for referral","type":"textarea","when":"srhReferred","required":true,"entryLabel":"Reason for referral","displayLabel":"Reason for referral"},{"id":"srhExitDate","label":"Exit / discharge date (if known)","type":"date","past":true,"entryLabel":"Exit / discharge date (if known)","displayLabel":"Exit / discharge date (if known)"},{"id":"srhExitTime","label":"Exit / discharge time","type":"time","entryLabel":"Exit / discharge time","displayLabel":"Exit / discharge time"},{"id":"srhComments","label":"Comments","type":"textarea","entryLabel":"Comments","displayLabel":"Comments"},{"id":"srhRemarks","label":"Remarks / comments","type":"textarea","entryLabel":"Remarks / comments","displayLabel":"Remarks / comments"}],"displayTitle":"Transfer and exit"}],"displayTab":"SRH (Sexual and Reproductive Health) Post-Operative","displayTitle":"Post-Operative Register","displayDescription":"Post-operative care, procedure timing, transfer and exit.","template":"dataverse/templates/srh-post-operative.xlsx","offlineTemplate":"dataverse/templates/srh-post-operative-offline.html","offlineZip":"dataverse/templates/srh-post-operative-offline-app.zip"},{"tab":"SRH GBV Confidential","title":"GBV Confidential Register","description":"Coded survivor service records only. No names, addresses, DOB, phone or national ID. Clinical care is recorded, never inferred. Restricted access.","department":"srh","srh":true,"srhKind":"gbv","sensitive":true,"ageField":"c4","serviceDateField":"c2","clinicalLocation":null,"clinicalIdentity":{},"groups":[{"title":"Confidential coded consultation","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","displayLabel":"GBV (Gender-Based Violence) record reference (optional)","entryLabel":"GBV record reference (optional)"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of consultation","entryLabel":"Date of consultation"},{"id":"srhGConsultTime","label":"Consultation time (if documented)","type":"time","entryLabel":"Consultation time (if documented)","displayLabel":"Consultation time (if documented)"},{"id":"c3","label":"Non-identifying client code","type":"text","required":true,"hint":"Use the assigned survivor code, never a name, telephone, NID (National Identity), FCN (Family Count Number) or ordinary PHD (Partners in Health and Development) patient ID (Identification).","entryLabel":"Non-identifying client code","displayLabel":"Non-identifying client code"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"srhGIncidentDate","label":"Recorded incident date (if known)","type":"date","past":true,"entryLabel":"Recorded incident date (if known)","displayLabel":"Recorded incident date (if known)"},{"id":"srhGIncidentTime","label":"Recorded incident time (if known)","type":"time","entryLabel":"Recorded incident time (if known)","displayLabel":"Recorded incident time (if known)"},{"id":"srhGHours","label":"Hours from recorded incident to consultation","type":"calculated","calculation":"srhGHours","derivedFrom":["srhGIncidentDate","srhGIncidentTime","c2","srhGConsultTime"],"entryLabel":"Hours from recorded incident to consultation","displayLabel":"Hours from recorded incident to consultation"},{"id":"srhGTimeBand","label":"Elapsed time category (source reporting)","type":"calculated","calculation":"srhGTimeBand","derivedFrom":["srhGIncidentDate","srhGIncidentTime","c2","srhGConsultTime"],"entryLabel":"Elapsed time category (source reporting)","displayLabel":"Elapsed time category (source reporting)"},{"id":"srhGVisit","label":"Visit type","type":"select","options":"srhGVisit","required":true,"entryLabel":"Visit type","displayLabel":"Visit type"},{"id":"srhGReporting","label":"Reporting code (code 1 as documented)","type":"text","entryLabel":"Reporting code (code 1 as documented)","displayLabel":"Reporting code (code 1 as documented)"},{"id":"srhGReferredBy","label":"Referral source code (code 2; first visit)","type":"text","when":"srhGVisit","whenValue":"First visit","entryLabel":"Referral source code (code 2; first visit)","displayLabel":"Referral source code (code 2; first visit)"}],"displayTitle":"Confidential coded consultation"},{"title":"Recorded symptoms and violence categories","fields":[{"id":"srhGInjury","label":"Presenting symptom category: injuries (coded, no identifying detail)","type":"textarea","entryLabel":"Presenting symptom category: injuries (coded, no identifying detail)","displayLabel":"Presenting symptom category: injuries (coded, no identifying detail)"},{"id":"srhGSrh","label":"Sexual / reproductive health condition code (3)","type":"textarea","entryLabel":"Sexual / reproductive health condition code (3)","displayLabel":"Sexual / reproductive health condition code (3)"},{"id":"srhGMental","label":"Mental / emotional problem code (4)","type":"textarea","entryLabel":"Mental / emotional problem code (4)","displayLabel":"Mental / emotional problem code (4)"},{"id":"srhGSymOther","label":"Other coded symptom","type":"textarea","entryLabel":"Other coded symptom","displayLabel":"Other coded symptom"},{"id":"srhGPhysical","label":"Physical violence recorded?","type":"select","options":"srhYN","entryLabel":"Physical violence recorded?","displayLabel":"Physical violence recorded?"},{"id":"srhGSexual","label":"Sexual violence recorded?","type":"select","options":"srhYN","entryLabel":"Sexual violence recorded?","displayLabel":"Sexual violence recorded?"},{"id":"srhGRape","label":"Rape recorded?","type":"select","options":"srhYN","entryLabel":"Rape recorded?","displayLabel":"Rape recorded?"},{"id":"srhGRape72Code","label":"Source reporting code 72 (recorded rape within 72 hours)","type":"calculated","calculation":"srhGRape72Code","derivedFrom":["srhGRape","srhGIncidentDate","srhGIncidentTime","c2","srhGConsultTime"],"entryLabel":"Source reporting code 72 (recorded rape within 72 hours)","displayLabel":"Source reporting code 72 (recorded rape within 72 hours)"},{"id":"srhGPsych","label":"Psychological / emotional violence recorded?","type":"select","options":"srhYN","entryLabel":"Psychological / emotional violence recorded?","displayLabel":"Psychological / emotional violence recorded?"},{"id":"srhGOther","label":"Other violence recorded?","type":"select","options":"srhYN","entryLabel":"Other violence recorded?","displayLabel":"Other violence recorded?"},{"id":"srhGPerpetrator","label":"Perpetrator category / relationship code only (no names)","type":"text","entryLabel":"Perpetrator category / relationship code only (no names)","displayLabel":"Perpetrator category / relationship code only (no names)"}],"displayTitle":"Recorded symptoms and violence categories"},{"title":"Clinical care actually recorded (not recommendations)","fields":[{"id":"srhGFirstLine","label":"First-line support recorded?","type":"select","options":"srhYN","entryLabel":"First-line support recorded?","displayLabel":"First-line support recorded?"},{"id":"srhGSafety","label":"Safety assessment recorded?","type":"select","options":"srhYN","entryLabel":"Safety assessment recorded?","displayLabel":"Safety assessment recorded?"},{"id":"srhGWound","label":"Injuries / wound care recorded?","type":"select","options":"srhYN","entryLabel":"Injuries / wound care recorded?","displayLabel":"Injuries / wound care recorded?"},{"id":"srhGTetanus","label":"Tetanus prophylaxis recorded?","type":"select","options":"srhYN","entryLabel":"Tetanus prophylaxis recorded?","displayLabel":"Tetanus prophylaxis recorded?"},{"id":"srhGHeadExam","label":"Head-to-toe / genital examination recorded?","type":"select","options":"srhYN","entryLabel":"Head-to-toe / genital examination recorded?","displayLabel":"Head-to-toe / genital examination recorded?"},{"id":"srhGEmergencyContraception","label":"Emergency contraception recorded?","type":"select","options":"srhYN","entryLabel":"Emergency contraception recorded?","displayLabel":"Emergency contraception recorded?"},{"id":"srhGPregnancyTest","label":"Pregnancy test recorded?","type":"select","options":"srhYN","entryLabel":"Pregnancy test recorded?","displayLabel":"Pregnancy test recorded?"},{"id":"srhGPEP","label":"HIV PEP recorded?","type":"select","options":"srhYN","entryLabel":"HIV PEP recorded?","displayLabel":"HIV (Human Immunodeficiency Virus) PEP (Post-exposure Prophylaxis) recorded?"},{"id":"srhGHivTest","label":"HIV test recorded?","type":"select","options":"srhYN","entryLabel":"HIV test recorded?","displayLabel":"HIV (Human Immunodeficiency Virus) test recorded?"},{"id":"srhGSTI","label":"STI prevention / treatment recorded?","type":"select","options":"srhYN","entryLabel":"STI prevention / treatment recorded?","displayLabel":"STI (Sexually Transmitted Infection) prevention / treatment recorded?"},{"id":"srhGMR","label":"Menstrual regulation recorded?","type":"select","options":"srhYN","entryLabel":"Menstrual regulation recorded?","displayLabel":"Menstrual regulation recorded?"},{"id":"srhGOtherCare","label":"Other care code","type":"textarea","entryLabel":"Other care code","displayLabel":"Other care code"},{"id":"srhGAdditionalOther","label":"Other additional care code","type":"textarea","entryLabel":"Other additional care code","displayLabel":"Other additional care code"}],"displayTitle":"Clinical care actually recorded (not recommendations)"},{"title":"External referrals and follow-up recorded","fields":[{"id":"srhGRefClinical","label":"Clinical care at higher-level facility referral recorded?","type":"select","options":"srhYN","entryLabel":"Clinical care at higher-level facility referral recorded?","displayLabel":"Clinical care at higher-level facility referral recorded?"},{"id":"srhGRefCrisis","label":"Crisis intervention counselling referral recorded?","type":"select","options":"srhYN","entryLabel":"Crisis intervention counselling referral recorded?","displayLabel":"Crisis intervention counselling referral recorded?"},{"id":"srhGRefPolice","label":"Police referral recorded?","type":"select","options":"srhYN","entryLabel":"Police referral recorded?","displayLabel":"Police referral recorded?"},{"id":"srhGRefLegal","label":"Legal aid referral recorded?","type":"select","options":"srhYN","entryLabel":"Legal aid referral recorded?","displayLabel":"Legal aid referral recorded?"},{"id":"srhGRefChildProtection","label":"Child protection referral recorded?","type":"select","options":"srhYN","entryLabel":"Child protection referral recorded?","displayLabel":"Child protection referral recorded?"},{"id":"srhGRefCaseManagement","label":"GBV case management referral recorded?","type":"select","options":"srhYN","entryLabel":"GBV case management referral recorded?","displayLabel":"GBV (Gender-Based Violence) case management referral recorded?"},{"id":"srhGRefMental","label":"Mental health referral recorded?","type":"select","options":"srhYN","entryLabel":"Mental health referral recorded?","displayLabel":"Mental health referral recorded?"},{"id":"srhGRefOther","label":"Other external referral code","type":"textarea","entryLabel":"Other external referral code","displayLabel":"Other external referral code"},{"id":"srhGProvider","label":"Provider initials (as documented)","type":"text","entryLabel":"Provider initials (as documented)","displayLabel":"Provider initials (as documented)"},{"id":"srhGFollowup","label":"Coded follow-up plan (no identifying details)","type":"textarea","entryLabel":"Coded follow-up plan (no identifying details)","displayLabel":"Coded follow-up plan (no identifying details)"},{"id":"srhGRemarks","label":"Non-identifying remarks only","type":"textarea","entryLabel":"Non-identifying remarks only","displayLabel":"Non-identifying remarks only"}],"displayTitle":"External referrals and follow-up recorded"}],"displayTab":"SRH (Sexual and Reproductive Health) GBV (Gender-Based Violence) Confidential","displayTitle":"GBV (Gender-Based Violence) Confidential Register","displayDescription":"Coded survivor service records only. No names, addresses, DOB (Date of Birth), phone or national ID (Identification). Clinical care is recorded, never inferred. Restricted access.","template":"dataverse/templates/srh-gbv-confidential.xlsx","offlineTemplate":"dataverse/templates/srh-gbv-confidential-offline.html","offlineZip":"dataverse/templates/srh-gbv-confidential-offline-app.zip"},{"tab":"EPI Immunization","title":"EPI Immunization Register","department":"epi","description":"Child and adolescent/women immunization, documented dose status and screening; automatic age, month and reporting checks.","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Registration and service","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"epiRegistration","label":"EPI unique registration number","type":"text","required":true,"hint":"Use the same EPI (Expanded Programme on Immunization) registration number for subsequent visits.","entryLabel":"EPI unique registration number","displayLabel":"EPI (Expanded Programme on Immunization) unique registration number"},{"id":"epiRegistrationDate","label":"Registration date","type":"date","required":true,"past":true,"entryLabel":"Registration date","displayLabel":"Registration date"},{"id":"c8","label":"Consultation","type":"select","options":"consultation","required":true,"displayLabel":"Service type","entryLabel":"Service type"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Vaccination / service date","entryLabel":"Vaccination / service date"},{"id":"reportingMonth","label":"Service month","type":"calculated","calculation":"serviceMonth","derivedFrom":["c2"],"entryLabel":"Service month","displayLabel":"Service month"},{"id":"epiCenter","label":"Vaccination centre","type":"text","fixed":"PHD-SCI-PHCC","entryLabel":"Vaccination centre","displayLabel":"Vaccination centre","hint":"PHD (Partners in Health and Development)-SCI (Save the Children International)-PHCC (Primary Health Care Centre)"},{"id":"epiDistrict","label":"District","type":"text","fixed":"Cox’s Bazar","entryLabel":"District","displayLabel":"District"}],"displayTitle":"Registration and service"},{"title":"Beneficiary identification","fields":[{"id":"epiBeneficiary","label":"Beneficiary type","type":"select","options":"epiBeneficiary","required":true,"entryLabel":"Beneficiary type","displayLabel":"Beneficiary type"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"epiChildAge","label":"Child age in months and days (reported DOB)","type":"calculated","calculation":"epiChildAge","derivedFrom":["epiBeneficiary","c2","c4"],"entryLabel":"Child age in months and days (reported DOB)","displayLabel":"Child age in months and days reported DOB (Date of Birth)"},{"id":"epiAdultAge","label":"Age in completed years (adolescents / women)","type":"calculated","calculation":"epiAdultAge","derivedFrom":["epiBeneficiary","c2","c4"],"entryLabel":"Age in completed years (adolescents / women)","displayLabel":"Age in completed years (adolescents / women)"},{"id":"epiCaregiver","label":"Parents / caregiver names, telephone and address (as documented)","type":"textarea","entryLabel":"Parents / caregiver names, telephone and address (as documented)","displayLabel":"Parents / caregiver names, telephone and address (as documented)"}],"displayTitle":"Beneficiary identification"},{"title":"Community and geographic information","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Community and geographic information"},{"title":"Vaccination documentation","fields":[{"id":"epiScope","label":"What does this record describe?","type":"select","options":"epiScope","required":true,"hint":"Current service counts only doses received at this visit. Cumulative history must come from verified vaccination documentation.","entryLabel":"What does this record describe?","displayLabel":"What does this record describe?"},{"id":"epiMode","label":"Dose entry method","type":"select","options":"epiMode","required":true,"hint":"Quick mode explicitly treats unselected applicable doses as not received. Use individual status mode if history is incomplete.","entryLabel":"Dose entry method","displayLabel":"Dose entry method"}],"displayTitle":"Vaccination documentation"},{"title":"Child immunization (under five)","fields":[{"id":"epiBcg","label":"BCG","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"BCG","displayLabel":"BCG (Bacillus Calmette–Guérin Vaccine)"},{"id":"epiPenta1","label":"Pentavalent 1","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"Pentavalent 1","displayLabel":"Pentavalent 1"},{"id":"epiPenta2","label":"Pentavalent 2","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"Pentavalent 2","displayLabel":"Pentavalent 2"},{"id":"epiPenta3","label":"Pentavalent 3","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"Pentavalent 3","displayLabel":"Pentavalent 3"},{"id":"epiPcv1","label":"PCV 1","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"PCV 1","displayLabel":"PCV (Pneumococcal Conjugate Vaccine) 1"},{"id":"epiPcv2","label":"PCV 2","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"PCV 2","displayLabel":"PCV (Pneumococcal Conjugate Vaccine) 2"},{"id":"epiPcv3","label":"PCV 3","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"PCV 3","displayLabel":"PCV (Pneumococcal Conjugate Vaccine) 3"},{"id":"epiOpv0","label":"OPV 0 (birth dose, as documented)","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"OPV 0 (birth dose, as documented)","displayLabel":"OPV (Oral Poliovirus Vaccine) 0 (birth dose, as documented)"},{"id":"epiOpv1","label":"OPV 1","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"OPV 1","displayLabel":"OPV (Oral Poliovirus Vaccine) 1"},{"id":"epiOpv2","label":"OPV 2","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"OPV 2","displayLabel":"OPV (Oral Poliovirus Vaccine) 2"},{"id":"epiOpv3","label":"OPV 3","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"OPV 3","displayLabel":"OPV (Oral Poliovirus Vaccine) 3"},{"id":"epiIpv1","label":"fIPV 1","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"fIPV 1","displayLabel":"fIPV (Fractional-dose Inactivated Poliovirus Vaccine) 1"},{"id":"epiIpv2","label":"fIPV 2","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"fIPV 2","displayLabel":"fIPV (Fractional-dose Inactivated Poliovirus Vaccine) 2"},{"id":"epiMr1","label":"MR 1","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"MR 1","displayLabel":"MR (Measles–Rubella Vaccine) 1"},{"id":"epiMr2","label":"MR 2","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"MR 2","displayLabel":"MR (Measles–Rubella Vaccine) 2"}],"displayTitle":"Child immunization (under five)"},{"title":"Child reporting and birth registration","fields":[{"id":"epiChildChecklist","label":"12–13 month source checklist (excluding MR2; verified cumulative history only)","type":"calculated","calculation":"epiChildChecklist","derivedFrom":["epiBeneficiary","epiScope","c2","c4"],"entryLabel":"12–13 month source checklist (excluding MR2; verified cumulative history only)","displayLabel":"12–13 month source checklist — excluding MR2 (Measles–Rubella Vaccine, dose 2); verified cumulative history only"},{"id":"epiBirthRegistration","label":"Birth registration","type":"select","options":"epiBirthReg","when":"epiBeneficiary","whenValue":"Child Immunization","entryLabel":"Birth registration","displayLabel":"Birth registration"}],"displayTitle":"Child reporting and birth registration"},{"title":"Adolescent and women immunization (15–49 years)","fields":[{"id":"epiTd1","label":"TT/Td 1","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Adolescents PLW 15–49 Years","entryLabel":"TT/Td 1","displayLabel":"TT/Td (Tetanus Toxoid / Tetanus and Diphtheria Vaccine) 1"},{"id":"epiTd2","label":"TT/Td 2","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Adolescents PLW 15–49 Years","entryLabel":"TT/Td 2","displayLabel":"TT/Td (Tetanus Toxoid / Tetanus and Diphtheria Vaccine) 2"},{"id":"epiTd3","label":"TT/Td 3","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Adolescents PLW 15–49 Years","entryLabel":"TT/Td 3","displayLabel":"TT/Td (Tetanus Toxoid / Tetanus and Diphtheria Vaccine) 3"},{"id":"epiTd4","label":"TT/Td 4","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Adolescents PLW 15–49 Years","entryLabel":"TT/Td 4","displayLabel":"TT/Td (Tetanus Toxoid / Tetanus and Diphtheria Vaccine) 4"},{"id":"epiTd5","label":"TT/Td 5","type":"select","options":"epiCode","when":"epiBeneficiary","whenValue":"Adolescents PLW 15–49 Years","entryLabel":"TT/Td 5","displayLabel":"TT/Td (Tetanus Toxoid / Tetanus and Diphtheria Vaccine) 5"}],"displayTitle":"Adolescent and women immunization (15–49 years)"},{"title":"Recorded screening (adolescent / women)","fields":[{"id":"epiVia","label":"Cervical screening (source column AS; verify test name)","type":"select","options":"epiScreen","when":"epiBeneficiary","whenValue":"Adolescents PLW 15–49 Years","entryLabel":"Cervical screening (source column AS; verify test name)","displayLabel":"Cervical screening (source column AS; verify test name)"},{"id":"epiCbe","label":"Clinical breast examination (CBE)","type":"select","options":"epiScreen","when":"epiBeneficiary","whenValue":"Adolescents PLW 15–49 Years","entryLabel":"Clinical breast examination (CBE)","displayLabel":"Clinical breast examination (CBE)"}],"displayTitle":"Recorded screening (adolescent / women)"},{"title":"Automatically calculated indicators and remarks","fields":[{"id":"epiReceived","label":"Number of documented received vaccine doses in this record","type":"calculated","calculation":"epiReceived","derivedFrom":["epiBeneficiary","epiScope","epiMode"],"entryLabel":"Number of documented received vaccine doses in this record","displayLabel":"Number of documented received vaccine doses in this record"},{"id":"epiNotReceived","label":"Number of documented not-received vaccine doses","type":"calculated","calculation":"epiNotReceived","derivedFrom":["epiBeneficiary","epiScope","epiMode"],"entryLabel":"Number of documented not-received vaccine doses","displayLabel":"Number of documented not-received vaccine doses"},{"id":"epiUnknown","label":"Number of vaccine doses without a documented status","type":"calculated","calculation":"epiUnknown","derivedFrom":["epiBeneficiary","epiScope","epiMode"],"entryLabel":"Number of vaccine doses without a documented status","displayLabel":"Number of vaccine doses without a documented status"},{"id":"epiNonVaccination","label":"Non-vaccination reason category (if applicable)","type":"select","options":"epiNonVaccination","entryLabel":"Non-vaccination reason category (if applicable)","displayLabel":"Non-vaccination reason category (if applicable)"},{"id":"epiReason","label":"Reason for non-vaccination / comments (as documented)","type":"textarea","entryLabel":"Reason for non-vaccination / comments (as documented)","displayLabel":"Reason for non-vaccination / comments (as documented)"},{"id":"epiOutsider","label":"Outsider / catchment remarks (if documented)","type":"text","entryLabel":"Outsider / catchment remarks (if documented)","displayLabel":"Outsider / catchment remarks (if documented)"},{"id":"epiRemarks","label":"Remarks","type":"textarea","entryLabel":"Remarks","displayLabel":"Remarks"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"entryLabel":"Registrar","displayLabel":"Registrar"}],"displayTitle":"Automatically calculated indicators and remarks"}],"displayTab":"EPI (Expanded Programme on Immunization) Immunization","displayTitle":"EPI (Expanded Programme on Immunization) Immunization Register","displayDescription":"Child and adolescent/women immunization, documented dose status and screening; automatic age, month and reporting checks.","template":"dataverse/templates/epi-immunization.xlsx","offlineTemplate":"dataverse/templates/epi-immunization-offline.html","offlineZip":"dataverse/templates/epi-immunization-offline-app.zip"},{"tab":"Lab Blood Transfusion Issue","title":"Blood Transfusion Issue Register","department":"lab","ageField":"c4","serviceDateField":"c2","description":"Document verified blood-unit issue and traceability records. This register does not approve transfusions or calculate clinical compatibility.","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Issue reference and time","fields":[{"id":"c1","label":"Register serial number","type":"serial","entryLabel":"Register serial number","displayLabel":"Register serial number"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of issue","entryLabel":"Date of issue"},{"id":"labIssueTime","label":"Issue time","type":"time","required":true,"entryLabel":"Issue time","displayLabel":"Issue time"},{"id":"reportingMonth","label":"Issue month","type":"calculated","calculation":"serviceMonth","derivedFrom":["c2"],"entryLabel":"Issue month","displayLabel":"Issue month"},{"id":"labMonthlySerial","label":"Monthly issue serial — assigned on successful server save","type":"calculated","calculation":"labMonthlySerial","derivedFrom":["c2"],"hint":"The server assigns a unique sequence per issue month under lock. Offline and preview do not allocate a number.","entryLabel":"Monthly issue serial — assigned on successful server save","displayLabel":"Monthly issue serial — assigned on successful server save"},{"id":"labBagNo","label":"Bag / full unique blood unit number","type":"text","required":true,"hint":"Copy the complete physical unit identifier, including product or split suffix when present. Preserve leading zeros. One row per issued unit.","entryLabel":"Bag / full unique blood unit number","displayLabel":"Bag / full unique blood unit number"},{"id":"labBagGroup","label":"Bag blood group (from unit label)","type":"select","options":"labBloodGroup","required":true,"entryLabel":"Bag blood group (from unit label)","displayLabel":"Bag blood group (from unit label)"},{"id":"labComponent","label":"Blood component (from unit label)","type":"select","options":"labComponent","required":true,"entryLabel":"Blood component (from unit label)","displayLabel":"Blood component (from unit label)"},{"id":"labOtherComponent","label":"Exact component as documented","type":"text","when":"labComponent","whenValue":"Other","required":true,"entryLabel":"Exact component as documented","displayLabel":"Exact component as documented"}],"displayTitle":"Issue reference and time"},{"title":"Recipient identification","fields":[{"id":"patientId","label":"Patient ID","type":"patientId","entryLabel":"Patient ID","displayLabel":"Patient ID (Identification)"},{"id":"c3","label":"Patient name","type":"text","required":true,"entryLabel":"Patient name","displayLabel":"Patient name"},{"id":"dob","label":"Date of birth","type":"date","past":true,"entryLabel":"Date of birth","displayLabel":"Date of birth"},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"entryLabel":"Age","displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":false,"entryLabel":"Sex","displayLabel":"Sex"},{"id":"labExactAge","label":"Exact age at issue (reported date of birth)","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2"],"entryLabel":"Exact age at issue (reported date of birth)","displayLabel":"Exact age at issue (reported date of birth)"},{"id":"labPatientGroup","label":"Patient blood group (from verified laboratory record)","type":"select","options":"labBloodGroup","required":true,"entryLabel":"Patient blood group (from verified laboratory record)","displayLabel":"Patient blood group (from verified laboratory record)"},{"id":"labFacilityReg","label":"Facility admission registration number","type":"text","required":true,"hint":"Use the recorded admission/temporary hospital identifier, not the bag number.","entryLabel":"Facility admission registration number","displayLabel":"Facility admission registration number"},{"id":"ipdAdmissionRef","label":"Linked IPD admission serial (if available)","type":"text","inputMode":"numeric","hint":"Use the Dataverse IPD (Inpatient Department) admission receipt serial. Identity and issue dates are checked against the saved admission.","entryLabel":"Linked IPD admission serial (if available)","displayLabel":"Linked IPD (Inpatient Department) admission serial (if available)"},{"id":"labWard","label":"Ward / service area","type":"select","options":"labWard","required":true,"entryLabel":"Ward / service area","displayLabel":"Ward / service area"},{"id":"labOtherWard","label":"Recorded ward / unit","type":"text","when":"labWard","whenValue":"Other","required":true,"entryLabel":"Recorded ward / unit","displayLabel":"Recorded ward / unit"},{"id":"labBed","label":"Bed number (if assigned)","type":"text","entryLabel":"Bed number (if assigned)","displayLabel":"Bed number (if assigned)"}],"displayTitle":"Recipient identification"},{"title":"Optional community and identity details","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":false,"entryLabel":"Type of Community","displayLabel":"Type of Community"},{"id":"c6","label":"FCN/ Holding no.","type":"text","entryLabel":"FCN/ Holding no.","displayLabel":"FCN (Family Count Number)/ Holding no."},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text","entryLabel":"Progress ID / NID / Birth Certificate","displayLabel":"proGres ID (Profile Global Registration System identifier) / NID (National Identity) / Birth Certificate"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true,"entryLabel":"Refugee Upazila","displayLabel":"Refugee Upazila"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","entryLabel":"Camp/Upazila","displayLabel":"Camp/Upazila"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block","entryLabel":"Block","displayLabel":"Block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock","entryLabel":"Sub-block","displayLabel":"Sub-block"},{"id":"c11","label":"Houshold Number/ Union","type":"text","entryLabel":"Houshold Number/ Union","displayLabel":"Houshold Number/ Union"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true,"entryLabel":"Ward","displayLabel":"Ward"},{"id":"c10","label":"Sub-block/ Village","type":"text","entryLabel":"Sub-block/ Village","displayLabel":"Sub-block/ Village"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification","entryLabel":"Identification type","displayLabel":"Identification type"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"NID number","displayLabel":"NID (National Identity) number"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric","entryLabel":"Birth registration number","displayLabel":"Birth registration number"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true,"entryLabel":"Holding Number (Optional)","displayLabel":"Holding Number (Optional)"}],"displayTitle":"Optional community and identity details"},{"title":"Laboratory documentation and handover","fields":[{"id":"labCompatibility","label":"Blood compatibility result (as documented by laboratory)","type":"select","options":"labCompatibility","required":true,"hint":"Record the actual compatibility result; no automatic compatibility or clearance determination is made.","entryLabel":"Blood compatibility result (as documented by laboratory)","displayLabel":"Blood compatibility result (as documented by laboratory)"},{"id":"labCompatibilityRef","label":"Compatibility test / lab release reference (if documented)","type":"text","entryLabel":"Compatibility test / lab release reference (if documented)","displayLabel":"Compatibility test / lab release reference (if documented)"},{"id":"labIssuedBy","label":"Issued by (responsible person)","type":"text","required":true,"entryLabel":"Issued by (responsible person)","displayLabel":"Issued by (responsible person)"},{"id":"labReceivedBy","label":"Received by","type":"text","required":true,"entryLabel":"Received by","displayLabel":"Received by"},{"id":"labRemarks","label":"Remarks / documented discrepancy or exception","type":"textarea","hint":"For an incompatible, undocumented or discrepant entry, record the documented circumstances and authorised review reference. This is documentation, not release authorization.","entryLabel":"Remarks / documented discrepancy or exception","displayLabel":"Remarks / documented discrepancy or exception"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true,"displayLabel":"Data entry / registrar","entryLabel":"Data entry / registrar"}],"displayTitle":"Laboratory documentation and handover"}],"displayTab":"Lab (Laboratory) Blood Transfusion Issue","displayTitle":"Blood Transfusion Issue Register","displayDescription":"Document verified blood-unit issue and traceability records. This register does not approve transfusions or calculate clinical compatibility.","template":"dataverse/templates/lab-blood-transfusion-issue.xlsx","offlineTemplate":"dataverse/templates/lab-blood-transfusion-issue-offline.html","offlineZip":"dataverse/templates/lab-blood-transfusion-issue-offline-app.zip"}],"options":{"sex":[{"value":"Boy","label":"Boy","legacyLabel":"Boy"},{"value":"Girl","label":"Girl","legacyLabel":"Girl"},{"value":"Male","label":"Male","legacyLabel":"Male"},{"value":"Female","label":"Female","legacyLabel":"Female"},{"value":"GDP","label":"GDP (Gender Diverse Population)","legacyLabel":"GDP"}],"disability":[{"value":"Vision","label":"Vision","legacyLabel":"Vision"},{"value":"Hearing","label":"Hearing","legacyLabel":"Hearing"},{"value":"Mobility / Walking","label":"Mobility / Walking","legacyLabel":"Mobility / Walking"},{"value":"Cognition / Remembering","label":"Cognition / Remembering","legacyLabel":"Cognition / Remembering"},{"value":"Self-care","label":"Self-care","legacyLabel":"Self-care"},{"value":"Communication","label":"Communication","legacyLabel":"Communication"},{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"}],"disease":[{"value":"URTI","label":"URTI (Upper Respiratory Tract Infection)","legacyLabel":"URTI"},{"value":"Pneumonia","label":"Pneumonia","legacyLabel":"Pneumonia"},{"value":"LRTI","label":"LRTI (Lower Respiratory Tract Infection)","legacyLabel":"LRTI"},{"value":"Skin diseases","label":"Skin diseases","legacyLabel":"Skin diseases"},{"value":"Acute watery diarrhoea","label":"Acute watery diarrhoea","legacyLabel":"Acute watery diarrhoea"},{"value":"Gastroenteric problems/PUD","label":"Gastroenteric problems/PUD (Peptic Ulcer Disease)","legacyLabel":"Gastroenteric problems/PUD"},{"value":"Musculoskeletal problem","label":"Musculoskeletal problem","legacyLabel":"Musculoskeletal problem"},{"value":"Generalised weakness","label":"Generalised weakness","legacyLabel":"Generalised weakness"},{"value":"Urinary tract infection","label":"Urinary tract infection","legacyLabel":"Urinary tract infection"},{"value":"Others","label":"Others","legacyLabel":"Others"},{"value":"Measles / rubella","label":"Measles / rubella","legacyLabel":"Measles / rubella"},{"value":"Hepatobiliary Diseases","label":"Hepatobiliary Diseases","legacyLabel":"Hepatobiliary Diseases"},{"value":"Eye infection","label":"Eye infection","legacyLabel":"Eye infection"},{"value":"Eye problem- Acute Eye Injury","label":"Eye problem- Acute Eye Injury","legacyLabel":"Eye problem- Acute Eye Injury"},{"value":"Eye problem Other","label":"Eye problem Other","legacyLabel":"Eye problem Other"},{"value":"Ear infection","label":"Ear infection","legacyLabel":"Ear infection"},{"value":"Intestinal parasitosis","label":"Intestinal parasitosis","legacyLabel":"Intestinal parasitosis"},{"value":"Gynaecological disease","label":"Gynaecological disease","legacyLabel":"Gynaecological disease"},{"value":"Physical assault (Non-GBV)","label":"Physical assault Non-GBV (Gender-Based Violence)","legacyLabel":"Physical assault (Non-GBV)"},{"value":"Chicken Pox","label":"Chicken Pox","legacyLabel":"Chicken Pox"},{"value":"Dengue (Suspected)","label":"Dengue (Suspected)","legacyLabel":"Dengue (Suspected)"},{"value":"Dengue (Confirmed)","label":"Dengue (Confirmed)","legacyLabel":"Dengue (Confirmed)"},{"value":"Acute bloody diarrhoea","label":"Acute bloody diarrhoea","legacyLabel":"Acute bloody diarrhoea"},{"value":"Mumps","label":"Mumps","legacyLabel":"Mumps"},{"value":"Abscess","label":"Abscess","legacyLabel":"Abscess"},{"value":"Arthritis","label":"Arthritis","legacyLabel":"Arthritis"},{"value":"Acute Conditions","label":"Acute Conditions","legacyLabel":"Acute Conditions"},{"value":"Dental related complaint","label":"Dental related complaint","legacyLabel":"Dental related complaint"},{"value":"Diarrhoea: other","label":"Diarrhoea: other","legacyLabel":"Diarrhoea: other"},{"value":"Acute flaccid paralysis","label":"Acute flaccid paralysis","legacyLabel":"Acute flaccid paralysis"},{"value":"Meningitis","label":"Meningitis","legacyLabel":"Meningitis"},{"value":"Acute jaundice syndrome","label":"Acute jaundice syndrome","legacyLabel":"Acute jaundice syndrome"},{"value":"Hemorrhagic fever","label":"Hemorrhagic fever","legacyLabel":"Hemorrhagic fever"},{"value":"Neonatal tetanus","label":"Neonatal tetanus","legacyLabel":"Neonatal tetanus"},{"value":"Tetanus (Adult)","label":"Tetanus (Adult)","legacyLabel":"Tetanus (Adult)"},{"value":"Malaria (Suspected)","label":"Malaria (Suspected)","legacyLabel":"Malaria (Suspected)"},{"value":"Malaria (Confirmed)","label":"Malaria (Confirmed)","legacyLabel":"Malaria (Confirmed)"},{"value":"Unexplained fever>38.5oC (101oF)","label":"Unexplained fever>38.5oC (101oF)","legacyLabel":"Unexplained fever>38.5oC (101oF)"},{"value":"SAM with complications","label":"SAM (Severe Acute Malnutrition) with complications","legacyLabel":"SAM with complications"},{"value":"SAM without complications","label":"SAM (Severe Acute Malnutrition) without complications","legacyLabel":"SAM without complications"},{"value":"Injuries / Wounds","label":"Injuries / Wounds","legacyLabel":"Injuries / Wounds"},{"value":"Accidents (Including Road accidents)","label":"Accidents (Including Road accidents)","legacyLabel":"Accidents (Including Road accidents)"},{"value":"Acute encephalitis syndrome","label":"Acute encephalitis syndrome","legacyLabel":"Acute encephalitis syndrome"},{"value":"AIDS (suspected or confirmed)","label":"AIDS (Acquired Immunodeficiency Syndrome) (suspected or confirmed)","legacyLabel":"AIDS (suspected or confirmed)"},{"value":"Allergic reaction","label":"Allergic reaction","legacyLabel":"Allergic reaction"},{"value":"Anaemia","label":"Anaemia","legacyLabel":"Anaemia"},{"value":"Bites (Dogs)","label":"Bites (Dogs)","legacyLabel":"Bites (Dogs)"},{"value":"Bites (Snake)","label":"Bites (Snake)","legacyLabel":"Bites (Snake)"},{"value":"Bites (Others)","label":"Bites (Others)","legacyLabel":"Bites (Others)"},{"value":"Burns","label":"Burns","legacyLabel":"Burns"},{"value":"Cancer","label":"Cancer","legacyLabel":"Cancer"},{"value":"Cardiovascular Disease","label":"Cardiovascular Disease","legacyLabel":"Cardiovascular Disease"},{"value":"Cerebrovascular Diseases","label":"Cerebrovascular Diseases","legacyLabel":"Cerebrovascular Diseases"},{"value":"Epilepsy","label":"Epilepsy","legacyLabel":"Epilepsy"},{"value":"Headache/ unspecific Symptom","label":"Headache/ unspecific Symptom","legacyLabel":"Headache/ unspecific Symptom"},{"value":"MAM with Complication","label":"MAM (Moderate Acute Malnutrition) with Complication","legacyLabel":"MAM with Complication"},{"value":"MAM without complications","label":"MAM (Moderate Acute Malnutrition) without complications","legacyLabel":"MAM without complications"},{"value":"Pertussis","label":"Pertussis","legacyLabel":"Pertussis"},{"value":"Renal Diseases","label":"Renal Diseases","legacyLabel":"Renal Diseases"},{"value":"STI","label":"STI (Sexually Transmitted Infection)","legacyLabel":"STI"},{"value":"Suspected COVID-19","label":"Suspected COVID-19 (Coronavirus Disease 2019)","legacyLabel":"Suspected COVID-19"},{"value":"Thyroid Diseases","label":"Thyroid Diseases","legacyLabel":"Thyroid Diseases"},{"value":"Tuberculosis (Known case)","label":"Tuberculosis (Known case)","legacyLabel":"Tuberculosis (Known case)"},{"value":"Tuberculosis (Suspected)","label":"Tuberculosis (Suspected)","legacyLabel":"Tuberculosis (Suspected)"},{"value":"Typhoid fever (suspected)","label":"Typhoid fever (suspected)","legacyLabel":"Typhoid fever (suspected)"},{"value":"Wound Infection (Post Operative)","label":"Wound Infection (Post Operative)","legacyLabel":"Wound Infection (Post Operative)"},{"value":"Cholera","label":"Cholera","legacyLabel":"Cholera"},{"value":"Chronic Condition","label":"Chronic Condition","legacyLabel":"Chronic Condition"},{"value":"Congenital Diseases","label":"Congenital Diseases","legacyLabel":"Congenital Diseases"},{"value":"Diphtheria","label":"Diphtheria","legacyLabel":"Diphtheria"},{"value":"Alcohol or other substance use disorder","label":"Alcohol or other substance use disorder","legacyLabel":"Alcohol or other substance use disorder"},{"value":"Dementia or delirium","label":"Dementia or delirium","legacyLabel":"Dementia or delirium"},{"value":"Epilepsy or seizure","label":"Epilepsy or seizure","legacyLabel":"Epilepsy or seizure"},{"value":"Developmental disorder or intellectual disability","label":"Developmental disorder or intellectual disability","legacyLabel":"Developmental disorder or intellectual disability"},{"value":"Medically unexplained somatic complaint","label":"Medically unexplained somatic complaint","legacyLabel":"Medically unexplained somatic complaint"},{"value":"Moderate to severe emotional disorder","label":"Moderate to severe emotional disorder","legacyLabel":"Moderate to severe emotional disorder"},{"value":"Psychosis (including bipolar disorder)","label":"Psychosis (including bipolar disorder)","legacyLabel":"Psychosis (including bipolar disorder)"},{"value":"Self-harm or suicidal thoughts/Suicide","label":"Self-harm or suicidal thoughts/Suicide","legacyLabel":"Self-harm or suicidal thoughts/Suicide"},{"value":"Other psychological complaint","label":"Other psychological complaint","legacyLabel":"Other psychological complaint"},{"value":"Not Applicable","label":"Not Applicable","legacyLabel":"Not Applicable"}],"ncd":[{"value":"COPD","label":"COPD (Chronic Obstructive Pulmonary Disease)","legacyLabel":"COPD"},{"value":"Asthma","label":"Asthma","legacyLabel":"Asthma"},{"value":"Diabetes (DM)","label":"DM (Diabetes Mellitus)","legacyLabel":"Diabetes (DM)"},{"value":"Hypertension (HTN)","label":"HTN (Hypertension)","legacyLabel":"Hypertension (HTN)"},{"value":"Cardiovascular Disease","label":"Cardiovascular Disease","legacyLabel":"Cardiovascular Disease"},{"value":"Not Applicable","label":"Not Applicable","legacyLabel":"Not Applicable"}],"yesno":[{"value":"Yes","label":"Yes","legacyLabel":"Yes"},{"value":"No","label":"No","legacyLabel":"No"}],"binary":[{"value":"Yes","label":"Yes","legacyLabel":"Yes"},{"value":"No","label":"No","legacyLabel":"No"},{"value":"NM","label":"NM (Not Mentioned)","legacyLabel":"NM"}],"tobacco":[{"value":"Yes","label":"Yes","legacyLabel":"Yes"},{"value":"No","label":"No","legacyLabel":"No"}],"referral":[{"value":"Diagnostic Testing","label":"Diagnostic Testing","legacyLabel":"Diagnostic Testing"},{"value":"Surgical Service","label":"Surgical Service","legacyLabel":"Surgical Service"},{"value":"Medical Service","label":"Medical Service","legacyLabel":"Medical Service"},{"value":"N/A","label":"N/A (Not Applicable)","legacyLabel":"N/A"}],"status":[{"value":"Red","label":"Red · High priority","legacyLabel":"Red · High priority"},{"value":"Yellow","label":"Yellow · Medium priority","legacyLabel":"Yellow · Medium priority"},{"value":"Green","label":"Green · Low priority","legacyLabel":"Green · Low priority"}],"consultation":[{"value":"NC","label":"NC (New Consultation)","legacyLabel":"New consultation (NC)"},{"value":"FC","label":"FC (Follow-up Consultation)","legacyLabel":"Follow-up consultation (FC)"}],"community":[{"value":"RC","label":"RC (Rohingya Community)","legacyLabel":"Rohingya community (RC)"},{"value":"HC","label":"HC (Host Community)","legacyLabel":"Host community (HC)"}],"clinician":[{"value":"Dr. Sadia Afsana Tahin","label":"Dr. Sadia Afsana Tahin","legacyLabel":"Dr. Sadia Afsana Tahin"},{"value":"Dr. Mamunur Rashid","label":"Dr. Mamunur Rashid","legacyLabel":"Dr. Mamunur Rashid"},{"value":"Dr. Rashedul Islam","label":"Dr. Rashedul Islam","legacyLabel":"Dr. Rashedul Islam"},{"value":"Dr. Sadman Sifat","label":"Dr. Sadman Sifat","legacyLabel":"Dr. Sadman Sifat"},{"value":"Dr. Rozi Nahar","label":"Dr. Rozi Nahar","legacyLabel":"Dr. Rozi Nahar"},{"value":"Dr. Sonalika Mahmud","label":"Dr. Sonalika Mahmud","legacyLabel":"Dr. Sonalika Mahmud"},{"value":"Dr. Mumtahina Mumu","label":"Dr. Mumtahina Mumu","legacyLabel":"Dr. Mumtahina Mumu"},{"value":"Dr. Sagar Sharma","label":"Dr. Sagar Sharma","legacyLabel":"Dr. Sagar Sharma"},{"value":"Dr. Mahbuba Akter","label":"Dr. Mahbuba Akter","legacyLabel":"Dr. Mahbuba Akter"},{"value":"MA Fazlul Hoque","label":"MA Fazlul Hoque","legacyLabel":"MA Fazlul Hoque"},{"value":"MA Noor Nobi","label":"MA Noor Nobi","legacyLabel":"MA Noor Nobi"},{"value":"MA Riyanka Sarker","label":"MA Riyanka Sarker","legacyLabel":"MA Riyanka Sarker"},{"value":"MA Salma Akter","label":"MA Salma Akter","legacyLabel":"MA Salma Akter"},{"value":"MA Shohel Rana","label":"MA Shohel Rana","legacyLabel":"MA Shohel Rana"},{"value":"Nurse Jayson Baskey","label":"Nurse Jayson Baskey","legacyLabel":"Nurse Jayson Baskey"},{"value":"Dr. Russel Uddin","label":"Dr. Russel Uddin","legacyLabel":"Dr. Russel Uddin"},{"value":"Nur. Tory Khatun","label":"Nur. Tory Khatun","legacyLabel":"Nur. Tory Khatun"},{"value":"Nur. Tona Chakma","label":"Nur. Tona Chakma","legacyLabel":"Nur. Tona Chakma"},{"value":"OT Inc. Md Akramuzzaman","label":"OT (Operation Theatre) Inc. Md Akramuzzaman","legacyLabel":"OT Inc. Md Akramuzzaman"},{"value":"Nur. Noel Mandol","label":"Nur. Noel Mandol","legacyLabel":"Nur. Noel Mandol"},{"value":"MA Abu Saleh","label":"MA Abu Saleh","legacyLabel":"MA Abu Saleh"},{"value":"MA Nasir Uddin","label":"MA Nasir Uddin","legacyLabel":"MA Nasir Uddin"},{"value":"Nurse Tamil Hossain","label":"Nurse Tamil Hossain","legacyLabel":"Nurse Tamil Hossain"},{"value":"Dr. Bipasha Chambugong","label":"Dr. Bipasha Chambugong","legacyLabel":"Dr. Bipasha Chambugong"},{"value":"Dr. Md Rabiul Hasan Khandaker","label":"Dr. Md Rabiul Hasan Khandaker","legacyLabel":"Dr. Md Rabiul Hasan Khandaker"},{"value":"Dr. Laila Alam","label":"Dr. Laila Alam","legacyLabel":"Dr. Laila Alam"},{"value":"Dr. Rehena Sultana Keya","label":"Dr. Rehena Sultana Keya","legacyLabel":"Dr. Rehena Sultana Keya"},{"value":"Dr. Namira Rahman","label":"Dr. Namira Rahman","legacyLabel":"Dr. Namira Rahman"},{"value":"MA Naeem Ahmed","label":"MA Naeem Ahmed","legacyLabel":"MA Naeem Ahmed"},{"value":"Dr. Fatema Binte Maksud","label":"Dr. Fatema Binte Maksud","legacyLabel":"Dr. Fatema Binte Maksud"},{"value":"Dr. Fatema Rahman","label":"Dr. Fatema Rahman","legacyLabel":"Dr. Fatema Rahman"},{"value":"Dr. Tahmina Akter","label":"Dr. Tahmina Akter","legacyLabel":"Dr. Tahmina Akter"},{"value":"Dr. Sumaiya Zinnat Prova","label":"Dr. Sumaiya Zinnat Prova","legacyLabel":"Dr. Sumaiya Zinnat Prova"},{"value":"Dr. Mehedi Hasan","label":"Dr. Mehedi Hasan","legacyLabel":"Dr. Mehedi Hasan"},{"value":"Dr. Nafiul Alam","label":"Dr. Nafiul Alam","legacyLabel":"Dr. Nafiul Alam"},{"value":"Dr. Shohag","label":"Dr. Shohag","legacyLabel":"Dr. Shohag"},{"value":"Dr. Abu Mahmud Rayhan","label":"Dr. Abu Mahmud Rayhan","legacyLabel":"Dr. Abu Mahmud Rayhan"},{"value":"Dr. Ohidul Islam","label":"Dr. Ohidul Islam","legacyLabel":"Dr. Ohidul Islam"},{"value":"Dr. Raihan Zannat","label":"Dr. Raihan Zannat","legacyLabel":"Dr. Raihan Zannat"},{"value":"Dr. Priunka Dutta","label":"Dr. Priunka Dutta","legacyLabel":"Dr. Priunka Dutta"},{"value":"Dr. Debasree Das","label":"Dr. Debasree Das","legacyLabel":"Dr. Debasree Das"},{"value":"Dr. Md Tajwar Rahman Khan","label":"Dr. Md Tajwar Rahman Khan","legacyLabel":"Dr. Md Tajwar Rahman Khan"},{"value":"MA Joyonto Biswas","label":"MA Joyonto Biswas","legacyLabel":"MA Joyonto Biswas"}],"registrar":[{"value":"Biswajit Chandra Paul","label":"Biswajit Chandra Paul","legacyLabel":"Biswajit Chandra Paul"},{"value":"Harun Rashid","label":"Harun Rashid","legacyLabel":"Harun Rashid"},{"value":"Hridoy Karmakar","label":"Hridoy Karmakar","legacyLabel":"Hridoy Karmakar"},{"value":"Omme Sufina","label":"Omme Sufina","legacyLabel":"Omme Sufina"},{"value":"Raihan Riaz","label":"Raihan Riaz","legacyLabel":"Raihan Riaz"},{"value":"Saiful Islam","label":"Saiful Islam","legacyLabel":"Saiful Islam"},{"value":"Shah Imran Nayem","label":"Shah Imran Nayem","legacyLabel":"Shah Imran Nayem"},{"value":"Tonmoy Dey","label":"Tonmoy Dey","legacyLabel":"Tonmoy Dey"},{"value":"Var Mawi Kim","label":"Var Mawi Kim","legacyLabel":"Var Mawi Kim"},{"value":"Younus Arfat","label":"Younus Arfat","legacyLabel":"Younus Arfat"},{"value":"Zamal Uddin Babul","label":"Zamal Uddin Babul","legacyLabel":"Zamal Uddin Babul"}],"cvdChoice":[{"value":"Yes","label":"Yes","legacyLabel":"Yes"},{"value":"Not Applicable","label":"Not Applicable","legacyLabel":"Not Applicable"}],"ewars":[{"value":"Reported","label":"Reported","legacyLabel":"Reported"},{"value":"Not Reported Yet","label":"Not Reported Yet","legacyLabel":"Not Reported Yet"}],"treatment":[{"value":"Ongoing","label":"Ongoing","legacyLabel":"Ongoing"},{"value":"Completed","label":"Completed","legacyLabel":"Completed"}],"refugeeUpazilas":[{"label":"Teknaf","value":"Teknaf","legacyLabel":"Teknaf"},{"label":"Ukhiya","value":"Ukhiya","legacyLabel":"Ukhiya"}],"hostIdentification":[{"value":"NID","label":"NID (National Identity)","legacyLabel":"National ID (NID)"},{"value":"Birth registration","label":"Birth registration","legacyLabel":"Birth registration"}],"iycfService":[{"label":"New","value":"New","legacyLabel":"New"},{"label":"Follow-up","value":"Follow-up","legacyLabel":"Follow-up"}],"iycfDisability":[{"label":"Hearing","value":"Hearing","legacyLabel":"Hearing"},{"label":"Walking","value":"Walking","legacyLabel":"Walking"},{"label":"Remembering","value":"Remembering","legacyLabel":"Remembering"},{"label":"Self-care","value":"Self-care","legacyLabel":"Self-care"},{"label":"Communication","value":"Communication","legacyLabel":"Communication"},{"label":"Seeing","value":"Seeing","legacyLabel":"Seeing"},{"label":"No","value":"No","legacyLabel":"No"}],"iycfOedema":[{"label":"No","value":"No","legacyLabel":"No"},{"label":"+","value":"+","legacyLabel":"+"},{"label":"++","value":"++","legacyLabel":"++"},{"label":"+++","value":"+++","legacyLabel":"+++"}],"iycfAssessment":[{"label":"Only Rapid Assessment","value":"Only Rapid Assessment","legacyLabel":"Only Rapid Assessment"},{"label":"Full Assessment","value":"Full Assessment","legacyLabel":"Full Assessment"}],"iycfNutritionStatus":[{"label":"SAM (Severe Acute Malnutrition)","value":"Severe Acute Malnutrition (SAM)","legacyLabel":"Severe Acute Malnutrition (SAM)"},{"label":"MAM (Moderate Acute Malnutrition)","value":"Moderate Acute Malnutrition (MAM)","legacyLabel":"Moderate Acute Malnutrition (MAM)"},{"label":"Normal Nutritional Status","value":"Normal Nutritional Status","legacyLabel":"Normal Nutritional Status"},{"label":"Overweight","value":"Overweight","legacyLabel":"Overweight"}],"emergencyService":[{"value":"Dressing","label":"Dressing","legacyLabel":"Dressing"},{"value":"Stitch/cut injury","label":"Stitch/cut injury","legacyLabel":"Stitch/cut injury"},{"value":"Burn Case Management","label":"Burn Case Management","legacyLabel":"Burn Case Management"},{"value":"Emergency Referral","label":"Emergency Referral","legacyLabel":"Emergency Referral"},{"value":"Pass/Drainage","label":"Pass/Drainage","legacyLabel":"Pass/Drainage"},{"value":"Others","label":"Others","legacyLabel":"Others"}],"ipdBinary":[{"value":"No","label":"No","legacyLabel":"No"},{"value":"Yes","label":"Yes","legacyLabel":"Yes"}],"ipdKnown":[{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"},{"value":"No","label":"No","legacyLabel":"No"},{"value":"Yes","label":"Yes","legacyLabel":"Yes"}],"ipdAdmissionType":[{"value":"New","label":"New","legacyLabel":"New"},{"value":"Revisit","label":"Revisit","legacyLabel":"Revisit"}],"ipdExitReason":[{"value":"Discharged","label":"Discharged","legacyLabel":"Discharged"},{"value":"Referred","label":"Referred","legacyLabel":"Referred"},{"value":"Left against medical advice","label":"Left against medical advice","legacyLabel":"Left against medical advice"},{"value":"Absconded","label":"Absconded","legacyLabel":"Absconded"},{"value":"Died","label":"Died","legacyLabel":"Died"},{"value":"Other","label":"Other","legacyLabel":"Other"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"ipdTestResult":[{"value":"Not done","label":"Not done","legacyLabel":"Not done"},{"value":"Positive","label":"Positive","legacyLabel":"Positive"},{"value":"Negative","label":"Negative","legacyLabel":"Negative"},{"value":"Indeterminate","label":"Indeterminate","legacyLabel":"Indeterminate"},{"value":"Pending","label":"Pending","legacyLabel":"Pending"},{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"}],"ipdHbUnit":[{"value":"g/dL","label":"g/dL (grams per decilitre)","legacyLabel":"g/dL"},{"value":"g/L","label":"g/L (grams per litre)","legacyLabel":"g/L"},{"value":"% (as recorded)","label":"% (as recorded)","legacyLabel":"% (as recorded)"}],"ipdMuacUnit":[{"value":"mm","label":"mm","legacyLabel":"mm"},{"value":"cm","label":"cm","legacyLabel":"cm"}],"ipdReferralSource":[{"value":"OPD","label":"OPD (Outpatient Department)","legacyLabel":"OPD"},{"value":"IPD","label":"IPD (Inpatient Department)","legacyLabel":"IPD"},{"value":"ER","label":"ER (Emergency Room)","legacyLabel":"ER"}],"ipdEcgDepartment":[{"value":"IPD","label":"IPD (Inpatient Department)","legacyLabel":"IPD"},{"value":"OPD","label":"OPD (Outpatient Department)","legacyLabel":"OPD"},{"value":"ER","label":"ER (Emergency Room)","legacyLabel":"ER"},{"value":"Emergency","label":"Emergency","legacyLabel":"Emergency"},{"value":"NCD","label":"NCD (Noncommunicable Disease)","legacyLabel":"NCD"},{"value":"Maternity","label":"Maternity","legacyLabel":"Maternity"},{"value":"SRH","label":"SRH (Sexual and Reproductive Health)","legacyLabel":"SRH"},{"value":"SCANU","label":"SCANU (Special Care Newborn Unit)","legacyLabel":"SCANU"},{"value":"OT","label":"OT (Operation Theatre)","legacyLabel":"OT"},{"value":"Other","label":"Other","legacyLabel":"Other"}],"srhYN":[{"value":"No","label":"No","legacyLabel":"No"},{"value":"Yes","label":"Yes","legacyLabel":"Yes"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"},{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"}],"srhTest":[{"value":"Not done","label":"Not done","legacyLabel":"Not done"},{"value":"Positive","label":"Positive","legacyLabel":"Positive"},{"value":"Negative","label":"Negative","legacyLabel":"Negative"},{"value":"Indeterminate","label":"Indeterminate","legacyLabel":"Indeterminate"},{"value":"Pending","label":"Pending","legacyLabel":"Pending"},{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"}],"srhReactive":[{"value":"Not done","label":"Not done","legacyLabel":"Not done"},{"value":"Positive (Reactive)","label":"Positive (Reactive)","legacyLabel":"Positive (Reactive)"},{"value":"Negative (Non-reactive)","label":"Negative (Non-reactive)","legacyLabel":"Negative (Non-reactive)"},{"value":"Indeterminate","label":"Indeterminate","legacyLabel":"Indeterminate"},{"value":"Pending","label":"Pending","legacyLabel":"Pending"},{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"}],"srhBlood":[{"value":"A+","label":"A+","legacyLabel":"A+"},{"value":"A−","label":"A−","legacyLabel":"A−"},{"value":"B+","label":"B+","legacyLabel":"B+"},{"value":"B−","label":"B−","legacyLabel":"B−"},{"value":"AB+","label":"AB+","legacyLabel":"AB+"},{"value":"AB−","label":"AB−","legacyLabel":"AB−"},{"value":"O+","label":"O+","legacyLabel":"O+"},{"value":"O−","label":"O−","legacyLabel":"O−"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhMuacUnit":[{"value":"mm","label":"mm","legacyLabel":"mm"},{"value":"cm","label":"cm","legacyLabel":"cm"}],"srhHbUnit":[{"value":"g/dL","label":"g/dL (grams per decilitre)","legacyLabel":"g/dL"},{"value":"g/L","label":"g/L (grams per litre)","legacyLabel":"g/L"},{"value":"% (as recorded)","label":"% (as recorded)","legacyLabel":"% (as recorded)"}],"srhSugarUnit":[{"value":"mmol/L","label":"mmol/L (millimoles per litre)","legacyLabel":"mmol/L"},{"value":"mg/dL","label":"mg/dL (milligrams per decilitre)","legacyLabel":"mg/dL"}],"srhLocationDelivery":[{"value":"Home/Community","label":"Home/Community","legacyLabel":"Home/Community"},{"value":"MCH Facility","label":"MCH (Mother and Child Hospital) Facility","legacyLabel":"MCH Facility"},{"value":"Other Facility","label":"Other Facility","legacyLabel":"Other Facility"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhModeDelivery":[{"value":"SVD","label":"SVD (Spontaneous Vaginal Delivery)","legacyLabel":"SVD"},{"value":"AVD","label":"AVD (Assisted Vaginal Delivery)","legacyLabel":"AVD"},{"value":"Cesarean","label":"Cesarean","legacyLabel":"Cesarean"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhDateMethod":[{"value":"Not documented","label":"Not documented","legacyLabel":"Not documented"},{"value":"Recorded LMP","label":"Recorded LMP (Last Menstrual Period)","legacyLabel":"Recorded LMP"},{"value":"Recorded clinical EDD","label":"Recorded clinical EDD (Estimated Date of Delivery)","legacyLabel":"Recorded clinical EDD"},{"value":"Reported completed weeks","label":"Reported completed weeks","legacyLabel":"Reported completed weeks"}],"srhIPTp":[{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"},{"value":"Not recorded","label":"Not recorded","legacyLabel":"Not recorded"},{"value":"IPTp1","label":"IPTp1 (Intermittent Preventive Treatment in Pregnancy, dose 1)","legacyLabel":"IPTp1"},{"value":"IPTp2","label":"IPTp2 (Intermittent Preventive Treatment in Pregnancy, dose 2)","legacyLabel":"IPTp2"},{"value":"IPTp3","label":"IPTp3 (Intermittent Preventive Treatment in Pregnancy, dose 3)","legacyLabel":"IPTp3"},{"value":"IPTp4","label":"IPTp4 (Intermittent Preventive Treatment in Pregnancy, dose 4)","legacyLabel":"IPTp4"},{"value":"IPTp5 or more","label":"IPTp5 (Intermittent Preventive Treatment in Pregnancy, dose 5) or more","legacyLabel":"IPTp5 or more"}],"srhTT":[{"value":"Not recorded","label":"Not recorded","legacyLabel":"Not recorded"},{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"},{"value":"TT1","label":"TT1 (Tetanus Toxoid, dose 1)","legacyLabel":"TT1"},{"value":"TT2","label":"TT2 (Tetanus Toxoid, dose 2)","legacyLabel":"TT2"},{"value":"TT3","label":"TT3 (Tetanus Toxoid, dose 3)","legacyLabel":"TT3"},{"value":"TT4","label":"TT4 (Tetanus Toxoid, dose 4)","legacyLabel":"TT4"},{"value":"TT5","label":"TT5 (Tetanus Toxoid, dose 5)","legacyLabel":"TT5"},{"value":"Fully vaccinated","label":"Fully vaccinated","legacyLabel":"Fully vaccinated"}],"srhTTDose":[{"value":"Not recorded","label":"Not recorded","legacyLabel":"Not recorded"},{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"},{"value":"1st dose vaccinated","label":"1st dose vaccinated","legacyLabel":"1st dose vaccinated"},{"value":"2nd dose vaccinated","label":"2nd dose vaccinated","legacyLabel":"2nd dose vaccinated"},{"value":"Fully vaccinated","label":"Fully vaccinated","legacyLabel":"Fully vaccinated"}],"srhFpClient":[{"value":"New client","label":"New client","legacyLabel":"New client"},{"value":"Returning client (refill)","label":"Returning client (refill)","legacyLabel":"Returning client (refill)"},{"value":"Other / not documented","label":"Other / not documented","legacyLabel":"Other / not documented"}],"srhFpMethod":[{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"},{"value":"Combined oral contraceptive pills-new","label":"Combined oral contraceptive pills-new","legacyLabel":"Combined oral contraceptive pills-new"},{"value":"Combined oral contraceptive pills-revisit","label":"Combined oral contraceptive pills-revisit","legacyLabel":"Combined oral contraceptive pills-revisit"},{"value":"Progestin only oral contraceptive pills-new","label":"Progestin only oral contraceptive pills-new","legacyLabel":"Progestin only oral contraceptive pills-new"},{"value":"Progestin only oral contraceptive pills-revisit","label":"Progestin only oral contraceptive pills-revisit","legacyLabel":"Progestin only oral contraceptive pills-revisit"},{"value":"Emergency contraception-new","label":"Emergency contraception-new","legacyLabel":"Emergency contraception-new"},{"value":"Emergency contraception-revisit","label":"Emergency contraception-revisit","legacyLabel":"Emergency contraception-revisit"},{"value":"Injectable-new","label":"Injectable-new","legacyLabel":"Injectable-new"},{"value":"Injectable-revisit","label":"Injectable-revisit","legacyLabel":"Injectable-revisit"},{"value":"Implant-Insertion","label":"Implant-Insertion","legacyLabel":"Implant-Insertion"},{"value":"Implant-Removal","label":"Implant-Removal","legacyLabel":"Implant-Removal"},{"value":"General IUD insertion","label":"General IUD (Intrauterine Device) insertion","legacyLabel":"General IUD insertion"},{"value":"IUD Removal","label":"IUD (Intrauterine Device) Removal","legacyLabel":"IUD Removal"},{"value":"Condom-new","label":"Condom-new","legacyLabel":"Condom-new"},{"value":"Condom-revisit","label":"Condom-revisit","legacyLabel":"Condom-revisit"},{"value":"Other","label":"Other","legacyLabel":"Other"}],"srhFpTiming":[{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"},{"value":"PP10","label":"PP10 (Postplacental insertion within 10 minutes of placental delivery)","legacyLabel":"PP10"},{"value":"PPCS","label":"PPCS (Postplacental insertion during Caesarean Section)","legacyLabel":"PPCS"},{"value":"PP48","label":"PP48 (Insertion after the postplacental period but within 48 hours of delivery)","legacyLabel":"PP48"},{"value":"IUD Removal","label":"IUD (Intrauterine Device) Removal","legacyLabel":"IUD Removal"}],"srhMaternalComplication":[{"value":"None","label":"None","legacyLabel":"None"},{"value":"Postpartum haemorrhage","label":"Postpartum haemorrhage","legacyLabel":"Postpartum haemorrhage"},{"value":"Prolonged labour","label":"Prolonged labour","legacyLabel":"Prolonged labour"},{"value":"Uterine rupture","label":"Uterine rupture","legacyLabel":"Uterine rupture"},{"value":"Severe infection","label":"Severe infection","legacyLabel":"Severe infection"},{"value":"Pre-eclampsia/eclampsia","label":"Pre-eclampsia/eclampsia","legacyLabel":"Pre-eclampsia/eclampsia"},{"value":"Ectopic pregnancy","label":"Ectopic pregnancy","legacyLabel":"Ectopic pregnancy"},{"value":"Other","label":"Other","legacyLabel":"Other"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhMaternalOutcome":[{"value":"Discharge (recovered)","label":"Discharge (recovered)","legacyLabel":"Discharge (recovered)"},{"value":"Referred","label":"Referred","legacyLabel":"Referred"},{"value":"Maternal death","label":"Maternal death","legacyLabel":"Maternal death"},{"value":"Discharged against medical advice","label":"Discharged against medical advice","legacyLabel":"Discharged against medical advice"},{"value":"Still receiving care","label":"Still receiving care","legacyLabel":"Still receiving care"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhBirthOutcome":[{"value":"Livebirth (single)","label":"Livebirth (single)","legacyLabel":"Livebirth (single)"},{"value":"Livebirth (twins)","label":"Livebirth (twins)","legacyLabel":"Livebirth (twins)"},{"value":"Stillbirth (single)","label":"Stillbirth (single)","legacyLabel":"Stillbirth (single)"},{"value":"Stillbirth (twins)","label":"Stillbirth (twins)","legacyLabel":"Stillbirth (twins)"},{"value":"Mixed twin outcome","label":"Mixed twin outcome","legacyLabel":"Mixed twin outcome"},{"value":"Other / unknown","label":"Other / unknown","legacyLabel":"Other / unknown"}],"srhNewbornComplication":[{"value":"None","label":"None","legacyLabel":"None"},{"value":"Birth asphyxia","label":"Birth asphyxia","legacyLabel":"Birth asphyxia"},{"value":"Delayed crying","label":"Delayed crying","legacyLabel":"Delayed crying"},{"value":"Other","label":"Other","legacyLabel":"Other"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhNewbornOutcome":[{"value":"Discharge (recovered)","label":"Discharge (recovered)","legacyLabel":"Discharge (recovered)"},{"value":"Referred","label":"Referred","legacyLabel":"Referred"},{"value":"Discharged against medical advice","label":"Discharged against medical advice","legacyLabel":"Discharged against medical advice"},{"value":"Newborn death","label":"Newborn death","legacyLabel":"Newborn death"},{"value":"Still receiving care","label":"Still receiving care","legacyLabel":"Still receiving care"},{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhBabySex":[{"value":"Male","label":"Male","legacyLabel":"Male"},{"value":"Female","label":"Female","legacyLabel":"Female"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhTwinStatus":[{"value":"Livebirth","label":"Livebirth","legacyLabel":"Livebirth"},{"value":"Stillbirth","label":"Stillbirth","legacyLabel":"Stillbirth"}],"srhPacMode":[{"value":"MVA","label":"MVA (Manual Vacuum Aspiration)","legacyLabel":"MVA"},{"value":"D&C","label":"D&C (Dilatation and Curettage)","legacyLabel":"D&C"},{"value":"Misoprostol","label":"Misoprostol","legacyLabel":"Misoprostol"},{"value":"No need for removal","label":"No need for removal","legacyLabel":"No need for removal"},{"value":"Other","label":"Other","legacyLabel":"Other"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhPacComplication":[{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"},{"value":"Haemorrhage","label":"Haemorrhage","legacyLabel":"Haemorrhage"},{"value":"Septicaemia","label":"Septicaemia","legacyLabel":"Septicaemia"},{"value":"Shock","label":"Shock","legacyLabel":"Shock"},{"value":"Cervical lacerations","label":"Cervical lacerations","legacyLabel":"Cervical lacerations"},{"value":"Vaginal lacerations","label":"Vaginal lacerations","legacyLabel":"Vaginal lacerations"},{"value":"Uterine perforation","label":"Uterine perforation","legacyLabel":"Uterine perforation"},{"value":"Other","label":"Other","legacyLabel":"Other"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhContraception":[{"value":"Not applicable","label":"Not applicable","legacyLabel":"Not applicable"},{"value":"Oral contraceptive pills","label":"Oral contraceptive pills","legacyLabel":"Oral contraceptive pills"},{"value":"Injectable","label":"Injectable","legacyLabel":"Injectable"},{"value":"Implant","label":"Implant","legacyLabel":"Implant"},{"value":"IUD","label":"IUD (Intrauterine Device)","legacyLabel":"IUD"},{"value":"Tubal ligation","label":"Tubal ligation","legacyLabel":"Tubal ligation"},{"value":"No method accepted","label":"No method accepted","legacyLabel":"No method accepted"},{"value":"Condoms","label":"Condoms","legacyLabel":"Condoms"},{"value":"Other","label":"Other","legacyLabel":"Other"}],"srhColor":[{"value":"Red","label":"Red","legacyLabel":"Red"},{"value":"Yellow","label":"Yellow","legacyLabel":"Yellow"},{"value":"Green","label":"Green","legacyLabel":"Green"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhPresentation":[{"value":"Cephalic","label":"Cephalic","legacyLabel":"Cephalic"},{"value":"Breech","label":"Breech","legacyLabel":"Breech"},{"value":"Shoulder / other","label":"Shoulder / other","legacyLabel":"Shoulder / other"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhLie":[{"value":"Longitudinal","label":"Longitudinal","legacyLabel":"Longitudinal"},{"value":"Transverse","label":"Transverse","legacyLabel":"Transverse"},{"value":"Oblique","label":"Oblique","legacyLabel":"Oblique"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"srhGVisit":[{"value":"First visit","label":"First visit","legacyLabel":"First visit"},{"value":"Follow-up","label":"Follow-up","legacyLabel":"Follow-up"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"epiBeneficiary":[{"value":"Child Immunization","label":"Child Immunization","legacyLabel":"Child Immunization"},{"value":"Adolescents PLW 15–49 Years","label":"Adolescents PLW (Pregnant and Lactating Women) 15–49 Years","legacyLabel":"Adolescents PLW 15–49 Years"}],"epiScope":[{"value":"Current service only","label":"Current service only","legacyLabel":"Current service only"},{"value":"Verified cumulative vaccination history","label":"Verified cumulative vaccination history","legacyLabel":"Verified cumulative vaccination history"}],"epiMode":[{"value":"Mark received doses only (unselected = not received)","label":"Mark received doses only (unselected = not received)","legacyLabel":"Mark received doses only (unselected = not received)"},{"value":"Record each documented status (blank = unknown)","label":"Record each documented status (blank = unknown)","legacyLabel":"Record each documented status (blank = unknown)"}],"epiCode":[{"value":"1","label":"1 — Received","legacyLabel":"1 — Received"},{"value":"0","label":"0 — Not received","legacyLabel":"0 — Not received"},{"value":"N/A","label":"N/A — Not applicable","legacyLabel":"N/A — Not applicable"}],"epiScreen":[{"value":"1","label":"1 — Performed","legacyLabel":"1 — Performed"},{"value":"0","label":"0 — Not performed","legacyLabel":"0 — Not performed"},{"value":"N/A","label":"N/A — Not applicable","legacyLabel":"N/A — Not applicable"}],"epiBirthReg":[{"value":"Yes","label":"Yes","legacyLabel":"Yes"},{"value":"No","label":"No","legacyLabel":"No"},{"value":"Unknown","label":"Unknown","legacyLabel":"Unknown"}],"epiNonVaccination":[{"value":"No vaccination given","label":"No vaccination given","legacyLabel":"No vaccination given"},{"value":"Partially vaccinated / some doses not given","label":"Partially vaccinated / some doses not given","legacyLabel":"Partially vaccinated / some doses not given"},{"value":"Other / not documented","label":"Other / not documented","legacyLabel":"Other / not documented"}],"labBloodGroup":[{"value":"A+ (A positive)","label":"A+ (A positive)","legacyLabel":"A+ (A positive)"},{"value":"A− (A negative)","label":"A− (A negative)","legacyLabel":"A− (A negative)"},{"value":"B+ (B positive)","label":"B+ (B positive)","legacyLabel":"B+ (B positive)"},{"value":"B− (B negative)","label":"B− (B negative)","legacyLabel":"B− (B negative)"},{"value":"AB+ (AB positive)","label":"AB+ (AB positive)","legacyLabel":"AB+ (AB positive)"},{"value":"AB− (AB negative)","label":"AB− (AB negative)","legacyLabel":"AB− (AB negative)"},{"value":"O+ (O positive)","label":"O+ (O positive)","legacyLabel":"O+ (O positive)"},{"value":"O− (O negative)","label":"O− (O negative)","legacyLabel":"O− (O negative)"},{"value":"Not mentioned","label":"Not mentioned","legacyLabel":"Not mentioned"}],"labCompatibility":[{"value":"Yes","label":"Yes","legacyLabel":"Yes"},{"value":"No","label":"No","legacyLabel":"No"},{"value":"Not documented","label":"Not documented","legacyLabel":"Not documented"}],"labComponent":[{"value":"Whole blood","label":"Whole blood","legacyLabel":"Whole blood"},{"value":"Red blood cells / packed red cells","label":"Red blood cells / packed red cells","legacyLabel":"Red blood cells / packed red cells"},{"value":"Platelets","label":"Platelets","legacyLabel":"Platelets"},{"value":"Fresh frozen plasma","label":"Fresh frozen plasma","legacyLabel":"Fresh frozen plasma"},{"value":"Cryoprecipitate","label":"Cryoprecipitate","legacyLabel":"Cryoprecipitate"},{"value":"Other","label":"Other","legacyLabel":"Other"},{"value":"Not documented","label":"Not documented","legacyLabel":"Not documented"}],"labWard":[{"value":"IPD","label":"IPD (Inpatient Department)","legacyLabel":"IPD"},{"value":"Emergency Unit","label":"Emergency Unit","legacyLabel":"Emergency Unit"},{"value":"OPD","label":"OPD (Outpatient Department)","legacyLabel":"OPD"},{"value":"SCANU","label":"SCANU (Special Care Newborn Unit)","legacyLabel":"SCANU"},{"value":"Maternity","label":"Maternity","legacyLabel":"Maternity"},{"value":"OT","label":"OT (Operation Theatre)","legacyLabel":"OT"},{"value":"Other","label":"Other","legacyLabel":"Other"},{"value":"Not documented","label":"Not documented","legacyLabel":"Not documented"}],"cvdNonlabMethod":[{"value":"WHO South Asia 2019 non-lab","label":"WHO (World Health Organization) South Asia 2019 non-lab","legacyLabel":"WHO South Asia 2019 non-lab"},{"value":"Recorded clinical assessment","label":"Recorded clinical assessment","legacyLabel":"Recorded clinical assessment"},{"value":"Not assessed","label":"Not assessed","legacyLabel":"Not assessed"}],"cvdSingleMethod":[{"value":"WHO South Asia 2019 non-lab","label":"WHO (World Health Organization) South Asia 2019 non-lab","legacyLabel":"WHO South Asia 2019 non-lab"},{"value":"WHO South Asia 2019 lab","label":"WHO (World Health Organization) South Asia 2019 lab","legacyLabel":"WHO South Asia 2019 lab"},{"value":"Recorded clinical assessment","label":"Recorded clinical assessment","legacyLabel":"Recorded clinical assessment"},{"value":"Not assessed","label":"Not assessed","legacyLabel":"Not assessed"}],"cvdBothMethod":[{"value":"WHO South Asia 2019 non-lab","label":"WHO (World Health Organization) South Asia 2019 non-lab","legacyLabel":"WHO South Asia 2019 non-lab"},{"value":"WHO South Asia 2019 lab","label":"WHO (World Health Organization) South Asia 2019 lab","legacyLabel":"WHO South Asia 2019 lab"},{"value":"WHO South Asia 2019 both","label":"WHO (World Health Organization) South Asia 2019 both","legacyLabel":"WHO South Asia 2019 both"},{"value":"Recorded clinical assessment","label":"Recorded clinical assessment","legacyLabel":"Recorded clinical assessment"},{"value":"Not assessed","label":"Not assessed","legacyLabel":"Not assessed"}]}};

// Presentation only. Values, field IDs, sheet headers and register keys are never
// expanded in storage. Context-specific labels are based on source coding guides.
const dataverseAbbreviations = Object.freeze({
 'CIMAMI':'Community Management of At-risk Mothers and Infants under six months of age',
 'CMAMI':'Community Management of At-risk Mothers and Infants under six months of age',
 'C-MAMI':'Community Management of At-risk Mothers and Infants under six months of age',
 'IYCF-E':'Infant and Young Child Feeding in Emergencies','IYCF':'Infant and Young Child Feeding',
 'IPTp-SP':'Intermittent Preventive Treatment in Pregnancy with Sulfadoxine-Pyrimethamine',
 'IPTp':'Intermittent Preventive Treatment in Pregnancy',
 'IPTp1':'Intermittent Preventive Treatment in Pregnancy, dose 1','IPTp2':'Intermittent Preventive Treatment in Pregnancy, dose 2',
 'IPTp3':'Intermittent Preventive Treatment in Pregnancy, dose 3','IPTp4':'Intermittent Preventive Treatment in Pregnancy, dose 4','IPTp5':'Intermittent Preventive Treatment in Pregnancy, dose 5',
 'TT/Td':'Tetanus Toxoid / Tetanus and Diphtheria Vaccine','TT':'Tetanus Toxoid','Td':'Tetanus and Diphtheria Vaccine',
 'TT1':'Tetanus Toxoid, dose 1','TT2':'Tetanus Toxoid, dose 2','TT3':'Tetanus Toxoid, dose 3','TT4':'Tetanus Toxoid, dose 4','TT5':'Tetanus Toxoid, dose 5',
 'MR2':'Measles–Rubella Vaccine, dose 2','MR1':'Measles–Rubella Vaccine, dose 1',
 'MR':'Measles–Rubella Vaccine','BCG':'Bacillus Calmette–Guérin Vaccine','PCV':'Pneumococcal Conjugate Vaccine',
 'OPV':'Oral Poliovirus Vaccine','fIPV':'Fractional-dose Inactivated Poliovirus Vaccine','IPV-F':'Fractional-dose Inactivated Poliovirus Vaccine','EPI':'Expanded Programme on Immunization',
 'CBE':'Clinical Breast Examination','VIA':'Visual Inspection with Acetic Acid','PLW':'Pregnant and Lactating Women',
 'ANC':'Antenatal Care','PNC':'Postnatal Care','FP':'Family Planning','PAC':'Post-abortion Care','ASRH':'Adolescent Sexual and Reproductive Health',
 'SRH':'Sexual and Reproductive Health','SRHR':'Sexual and Reproductive Health and Rights','GBV':'Gender-Based Violence',
 'SVD':'Spontaneous Vaginal Delivery','AVD':'Assisted Vaginal Delivery','NVD':'Normal Vaginal Delivery',
 'PMTCT':'Prevention of Mother-to-Child Transmission','HBsAg':'Hepatitis B Surface Antigen','HBV':'Hepatitis B Virus','HCV':'Hepatitis C Virus',
 'HIV':'Human Immunodeficiency Virus','PEP':'Post-exposure Prophylaxis','STI':'Sexually Transmitted Infection','STIs':'Sexually Transmitted Infections',
 'ITN':'Insecticide-Treated Net','CDK':'Clean Delivery Kit','LMP':'Last Menstrual Period','EDD':'Estimated Date of Delivery',
 'IUD':'Intrauterine Device','MVA':'Manual Vacuum Aspiration','D&C':'Dilatation and Curettage',
 'PP10':'Postplacental insertion within 10 minutes of placental delivery',
 'PPCS':'Postplacental insertion during Caesarean Section',
 'PP48':'Insertion after the postplacental period but within 48 hours of delivery',
 'Hep-C':'Hepatitis C','Lab':'Laboratory','OPD':'Outpatient Department','IPD':'Inpatient Department','ER':'Emergency Room','ECG':'Electrocardiography','OT':'Operation Theatre',
 'SCANU':'Special Care Newborn Unit','USG':'Ultrasonography','CHW':'Community Health Worker','MHPSS':'Mental Health and Psychosocial Support',
 'NCD':'Noncommunicable Disease','NCDs':'Noncommunicable Diseases','CVD':'Cardiovascular Disease','COPD':'Chronic Obstructive Pulmonary Disease','DM':'Diabetes Mellitus','HTN':'Hypertension',
 'BP':'Blood Pressure','RR':'Respiratory Rate','PR':'Pulse Rate','RBS':'Random Blood Sugar','Hb':'Haemoglobin','BMI':'Body Mass Index','MUAC':'Mid-Upper Arm Circumference','WHZ':'Weight-for-Height Z-score',
 'RDT':'Rapid Diagnostic Test','URTI':'Upper Respiratory Tract Infection','LRTI':'Lower Respiratory Tract Infection','PUD':'Peptic Ulcer Disease',
 'SAM':'Severe Acute Malnutrition','MAM':'Moderate Acute Malnutrition','AIDS':'Acquired Immunodeficiency Syndrome','COVID-19':'Coronavirus Disease 2019',
 'RHU':'Refugee Health Unit','INF':'Integrated Nutrition Facility','PWD':'Persons with Disabilities','GDP':'Gender Diverse Population',
 'FCN':'Family Count Number','NID':'National Identity','MOHA':'Ministry of Home Affairs','MoHA':'Ministry of Home Affairs',
 'ProGres ID':'Profile Global Registration System identifier','Progress ID':'Profile Global Registration System identifier','proGres ID':'Profile Global Registration System identifier','ProGres':'Profile Global Registration System','proGres':'Profile Global Registration System',
 'DOB':'Date of Birth','ID':'Identification','NC':'New Consultation','FC':'Follow-up Consultation','RC':'Rohingya Community','HC':'Host Community','NM':'Not Mentioned','N/A':'Not Applicable','F/U':'Follow-up',
 'EWRS':'Early Warning, Alert and Response System (standard acronym EWARS)','EWARS':'Early Warning, Alert and Response System',
 'WHO':'World Health Organization','PHD':'Partners in Health and Development','SCI':'Save the Children International','PHCC':'Primary Health Care Centre','MCH':'Mother and Child Hospital',
 'Admin':'Administration','Log':'Logistics','Sr.':'Senior','HR':'Human Resources','MIS':'Management Information System','MEAL':'Monitoring, Evaluation, Accountability and Learning','IPC':'Infection Prevention and Control',
 'DQA':'Data Quality Assurance','QR':'Quick Response','CSV':'Comma-Separated Values','TSV':'Tab-Separated Values','PDF':'Portable Document Format','PNG':'Portable Network Graphics','URL':'Uniform Resource Locator','JPEG':'Joint Photographic Experts Group','DOCX':'Office Open XML Word document','PPTX':'Office Open XML PowerPoint presentation','XLSX':'Office Open XML spreadsheet',
 'IV':'Intravenous','IU':'International Units','ORS':'Oral Rehydration Salts','ESR':'Erythrocyte Sedimentation Rate','CRP':'C-Reactive Protein','TSH':'Thyroid-Stimulating Hormone','HDL':'High-Density Lipoprotein',
 'SGOT':'Serum Glutamic-Oxaloacetic Transaminase','SGPT':'Serum Glutamic-Pyruvic Transaminase','PPE':'Personal Protective Equipment','EDTA':'Ethylenediaminetetraacetic Acid','CPR':'Cardiopulmonary Resuscitation',
 'COC':'Combined Oral Contraceptive','POP':'Progestin-Only Pill','RBC':'Red Blood Cells','ATV':'Atazanavir','LPV':'Lopinavir','PGA':'Polyglycolic Acid','CPDA-1':'Citrate Phosphate Dextrose Adenine-1','UOM':'Unit of Measure',
 'mmHg':'millimetres of mercury','mmol/L':'millimoles per litre','mg/dL':'milligrams per decilitre','g/dL':'grams per decilitre','g/L':'grams per litre','kg/m²':'kilograms per square metre'
});
const dataverseAbbreviationPattern = new RegExp('(^|[^\\p{L}\\p{N}])('+Object.keys(dataverseAbbreviations).sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')).join('|')+')(?=$|[^\\p{L}\\p{N}])','gu');
function expandDataverseAbbreviations(value){
 const text=String(value??'');
 return text.replace(dataverseAbbreviationPattern,(whole,prefix,code,offset)=>{
   const full=dataverseAbbreviations[code];
   // Already expanded labels (either order) are not duplicated. Do not expand
   // an abbreviation embedded in a product/model code.
   if(text.toLocaleLowerCase().includes(full.toLocaleLowerCase()))return whole;
   const shown=['CMAMI','CIMAMI'].includes(code)?'C-MAMI':code==='EWRS'?'EWARS':code==='Progress ID'?'proGres ID':code;
   const expansion=code==='EWRS'?'Early Warning, Alert and Response System; source label EWRS':full;
   return prefix+shown+' ('+expansion+')';
 }).replace(/\(([^()]+) \(([^()]+)\)\)/g,'$1 ($2)').replace(/\(([^()]*)\(([^()]*)\)([^()]+)\)/g,'— $1($2)$3');
}
function dataverseRegisterTitle(register){return register.displayTitle||register.title;}
function dataverseRegisterTab(register){return register.displayTab||register.tab;}
function dataverseOptionLabel(option){return option?.label||option?.value||'';}

// Apply only to static form chrome, before any user records or user-defined
// questions are rendered. Explicit option values survive display changes.
function expandStaticDataverseLabels(root){
 if(!root||typeof document==='undefined')return;
 for(const option of root.querySelectorAll('option')){
   const old=option.textContent,expanded=expandDataverseAbbreviations(old);
   if(old!==expanded){const value=option.value;option.value=value;option.textContent=expanded;}
 }
 const seen=new Set();
 for(const element of root.querySelectorAll('label,legend,h1,h2,h3,h4,button,summary,th,.optional')){
   const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
   while(walker.nextNode()){
     const node=walker.currentNode;
     if(seen.has(node)||node.parentElement.closest('option,textarea,script,style,[contenteditable]'))continue;
     seen.add(node);node.nodeValue=expandDataverseAbbreviations(node.nodeValue);
   }
 }
 for(const element of root.querySelectorAll('[placeholder],[aria-label],[title]')){
   for(const name of ['placeholder','aria-label','title'])if(element.hasAttribute(name))element.setAttribute(name,expandDataverseAbbreviations(element.getAttribute(name)));
 }
}

// Numeric risk values transcribed from WHO South Asia 2019 risk charts, pages 1–2.
// https://www.who.int/docs/default-source/cardiovascular-diseases/south-asia.pdf
// Age groups 70–74 down to 40–44; SBP high→low; four sex/smoking groups.
const WHO_SOUTH_ASIA_2019 = {"labNoDm":[[22,24,27,30,33,28,31,34,37,41,18,19,20,21,22,25,26,28,29,30],[18,20,23,25,28,23,26,28,31,35,15,16,17,18,19,21,22,24,25,26],[15,17,19,21,23,19,21,24,27,29,13,14,14,15,16,18,19,20,21,22],[13,14,16,17,19,16,18,20,22,25,11,12,12,13,13,15,16,17,18,19],[10,12,13,14,16,13,15,17,18,21,9,10,10,11,11,13,14,14,15,16],[17,19,21,24,27,23,26,29,32,36,14,15,16,17,18,21,22,23,25,27],[14,16,18,20,22,19,21,24,27,30,12,12,13,14,15,17,19,20,21,22],[11,13,14,16,18,16,17,20,22,25,10,10,11,12,12,15,16,17,18,19],[9,10,12,13,15,13,14,16,18,20,8,8,9,10,10,12,13,14,15,16],[8,8,9,11,12,10,12,13,15,17,7,7,7,8,8,10,11,11,12,13],[13,15,17,19,22,19,22,24,28,32,11,11,12,13,14,17,19,20,21,23],[11,12,14,15,18,15,17,20,23,26,9,9,10,11,12,14,15,16,18,19],[9,10,11,12,14,12,14,16,18,21,7,8,8,9,9,12,13,14,15,16],[7,8,9,10,11,10,11,13,15,17,6,6,7,7,8,10,10,11,12,13],[5,6,7,8,9,8,9,10,12,14,5,5,5,6,6,8,8,9,10,11],[10,12,13,15,18,16,18,21,24,27,8,9,9,10,11,14,16,17,18,20],[8,9,11,12,14,12,14,16,19,22,7,7,8,8,9,12,13,14,15,16],[6,7,8,9,11,10,11,13,15,18,5,6,6,7,7,9,10,11,12,13],[5,6,6,7,9,8,9,10,12,14,4,4,5,5,6,7,8,9,10,11],[4,4,5,6,7,6,7,8,9,11,3,4,4,4,5,6,6,7,8,9],[8,9,11,12,14,13,15,17,20,24,6,7,7,8,9,12,13,14,16,17],[6,7,8,9,11,10,12,14,16,19,5,5,6,6,7,9,10,11,13,14],[5,5,6,7,9,8,9,10,12,15,4,4,5,5,5,7,8,9,10,11],[4,4,5,6,7,6,7,8,9,11,3,3,4,4,4,6,6,7,8,9],[3,3,4,4,5,5,5,6,7,9,2,3,3,3,3,5,5,6,6,7],[6,7,8,10,11,11,13,15,17,21,5,5,6,6,7,10,11,12,13,15],[5,5,6,7,9,8,9,11,13,16,4,4,4,5,5,8,8,9,10,12],[4,4,5,6,7,6,7,8,10,12,3,3,3,4,4,6,7,7,8,9],[3,3,4,4,5,5,5,6,8,9,2,2,3,3,3,5,5,6,6,7],[2,2,3,3,4,3,4,5,6,7,2,2,2,2,2,3,4,4,5,6],[5,6,7,8,9,9,10,12,15,18,4,4,4,5,6,8,9,10,11,13],[4,4,5,6,7,7,8,9,11,13,3,3,3,4,4,6,7,8,9,10],[3,3,4,4,5,5,6,7,8,10,2,2,3,3,3,5,5,6,7,8],[2,2,3,3,4,4,4,5,6,8,2,2,2,2,2,3,4,4,5,6],[1,2,2,2,3,3,3,4,5,6,1,1,1,2,2,3,3,3,4,5]],"labDm":[[30,33,36,40,44,37,41,45,50,54,27,28,29,31,33,36,38,40,42,44],[25,28,31,34,38,32,35,39,43,47,23,24,25,27,28,31,33,35,36,38],[21,23,26,29,32,27,30,33,36,40,20,21,22,23,24,27,28,30,31,33],[18,19,22,24,27,22,25,28,31,34,17,17,18,19,20,23,24,26,27,28],[15,16,18,20,23,19,21,23,26,29,14,15,16,16,17,20,21,22,23,24],[25,28,31,35,39,33,37,41,45,51,22,23,25,26,28,32,34,36,39,41],[20,23,26,29,32,27,31,34,38,43,18,20,21,22,24,28,29,31,33,35],[17,19,21,24,27,23,25,29,32,36,15,16,17,19,20,23,25,26,28,30],[14,15,17,20,22,19,21,24,27,30,13,14,15,16,17,20,21,22,24,25],[11,12,14,16,18,15,17,19,22,25,11,11,12,13,14,16,17,19,20,21],[20,23,26,30,34,29,33,37,42,47,18,19,21,22,24,29,31,33,36,38],[16,19,21,24,28,24,27,30,35,39,15,16,17,18,20,24,26,28,30,32],[13,15,17,20,22,19,22,25,28,32,12,13,14,15,16,20,21,23,25,27],[11,12,14,16,18,15,18,20,23,27,10,11,12,12,13,16,18,19,21,23],[8,10,11,13,15,12,14,16,19,22,8,9,9,10,11,14,15,16,17,19],[17,19,22,25,29,25,29,33,38,44,15,16,17,19,20,26,28,30,33,36],[13,15,17,20,23,20,23,27,31,36,12,13,14,15,17,21,23,25,27,30],[10,12,14,16,19,16,19,21,25,29,10,10,11,12,13,17,19,20,22,25],[8,9,11,13,15,13,15,17,20,23,8,8,9,10,11,14,15,17,18,20],[6,7,8,10,12,10,12,13,16,19,6,7,7,8,9,11,12,13,15,16],[14,16,18,21,25,22,26,30,35,40,12,13,14,16,17,23,25,27,30,33],[11,12,14,17,20,18,20,24,28,32,10,10,11,13,14,18,20,22,25,27],[8,10,11,13,15,14,16,18,22,26,7,8,9,10,11,15,16,18,20,22],[6,7,9,10,12,11,12,14,17,20,6,6,7,8,9,12,13,14,16,18],[5,6,7,8,9,8,9,11,13,16,5,5,6,6,7,9,10,11,13,14],[12,13,15,18,21,20,23,27,31,37,10,11,12,13,15,20,22,25,28,31],[9,10,12,14,16,15,18,21,25,29,8,8,9,10,12,16,18,20,22,25],[7,8,9,11,13,12,13,16,19,23,6,6,7,8,9,12,14,16,18,20],[5,6,7,8,10,9,10,12,15,18,4,5,6,6,7,10,11,12,14,16],[4,4,5,6,7,7,8,9,11,14,3,4,4,5,5,8,8,10,11,12],[10,11,13,15,18,17,20,24,28,34,8,9,10,11,13,18,20,23,25,29],[7,8,10,11,14,13,15,18,22,27,6,7,8,9,10,14,16,18,20,23],[5,6,7,9,10,10,11,14,17,20,5,5,6,7,7,11,12,14,16,18],[4,5,5,6,8,7,9,10,12,15,3,4,4,5,6,8,9,11,12,14],[3,3,4,5,6,5,6,8,9,12,3,3,3,4,4,6,7,8,9,11]],"nonLab":[[24,26,28,30,32,31,33,35,37,40,21,21,22,23,24,29,30,31,32,33],[20,22,23,25,27,26,28,30,32,34,17,18,19,19,20,25,26,26,27,28],[17,18,19,21,22,22,23,25,27,28,15,15,16,16,17,21,22,22,23,24],[14,15,16,17,18,18,19,21,22,24,12,13,13,14,14,18,18,19,20,20],[11,12,13,14,15,15,16,17,18,20,10,11,11,12,12,15,15,16,17,17],[19,20,22,24,26,26,28,30,33,36,16,17,18,18,19,25,26,27,28,29],[15,17,18,20,22,21,23,25,27,30,13,14,14,15,16,21,21,22,23,24],[12,14,15,16,18,17,19,21,22,25,11,11,12,12,13,17,18,19,19,20],[10,11,12,13,14,14,15,17,18,20,9,9,10,10,11,14,15,15,16,17],[8,9,10,11,12,11,12,14,15,16,7,8,8,8,9,12,12,13,13,14],[15,16,18,20,22,21,24,26,29,32,13,13,14,14,15,21,22,23,24,26],[12,13,14,16,18,17,19,21,24,26,10,11,11,12,12,17,18,19,20,21],[9,10,11,13,14,14,15,17,19,21,8,9,9,9,10,14,15,15,16,17],[7,8,9,10,11,11,12,14,15,17,7,7,7,8,8,11,12,12,13,14],[6,6,7,8,9,9,10,11,12,13,5,5,6,6,6,9,9,10,11,11],[11,13,14,16,18,18,20,23,26,29,10,10,11,11,12,18,19,20,21,22],[9,10,11,13,14,14,16,18,20,23,8,8,9,9,10,14,15,16,17,18],[7,8,9,10,11,11,12,14,16,18,6,6,7,7,7,11,12,13,13,14],[5,6,7,8,9,9,10,11,12,14,5,5,5,6,6,9,9,10,11,11],[4,5,5,6,7,7,7,8,10,11,4,4,4,4,5,7,7,8,8,9],[9,10,11,13,15,15,17,20,22,26,8,8,9,9,10,15,16,17,18,19],[7,8,9,10,11,11,13,15,17,20,6,6,7,7,7,12,13,13,14,15],[5,6,7,8,9,9,10,12,13,15,5,5,5,5,6,9,10,10,11,12],[4,4,5,6,7,7,8,9,10,12,3,4,4,4,4,7,7,8,9,9],[3,3,4,4,5,5,6,7,8,9,3,3,3,3,3,5,6,6,7,7],[7,8,9,11,12,12,14,17,20,23,6,6,7,7,8,13,14,15,16,17],[5,6,7,8,9,9,11,13,15,17,5,5,5,5,6,10,10,11,12,13],[4,4,5,6,7,7,8,9,11,13,3,4,4,4,4,7,8,8,9,10],[3,3,4,4,5,5,6,7,8,10,2,3,3,3,3,6,6,6,7,7],[2,2,3,3,4,4,4,5,6,7,2,2,2,2,2,4,4,5,5,6],[5,6,7,9,10,10,12,14,17,20,5,5,5,6,6,11,12,13,14,15],[4,5,5,6,7,8,9,11,13,15,3,4,4,4,4,8,9,9,10,11],[3,3,4,5,5,5,6,8,9,11,2,3,3,3,3,6,6,7,7,8],[2,2,3,3,4,4,5,6,7,8,2,2,2,2,2,4,5,5,6,6],[2,2,2,2,3,3,3,4,5,6,1,1,1,2,2,3,3,4,4,4]]};

// WHO numeric chart lookup; no interpolation/extrapolation, no treatment decision.
function whoCvdRisk2019({method,age,sex,smoking,sbp,bmi,diabetes,cholesterol,established}) {
  if(!Number.isInteger(age)||age<40||age>74||!['Male','Female'].includes(sex)||
      !['Yes','No'].includes(smoking)||established!=='No'||!Number.isFinite(sbp)||sbp<60||sbp>300)return null;
  let chart,column;
  if(method==='lab'){
    if(!['Yes','No'].includes(diabetes)||!Number.isFinite(cholesterol)||cholesterol<=0||cholesterol>30)return null;
    chart=diabetes==='Yes'?WHO_SOUTH_ASIA_2019.labDm:WHO_SOUTH_ASIA_2019.labNoDm;
    column=cholesterol<4?0:cholesterol<5?1:cholesterol<6?2:cholesterol<7?3:4;
  }else if(method==='nonlab'){
    if(!Number.isFinite(bmi)||bmi<=0||bmi>100)return null;
    chart=WHO_SOUTH_ASIA_2019.nonLab;column=bmi<20?0:bmi<25?1:bmi<30?2:bmi<35?3:4;
  }else return null;
  const band=14-Math.floor(age/5), row=sbp>=180?0:sbp>=160?1:sbp>=140?2:sbp>=120?3:4;
  const group=(sex==='Female'?2:0)+(smoking==='Yes'?1:0);
  return chart[band*5+row][group*5+column];
}
function whoRiskFields(register){
  return register.tab==='OPD'?{nonlab:'c29',bp:'c15'}:
    register.tab==='NCD'?{lab:'c27',nonlab:'c28',bp:'c15'}:
    register.tab==='Hep-C'?{single:'c20',bp:'c13'}:
    register.department==='emergency'?{single:'emergencyCvdRisk',bp:'c15'}:register.srhKind==='observation'?{single:'srhRecordedCvd',bp:'c15'}:null;
}
function whoRiskMode(mode){return ['WHO South Asia 2019 non-lab','WHO South Asia 2019 lab','WHO South Asia 2019 both'].includes(mode);}
function whoRiskAssessment(register,values,errors={}){
  const ids=whoRiskFields(register);if(!ids)return null;
  const mode=values.cvdMethod; if(!whoRiskMode(mode))return null;
  const wantLab=mode.endsWith(' lab')||mode.endsWith(' both'), wantNonlab=mode.endsWith(' non-lab')||mode.endsWith(' both');
  const outputs=[ids.lab,ids.nonlab,ids.single].filter(Boolean), scores={}, issues={};
  const issue=(id,message)=>{issues[id]=message;};
  const a=/^(\d+) (years|months)$/.exec(String(values[register.ageField]||''));
  const age=a?(a[2]==='years'?Number(a[1]):Math.floor(Number(a[1])/12)):NaN;
  const bp=/^(\d{1,3})\s*\/\s*(\d{1,3})$/.exec(String(values[ids.bp]||''));
  const sbp=bp&&Number(bp[1])>Number(bp[2])?Number(bp[1]):NaN;
  const weight=register.tab==='NCD'?Number(values.c43):Number(values.cvdWeightKg);
  const height=register.tab==='NCD'?Number(values.c44):Number(values.cvdHeightCm);
  const bmi=weight>0&&height>0?weight/(height/100)**2:NaN;
  if(!Number.isInteger(age)||age<40||age>74||errors[register.ageField]||errors.dob)issue('cvdMethod','WHO chart applies to confirmed age 40–74 years. Choose Not assessed if ineligible.');
  if(!['Male','Female'].includes(values.c5)||errors.c5)issue('c5','WHO chart requires recorded male or female sex.');
  if(register.srhKind==='observation'&&values.srhCvdEligible!=='Yes')issue('srhCvdEligible','Confirm clinically appropriate adult WHO risk assessment outside pregnancy. Otherwise select Not assessed.');
  if(values.cvdEstablished!=='No')issue('cvdEstablished','WHO primary prevention chart requires confirmed absence of established CVD. Choose Not assessed if ineligible.');
  if(!['Yes','No'].includes(values.cvdSmoking))issue('cvdSmoking','Record current cigarette/tobacco smoking status.');
  if(!Number.isFinite(sbp)||sbp<60||sbp>300||errors[ids.bp])issue(ids.bp,'Enter verified systolic/diastolic BP in mmHg for the WHO chart.');
  if(wantNonlab){
    if(!Number.isFinite(bmi)||bmi<=0||bmi>100||
      (register.tab==='NCD'?(errors.c43||errors.c44):(errors.cvdWeightKg||errors.cvdHeightCm)))
      issue('cvdMethod','Enter verified weight and height for the WHO non-lab calculation.');
    if(!ids.nonlab&&!ids.single)issue('cvdMethod','This register does not support non-lab risk.');
  }
  if(wantLab){
    if(!['Yes','No'].includes(values.cvdDiabetes))issue('cvdDiabetes','Record diagnosed diabetes status.');
    if(!(Number(values.cvdCholesterol)>0)||Number(values.cvdCholesterol)>30||errors.cvdCholesterol)issue('cvdCholesterol','Enter measured total cholesterol in mmol/L.');
    if(!ids.lab&&!ids.single)issue('cvdMethod','This register does not have a lab-based risk field.');
  }
  if(mode.endsWith(' both')&&!(ids.lab&&ids.nonlab))issue('cvdMethod','Select a single chart for this register.');
  if(!Object.keys(issues).length){
    const p={age,sex:values.c5,smoking:values.cvdSmoking,sbp,bmi,diabetes:values.cvdDiabetes,cholesterol:Number(values.cvdCholesterol),established:values.cvdEstablished};
    if(wantLab)scores[ids.lab||ids.single]=whoCvdRisk2019({...p,method:'lab'});
    if(wantNonlab)scores[ids.nonlab||ids.single]=whoCvdRisk2019({...p,method:'nonlab'});
    if(Object.values(scores).some(x=>x===null))issue('cvdMethod','Required WHO measurements are incomplete or outside the supported range.');
  }
  return {outputs,scores,issues,bmi:Number.isFinite(bmi)?bmi:null,nonlab:wantNonlab,lab:wantLab};
}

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

// DQA and traceability only. Compatibility is recorded from the laboratory;
// blood group alone cannot establish transfusion suitability.
function labUnitKey(v){return String(v||'').trim().replace(/\s+/g,' ').toUpperCase();}
function labIdentifierValid(v){
 return typeof v==='string'&&/^[\p{L}\p{N}][\p{L}\p{N} ._:/+()\-]{0,119}$/u.test(v)&&
 !/^(?:0+|na|n\/a|unknown|none|not mentioned|not documented|null)$/i.test(v)&&
 !/^[+-]?\d+(\.\d+)?e[+-]?\d+$/i.test(v);
}
function labRowValidation(register,input,values,errors,warnings,dobValid,serviceDate,today){
 if(register.department!=='lab')return;
 if(values.labBagNo&&!labIdentifierValid(values.labBagNo))errors.labBagNo='Enter the full unique unit identifier exactly as printed on the label; no placeholders or scientific notation.';
 if(values.labFacilityReg&&!labIdentifierValid(values.labFacilityReg))errors.labFacilityReg='Enter the recorded hospital admission or temporary registration identifier.';
 if(values.ipdAdmissionRef&&!/^[1-9]\d{0,14}$/.test(values.ipdAdmissionRef))errors.ipdAdmissionRef='Enter the saved IPD admission serial (positive whole number).';
 if(values.labBagNo&&values.labFacilityReg&&labUnitKey(values.labBagNo)===labUnitKey(values.labFacilityReg))errors.labFacilityReg='Bag number and patient admission registration number are separate identifiers. Verify both.';
 if(validDate(values.c2)&&values.c2===today&&values.labIssueTime&&/^\d{2}:\d{2}$/.test(values.labIssueTime)&&Date.parse(values.c2+'T'+values.labIssueTime+':00+06:00')>Date.now()+60000)
   errors.labIssueTime='Recorded issue time cannot be in the future (Bangladesh time).';
 const known=v=>v&&v!=='Not mentioned';
 const mismatch=known(values.labBagGroup)&&known(values.labPatientGroup)&&values.labBagGroup!==values.labPatientGroup;
 if(values.labCompatibility==='No'||values.labCompatibility==='Not documented'){
   if(!values.labRemarks)errors.labRemarks='Record the documented discrepancy, missing result or authorised review details; do not invent compatibility.';
   warnings.push('Compatibility is negative or undocumented. This historical register does not authorize issuing or administering blood. Escalate the documented discrepancy under the facility SOP.');
 }
 if(mismatch)warnings.push('Bag and patient blood groups differ. Verify the component, labels and actual laboratory compatibility record. Group difference alone does not determine compatibility.');
 if((values.labBagGroup==='Not mentioned'||values.labPatientGroup==='Not mentioned')&&values.labCompatibility==='Yes'){
   if(!values.labRemarks)errors.labRemarks='Explain the missing blood group documentation or correct the entry.';
   warnings.push('Compatibility is recorded as Yes but a blood group is not documented. Recheck the source, not a calculated result.');
 }
 if(values.labComponent==='Not documented'||values.labWard==='Not documented'){
   if(!values.labRemarks)errors.labRemarks='Document the missing component or ward information.';
   warnings.push('Component or ward is not documented. Verify the issue source for traceability.');
 }
}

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

function ageFromBirth(dob, today, unit) {
  const [year, month, day] = today.split('-').map(Number);
  const [birthYear, birthMonth, birthDay] = dob.split('-').map(Number);
  const months = (year - birthYear) * 12 + month - birthMonth;
  const age = unit === 'years' ? Math.floor(months / 12) : months;
  const matchingMonth = unit === 'months' || month === birthMonth;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return String(age - (matchingMonth && day < Math.min(birthDay, daysInMonth) ? 1 : 0));
}

function birthFromAge(age, today, unit) {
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

function sexOptions(age, unit) {
  if (age === '' || age == null || !/^\d+(?:\.0+)?$/.test(String(age)) ||
      !['years', 'months'].includes(unit)) return [];
  const adult = Number(age) >= (unit === 'years' ? 19 : 228);
  return schema.options.sex.filter(option => (adult ? ['Male', 'Female', 'GDP'] : ['Boy', 'Girl', 'GDP']).includes(option.value));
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
  if (validDob && ['years', 'months'].includes(unit)) {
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
    if (field.when && input[field.when] !== conditionalValue(field)) continue;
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
      if (field.required || (field.when && !field.whenValue)) errors[field.id] = 'This field is required.';
      continue;
    }
    if (value.length > (field.type === 'textarea' ? 2000 : 250)) {
      errors[field.id] = 'This entry is too long.';
    } else if (field.type === 'patientId') {
      values[field.id] = value.toUpperCase();
      if (!patientIdValid(values[field.id])) errors[field.id] = 'Enter a valid Dataverse Patient ID.';
    } else if (field.type === 'select' && !clinicalOptionAllowed(schema.options[field.options],value)) {
      errors[field.id] = 'Choose an option from the list.';
    } else if (field.type === 'number' || field.type === 'age') {
      const number = Number(value);
      const maximumInMonths = field.ageUnit === 'months' ? field.max : 125 * 12;
      const max = field.type === 'age' && unit === 'months' ? maximumInMonths : field.max;
      if (!/^\d+(\.\d+)?$/.test(value) || ((field.type === 'age' || field.integer) && !Number.isInteger(number)) || !Number.isFinite(number) || number < field.min || number > (max ?? 1000000)) {
        errors[field.id] = max === undefined ? 'Enter a valid non-negative number.' : 'Enter a number between ' + field.min + ' and ' + max + '.';
      } else if (field.type === 'age' && !['years', 'months'].includes(unit)) {
        errors[field.id] = 'Select years or months.';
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
      !sexOptions(age, unit).some(option => option.value === values[sexField.id])) {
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

// Shared by the template builder, the browser and Apps Script.
function entryColumns(register) {
  const columns = [];
  const { progress, fcn } = register.clinicalIdentity;
  for (const field of fieldsFor(register)) {
    if (field.fixed || ['serial','calculated'].includes(field.type) || field.id === 'reportingMonth') continue;
    const legacyLabel = field.id === progress ? 'ProGres ID (RC)' : field.id === fcn ? 'FCN (RC)' :
      field.id === 'patientId' ? (register.sensitive?'GBV record reference (optional)':'Existing Patient ID (optional)') :
      field.entryLabel || field.displayLabel || field.label;
    const label=typeof expandDataverseAbbreviations==='function'?expandDataverseAbbreviations(legacyLabel):legacyLabel;
    columns.push({...field, label, legacyLabel, options: field.type === 'select' ? schema.options[field.options] : null});
    if (field.type === 'age' && !field.ageUnit) columns.push({
      type:'select',id:field.id+'unit', label:'Age unit', required:true,
      options:['years','months'].map(value => ({value,label:value}))
    });
    if (field.id === 'childWhz') columns.push({type:'select',id:'measurementPosition',label:'Measurement position',
      options:['length','height'].map(value => ({value,label:value}))});
  }
  return columns.map((field,i) => {
    const suffix=(field.required ? ' *' : field.when ? ' †' : '')+' ['+field.id+']';
    return {...field,header:(i===0?(register.displayTab||register.tab)+' · ':'')+field.label+suffix,
      legacyHeader:(i===0?register.tab+' · ':'')+(field.legacyLabel||field.label)+suffix};
  });
}

// A previous exact header is accepted only when the missing suffix contains new
// CVD input fields. Do not silently remap arbitrary or reordered columns.
function compatibleEntryHeaders(headers,columns){
 return Array.isArray(headers)&&headers.length>0&&headers.length<=columns.length&&headers.every((h,i)=>h===columns[i].header||h===columns[i].legacyHeader)&&columns.slice(headers.length).every(f=>f.cvdExtension);
}
function clinicalKey(value) {
  return String(value ?? '').trim().replace(/\s+/g,' ').toLowerCase();
}

function entryIdentity(register, values) {
  if(register.sensitive)return values.c3?'gbv-code:'+clinicalKey(values.c3):'';
  const mode = values[register.clinicalLocation.community];
  const id = register.clinicalIdentity;
  const type = values[id.hostType];
  const kind = mode === 'RC' ? 'progress' : mode === 'HC' && type === 'NID' ? 'nid' :
    mode === 'HC' && type === 'Birth registration' ? 'birthRegistration' : '';
  const key = kind && clinicalKey(values[id[kind]]);
  return key ? kind + ':' + key : '';
}

function visitSummary(register, values) {
  const fields = fieldsFor(register);
  const name = register.sensitive?fields.find(f=>f.id==='c3'):fields.find(f => /^(patient name|name of patient|name)$/i.test(f.label));
  const sex = fields.find(f => f.options === 'sex');
  const consultation = fields.find(f => f.options === 'consultation');
  const time = fields.find(f => f.type === 'time');
  const gender = values[sex?.id];
  const kind = values[consultation?.id] || values.iycfServiceType || values.ipdAdmissionType || values.srhGVisit;
  return {patient:values.patientId || '', key:entryIdentity(register,values), name:clinicalKey(values[name?.id]),
    sex:gender === 'Boy' ? 'Male' : gender === 'Girl' ? 'Female' : gender || '',
    dob:values.dobSource === 'Reported' ? values.dob : '',
    date:values[register.serviceDateField] || '', time:values[time?.id] || '',
    kind:kind === 'FC' || kind === 'Follow-up' || kind==='Revisit' ? 'follow' : kind === 'NC' || kind === 'New' || kind==='First visit' ? 'new' : 'other',
    ...(register.department==='lab'?{labBagNo:labUnitKey(values.labBagNo),labPatientGroup:values.labPatientGroup||'',labFacilityReg:labUnitKey(values.labFacilityReg),labMonthlySerial:Number(values.labMonthlySerial)||0,ipdAdmissionRef:String(values.ipdAdmissionRef||'')}:{}),
    ...(register.department==='epi'?{epiRegistration:clinicalKey(values.epiRegistration),epiRegistrationDate:values.epiRegistrationDate||'',epiScope:values.epiScope||'',epiReceivedDoses:[...epiChildDoseIds,...epiAdultDoseIds].filter(id=>values[id]==='1')}:{}),
    ...(register.department==='ipd'?{ipdKind:register.ipdKind,ipdAdmissionRef:String(values.ipdAdmissionRef||''),
      ipdExitDate:values.ipdExitDate||'',ipdExitTime:values.ipdExitTime||'',
      ipdObservationOutDate:values.ipdObservationOutDate||'',ipdObservationOutTime:values.ipdObservationOutTime||'',
      ipdReferralKey:values.ipdReferralNumber?JSON.stringify([register.tab,values[register.serviceDateField],clinicalKey(values.ipdReferralFacility||values.ipdReferralDestination),clinicalKey(values.ipdReferralNumber)]):''}:{} ),
    ...(register.srh&&!register.sensitive?{srhEventDate:register.srhKind==='delivery'?values.srhDeliveryDate||values.c2:values.c2,
      srhDeliveryDate:values.srhDeliveryDate||'',srhRefs:Object.fromEntries(Object.keys(srhReferenceRules(register)).filter(k=>values[k]).map(k=>[k,values[k]]))}: {})};
}

function differentIdentity(a,b) {
  return ['name','sex','dob','patient'].some(key => a[key] && b[key] && a[key] !== b[key]) ||
    Boolean(a.key && b.key && a.key.split(':')[0] === b.key.split(':')[0] && a.key !== b.key);
}

function sameVisit(a,b) {
  if(a.labBagNo||b.labBagNo)return Boolean(a.labBagNo&&a.labBagNo===b.labBagNo);
  if (a.date !== b.date || (a.time && b.time && a.time !== b.time)) return false;
  if (a.patient && b.patient) return a.patient === b.patient;
  if (a.key && b.key) return a.key === b.key;
  return a.name && a.name === b.name && a.sex === b.sex && (!a.dob || !b.dob || a.dob === b.dob);
}

// Compatible dates/times, IDs and name fallback without pairwise scans.
// Presence masks enforce sameVisit's precedence: patient > scoped identifier > name/sex/DOB.
function visitMatchIndex(visits) {
  const groups=new Map(),bagCounts=new Map();
  const mask=v=>(v.patient?1:0)|(v.key?2:0);
  const group=(kind,v,m)=>JSON.stringify(kind==='patient'?[kind,v.patient,v.date]:kind==='key'?[kind,v.key,v.date,m]:[kind,v.name,v.sex,v.date,m]);
  const plus=(map,k)=>map.set(k,(map.get(k)||0)+1);
  function add(k,time,dob){
    let b=groups.get(k);if(!b){b={n:0,t:new Map(),d:new Map(),td:new Map()};groups.set(k,b);}
    b.n++;plus(b.t,time);plus(b.d,dob);plus(b.td,JSON.stringify([time,dob]));
  }
  for(const v of visits){
    if(!v)continue;
    if(v.labBagNo){plus(bagCounts,v.labBagNo);continue;}
    const t=v.time||'',d=v.dob||'';
    if(v.patient)add(group('patient',v),t,'');
    if(v.key)add(group('key',v,mask(v)&1),t,'');
    if(v.name)add(group('name',v,mask(v)),t,d);
  }
  function count(k,t,d){
    const b=groups.get(k);if(!b)return 0;
    const get=(m,k)=>m.get(k)||0;
    if(!t&&!d)return b.n;
    if(!d)return get(b.t,t)+get(b.t,'');
    if(!t)return get(b.d,d)+get(b.d,'');
    return get(b.td,JSON.stringify([t,d]))+get(b.td,JSON.stringify([t,'']))+get(b.td,JSON.stringify(['',d]))+get(b.td,JSON.stringify(['','']));
  }
  function matches(v,self=false){
    if(v.labBagNo)return (bagCounts.get(v.labBagNo)||0)>(self?1:0);
    const t=v.time||'',d=v.dob||'',m=mask(v),deduct=self?1:0;
    if(v.patient&&count(group('patient',v),t,'')>deduct)return true;
    if(v.key){
      let n=count(group('key',v,0),t,'');if(!v.patient)n+=count(group('key',v,1),t,'');
      if(n>(self&&!v.patient?1:0))return true;
    }
    if(v.name){
      let n=0;for(let k=0;k<4;k++)if(!(k&m))n+=count(group('name',v,k),t,d);
      if(n>(self&&m===0?1:0))return true;
    }
    return false;
  }
  return {matches};
}

// Check the entire paste before splitting it into requests. Never merge by FCN or name.
function batchRelationships(entries) {
  const conflicts=new Set(),duplicates=new Set(),groups=new Map();
  for(const item of entries){
    const v=item.visit;if(!v)continue;
    for(const key of [v.key&&'key:'+v.key,v.patient&&'patient:'+v.patient]){
      if(!key)continue;let g=groups.get(key);if(!g){g=[];groups.set(key,g);}g.push(item);
    }
  }
  for(const g of groups.values()){
    if(g.length<2)continue;
    for(const field of ['name','sex','dob','patient']){
      const values=new Set(g.map(i=>i.visit[field]).filter(Boolean));
      if(values.size>1)for(const i of g)if(i.visit[field])conflicts.add(i);
    }
    const kinds=new Map();
    for(const i of g){const key=i.visit.key;if(!key)continue;const kind=key.split(':')[0];let set=kinds.get(kind);if(!set){set=new Set();kinds.set(kind,set);}set.add(key);}
    for(const i of g){const key=i.visit.key;if(key&&kinds.get(key.split(':')[0]).size>1)conflicts.add(i);}
  }
  const bags=new Map(),bagConflicts=new Set();
  for(const item of entries){const k=item.visit?.labBagNo;if(k){if(!bags.has(k))bags.set(k,[]);bags.get(k).push(item);}}
  for(const group of bags.values())if(group.length>1)for(const item of group){conflicts.add(item);bagConflicts.add(item);}
  const matches=visitMatchIndex(entries.map(i=>i.visit));
  for(const i of entries)if(i.visit&&matches.matches(i.visit,true))duplicates.add(i);
  return {conflicts,duplicates,bagConflicts};
}

function entryCheck(register, input, today, bulk, columns) {
  const result = checkRecord(register,input,today);
  const {values,errors,warnings} = result;
  const visit = visitSummary(register,values);
  const identity = register.clinicalIdentity;
  const age = register.ageField;
  if (visit.kind === 'follow' && !values.patientId && (visit.key||visit.epiRegistration)) delete errors.patientId; // resolved against earlier visits on the server
  if (bulk) {
    for (const field of (columns || entryColumns(register))) {
      const raw = input[field.id];
      if (!raw || !String(raw).trim()) continue;
      if (field.id === 'measurementPosition' || field.id === age+'unit') continue;
      if (values[field.id] === undefined && !errors[field.id]) {
        errors[field.id] = !srhActiveField(register,field,input)?'This field is inactive for the selected birth or dating status. Clear the value.':field.when ? 'Check the parent answer or clear this inactive field.' :
          'Check the community and identification type or clear this field.';
      }
      if (field.when && !(field.cvdOutput&&whoRiskMode(input.cvdMethod)) && input[field.when] !== conditionalValue(field)) errors[field.id] = 'Clear this field or correct the related answer.';
      if(register.srh&&field.id==='srhGestationWeeks'&&['Recorded LMP','Recorded clinical EDD'].includes(input.srhDateMethod)&&!errors.srhDateMethod&&Number(raw)!==values.srhGestationWeeks)errors.srhGestationWeeks='Reported gestation conflicts with the recorded dating source. Clear weeks to calculate from the date.';
      if (field.id === age && values.dobSource === 'Reported' && Number(raw) !== parseFloat(values[age])) {
        errors[age] = 'Age disagrees with date of birth. Check the unit or leave age blank.';
      }
    }
    if(whoRiskMode(input.cvdMethod)){
      for(const f of fieldsFor(register).filter(f=>f.cvdOutput)){
        const raw=String(input[f.id]??'').trim();
        if(raw&&(!/^\d+(\.\d+)?$/.test(raw)||values[f.id]===''||Number(raw)!==values[f.id]))
          errors[f.id]='Risk value differs from WHO South Asia 2019 chart. Clear the value to calculate automatically.';
      }
    }
    if(register.tab==='IYCF - Pregnant Women'&&input.expectedDelivery&&String(input.pregnancyWeeks??'').trim()&&
      !errors.expectedDelivery&&!errors[register.serviceDateField]&&validDate(values[register.serviceDateField])&&
      (!/^\d+$/.test(String(input.pregnancyWeeks).trim())||Number(input.pregnancyWeeks)!==values.pregnancyWeeks)){
      errors.pregnancyWeeks='Gestational age disagrees with the recorded EDD and service date. Verify the record or leave weeks blank to calculate.';
    }
    if (['OPD','NCD'].includes(register.tab) && input.c14 && input.c13 !== 'Yes' && input.c14 !== 'Not applicable') {
      errors.c14 = 'Check the disability answer.';
    }
    const loc=register.clinicalLocation;
    if (loc&&!values[loc.community] && [...Object.values(loc.host),...Object.values(loc.refugee),...Object.values(identity)].some(id=>input[id])) {
      errors[loc.community]='Select the community to verify the address and identifiers.';
    }
    if (identity.progress&&input[identity.progress] && !visit.key) errors[identity.progress] = 'Choose RC for ProGres ID.';
  }
  for (const id of [identity.progress,identity.nid,identity.birthRegistration,identity.fcn,'patientId']) {
    const value = values[id];
    if (!value) continue;
    if (/^[+-]?\d+(\.\d+)?e[+-]?\d+$/i.test(value) || /^#+$/.test(value)) errors[id] = 'Excel changed this ID. Re-enter it as text from the original source.';
    if (id === identity.progress && (!/^[\p{L}\p{N}][\p{L}\p{N} .\/-]{0,79}$/u.test(value) ||
        /^(unknown|na|n\/a|none|null|nil|not available|0+)$/i.test(value))) errors[id] = 'Enter the full ProGres ID or leave it blank.';
  }
  const bp = fieldsFor(register).find(f=>f.label.startsWith('BP'));
  if (bp && values[bp.id]) {
    const reading = /^(\d{1,3})\s*\/\s*(\d{1,3})$/.exec(values[bp.id]);
    if (!reading || Number(reading[1])<=Number(reading[2])) {
      warnings.push('Verify the blood pressure entry against the source (systolic/diastolic, mmHg).');
    }
  }
  const temp = fieldsFor(register).find(f => f.label === 'Temp');
  if (temp && typeof values[temp.id] === 'number' && (values[temp.id] < 30 || values[temp.id] > 45)) {
    warnings.push('Check temperature ('+values[temp.id]+' °C) and confirm the unit. No conversion has been applied.');
  }
  if (bulk && input[age+'unit'] && !['months','years'].includes(input[age+'unit'])) errors[age+'unit']='Select years or months.';
  if (input.measurementPosition && fieldsFor(register).some(f=>f.id==='childWhz')) {
    if (!['length','height'].includes(input.measurementPosition)) errors.measurementPosition = 'Choose length or height.';
    else if (values.oedema === 'No' && values.childHeight && values.childWeight && values[age]) {
      const z = childWhz(values.childWeight,values.childHeight,values.c5,parseFloat(values[age]),input.measurementPosition);
      if (z === null || Math.abs(z)>5) warnings.push('Check measurement position, weight and length or height before assigning WHZ.');
      else {
        const status = childWhzStatus(z);
        if (bulk && input.childWhz && input.childWhz !== status) errors.childWhz = 'WHZ conflicts with measurements. Verify or clear it to calculate.';
        values.childWhz = status;
      }
    }
  }
  return {values,errors,warnings,visit};
}

const deploymentUrl = "https://script.google.com/macros/s/AKfycbzsTuWs3STQDjAtYZa4SVeYyjeU_ASCrrDClw5F7OjnXkMGZYFOws-bqy3xrc6rlNmZng/exec";
const iycfDeploymentUrl = "https://script.google.com/macros/s/AKfycbwYLHh_rkoLbScOxjN06RJdmHXQih8aPB6OAlulQsseCSVFKAeP1vpqgY_Ejq7yD7mEuw/exec";
// Rules operate on prose locally. Keep replacements narrow so that clinical facts,
// names, units, abbreviations and quoted text are not rewritten by inference.
const grammarRules = [
  [/\b(I) (is|are)\b/gi, '$1 am', 'Use “am” with “I”.'],
  [/^(he|she|it|(?:the|this) (?:patient|child|participant|clinician|photo)) (are|were|have|do)\b/gi,
    (_, subject, verb) => subject + ' ' + ({are:'is', were:'was', have:'has', do:'does'})[verb.toLowerCase()],
    'Use a singular verb for this subject.'],
  [/^(we|they|you|the (?:patients|children|participants|photos)) (is|was|has|does)\b/gi,
    (_, subject, verb) => subject + ' ' + ({is:'are', was:'were', has:'have', does:'do'})[verb.toLowerCase()],
    'Use the verb form that agrees with this subject.'],
  [/^(he|she|it|(?:the|this) (?:patient|child|participant|clinician|photo)) (report|show|need|receive|require)\b/gi,
    '$1 $2s', 'Add “s” to the present-tense verb for this singular subject.'],
  [/\b(I|we|they|you) (?:goes|reports|shows|needs|receives)\b/gi,
    match => match.slice(0, -1).replace(/goe$/i, 'go'), 'Use the base verb with this subject.'],
  [/\b(does|did) (has|goes|went)\b/gi, (_, auxiliary, verb) =>
    auxiliary + ' ' + (verb.toLowerCase() === 'has' ? 'have' : 'go'), 'Use the base verb after “does” or “did”.'],
  [/\b(this|that) (patients|children|participants|photos)\b/gi, (_, word, noun) =>
    (word.toLowerCase() === 'this' ? 'these' : 'those') + ' ' + noun, 'Use “these” or “those” before a plural noun.'],
  [/\b(a) (appointment|assessment|example|event|injury|interview|observation|operation|outreach)\b/gi, '$1n $2',
    'Use “an” before this vowel sound.'],
  [/\ban (child|clinic|facility|hospital|patient|photo|referral|service|visit)\b/gi, 'a $1',
    'Use “a” before this consonant sound.'],
  [/\b(could|might|must|should|would) of\b/gi, '$1 have', 'Use “have” after this modal verb.'],
  [/\b(the|and|of|to|with) +\1\b/gi, '$1', 'Remove the repeated word.'],
  [/ +([,!?;])/g, '$1', 'Remove the space before punctuation.'],
  [/([,;!?])(?=[a-zA-Z])/g, '$1 ', 'Add a space after punctuation.'],
  [/(?<=\p{L}) {2,}(?=\p{L})/gu, ' ', 'Use one space between words.']
];

function reviewWritingSentence(sentence) {
  const reasons = [];
  // Skip protected spans when applying language rules, while keeping the exact text.
  const protectedSpan = /("(?:[^"\n])*"|“[^”\n]*”|\b(?:https?:\/\/|www\.)\S+|\S+@\S+|\b\w*[\d_]\w*(?:[./:-]\w+)*)/gu;
  const parts = sentence.split(protectedSpan);
  for (let index = 0; index < parts.length; index += 2) {
    let text = parts[index];
    for (const [pattern, replacement, reason] of grammarRules) {
      const revised = text.replace(pattern, replacement);
      if (revised !== text && !reasons.includes(reason)) reasons.push(reason);
      text = revised;
    }
    parts[index] = text;
  }

  let corrected = parts.join('');
  if (/^[a-z]{2,}\s+[a-z]{2,}\s+[a-z]{2,}/.test(corrected)) {
    corrected = corrected[0].toUpperCase() + corrected.slice(1);
    reasons.push('Start the sentence with a capital letter.');
  }
  return {corrected, reasons};
}

function reviewWritingGrammar(value) {
  const suggestions = [];
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('en', {granularity:'sentence'}) : null;
  for (const paragraph of value.matchAll(/[^\r\n]+/g)) {
    const segments = segmenter ? segmenter.segment(paragraph[0]) : [{index:0, segment:paragraph[0]}];
    const sentenceEdits = [];
    for (const {index, segment} of segments) {
      const original = segment.trim();
      if (!original || !/[a-z]/i.test(original)) continue;
      const {corrected, reasons} = reviewWritingSentence(original);
      if (original === corrected) continue;
      const start = paragraph.index + index + segment.indexOf(original);
      sentenceEdits.push({label:'Use corrected sentence', original, text:corrected, reasons, start, end:start + original.length});
    }
    suggestions.push(...sentenceEdits);
    if (sentenceEdits.length > 1) {
      const start = paragraph.index;
      let text = paragraph[0];
      for (const edit of [...sentenceEdits].reverse()) {
        text = text.slice(0, edit.start - start) + edit.text + text.slice(edit.end - start);
      }
      suggestions.push({label:'Use corrected paragraph', original:paragraph[0], text,
        reasons:[...new Set(sentenceEdits.flatMap(edit => edit.reasons))], start, end:start + paragraph[0].length});
    }
  }
  return suggestions;
}

const writingStarters = {
  general: [],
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
  ward:'Hospital wards and units'
};
const domainNames = new Set(['nutrition','maternal','newborn','familyPlanning','surgery','immunization','transfusion','ncd','emergency','inpatient','disability','hepatitis']);
const primaryWritingTopic = topic => (topic || 'general').split(':')[0];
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
  if (/blood transfusion|\blab\b/.test(s)) return 'transfusion';
  if (/immuni[sz]ation|\bepi\b|vaccin/.test(s)) return 'immunization';
  if (/iycf|nutrition|growth monitoring|cimami/.test(s)) return 'nutrition';
  if (/newborn|neonat/.test(s)) return 'newborn';
  if (/family planning|post.abortion|\bfp\b|\bpac\b|\basrh\b/.test(s)) return 'familyPlanning';
  if (/operation theatre|pre.operat|post.operat|circumcision|\bot\b/.test(s)) return 'surgery';
  if (/maternity|delivery|antenatal|postnatal|\banc\b|\bpnc\b|\bsrh\b/.test(s)) return 'maternal';
  if (/emergency/.test(s)) return 'emergency';
  if (/\bipd\b|inpatient|observation|\becg\b/.test(s)) return 'inpatient';
  if (/\bncd\b|noncommunicable/.test(s)) return 'ncd';
  if (/disabilit|\bpwd\b/.test(s)) return 'disability';
  if (/hepatitis|hep-c/.test(s)) return 'hepatitis';
  return '';
}
function clinicalWritingTopic(field, register={}) {
  if (!['text','textarea','paragraph'].includes(field.type)||field.medicationPicker||field.derivedOnly||field.fixed||field.readOnly||field.options||
      ['numeric','decimal','tel','email'].includes(field.inputMode)) return '';
  const id=field.id||'', label=(field.entryLabel||field.label||field.displayLabel||'').toLowerCase();
  const domain=registerWritingDomain(register);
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
    englishDictionaryRequest = fetch(typeof dataverseEnglishDictionaryUrl === 'string' ? dataverseEnglishDictionaryUrl : 'media/english-words-v1.txt', {credentials: 'omit'})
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
  const frequent = englishDictionary?.byFirstLetter.get(prefix[0]) ?? [];
  collect(contextIndex(topic).words);
  collect(contextualVocabulary.bengali.map(term=>term.toLowerCase()));
  collect(contextIndex('general').words);
  collect(frequent);

  const words = englishDictionary?.alphabetical;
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
    if (englishDictionary) return;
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
      markSpelling(control.value, reviewWritingSpelling(control.value, -1, topic));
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

const spellingAlphabet = 'abcdefghijklmnopqrstuvwxyz';
const spellingVocabulary = new Set(writingWords);
const spellingCache = new Map();

// Bounded Damerau-Levenshtein distance for longer clinical words. The
// comparison operates only on local vocabulary and never changes the input.
function writingEditDistance(a,b,max) {
  if(Math.abs(a.length-b.length)>max)return max+1;
  let older=null, previous=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const current=[i];
    let minimum=i;
    for(let j=1;j<=b.length;j++){
      current[j]=Math.min(current[j-1]+1,previous[j]+1,previous[j-1]+(a[i-1]!==b[j-1]));
      if(older&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])current[j]=Math.min(current[j],older[j-2]+1);
      minimum=Math.min(minimum,current[j]);
    }
    if(minimum>max)return max+1;
    older=previous;previous=current;
  }
  return previous[b.length];
}
function spellingCandidates(word,topic='general') {
  const knownTypo=writingTypos.get(word);
  if(knownTypo)return [knownTypo];
  if(!/^[a-z]{3,42}$/.test(word)||spellingVocabulary.has(word))return null;
  const words=englishDictionary?.alphabetical||[];
  const contains=candidate=>{
    let low=0,high=words.length;
    while(low<high){const middle=(low+high)>>>1;if(words[middle]<candidate)low=middle+1;else high=middle;}
    return words[low]===candidate;
  };
  if(contains(word))return null;
  const cacheKey=topic+'\0'+word;
  if(spellingCache.has(cacheKey))return spellingCache.get(cacheKey);
  const local=contextIndex(topic).words;
  const distance=word.length>=7?2:1, candidates=new Map();
  // Only complete words with a small edit distance are correction candidates.
  // The context vocabulary is small enough to scan and is cached by topic.
  if(word.length>=4)for(const candidate of local){
    if(!/^[a-z]+$/.test(candidate)||Math.abs(candidate.length-word.length)>distance||candidate.startsWith(word))continue;
    const score=writingEditDistance(word,candidate,distance);
    if(score<=distance)candidates.set(candidate,{score,context:0});
  }
  // Offline's frequent-word list is incomplete. Avoid flagging every rare
  // clinical word; prefer known typos or close context-specific terms there.
  if(englishDictionary&&!englishDictionary.partial){
    const add=candidate=>{
      if(candidate!==word&&!candidate.startsWith(word)&&(spellingVocabulary.has(candidate)||contains(candidate))&&!candidates.has(candidate))
        candidates.set(candidate,{score:1,context:local.has(candidate)?0:1});
    };
    for(let index=0;index<=word.length;index++){
      const prefix=word.slice(0,index),suffix=word.slice(index);
      if(suffix)add(prefix+suffix.slice(1));
      if(suffix.length>=2)add(prefix+suffix[1]+suffix[0]+suffix.slice(2));
      for(const letter of spellingAlphabet){add(prefix+letter+suffix);if(suffix)add(prefix+letter+suffix.slice(1));}
    }
  }
  const rank=candidate=>englishDictionary?.rank.get(candidate)??Number.MAX_SAFE_INTEGER;
  const results=[...candidates.keys()].sort((a,b)=>candidates.get(a).context-candidates.get(b).context||
    candidates.get(a).score-candidates.get(b).score||rank(a)-rank(b)||a.localeCompare(b)).slice(0,3);
  if(spellingCache.size>=600)spellingCache.clear();
  const result=results.length?results:null;
  spellingCache.set(cacheKey,result);
  return result;
}

function reviewWritingSpelling(value, activePosition = -1, topic = 'general') {
  const issues = [];
  const medicationWords = typeof medicationNames === 'undefined' ? null : clinicalSpellingWords();
  const tokens = /https?:\/\/\S+|www\.\S+|[\p{L}\p{M}\p{N}_@]+(?:[.'’@/-][\p{L}\p{M}\p{N}_@]+)*/gu;
  for (const match of value.matchAll(tokens)) {
    const original = match[0];
    const start = match.index;
    const end = start + original.length;
    if (activePosition > start && activePosition <= end) continue;
    const key = original.toLowerCase().normalize('NFC');
    const knownTypo = writingTypos.has(key);
    // Preserve acronyms, mixed-case clinical codes and source-recorded names.
    if (!knownTypo && (/[A-Z]/.test(original.slice(1)) || medicationWords?.has(key))) continue;
    if(!knownTypo&&original[0]!==original[0].toLowerCase()&&!contextIndex(topic).terms.some(({normalized})=>normalized.split(/[^a-z]+/).some(term=>term.length>=4&&writingEditDistance(key,term,key.length>=7?2:1)<=(key.length>=7?2:1))))continue;
    const corrections = spellingCandidates(key, topic);
    if (!corrections) continue;
    issues.push({original, start, end, corrections: corrections.map(text =>
      /^[A-Z]/.test(original) ? text[0].toUpperCase() + text.slice(1) : text)});
    if(issues.length>=10)break;
  }
  return issues;
}

let clinicalSpellingVocabulary;
function clinicalSpellingWords() {
  clinicalSpellingVocabulary ??= new Set(medicationNames.join(' ').toLowerCase().match(/[a-z]+/g));
  return clinicalSpellingVocabulary;
}

function makeSpellingOverlay(control) {
  const frame = document.createElement('div');
  frame.className = 'writing-spelling-frame'+(control.tagName==='INPUT'?' writing-single-line':'');
  control.before(frame);
  const overlay = document.createElement('div');
  overlay.className = 'writing-spelling-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  frame.append(control, overlay);
  const sync = () => {
    if (overlay.hidden || !control.isConnected) return;
    const style = getComputedStyle(control);
    for (const property of ['font', 'lineHeight', 'letterSpacing', 'wordSpacing', 'textAlign', 'direction',
      'padding', 'tabSize', 'textIndent', 'textTransform', 'fontKerning', 'fontFeatureSettings']) {
      overlay.style[property] = style[property];
    }
    if(control.tagName==='INPUT')overlay.style.lineHeight=Math.max(0,control.clientHeight-parseFloat(style.paddingTop||0)-parseFloat(style.paddingBottom||0))+'px';
    overlay.style.insetInlineStart = control.clientLeft + 'px';
    overlay.style.top = control.clientTop + 'px';
    overlay.style.width = control.clientWidth + 'px';
    overlay.style.height = control.clientHeight + 'px';
    overlay.scrollTop = control.scrollTop;
    overlay.scrollLeft = control.scrollLeft;
  };
  control.addEventListener('scroll', sync);
  if(typeof ResizeObserver==='function'){
    const observer=new ResizeObserver(sync);
    control.addEventListener('focus',()=>observer.observe(control));
    control.addEventListener('blur',()=>observer.unobserve(control));
  }
  overlay.hidden = true;
  return (value, issues) => {
    overlay.replaceChildren();
    overlay.hidden = !issues.length;
    if (overlay.hidden) return;
    let offset = 0;
    for (const issue of issues) {
      const mark = document.createElement('mark');
      mark.textContent = issue.original;
      overlay.append(value.slice(offset, issue.start), mark);
      offset = issue.end;
    }
    overlay.append(value.slice(offset) + '\u200b');
    sync();
  };
}

const photoSessionKey = 'phd.photo-session-handoff';
const photoArchiveUrl = 'https://tech4phd.github.io/dataverse/photo-archive/';
const photoApiUrl = 'https://script.google.com/macros/s/AKfycbx1ss06ae2qBYjsum5ma-xviswhqj7uTXRBdaOivbzFD7oGwTdh9ploX5X7NbXw1sgOFg/exec';

async function callPhotoApi(action, ...args) {
  const response = await fetch(photoApiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    credentials: 'omit',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    body: JSON.stringify({ action, args }),
    signal: AbortSignal.timeout(action === 'status' ? 8000 : 90000)
  });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Photo sign-in is unavailable. Try again in a moment.');
  }
  const result = await response.json();
  if (result.ok !== true) throw new Error(result.error || 'The photo request failed.');
  return result.data;
}

function consumePhotoSession() {
  try {
    const value = sessionStorage.getItem(photoSessionKey);
    sessionStorage.removeItem(photoSessionKey);
    const handoff = JSON.parse(value);
    const received = handoff?.expires > Date.now();
    const activeKey = 'phd.photo-active-session';
    const active = received ? { session: handoff.session, expires: handoff.sessionExpires || Date.now() + 900000 } :
      JSON.parse(sessionStorage.getItem(activeKey));
    if (active?.expires > Date.now() && /^[\w-]{43}$/.test(active.session?.token || '') &&
        ['chw', 'admin'].includes(active.session.role)) {
      if (received) sessionStorage.setItem(activeKey, JSON.stringify(active));
      return active.session;
    }
  } catch {
    // Browsers with storage disabled can still show the sign-in link.
  }
  return null;
}

const medicationNames = ["Acyclovir 200mg Tablet","Albendazole 400 mg,Tablet","Aluminium Hydroxide 400mg & Magnesium hydroxide 400mg + Simethicone 30mg/Tablet","Ambroxol Hydrochloride 15mg/5ml Syrup","Amitryptyline 25mg Tablet","Amitryptyline 10mg Tablet","Amlodipine Besilate 5mg Tablet","Amoxicillin (Paeditric)125mg/1.25ml, Suspension","Amoxicillin 125mg/5ml -100ml,Suspension","Amoxicillin 250mg Capsule","Amoxicillin 500mg+Clavulanic Acid125mg Tablet","Amoxycillin 500 mg Capsule","Amoxycillin125mg+ Clavulanic Acid 31.25mg/5ml,Suspension","Aspirin 75mg Tablet","Azithromycin 200mg/5ml powder for suspension 15 ml,Suspension","Azithromycin 250 mg Tablet","Azithromycin 500mg Tablet","Calcium + Vitamin D3 500mg/200IU Tablet","Cefixime 100mg/5ml,Suspension ,30ml , bottle","Cefixime Trihydrate 200mg Capsule","Cefixime Trihydrate 400mg Capsule","Cefuroxime 500mg Tablet","Cephradine 500 mg Capsule","Cetrizine Dihydrochloride 10 mg Tablet","Ciprofloxacin 500 mg Tablet","Desloratadine 2.5mg/5ml -50ml,Syrup","Diazepam 5mg Tablet","Diclofenac Sodium 50 mg Tablet","Domperidone 10 mg Tablet","Domperidone 5mg/5ml,Suspension","Ferrous Sulphate 150 mg + Folic Acid 0.5mg Capsule","Flucloxacillin 500 mg Capsule","Flucloxacillin125mg/5ml,Suspension","Fluconazole 150 mg Capsule","Fluconazole 50 mg Capsule","Fluoxetine 20 mg Capsule","Furosemide 40 mg Tablet","Gliclazide 80 mg Tablet","Lactulose 100ml,Solution","Levosalbutamol 2mg Tablet","Losartan Pottasium 50mg Tablet","Metformin 500mg Tablet","Methyl Dopa 250 mg Tablet","Metronidazole 200mg/5ml, 60ml Suspension","Metronidazole 400 mg Tablet","Misoprostol 200 mcg Tablet","Multi Vitamin + Multi Minerals Tablet","Multivitamin 100 ml,Syrup","Nitroglycerin 400mcg/Spray","Nifedipine 20mg Tablet","Nystatin 100,000 IU/ml ,Suspension","Olmesartan 20mg Tablet","Omeprazole -20mg Capsule","Ondansetron 8mg Tablet","Ondasetron 4mg/5ml- 50ml,Syrup","Oral Saline (ORS), Sachet","Paracetamol 500 mg Tablet","Paracetamol 60 ml,Syrup/suspension","Phenobarbital 30mg Tablet","Prednisolone 5mg Tablet","Resperidone 2 mg Tablet","Salbutamol Sulphate 2mg/5ml,100ml bottle,Syrup","Sodium Valproate 200mg Tablet","Tranexamic Acid 500mg Capsule","Vitamin B Complex(Nicotinamide20mg+Pyridoxine Hydrochloride20mg)Tablet","Vitamin C 250 mg(Ascorbic Acid ) Tablet","Vitamin-A 50000 IU(Lifil) Capsule","Zinc 10mg/5ml,Syrup","Zinc 20 mg Tablet","NEBULIZER SOLUTION & INHALER","Salbutamol 100 micrograms/puff Inhaler","Beclomethasone 100 micrograms/puff Inhaler","Salbutamol respiratoy 5mg/ml Nebulizer Solution","RECTAL AND VAGINAL MEDICATIONS","Clotrimazole 200mg (Vaginal) Tablet","Diclofenac 12.5mg Suppository","Paracetamol 125mg Suppository","Paracetamol 250mg Suppository","Paracetamol 500mg Suppository","Tramadol 100mg Suppository","EXTERNAL MEDICATIONS","Chlorhexidine Gluconate 7.1% (Hexicort) 10ml, Solution","Solution Chlorhexidine Gluconate 0.5% (Hexisol) 250ml","Clobetasol 0.05% -(20gm) Ointment","Clotrimazole 1%-(10 gm) Cream","Lidocaine 2% jelly","Miconazole 2% Oral Gel-(15 gm) Gel","Miconazole Nitrate 2% Topical cream","Mupirocin 2% Topical","Neomycin Sulphate 5mg+Bacitracin Zinc-(20gm) Ointment","Neomycin Sulphate 5mg+Bacitracin Zinc-(10gm) Powder","Permethrin 5%-(30gm) Cream","Povidone Iodine 5% -(25gm) Ointment","Povidone Iodine 10% -solution, 100ml bottle","Silver sulfadiazine 1%-(25gm) Cream","Zinc Oxide 40%-(25gm) Ointment","Injectables","Adrenaline 1mg Injection","Atropine Sulphate 1mg/ml Injection","Amoxicillin 1gm+Clavulanic Acid200mg Injection","Bupivacaine hydrochloride 0.5% Injection","Epinephrine (Adrenaline) 1 in 1000 (1 mg/ml) injection [1 ml amp]","Ephedrine 25mg/5ml IV Injection","Calcium gluconate 100mg base/ml injection in 10ml ampoule Injection","Inj. Carbetocin 100mg/ml,IV","Caffeine citrate IV","Ceftazidime 500mg Inj. IV","Ceftriaxone 250mg Injection","Ceftriaxone 1g Injection","Dexamethasone Sodium Phosphate 5mg Injection","Diazepam 10mg/2ml Injection","Enoxaparin Sodium 4000 Anti-Xa IU/0.4 ml Injection","Inj. Fentanyl 100mcg/2ml, IV","Furosemide 10mg/ml Injection","Gentamycine 80mg Injection","Human Anti -D 1500 IU Injection","Human soluble insulin","Hydrocortisone Acetate 100mg Injection","Isoflurane(inhalalational anesthetic agent) 100ml bottle","ketamine 50mg/ml Injection","Labetalol Hydrochloride 5mg/ml Injection","Lidocaine 1% Injection","Lidocaine 2% Injection 50ml","Methylergometrine maleate 0.2 mg/ml Injection [1 ml ampoule]","Meropenum 500mg, Inj. IV","Nalbuphine Hydrochloride 10mg/ml, IV Inj","Neostigmine 0.5mg/ml Injectine","Omeprazole 40mg Injection","Ondansetron HCl 8mg/4ml Injection","Oxytocin 10IU/ml,Injection","Propofol 10/ml 20ml Injection","Suxamethanium chloride","Tiemonium Methyl sulfate 5mg/2ml, IV Injection","Tramadol 100mg/2ml,Injection","Tranexamic Acid, 500 mg/5 ml (100 mg/ml) Injection, 5 ml Amp, IV","Vecuronium bromide 10mg powder for inj 10ml _NSI, IV","Vitamin K 10mg/1ml, Injection","Infusion","Bupivacaine HCI 20mg+ Dextrose 320mg Infusion","Dextrose 5% 500ml Infusion","Dextrose 10% 500ml Infusion","Dextrose 5% in Normal Saline 0.9%-1000ml Infusion","Dextrose 5% in Normal Saline 0.9%-500ml Infusion","Dextrose 5% 1000ml Infusion","Hartmann solution 1000ml Infusion","Hartmann solution 500ml Infusion","Magnesium Sulphate Heptahydrate 4% Infusion","Metronidazole 0.5% 100ml Infusion","Pottasium Choloride0.1%+Sodium Acetate0.65% + sodiumChloride 0.5% 500ml Infusion","Sodium Chloride 0.9% 1000ml Infusion , Bag","Sodium Chloride 0.9% 500ml Infusion ,Bag","Lab Consumables & Reagents","Cedar Wood Oil , 25ml -solution, bottle","ESR Fluid ,500ml -solution, bottle","Filter paper, Whatman type I, round, 9cm , round","Geimsa Stain, 100ml -solution, bottle","Grams Stain, (Carbol Fucshin, crystal violet, Aceton Alcohol, Gram's Iodin),100ml, Bottle","Leishman Stain, 100ml, Bottle","RBC Fluid,500ml, bottle","Reagent For Creatinine Test, kit","Reagent For Glucose Test(Randox ),kit","Reagent For HaemoglobinTest(Drabkin Solution), 500ml, bottle","Reagent For Serum Billirubin Test, kit","Reagent For Urea Test, kit","Reagent Diluent (Diff 20Ltr Blotte With Lyes Diff Cleaner 1 Lit x 2Bottle), kit","Blood Grouping Kit","RDT For Blood Glucose -Strip","RDT For Cholera-(Kit)","RDT For Dengue-Device","RDT For HBsAg-Device","RDT For SD HCV--Device","RDT For HIV-Strip/Device + Syphilis Combo","RDT For Heamoglobin /HemoCue-Strip/Microcuvetts","RDT For Malaria-Cassettes","RDT For Pregnancy-Strip","RDT For Syphilis-Strip","RDT For Typhoid-Cassettes","RDT For Urine (Uric 10CF Ragent Strips For Urinalysis)","Blood Lancet, 100pcs/packet, pcs","Clot Activator Tube,pcs","EDTA Tube,pcs Purple Color","Vacutainer Tube (Glucose),pcs","Glass Centrifuge Tube,pcs","Glass Test Tube S- 16x100,pcs","Micro Test Tube 1.5ml,pcs","Microscope Cover Slip,pcs","Microscope Glass Slide, 72/pcs/box","Printing Paper Roll(Chem-7),roll","Pipette Tip 100-1000 ul (Blue)","Pipette Tip 10-100 ul (Yellow), automatic","Pipette Tip 10-100 ul , adjustable","Tips(Blue),500pcs/packet,pcs","Tips(Yellow)1000pcs/packet,pcs","Sterile cotton swab / covid, roll","Sterile Swab On Stick,pcs","Swab on A sterile Stick / covid,pcs","Urine Collection Container/Urine Sample Pot,pcs","Beaker 250ml,pcs","Beaker 500ml,pcs","Conical Flask 250ml,pcs","Conical Flask 500ml,pcs","ESR Pippete(Tube) 300mm,pcs","ESR Stand,pcs","Measuring Cylinder 100ml,pcs","Measuring Cylinder 500ml,pcs","Tip Rack (Blue),pcs","Medical Supplies & PPE","Allergy Band,pcs","Antibacterial Filter For Oxygen Concentrator,pcs","Auto clave Steam Indicator Tape,pcs","Band Aid/One Time Bandage,pcs","Beard Net","Butterfly Needle 25g","Clinical Waste Bag,pcs","Cord clamp,pcs","Cotton ,roll","Coverall Gown,pcs","Delivery Pad","Drain Tube(all silicone)","Disposable 1ml Syringe (Soloshot)","Disposable Drow Sheet(Inco Sheet)","Disposable Medical Gown (Large)","Disposable Needle 27G","Disposable Syringe 1cc","Disposable Syringe 2cc","Disposable Syringe 3cc","Disposable Syringe 5cc","Disposable Syringe 10cc","Disposable Syringe 20cc","Disposable Syringe 50cc","Disposable Syringe 60cc(Feeding Syringe)","ECG Gel/Ultrasound Gel, ml","ECG Heart Monitor Electrode","Examination Gloves, Size-Large,pcs","Examination Gloves, Size-Medium,pcs","Examination Gloves, Size-Small,pcs","Face Shield,pcs","Feeding Tube-FG-14","Folyes Cathater-10","Folyes Cathater-14","Folyes Cathater-16","Gynecological Gloves 7.5","Goggles,pcs","Hand sanitizer-200ml/250ml, bottle","Hand sanitizer-40ml,bottle","Infusion Set","Insulin Syringe 100U","IV Cannula-18G","IV Cannula-20G","IV Cannula-22G","IV Cannula-24G","Makintosh","Medicine Carry Bag-Tissue type","Micro Burette Set","MUAC Tape (Adult)","MUAC Tape (Child)","MVA Syring ( Mannual vaccum Absorption)","Nebulizer Mask (Adult)","Nebulizer Mask (Child)","Non Sterile Gauze,pcs","Non Woven Gown,Size-Large,pcs","Non Woven Gown,Size-Medium","Non Woven Gown,Size-Small","Oxygen Mask-Adult","Oxygen Mask-Peadiatric","Oxygen Nasal Cannula-Adult","Oxygen Nasal Cannula-Child","OT gown reuseable","Parafine Gauze","Patient Identity Band (Adult)Blue","Patient Identity Band(Child)Blue","Patient Identity Band (Adult)Red","Patient Identity Band(Child)Red","Petrolium Jelly","Plain Catheter(Urethral)","Plastic Draw Sheet","Plastic Zipper Medicine Bag","Protective Cap/Head Cover","Ribon","Roll Bandage2''","Roll Bandage4''","Safety Box/Sharps Box","Shoe Cover, pcs","Spinal Needle 25G","Solution Chlorhexidine Gluconate + Cetrimide(Savlon) 500ml","Suction Tube 14 size for OT","Chlorhexidine Gluconate 5% Solution","Solution Chloroxylenol 4.8%(Dettol Liquid)","Solution Glutaraldehyde 2.4% w/v (Cidex) 5Ltr","Solution Povidone Iodine 10%-100ml","Sterile Gauze","Sterile Surgical Gloves-6.5''","Sterile Surgical Gloves-7''","Sterile Surgical Gloves-7.5''","Sterile Surgical Gloves-8''","Stop cock 3way","Surgical Bp Blade-10","Surgical Bp Blade-11","Surgical Bp Blade-20","Surgical Bp Blade-22","Surgical Face Mask","Surgical MOP","Surgical Tape \"1\"(Micropore)","Surgical Tape \"1\"(Transpore)","Surgical Tape \"2\"(Micropore)","Suture Absorbable (PGA)30 MM","Suture Absorbable 2-0 75 MM","Mersilk 1 Cutting body","Catgut 1-0 R/B","Suture Catgut/Mersutures 1-0 R-B","Suture Catgut/Mersutures 3-0 R/B","Suture Ethilone 2-0 C/B","Suture Prolene 1 Reverse C/B","Suture Prolene 2-0 C/B","Suture Prolene 2-0 R-B","Suture Prolene 3-0 C-B","Suture Prolene 4-0 C-B","Suture Proline 5-0 C-B","Transfusion Set","Than Gauze","Vicryl 1-R/B 70cm,3/8 circle","Vicryl 1 Round/Body, half circle","Suture Vicryl 2-0 C-B","Suture Vicryl 3-0 C-B","Tongue Depressor(Wooden),pcs","Tourniquet,pcs","Tourniquet ( With corck ),pcs","Triangular Bandage(Large),pcs","Triangular Bandage(Small),pcs","Universal Drape, pcs","Urine Drainge Bag,pcs","Utility Gloves M (Heavy Duty Gloves),pcs","Water For Medicine, 500ml/bottle","Wound Closure Strips,pcs","Wrist Splint(Small),pcs","Wrist Splint(Medium),pcs","Wrist Splint(Large),pcs","Medical Instrument & Equipment","Allis Tissue Forcep 15cm","Ambu Bag (Adult)","Ambu Bag (Child)","Ambu Bag (Infant)","Basin Emesis 700ml","Auvard Vaganal speculum, 8x3.8 cm","Bandage Cutting Scissor","Blood Glucose Meter","Blood pressure Machine Digital/Aneroid sphygmomanemeter","Blood Pressure Machine With Stethoscope-Adult Cuff","Blood Pressure Machine With Stethoscope-Child Cuff","Bp Handle Size -3","Bp Handle Size -4","Cats paw retractor","Clipboard For Patient (Notes)","Crile-Rankin Haem Forcep (Curve 16cm)","Crile-Rankin Haem Forcep (Stright 16cm)","Dennison Dilator","Dilation And Curettage Set","Doyen Retrator 27cm","Deaver Retrator","Diathermy Quiver for single use -PP grade","Diathermy Cord","Dressing Set","Episiotomy Scissor","Fetal Doppler System","Fetoscope","Galley Pot","Graves vaginal Speculum, 9.5x3.5 cm","Heamoglobin Meter","Inhaler Dispenser (Adult)","Inhaler Dispenser (Child)","Instrument Box","Instrument Tray/Dressing Tray","Iris Scissor Short 90mm Long","Kidney Tray","Laryngoscope Set (all Size)","Lifter Forcep With Barel (Jar)","Magil Forceps","Martin Uterine sound","Manual Thermometer","Mayor Scissor 15-Inch","Mayor Scissor (Stright) Metzembaum Scissor 14.50cm","Medical Gynocological Scissor (Curve)","Medical Torch","Mosquito Forceps 5'' straight (1*2)","Nebulizer Machine","Needle Holder (Curve) Medium","Needle Holder (Large)","Needle Holder (Stright 14 cm) Small","Needle Holder (Stright 16 cm) Medium","Obstetric Set","Op-Scissor Sh/bl Str 16.50cm","Op-Scissor Sh/bl Str 13cm","Otoscope","Oxygen Concentrator","Oxygen Cylinder","Oxygen Regulation Flow Meter","Plain Forceps","Pulse Oximeter Finger Type (Adult)","Pulse Oximeter Finger Type (Neonetal)","Reflex hammer","Roch-Ochsner Forceps","Silicon Tube 8mm","Sponge holding forcep, 19cm","Sponge holder forcep (S)","Stainless Steel Bowl","Stethoscope(Doublecup)","Stethoscope(singlecup)","Stich Cutting Scissor (Spencer)","Stop Watch","Suction Pump (Metel)","Tablet Counter","Tablet Cutter","Temperature & Humidity Recorder (Hygrometer)","Thermometer- Non-Contact Thermometer","Tooth Forcep","Urine Pot Male with lid 1 L","Weighing Scale-Baby/Electronic Baby Scale","Weighing Scale-Bathroom Scale/Body Weighing Machine","Weighing Scale-Child (Hanging)","Additional Item","Atorvastatin 20mg, Tablet","Ciprofloxacilin 0.3% Eye/Ear Drop","Pottasium Choloride0.1%+Sodium Acetate0.393% + sodiumChloride 0.5% 1000ml Infusion","Tramadol 50mg Capsule","Solution Chlorhexidine Gluconate + Cetrimide(Savlon) 1000ml","Sanitary Napkin","Sterilization Sheet","CPR Manikin (Half Body)","IUD Training Simulator","Manual Vaccum Aspiration","Medical Tunic Fork,512 Caps","Stretcher-Foldable","Temperature Recorder(Log Tag)","Uterine Dialator","Vaccine Carrier/Cool Box","Tablet Levonorgestrel 0.03mg, tablet, 1 strip for 1 cycle Cycle (POP)","Tablet Ethinylestradiol, 0.03mg, plus levonorgestrel, 0.15mg, combined tablet(COC)","Injection Medroxyprogesterone Acetate 150mg/ml, Depot Injection","Levonorgestrel 2x75 mg Subdermal Implants","Thermometer For Fridge","Micropipette 1ml","Micropipette Tips 10ul, White 1000pcs Packet","Reagent-Wash Solution for Biochemistry Analyzer","Serum- HDL Cholesterol","Reagent-Serum Triglyceride","Reagent -Serum Cholesterol","Clean Delivery Kit","Tablet Atazanavir (ATV) + ritonavir (r), tablets 300+100 mg","Tablet Lamivudine 150mg + Zidovudine 300mg","Tablet Levonorgestrel 1.5mg, tablet (treatment: single dose)Tablet","Tablet Lopinavir (LPV) + Ritonavir (r), tablets200+50 mg","Alcohol Pad","Adult Diaper","Distilled Water 5Liter","Disposable Syringe With Fixed Neddle 1cc","Hi Flow Oxygen Mask (XL)","IPA Solution, 3Liter","Panty","Suction Catheter FH 10","Medical Head Light","Kit 6B","ECG Report Printing Thermal Paper 4.3 inch width(UOM is Roll)","Ice Pack For Vaccine Career 0.5 Liter","Suture Marsilk 3-0 C-B","Micropipette Holder","Frist Aid Box","Gynocological Tables","Apron, Medical, Plastic , Disposable","Drow Sheet , Plastic ,100x100cm (Draw sheet-plastic)","Finger Stick Sample Collection Kit, 100 tests","Swab,gauze, non sterile, 10x10 cm, Pack of 100","Urine Bag with Outlet Valve for Adult","Draw Sheet Plastic 100x100cm","Tape, adhesive , zinc oxide plaster ,2.5cmx5m","Giving set, scalp vein infusion,25g","Forceps,Dressing,Straight, Spring-type 1x2 teeth 14.5cm","Forceps, Artery Mosquito 12.5cm Curved","Plastic Measuring Glass 250ml","Ream A4 Paper","Dehumidifier 30 liter","Wooden Long Bench - Mehogoni Wood","Adjustable OT Table","Injection Hydralazine Hydrochloride 20mg","Injection Magnesium sulphate 500mg/ml injection in 10ml ampoule","Male Condom","Injection Calcium gluconate 100mg base/ml injection in 10ml ampoule","Electric Insect Pest Killer Light","Wall Mounted Thermometer","Utility Gloves L (Heavy Duty Gloves),pcs","Utility Gloves XL (Heavy Duty Gloves),pcs","Torniquet","Rubber/Rexene Sheet","Serum Uric Acid 30ml","Serum Alkaline Phosphate 10ml","SGOT 10ml","SGPT 10ml","Electrolyte Reagent Pack","CRP Test Card","Flowcell Cleaner Solution/Bottle","HbA1c-Test Card","OBT Test Card","TSH Test Card","T3 Test Card","T4 Test Card","Hygrometer","Sterialising Drum, Stainless Steel","Tissue /Toothed Forcep 14cm","Sphygmomanometer, Cuff (Adult)","Mama Kit","Freeze Tag","Medical Apron, Plastic , Disposable","Medical Apron-Disposable Plastic Apron","Pallet, Plastic, Single","IUD","Hepatitis B Vaccine (rDNA) BP","Paddle Bin-20L Red Color With Save the Children Logo","Paddle Bin-20L Yellow Color With Save the Children Logo","Surgical Instrument Basket for keeping surgical instruments","Pipette, Sterile, Adjustable,10-100 uL(1 pipette)","Nebuliser Year Pack","Trolley, Cargo","Analog Room Thermometer","First Aid Box","Scissor, bandage, blunt,straight, 14.5 cm","Patient Identity Band - Adult (white)","Giving set, scalp vein infusion,21g","Bed Pan","Vacutainer Needle, 1.5 inch, 21G, Pcs","Scissor, Delicate, Deaver, Sharp, Curved, 14cm","Artery Forcep (Small)","Rough Scissor (Small)","Fine Scissior (Small)","Apron, Plastic, reusable","Chlorphenramine Maleate Syrup (100ml)","Nebulizer Machine (Omron)","Patient Monitor","Hypclean CC for Elite-3, 75ml/bottle","Test Tube 3''-glass","Cleaning Solution for Biolyte 2000, 100ml/bottle","Conditioning Na(sodium) Solution for Biolyte 2000,100ml/bottle","Micropipette Tips 100-1000ul, (Blue Color)","Lab-Rotator","Roller Mixers","Sofosbuvir 400mg/ Daclatasvir 60mg, tablet","Leishman Stain, 500ml, Bottle","Dengue Duo Test","Lubricant Clinical Gel (equivalent to KY Jellty Tube)","Lyse, Hemacell Rinse, 500ml_NSI, kit for Ebra-3","Cleaner- CELL DYN, kit for Erba-3","Plastic test tube Rack","RDT For Dengue-Device Ig-G & IgM (Whole Blood)","Test Tube 4''-glass","Vacutainer Needle, 23G, Pcs","Capillary Tube- NS1","Water Bottle Humidifier with Tube with Cup for Oxygen Concentrator","Blood Bag Single CPDA-1, 450ml ,s.u, w/16G needle","Manual For Water Bath DSB-500D & DSB -1000","Nebulizer Mask (Neonetal)","Life warp, non pneumatic ant-shock garment, for postpartum hemorrhage, size s, purple","poly(0-2 hydroxyethyl) Starch 60mg+Sodium Chloride","Sodium Chloride 0.9% 100ml Infusion , Bag","Reagent Lugol's iodine solution 100ml (1 bottle)","Oxygen nasal Cannula Neonatal","Cryo Vial 1.8 ml"];
const CAMP_UPAZILAS = {"Ukhiya": ["Camp 10", "Camp 11", "Camp 12", "Camp 13", "Camp 14", "Camp 15", "Camp 16", "Camp 17", "Camp 18", "Camp 19", "Camp 1E", "Camp 1W", "Camp 20", "Camp 20 Extension", "Camp 2E", "Camp 2W", "Camp 3", "Camp 4", "Camp 4 Extension", "Camp 5", "Camp 6", "Camp 7", "Camp 8E", "Camp 8W", "Camp 9", "Kutupalong RC"], "Teknaf": ["Camp 21", "Camp 22", "Camp 24", "Camp 25", "Camp 26", "Camp 27", "Nayapara RC"]};
const campLocations = [["Camp 10",[["C10_A",["C10_A01","C10_A02","C10_A03","C10_A04","C10_A05","C10_A06"]],["C10_B",["C10_B01","C10_B02","C10_B03","C10_B04","C10_B05","C10_B06"]],["C10_C",["C10_C01","C10_C02","C10_C03","C10_C04","C10_C05"]],["C10_D",["C10_D01","C10_D02","C10_D03","C10_D04"]],["C10_E",["C10_E01","C10_E02","C10_E03","C10_E04","C10_E05","C10_E06"]],["C10_F",["C10_F01","C10_F02","C10_F03","C10_F04"]]]],["Camp 11",[["C11_A",["C11_A01","C11_A02","C11_A03","C11_A04","C11_A05"]],["C11_B",["C11_B01","C11_B02","C11_B03","C11_B04"]],["C11_C",["C11_C01","C11_C02","C11_C03","C11_C04","C11_C05","C11_C06"]],["C11_D",["C11_D01","C11_D02","C11_D03","C11_D04","C11_D05","C11_D06"]],["C11_E",["C11_E01","C11_E02","C11_E03","C11_E04","C11_E05"]],["C11_F",["C11_F01","C11_F02","C11_F03","C11_F04","C11_F05","C11_F06"]]]],["Camp 12",[["C12_A",["C12_A01","C12_A02","C12_A03","C12_A04","C12_A05","C12_A06","C12_A07"]],["C12_B",["C12_B01","C12_B02","C12_B03","C12_B04","C12_B05","C12_B06","C12_B07"]],["C12_C",["C12_C01","C12_C02","C12_C03","C12_C04","C12_C05","C12_C06"]],["C12_D",["C12_D01","C12_D02","C12_D03","C12_D04","C12_D05"]]]],["Camp 13",[["C13_A",["C13_A01","C13_A02","C13_A03","C13_A04","C13_A05","C13_A06"]],["C13_B",["C13_B01","C13_B02","C13_B03","C13_B04","C13_B05","C13_B06"]],["C13_C",["C13_C01","C13_C02","C13_C03","C13_C04","C13_C05"]],["C13_D",["C13_D01","C13_D02","C13_D03","C13_D04","C13_D05"]],["C13_E",["C13_E01","C13_E02","C13_E03","C13_E04","C13_E05"]],["C13_F",["C13_F01","C13_F02","C13_F03","C13_F04","C13_F05"]],["C13_G",["C13_G01","C13_G02","C13_G03","C13_G04","C13_G05"]]]],["Camp 14",[["C14_A",["C14_A01","C14_A02","C14_A03","C14_A04","C14_A05","C14_A06"]],["C14_B",["C14_B01","C14_B02","C14_B03","C14_B04","C14_B05","C14_B06"]],["C14_C",["C14_C01","C14_C02","C14_C03","C14_C04","C14_C05","C14_C06"]],["C14_D",["C14_D01","C14_D02","C14_D03","C14_D04","C14_D05","C14_D06"]],["C14_E",["C14_E01","C14_E02","C14_E03","C14_E04","C14_E05","C14_E06"]]]],["Camp 15",[["C15_A",["C15_A01","C15_A02","C15_A03","C15_A04","C15_A05","C15_A06"]],["C15_B",["C15_B01","C15_B02","C15_B03","C15_B04","C15_B05","C15_B06","C15_B07"]],["C15_C",["C15_C01","C15_C02","C15_C03","C15_C04","C15_C05","C15_C06"]],["C15_D",["C15_D01","C15_D02","C15_D03","C15_D04","C15_D05","C15_D06","C15_D07"]],["C15_E",["C15_E01","C15_E02","C15_E03","C15_E04","C15_E05","C15_E06"]],["C15_F",["C15_F01","C15_F02","C15_F03","C15_F04","C15_F05","C15_F06","C15_F07","C15_F08"]],["C15_G",["C15_G01","C15_G02","C15_G03","C15_G04","C15_G05","C15_G06","C15_G07","C15_G08"]],["C15_H",["C15_H01","C15_H02","C15_H03","C15_H04","C15_H05","C15_H06","C15_H07","C15_H08","C15_H09"]]]],["Camp 16",[["C16_A",["C16_A01","C16_A02","C16_A03","C16_A04","C16_A05","C16_A06","C16_A07","C16_A08"]],["C16_B",["C16_B01","C16_B02","C16_B03","C16_B04","C16_B05","C16_B06"]],["C16_C",["C16_C01","C16_C02","C16_C03","C16_C04","C16_C05","C16_C06"]],["C16_D",["C16_D01","C16_D02","C16_D03","C16_D04","C16_D05","C16_D06","C16_D07","C16_D08"]]]],["Camp 17",[["C17_A",["C17_A01","C17_A02","C17_A03","C17_A04","C17_A05","C17_A06","C17_A07"]],["C17_B",["C17_B01","C17_B03","C17_B04","C17_B05","C17_B06","C17_B07"]],["C17_C",["C17_C01","C17_C02","C17_C03","C17_C04","C17_C05","C17_C06","C17_C07"]]]],["Camp 18",[["C18_A",["C18_A01","C18_A02","C18_A03","C18_A04","C18_A05","C18_A06"]],["C18_B",["C18_B01","C18_B02","C18_B03","C18_B04","C18_B05","C18_B06"]],["C18_C",["C18_C01","C18_C02","C18_C03","C18_C04","C18_C05","C18_C06"]],["C18_D",["C18_D01","C18_D02","C18_D03","C18_D04","C18_D05","C18_D06"]],["C18_E",["C18_E01","C18_E02","C18_E03","C18_E04","C18_E05","C18_E06"]]]],["Camp 19",[["C19_A",["C19_A01","C19_A02","C19_A03","C19_A04","C19_A05"]],["C19_B",["C19_B01","C19_B02","C19_B03","C19_B04","C19_B05"]],["C19_C",["C19_C01","C19_C02","C19_C03","C19_C04","C19_C05"]],["C19_D",["C19_D01","C19_D02","C19_D03","C19_D04","C19_D05"]]]],["Camp 1E",[["C01E_A",["C01E_A01","C01E_A02","C01E_A03","C01E_A04","C01E_A05","C01E_A06","C01E_A07"]],["C01E_B",["C01E_B01","C01E_B02","C01E_B03","C01E_B04","C01E_B05","C01E_B06","C01E_B07","C01E_B08"]],["C01E_C",["C01E_C01","C01E_C02","C01E_C03","C01E_C04","C01E_C05","C01E_C06"]],["C01E_D",["C01E_D01","C01E_D02","C01E_D03","C01E_D04","C01E_D05","C01E_D06"]],["C01E_E",["C01E_E01","C01E_E02","C01E_E03","C01E_E04","C01E_E05","C01E_E06","C01E_E07"]],["C01E_F",["C01E_F01","C01E_F02","C01E_F03","C01E_F04","C01E_F05","C01E_F06","C01E_F07"]],["C01E_G",["C01E_G01","C01E_G02","C01E_G03","C01E_G04","C01E_G05"]]]],["Camp 1W",[["C01W_A",["C01W_A01","C01W_A02","C01W_A03","C01W_A04","C01W_A05","C01W_A06","C01W_A07","C01W_A08"]],["C01W_B",["C01W_B01","C01W_B02","C01W_B03","C01W_B04","C01W_B05","C01W_B06","C01W_B07","C01W_B08"]],["C01W_C",["C01W_C01","C01W_C02","C01W_C03","C01W_C04","C01W_C05","C01W_C06","C01W_C07"]],["C01W_D",["C01W_D01","C01W_D02","C01W_D03","C01W_D04","C01W_D05"]],["C01W_E",["C01W_E01","C01W_E02","C01W_E03","C01W_E04","C01W_E05"]],["C01W_F",["C01W_F01","C01W_F02","C01W_F03","C01W_F04","C01W_F05","C01W_F06","C01W_F07"]],["C01W_G",["C01W_G01","C01W_G02","C01W_G03","C01W_G04","C01W_G05","C01W_G06","C01W_G07"]]]],["Camp 20",[["C20_A",["C20_A01","C20_A02","C20_A03","C20_A04","C20_A05"]],["C20_B",["C20_B01","C20_B02","C20_B03","C20_B04","C20_B05"]]]],["Camp 20 Extension",[["C20X_A",["C20X-A01","C20X-A02","C20X-A03"]],["C20X_B",["C20X-B01","C20X-B02"]],["C20X_C",["C20X-C01","C20X-C02"]],["C20X_D",[]]]],["Camp 21",[["C21_A",["C21_A01","C21_A02","C21_A03","C21_A04","C21_A05","C21_A06","C21_A07"]],["C21_B",["C21_B01","C21_B02","C21_B03","C21_B04","C21_B05","C21_B06","C21_B07"]],["C21_C",["C21_C01","C21_C02","C21_C03","C21_C04"]],["C21_D",["C21_D01","C21_D02"]],["C21_E",["C21_E01","C21_E02"]]]],["Camp 22",[["C22_A",["C22_A01","C22_A02","C22_A03","C22_A04","C22_A05"]],["C22_B",["C22_B01","C22_B02","C22_B03","C22_B04","C22_B05","C22_B06","C22_B07"]],["C22_C",["C22_C01","C22_C02","C22_C03","C22_C04","C22_C05"]],["C22_D",["C22_D01","C22_D02","C22_D03","C22_D04"]]]],["Camp 24",[["C24_A",["C24_A01","C24_A02","C24_A03","C24_A04","C24_A05"]],["C24_B",["C24_B01","C24_B02","C24_B03","C24_B04"]],["C24_C",["C24_C01","C24_C02","C24_C03","C24_C04"]],["C24_D",["C24_D01","C24_D02","C24_D03","C24_D04"]],["C24_E",["C24_E01","C24_E02","C24_E03","C24_E04","C24_E05","C24_E06"]],["C24_F",["C24_F01","C24_F02","C24_F03","C24_F04","C24_F05","C24_F06"]],["C24_G",["C24_G01","C24_G02","C24_G03","C24_G04","C24_G05"]]]],["Camp 25",[["C25_A",["C25_A01","C25_A02","C25_A03","C25_A04","C25_A05","C25_A06"]],["C25_B",["C25_B01","C25_B02","C25_B03","C25_B04","C25_B05","C25_B06","C25_B07"]]]],["Camp 26",[["C26_A",["C26_A01","C26_A02","C26_A03"]],["C26_B",["C26_B01","C26_B02","C26_B03"]],["C26_C",["C26_C01"]],["C26_D",["C26_D01","C26_D02","C26_D03","C26_D04","C26_D05","C26_D06","C26_D07"]],["C26_E",["C26_E01","C26_E02","C26_E03","C26_E04","C26_E05","C26_E06","C26_E07"]],["C26_F",["C26_F01","C26_F02","C26_F03","C26_F04","C26_F05","C26_F06","C26_F07"]],["C26_G",["C26_G01","C26_G02","C26_G03","C26_G04","C26_G05","C26_G06","C26_G07"]],["C26_H",["C26_H01","C26_H02","C26_H03","C26_H04","C26_H05","C26_H06","C26_H07"]],["C26_I",["C26_I01","C26_I02","C26_I03","C26_I04","C26_I05","C26_I06","C26_I07","C26_I08"]]]],["Camp 27",[["C27_A",["C27_A01","C27_A02","C27_A03","C27_A04","C27_A05"]],["C27_B",["C27_B01","C27_B02","C27_B03","C27_B04","C27_B05","C27_B06","C27_B07","C27_B08"]],["C27_C",["C27_C01","C27_C02","C27_C03","C27_C04"]]]],["Camp 2E",[["C02E_A",["C02E_A01","C02E_A02","C02E_A03","C02E_A04","C02E_A05","C02E_A06","C02E_A07"]],["C02E_B",["C02E_B01","C02E_B02","C02E_B03","C02E_B04","C02E_B05"]],["C02E_C",["C02E_C01","C02E_C02","C02E_C03","C02E_C04","C02E_C05","C02E_C06","C02E_C07","C02E_C08"]],["C02E_D",["C02E_D01","C02E_D02","C02E_D03","C02E_D04","C02E_D05","C02E_D06","C02E_D07"]],["C02E_E",["C02E_E01","C02E_E02","C02E_E03","C02E_E04","C02E_E05","C02E_E06","C02E_E07","C02E_E08"]]]],["Camp 2W",[["C02W_A",["C02W_A01","C02W_A02","C02W_A03","C02W_A04","C02W_A05","C02W_A06","C02W_A07"]],["C02W_B",["C02W_B01","C02W_B02","C02W_B03","C02W_B04","C02W_B05","C02W_B06","C02W_B07","C02W_B08"]],["C02W_C",["C02W_C01","C02W_C02","C02W_C03","C02W_C04","C02W_C05","C02W_C06","C02W_C07","C02W_C08"]],["C02W_D",["C02W_D01","C02W_D02","C02W_D03","C02W_D04","C02W_D05","C02W_D06","C02W_D07","C02W_D08"]]]],["Camp 3",[["C03_A",["C03_A01","C03_A02","C03_A03","C03_A04","C03_A05","C03_A06","C03_A07","C03_A08"]],["C03_B",["C03_B01","C03_B02","C03_B03","C03_B04","C03_B05","C03_B06","C03_B07"]],["C03_C",["C03_C01","C03_C02","C03_C03","C03_C04","C03_C05"]],["C03_D",["C03_D01","C03_D02","C03_D03","C03_D04","C03_D05","C03_D06","C03_D07"]],["C03_E",["C03_E01","C03_E02","C03_E03","C03_E04","C03_E05","C03_E06","C03_E07"]],["C03_F",["C03_F01","C03_F02","C03_F03","C03_F04","C03_F05","C03_F06"]],["C03_G",["C03_G01","C03_G02","C03_G03","C03_G04","C03_G05","C03_G06","C03_G07"]]]],["Camp 4",[["C04_A",["C04_A01","C04_A02","C04_A03","C04_A04","C04_A05","C04_A06"]],["C04_B",["C04_B01","C04_B02","C04_B03","C04_B04","C04_B05","C04_B06"]],["C04_C",["C04_C01","C04_C02","C04_C03","C04_C04","C04_C05","C04_C06","C04_C07"]],["C04_D",["C04_D01","C04_D02","C04_D03","C04_D04","C04_D05","C04_D06"]],["C04_E",["C04_E01","C04_E02","C04_E03","C04_E04","C04_E05","C04_E06"]],["C04_F",["C04_F01","C04_F02","C04_F03","C04_F04"]],["C04_G",["C04_G01","C04_G02","C04_G03","C04_G04"]]]],["Camp 4 Extension",[["C04X_A",["C04X_A01"]],["C04X_B",["C04X_B01","C04X_B02"]],["C04X_C",["C04X_C01","C04X_C02","C04X_C03"]],["C04X_D",["C04X_D01"]],["C04X_E",["C04X_E01"]],["C04X_F",["C04X_F01"]],["C04X_H",["C04X_H01"]],["C04X_I",["C04X_I01"]]]],["Camp 5",[["C05_A",["C05_A01","C05_A02","C05_A03","C05_A04","C05_A05","C05_A06","C05_A07","C05_A08"]],["C05_B",["C05_B01","C05_B02","C05_B03","C05_B04","C05_B05"]],["C05_C",["C05_C01","C05_C02","C05_C03","C05_C04","C05_C05"]],["C05_D",["C05_D01","C05_D02","C05_D03","C05_D04","C05_D05","C05_D06","C05_D07"]],["C05_E",["C05_E01","C05_E02","C05_E03","C05_E04","C05_E05","C05_E06"]]]],["Camp 6",[["C06_A",["C06_A01","C06_A02","C06_A03","C06_A04","C06_A05","C06_A06","C06_A07"]],["C06_B",["C06_B01","C06_B02","C06_B03","C06_B04","C06_B05","C06_B06","C06_B07"]],["C06_C",["C06_C01","C06_C02","C06_C03","C06_C04","C06_C05","C06_C06","C06_C07","C06_C08","C06_C09"]],["C06_D",["C06_D01","C06_D02","C06_D03","C06_D04","C06_D05","C06_D06","C06_D07"]]]],["Camp 7",[["C07_A",["C07_A01","C07_A02","C07_A03","C07_A04","C07_A05","C07_A06","C07_A07"]],["C07_B",["C07_B01","C07_B02","C07_B03","C07_B04","C07_B05","C07_B06","C07_B07","C07_B08"]],["C07_C",["C07_C01","C07_C02","C07_C03","C07_C04","C07_C05","C07_C06","C07_C07"]],["C07_D",["C07_D01","C07_D02","C07_D03","C07_D04","C07_D05","C07_D06","C07_D07"]],["C07_E",["C07_E01","C07_E02","C07_E03","C07_E04","C07_E05","C07_E06"]],["C07_F",["C07_F01","C07_F02","C07_F03","C07_F04","C07_F05","C07_F06","C07_F07"]],["C07_G",["C07_G01","C07_G02","C07_G03","C07_G04","C07_G05","C07_G06","C07_G07"]]]],["Camp 8E",[["C08E_A",["C08E_A01","C08E_A02","C08E_A03","C08E_A04","C08E_A05","C08E_A06","C08E_A07"]],["C08E_B",["C08E_B01","C08E_B02","C08E_B03","C08E_B04","C08E_B05","C08E_B06"]],["C08E_C",["C08E_C01","C08E_C02","C08E_C03","C08E_C04","C08E_C05","C08E_C06","C08E_C07"]],["C08E_D",["C08E_D01","C08E_D02","C08E_D03","C08E_D04","C08E_D05"]],["C08E_E",["C08E_E01","C08E_E02","C08E_E03","C08E_E04","C08E_E05","C08E_E06"]],["C08E_F",["C08E_F01","C08E_F02","C08E_F03","C08E_F04","C08E_F05","C08E_F06","C08E_F07","C08E_F08"]]]],["Camp 8W",[["C08W_A",["C08W_A01","C08W_A02","C08W_A03","C08W_A04","C08W_A05","C08W_A06"]],["C08W_B",["C08W_B01","C08W_B02","C08W_B03","C08W_B04","C08W_B05","C08W_B06"]],["C08W_C",["C08W_C01","C08W_C02","C08W_C03","C08W_C04","C08W_C05","C08W_C06","C08W_C07"]],["C08W_D",["C08W_D01","C08W_D02","C08W_D03","C08W_D04","C08W_D05","C08W_D06"]],["C08W_E",["C08W_E01","C08W_E02","C08W_E03","C08W_E04","C08W_E05","C08W_E06"]],["C08W_F",["C08W_F01","C08W_F02","C08W_F03","C08W_F04","C08W_F05","C08W_F06"]]]],["Camp 9",[["C09_A",["C09_A01","C09_A02","C09_A03","C09_A04","C09_A05","C09_A06"]],["C09_B",["C09_B01","C09_B02","C09_B03","C09_B04","C09_B05"]],["C09_C",["C09_C01","C09_C02","C09_C03","C09_C04","C09_C05"]],["C09_D",["C09_D01","C09_D02","C09_D03","C09_D04","C09_D05","C09_D06"]],["C09_E",["C09_E01","C09_E02","C09_E03","C09_E04","C09_E05"]],["C09_F",["C09_F01","C09_F02","C09_F03","C09_F04","C09_F05"]],["C09_G",["C09_G01","C09_G02","C09_G03","C09_G04","C09_G05"]]]],["Kutupalong RC",[["KRC_A",[]],["KRC_B",[]],["KRC_C",[]],["KRC_D",[]],["KRC_E",[]],["KRC_F",[]],["KRC_G",[]]]],["Nayapara RC",[["NRC_B",[]],["NRC_C",[]],["NRC_D",[]],["NRC_E",[]],["NRC_H",[]],["NRC_I",[]],["NRC_P",[]]]]];
const hostLocations = {"Teknaf":[["Baharchhara",["বাহারছড়া","Baharchara"],[["Ward 1",[["Achar Bonia Para","আচার বনিয়া পাড়া"],["Bajar Para","বাজার পাড়া"],["Hatkhula Para","হাটখোলা পাড়া"],["Horachi Para","হরাচি পাড়া"],["Kãta chhorar Mukh","কাঁটা ছড়ার মুখ"],["Mora Para","মোরা পাড়া"],["Poshchim Nayapara","পশ্চিম নয়া পাড়া"],["Purbo Noyapara","পূর্ব নয়া পাড়া"],["Shamlapur Poshchim Para","শামলাপুর পশ্চিম পাড়া"],["ghona Para","ঘোনা পাড়া"]]],["Ward 2",[["Poshchim Jum Para","পশ্চিম জুম পাড়া"],["Purbo Jum Para","পূর্ব জুম পাড়া"],["Uttor Puran Para","উত্তর পুরান পাড়া"]]],["Ward 3",[["Deil Para","ডেইল পাড়া"],["Dokkhin Bajar Para","দক্ষিণ বাজার পাড়া"],["Majher Para","মাঝের পাড়া"],["Poshchim Bajar Para","পশ্চিম বাজার পাড়া"],["Purbo Bajar Para","পূর্ব বাজার পাড়া"],["Uttor Poshchim Para","উত্তর-পশ্চিম পাড়া"],["Uttor-Purbo Para","উত্তর-পূর্ব পাড়া"]]],["Ward 4",[["Chakma Para","চাকমা পাড়া"],["Chokidar Para","চকিদার পাড়া"],["Jum Para","জুম পারা"],["Notun Para","নতুন পাড়া"],["Poshchim Para","পশ্চিম পাড়া"],["Sordarpara / Deilpara","সর্দারপাড়া/ ডেইলপাড়া"]]],["Ward 5",[["Bainna Para / Kader Para","বাইন্না পারা/ কাদের পাড়া"],["Chakma Para","চাকমা পাড়া"],["Holobonia","হলবনিয়া"],["Mat Para","মাঠ পাড়া"],["Miyar Para","মিয়ার পাড়া"]]],["Ward 6",[["Guchchho Gram","গুচ্ছ গ্রাম"],["Jahaj Purbo Para / Deilor Mukh Para","জাহাজ পূর্ব পাড়া/ ডেইলের মুখ পাড়া"],["Jahajpura Mat Para","জাহাজপুরা মাঠ পাড়া"],["Jahajpura Poshchim Para","জাহাজপুরা পশ্চিম পাড়া"],["Jum Para","জুম  পাড়া"],["Mistri Para","মিস্ত্রি পাড়া"],["Puran Bajar Para","পুরান বাজার পাড়া"],["Uttor Del Para","উত্তর ডেইল পাড়া"]]],["Ward 7",[["Deil Para","ডেইল পাড়া"],["Dokkhin Hajom Para","দক্ষিণ হাজম পাড়া"],["Dokkhin Marishbonia","দক্ষিণ মারিশবনিয়া"],["Dokkhin Mathabhanga","দক্ষিণ মাথাভাঙ্গা"],["Uttor Hajom Para","উত্তর হাজম পাড়া"],["Uttor Marishbonia","উত্তর মারিশবনিয়া"],["Uttor Mathabhanga","উত্তর মাথাভাঙ্গা"]]],["Ward 8",[["Dokkhin Boro Del","দক্ষিণ  বড়ডেইল"],["Dokkhin Kochchhopia","দক্ষিণ কচ্ছপিয়া"],["Uttor Boro Del","উত্তর বড়ডেইল"],["Uttor Koch'cchopia","উত্তর কচ্ছপিয়া"]]],["Ward 9",[["Baag ghona","বাগ ঘোনা"],["Farom Para","ফারম পাড়া"],["Ghonar Para","ঘোনার পাড়া"],["Jumma Para","জুম্মা পাড়া"],["Khobora Para","খোবরা পাড়া"]]]]],["Nhila",["হ্নীলা","Nhilla"],[["Ward 1",[["Ali Akbar Para","আলী আকবর পাড়া"],["Bazar ghona","রোজার ঘোনা"],["Morichchha ghona","মরচ্ছিা ঘোনা"]]],["Ward 2",[["Naikkaung Khali","নাইক্ষং খালী"]]],["Ward 3",[["Fuler Deil","ফুলের ডেইল"],["Gudam Para","গুদাম পাড়া"],["Mog Para","মগ পাড়া"],["Purbo Sikdar Para","পূর্ব সিকদার পাড়া"],["Teli Para","তেলি পাড়া"],["Wabrang","ওয়াবরাং"]]],["Ward 4",[["Poshchim Pankhali","পশ্চিম পানখালী"],["Purbo Pankhali","পূর্ব পানখালী"]]],["Ward 5",[["Dakshin Natmura Para","দক্ষিণ নাটমুরা পাড়া"],["Dorga Para","দরগা পাড়া"],["Jalia Para","জালিয়া পাড়া"],["Natmura Para","নাটমুরা পাড়া"],["Poshchim Sikdar Para","পশ্চিম সিকদার পাড়া"]]],["Ward 6",[["Boro Lechowa Prang","বড় লেচোয়া প্রাং"],["Chhoto Lechowa Prang","ছোট লেচোয়া প্রাং"],["Ulochhamari","উলোছামরি"],["Ulochhamari Ashroyon Kendro","উলোছামরি আশ্রয়ন কেন্দ্র"],["Ulochhamari Konar Para","উলোছামরি কোনার পাড়া"]]],["Ward 7",[["Chowdhury Para","চৌধুরী পাড়া"],["Eskul Para","স্কুল পাড়া"],["Gazi Para","গাজি পাড়া"],["Jhumma Para","ঝুম্মা পাড়া"],["Madrasha Para","মাদ্রাসা পাড়া"],["Poshchim Rongi Khali","পশ্চিম রংগি খালী"],["Purbo Rongi Khali","পূর্ব রংগি খালী"],["Uttor Alikhali","উত্তর আলীখালী"]]],["Ward 8",[["Dokkhin Alikhali","দক্ষিণ আলীখালী"],["Dokkhin Leda","দক্ষিণ লেদা"],["Poshchim Leda","পশ্চিম লেদা"],["Purbo Leda","পূর্ব লেদা"]]],["Ward 9",[["Domdomia","দমদমিয়া"],["Jadimura","যাদিমুরা"],["Moucholi Para","মৌচলী পাড়া"],["Noyapara","নয়াপাড়া"]]]]],["Sabrang",["সাবরাং"],[["Ward 1",[["Bahar chhora","বাহার ছড়া"],["Beinga Para","বেইঙ্গা পাড়া"],["Chandoli Pari","চান্দলী পাড়া"],["Fote Ali Para","ফতে আলী পাড়া"],["Kurabuijja Para","কুরাবুইজ্যা পাড়া"],["Mundar Deil","মুন্ডার ডেইল"],["Uttor Noyapara","উত্তর নয়া পাড়া"]]],["Ward 2",[["Alir Del","আলীর ডেইল"],["Ashroyon","আশ্রয়ন"],["Guchchho Gram","গুচ্ছ গ্রাম"],["Hadur chhora","হাদুর ছড়া"],["Khurer Mukh","খুরের মুখ"],["Korachi Para","করাচি পাড়া"],["Koyangchhari","কোয়াংছড়ি"],["Kuwangchhori","কোয়াংছড়ি"]]],["Ward 3",[["Haria Khali","হারিয়া খালী"],["Kata Bonia","কাটা বনিয়া"],["Kochu Bonia","কচু বনিয়া"]]],["Ward 4",[["Bajar Para","বাজার পাড়া"],["Khoirati Para","খয়রাতি পাড়া"],["Mog Para","মগ পাড়া"],["Mondol Para","মন্ডল পাড়া"],["Panchhori Para","পানছড়ি পাড়া"],["Shikdar Para","সিকদার পাড়া"]]],["Ward 5",[["Achhar Bonia","আছার বনিয়া"],["Degillar Bil","ডেগিল্যার বিল"],["Lejir Para","লেজির পাড়া"],["Pendal Para","পেন্ডাল পাড়া"]]],["Ward 6",[["Jhina Para","ঝিনা পাড়া"],["Lafar ghona","লাফার ঘোনা"],["Noya Para","নোয়া পাড়া"],["Puran Para","পুরান পাড়া"]]],["Ward 7",[["Dokkhin","দক্ষিণ"],["Ghola Para","ঘোলা পাড়া"],["Haji Para","হাজী পাড়া"],["Majher","মাঝের"],["Poshchim Para","পশ্চিম পাড়া"]]],["Ward 8",[["Deil Para","ডেইল পাড়া"],["Konar Para","কোনার পাড়া"],["Uttor Para","উত্তর পাড়া"]]],["Ward 9",[["Bajar Para","বাজার পাড়া"],["Jalia Para","জালিয়া পাড়া"],["Kemp Para","ক্যাম্প পাড়া"],["Mistri Para","মিস্ত্রী পাড়া"]]]]],["Saint Martin",["সেন্ট মার্টিন"],[]],["Teknaf",["টেকনাফ"],[["Ward 1",[["Dorgar chhora","দরগার ছড়া"],["Habir chhora","হাবিব ছড়া"],["Mita Panir chhora","মিঠা পানির ছড়া"],["Rajarchhora","রাজার ছড়া"]]],["Ward 2",[["Hatiyar ghona","হাতিয়ার ঘোনা"],["Jahalia Para","জাহালিয়া পাড়া"],["Uttor Lengur Bil","উত্তর লেঙ্গুর বিল"],["Uttor Lombori Para","উত্তর লম্বরী পাড়া"]]],["Ward 3",[["Dokkhin Lengur Bil","দক্ষিণ লেঙ্গুর বিল"],["Matpara","মাঠ পাড়া"]]],["Ward 4",[["Notun Pollongpara","নতুন পল্লান পাড়া"]]],["Ward 5",[["Khondokar Para","খন্দকার পাড়া"],["Moheshkhalipara","মহেষখালিয়াপাড়া"]]],["Ward 6",[["Deilpara","ডেইলপাড়া"],["Godarbil","গোদারবিল"]]],["Ward 7",[["Chhoto Habir Para","ছোট হাবির পাড়া"],["Hajompara","হাজমপাড়া"],["Kochubonia","কচুবনিয়া"]]],["Ward 8",[["Borohabir Para","বড়হাবির পাড়া"],["Moulovi Para","মৌলভী পাড়া"],["Najir Para","নাজির পাড়া"],["Shilbonia Para","শীলবনিয়া পাড়া"]]],["Ward 9",[["Boroitoli","বড়ইতলি"],["Keromtoli","কেরমতলি"]]]]],["Teknaf Pourasabha",["টেকনাফ পৌরসভা","Teknaf Municipality"],[["Ward No. 01",[]],["Ward No. 02",[]],["Ward No. 03",[]],["Ward No. 04",[]],["Ward No. 05",[]],["Ward No. 06",[]],["Ward No. 07",[]],["Ward No. 08",[]],["Ward No. 09",[]]]],["Whykyong",["হোয়াইক্যং","Whykong"],[["Ward 1",[["Ghilatoli","ঘিলাতলী"],["Katakhali","কাটাখালী"],["Keruntoli","কেরুনতলী"],["Monirghona","মনিরঘোনা"],["Ulubonia","উলুবনিয়া"]]],["Ward 2",[["Amtoli","আমতলী"],["Balukhali","বালুখালী"],["Huwaikaung","হোয়াইক্যং"]]],["Ward 3",[["Kanjor Para","কানজর পাড়া"],["Lombabil","লম্বাবিল"],["Zimaungkhali","ঝিমংখালী"]]],["Ward 4",[["Doingakata","দৈংগ্যাকাটা"],["Horikhola","হরিখোলা"],["Laturilkhola","লাতুরীখোলা"],["Lombaghona","লম্বাঘোনা"]]],["Ward 5",[["Kombonia Para","কম্বনিয়া পাড়া"],["Kutubdia Para","কুতুবদিয়া পাড়া"],["Noyapara","নয়াপাড়া"]]],["Ward 6",[["Roikkaung","রইক্ষ্যং"]]],["Ward 7",[["Purbo Shatghoria Para","পূর্ব সাতঘরিয়া পাড়া"]]],["Ward 8",[["Kharangkhali","খারাংখালী"],["Nachhor Para","নাছর পাড়া"],["Poshchim Moheshkhalia Para","পঃ মহেশখালীয়া পাড়া"],["Purbo Moheshkhalia Para","পূর্ব মহেশখালীয়া পাড়া"]]],["Ward 9",[["Poshchim Shatghoria Para","পঃ সাতঘরিয়া পাড়া"],["Rujarghona","রোজারঘোনা"],["Uncchiprang","উনছিপ্রাং"]]]]]],"Ukhiya":[["Haldia Palang",["হলদিয়াপালং","Haldia Palong"],[["Ward 1",[["Dakshin Mariccha","দক্ষিণ মরিচ্যা"],["Goraiyadwip","গোরাইয়াদ্বীপ"],["Mariccha Modhughona","মরিচ্যা মধুঘোনা"],["Mariccha Palong","মরিচ্যা পালং"],["Paschim Mariccha","পশ্চিম মরিচ্যা"],["Purba Mariccha","পূর্ব মরিচ্যা"]]],["Ward 2",[["Baindojja Ghona","বান্দজ্যা ঘোনা"],["Chayakhola","ছায়াখোলা"],["Halukia","হালুকিয়া"],["Paglir Bil","পাগলির বিল"],["Paschim Paglir Bil","পশ্চিম পাগরির বিল"]]],["Ward 3",[["Boktatoli","বক্তাতলী"],["Chayakhola","ছায়াখোলা"],["Lengur Bil","লেঙ্গুর বিল"],["Uttor Borobil","উত্তর বড়বিল"]]],["Ward 4",[["Adorshogram","আদর্শগ্রাম"],["Angshik Nalbania","আংশিক নলবনিয়া"],["Khewachari","খেওয়াছড়ি"],["Lomba Bill","লম্বাবিল"],["Pata Bari","পাতাবাড়ী"],["Purba Haldiya","পূর্ব হলদিয়া"]]],["Ward 5",[["Ghatir Para","ঘাটির পাড়া"],["Holudbonia","হলুদবনিয়া"],["Jolar Para","জোলার পাড়া"],["Madhyam Haldia","মধ্যম হলদিয়া"],["Nalbania","নলবনিয়া"],["Nasir Para","নাসির পাড়া"],["Sikdar Para","সিকদার পাড়া"]]],["Ward 6",[["Dakua Para","ডাকুয়া পাড়া"],["Jambagan","জামবাগান"],["Moulavi Para","মৌলভী পাড়া"],["Paschim Haldia","পশ্চিম হলদিয়া"],["Pollan Para","পল্লান পাড়া"]]],["Ward 7",[["Achot Ali Para","আছত আলী পাড়া"],["Class para","ক্লাস পাড়া"],["Dakshin Class Para","দক্ষিণ ক্লাস পাড়া"],["Hatir Ghona","হাতির ঘোনা"],["Moulavi Para","মৌলভী পাড়া"],["Paschim Borobill","পশ্চিম বড়বিল"],["Rumkha Borobill","রুমখা বড়বিল"]]],["Ward 8",[["Hajir Para","হাজীর পাড়া"],["Jonab Ali Para","জনাব আলী পাড়া"],["Mohajon Para","মহাজন পাড়া"],["Notun Para","নতুন পাড়া"],["Rumkha Barua para","রুমখা বড়ুয়া পাড়া"],["Rumkha Napit Para","রুমখা নাপিত পাড়া"],["Rumkha Shil Para","রুমখা শীল পাড়া"]]],["Ward 9",[["Hajir Para","হাজীর পাড়া"],["Paschim Barua Para","পশ্চিম বড়ুয়া পাড়া"],["Rumkha Bazar","রুমখা বাজার"],["Rumkha Chowdhury Para","রুমখা চৌধুরী পাড়া"],["Rumkha Kolal Para","রুমখা কোলাল পাড়া"],["Rumkha Matobbor Para","রুমখা মাতব্বর পাড়া"],["Rumkha Palong","রুমখা পালং"]]]]],["Jalia Palang",["জালিয়াপালং","Jalia Palong"],[["Ward 1",[["Anair Para","আনাইরপাড়া"],["Chak Kata","চাক কাটা"],["Char Para","চরপাড়া"],["Dakshin Painyashia","দঃ পাইন্যাশিয়া"],["Fokira Baper para","ফকিরা বাপেরপাড়া"],["Jumma para","জুম্মাপাড়া"],["Miyaji Para","মিয়াজীপড়া"],["Paschim Painyashia","পঃ পাইন্যাশিয়া"],["Purba Painyashia (Barua Para)","পূর্ব পাইন্যাশিয়া (বড়ুয়া পাড়া)"]]],["Ward 2",[["Bit Office Para","বিট অফিসপাড়া"],["Dakshin Paschim Sonaichori","দঃ পঃ সোনাইছড়ি"],["Dakshin Sonaichori","দঃ সোনাইছড়ি"],["Dopar Dail","দোপার ডেইল"],["Goraiar dip","গোরাইয়ারদ্বীপ"],["Lambori Para","লম্বরীপাড়া"],["Paschim Sonaichori","পঃ সোনাইছড়ি"],["Somitir Ghona","সমিতির ঘোনা"],["Sowdagar para","সওদাগরপাড়া"],["Uttar Sonaichori","উত্তর সোনাইছড়ি"]]],["Ward 3",[["Dakshin Sonar Para","দঃ সোনারপাড়া"],["Ghatghor Para","ঘাটঘরপাড়া"],["Ghonar Mor","ঘোনার মোড়"],["Paschim Sonarpara","পঃ সোনারপাড়া"],["Purba Sonarpara","পূর্ব সোনারপাড়া"],["Union Parishad Para","ইউনিয়ন পরিষদ পাড়া"],["Uttar Sonar para","উত্তর সোনারপাড়া"]]],["Ward 4",[["Dail Para","ডেইল পাড়া"],["Toin Para (Ashrayan Kendro)","টইন পাড়া (আশ্রয়ণ কেন্দ্র)"],["Uttar Nidaniya","উত্তর নিদানিয়া"]]],["Ward 5",[["Dakshin Nidaniya","দঃ নিদানিয়া"],["Madhyam Nidaniya","মধ্যম নিদানিয়া"],["Nidaniya","নিদানিয়া"],["Purba Nurar Dail","পূর্ব নুরার ডেইল"]]],["Ward 6",[["Boro Inani","বড় ইনানী"],["Choto Inani","ছোট ইনানী"]]],["Ward 7",[["Bailla Khali","বাইল্যাখালী"],["Chengchori","চেংছড়ি"],["Imamer Dail","ইমামের ডেইল"],["Mohammad Shofir Bill","মোঃ শফির বিল"],["Patuartek","পাটুয়ারটেক"],["Rupopoti","রূপপতি"]]],["Ward 8",[["Chepot khali","ছেপটখালী"],["Chowang Khali","চোয়াংখালী"],["Guccgho Grame","গুচ্ছ গ্রাম"],["Madar Boniya","মাদার বনিয়া"],["Madar Boniya (Chakmapara)","মাদার বনিয়া (চাকমাপাড়া)"]]],["Ward 9",[["Chepot khali","ছেপটখালী"],["Konar Para","কোনারপাড়া"],["Mon khali","মনখালী"],["Mon khali(Chakmapara)","মনখালী (চাকমা পাড়া)"]]]]],["Palangkhali",["পালংখালী","Palong Khali"],[["Ward 1",[["Hindupara Balukhali","হিন্দুপাড়া বালুখালী"],["Jumerchara Balukhali","জুমেরছড়া বালুখালী"],["Paschim Balukhali","পশ্চিম বালুখালী"],["Purba Para Balukhali","পূর্বপাড়া বালুখালী"],["Ukhiarghat Balukhali","উখিয়ারঘাট বালুখালী"]]],["Ward 2",[["Balukhali Pan Bazar","বালুখালী পান বাজার"],["Balukhalir chara","বালুখালীর ছড়া"],["Banurkhil","বানুর খিল"],["Dakshin Balukhali","দক্ষিণ বালখালী"],["Dhamankhali","ধামনখালী"],["Shialiapara","শিয়ালিয়া পাড়া"]]],["Ward 3",[["North Rahmater Bill","উত্তর রহমতেরবিল"],["Rahmater Bill","রহমতেরবিল"],["South Rahmater Bill","দক্ষিণ রহমতেরবিল"]]],["Ward 4",[["Churakhola","চুরাখোলা"],["Ghonarpara","ঘোনারপাড়া"],["Goujoghona","গৌজঘোনা"],["Paschim Thaingkhali","পশ্চিম থাইংখালী"],["Tenjimarkhola","তাজনিমারখোলা"],["Thaingkhali","থাইংখালী"]]],["Ward 5",[["Asharpara","আশার পাড়া"],["Hakimpara","হাকিমপাড়া"],["Jamtali","জামতলী"],["Panditpara","পন্ডিতপাড়া"],["Putibania","পুটিবনিয়া"]]],["Ward 6",[["Bottoli","বটতলী"],["Mocharkhola","মোছারখোলা"],["Telkhola","তেলখোলা"]]],["Ward 7",[["Gayalmara","গয়ালমারা"],["Palong Khali","পালংখালী"],["Paschim Palong Khali","পশ্চিম পালংখালী"],["Purba Palong Khali","পূর্ব পালংখালী"]]],["Ward 8",[["Madhyam Farir bil","মধ্যম ফারিরবিল"],["Nalbania","নলবনিয়া"],["Paschim Farir bil","পশ্চিম ফারিরবিল"],["Vaditali","ভাদিতলী"]]],["Ward 9",[["Anjuman Para","আনজুমানপাড়া"],["Purba Farir Bil","পূর্ব ফারিরবিল"]]]]],["Rajapalang",["রাজাপালং","Raja Palong"],[["Ward 1",[["Pinjir Kul","পিনজিরকুল"],["Rajarkul","রাজারকুল"],["Tutur Bill","তুতুর বিল"]]],["Ward 2",[["Dakshin Pukuria","দক্ষিণ পুকুরিয়া"],["Kamariar Bill","কামারিয়ারবিল"],["Kashiyar Bill","কাশিয়ারবিল"],["Raja Palong","রাজা পালং"],["Uttar Pukuria","উত্তর পুকুরিয়া"]]],["Ward 3",[["Bagan Pahar","বাগান পাহাড়"],["Chengkhola","চেংখোলা"],["Dochori","দোছড়ী"],["Harashiya","হারাশিয়া"],["Horin Mara","হরিণ মারা"],["Khoyrati Para","খয়রাতি পাড়া"]]],["Ward 4",[["Chakboita","চাকবৈটা"],["Paschaim Digliya Palong","পশ্চিম ডিগলিয়া পালং"],["Purba Digliya Palong","পূর্ব ডিগলিয়া পাল"]]],["Ward 5",[["Gilatoli","গিলাতলী"],["Malvita","মালভিটা"],["Patabari","পাতাবাড়ি"],["Sikdar Bill","সিকদার বিল"]]],["Ward 6",[["Ali vita","আলীভিটা"],["Falia para","ফালিয়াপাড়া"],["Ghila toil","ঘিলাতলী"],["Ghonar para","ঘোনারপাড়া"],["Hajir para","হাজীরপাড়া"],["Kajir para","কাজীরপাড়া"],["Konar para","কোনারপাড়া"],["Machkaria","মাছকারিয়া"],["Modhur chora","মধুর ছড়া"],["Moulavi Para","মৌলভী পাড়া"],["Muhuri para","মুহুরিপাড়া"],["Oala palong","ওয়ালাপালং"],["Paschim Dargah bill","পঃ দরগাবিল"],["Shiler chora","শিলের ছড়া"]]],["Ward 7",[["Dail para","ডেইলপাড়া"],["Koroiboniya","করইবনিয়া"],["Purba taipalong","পূর্ব টাইপালং"],["Taipalong","টাইপালং"],["Tulatoli","তুলাতলি"]]],["Ward 8",[["Lomba Ghona","লম্বাঘোনা"],["Paschim Dargar Bill","পশ্চিম দরগারবিল"],["Purba Dargar Bill","পূর্ব দরগারবিল"],["TNT Para","টি এন্ড টি পাড়া"]]],["Ward 9",[["Dhollaghona","ধল্যাঘোনা"],["Hajom Para","হাজমপাড়া"],["Hangor Ghona","হাঙ্গর ঘোনা"],["Kutu Palong PF Para","কুতুপালং পি এফ পাড়া"],["Kutu Palong Paschim Para","কুতুপালং পশ্চিম পাড়া"],["Patabari","পাতাবাড়ি"],["Soiler Dheba","শৈলেরঢেবা"]]]]],["Ratnapalang",["রত্নাপালং","Ratna Palong"],[["Ward 1",[["Amirjan Baperpara","আমিরজান বাপেরপাড়া"],["Hakim Ali Matborpara","হাকিমআলী মাতবরপাড়া"],["Khondokarpara","খোন্দকারপাড়া"],["Kot Bazar","কোটবাজার"],["Moddho Ratnapalong","মধ্যরত্নাপালং"],["Purboratna Sardarpara","পূর্বরত্না সর্দারপাড়া"],["Valukia Matborpara","ভালুকিয়া মাতবরপাড়া"]]],["Ward 2",[["Abchharbaperpara","আবছারবাপেরপাড়া"],["Sardarpara Telipara","সর্দারপাড়া তেলীপাড়া"],["Thimchhari","থিমছড়ি"],["Valukia Majherpara","ভালূকিয়া মাঝেরপাড়া"],["Valukia Matborpara","ভালুকিয়া মাতবরপাড়া"]]],["Ward 3",[["Kholur Baperpara","খলুর বাপেরপাড়া"],["Moddho Valukia Majherpara","মধ্য ভালুকিয়া মাঝেরপাড়া"],["Purbokul","পূর্বকুল"],["Thimchhari","থিমছড়ি"],["Tulatali","তুলাতলী"]]],["Ward 4",[["Aamtali","আমতলী"],["Foizabaperpara","ফৈজাবাপেরপাড়া"],["Harufakirpara","হারুফকিরপাড়া"]]],["Ward 5",[["Chakboitha","চাকবৈঠা"],["Koroibonia","করইবনিয়া"],["Lombaghona","লম্বাঘোনা"],["Sikoler Deba","সিকলের ডেবা"]]],["Ward 6",[["Goyalmara","গয়ালমারা"],["Jafor Pollanpara","জাফর পল্লানপাড়া"]]],["Ward 7",[["Ruhullardeba","রুহুল্লারডেবা"],["Telipara","তেলীপাড়া"]]],["Ward 8",[["Ratnapalong Tekpara","রত্নাপালং টেকপাড়া"],["Ruhullardeba","রুহুল্লারডেবা"]]],["Ward 9",[["Paschimratna","পশ্চিমরত্না"],["Sadrikata","সাদৃকাটা"]]]]]]};
// Source labels are preserved. The data contains only sub-blocks with verified parent IDs.
const campLevels = ['camp', 'block', 'subblock'];
const campLabels = {camp:'Camp', block:'Block', subblock:'Sub-block'};
const campFormats = {
  camp:'Format: Camp 21 or Camp 4 Extension. Use the official name.',
  block:'Format: C21_A (camp code, underscore, block label).',
  subblock:'Format: C21_A01 (camp code, underscore, block label and sub-block number). Preserve official punctuation, for example C20X-D01.'
};
const campKey = value => value.trim().toLowerCase().replace(/[\s_-]+/g, '');
const campUpazilaFor = value => Object.keys(CAMP_UPAZILAS).find(area =>
  CAMP_UPAZILAS[area].some(camp => campKey(camp) === campKey(value))) || '';

function mountCampPicker(fields, enabled, notify, shared = false) {
  function choices(level) {
    const upazila = fields.upazila?.value;
    if (level === 'camp') return fields.upazila ? (CAMP_UPAZILAS[upazila] || []) : campLocations.map(([name]) => name);
    if (fields.upazila) {
      const known = campUpazilaFor(fields.camp.value);
      if (!upazila || (known && known !== upazila)) return [];
    }
    const blocks = campLocations.find(([name]) => campKey(name) === campKey(fields.camp.value))?.[1] || [];
    return level === 'block' ? blocks.map(([name]) => name) :
      blocks.find(([name]) => campKey(name) === campKey(fields.block.value))?.[1] || [];
  }
  return mountLocationPicker(fields, enabled, notify, {
    levels: campLevels, labels: campLabels, formats: campFormats, choices, shared,
    inferUpazila: () => campUpazilaFor(fields.camp.value)
  });
}

const hostLevels = ['union', 'ward', 'village'];
const hostLabels = {union:'Union / Municipality', ward:'Ward', village:'Village / Para'};
const hostFormats = {
  union:'Enter the official union or municipality name, e.g. Palangkhali or Teknaf Pourasabha.',
  ward:'Enter the official ward label, e.g. Ward 1 or Ward No. 01.',
  village:'Enter the exact village or para name as recorded by the local authority.'
};

function hostWardAliases(name) {
  const number = Number(name.match(/\d+$/)?.[0]);
  const padded = String(number).padStart(2, '0');
  return ['Ward ' + number, 'Ward ' + padded, 'Ward No. ' + padded];
}

function mountHostLocationPicker(fields, enabled, notify, shared = false) {
  function entries(level) {
    const area = campKey(fields.upazila.value);
    const unions = hostLocations[area === 'ukhia' || area === 'ukhiya' ? 'Ukhiya' : area === 'teknaf' ? 'Teknaf' : ''] || [];
    if (level === 'union') return unions;
    const union = unions.find(([name, aliases]) => [name, ...aliases].some(label => campKey(label) === campKey(fields.union.value)));
    const wards = union?.[2] || [];
    if (level === 'ward') return wards.map(([name]) => [name, hostWardAliases(name)]);
    return (wards.find(([name]) => [name, ...hostWardAliases(name)]
      .some(label => campKey(label) === campKey(fields.ward.value)))?.[1] || [])
      .map(([name, bangla]) => [name, [bangla]]);
  }
  return mountLocationPicker(fields, enabled, notify, {
    levels: hostLevels, labels: hostLabels, formats: hostFormats, shared,
    choices: level => entries(level).map(([name]) => name),
    matchLabels: level => new Map(entries(level).map(([name, aliases]) => [name, [name, ...aliases]]))
  });
}

function mountLocationPicker(fields, enabled, notify, {levels, labels, formats, choices, matchLabels, inferUpazila, shared}) {
  const controls = {};
  const upazila = fields.upazila;
  const inputs = Object.fromEntries(levels.map(level => [level, fields[level]]));
  if (levels.some(level => !inputs[level])) return () => {};
  const create = tag => document.createElement(tag);
  const other = '__other__';
  let snapshot = '';

  function fill(level, selection) {
    const {select, search, matches, status} = controls[level];
    const terms = search.value.normalize('NFKC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || [];
    const values = choices(level);
    const aliases = matchLabels?.(level);
    const filtered = values.filter(item => {
      const text = (aliases?.get(item) || [item]).map(label => campKey(label.normalize('NFKC')));
      return terms.every(term => text.some(label => label.includes(term)));
    });
    const options = values.filter(item => item === selection || filtered.includes(item));
    select.replaceChildren(new Option('Select ' + labels[level].toLowerCase(), ''),
      ...options.map(item => new Option(item, item)), new Option('Other', other));
    select.value = selection;
    matches.replaceChildren();
    matches.hidden = !terms.length;
    status.textContent = terms.length ? (filtered.length
      ? filtered.length + (filtered.length === 1 ? ' match' : ' matches')
      : 'No matches. Choose Other to enter the exact name.') : '';
    if (!terms.length) return;
    for (const item of filtered.length ? filtered : [other]) {
      const row = create('li');
      const choice = create('button');
      choice.type = 'button';
      choice.textContent = item === other ? 'Other' : item;
      choice.addEventListener('click', () => {
        select.value = item;
        select.dispatchEvent(new Event('change'));
        if (item !== other) search.focus();
      });
      row.append(choice);
      matches.append(row);
    }
  }

  function sync(force = false) {
    const active = enabled();
    if (active && upazila && !upazila.value && inferUpazila) upazila.value = inferUpazila();
    const state = JSON.stringify([active, upazila?.value, ...levels.map(level => inputs[level].value)]);
    if (!force && snapshot === state) return;
    snapshot = state;
    for (const [index, level] of levels.entries()) {
      const input = inputs[level], ui = controls[level];
      ui.group.hidden = !active;
      if (!active) { ui.manual = false; ui.search.value = ''; }
      const ready = (!upazila || Boolean(upazila.value)) &&
        (index === 0 || Boolean(inputs[levels[index - 1]].value.trim()));
      const aliases = matchLabels?.(level);
      const known = choices(level).find(item => (aliases?.get(item) || [item])
        .some(label => campKey(label) === campKey(input.value)));
      const selection = ui.manual ? other : known || (input.value ? other : '');
      fill(level, selection);
      ui.select.disabled = !active || !ready;
      ui.search.disabled = !active || !ready;
      if (active || !shared) {
        input.hidden = active && (selection !== other || !ready);
        input.required = ui.required && (!active || (ready && selection === other));
      }
      ui.select.required = ui.required && active && ready;
      ui.hint.hidden = !active || !ready || selection !== other;
    }
  }

  for (const [index, level] of levels.entries()) {
    const input = inputs[level];
    const group = create('div'), search = create('input'), select = create('select'), hint = create('small');
    const matches = create('ul'), status = create('small');
    group.className = 'camp-picker';
    matches.className = 'camp-matches';
    matches.id = 'camp-matches-' + level;
    matches.setAttribute('aria-label', 'Matching ' + labels[level].toLowerCase() + ' choices');
    status.className = 'option-search-status';
    status.setAttribute('role', 'status');
    search.setAttribute('aria-controls', matches.id);
    search.type = 'search';
    input.setAttribute('aria-label', input.getAttribute('aria-label') || 'Exact ' + labels[level].toLowerCase());
    search.autocomplete = 'off';
    search.placeholder = 'Search ' + labels[level].toLowerCase();
    search.setAttribute('aria-label', search.placeholder);
    select.setAttribute('aria-label', labels[level] + ' options');
    hint.textContent = formats[level];
    hint.className = 'option-search-status';
    hint.id = 'camp-format-' + level;
    input.setAttribute('aria-describedby', [input.getAttribute('aria-describedby'),hint.id].filter(Boolean).join(' '));
    group.append(search, status, matches, select, hint);
    input.before(group);
    controls[level] = {group,search,select,hint,matches,status,required:input.required,manual:false};
    search.addEventListener('input', () => fill(level, select.value));
    group.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Escape' && !matches.hidden) {
        event.preventDefault();
        event.stopPropagation();
        search.value = '';
        fill(level, select.value);
        search.focus();
      } else if (event.target === search && ['Enter', 'ArrowDown'].includes(event.key)) {
        event.preventDefault();
        const first = matches.querySelector('button');
        if (first) first.focus();
        else select.focus();
      }
    });
    select.addEventListener('change', () => {
      controls[level].manual = select.value === other;
      input.value = controls[level].manual ? '' : select.value;
      search.value = '';
      for (const child of levels.slice(index + 1)) {
        inputs[child].value = '';
        controls[child].search.value = '';
        controls[child].manual = false;
      }
      sync(true);
      notify(input);
      if (controls[level].manual) input.focus();
    });
    input.addEventListener('input', () => {
      if (enabled()) {
        for (const child of levels.slice(index + 1)) {
          inputs[child].value = '';
          controls[child].manual = false;
          controls[child].search.value = '';
        }
      }
      sync(true);
    });
  }
  if (upazila) upazila.addEventListener('input', () => {
    for (const level of levels) {
      inputs[level].value = '';
      controls[level].search.value = '';
      controls[level].manual = false;
    }
    sync(true);
  });
  sync();
  return sync;
}

const whoWhzReference = {
  "wfl-boys": {"start":450,"l":-0.3521,"ms":[[2.441,0.09182],[2.4577,0.09176],[2.4744,0.0917],[2.4911,0.09164],[2.5078,0.09159],[2.5244,0.09153],[2.5411,0.09147],[2.5578,0.09141],[2.5744,0.09135],[2.5911,0.09129],[2.6077,0.09124],[2.6244,0.09118],[2.6411,0.09112],[2.6578,0.09106],[2.6745,0.091],[2.6913,0.09094],[2.7081,0.09088],[2.7249,0.09083],[2.7417,0.09077],[2.7586,0.09071],[2.7755,0.09065],[2.7925,0.09059],[2.8095,0.09053],[2.8266,0.09047],[2.8437,0.09042],[2.8609,0.09036],[2.8782,0.0903],[2.8955,0.09024],[2.9129,0.09018],[2.9304,0.09012],[2.948,0.09007],[2.9657,0.09001],[2.9835,0.08995],[3.0014,0.08989],[3.0195,0.08983],[3.0377,0.08977],[3.056,0.08972],[3.0745,0.08966],[3.0931,0.0896],[3.1119,0.08954],[3.1308,0.08948],[3.1499,0.08943],[3.1691,0.08937],[3.1884,0.08931],[3.2079,0.08925],[3.2276,0.08919],[3.2473,0.08913],[3.2672,0.08908],[3.2873,0.08902],[3.3075,0.08896],[3.3278,0.0889],[3.3482,0.08884],[3.3688,0.08878],[3.3894,0.08872],[3.4102,0.08867],[3.4311,0.08861],[3.4522,0.08855],[3.4733,0.08849],[3.4946,0.08843],[3.5161,0.08837],[3.5376,0.08831],[3.5593,0.08825],[3.5812,0.08819],[3.6032,0.08813],[3.6254,0.08807],[3.6477,0.08801],[3.6702,0.08795],[3.6929,0.08789],[3.7157,0.08783],[3.7388,0.08777],[3.762,0.08771],[3.7855,0.08765],[3.8092,0.08759],[3.833,0.08753],[3.8571,0.08747],[3.8814,0.08741],[3.9059,0.08735],[3.9306,0.08729],[3.9555,0.08723],[3.9806,0.08717],[4.006,0.08711],[4.0315,0.08705],[4.0572,0.08699],[4.0831,0.08693],[4.1092,0.08687],[4.1354,0.08681],[4.1619,0.08675],[4.1885,0.08669],[4.2153,0.08663],[4.2422,0.08657],[4.2693,0.08651],[4.2965,0.08645],[4.3239,0.08639],[4.3513,0.08633],[4.3789,0.08627],[4.4066,0.08621],[4.4344,0.08615],[4.4623,0.0861],[4.4903,0.08604],[4.5185,0.08598],[4.5467,0.08592],[4.575,0.08586],[4.6034,0.0858],[4.6319,0.08575],[4.6605,0.08569],[4.6892,0.08563],[4.718,0.08558],[4.7469,0.08552],[4.7758,0.08546],[4.8048,0.08541],[4.8338,0.08535],[4.8629,0.08529],[4.892,0.08524],[4.9212,0.08518],[4.9504,0.08513],[4.9796,0.08507],[5.0088,0.08502],[5.0381,0.08497],[5.0673,0.08491],[5.0966,0.08486],[5.1259,0.08481],[5.1551,0.08475],[5.1844,0.0847],[5.2137,0.08465],[5.2429,0.0846],[5.2721,0.08455],[5.3014,0.08449],[5.3306,0.08444],[5.3598,0.08439],[5.3889,0.08434],[5.418,0.0843],[5.4471,0.08425],[5.4762,0.0842],[5.5053,0.08415],[5.5343,0.0841],[5.5632,0.08406],[5.5922,0.08401],[5.621,0.08397],[5.6499,0.08392],[5.6787,0.08388],[5.7074,0.08383],[5.7361,0.08379],[5.7647,0.08375],[5.7933,0.0837],[5.8217,0.08366],[5.8501,0.08362],[5.8784,0.08358],[5.9067,0.08354],[5.9348,0.0835],[5.9628,0.08346],[5.9907,0.08342],[6.0185,0.08339],[6.0461,0.08335],[6.0737,0.08331],[6.1011,0.08328],[6.1284,0.08324],[6.1556,0.08321],[6.1827,0.08317],[6.2096,0.08314],[6.2365,0.08311],[6.2632,0.08308],[6.2899,0.08304],[6.3164,0.08301],[6.3428,0.08298],[6.3692,0.08295],[6.3954,0.08292],[6.4215,0.0829],[6.4475,0.08287],[6.4735,0.08284],[6.4993,0.08281],[6.5251,0.08279],[6.5508,0.08276],[6.5764,0.08273],[6.6019,0.08271],[6.6273,0.08268],[6.6527,0.08266],[6.678,0.08264],[6.7033,0.08261],[6.7284,0.08259],[6.7535,0.08257],[6.7786,0.08255],[6.8035,0.08253],[6.8285,0.08251],[6.8533,0.08249],[6.8781,0.08247],[6.9028,0.08245],[6.9275,0.08243],[6.9521,0.08241],[6.9766,0.0824],[7.0011,0.08238],[7.0255,0.08236],[7.0499,0.08235],[7.0742,0.08233],[7.0984,0.08232],[7.1226,0.0823],[7.1467,0.08229],[7.1708,0.08228],[7.1948,0.08227],[7.2188,0.08225],[7.2427,0.08224],[7.2666,0.08223],[7.2905,0.08222],[7.3143,0.08221],[7.338,0.0822],[7.3617,0.08219],[7.3854,0.08218],[7.4091,0.08218],[7.4327,0.08217],[7.4563,0.08216],[7.4799,0.08216],[7.5034,0.08215],[7.5269,0.08214],[7.5504,0.08214],[7.5738,0.08214],[7.5973,0.08213],[7.6206,0.08213],[7.644,0.08213],[7.6673,0.08212],[7.6906,0.08212],[7.7138,0.08212],[7.737,0.08212],[7.7602,0.08212],[7.7834,0.08212],[7.8065,0.08212],[7.8296,0.08212],[7.8526,0.08212],[7.8757,0.08212],[7.8986,0.08213],[7.9216,0.08213],[7.9445,0.08213],[7.9674,0.08214],[7.9903,0.08214],[8.0132,0.08214],[8.036,0.08215],[8.0588,0.08215],[8.0816,0.08216],[8.1044,0.08217],[8.1272,0.08217],[8.15,0.08218],[8.1727,0.08219],[8.1955,0.08219],[8.2183,0.0822],[8.241,0.08221],[8.2638,0.08222],[8.2865,0.08223],[8.3092,0.08224],[8.332,0.08225],[8.3547,0.08226],[8.3774,0.08227],[8.4001,0.08228],[8.4227,0.08229],[8.4454,0.0823],[8.468,0.08231],[8.4906,0.08232],[8.5132,0.08233],[8.5358,0.08235],[8.5583,0.08236],[8.5808,0.08237],[8.6032,0.08238],[8.6257,0.0824],[8.648,0.08241],[8.6704,0.08242],[8.6927,0.08243],[8.715,0.08245],[8.7372,0.08246],[8.7594,0.08248],[8.7815,0.08249],[8.8036,0.0825],[8.8257,0.08252],[8.8477,0.08253],[8.8697,0.08254],[8.8916,0.08256],[8.9135,0.08257],[8.9353,0.08259],[8.9571,0.0826],[8.9788,0.08262],[9.0005,0.08263],[9.0221,0.08264],[9.0436,0.08266],[9.0651,0.08267],[9.0865,0.08269],[9.1079,0.0827],[9.1292,0.08272],[9.1504,0.08273],[9.1716,0.08274],[9.1927,0.08276],[9.2137,0.08277],[9.2347,0.08278],[9.2557,0.0828],[9.2766,0.08281],[9.2974,0.08283],[9.3182,0.08284],[9.339,0.08285],[9.3597,0.08287],[9.3803,0.08288],[9.401,0.08289],[9.4215,0.0829],[9.442,0.08292],[9.4625,0.08293],[9.4829,0.08294],[9.5032,0.08295],[9.5235,0.08297],[9.5438,0.08298],[9.5639,0.08299],[9.5841,0.083],[9.6041,0.08301],[9.6241,0.08302],[9.644,0.08303],[9.6639,0.08305],[9.6836,0.08306],[9.7033,0.08307],[9.723,0.08307],[9.7425,0.08308],[9.762,0.08309],[9.7814,0.0831],[9.8007,0.08311],[9.82,0.08312],[9.8392,0.08312],[9.8583,0.08313],[9.8773,0.08314],[9.8963,0.08314],[9.9152,0.08315],[9.9341,0.08315],[9.9528,0.08316],[9.9716,0.08316],[9.9902,0.08317],[10.0088,0.08317],[10.0274,0.08317],[10.0459,0.08318],[10.0643,0.08318],[10.0827,0.08318],[10.1011,0.08318],[10.1194,0.08318],[10.1377,0.08318],[10.1559,0.08318],[10.1741,0.08318],[10.1923,0.08317],[10.2105,0.08317],[10.2286,0.08317],[10.2468,0.08316],[10.2649,0.08316],[10.2831,0.08315],[10.3012,0.08315],[10.3194,0.08314],[10.3376,0.08313],[10.3558,0.08313],[10.3741,0.08312],[10.3923,0.08311],[10.4107,0.0831],[10.4291,0.08309],[10.4475,0.08308],[10.466,0.08307],[10.4845,0.08305],[10.5031,0.08304],[10.5217,0.08303],[10.5405,0.08301],[10.5592,0.083],[10.5781,0.08298],[10.597,0.08297],[10.6161,0.08295],[10.6352,0.08293],[10.6544,0.08291],[10.6737,0.0829],[10.6931,0.08288],[10.7126,0.08286],[10.7322,0.08284],[10.752,0.08282],[10.7718,0.08279],[10.7918,0.08277],[10.8119,0.08275],[10.8321,0.08273],[10.8524,0.0827],[10.8728,0.08268],[10.8934,0.08265],[10.9142,0.08263],[10.935,0.0826],[10.956,0.08258],[10.9772,0.08255],[10.9985,0.08252],[11.0199,0.08249],[11.0415,0.08246],[11.0632,0.08244],[11.0851,0.08241],[11.1071,0.08238],[11.1293,0.08235],[11.1516,0.08231],[11.174,0.08228],[11.1966,0.08225],[11.2193,0.08222],[11.2422,0.08219],[11.2651,0.08215],[11.2882,0.08212],[11.3114,0.08209],[11.3347,0.08205],[11.3581,0.08202],[11.3817,0.08198],[11.4053,0.08195],[11.429,0.08191],[11.4529,0.08188],[11.4768,0.08184],[11.5007,0.08181],[11.5248,0.08177],[11.549,0.08174],[11.5732,0.0817],[11.5975,0.08166],[11.6218,0.08163],[11.6462,0.08159],[11.6707,0.08156],[11.6952,0.08152],[11.7198,0.08148],[11.7444,0.08145],[11.769,0.08141],[11.7937,0.08138],[11.8184,0.08134],[11.8431,0.08131],[11.8678,0.08128],[11.8926,0.08124],[11.9173,0.08121],[11.9421,0.08118],[11.9668,0.08114],[11.9916,0.08111],[12.0163,0.08108],[12.0411,0.08105],[12.0658,0.08102],[12.0905,0.08099],[12.1152,0.08096],[12.1398,0.08093],[12.1645,0.0809],[12.1891,0.08087],[12.2136,0.08084],[12.2382,0.08082],[12.2627,0.08079],[12.2871,0.08076],[12.3116,0.08074],[12.336,0.08071],[12.3603,0.08069],[12.3846,0.08067],[12.4089,0.08064],[12.4332,0.08062],[12.4574,0.0806],[12.4815,0.08058],[12.5057,0.08056],[12.5298,0.08054],[12.5538,0.08052],[12.5778,0.0805],[12.6017,0.08048],[12.6257,0.08047],[12.6495,0.08045],[12.6734,0.08044],[12.6972,0.08042],[12.7209,0.08041],[12.7446,0.08039],[12.7683,0.08038],[12.792,0.08037],[12.8156,0.08035],[12.8392,0.08034],[12.8628,0.08033],[12.8864,0.08032],[12.9099,0.08031],[12.9334,0.0803],[12.9569,0.0803],[12.9804,0.08029],[13.0038,0.08028],[13.0273,0.08027],[13.0507,0.08027],[13.0742,0.08026],[13.0976,0.08026],[13.1209,0.08025],[13.1443,0.08025],[13.1677,0.08025],[13.191,0.08025],[13.2143,0.08025],[13.2376,0.08024],[13.2609,0.08024],[13.2842,0.08024],[13.3075,0.08025],[13.3308,0.08025],[13.3541,0.08025],[13.3773,0.08025],[13.4006,0.08026],[13.4239,0.08026],[13.4472,0.08027],[13.4705,0.08027],[13.4937,0.08028],[13.5171,0.08028],[13.5404,0.08029],[13.5637,0.0803],[13.587,0.08031],[13.6104,0.08032],[13.6338,0.08033],[13.6572,0.08034],[13.6806,0.08035],[13.7041,0.08036],[13.7275,0.08037],[13.751,0.08038],[13.7746,0.0804],[13.7981,0.08041],[13.8217,0.08043],[13.8454,0.08044],[13.8691,0.08046],[13.8928,0.08047],[13.9165,0.08049],[13.9403,0.08051],[13.9642,0.08052],[13.9881,0.08054],[14.012,0.08056],[14.036,0.08058],[14.06,0.0806],[14.0841,0.08062],[14.1083,0.08064],[14.1325,0.08067],[14.1567,0.08069],[14.1811,0.08071],[14.2055,0.08073],[14.2299,0.08076],[14.2544,0.08078],[14.279,0.08081],[14.3037,0.08083],[14.3284,0.08086],[14.3533,0.08089],[14.3782,0.08092],[14.4031,0.08094],[14.4282,0.08097],[14.4533,0.081],[14.4785,0.08103],[14.5038,0.08106],[14.5292,0.08109],[14.5547,0.08112],[14.5802,0.08116],[14.6058,0.08119],[14.6316,0.08122],[14.6574,0.08125],[14.6832,0.08129],[14.7092,0.08132],[14.7353,0.08136],[14.7614,0.08139],[14.7877,0.08143],[14.814,0.08146],[14.8404,0.0815],[14.8669,0.08154],[14.8934,0.08157],[14.9201,0.08161],[14.9468,0.08165],[14.9736,0.08169],[15.0005,0.08173],[15.0275,0.08177],[15.0546,0.08181],[15.0818,0.08185],[15.109,0.08189],[15.1363,0.08194],[15.1637,0.08198],[15.1912,0.08202],[15.2187,0.08206],[15.2463,0.08211],[15.274,0.08215],[15.3018,0.0822],[15.3297,0.08224],[15.3576,0.08229],[15.3856,0.08233],[15.4137,0.08238],[15.4419,0.08243],[15.4701,0.08247],[15.4985,0.08252],[15.5268,0.08257],[15.5553,0.08262],[15.5838,0.08267],[15.6125,0.08272],[15.6412,0.08277],[15.6699,0.08281],[15.6987,0.08287],[15.7276,0.08292],[15.7566,0.08297],[15.7857,0.08302],[15.8148,0.08307],[15.844,0.08312],[15.8732,0.08317],[15.9026,0.08322],[15.932,0.08328],[15.9615,0.08333],[15.991,0.08338],[16.0206,0.08343],[16.0503,0.08349],[16.0801,0.08354],[16.1099,0.08359],[16.1398,0.08365],[16.1697,0.0837],[16.1997,0.08376],[16.2298,0.08381],[16.26,0.08386],[16.2902,0.08392],[16.3204,0.08397],[16.3508,0.08403],[16.3812,0.08408],[16.4117,0.08414],[16.4422,0.08419],[16.4728,0.08425],[16.5035,0.08431],[16.5342,0.08436],[16.565,0.08442],[16.5959,0.08447],[16.6268,0.08453],[16.6579,0.08458],[16.6889,0.08464],[16.7201,0.0847],[16.7513,0.08475],[16.7826,0.08481],[16.8139,0.08487],[16.8454,0.08493],[16.8769,0.08498],[16.9084,0.08504],[16.9401,0.0851],[16.9718,0.08516],[17.0036,0.08521],[17.0355,0.08527],[17.0674,0.08533],[17.0995,0.08539],[17.1316,0.08545],[17.1637,0.08551],[17.196,0.08557],[17.2283,0.08562],[17.2607,0.08568],[17.2931,0.08574],[17.3256,0.0858],[17.3582,0.08586],[17.3909,0.08592],[17.4237,0.08599],[17.4565,0.08605],[17.4894,0.08611],[17.5224,0.08617],[17.5554,0.08623],[17.5885,0.08629],[17.6217,0.08635],[17.655,0.08641],[17.6884,0.08648],[17.7218,0.08654],[17.7553,0.0866],[17.7889,0.08666],[17.8226,0.08673],[17.8564,0.08679],[17.8903,0.08685],[17.9242,0.08691],[17.9583,0.08698],[17.9924,0.08704],[18.0267,0.0871],[18.061,0.08717],[18.0954,0.08723],[18.1299,0.0873],[18.1645,0.08736],[18.1992,0.08742],[18.234,0.08749],[18.2689,0.08755]]},
  "wfl-girls": {"start":450,"l":-0.3833,"ms":[[2.4607,0.09029],[2.4777,0.0903],[2.4947,0.0903],[2.5117,0.09031],[2.5287,0.09032],[2.5457,0.09033],[2.5627,0.09033],[2.5797,0.09034],[2.5967,0.09035],[2.6137,0.09036],[2.6306,0.09037],[2.6476,0.09037],[2.6646,0.09038],[2.6816,0.09039],[2.6986,0.0904],[2.7155,0.0904],[2.7326,0.09041],[2.7496,0.09042],[2.7666,0.09043],[2.7837,0.09044],[2.8007,0.09044],[2.8179,0.09045],[2.835,0.09046],[2.8522,0.09047],[2.8694,0.09047],[2.8867,0.09048],[2.9041,0.09049],[2.9215,0.0905],[2.939,0.0905],[2.9565,0.09051],[2.9741,0.09052],[2.9918,0.09053],[3.0096,0.09054],[3.0275,0.09054],[3.0455,0.09055],[3.0636,0.09056],[3.0818,0.09057],[3.1001,0.09057],[3.1186,0.09058],[3.1372,0.09059],[3.156,0.0906],[3.1749,0.09061],[3.1939,0.09061],[3.2131,0.09062],[3.2325,0.09063],[3.252,0.09064],[3.2717,0.09065],[3.2915,0.09065],[3.3114,0.09066],[3.3316,0.09067],[3.3518,0.09068],[3.3723,0.09069],[3.3929,0.09069],[3.4136,0.0907],[3.4346,0.09071],[3.4557,0.09072],[3.4769,0.09073],[3.4983,0.09074],[3.5199,0.09074],[3.5417,0.09075],[3.5636,0.09076],[3.5856,0.09077],[3.6078,0.09078],[3.6302,0.09079],[3.6527,0.0908],[3.6754,0.0908],[3.6982,0.09081],[3.7212,0.09082],[3.7444,0.09083],[3.7677,0.09084],[3.7911,0.09085],[3.8147,0.09086],[3.8385,0.09086],[3.8623,0.09087],[3.8863,0.09088],[3.9105,0.09089],[3.9348,0.0909],[3.9592,0.09091],[3.9837,0.09092],[4.0084,0.09093],[4.0332,0.09093],[4.0581,0.09094],[4.0832,0.09095],[4.1084,0.09096],[4.1337,0.09097],[4.1591,0.09098],[4.1846,0.09099],[4.2102,0.09099],[4.2359,0.091],[4.2617,0.09101],[4.2875,0.09102],[4.3135,0.09103],[4.3395,0.09104],[4.3655,0.09105],[4.3917,0.09105],[4.4179,0.09106],[4.4442,0.09107],[4.4705,0.09108],[4.4969,0.09109],[4.5233,0.09109],[4.5498,0.0911],[4.5763,0.09111],[4.6029,0.09112],[4.6295,0.09113],[4.6561,0.09113],[4.6827,0.09114],[4.7094,0.09115],[4.7361,0.09116],[4.7628,0.09116],[4.7895,0.09117],[4.8162,0.09118],[4.843,0.09119],[4.8697,0.09119],[4.8964,0.0912],[4.9232,0.09121],[4.95,0.09121],[4.9767,0.09122],[5.0034,0.09123],[5.0302,0.09123],[5.0569,0.09124],[5.0837,0.09125],[5.1104,0.09125],[5.1371,0.09126],[5.1639,0.09126],[5.1906,0.09127],[5.2173,0.09128],[5.244,0.09128],[5.2707,0.09129],[5.2974,0.09129],[5.324,0.0913],[5.3507,0.0913],[5.3773,0.09131],[5.4039,0.09131],[5.4304,0.09131],[5.4569,0.09132],[5.4834,0.09132],[5.5098,0.09133],[5.5362,0.09133],[5.5625,0.09133],[5.5888,0.09134],[5.6151,0.09134],[5.6413,0.09134],[5.6674,0.09135],[5.6935,0.09135],[5.7195,0.09135],[5.7454,0.09135],[5.7713,0.09136],[5.7971,0.09136],[5.8229,0.09136],[5.8485,0.09136],[5.8742,0.09136],[5.8997,0.09136],[5.9252,0.09137],[5.9507,0.09137],[5.9761,0.09137],[6.0014,0.09137],[6.0266,0.09137],[6.0518,0.09137],[6.0769,0.09137],[6.102,0.09137],[6.127,0.09137],[6.1519,0.09137],[6.1768,0.09136],[6.2017,0.09136],[6.2264,0.09136],[6.2511,0.09136],[6.2758,0.09136],[6.3004,0.09136],[6.3249,0.09135],[6.3494,0.09135],[6.3738,0.09135],[6.3981,0.09135],[6.4224,0.09134],[6.4466,0.09134],[6.4708,0.09134],[6.4948,0.09133],[6.5189,0.09133],[6.5429,0.09133],[6.5668,0.09132],[6.5906,0.09132],[6.6144,0.09131],[6.6382,0.09131],[6.6619,0.0913],[6.6856,0.0913],[6.7092,0.09129],[6.7328,0.09129],[6.7563,0.09128],[6.7798,0.09128],[6.8033,0.09127],[6.8267,0.09127],[6.8501,0.09126],[6.8734,0.09125],[6.8967,0.09125],[6.9199,0.09124],[6.9431,0.09123],[6.9662,0.09123],[6.9893,0.09122],[7.0124,0.09121],[7.0354,0.0912],[7.0583,0.0912],[7.0812,0.09119],[7.1041,0.09118],[7.1269,0.09117],[7.1497,0.09116],[7.1724,0.09116],[7.195,0.09115],[7.2177,0.09114],[7.2402,0.09113],[7.2627,0.09112],[7.2852,0.09111],[7.3076,0.0911],[7.33,0.09109],[7.3523,0.09109],[7.3745,0.09108],[7.3967,0.09107],[7.4189,0.09106],[7.441,0.09105],[7.463,0.09104],[7.485,0.09103],[7.5069,0.09102],[7.5288,0.09101],[7.5507,0.091],[7.5724,0.09099],[7.5942,0.09098],[7.6158,0.09097],[7.6375,0.09096],[7.659,0.09095],[7.6806,0.09094],[7.702,0.09093],[7.7234,0.09091],[7.7448,0.0909],[7.7661,0.09089],[7.7874,0.09088],[7.8086,0.09087],[7.8298,0.09086],[7.8509,0.09085],[7.872,0.09084],[7.893,0.09083],[7.914,0.09082],[7.935,0.0908],[7.9559,0.09079],[7.9768,0.09078],[7.9976,0.09077],[8.0184,0.09076],[8.0392,0.09075],[8.0599,0.09074],[8.0806,0.09072],[8.1012,0.09071],[8.1218,0.0907],[8.1424,0.09069],[8.163,0.09068],[8.1835,0.09067],[8.2039,0.09065],[8.2244,0.09064],[8.2448,0.09063],[8.2651,0.09062],[8.2855,0.09061],[8.3058,0.09059],[8.3261,0.09058],[8.3464,0.09057],[8.3666,0.09056],[8.3869,0.09055],[8.4071,0.09053],[8.4273,0.09052],[8.4474,0.09051],[8.4676,0.0905],[8.4877,0.09048],[8.5078,0.09047],[8.5278,0.09046],[8.5479,0.09045],[8.5679,0.09043],[8.5879,0.09042],[8.6078,0.09041],[8.6277,0.0904],[8.6476,0.09039],[8.6674,0.09037],[8.6872,0.09036],[8.707,0.09035],[8.7267,0.09034],[8.7464,0.09032],[8.7661,0.09031],[8.7857,0.0903],[8.8053,0.09028],[8.8248,0.09027],[8.8443,0.09026],[8.8638,0.09025],[8.8831,0.09023],[8.9025,0.09022],[8.9217,0.09021],[8.941,0.0902],[8.9601,0.09018],[8.9792,0.09017],[8.9983,0.09016],[9.0173,0.09014],[9.0363,0.09013],[9.0552,0.09012],[9.074,0.09011],[9.0928,0.09009],[9.1116,0.09008],[9.1303,0.09007],[9.149,0.09005],[9.1676,0.09004],[9.1862,0.09003],[9.2048,0.09001],[9.2233,0.09],[9.2418,0.08999],[9.2602,0.08997],[9.2786,0.08996],[9.297,0.08995],[9.3154,0.08993],[9.3337,0.08992],[9.352,0.08991],[9.3703,0.08989],[9.3886,0.08988],[9.4069,0.08987],[9.4252,0.08985],[9.4435,0.08984],[9.4617,0.08983],[9.48,0.08981],[9.4983,0.0898],[9.5166,0.08979],[9.535,0.08977],[9.5533,0.08976],[9.5717,0.08975],[9.5901,0.08973],[9.6086,0.08972],[9.6271,0.08971],[9.6456,0.08969],[9.6642,0.08968],[9.6828,0.08966],[9.7015,0.08965],[9.7202,0.08964],[9.739,0.08963],[9.7578,0.08961],[9.7767,0.0896],[9.7957,0.08959],[9.8147,0.08957],[9.8338,0.08956],[9.853,0.08955],[9.8722,0.08953],[9.8915,0.08952],[9.9109,0.08951],[9.9303,0.0895],[9.9499,0.08948],[9.9695,0.08947],[9.9892,0.08946],[10.009,0.08945],[10.0289,0.08943],[10.0489,0.08942],[10.069,0.08941],[10.0891,0.0894],[10.1094,0.08939],[10.1298,0.08937],[10.1503,0.08936],[10.1709,0.08935],[10.1916,0.08934],[10.2123,0.08933],[10.2332,0.08932],[10.2542,0.0893],[10.2753,0.08929],[10.2965,0.08928],[10.3178,0.08927],[10.3393,0.08926],[10.3608,0.08925],[10.3824,0.08924],[10.4041,0.08923],[10.4258,0.08922],[10.4477,0.08921],[10.4697,0.0892],[10.4918,0.08919],[10.514,0.08918],[10.5363,0.08917],[10.5586,0.08916],[10.5811,0.08915],[10.6037,0.08915],[10.6263,0.08914],[10.6491,0.08913],[10.6719,0.08912],[10.6948,0.08911],[10.7178,0.0891],[10.741,0.0891],[10.7641,0.08909],[10.7874,0.08908],[10.8108,0.08907],[10.8343,0.08907],[10.8578,0.08906],[10.8814,0.08905],[10.9051,0.08905],[10.9289,0.08904],[10.9527,0.08903],[10.9767,0.08903],[11.0007,0.08902],[11.0248,0.08902],[11.0489,0.08901],[11.0731,0.08901],[11.0974,0.089],[11.1218,0.089],[11.1462,0.08899],[11.1707,0.08899],[11.1952,0.08899],[11.2198,0.08898],[11.2444,0.08898],[11.2691,0.08897],[11.2939,0.08897],[11.3187,0.08897],[11.3435,0.08897],[11.3684,0.08896],[11.3934,0.08896],[11.4183,0.08896],[11.4434,0.08896],[11.4684,0.08895],[11.4935,0.08895],[11.5186,0.08895],[11.5437,0.08895],[11.5689,0.08895],[11.594,0.08895],[11.6192,0.08895],[11.6444,0.08895],[11.6696,0.08895],[11.6948,0.08895],[11.7201,0.08895],[11.7453,0.08895],[11.7705,0.08895],[11.7957,0.08895],[11.8209,0.08895],[11.8461,0.08895],[11.8713,0.08896],[11.8965,0.08896],[11.9217,0.08896],[11.9468,0.08896],[11.972,0.08896],[11.9971,0.08897],[12.0223,0.08897],[12.0474,0.08897],[12.0725,0.08898],[12.0976,0.08898],[12.1227,0.08898],[12.1478,0.08899],[12.1728,0.08899],[12.1978,0.089],[12.2229,0.089],[12.2479,0.08901],[12.2729,0.08901],[12.2978,0.08902],[12.3228,0.08902],[12.3477,0.08903],[12.3727,0.08903],[12.3976,0.08904],[12.4225,0.08904],[12.4474,0.08905],[12.4723,0.08906],[12.4971,0.08906],[12.522,0.08907],[12.5468,0.08908],[12.5717,0.08909],[12.5965,0.08909],[12.6213,0.0891],[12.6461,0.08911],[12.6709,0.08912],[12.6957,0.08912],[12.7205,0.08913],[12.7453,0.08914],[12.77,0.08915],[12.7948,0.08916],[12.8196,0.08917],[12.8443,0.08918],[12.8691,0.08919],[12.8939,0.0892],[12.9186,0.08921],[12.9434,0.08922],[12.9681,0.08923],[12.9929,0.08924],[13.0177,0.08925],[13.0424,0.08926],[13.0672,0.08927],[13.092,0.08928],[13.1167,0.0893],[13.1415,0.08931],[13.1663,0.08932],[13.1911,0.08933],[13.2158,0.08934],[13.2406,0.08936],[13.2654,0.08937],[13.2902,0.08938],[13.3151,0.0894],[13.3399,0.08941],[13.3647,0.08942],[13.3896,0.08944],[13.4145,0.08945],[13.4394,0.08947],[13.4643,0.08948],[13.4892,0.08949],[13.5142,0.08951],[13.5391,0.08952],[13.5641,0.08954],[13.5892,0.08955],[13.6142,0.08957],[13.6393,0.08959],[13.6644,0.0896],[13.6895,0.08962],[13.7146,0.08963],[13.7398,0.08965],[13.765,0.08967],[13.7902,0.08968],[13.8155,0.0897],[13.8408,0.08972],[13.8661,0.08974],[13.8914,0.08975],[13.9168,0.08977],[13.9422,0.08979],[13.9676,0.08981],[13.9931,0.08983],[14.0186,0.08984],[14.0441,0.08986],[14.0697,0.08988],[14.0953,0.0899],[14.1209,0.08992],[14.1466,0.08994],[14.1724,0.08996],[14.1981,0.08998],[14.2239,0.09],[14.2498,0.09002],[14.2757,0.09004],[14.3016,0.09006],[14.3276,0.09008],[14.3537,0.0901],[14.3798,0.09012],[14.4059,0.09015],[14.4321,0.09017],[14.4584,0.09019],[14.4848,0.09021],[14.5112,0.09023],[14.5376,0.09026],[14.5642,0.09028],[14.5908,0.0903],[14.6174,0.09033],[14.6442,0.09035],[14.671,0.09037],[14.6979,0.0904],[14.7248,0.09042],[14.7519,0.09044],[14.779,0.09047],[14.8062,0.09049],[14.8334,0.09052],[14.8608,0.09054],[14.8882,0.09057],[14.9157,0.09059],[14.9434,0.09062],[14.9711,0.09064],[14.9989,0.09067],[15.0267,0.09069],[15.0547,0.09072],[15.0828,0.09075],[15.1109,0.09077],[15.1392,0.0908],[15.1676,0.09083],[15.196,0.09085],[15.2246,0.09088],[15.2532,0.09091],[15.2819,0.09093],[15.3108,0.09096],[15.3397,0.09099],[15.3687,0.09102],[15.3979,0.09105],[15.4271,0.09107],[15.4564,0.0911],[15.4858,0.09113],[15.5154,0.09116],[15.545,0.09119],[15.5747,0.09122],[15.6046,0.09125],[15.6345,0.09128],[15.6646,0.09131],[15.6947,0.09133],[15.725,0.09136],[15.7553,0.09139],[15.7858,0.09142],[15.8164,0.09146],[15.847,0.09149],[15.8778,0.09152],[15.9087,0.09155],[15.9396,0.09158],[15.9707,0.09161],[16.0019,0.09164],[16.0332,0.09167],[16.0645,0.0917],[16.096,0.09173],[16.1276,0.09177],[16.1593,0.0918],[16.191,0.09183],[16.2229,0.09186],[16.2549,0.0919],[16.287,0.09193],[16.3191,0.09196],[16.3514,0.09199],[16.3837,0.09203],[16.4162,0.09206],[16.4488,0.09209],[16.4814,0.09213],[16.5142,0.09216],[16.547,0.09219],[16.58,0.09223],[16.6131,0.09226],[16.6462,0.09229],[16.6795,0.09233],[16.7129,0.09236],[16.7464,0.0924],[16.78,0.09243],[16.8137,0.09247],[16.8475,0.0925],[16.8814,0.09254],[16.9154,0.09257],[16.9496,0.09261],[16.9838,0.09264],[17.0182,0.09268],[17.0527,0.09271],[17.0873,0.09275],[17.122,0.09278],[17.1569,0.09282],[17.1918,0.09286],[17.2269,0.09289],[17.262,0.09293],[17.2973,0.09296],[17.3327,0.093],[17.3683,0.09304],[17.4039,0.09307],[17.4397,0.09311],[17.4755,0.09315],[17.5115,0.09318],[17.5476,0.09322],[17.5839,0.09326],[17.6202,0.09329],[17.6567,0.09333],[17.6932,0.09337],[17.7299,0.09341],[17.7668,0.09344],[17.8037,0.09348],[17.8407,0.09352],[17.8779,0.09356],[17.9152,0.09359],[17.9526,0.09363],[17.9901,0.09367],[18.0277,0.09371],[18.0654,0.09375],[18.1033,0.09378],[18.1412,0.09382],[18.1792,0.09386],[18.2174,0.0939],[18.2556,0.09394],[18.294,0.09397],[18.3324,0.09401]]},
  "wfh-boys": {"start":650,"l":-0.3521,"ms":[[7.4327,0.08217],[7.4563,0.08216],[7.4799,0.08216],[7.5034,0.08215],[7.5269,0.08214],[7.5504,0.08214],[7.5738,0.08214],[7.5973,0.08213],[7.6206,0.08213],[7.644,0.08213],[7.6673,0.08212],[7.6906,0.08212],[7.7138,0.08212],[7.737,0.08212],[7.7602,0.08212],[7.7834,0.08212],[7.8065,0.08212],[7.8296,0.08212],[7.8526,0.08212],[7.8757,0.08212],[7.8986,0.08213],[7.9216,0.08213],[7.9445,0.08213],[7.9674,0.08214],[7.9903,0.08214],[8.0132,0.08214],[8.036,0.08215],[8.0588,0.08215],[8.0816,0.08216],[8.1044,0.08217],[8.1272,0.08217],[8.15,0.08218],[8.1727,0.08219],[8.1955,0.08219],[8.2183,0.0822],[8.241,0.08221],[8.2638,0.08222],[8.2865,0.08223],[8.3092,0.08224],[8.332,0.08225],[8.3547,0.08226],[8.3774,0.08227],[8.4001,0.08228],[8.4227,0.08229],[8.4454,0.0823],[8.468,0.08231],[8.4906,0.08232],[8.5132,0.08233],[8.5358,0.08235],[8.5583,0.08236],[8.5808,0.08237],[8.6032,0.08238],[8.6257,0.0824],[8.648,0.08241],[8.6704,0.08242],[8.6927,0.08243],[8.715,0.08245],[8.7372,0.08246],[8.7594,0.08248],[8.7815,0.08249],[8.8036,0.0825],[8.8257,0.08252],[8.8477,0.08253],[8.8697,0.08254],[8.8916,0.08256],[8.9135,0.08257],[8.9353,0.08259],[8.9571,0.0826],[8.9788,0.08262],[9.0005,0.08263],[9.0221,0.08264],[9.0436,0.08266],[9.0651,0.08267],[9.0865,0.08269],[9.1079,0.0827],[9.1292,0.08272],[9.1504,0.08273],[9.1716,0.08274],[9.1927,0.08276],[9.2137,0.08277],[9.2347,0.08278],[9.2557,0.0828],[9.2766,0.08281],[9.2974,0.08283],[9.3182,0.08284],[9.339,0.08285],[9.3597,0.08287],[9.3803,0.08288],[9.401,0.08289],[9.4215,0.0829],[9.442,0.08292],[9.4625,0.08293],[9.4829,0.08294],[9.5032,0.08295],[9.5235,0.08297],[9.5438,0.08298],[9.5639,0.08299],[9.5841,0.083],[9.6041,0.08301],[9.6241,0.08302],[9.644,0.08303],[9.6639,0.08305],[9.6836,0.08306],[9.7033,0.08307],[9.723,0.08307],[9.7425,0.08308],[9.762,0.08309],[9.7814,0.0831],[9.8007,0.08311],[9.82,0.08312],[9.8392,0.08312],[9.8583,0.08313],[9.8773,0.08314],[9.8963,0.08314],[9.9152,0.08315],[9.9341,0.08315],[9.9528,0.08316],[9.9716,0.08316],[9.9902,0.08317],[10.0088,0.08317],[10.0274,0.08317],[10.0459,0.08318],[10.0643,0.08318],[10.0827,0.08318],[10.1011,0.08318],[10.1194,0.08318],[10.1377,0.08318],[10.1559,0.08318],[10.1741,0.08318],[10.1923,0.08317],[10.2105,0.08317],[10.2286,0.08317],[10.2468,0.08316],[10.2649,0.08316],[10.2831,0.08315],[10.3012,0.08315],[10.3194,0.08314],[10.3376,0.08313],[10.3558,0.08313],[10.3741,0.08312],[10.3923,0.08311],[10.4107,0.0831],[10.4291,0.08309],[10.4475,0.08308],[10.466,0.08307],[10.4845,0.08305],[10.5031,0.08304],[10.5217,0.08303],[10.5405,0.08301],[10.5592,0.083],[10.5781,0.08298],[10.597,0.08297],[10.6161,0.08295],[10.6352,0.08293],[10.6544,0.08291],[10.6737,0.0829],[10.6931,0.08288],[10.7126,0.08286],[10.7322,0.08284],[10.752,0.08282],[10.7718,0.08279],[10.7918,0.08277],[10.8119,0.08275],[10.8321,0.08273],[10.8524,0.0827],[10.8728,0.08268],[10.8934,0.08265],[10.9142,0.08263],[10.935,0.0826],[10.956,0.08258],[10.9772,0.08255],[10.9985,0.08252],[11.0199,0.08249],[11.0415,0.08246],[11.0632,0.08244],[11.0851,0.08241],[11.1071,0.08238],[11.1293,0.08235],[11.1516,0.08231],[11.174,0.08228],[11.1966,0.08225],[11.2193,0.08222],[11.2422,0.08219],[11.2651,0.08215],[11.2882,0.08212],[11.3114,0.08209],[11.3347,0.08205],[11.3581,0.08202],[11.3817,0.08198],[11.4053,0.08195],[11.429,0.08191],[11.4529,0.08188],[11.4768,0.08184],[11.5007,0.08181],[11.5248,0.08177],[11.549,0.08174],[11.5732,0.0817],[11.5975,0.08166],[11.6218,0.08163],[11.6462,0.08159],[11.6707,0.08156],[11.6952,0.08152],[11.7198,0.08148],[11.7444,0.08145],[11.769,0.08141],[11.7937,0.08138],[11.8184,0.08134],[11.8431,0.08131],[11.8678,0.08128],[11.8926,0.08124],[11.9173,0.08121],[11.9421,0.08118],[11.9668,0.08114],[11.9916,0.08111],[12.0163,0.08108],[12.0411,0.08105],[12.0658,0.08102],[12.0905,0.08099],[12.1152,0.08096],[12.1398,0.08093],[12.1645,0.0809],[12.1891,0.08087],[12.2136,0.08084],[12.2382,0.08082],[12.2627,0.08079],[12.2871,0.08076],[12.3116,0.08074],[12.336,0.08071],[12.3603,0.08069],[12.3846,0.08067],[12.4089,0.08064],[12.4332,0.08062],[12.4574,0.0806],[12.4815,0.08058],[12.5057,0.08056],[12.5298,0.08054],[12.5538,0.08052],[12.5778,0.0805],[12.6017,0.08048],[12.6257,0.08047],[12.6495,0.08045],[12.6734,0.08044],[12.6972,0.08042],[12.7209,0.08041],[12.7446,0.08039],[12.7683,0.08038],[12.792,0.08037],[12.8156,0.08035],[12.8392,0.08034],[12.8628,0.08033],[12.8864,0.08032],[12.9099,0.08031],[12.9334,0.0803],[12.9569,0.0803],[12.9804,0.08029],[13.0038,0.08028],[13.0273,0.08027],[13.0507,0.08027],[13.0742,0.08026],[13.0976,0.08026],[13.1209,0.08025],[13.1443,0.08025],[13.1677,0.08025],[13.191,0.08025],[13.2143,0.08025],[13.2376,0.08024],[13.2609,0.08024],[13.2842,0.08024],[13.3075,0.08025],[13.3308,0.08025],[13.3541,0.08025],[13.3773,0.08025],[13.4006,0.08026],[13.4239,0.08026],[13.4472,0.08027],[13.4705,0.08027],[13.4937,0.08028],[13.5171,0.08028],[13.5404,0.08029],[13.5637,0.0803],[13.587,0.08031],[13.6104,0.08032],[13.6338,0.08033],[13.6572,0.08034],[13.6806,0.08035],[13.7041,0.08036],[13.7275,0.08037],[13.751,0.08038],[13.7746,0.0804],[13.7981,0.08041],[13.8217,0.08043],[13.8454,0.08044],[13.8691,0.08046],[13.8928,0.08047],[13.9165,0.08049],[13.9403,0.08051],[13.9642,0.08052],[13.9881,0.08054],[14.012,0.08056],[14.036,0.08058],[14.06,0.0806],[14.0841,0.08062],[14.1083,0.08064],[14.1325,0.08067],[14.1567,0.08069],[14.1811,0.08071],[14.2055,0.08073],[14.2299,0.08076],[14.2544,0.08078],[14.279,0.08081],[14.3037,0.08083],[14.3284,0.08086],[14.3533,0.08089],[14.3782,0.08092],[14.4031,0.08094],[14.4282,0.08097],[14.4533,0.081],[14.4785,0.08103],[14.5038,0.08106],[14.5292,0.08109],[14.5547,0.08112],[14.5802,0.08116],[14.6058,0.08119],[14.6316,0.08122],[14.6574,0.08125],[14.6832,0.08129],[14.7092,0.08132],[14.7353,0.08136],[14.7614,0.08139],[14.7877,0.08143],[14.814,0.08146],[14.8404,0.0815],[14.8669,0.08154],[14.8934,0.08157],[14.9201,0.08161],[14.9468,0.08165],[14.9736,0.08169],[15.0005,0.08173],[15.0275,0.08177],[15.0546,0.08181],[15.0818,0.08185],[15.109,0.08189],[15.1363,0.08194],[15.1637,0.08198],[15.1912,0.08202],[15.2187,0.08206],[15.2463,0.08211],[15.274,0.08215],[15.3018,0.0822],[15.3297,0.08224],[15.3576,0.08229],[15.3856,0.08233],[15.4137,0.08238],[15.4419,0.08243],[15.4701,0.08247],[15.4985,0.08252],[15.5268,0.08257],[15.5553,0.08262],[15.5838,0.08267],[15.6125,0.08272],[15.6412,0.08277],[15.6699,0.08281],[15.6987,0.08287],[15.7276,0.08292],[15.7566,0.08297],[15.7857,0.08302],[15.8148,0.08307],[15.844,0.08312],[15.8732,0.08317],[15.9026,0.08322],[15.932,0.08328],[15.9615,0.08333],[15.991,0.08338],[16.0206,0.08343],[16.0503,0.08349],[16.0801,0.08354],[16.1099,0.08359],[16.1398,0.08365],[16.1697,0.0837],[16.1997,0.08376],[16.2298,0.08381],[16.26,0.08386],[16.2902,0.08392],[16.3204,0.08397],[16.3508,0.08403],[16.3812,0.08408],[16.4117,0.08414],[16.4422,0.08419],[16.4728,0.08425],[16.5035,0.08431],[16.5342,0.08436],[16.565,0.08442],[16.5959,0.08447],[16.6268,0.08453],[16.6579,0.08458],[16.6889,0.08464],[16.7201,0.0847],[16.7513,0.08475],[16.7826,0.08481],[16.8139,0.08487],[16.8454,0.08493],[16.8769,0.08498],[16.9084,0.08504],[16.9401,0.0851],[16.9718,0.08516],[17.0036,0.08521],[17.0355,0.08527],[17.0674,0.08533],[17.0995,0.08539],[17.1316,0.08545],[17.1637,0.08551],[17.196,0.08557],[17.2283,0.08562],[17.2607,0.08568],[17.2931,0.08574],[17.3256,0.0858],[17.3582,0.08586],[17.3909,0.08592],[17.4237,0.08599],[17.4565,0.08605],[17.4894,0.08611],[17.5224,0.08617],[17.5554,0.08623],[17.5885,0.08629],[17.6217,0.08635],[17.655,0.08641],[17.6884,0.08648],[17.7218,0.08654],[17.7553,0.0866],[17.7889,0.08666],[17.8226,0.08673],[17.8564,0.08679],[17.8903,0.08685],[17.9242,0.08691],[17.9583,0.08698],[17.9924,0.08704],[18.0267,0.0871],[18.061,0.08717],[18.0954,0.08723],[18.1299,0.0873],[18.1645,0.08736],[18.1992,0.08742],[18.234,0.08749],[18.2689,0.08755],[18.3039,0.08762],[18.339,0.08768],[18.3742,0.08774],[18.4094,0.08781],[18.4448,0.08787],[18.4802,0.08794],[18.5158,0.088],[18.5514,0.08806],[18.5871,0.08813],[18.6229,0.08819],[18.6588,0.08826],[18.6948,0.08832],[18.7308,0.08838],[18.767,0.08845],[18.8032,0.08851],[18.8395,0.08858],[18.8759,0.08864],[18.9123,0.08871],[18.9489,0.08877],[18.9855,0.08883],[19.0222,0.0889],[19.059,0.08896],[19.0958,0.08903],[19.1327,0.08909],[19.1697,0.08915],[19.2067,0.08922],[19.2439,0.08928],[19.281,0.08934],[19.3183,0.08941],[19.3556,0.08947],[19.393,0.08953],[19.4304,0.0896],[19.4679,0.08966],[19.5055,0.08972],[19.5431,0.08979],[19.5807,0.08985],[19.6185,0.08991],[19.6563,0.08997],[19.6941,0.09004],[19.7321,0.0901],[19.77,0.09016],[19.8081,0.09022],[19.8461,0.09029],[19.8843,0.09035],[19.9225,0.09041],[19.9607,0.09047],[19.999,0.09054],[20.0373,0.0906],[20.0757,0.09066],[20.1142,0.09072],[20.1527,0.09079],[20.1912,0.09085],[20.2298,0.09091],[20.2684,0.09097],[20.3071,0.09103],[20.3458,0.0911],[20.3846,0.09116],[20.4233,0.09122],[20.4622,0.09128],[20.501,0.09134],[20.54,0.0914],[20.5789,0.09147],[20.6179,0.09153],[20.6569,0.09159],[20.6959,0.09165],[20.735,0.09171],[20.7741,0.09177],[20.8132,0.09183],[20.8524,0.0919],[20.8916,0.09196],[20.9308,0.09202],[20.97,0.09208],[21.0093,0.09214],[21.0486,0.0922],[21.0879,0.09227],[21.1272,0.09233],[21.1666,0.09239],[21.2059,0.09245],[21.2453,0.09251],[21.2847,0.09257],[21.3242,0.09263],[21.3636,0.0927],[21.4031,0.09276],[21.4426,0.09282],[21.482,0.09288],[21.5215,0.09294],[21.5611,0.093],[21.6006,0.09307],[21.6401,0.09313],[21.6797,0.09319],[21.7193,0.09325],[21.7588,0.09331],[21.7984,0.09338],[21.838,0.09344],[21.8776,0.0935],[21.9172,0.09356],[21.9568,0.09362],[21.9964,0.09368],[22.036,0.09375],[22.0757,0.09381],[22.1153,0.09387],[22.1549,0.09393],[22.1945,0.09399],[22.2341,0.09406],[22.2738,0.09412],[22.3134,0.09418],[22.353,0.09424]]},
  "wfh-girls": {"start":650,"l":-0.3833,"ms":[[7.2402,0.09113],[7.2627,0.09112],[7.2852,0.09111],[7.3076,0.0911],[7.33,0.09109],[7.3523,0.09109],[7.3745,0.09108],[7.3967,0.09107],[7.4189,0.09106],[7.441,0.09105],[7.463,0.09104],[7.485,0.09103],[7.5069,0.09102],[7.5288,0.09101],[7.5507,0.091],[7.5724,0.09099],[7.5942,0.09098],[7.6158,0.09097],[7.6375,0.09096],[7.659,0.09095],[7.6806,0.09094],[7.702,0.09093],[7.7234,0.09091],[7.7448,0.0909],[7.7661,0.09089],[7.7874,0.09088],[7.8086,0.09087],[7.8298,0.09086],[7.8509,0.09085],[7.872,0.09084],[7.893,0.09083],[7.914,0.09082],[7.935,0.0908],[7.9559,0.09079],[7.9768,0.09078],[7.9976,0.09077],[8.0184,0.09076],[8.0392,0.09075],[8.0599,0.09074],[8.0806,0.09072],[8.1012,0.09071],[8.1218,0.0907],[8.1424,0.09069],[8.163,0.09068],[8.1835,0.09067],[8.2039,0.09065],[8.2244,0.09064],[8.2448,0.09063],[8.2651,0.09062],[8.2855,0.09061],[8.3058,0.09059],[8.3261,0.09058],[8.3464,0.09057],[8.3666,0.09056],[8.3869,0.09055],[8.4071,0.09053],[8.4273,0.09052],[8.4474,0.09051],[8.4676,0.0905],[8.4877,0.09048],[8.5078,0.09047],[8.5278,0.09046],[8.5479,0.09045],[8.5679,0.09043],[8.5879,0.09042],[8.6078,0.09041],[8.6277,0.0904],[8.6476,0.09039],[8.6674,0.09037],[8.6872,0.09036],[8.707,0.09035],[8.7267,0.09034],[8.7464,0.09032],[8.7661,0.09031],[8.7857,0.0903],[8.8053,0.09028],[8.8248,0.09027],[8.8443,0.09026],[8.8638,0.09025],[8.8831,0.09023],[8.9025,0.09022],[8.9217,0.09021],[8.941,0.0902],[8.9601,0.09018],[8.9792,0.09017],[8.9983,0.09016],[9.0173,0.09014],[9.0363,0.09013],[9.0552,0.09012],[9.074,0.09011],[9.0928,0.09009],[9.1116,0.09008],[9.1303,0.09007],[9.149,0.09005],[9.1676,0.09004],[9.1862,0.09003],[9.2048,0.09001],[9.2233,0.09],[9.2418,0.08999],[9.2602,0.08997],[9.2786,0.08996],[9.297,0.08995],[9.3154,0.08993],[9.3337,0.08992],[9.352,0.08991],[9.3703,0.08989],[9.3886,0.08988],[9.4069,0.08987],[9.4252,0.08985],[9.4435,0.08984],[9.4617,0.08983],[9.48,0.08981],[9.4983,0.0898],[9.5166,0.08979],[9.535,0.08977],[9.5533,0.08976],[9.5717,0.08975],[9.5901,0.08973],[9.6086,0.08972],[9.6271,0.08971],[9.6456,0.08969],[9.6642,0.08968],[9.6828,0.08966],[9.7015,0.08965],[9.7202,0.08964],[9.739,0.08963],[9.7578,0.08961],[9.7767,0.0896],[9.7957,0.08959],[9.8147,0.08957],[9.8338,0.08956],[9.853,0.08955],[9.8722,0.08953],[9.8915,0.08952],[9.9109,0.08951],[9.9303,0.0895],[9.9499,0.08948],[9.9695,0.08947],[9.9892,0.08946],[10.009,0.08945],[10.0289,0.08943],[10.0489,0.08942],[10.069,0.08941],[10.0891,0.0894],[10.1094,0.08939],[10.1298,0.08937],[10.1503,0.08936],[10.1709,0.08935],[10.1916,0.08934],[10.2123,0.08933],[10.2332,0.08932],[10.2542,0.0893],[10.2753,0.08929],[10.2965,0.08928],[10.3178,0.08927],[10.3393,0.08926],[10.3608,0.08925],[10.3824,0.08924],[10.4041,0.08923],[10.4258,0.08922],[10.4477,0.08921],[10.4697,0.0892],[10.4918,0.08919],[10.514,0.08918],[10.5363,0.08917],[10.5586,0.08916],[10.5811,0.08915],[10.6037,0.08915],[10.6263,0.08914],[10.6491,0.08913],[10.6719,0.08912],[10.6948,0.08911],[10.7178,0.0891],[10.741,0.0891],[10.7641,0.08909],[10.7874,0.08908],[10.8108,0.08907],[10.8343,0.08907],[10.8578,0.08906],[10.8814,0.08905],[10.9051,0.08905],[10.9289,0.08904],[10.9527,0.08903],[10.9767,0.08903],[11.0007,0.08902],[11.0248,0.08902],[11.0489,0.08901],[11.0731,0.08901],[11.0974,0.089],[11.1218,0.089],[11.1462,0.08899],[11.1707,0.08899],[11.1952,0.08899],[11.2198,0.08898],[11.2444,0.08898],[11.2691,0.08897],[11.2939,0.08897],[11.3187,0.08897],[11.3435,0.08897],[11.3684,0.08896],[11.3934,0.08896],[11.4183,0.08896],[11.4434,0.08896],[11.4684,0.08895],[11.4935,0.08895],[11.5186,0.08895],[11.5437,0.08895],[11.5689,0.08895],[11.594,0.08895],[11.6192,0.08895],[11.6444,0.08895],[11.6696,0.08895],[11.6948,0.08895],[11.7201,0.08895],[11.7453,0.08895],[11.7705,0.08895],[11.7957,0.08895],[11.8209,0.08895],[11.8461,0.08895],[11.8713,0.08896],[11.8965,0.08896],[11.9217,0.08896],[11.9468,0.08896],[11.972,0.08896],[11.9971,0.08897],[12.0223,0.08897],[12.0474,0.08897],[12.0725,0.08898],[12.0976,0.08898],[12.1227,0.08898],[12.1478,0.08899],[12.1728,0.08899],[12.1978,0.089],[12.2229,0.089],[12.2479,0.08901],[12.2729,0.08901],[12.2978,0.08902],[12.3228,0.08902],[12.3477,0.08903],[12.3727,0.08903],[12.3976,0.08904],[12.4225,0.08904],[12.4474,0.08905],[12.4723,0.08906],[12.4971,0.08906],[12.522,0.08907],[12.5468,0.08908],[12.5717,0.08909],[12.5965,0.08909],[12.6213,0.0891],[12.6461,0.08911],[12.6709,0.08912],[12.6957,0.08912],[12.7205,0.08913],[12.7453,0.08914],[12.77,0.08915],[12.7948,0.08916],[12.8196,0.08917],[12.8443,0.08918],[12.8691,0.08919],[12.8939,0.0892],[12.9186,0.08921],[12.9434,0.08922],[12.9681,0.08923],[12.9929,0.08924],[13.0177,0.08925],[13.0424,0.08926],[13.0672,0.08927],[13.092,0.08928],[13.1167,0.0893],[13.1415,0.08931],[13.1663,0.08932],[13.1911,0.08933],[13.2158,0.08934],[13.2406,0.08936],[13.2654,0.08937],[13.2902,0.08938],[13.3151,0.0894],[13.3399,0.08941],[13.3647,0.08942],[13.3896,0.08944],[13.4145,0.08945],[13.4394,0.08947],[13.4643,0.08948],[13.4892,0.08949],[13.5142,0.08951],[13.5391,0.08952],[13.5641,0.08954],[13.5892,0.08955],[13.6142,0.08957],[13.6393,0.08959],[13.6644,0.0896],[13.6895,0.08962],[13.7146,0.08963],[13.7398,0.08965],[13.765,0.08967],[13.7902,0.08968],[13.8155,0.0897],[13.8408,0.08972],[13.8661,0.08974],[13.8914,0.08975],[13.9168,0.08977],[13.9422,0.08979],[13.9676,0.08981],[13.9931,0.08983],[14.0186,0.08984],[14.0441,0.08986],[14.0697,0.08988],[14.0953,0.0899],[14.1209,0.08992],[14.1466,0.08994],[14.1724,0.08996],[14.1981,0.08998],[14.2239,0.09],[14.2498,0.09002],[14.2757,0.09004],[14.3016,0.09006],[14.3276,0.09008],[14.3537,0.0901],[14.3798,0.09012],[14.4059,0.09015],[14.4321,0.09017],[14.4584,0.09019],[14.4848,0.09021],[14.5112,0.09023],[14.5376,0.09026],[14.5642,0.09028],[14.5908,0.0903],[14.6174,0.09033],[14.6442,0.09035],[14.671,0.09037],[14.6979,0.0904],[14.7248,0.09042],[14.7519,0.09044],[14.779,0.09047],[14.8062,0.09049],[14.8334,0.09052],[14.8608,0.09054],[14.8882,0.09057],[14.9157,0.09059],[14.9434,0.09062],[14.9711,0.09064],[14.9989,0.09067],[15.0267,0.09069],[15.0547,0.09072],[15.0828,0.09075],[15.1109,0.09077],[15.1392,0.0908],[15.1676,0.09083],[15.196,0.09085],[15.2246,0.09088],[15.2532,0.09091],[15.2819,0.09093],[15.3108,0.09096],[15.3397,0.09099],[15.3687,0.09102],[15.3979,0.09105],[15.4271,0.09107],[15.4564,0.0911],[15.4858,0.09113],[15.5154,0.09116],[15.545,0.09119],[15.5747,0.09122],[15.6046,0.09125],[15.6345,0.09128],[15.6646,0.09131],[15.6947,0.09133],[15.725,0.09136],[15.7553,0.09139],[15.7858,0.09142],[15.8164,0.09146],[15.847,0.09149],[15.8778,0.09152],[15.9087,0.09155],[15.9396,0.09158],[15.9707,0.09161],[16.0019,0.09164],[16.0332,0.09167],[16.0645,0.0917],[16.096,0.09173],[16.1276,0.09177],[16.1593,0.0918],[16.191,0.09183],[16.2229,0.09186],[16.2549,0.0919],[16.287,0.09193],[16.3191,0.09196],[16.3514,0.09199],[16.3837,0.09203],[16.4162,0.09206],[16.4488,0.09209],[16.4814,0.09213],[16.5142,0.09216],[16.547,0.09219],[16.58,0.09223],[16.6131,0.09226],[16.6462,0.09229],[16.6795,0.09233],[16.7129,0.09236],[16.7464,0.0924],[16.78,0.09243],[16.8137,0.09247],[16.8475,0.0925],[16.8814,0.09254],[16.9154,0.09257],[16.9496,0.09261],[16.9838,0.09264],[17.0182,0.09268],[17.0527,0.09271],[17.0873,0.09275],[17.122,0.09278],[17.1569,0.09282],[17.1918,0.09286],[17.2269,0.09289],[17.262,0.09293],[17.2973,0.09296],[17.3327,0.093],[17.3683,0.09304],[17.4039,0.09307],[17.4397,0.09311],[17.4755,0.09315],[17.5115,0.09318],[17.5476,0.09322],[17.5839,0.09326],[17.6202,0.09329],[17.6567,0.09333],[17.6932,0.09337],[17.7299,0.09341],[17.7668,0.09344],[17.8037,0.09348],[17.8407,0.09352],[17.8779,0.09356],[17.9152,0.09359],[17.9526,0.09363],[17.9901,0.09367],[18.0277,0.09371],[18.0654,0.09375],[18.1033,0.09378],[18.1412,0.09382],[18.1792,0.09386],[18.2174,0.0939],[18.2556,0.09394],[18.294,0.09397],[18.3324,0.09401],[18.371,0.09405],[18.4096,0.09409],[18.4484,0.09413],[18.4872,0.09417],[18.5262,0.09421],[18.5652,0.09424],[18.6043,0.09428],[18.6436,0.09432],[18.6829,0.09436],[18.7223,0.0944],[18.7618,0.09444],[18.8015,0.09448],[18.8412,0.09452],[18.8809,0.09456],[18.9208,0.0946],[18.9608,0.09464],[19.0009,0.09467],[19.041,0.09471],[19.0812,0.09475],[19.1215,0.09479],[19.1619,0.09483],[19.2024,0.09487],[19.243,0.09491],[19.2836,0.09495],[19.3243,0.09499],[19.3651,0.09503],[19.406,0.09507],[19.447,0.09511],[19.488,0.09515],[19.5291,0.09519],[19.5703,0.09523],[19.6116,0.09527],[19.6529,0.09531],[19.6943,0.09534],[19.7358,0.09538],[19.7774,0.09542],[19.819,0.09546],[19.8607,0.0955],[19.9024,0.09554],[19.9442,0.09558],[19.9861,0.09562],[20.028,0.09566],[20.07,0.0957],[20.112,0.09574],[20.1541,0.09578],[20.1963,0.09582],[20.2385,0.09586],[20.2807,0.0959],[20.323,0.09594],[20.3653,0.09598],[20.4077,0.09602],[20.4502,0.09606],[20.4926,0.0961],[20.5351,0.09614],[20.5777,0.09618],[20.6203,0.09622],[20.6629,0.09626],[20.7056,0.0963],[20.7483,0.09634],[20.791,0.09638],[20.8338,0.09642],[20.8766,0.09646],[20.9194,0.0965],[20.9622,0.09654],[21.0051,0.09658],[21.048,0.09662],[21.0909,0.09666],[21.1339,0.0967],[21.1769,0.09674],[21.2199,0.09678],[21.2629,0.09682],[21.3059,0.09686],[21.3489,0.09691],[21.392,0.09695],[21.4351,0.09699],[21.4782,0.09703],[21.5213,0.09707],[21.5644,0.09711],[21.6075,0.09715],[21.6507,0.09719],[21.6938,0.09723],[21.737,0.09727],[21.7802,0.09731],[21.8233,0.09735],[21.8665,0.09739],[21.9097,0.09743],[21.9529,0.09747],[21.9961,0.09751],[22.0393,0.09755],[22.0825,0.09759],[22.1258,0.09763],[22.169,0.09767],[22.2122,0.09771],[22.2554,0.09775],[22.2986,0.0978],[22.3419,0.09784],[22.3851,0.09788],[22.4283,0.09792],[22.4715,0.09796],[22.5148,0.098],[22.558,0.09804],[22.6012,0.09808],[22.6444,0.09812],[22.6877,0.09816],[22.7309,0.0982],[22.7741,0.09824],[22.8173,0.09828]]}
};
// WHO Child Growth Standards, expanded weight-for-length and weight-for-height LMS tables.
// https://www.who.int/tools/child-growth-standards/standards/weight-for-length-height
function childWhz(weight, measuredCm, sex, ageMonths, position) {
  const sexKey = { Boy: 'boys', Girl: 'girls' }[sex];
  if (!sexKey || !(weight > 0) || !(measuredCm > 0) || !Number.isInteger(ageMonths) ||
      ageMonths < 0 || ageMonths >= 60 || !['length', 'height'].includes(position)) return null;
  const useLength = ageMonths < 24;
  // WHO converts standing height to length (+0.7 cm) under 24 months, and the reverse thereafter.
  const adjustment = useLength && position === 'height' ? 0.7 :
    !useLength && position === 'length' ? -0.7 : 0;
  const table = whoWhzReference[(useLength ? 'wfl-' : 'wfh-') + sexKey];
  const index = Math.round((measuredCm + adjustment) * 10) - table.start;
  const row = table.ms[index];
  if (!row) return null;
  const [median, spread] = row;
  const l = table.l;
  let score = Math.expm1(l * Math.log(weight / median)) / (l * spread);
  // WHO extends the LMS curve linearly beyond ±3 SD using the distance between SD 2 and SD 3.
  if (Math.abs(score) > 3) {
    const sign = Math.sign(score);
    const kgAt = z => median * (1 + l * spread * z) ** (1 / l);
    const at3 = kgAt(3 * sign);
    score = 3 * sign + (weight - at3) / Math.abs(at3 - kgAt(2 * sign));
  }
  return Number.isFinite(score) ? score : null;
}

function childWhzStatus(score) {
  if (score < -3) return 'Severe Acute Malnutrition (SAM)';
  if (score < -2) return 'Moderate Acute Malnutrition (MAM)';
  if (score > 2) return 'Overweight';
  return 'Normal Nutritional Status';
}

const byId = id => document.getElementById(id);
const appsScriptFrame = Boolean(window.google?.script?.run);
const registers = new Map(schema.registers.map(register => [register.tab, register]));
const iycfTabs = new Set(schema.registers.filter(register => register.department === 'iycf').map(register => register.tab));
if (!appsScriptFrame && new URLSearchParams(window.location.search).get('workspace') === 'iycf') {
  const url = new URL(window.location.href);
  url.searchParams.delete('workspace');
  history.replaceState(null, '', url);
}
let signInReady = appsScriptFrame;
let campHierarchyReady = appsScriptFrame;
let separatedLocationsReady = appsScriptFrame;
let refugeeUpazilaReady = appsScriptFrame;
let communityIdentifiersReady = appsScriptFrame;
let holdingNumberReady = appsScriptFrame;
let syncClinicalIdentity = () => {};
let syncClinicalCamp = () => {};
let clinicalEntryReady = appsScriptFrame;
let cvdChartReady = appsScriptFrame;
let centralClinical = false;
let backendVersion = appsScriptFrame ? 3 : 0;
let backendUrl = deploymentUrl;
let iycfUrl = iycfDeploymentUrl;
let iycfSession = null;
let pendingIycfSession = null;

async function loadBackendUrl() {
  try {
    const config = window.dataverseBootConfig ? await window.dataverseBootConfig :
      await fetch('deployment.json',{cache:'no-store',signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():null);
    if(!config)return;
    const { appsScriptUrl, iycfAppsScriptUrl, trainingAppsScriptUrl } = config;
    if (typeof trainingAppsScriptUrl === 'string' &&
        /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(trainingAppsScriptUrl)) {
      byId('training-preview-label').hidden = true;
    }
    if (typeof iycfAppsScriptUrl === 'string' &&
        /^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?(?:macros\/)?s\/[\w-]+\/exec$/.test(iycfAppsScriptUrl)) {
      iycfUrl = iycfAppsScriptUrl;
    }
    if (typeof appsScriptUrl === 'string' &&
        /^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?(?:macros\/)?s\/[\w-]+\/exec$/.test(appsScriptUrl)) {
      backendUrl = appsScriptUrl;
    }
  } catch {
    // Builds that omit deployment.json use their configured deployment URL.
  }
}

async function callBackend(action, ...args) {
  if (appsScriptFrame) {
    return new Promise((resolve, reject) => {
      const run = google.script.run.withSuccessHandler(resolve).withFailureHandler(reject);
      run[action](...args);
    });
  }
  return callDeployment(backendUrl, action, ...args);
}

async function callDeployment(url, action, ...args) {
  // A simple cross-origin request lets Apps Script redirect the response to ContentService.
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    credentials: 'omit',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    body: JSON.stringify({ action, args }),
    signal: AbortSignal.timeout(['clinicalBatch','clinicalQuality'].includes(action) ? 90000 : 30000)
  });
  if (!response.ok) throw new Error('Dataverse is unavailable.');
  const result = await response.json();
  if (result.ok !== true) throw new Error(result.error || 'Dataverse is unavailable.');
  return result.data;
}
async function getIycfSession(session) {
  if (session !== operator) throw new Error('Sign in again.');
  if (iycfSession?.expires > Date.now() + 5000) return iycfSession;
  if (pendingIycfSession) return pendingIycfSession;
  const opening = (async () => {
    const ticket = await callBackend('iycfAccessTicket', session.token);
    if (operator !== session) throw new Error('Sign in again.');
    const access = await callDeployment(iycfUrl, 'exchangeIycfTicket', ticket);
    if (!access?.token || access.expires <= Date.now()) throw new Error('IYCF-E access is unavailable.');
    if (operator !== session) {
      callDeployment(iycfUrl, 'logout', access.token).catch(() => {});
      throw new Error('Sign in again.');
    }
    iycfSession = access;
    return access;
  })();
  pendingIycfSession = opening;
  try {
    return await opening;
  } finally {
    if (pendingIycfSession === opening) pendingIycfSession = null;
  }
}

async function callRegisterBackend(tab, action, session, ...args) {
  if (session !== operator) throw new Error('Sign in again.');
  if (centralClinical || !iycfTabs.has(tab)) return callBackend(action, session.token, ...args);
  const access = await getIycfSession(session);
  if (session !== operator) throw new Error('Sign in again.');
  try {
    return await callDeployment(iycfUrl, action, access.token, ...args);
  } catch (error) {
    if (error.message !== 'Sign in again.' || operator !== session) throw error;
    if (iycfSession === access) iycfSession = null;
    const renewed = await getIycfSession(session);
    if (session !== operator) throw new Error('Sign in again.');
    return callDeployment(iycfUrl, action, renewed.token, ...args);
  }
}

const form = byId('record-form');
let operator = null;
let active;
let requestId;
let saving = false;
let submitted = false;
let dobMode = 'age';
let draftKey;
let draftKeyRestore=null;
let draftWrites = Promise.resolve();
let restoringDraft = false;
let patientSearch = '';
let searchTimer;
let patientPrefixEnabled = appsScriptFrame;
let patientWorkflowReady = appsScriptFrame;
let adminWorkflowReady = appsScriptFrame;
let scopedEditsReady = appsScriptFrame;
let editHistoryReady = appsScriptFrame;
let activeEdit = null;
let lastSubmission = null;
let linkedPatient = false;
let expiresTimer;
let recordsCursor;
let recordsRequest;
let currentSection = 'landing';
const touched = new Set();

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

const heroVideo = byId('hero-video');
const motionControl = byId('background-motion');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const mobileBackground = matchMedia('(max-width: 600px)');
let backgroundPaused = Boolean(navigator.connection?.saveData);
let backgroundReady = false;

function syncBackground() {
  if (motionPreference.matches) {
    heroVideo.pause();
    motionControl.hidden = true;
    return;
  }
  if (!backgroundReady || document.hidden || currentSection !== 'landing' || backgroundPaused || byId('training-dialog').open) {
    heroVideo.pause();
    return;
  }
  if (!heroVideo.children.length) {
    const base = mobileBackground.matches ? heroVideo.dataset.portrait : heroVideo.dataset.wide;
    for (const format of ['webm', 'mp4']) {
      const source = node('source');
      source.type = 'video/' + format;
      source.src = base + '.' + format + '?motion=90s';
      heroVideo.append(source);
    }
  }
  heroVideo.play().catch(() => {
    if (!heroVideo.error && !motionPreference.matches && currentSection === 'landing' && !backgroundPaused) {
      motionControl.hidden = false;
      motionControl.textContent = 'Play background';
    }
  });
}

heroVideo.addEventListener('playing', () => {
  heroVideo.setAttribute('data-playing', '');
  motionControl.hidden = false;
  motionControl.textContent = 'Pause background';
});
heroVideo.addEventListener('error', () => {
  heroVideo.removeAttribute('data-playing');
  motionControl.hidden = true;
});
motionControl.addEventListener('click', () => {
  backgroundReady=true;
  backgroundPaused = !heroVideo.paused;
  motionControl.textContent = backgroundPaused ? 'Play background' : 'Pause background';
  syncBackground();
});
motionPreference.addEventListener('change', syncBackground);
mobileBackground.addEventListener('change', () => {
  heroVideo.removeAttribute('data-playing');
  heroVideo.replaceChildren();
  heroVideo.load();
  syncBackground();
});
document.addEventListener('visibilitychange',syncBackground);
function startBackgroundWhenIdle(){
  if(backgroundReady)return;
  const start=()=>{backgroundReady=true;if(backgroundPaused&&!motionPreference.matches){motionControl.hidden=false;motionControl.textContent='Play background';}syncBackground();};
  if(window.requestIdleCallback)requestIdleCallback(start,{timeout:1800});
  else setTimeout(start,1000);
}
syncBackground();

const staffSessionKey = 'phd.dataverse.staff-session';
const navigationKey = 'phd.dataverse.navigation';
let furthestPage = 0;
let applyingHistory = false;
const navigationSessionKey='phd.dataverse.navigation-session';
let navigationSessionId;
let historyReplay=Promise.resolve(),historyReplayVersion=0;
let toolCloseSuppressed=0;
function currentNavigation(){const entry=history.state?.dataverse;return entry?.sessionId===navigationSessionId?entry:null;}
function beginNavigationSession(){
 navigationSessionId=crypto.randomUUID();
 try{sessionStorage.setItem(navigationSessionKey,navigationSessionId);sessionStorage.removeItem(navigationKey);}catch{}
 furthestPage=0;
 history.replaceState({...history.state,dataverse:{page:'landing',position:0,sessionId:navigationSessionId}},'');
}
function landingSnapshot(){
 return {clinical:byId('register-collection').open,staff:byId('staff-database').open,
   sections:Array.from(byId('cards').querySelectorAll('details[open]'),d=>d.dataset.sectionKey).filter(Boolean),scroll:window.scrollY};
}
function saveLandingSnapshot(){
 const entry=currentNavigation();
 if(!operator||applyingHistory||entry?.page!=='landing'||currentSection!=='landing')return;
 history.replaceState({...history.state,dataverse:{...entry,landingView:landingSnapshot()}},'');
}
function restoreLandingSnapshot(view){
 if(!view)return;
 byId('register-collection').open=Boolean(view.clinical)&&!byId('register-collection').hidden;
 byId('staff-database').open=Boolean(view.staff)&&!byId('staff-database').hidden;
 const opened=new Set(view.sections||[]);
 for(const d of byId('cards').querySelectorAll('details'))d.open=opened.has(d.dataset.sectionKey);
 requestAnimationFrame(()=>{if(currentNavigation()?.page==='landing'&&Number.isFinite(view.scroll))window.scrollTo(0,view.scroll);});
}
function externalNavigation(){
 saveLandingSnapshot();
 const entry=currentNavigation();
 if(!operator||!entry)return;
 history.replaceState({...history.state,dataverse:{...entry,externalForward:true}},'');
 updateNavigation();
}

function updateNavigation() {
  const entry=currentNavigation();
  const position = entry?.position ?? 0;
  byId('workspace-navigation').hidden = !operator;
  byId('history-back').disabled = position === 0;
  byId('history-forward').disabled = position >= furthestPage && !entry?.externalForward;
}

function rememberPage(page, tab, start) {
  if (!operator || applyingHistory) return;
  saveLandingSnapshot();
  const previous = currentNavigation();
  if (previous?.page === page && previous.tab === tab) return;
  const position = previous ? previous.position + 1 : 0;
  const entry = { dataverse: { page, tab, position, start, sessionId:navigationSessionId } };
  if (previous) history.pushState(entry, '');
  else history.replaceState(entry, '');
  furthestPage = position;
  try { sessionStorage.setItem(navigationKey, String(position)); } catch {}
  updateNavigation();
}

byId('history-back').addEventListener('click', () => { if (!saving) history.back(); });
byId('history-forward').addEventListener('click', () => { if (!saving) history.forward(); });
byId('staff-database').addEventListener('click', event => {
  if (!event.target.closest('.staff-database-links a') || event.defaultPrevented ||
      event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  externalNavigation();
});


function show(section) {
  if (saving) return;
  rememberPage(section, section === 'workspace' ? active?.tab : undefined);
  currentSection=section;
  for (const id of ['landing', 'workspace', 'guide']) byId(id).hidden = id !== section;
  syncBackground();
  if (section === 'workspace') byId('form-title').focus();
  if (section === 'guide') byId('guide-title').focus();
}

const registerSections = [
  { title: 'OPD', description: 'Outpatient consultations, screening and follow-up care.', sections: [
    { title: 'General OPD', myEditRequests: true, description: 'General consultations, referrals and existing specialty registers.',
      registers: ['OPD', 'NCD', 'Referred In', 'Referred Out', 'PWD', 'Circumcision', 'Hep-C'] },
    { title: 'SRH-OPD', department: 'srh', myEditRequests: true, description: 'Sexual and reproductive health consultations and referrals.' },
    { title: 'EPI', department:'epi', myEditRequests:true, description: 'Routine immunization and vaccination follow-up.' },
    { title: 'IYCF-E', department: 'iycf', description: 'Infant and Young Child Feeding in Emergencies, including feeding counselling and support.' },
    { title: 'Rehabilitation', description: 'Functional assessment, therapy and rehabilitation follow-up.' }
  ] },
  { title: 'IPD', department: 'ipd', myEditRequests: true, description: 'Inpatient admission, referral, observation, ECG and discharge.' },
  { title: 'Emergency Unit', department: 'emergency', myEditRequests: true, description: 'Triage, urgent treatment and emergency referrals.' },
  { title: 'SCANU', description: 'Special Care Newborn Unit for newborn monitoring and care.' },
  { title: 'OT', department: 'ot', myEditRequests: true, description: 'Operation theatre procedures and perioperative care.' },
  { title: 'Maternity Department', department: 'maternity', myEditRequests: true, description: 'Antenatal care, labour, delivery and postnatal care.' },
  { title: 'MHPSS', description: 'Mental health and psychosocial support, including counselling and referrals.' },
  { title: 'CHW', description: 'Community health worker outreach, household visits and referrals.' },
  { title: 'Lab', department:'lab', myEditRequests:true, description: 'Laboratory test requests, specimen collection and results.' }
];

const desktopRegisterTree = matchMedia('(min-width: 900px)');

function connectRegisterTree(collection) {
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const edges = document.createElementNS(svgNamespace, 'svg');
  edges.classList.add('register-tree-edges');
  edges.setAttribute('aria-hidden', 'true');
  collection.append(edges);

  const paths = new Map();
  let frame;
  function draw() {
    const origin = collection.getBoundingClientRect();
    const desktop = desktopRegisterTree.matches;
    const visible = new Set();
    function setPath(key, commands, order) {
      let path = paths.get(key);
      if (!path) {
        path = document.createElementNS(svgNamespace, 'path');
        path.setAttribute('pathLength', '1');
        path.style.setProperty('--branch-order', order);
        edges.append(path);
        paths.set(key, path);
      }
      path.setAttribute('d', commands);
      visible.add(key);
    }

    for (const section of [collection, ...collection.querySelectorAll('details[open]')]) {
      const summary = section.querySelector(':scope > summary');
      const children = section.querySelector(':scope > :is(.register-sections, .register-subsections, .cards)');
      if (!section.open || section.parentElement.closest('details:not([open])') || !children?.getClientRects().length) continue;
      const source = summary.getBoundingClientRect();
      const x1 = (desktop ? source.right : source.left + 8) - origin.left;
      const y1 = (desktop ? source.top + source.height / 2 : source.bottom) - origin.top;
      const targets = Array.from(children.children).filter(child => !child.hidden && child.getClientRects().length).map(child => {
        const target = child.matches('details') ? child.querySelector(':scope > summary') : child;
        const rect = target.getBoundingClientRect();
        return { child, x: rect.left - origin.left, y: rect.top + rect.height / 2 - origin.top };
      });
      if (!targets.length) continue;

      // All levels share the same open lane and rounded ribbon geometry.
      // The parent stem divides tangentially into a common upper/lower spine;
      // each child meets that spine with a rounded exit, never a square corner.
      const lane = desktop ? (x1 + Math.min(...targets.map(target => target.x))) / 2 : x1;
      for (const target of targets) {
        const dy = target.y - y1;
        target.direction = Math.abs(dy) < .5 ? 0 : Math.sign(dy);
        target.radius = Math.max(0, Math.min(desktop ? 16 : 11, target.x - lane, Math.abs(dy) / (desktop ? 2 : 1)));
        target.start = target.y - target.direction * target.radius;
      }
      const vertical = targets.filter(target => target.direction);
      const nearest = Math.min(...vertical.map(target => Math.abs(target.start - y1)));
      const bend = desktop && vertical.length ? Math.max(0, Math.min(16, lane - x1, nearest)) : 0;
      const junction = lane - bend;
      let spine = `M ${x1} ${y1} H ${junction}`;
      for (const direction of [-1, 1]) {
        const branches = vertical.filter(target => target.direction === direction);
        if (!branches.length) continue;
        const last = direction < 0 ? Math.min(...branches.map(target => target.start))
          : Math.max(...branches.map(target => target.start));
        spine += ` M ${junction} ${y1}`;
        if (bend) spine += ` Q ${lane} ${y1} ${lane} ${y1 + direction * bend}`;
        spine += ` V ${last}`;
      }
      setPath(summary, spine, 0);
      targets.forEach(({ child, x, y, start, radius, direction }, order) => {
        const commands = direction
          ? `M ${lane} ${start} Q ${lane} ${y} ${lane + radius} ${y} H ${x}`
          : `M ${junction} ${y1} H ${x}`;
        setPath(child, commands, order + 1);
      });
    }
    for (const [child, path] of paths) {
      if (visible.has(child)) continue;
      path.remove();
      paths.delete(child);
    }
  }

  function scheduleDraw() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(scheduleDraw).observe(collection);
  // A permission-hidden child may not change the size of the root card.
  new MutationObserver(scheduleDraw).observe(collection,{subtree:true,attributes:true,attributeFilter:['hidden']});
  collection.addEventListener('toggle', scheduleDraw, true);
  desktopRegisterTree.addEventListener('change', scheduleDraw);
}

expandStaticDataverseLabels(document);
connectRegisterTree(byId('register-collection'));
connectRegisterTree(byId('staff-database'));
byId('register-collection').addEventListener('toggle',saveLandingSnapshot,true);
byId('staff-database').addEventListener('toggle',saveLandingSnapshot,true);

function renderRegisterSections(session) {
  function renderSection(section, order) {
    const details = node('details', '', 'register-section');
    details.style.setProperty('--branch-order', order);
    details.dataset.sectionKey=section.title;
    const summary = node('summary');
    summary.append(node('strong',expandDataverseAbbreviations(section.title)));
    if (section.description) summary.append(node('span', expandDataverseAbbreviations(section.description), 'register-section-description'));
    details.append(summary);
    if (section.sections) {
      const children = node('div', '', 'register-subsections');
      children.append(...section.sections.map(renderSection).filter(Boolean));
      if ((session.managedRole || session.role.startsWith('custom-')) && !children.childElementCount) return null;
      details.append(children);
      return details;
    }

    const cards = node('div', '', 'cards');
    const accessStatus = node('p', '', 'register-section-empty');
    accessStatus.setAttribute('role', 'status');
    accessStatus.hidden = true;
    const tabs = section.department ? schema.registers.filter(register => register.department === section.department)
      .map(register => register.tab) : section.registers || [];
    for (const tab of tabs) {
      const register = registers.get(tab);
      const permission = session.permissions[tab];
      if (!register || !permission || (!permission.write && permission.read === 'none')) continue;
      const card = node('button', '', 'card');
      card.type = 'button';
      const access = [permission.write && 'Entry', permission.read !== 'none' && 'Read'].filter(Boolean).join(' · ');
      card.append(node('span', dataverseRegisterTab(register) + ' · ' + access, 'code'), node('strong', dataverseRegisterTitle(register)),
        node('span', register.displayDescription||register.description, 'muted'));
      card.addEventListener('click', async () => {
        if (session !== operator) return;
        if (!centralClinical && iycfTabs.has(tab)) {
          card.disabled = true;
          accessStatus.hidden = false;
          accessStatus.textContent = 'Opening IYCF-E…';
          try {
            await getIycfSession(session);
            accessStatus.hidden = true;
          } catch (error) {
            if (session === operator && !handleExpired(error)) accessStatus.textContent =
              [
                'IYCF-E access is not configured.',
                'IYCF-E could not verify the Dataverse ticket. Ask the administrator to check the bridge configuration.',
                'The IYCF-E access ticket expired. Open the register again.',
                'IYCF-E could not start a session. Ask the administrator to check Apps Script Executions.'
              ].includes(error.message) ? error.message : 'IYCF-E could not connect. Try again.';
            return;
          } finally {
            card.disabled = false;
          }
          if (session !== operator) return;
        }
        if (active !== register || activeEdit) renderRegister(register);
        else {
          show('workspace');
          if (!permission.write) openRecords();
        }
      });
      card.style.setProperty('--branch-order', cards.childElementCount);
      cards.append(card);
    }
    if ((session.managedRole || session.role.startsWith('custom-')) && !cards.childElementCount) return null;
    if (section.myEditRequests && patientWorkflowReady && !(adminWorkflowReady && session.canManageRecords === true) &&
        tabs.some(tab => session.permissions[tab]?.write)) {
      const actions = node('div', '', 'actions register-section-empty');
      const button = node('button', 'My edit requests', 'button');
      button.type = 'button';
      button.addEventListener('click', () => {
        if (session === operator) showEditRequests(false, false, tabs);
      });
      actions.append(button);
      details.append(actions);
    }
    if (section.department === 'iycf' && cards.childElementCount) {
      const actions = node('div', '', 'actions register-section-empty');
      for (const [visible, review, label] of [
        [session.canReviewEdits === true && !(session.managedRole || session.role.startsWith('custom-')), true, 'Review IYCF-E edit requests'],
        [session.canManageRecords !== true && tabs.some(tab => session.permissions[tab]?.write), false, 'My IYCF-E edit requests']
      ]) {
        if (!visible) continue;
        const button = node('button', label, 'button');
        button.type = 'button';
        button.addEventListener('click', () => showEditRequests(review, true));
        actions.append(button);
      }
      if (actions.childElementCount) details.append(actions);
    }
    if (section.department === 'emergency' && cards.childElementCount) {
      const guide = node('button', '', 'card');
      guide.type = 'button';
      guide.append(node('strong', 'Emergency Unit Guideline'), node('span', 'Data entry and referral coding', 'muted'));
      guide.style.setProperty('--branch-order', cards.childElementCount);
      guide.onclick = () => byId('emergency-guide').showModal();
      cards.append(guide);
    }
    if (section.department === 'iycf') details.append(accessStatus);
    if (cards.childElementCount) details.append(cards);
    else summary.append(node('span', tabs.length ? 'No forms available to your account' : 'No forms yet', 'register-empty-label'));
    return details;
  }
  byId('cards').replaceChildren(...registerSections.map(renderSection).filter(Boolean));
  byId('register-collection').open = false;
}

function optionList(select, options, blank = true) {
  if (blank) select.add(new Option('Select…', ''));
  options.forEach(option => select.add(new Option(option.label, option.value)));
}

function searchOptions(field, select, options, addOption, isAvailable = () => true) {
  const section = node('div', '', 'option-search');
  const search = node('input');
  search.type = 'search';
  const searchLabels = { clinician: 'Search clinicians', registrar: 'Search registrars', medications: 'Search medications' };
  search.placeholder = searchLabels[field.options] || 'Search diseases';
  search.setAttribute('aria-label', searchLabels[field.options] || 'Search ' + field.label);
  search.autocomplete = 'off';
  const results = node('ul', '', 'option-results');
  results.id = field.id + '-matches';
  results.hidden = true;
  search.setAttribute('aria-controls', results.id);
  const status = node('small', '', 'option-search-status');
  status.setAttribute('role', 'status');

  function update() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = terms.length ? options.filter(option =>
      isAvailable(option.value) && terms.every(term => option.label.toLowerCase().includes(term))) : [];
    results.replaceChildren();
    results.hidden = !terms.length || !matches.length;
    status.textContent = terms.length ? (matches.length ? matches.length + ' matches' : 'No matches.') : '';
    if (results.hidden) return;
    for (const option of matches) {
      const item = node('li');
      const button = node('button', option.label);
      button.type = 'button';
      button.addEventListener('click', () => {
        if (addOption) {
          addOption(option.value);
          search.value = '';
          update();
          search.focus();
        } else {
          select.value = option.value;
          search.value = '';
          update();
          select.dispatchEvent(new Event('input', { bubbles: true }));
          select.focus();
        }
      });
      item.append(button);
      results.append(item);
    }
  }
  search.addEventListener('input', update);
  search.addEventListener('keydown', event => {
    if (event.isComposing || results.hidden) return;
    if (event.key === 'Escape') {
      event.stopPropagation();
      results.hidden = true;
      status.textContent = '';
    } else if (event.key === 'ArrowDown' || event.key === 'Enter') {
      event.preventDefault();
      results.querySelector('button')?.focus();
    }
  });
  section.append(search, status, results);
  return section;
}

const medicationOptions = medicationNames.map(name => ({ label: expandDataverseAbbreviations(name), value: name }));

function renderMedicationPicker(field, value, label) {
  const picker = node('div', '', 'medication-picker');
  const select = node('select');
  select.id = field.id + '-choices';
  const description = field.id + '-medication-hint error-' + field.id;
  select.setAttribute('aria-describedby', description);
  label.htmlFor = select.id;
  const selected = node('ul', '', 'medication-selected');
  selected.setAttribute('aria-label', 'Selected medications');
  const hint = node('small', 'Select only the items listed on the prescription. Leave blank if none were prescribed.', 'option-search-status');
  hint.id = field.id + '-medication-hint';
  const status = node('small');
  status.setAttribute('role', 'status');
  const selections = () => value.value.split(';').map(item => item.trim()).filter(Boolean);
  const available = item => !selections().some(selectedItem => selectedItem.toLowerCase() === item.toLowerCase());

  function setValue(next) {
    value.value = next;
    status.textContent = '';
    value.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function addMedication(item) {
    if (!item || !available(item)) return;
    const next = [value.value.trim().replace(/(?:;\s*)+$/, ''), item].filter(Boolean).join('; ');
    if (next.length <= value.maxLength) setValue(next);
    else status.textContent = 'This medication list is too long. Remove an item before adding another.';
  }

  const searchArea = searchOptions({ ...field, options: 'medications' }, select, medicationOptions, addMedication, available);
  const search = searchArea.querySelector('input');
  search.setAttribute('aria-describedby', description);
  select.add(new Option('Add a medication…', ''));
  optionList(select, medicationOptions, false);
  select.addEventListener('change', () => {
    addMedication(select.value);
    select.value = '';
    search.dispatchEvent(new Event('input'));
  });

  picker.append(hint, searchArea, select, selected, status, value);
  value.hidden = true;
  let renderedValue;
  value.updateMedicationPicker = error => {
    for (const control of [select, search]) control.setAttribute('aria-invalid', Boolean(error));
    if (renderedValue === value.value) return;
    renderedValue = value.value;
    const items = selections();
    selected.replaceChildren(...items.map((item, index) => {
      const row = node('li', '', 'medication-item');
      const remove = node('button', '×');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Remove ' + item);
      remove.addEventListener('click', () => {
        setValue(items.filter((_, itemIndex) => itemIndex !== index).join('; '));
        search.dispatchEvent(new Event('input'));
        search.focus();
      });
      row.append(node('span', item), remove);
      return row;
    }));
  };
  return picker;
}

function renderField(field, number) {
  const wrapper = node('div', '', 'field' + (field.type === 'textarea' ? ' wide' : ''));
  const label = node('label');
  label.append(node('span', String(number).padStart(2, '0') + '.', 'field-number'),
    ' ' + (field.displayLabel || field.label) + (field.required ? ' *' : ''));
  label.htmlFor = field.id;
  wrapper.append(label);
  const select = field.type === 'select';
  const control = node(select ? 'select' : field.type === 'textarea' ? 'textarea' : 'input');
  control.id = control.name = field.id;
  if(control.tagName==='INPUT'||control.tagName==='TEXTAREA'){control.spellcheck=false;control.autocomplete='off';}
  control.required = Boolean(field.required);
  control.setAttribute('aria-describedby', 'error-' + field.id);
  if (select) {
    const options = schema.options[field.options];
    optionList(control, options);
    if (field.searchable) wrapper.append(searchOptions(field, control, options));
  }
  if (control.tagName === 'INPUT') {
    control.type = ['date', 'time', 'month'].includes(field.type) ? field.type : 'text';
    if (['age', 'number'].includes(field.type)) control.inputMode = 'decimal';
    control.maxLength = field.inputMode === 'numeric' ? 30 : 250;
    if (field.inputMode) control.inputMode = field.inputMode;
    if (field.fixed) {
      control.value = field.fixed;
      control.readOnly = true;
    }
    if (field.id==='reportingMonth') control.readOnly=true;
    if (field.type === 'serial') {
      control.readOnly = true;
      control.placeholder = 'Assigned on submission';
    }
    if (field.type === 'patientId') control.placeholder = active.sensitive?'Previous GBV receipt reference only; never ordinary Patient ID':'Enter an existing ID or leave blank for a new patient';
    if (field.type === 'calculated') {
      control.readOnly = true;
      control.placeholder = {
        labMonthlySerial: 'Assigned on successful server save',
        ageInMonthsAndDays: 'Enter date of birth and date of service',
        ageCategory: 'Calculated from age',
        femaleAgeBand: 'Calculated from age',
        childMuac: 'Calculated from child MUAC',
        maternalMuac: 'Calculated from maternal MUAC'
      }[field.calculation] || (field.id === 'c45' && active.tab === 'NCD' ?
        'Calculated from weight and height' : 'Calculated automatically');
    }
  }
  if (control.tagName === 'TEXTAREA') control.maxLength = 2000;
  if (field.placeholder) control.placeholder = field.placeholder;
  if (field.type === 'age') {
    const pair = node('div', '', 'age');
    const unit = node('select');
    unit.name = field.id + 'unit';
    unit.setAttribute('aria-label', 'Age unit');
    const units = [{value:'years',label:'Years'},{value:'months',label:'Months'}];
    optionList(unit, field.ageUnit ? units.filter(option => option.value === field.ageUnit) : units, false);
    pair.append(control, unit);
    wrapper.append(pair);
  } else {
    wrapper.append(field.medicationPicker ? renderMedicationPicker(field, control, label) : control);
  }
  if (field.id === 'childWhz') {
    const row = node('div', '', 'whz-result');
    const score = node('output', '—', 'whz-score');
    score.id = 'child-whz-score';
    score.setAttribute('aria-label', 'WHZ score');
    const measurement = node('select');
    measurement.id = 'child-whz-measurement';
    measurement.setAttribute('aria-label', 'How the child was measured');
    measurement.add(new Option('Select measurement position…', ''));
    measurement.add(new Option('Lying down (length)', 'length'));
    measurement.add(new Option('Standing (height)', 'height'));
    measurement.addEventListener('change', () => {
      if (saving || submitted || restoringDraft) return;
      refresh();
      persistDraft(readForm());
    });
    const hint = node('small');
    hint.id = 'child-whz-note';
    hint.setAttribute('aria-live', 'polite');
    control.setAttribute('aria-describedby', 'child-whz-note error-childWhz');
    row.append(control, score);
    wrapper.append(row, measurement, hint);
  }
  const writingTopic = clinicalWritingTopic(field, active);
  if (writingTopic) addWritingAssist(control, writingTopic, wrapper);
  const error = node('small');
  error.id = 'error-' + field.id;
  if (field.id === 'dob') {
    const hint = node('small');
    hint.id = 'dob-hint';
    wrapper.append(hint);
  }
  if(field.id==='cvdMethod'){
    const hint=node('small','Select the assessment method. WHO percentages are calculated, not entered.');
    hint.id='cvd-chart-note';hint.setAttribute('aria-live','polite');wrapper.append(hint);
  }
  if(field.id==='expectedDelivery'){
    const hint=node('small','Enter the clinically recorded EDD. Completed weeks alone can only estimate a due-date range.');
    hint.id='pregnancy-timing-note';hint.setAttribute('aria-live','polite');wrapper.append(hint);
  }
  if (field.calculation === 'ageInMonthsAndDays') {
    const hint = node('small', 'Completed months and remaining days from the actual date of birth to the date of service.');
    hint.id = 'exact-age-hint';
    control.setAttribute('aria-describedby', hint.id);
    wrapper.append(hint);
  }
  if (field.hint) {
    const hint = node('small', field.hint, 'muted');
    hint.id = 'hint-' + field.id;
    control.setAttribute('aria-describedby', [hint.id,control.getAttribute('aria-describedby')].filter(Boolean).join(' '));
    wrapper.append(hint);
  }
  wrapper.append(error);
  return wrapper;
}

const draftPrefix = 'phd-draft-v1:';
const encoder = new TextEncoder();
const dhakaDateFormatter=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Dhaka'});
const pendingFormDrafts=new Map();let draftDrainQueued=false;

function bytesToText(bytes) {
  return btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
}

function textToBytes(value) {
  return Uint8Array.from(atob(value), character => character.charCodeAt(0));
}

// The password-derived key remains non-extractable in the live document.
// For same-tab navigation, seal its bytes using the existing high-entropy
// session token. Only the authenticated, expiring session can unseal it.
// No password or unwrapped key is stored in localStorage/sessionStorage.
const draftUnlockSessionKey='phd.dataverse.draft-unlock-v1';
function sessionWrapBinding(session){return encoder.encode(JSON.stringify(['phd-draft-unlock-v1',session.userId,session.expires]));}
async function sessionWrapKey(session){
  if(!/^[A-Za-z0-9_-]{43}$/.test(session?.token||'')||!(session.expires>Date.now()))throw Error('Invalid draft session');
  const material=await crypto.subtle.digest('SHA-256',encoder.encode('phd-draft-wrap-v1\0'+session.token));
  return crypto.subtle.importKey('raw',material,{name:'AES-GCM'},false,['encrypt','decrypt']);
}
async function restoreSessionDraftKey(session){
  try{
    const sealed=JSON.parse(sessionStorage.getItem(draftUnlockSessionKey)||'null');
    if(!sealed||sealed.userId!==session.userId||sealed.expires!==session.expires||session.expires<=Date.now())return null;
    const raw=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:textToBytes(sealed.iv),additionalData:sessionWrapBinding(session)},await sessionWrapKey(session),textToBytes(sealed.ciphertext)));
    try{return await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);}finally{raw.fill(0);}
  }catch{return null;}
}
async function unlockDrafts(userId,password,session) {
  const storageKey=draftPrefix+'salt:'+userId;
  let salt=localStorage.getItem(storageKey);
  if(!salt){salt=bytesToText(crypto.getRandomValues(new Uint8Array(16)));localStorage.setItem(storageKey,salt);}
  const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
  const raw=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:textToBytes(salt),iterations:600000,hash:'SHA-256'},material,256));
  try{
    const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);
    try{
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:sessionWrapBinding(session)},await sessionWrapKey(session),raw);
      sessionStorage.setItem(draftUnlockSessionKey,JSON.stringify({userId,expires:session.expires,iv:bytesToText(iv),ciphertext:bytesToText(new Uint8Array(cipher))}));
    }catch{/* Storage restrictions still permit in-document encrypted drafts. */}
    return key;
  }finally{raw.fill(0);}
}

function draftLocation() {
  return draftPrefix + operator.userId + ':' + active.tab + (activeEdit ? ':edit:' + activeEdit.id : '');
}

function persistDraft(data) {
  if (!draftKey || !operator || submitted || restoringDraft) return;
  const key = draftKey;
  const location = draftLocation();
  const payload = JSON.stringify({ data, requestId, dobMode, linkedPatient, editRevision: activeEdit?.revision ?? '',
    whzMeasurement: byId('child-whz-measurement')?.value });
  // Coalesce superseded keystroke snapshots, not the last draft. Restore and
  // delete still wait for the ordered encryption/write queue.
  pendingFormDrafts.set(location,{key,payload});
  if(draftDrainQueued)return;
  draftDrainQueued=true;
  draftWrites=draftWrites.catch(()=>{}).then(async()=>{
    try{
      while(pendingFormDrafts.size){
        const [target,job]=pendingFormDrafts.entries().next().value;
        pendingFormDrafts.delete(target);
        try{
          const iv=crypto.getRandomValues(new Uint8Array(12));
          const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(target)},job.key,encoder.encode(job.payload));
          localStorage.setItem(target,JSON.stringify({iv:bytesToText(iv),data:bytesToText(new Uint8Array(encrypted))}));
        }catch{if(operator&&active&&draftLocation()===target)byId('draft-status').textContent='Draft could not be saved in this browser.';}
      }
    }finally{draftDrainQueued=false;}
  });
}

function removeDraft(location) {
  draftWrites = draftWrites.then(() => localStorage.removeItem(location)).catch(() => {});
  return draftWrites;
}

async function restoreDraft() {
  if (!draftKey) return;
  const location = draftLocation();
  const session = operator;
  const marker = requestId;
  restoringDraft = true;
  try {
    await draftWrites;
    if (session !== operator || marker !== requestId) return;
    const raw = localStorage.getItem(location);
    if (!raw) return;
    const saved = JSON.parse(raw);
    const bytes = await crypto.subtle.decrypt({
      name: 'AES-GCM', iv: textToBytes(saved.iv), additionalData: encoder.encode(location)
    }, draftKey, textToBytes(saved.data));
    if (session !== operator || marker !== requestId) return;
    const draft = JSON.parse(new TextDecoder().decode(bytes));
    if (activeEdit && (draft.editRevision ?? '') !== (activeEdit.revision ?? '')) {
      byId('draft-status').textContent = 'The record changed since this draft. The latest values are shown.';
      return;
    }
    for (const [name, value] of Object.entries(draft.data)) {
      const control = form.elements.namedItem(name);
      if (!control || control.readOnly || typeof value !== 'string') continue;
      const field = fieldsFor(active).find(item => item.id === name);
      const legacyResponse = { '1 Yes': 'Yes', '0 No': 'No', Smoking: 'Yes', Smokeless: 'Yes' };
      control.value = ['binary', 'tobacco'].includes(field?.options) &&
        Object.hasOwn(legacyResponse, value) ? legacyResponse[value] : value;
    }
    const measurement = byId('child-whz-measurement');
    if (measurement && ['length', 'height'].includes(draft.whzMeasurement)) measurement.value = draft.whzMeasurement;
    requestId = draft.requestId;
    linkedPatient = draft.linkedPatient === true && patientIdValid(byId('patientId').value);
    if (linkedPatient) byId('patientId').readOnly = true;
    dobMode = draft.dobMode === 'reported' ? 'reported' : 'age';
    byId('draft-status').textContent = 'Draft restored from this browser.';
  } catch {
    if (session === operator && marker === requestId) byId('draft-status').textContent = 'This browser draft could not be restored.';
  } finally {
    restoringDraft = false;
  }
}

async function renderRegister(register, restore = true, edit = null) {
  const openingSession=operator;
  if(draftKeyRestore)await draftKeyRestore;
  if(openingSession!==operator)return;
  const permission = operator?.permissions[register.tab];
  if (saving || restoringDraft || !permission || (!permission.write && permission.read === 'none')) return;
  active = register;
  activeEdit = edit;
  renderEntryTools(register,permission,edit);
  linkedPatient = false;
  requestId = crypto.randomUUID();
  submitted = false;
  dobMode = 'age';
  byId('save').hidden = !edit;
  byId('save').disabled = !edit || backendVersion < 3;
  byId('draft-status').textContent = draftKey ? 'Drafts are saved in this browser.' : 'Browser draft storage is unavailable.';
  touched.clear();
  byId('form-title').textContent = dataverseRegisterTitle(register);
  byId('form-description').textContent = register.displayDescription||register.description;
  byId('mode').textContent = (edit?.direct ? 'Administrator edit · ' : edit ? 'Approved edit · ' : 'Staff workspace · ') + (operator.loginId||operator.userId);
  byId('save').textContent = edit?.direct ? 'Save changes' : 'Submit approved edit';
  byId('clear').textContent = edit ? 'Cancel edit' : 'Clear Form';
  byId('patient-lookup').hidden = register.sensitive || !patientWorkflowReady || !permission.write || Boolean(edit);
  byId('patient-lookup-form').reset();
  byId('lookup-results').replaceChildren();
  byId('lookup-status').textContent = '';
  byId('entry-layout').hidden = !permission.write;
  byId('open-records').hidden = permission.read === 'none';
  byId('records-list').replaceChildren();
  byId('records-status').textContent = '';
  byId('patient-search').disabled=Boolean(register.sensitive);
  byId('patient-search').value='';
  byId('load-records').disabled = false;
  byId('load-records').textContent = 'Load records';
  recordsCursor = null;
  recordsRequest = null;
  byId('save-status').textContent = backendVersion < 3 ? 'Draft entry is available. The updated server is required to submit.' : '';
  if (!permission.write) {
    byId('form-fields').replaceChildren();
    show('workspace');
    openRecords();
    return;
  }
  let fieldNumber = 0;
  byId('form-fields').replaceChildren(...register.groups.map(group => {
    const panel = node('fieldset', '', 'panel');
    panel.append(node('legend', group.displayTitle||group.title));
    const grid = node('div', '', 'fields');
    grid.append(...group.fields.map(field => renderField(field, ++fieldNumber)));
    panel.append(grid);
    return panel;
  }));
  const locationFields = fieldsFor(register).filter(field => field.campLocation);
  syncClinicalCamp = () => {};
  for (const field of fieldsFor(register).filter(field => field.locationExtension)) {
    const available = separatedLocationsReady && (field.id !== 'refugeeUpazila' || refugeeUpazilaReady);
    byId(field.id).disabled = !available;
    byId(field.id).closest('.field').hidden = !available;
  }
  if (register.clinicalLocation && separatedLocationsReady) {
    syncClinicalCamp = mountClinicalLocation(register.clinicalLocation);
  } else if (locationFields.length && locationFields.every(field => !field.locationExtension)) {
    const locations = Object.fromEntries(locationFields.map(field => [field.campLocation, byId(field.id)]));
    const communityId = locationFields.find(field => field.campLocation === 'camp').communityField;
    const useCamp = () => campHierarchyReady && (communityId ? byId(communityId).value === 'RC' : mode.value === 'camp');
    const mode = node('select');
    if (!communityId && campHierarchyReady) {
      mode.setAttribute('aria-label', 'Address type');
      mode.add(new Option('Camp address', 'camp'));
      mode.add(new Option('Village or other address', 'other'));
      locations.camp.closest('.field').prepend(mode);
      mode.addEventListener('change', () => {
        for (const input of Object.values(locations)) input.value = '';
        syncClinicalCamp();
        locations.camp.dispatchEvent(new Event('input', {bubbles:true}));
      });
    }
    const sync = mountCampPicker(locations, useCamp,
      input => input.dispatchEvent(new Event('input', {bubbles:true})));
    syncClinicalCamp = () => {
      sync();
      for (const input of [locations.block, byId('campSubBlock')].filter(Boolean)) {
        input.closest('.field').hidden = !useCamp();
        input.disabled = !useCamp();
      }
    };
    if (communityId) byId(communityId).addEventListener('change', () => {
      for (const input of Object.values(locations)) input.value = '';
      syncClinicalCamp();
      locations.camp.dispatchEvent(new Event('input', {bubbles:true}));
    });
  }
  syncClinicalIdentity = () => {};
  for (const field of fieldsFor(register).filter(field => field.identityExtension)) {
    const available = communityIdentifiersReady && (field.id !== register.clinicalIdentity.holding || holdingNumberReady);
    byId(field.id).disabled = !available;
    byId(field.id).closest('.field').hidden = !available;
  }
  if (communityIdentifiersReady && register.clinicalIdentity && register.clinicalLocation) {
    syncClinicalIdentity = mountClinicalIdentity(register.clinicalIdentity, byId(register.clinicalLocation.community));
  }
  const methods = byId('lookup-method');
  methods.replaceChildren(new Option(expandDataverseAbbreviations('Unique Patient ID'), 'patientId'));
  methods.add(new Option(expandDataverseAbbreviations(communityIdentifiersReady ? 'ProGres ID' : 'Progress ID / NID / Birth Registration Number'),
    communityIdentifiersReady ? 'refugeeProgress' : 'progress'));
  methods.add(new Option(expandDataverseAbbreviations('FCN'), 'fcn'));
  if(register.department==='epi')methods.add(new Option(expandDataverseAbbreviations('EPI registration number'),'epiRegistration'));
  if (communityIdentifiersReady) {
    methods.add(new Option(expandDataverseAbbreviations('NID number'), 'nid'));
    methods.add(new Option('Birth registration number', 'birthRegistration'));
  }
  const session = operator;
  if (edit) {
    for (const field of fieldsFor(register)) {
      const control = byId(field.id);
      const value = edit.values[field.id];
      if (!value || field.fixed || field.type === 'calculated') continue;
      if (field.type === 'age') {
        const match = String(value).match(/^(\d+) (years|months)$/);
        if (match) {
          control.value = match[1];
          form.elements.namedItem(field.id + 'unit').value = match[2];
        }
      } else control.value = value;
    }
    byId('patientId').readOnly = true;
    if (edit.values.dobSource === 'Reported' && edit.values.dob) dobMode = 'reported';
  }
  if (edit && !edit.direct) {
    const approved = new Set(edit.approvedFields || []);
    for (const field of fieldsFor(register)) {
      const control = byId(field.id);
      const wrapper = control.closest('.field');
      wrapper.inert = !approved.has(field.id);
      wrapper.classList.toggle('edit-locked', wrapper.inert);
      if (wrapper.inert) {
        control.required = false;
        wrapper.querySelector('label')?.append(' (Locked)');
      }
    }
  }
  if (restore || edit) await restoreDraft();
  if (session !== operator) return;
  refresh();
  show('workspace');
}

function mountClinicalIdentity(identity, community) {
  const inputs = Object.fromEntries(Object.entries(identity).filter(([key]) => key !== 'holding' || holdingNumberReady)
    .map(([key, id]) => [key, byId(id)]));
  const {progress, fcn, holding, hostType, nid, birthRegistration} = inputs;
  const section = node('section', '', 'clinical-location wide');
  const heading = node('h3', 'Patient identification', 'clinical-location-heading');
  const fields = node('div', '', 'fields');
  const previous = node('p', '', 'muted');
  section.append(heading, fields, previous);
  const communityField = community.closest('.field');
  const context = communityField.closest('.clinical-context');
  if (context) context.append(section);
  else communityField.after(section);
  for (const input of Object.values(inputs)) fields.append(input.closest('.field'));
  for (const [control, name] of [[progress, 'ProGres ID'], [fcn, 'FCN']]) {
    control.closest('.field').querySelector('label').lastChild.textContent = ' ' + expandDataverseAbbreviations(name);
  }

  let lastCommunity = community.value;
  hostType.addEventListener('input', () => {
    nid.value = '';
    birthRegistration.value = '';
  });
  community.addEventListener('input', () => {
    if (community.value === lastCommunity) return;
    for (const input of Object.values(inputs)) input.value = '';
    previous.textContent = '';
  });
  return () => {
    lastCommunity = community.value;
    const refugee = lastCommunity === 'RC', host = lastCommunity === 'HC';
    const hostNumber = hostType.value === 'NID' ? nid : hostType.value === 'Birth registration' ? birthRegistration : null;
    const visible = refugee ? [progress, fcn] : host ? [hostType, hostNumber, holding].filter(Boolean) : [];
    for (const input of Object.values(inputs)) {
      input.disabled = !visible.includes(input);
      input.closest('.field').hidden = input.disabled;
    }
    const legacy = !refugee && [progress.value, fcn.value].filter(Boolean).join(' · ');
    previous.textContent = legacy ? 'Previous record identifier (type unconfirmed) · ' + legacy : '';
    previous.hidden = !legacy;
    section.hidden = !visible.length && !legacy;
  };
}

function mountClinicalLocation(location) {
  const community = byId(location.community);
  for (const option of community.options) {
    if (option.value === 'RC') option.text = 'RC (Rohingya Community)';
    if (option.value === 'HC') option.text = 'HC (Host Community)';
  }
  const refugee = {...location.refugee}, host = location.host;
  if (!refugeeUpazilaReady) delete refugee.upazila;
  const addressIds = [...new Set([...Object.values(refugee), ...Object.values(host)])];
  const addressControls = addressIds.map(byId);
  const wrappers = Object.fromEntries(addressIds.map(id => [id, byId(id).closest('.field')]));
  const originalLabels = Object.fromEntries(addressIds.map(id => [id, wrappers[id].querySelector('label').lastChild.textContent]));
  const group = node('section', '', 'clinical-location wide');
  const heading = node('h3', '', 'clinical-location-heading');
  const grid = node('div', '', 'fields');
  const inactive = node('div');
  inactive.hidden = true;
  group.append(heading, grid, inactive);
  const communityField = community.closest('.field');
  const context = node('div', '', 'clinical-context');
  communityField.before(context);
  context.append(communityField, group);
  const rcLabels = {upazila:'Upazila',camp:'Camp',block:'Block',subblock:'Sub-block',household:'Household number'};
  const hcLabels = {upazila:'Upazila',union:'Union / Municipality',ward:'Ward',village:'Village / Para'};
  const notify = input => input.dispatchEvent(new Event('input', {bubbles:true}));
  const syncCamp = mountCampPicker(Object.fromEntries(
    ['upazila','camp','block','subblock'].filter(level => refugee[level]).map(level => [level, byId(refugee[level])])
  ), () => community.value === 'RC', notify, true);

  const upazila = byId(host.upazila);
  const hostMenu = node('div', '', 'camp-picker');
  const hostSelect = node('select');
  hostSelect.setAttribute('aria-label', 'Upazila options');
  hostSelect.add(new Option('Select upazila', ''));
  const options = ['Ukhiya','Teknaf','Other'].map(value => ({label:value,value}));
  optionList(hostSelect, options, false);
  const otherHint = node('small', 'Format: enter the official upazila name, for example Ukhiya.', 'option-search-status');
  hostMenu.append(searchOptions({id:'host-upazila',label:'upazila',options:'upazila'}, hostSelect, options, value => {
    hostSelect.value = value;
    hostSelect.dispatchEvent(new Event('change'));
  }), hostSelect, otherHint);
  hostMenu.querySelector('input').placeholder = 'Search upazila';
  upazila.before(hostMenu);
  const syncHost = mountHostLocationPicker(Object.fromEntries(Object.entries(host).map(([key,id]) => [key, byId(id)])),
    () => community.value === 'HC', notify, true);
  let otherUpazila = false;
  let currentCommunity;

  hostSelect.addEventListener('change', () => {
    otherUpazila = hostSelect.value === 'Other';
    upazila.value = otherUpazila ? '' : hostSelect.value;
    notify(upazila);
    if (otherUpazila) upazila.focus();
  });

  community.addEventListener('input', () => {
    if (currentCommunity === community.value) return;
    for (const control of addressControls) control.value = '';
    if (location.address) byId(location.address).value = '';
    otherUpazila = false;
  });

  return () => {
    if (!community.value) {
      const legacy = byId(refugee.camp).value;
      if (campLocations.some(([name]) => campKey(name) === campKey(legacy))) community.value = 'RC';
      else if (['ukhiya','ukhia','teknaf'].includes(campKey(upazila.value))) community.value = 'HC';
    }
    const mode = community.value;
    const legacyCamp = byId(refugee.camp).value;
    if (mode === 'HC' && !upazila.value && ['ukhia','ukhiya','teknaf'].includes(campKey(legacyCamp))) {
      upazila.value = legacyCamp;
    }
    if (mode === 'RC' && location.legacySubBlock && !byId(refugee.subblock).value) {
      byId(refugee.subblock).value = byId(location.legacySubBlock).value;
    }
    if (currentCommunity !== mode) {
      currentCommunity = mode;
      const mapping = mode === 'RC' ? refugee : mode === 'HC' ? host : null;
      const labels = mode === 'RC' ? rcLabels : hcLabels;
      const ordered = mapping ? Object.values(mapping) : addressIds.filter(id => Boolean(byId(id).value));
      const active = new Set(ordered);
      heading.textContent = mode === 'RC' ? 'Refugee camp location' : mode === 'HC' ? 'Host community location' : 'Previous location';
      group.hidden = !ordered.length;
      const fieldLabels = Object.fromEntries(Object.entries(mapping || {}).map(([key,id]) => [id, labels[key]]));
      for (const id of addressIds) {
        byId(id).disabled = !active.has(id);
        byId(id).hidden = false;
        wrappers[id].hidden = !active.has(id);
        wrappers[id].querySelector('label').lastChild.textContent = fieldLabels[id] ? ' ' + fieldLabels[id] : originalLabels[id];
      }
      grid.append(...ordered.map(id => wrappers[id]));
      inactive.append(...addressIds.filter(id => !active.has(id)).map(id => wrappers[id]));
    } else if (!mode) {
      const previous = addressIds.filter(id => Boolean(byId(id).value));
      group.hidden = !previous.length;
      for (const id of previous) { byId(id).disabled = false; wrappers[id].hidden = false; }
      if (previous.some(id => wrappers[id].parentElement !== grid)) grid.append(...previous.map(id => wrappers[id]));
    }
    if (location.address) {
      const address = byId(location.address);
      address.closest('.field').hidden = !address.value;
      if (address.value) address.closest('.field').querySelector('label').lastChild.textContent = ' Previous address';
    }
    syncCamp();
    syncHost();
    const isHost = mode === 'HC';
    hostMenu.hidden = !isHost;
    hostSelect.disabled = !isHost;
    const key = campKey(upazila.value);
    const known = key === 'ukhia' || key === 'ukhiya' ? 'Ukhiya' : key === 'teknaf' ? 'Teknaf' : '';
    hostSelect.value = otherUpazila || (upazila.value && !known) ? 'Other' : known;
    const manual = isHost && hostSelect.value === 'Other';
    otherHint.hidden = !manual;
    if (isHost) upazila.hidden = !manual;
  };
}

function readForm() {
  const data = Object.fromEntries(new FormData(form));
  // Old servers must never receive a WHO result without the supporting new fields.
  if(!cvdChartReady&&!data.cvdMethod)for(const field of fieldsFor(active))if(field.cvdExtension)delete data[field.id];
  delete data.c1;
  delete data.reportingMonth; // Always derived from date of service.
  const whz = byId('childWhz');
  if (whz && clinicalEntryReady && !activeEdit) data.measurementPosition = byId('child-whz-measurement').value;
  if (whz?.dataset.whzAuto === 'true') data.childWhz = whz.value;
  for (const field of fieldsFor(active)) if (field.fixed) delete data[field.id];
  if (dobMode === 'age') delete data.dob;
  return { ...data, dobMode };
}

function displayErrors(errors, all) {
  for (const field of fieldsFor(active)) {
    const error = all || touched.has(field.id) ? errors[field.id] : '';
    byId('error-' + field.id).textContent = error || '';
    const control = byId(field.id);
    control.setAttribute('aria-invalid', Boolean(error));
    control.updateMedicationPicker?.(error);
  }
}

function updateChildWhz(result, data) {
  const control = byId('childWhz');
  if (!control) return false;
  const measurement = byId('child-whz-measurement');
  const scoreOutput = byId('child-whz-score');
  const note = byId('child-whz-note');
  const { values, errors } = result;
  const canEdit = !activeEdit || activeEdit.direct || activeEdit.approvedFields.includes('childWhz');
  let score = null;
  let message = 'Enter age, sex, weight and length or height, then select measurement position and oedema status.';
  if (!canEdit) {
    message = 'WHZ status is locked for this edit.';
  } else if (['+', '++', '+++'].includes(values.oedema)) {
    message = 'Automatic WHZ is unavailable when oedema is recorded.';
  } else if (measurement.value && values.oedema === 'No' &&
      !['c4', 'c5', 'c2', 'dob', 'childWeight', 'childHeight'].some(id => errors[id])) {
    const age = Number(String(values.c4 || '').split(' ')[0] || NaN);
    score = childWhz(values.childWeight, values.childHeight, values.c5, age, measurement.value);
    message = score === null ? 'Check that age, sex and measurements are within the WHO reference range.' :
      Math.abs(score) > 5 ? 'WHO plausibility flag. Check the measurements before selecting a status.' :
      score > 3 ? 'Obesity range. The register records this under Overweight.' : 'Status selected from the WHO Z-score.';
  }
  const auto = score !== null && Math.abs(score) <= 5;
  if (auto) control.value = childWhzStatus(score);
  else if (control.dataset.whzAuto === 'true') control.value = '';
  control.dataset.whzAuto = String(auto);
  control.disabled = auto;
  scoreOutput.value = score === null ? '—' : 'Z ' + score.toFixed(2);
  if (note.textContent !== message) note.textContent = message;
  if (data.childWhz === control.value) return false;
  data.childWhz = control.value;
  return true;
}

function refresh(all = false) {
  syncClinicalCamp();
  syncClinicalIdentity();
  const cvdMethod=byId('cvdMethod'), cvdMode=cvdMethod?.value||'', cvdAuto=whoRiskMode(cvdMode);
  if(cvdMethod){
    const choice=byId('cvdChoice');
    if(choice&&cvdAuto)choice.value=cvdMode.endsWith(' non-lab')||cvdMode.endsWith(' both')?'Yes':'Not Applicable';
    if(choice&&cvdMode==='Not assessed')choice.value='Not Applicable';
    if(choice)choice.disabled=cvdAuto||cvdMode==='Not assessed';
    for(const field of fieldsFor(active).filter(f=>f.cvdExtension&&f.id!=='cvdMethod')){
      const control=byId(field.id);
      const applicable=cvdAuto&&(!['cvdDiabetes','cvdCholesterol'].includes(field.id)||!cvdMode.endsWith(' non-lab'))&&(!['cvdWeightKg','cvdHeightCm'].includes(field.id)||!cvdMode.endsWith(' lab'));
      control.closest('.field').hidden=!applicable;control.disabled=!applicable;
    }
  }
  const today = dhakaDateFormatter.format(new Date());
  for (const field of fieldsFor(active)) {
    if (!field.when) continue;
    const control = byId(field.id);
    control.disabled = byId(field.when).value !== conditionalValue(field);
    control.closest('.field').hidden = control.disabled;
  }
  if (['OPD', 'NCD'].includes(active.tab)) {
    const disability = byId('c14');
    disability.disabled = byId('c13').value !== 'Yes';
    disability.closest('.field').hidden = disability.disabled;
  }
  const gestation=byId('pregnancyWeeks'), edd=byId('expectedDelivery');
  if(gestation?.dataset.eddAuto==='true'&&!edd?.value)gestation.value='';
  if(active.srh){
    const birth=byId('srhBirthOutcome')?.value,method=byId('srhDateMethod')?.value;
    const weeks=byId('srhGestationWeeks');
    if(weeks?.dataset.srhAuto==='true'&&!['Recorded LMP','Recorded clinical EDD'].includes(method))weeks.value='';
    for(const field of fieldsFor(active)){
      if(!/^srhBaby2/.test(field.id)&&field.id!=='srhGestationWeeks')continue;
      const control=byId(field.id);if(!control)continue;
      const visible=srhActiveField(active,field,{srhBirthOutcome:birth,srhDateMethod:method})&&(!field.when||byId(field.when).value===conditionalValue(field));
      control.disabled=!visible;control.closest('.field').hidden=!visible;
    }
  }
  const dateOfService=byId(active.serviceDateField)?.value;
  if(active.department==='epi'){const d=byId('epiRegistrationDate');if(d)d.max=validDate(dateOfService)&&dateOfService<=today?dateOfService:today;}
  if(active.srh){
    for(const id of ['srhLmp','srhDeliveryDate','srhGIncidentDate']){
      const field=byId(id);if(field)field.max=validDate(dateOfService)&&dateOfService<=today?dateOfService:today;
    }
    for(const id of ['srhFollowupDate','srhFollowupPlan','srhNextDate','srhExitDate']){
      const field=byId(id);if(field)field.min=validDate(dateOfService)?dateOfService:'';
    }
    const end=byId('srhOtEndDate'),start=byId('srhOtStartDate')?.value;if(end)end.min=validDate(start)?start:'';
  }
  for(const id of ['ipdExitDate','ipdObservationOutDate']){
    const field=byId(id);if(field)field.min=validDate(dateOfService)?dateOfService:'';
  }
  const data = readForm();
  const evaluate = () => {
    if (activeEdit) return checkRecord(active,data,today);
    const checked = entryCheck(active,data,today,false);
    if (!clinicalEntryReady && checked.visit.kind==='follow' && !checked.values.patientId) {
      checked.errors.patientId='Link the earlier visit using Patient Lookup.';
    }
    return checked;
  };
  let result = evaluate();
  const sexField = fieldsFor(active).find(field => field.options === 'sex');
  const sex = byId(sexField.id);
  const ageValue = result.errors[active.ageField] || result.errors.dob
    ? '' : String(result.values[active.ageField] || '').split(' ')[0];
  const options = sexOptions(ageValue, data[active.ageField + 'unit']);
  if (sex.tagName === 'SELECT') {
    const available = Array.from(sex.options).slice(1).map(option => option.value).join();
    if (available !== options.map(option => option.value).join()) {
      const selected = sex.value;
      sex.replaceChildren();
      optionList(sex, options);
      if (options.some(option => option.value === selected)) sex.value = selected;
      else if (selected) {
        data[sexField.id] = '';
        result = evaluate();
        touched.add(sexField.id);
      }
    }
    sex.disabled = !options.length;
  }
  if (updateChildWhz(result, data)) result = evaluate();
  if(cvdMethod){
    const risk=whoRiskAssessment(active,result.values,result.errors);
    for(const f of fieldsFor(active).filter(f=>f.cvdOutput)){
      const control=byId(f.id);
      if(cvdAuto||cvdMode==='Not assessed')control.value=result.values[f.id]??'';
      else if(control.dataset.cvdAuto==='true')control.value='';
      control.readOnly=cvdMode!=='Recorded clinical assessment';
      control.dataset.cvdAuto=String(cvdAuto);
    }
    const scoreText=risk&&!Object.keys(risk.issues).length?Object.entries(risk.scores).map(([id,score])=>(id==='c27'||risk.lab&&!risk.nonlab?'Lab':'Non-lab')+': '+score+'%').join(' · '):'';
    byId('cvd-chart-note').textContent=!cvdChartReady?'The updated Apps Script must be deployed before submitting WHO chart inputs.':risk?(scoreText?'WHO South Asia 2019 estimated 10-year risk: '+scoreText+(risk.nonlab&&risk.bmi?' · BMI '+risk.bmi.toFixed(1):''):Object.values(risk.issues).join(' ')):'Select WHO chart for automatic calculation or record an existing clinician assessment.';
  }

  if (gestation && edd) {
    const date=data[active.serviceDateField], validService=validDate(date)&&!result.errors[active.serviceDateField];
    const timing=pregnancyTiming(date,edd.value,gestation.value);
    const canEdit=!activeEdit||activeEdit.direct||activeEdit.approvedFields.includes('pregnancyWeeks');
    const auto=Boolean(validService&&edd.value&&timing&&!timing.invalid&&!result.errors.expectedDelivery);
    if(canEdit){
      if(auto)gestation.value=result.values.pregnancyWeeks;
      else if(gestation.dataset.eddAuto==='true')gestation.value='';
      gestation.readOnly=auto;gestation.dataset.eddAuto=String(auto);
    }
    byId('pregnancy-timing-note').textContent=!validService?'Enter date of service to calculate gestation.':auto?
      'Gestational age from recorded EDD: '+timing.weeks+' weeks '+timing.days+' days.':
      timing?.invalid?'Verify the recorded due date and service date.':
      !edd.value&&timing?'Approximate EDD range from completed weeks: '+timing.earliest+' to '+timing.latest+'. Enter the clinically recorded EDD if available.':
      'Enter the clinically recorded EDD. Completed weeks alone can only estimate a due-date range.';
  }
  if(byId('reportingMonth'))byId('reportingMonth').value=result.values.reportingMonth??'';
  const srhWeeks=byId('srhGestationWeeks');
  if(srhWeeks){const auto=['Recorded LMP','Recorded clinical EDD'].includes(byId('srhDateMethod')?.value);
    if(auto)srhWeeks.value=result.errors.srhDateMethod?'':result.values.srhGestationWeeks??'';
    srhWeeks.readOnly=auto;srhWeeks.dataset.srhAuto=String(auto);
  }

  for (const field of fieldsFor(active).filter(field => field.calculation)) {
    const control = byId(field.id);
    control.value = field.id==='labMonthlySerial'&&activeEdit?activeEdit.values?.labMonthlySerial??'':result.values[field.id] ?? '';
    if (field.calculation === 'ageInMonthsAndDays') {
      const serviceDate = data[active.serviceDateField];
      control.placeholder = !validDate(serviceDate) || result.errors[active.serviceDateField] ?
        'Enter a valid date of service' :
        result.errors.dob ? 'Check the date of birth' :
        'Enter the actual date of birth to calculate exact age';
    }
  }
  if (activeEdit && !activeEdit.direct) {
    const approved = new Set(activeEdit.approvedFields);
    for (const field of Object.keys(result.errors)) {
      if (!approved.has(field)) delete result.errors[field];
    }
  }
  if (activeEdit?.direct && !activeEdit.values.patientId) delete result.errors.patientId;
  const required=fieldsFor(active).filter(field=>{
    const control=byId(field.id);
    return (field.required||(field.when&&!field.whenValue))&&control&&!control.disabled&&!control.closest('.field').hidden&&
      (!activeEdit||activeEdit.direct||activeEdit.approvedFields.includes(field.id));
  });
  const completed=required.filter(field=>result.values[field.id]!==''&&result.values[field.id]!=null&&!result.errors[field.id]).length;
  const count = Object.keys(result.errors).length;
  byId('progress').textContent = completed + ' of ' + required.length + ' required fields complete';
  byId('quality-status').textContent = count ? count + ' field' + (count === 1 ? ' needs' : 's need') + ' attention.' : 'Required checks passed.';
  byId('warnings').replaceChildren(...result.warnings.map(warning => node('li', warning)));
  const age = byId(active.ageField);
  age.readOnly = dobMode === 'reported';
  if (age.readOnly) age.value = String(result.values[active.ageField] ?? '').split(' ')[0];
  if (byId('dob')&&dobMode === 'age') byId('dob').value = result.values.dob || '';
  if(byId('dob-hint'))byId('dob-hint').textContent = result.values.dobSource === 'Estimated from age' ?
    'Estimated from entered age. Replace it with the actual date if known.' : '';
  if (active.tab === 'NCD') byId('c45').value = result.values.c45 ?? '';
  displayErrors(result.errors, all);
  return result;
}

form.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.defaultPrevented || event.isComposing ||
      event.altKey || event.ctrlKey || event.metaKey) return;

  const field = event.target;
  if (!field.matches('input, select, textarea')) return;
  if (event.shiftKey && field.matches('textarea')) return;
  event.preventDefault();
  if (event.shiftKey || event.repeat) return;

  const fields = Array.from(form.querySelectorAll('input, select, textarea'))
    .filter(control => !control.matches(':disabled, [readonly], [type="hidden"]') && control.getClientRects().length);
  const index = fields.indexOf(field);
  if (index >= 0) (fields[index + 1] ?? byId(activeEdit ? 'save' : 'save-next')).focus();
});

form.addEventListener('input', event => {
  if (saving || submitted || restoringDraft) return;
  const name = event.target.name;
  if (!name) return;
  if (name === 'dob') dobMode = event.target.value ? 'reported' : 'age';
  touched.add(name.replace(/unit$/, ''));
  byId('save-status').textContent = backendVersion < 3 ? 'Draft entry is available. The updated server is required to submit.' : '';
  refresh();
  persistDraft(readForm());
});

byId('clear').addEventListener('click', async () => {
  if (saving || restoringDraft || !operator || !active) return;
  if (activeEdit) {
    const location = draftLocation();
    if (!submitted && !window.confirm('Discard changes and close this edit?')) return;
    await removeDraft(location);
    if (operator) {
      active = null;
      activeEdit = null;
      goToRegisters();
    }
    return;
  }
  if (!submitted && Object.entries(readForm()).some(([name, value]) => name !== 'dobMode' && !name.endsWith('unit') && value) &&
      !window.confirm('Clear the current form and its saved draft?')) return;
  const register = active;
  const session = operator;
  await removeDraft(draftLocation());
  if (session === operator && register === active) renderRegister(register, false);
});

function clearClinicalSaveFeedback() {
  for (const id of ['next-receipt','save-error-banner']) {
    byId(id).hidden=true;
    byId(id).replaceChildren();
  }
}

function showClinicalSaveError(message, uncertain=false, nextMessage='Correct the issue and try again. Your form has not been cleared.') {
  clearClinicalSaveFeedback();
  const banner=byId('save-error-banner');
  banner.dataset.uncertain=String(uncertain);
  const heading=uncertain?'⚠ Save not confirmed':'✕ Record not saved';
  banner.hidden=false;
  banner.replaceChildren(
    node('strong',heading,'save-error-heading'),
    node('span',message,'save-error-detail'),
    node('span',nextMessage,'save-error-next')
  );
  banner.scrollIntoView({block:'nearest'});
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (saving || submitted || restoringDraft || backendVersion < 3 || !byId('bulk-panel').hidden) return;
  if(!cvdChartReady&&byId('cvdMethod')?.value){showClinicalSaveError('Deploy the updated Apps Script before submitting WHO chart inputs.');return;}
  const result = refresh(true);
  const firstError = Object.keys(result.errors)[0];
  if (firstError) {
    showClinicalSaveError('Please correct the highlighted required or invalid fields before submitting.');
    (byId(firstError + '-choices') ?? byId(firstError))?.focus({preventScroll:true});
    return;
  }
  if (!operator?.permissions[active.tab]?.write) {
    showClinicalSaveError('You do not have permission to save to this register.',false,'Contact your administrator. Your form has not been cleared.');
    return;
  }
  const session = operator;
  const data = readForm();
  // All new entries now use the single Save & Next flow, including keyboard submit.
  const next = !activeEdit;
  if (!activeEdit && result.warnings.length && !confirm(result.warnings.join('\n')+'\nHave you checked these values against the original record?')) return;
  const location = draftLocation();
  // Never show the previous patient's confirmation while another save is pending.
  clearClinicalSaveFeedback();
  persistDraft(data);
  saving = true;
  form.querySelectorAll('fieldset, button').forEach(control => control.disabled = true);
  byId('save-status').textContent = 'Saving…';
  const complete = () => {
    saving = false;
    form.querySelectorAll('fieldset, button').forEach(control => control.disabled = false);
    byId('save').disabled = !activeEdit || backendVersion < 3;
    byId('save-next').disabled = Boolean(activeEdit) || backendVersion < 3;
  };
  const editing = activeEdit;
  const scope = new Set(editing?.approvedFields || []);
  if (scope.has(active.ageField)) scope.add(active.ageField + 'unit');
  if (scope.has('dob')) {
    scope.add('dobMode');
    if (!Object.hasOwn(data, 'dob')) data.dob = '';
  }
  const patch = editing && !editing.direct ? Object.fromEntries(Object.entries(data).filter(([key]) => scope.has(key))) : data;
  let start=performance.now();
  const send = (distinct=false) => {
    start=performance.now();
    return callBackend('saveRecord',session.token,active.tab,data,requestId,{confirm:!!result.warnings.length,distinct});
  };
  const save = editing ? callRegisterBackend(active.tab, 'saveApprovedEdit', session, editing.id, patch, editing.revision ?? '') :
    !clinicalEntryReady ? callRegisterBackend(active.tab, 'saveRecord', session, active.tab, data, requestId) :
      send().then(response=>{
        if (session===operator && response.state==='duplicate' &&
            confirm('Possible duplicate for this patient and date. Confirm that this is a separate visit?')) return send(true);
        return response;
      });
  save.then(async response => {
    if (operator !== session) return;
    complete();
    if (response.errors) {
      displayErrors(response.errors, true);
      const message=[...Object.values(response.errors),...(response.warnings || [])].join(' ') || 'The server rejected this entry.';
      byId('save-status').textContent = message;
      showClinicalSaveError(message);
      byId(Object.keys(response.errors)[0])?.focus({preventScroll:true});
      return;
    }
    if (response.error) {
      byId('save-status').textContent = response.error;
      showClinicalSaveError(response.error);
      return;
    }
    if (response.ok !== true || (!editing && !response.patientId) || !response.serial) throw new Error('Unconfirmed submission.');
    submitted = true;
    if (!editing) recordSaveTime(performance.now()-start);
    removeDraft(location);
    byId('c1').value = response.serial;
    byId('patientId').value = response.patientId;
    form.querySelectorAll('fieldset').forEach(fieldset => fieldset.disabled = true);
    byId('save-next').disabled = byId('save').disabled = true;
    lastSubmission = { tab: active.tab, receipt: response.id };
    if (next) {
      const elapsed=((performance.now()-start)/1000).toFixed(1);
      const register=active;
      await renderRegister(register,false);
      if (operator!==session || register!==active) return;
      // Only carry shift-level details. Never copy a patient's address, ID, or clinical answers.
      for (const f of fieldsFor(register)) {
        if ((f.options==='registrar' || f.label==='Clinical site') && !f.fixed && data[f.id]) byId(f.id).value=data[f.id];
      }
      refresh();
      const receipt=byId('next-receipt');
      receipt.hidden=false;
      receipt.replaceChildren(
        node('strong','✓ Record saved successfully','saved-heading'),
        node('span','Previous patient record confirmed by the server. You can enter the next patient.','saved-next-note'),
        node('span','Patient ID: '+response.patientId+' · Serial: '+response.serial+(response.monthlySerial?' · Monthly serial: '+response.monthlySerial:'')+' · Saved in '+elapsed+' s','saved-detail'),
        node('span','Receipt ID: '+response.id,'saved-detail')
      );
      byId(register.serviceDateField)?.focus({preventScroll:true});
      receipt.scrollIntoView({block:'nearest'});
      return;
    }
    byId('save-status').textContent = 'Changes saved.';
    byId('clear').textContent = 'Close edit';
    byId('submission-title').textContent = 'Changes saved';
    byId('submission-next').textContent = 'Close the edit to return to the registers.';
    byId('submission-id').textContent = response.patientId || 'Unassigned';
    byId('submission-serial').textContent = response.serial;
    byId('submission-receipt').textContent = response.id;
    byId('submission-dialog').showModal();
  }).catch(error => {
    if (operator !== session) return;
    complete();
    if (!handleExpired(error)) {
      byId('save-status').textContent = error.message+' Saving could not be confirmed. Retry with this form to keep the same receipt.';
      showClinicalSaveError('The server did not confirm this save.',true,'Do not create a new entry or clear the form. Retry this same form to check the receipt and avoid a duplicate.');
    }
  });
});

function openLanding(event) {
  event?.preventDefault();
  show('landing');
}

let beforeGuide = 'landing';
function openGuide(event) {
  event.preventDefault();
  if (saving || operator?.role === 'hr') return;
  beforeGuide = currentSection;
  show('guide');
}

byId('home').addEventListener('click', openLanding);
function goToRegisters(event) {
  openLanding(event);
  byId('registers').scrollIntoView();
}
byId('register-link').addEventListener('click', goToRegisters);
byId('guide-link').addEventListener('click', openGuide);
function backToPrevious(fallback) {
  if (saving) return;
  if (operator && history.state?.dataverse?.position > 0) history.back();
  else fallback();
}
byId('guide-back').addEventListener('click', () => backToPrevious(() => show(beforeGuide)));
byId('back').addEventListener('click', () => backToPrevious(goToRegisters));

function handleExpired(error) {
  if (!String(error?.message).includes('Sign in again.')) return false;
  endSession('Your session ended. Sign in again.');
  return true;
}

const trainingDialog = byId('training-dialog');
let trainingFrame = byId('training-frame');
const trainingLink = byId('training-database-link');
const trainingOrigin = new URL(trainingLink.href).origin;

let trainingActions = [];

const trainingScreens = ['home', 'dashboard', 'invitations', 'setup'];

function sendTrainingNavigation() {
  const entry = history.state?.dataverse;
  if (!trainingDialog.open || entry?.page !== 'training') return;
  if (entry.tab !== 'dashboard') delete trainingDialog.dataset.dashboardToolbar;
  trainingFrame.contentWindow.postMessage({
    channel: 'phd-training-navigation',
    screen: entry.tab || 'home',
    compactToolbar: true,
    canBack: entry.position > 0,
    canForward: entry.position < furthestPage
  }, trainingOrigin);
}

function staffToolAvailable(session, tool) {
  if (Array.isArray(session?.tools)) return session.tools.includes(tool);
  return Boolean(session && (session.canManageRecords || tool==='staff' ||
    (session.role==='hr' && ['staffEdit','forms'].includes(tool))));
}

function canOpenStaffWorkspace(formCreator) {
  return staffToolAvailable(operator, formCreator?'forms':'training');
}

function openTrainingWorkspace(formCreator) {
  if (!canOpenStaffWorkspace(formCreator)) return;
  const url = formCreator
    ? new URL('https://tech4phd.github.io/dataverse/forms/?workspace=admin')
    : new URL(trainingLink.href);
  if (!formCreator) {
    url.searchParams.set('gateway', '1');
    url.searchParams.set('navigation', '2');
    url.searchParams.set('toolbar', '1');
  }
  if (formCreator && !operator.canManageRecords) url.searchParams.set('legacyImport', '0');
  trainingActions = formCreator
    ? ['listCustomForms', 'publishCustomForm', 'renewCustomForm', 'getCustomFormEditor', 'updateCustomForm', 'customFormDashboard', 'importCustomForms']
    : ['workspace', 'createInvitation', 'createTraining', 'review'];
  if (formCreator && !operator.canManageRecords) trainingActions = trainingActions.filter(action => action !== 'importCustomForms');
  delete trainingDialog.dataset.dashboardToolbar;
  const title = formCreator ? 'Form Creator' : 'PHD Training Database';
  byId('training-dialog-title').textContent = title;
  trainingFrame.title = title;
  rememberPage(formCreator?'forms':'training',formCreator?undefined:'home',(currentNavigation()?.position??0)+1);
  if (trainingFrame.getAttribute('src') !== url.href) {
    const nextFrame = trainingFrame.cloneNode(false);
    nextFrame.src = url.href;
    trainingFrame.replaceWith(nextFrame);
    trainingFrame = nextFrame;
  }
  if (!trainingDialog.open) trainingDialog.showModal();
  syncBackground();sendTrainingNavigation();
}

trainingLink.addEventListener('click', event => {
  if (!canOpenStaffWorkspace(false)) return;
  event.preventDefault();
  openTrainingWorkspace(false);
});
byId('open-form-creator').addEventListener('click', () => openTrainingWorkspace(true));

trainingDialog.addEventListener('close', () => {
  syncBackground();
  if(toolCloseSuppressed){toolCloseSuppressed--;return;}
  if (!operator || trainingDialog.open) return;
  const entry = history.state?.dataverse;
  if (entry?.page === 'training' || entry?.page === 'forms') {
    if (entry.position > 0) history.go((entry.start ?? entry.position) - entry.position - 1);
    else goToRegisters();
  }
});

async function restorePage(entry) {
  const revision=++historyReplayVersion,session=operator;
  const run=async()=>{
    if(!session||session!==operator||revision!==historyReplayVersion)return;
    applyingHistory=true;
    try{
      while((saving||restoringDraft)&&session===operator&&revision===historyReplayVersion)await new Promise(resolve=>setTimeout(resolve,40));
      if(session!==operator||revision!==historyReplayVersion)return;
      if(!entry||entry.sessionId!==navigationSessionId){
        entry={page:'landing',position:0,sessionId:navigationSessionId};
        history.replaceState({...history.state,dataverse:entry},'');
      }
      if(entry.page==='training'||entry.page==='forms'){
        if(!canOpenStaffWorkspace(entry.page==='forms')){goToRegisters();return;}
        openTrainingWorkspace(entry.page==='forms');return;
      }
      if(trainingDialog.open){toolCloseSuppressed++;trainingDialog.close();}
      if(entry.page==='workspace'){
        const register=registers.get(entry.tab),permission=operator.permissions[entry.tab];
        if(!register||!permission||(!permission.write&&permission.read==='none')){goToRegisters();return;}
        if(!centralClinical&&iycfTabs.has(register.tab))await getIycfSession(operator);
        if(session!==operator||revision!==historyReplayVersion)return;
        if(active!==register||activeEdit)await renderRegister(register);
        else show('workspace');
      }else if(entry.page==='guide'&&operator.role!=='hr')show('guide');
      else{show('landing');restoreLandingSnapshot(entry.landingView);}
    }catch(error){if(session===operator&&revision===historyReplayVersion&&!handleExpired(error))goToRegisters();}
    finally{applyingHistory=false;updateNavigation();}
  };
  historyReplay=historyReplay.catch(()=>{}).then(run);
  return historyReplay;
}

window.addEventListener('popstate', event => {
  if (!operator) return;
  for (const id of ['record-dialog', 'submission-dialog', 'emergency-guide', 'edits-dialog', 'account-creator', 'account-dashboard', 'live-audit-dialog', 'role-creator', 'my-profile', 'sheet-connector']) byId(id).close();
  restorePage(event.state?.dataverse);
});
window.addEventListener('message', async event => {
  const request = event.data;
  const forms = history.state?.dataverse?.page === 'forms';
  if (event.origin !== trainingOrigin || event.source !== trainingFrame.contentWindow || !trainingDialog.open ||
      !canOpenStaffWorkspace(forms)) return;
  if (request?.channel === 'phd-training-navigation') {
    const entry = history.state?.dataverse;
    if (entry?.page !== 'training') return;
    if (entry.tab === 'dashboard' && request.close === true) {
      trainingDialog.close();
      return;
    }
    if (entry.tab === 'dashboard' && request.toolbarReady === true) {
      trainingDialog.dataset.dashboardToolbar = 'ready';
      return;
    }
    if (trainingScreens.includes(request.screen)) rememberPage('training', request.screen, entry.start);
    else if (request.direction === -1 && entry.position > 0) history.back();
    else if (request.direction === 1 && entry.position < furthestPage) history.forward();
    sendTrainingNavigation();
    return;
  }
  const channel = forms ? 'phd-forms' : 'phd-training';
  if (request?.channel !== channel+'-request' || typeof request.id !== 'string' ||
      !trainingActions.includes(request.action) || !Array.isArray(request.args)) return;
  const session = operator;
  let result;
  try {
    const data = await callBackend(forms?'formsAdmin':'trainingGateway',session.token,request.action,request.args);
    result = forms ? {ok:true,data} : data;
  } catch (error) {
    if (session === operator && handleExpired(error)) return;
    result = {ok:false,retryable:!forms||error.message==='Dataverse is unavailable.'||error.name==='TimeoutError',
      error:forms?error.message:'Dataverse could not confirm the workspace response. Try again.'};
  }
  if (session === operator && trainingDialog.open && event.source === trainingFrame.contentWindow) {
    event.source.postMessage({ channel: channel+'-response', id: request.id, result }, trainingOrigin);
  }
});

function endSession(message) {
  if(typeof cancelAdminVerification==='function')cancelAdminVerification();
  const token = operator?.token;
  const iycfToken = iycfSession?.token;
  operator = null;
  try {
    sessionStorage.removeItem(staffSessionKey);
    sessionStorage.removeItem(navigationKey);
    sessionStorage.removeItem(navigationSessionKey);
    sessionStorage.removeItem(draftUnlockSessionKey);
    sessionStorage.removeItem('phd.dataverse.staff-navigation');
    sessionStorage.removeItem(photoSessionKey);
    sessionStorage.removeItem('phd.photo-active-session');
  } catch {}
  history.replaceState(null, '');
  navigationSessionId=undefined;historyReplayVersion++;
  furthestPage = 0;
  updateNavigation();
  iycfSession = null;
  pendingIycfSession = null;
  if (iycfToken) callDeployment(iycfUrl, 'logout', iycfToken).catch(() => {});
  draftKey = null;draftKeyRestore=null;
  active = null;
  activeEdit = null;
  lastSubmission = null;
  clearBatchView();
  clearClinicalQuality();
  saveSamples.length=0;
  lastBatchTiming='';
  byId('entry-timing-summary').textContent='';
  byId('entry-timing').hidden=true;
  clearClinicalSaveFeedback();
  byId('edits-dialog').close();
  byId('edit-requests-list').replaceChildren();
  byId('edit-request-form').reset();
  byId('patient-lookup-form').reset();
  byId('lookup-results').replaceChildren();
  byId('lookup-status').textContent = '';
  byId('register-collection').open = false;
  byId('review-edits').hidden = true;
  byId('photo-admin').hidden = true;
  trainingDialog.close();
  const blankFrame = trainingFrame.cloneNode(false);
  blankFrame.removeAttribute('src');
  trainingFrame.replaceWith(blankFrame);
  trainingFrame = blankFrame;
  trainingActions = [];
  byId('open-sheet-connector').hidden = true;
  byId('open-account-creator').hidden = true;
  byId('open-account-dashboard').hidden = true;
  byId('account-dashboard').close();
  byId('open-live-audit').hidden=true;
  byId('live-audit-dialog').close();
  byId('account-creator').close();
  byId('role-creator').close();
  byId('open-role-creator').hidden=true;
  clearMyProfile();
  byId('sheet-connector').close();
  byId('staff-tree').hidden = true;
  byId('staff-database').hidden = true;
  byId('register-collection').hidden = false;
  byId('guide-link').hidden = false;
  byId('staff-enrol-link').hidden = true;
  trainingLink.hidden = true;
  byId('form-creator-launcher').hidden = true;
  byId('staff-database').open = false;
  byId('photo-admin-status').hidden = true;
  saving = false;
  clearTimeout(expiresTimer);
  byId('record-dialog').close();
  byId('submission-dialog').close();
  for (const id of ['submission-id', 'submission-serial', 'submission-receipt']) byId(id).textContent = '';
  byId('form-fields').replaceChildren();
  byId('records-list').replaceChildren();
  byId('cards').replaceChildren();
  byId('registers').hidden = true;
  byId('register-link').hidden = true;
  byId('logout').hidden = true;
  byId('login-form').hidden = false;
  byId('login-status').textContent = message;
  show('landing');
  byId('user-id').focus();
  if (token) callBackend('logout', token).catch(() => {});
}

byId('logout').addEventListener('click', () => endSession('You are signed out.'));
if (signInReady) {
  // The embedded Apps Script UI must discover the same cutover flag as Pages.
  signInReady = false;
  callBackend('clinicalRoutingStatus').then(status => {
    centralClinical = status?.centralClinical === true;
    signInReady = true;
    if(!restoreStaffSession())byId('login-form').hidden=false;
    startBackgroundWhenIdle();
  }).catch(() => {
    byId('login-status').textContent = 'Clinical sign-in is unavailable. Reload to retry.';
  });
}
else {
  byId('login-status').textContent = byId('landing').hasAttribute('data-restoring')?'Restoring your workspace…':'Connecting to staff sign-in…';
  loadBackendUrl().then(() => {
    if (!backendUrl) throw new Error('Backend URL required.');
    return Promise.resolve(window.dataverseBootStatus).then(result=>{if(result?.url===backendUrl){if(result.error)throw Error(result.error);return result.data;}return callBackend('status');});
  }).then(status => {
    if (![2, 3].includes(status?.version)) throw new Error('Backend update required.');
    backendVersion = status.version;
    clinicalEntryReady = status.clinicalEntry === true;
    cvdChartReady = status.cvdChart2019 === true;
    centralClinical = status.centralClinical === true;
    campHierarchyReady = status.campHierarchy === true;
    separatedLocationsReady = status.separatedClinicalLocations === true;
    refugeeUpazilaReady = status.refugeeUpazila === true;
    communityIdentifiersReady = status.communityIdentifiers === true;
    holdingNumberReady = status.hostHoldingNumber === true;
    patientPrefixEnabled = status.patientPrefixSearch === true;
    patientWorkflowReady = status.patientWorkflow === true;
    adminWorkflowReady = status.adminWorkflow === true;
    scopedEditsReady = status.scopedRecordEdits === true;
    editHistoryReady = status.recordEditHistory === true;
    signInReady = true;
    if(!restoreStaffSession()){byId('landing').removeAttribute('data-restoring');byId('login-form').hidden=false;byId('login-status').textContent='';}
    startBackgroundWhenIdle();
  }).catch(() => {
    byId('login-status').textContent = backendUrl
      ? 'Clinical sign-in is unavailable. You can open the clinical staff portal.'
      : 'Clinical sign-in will open after the PHD administrator connects Apps Script.';
    byId('login-redirect').hidden = !backendUrl;
    if(!byId('landing').hasAttribute('data-restoring'))byId('login-form').hidden=false;
    startBackgroundWhenIdle();
  });
}
byId('login-redirect').addEventListener('click', () => window.location.assign(backendUrl));

function enterPhotoWorkspace(session, sessionExpires = Date.now() + 1800000) {
  if (!session?.token) throw new Error('Photo access was not confirmed.');
  sessionStorage.setItem(photoSessionKey, JSON.stringify({ session, expires: Date.now() + 60000, sessionExpires }));
  externalNavigation();
  window.location.assign(photoArchiveUrl);
}

byId('photo-admin').addEventListener('click', async () => {
  if (!staffToolAvailable(operator,'photo')) return;
  const active = operator, button = byId('photo-admin'), status = byId('photo-admin-status');
  status.hidden = false;
  status.textContent = 'Opening photo administration…';
  if (appsScriptFrame) {
    status.textContent = 'Open the Dataverse website to use photo administration.';
    const link = node('a', 'Open Dataverse');
    link.href = new URL('../', photoArchiveUrl).href;
    link.target = '_top';
    status.append(' ', link);
    return;
  }
  button.disabled = true;
  try {
    const ticket = await callBackend('photoAdminTicket', active.token);
    const photoSession = await callPhotoApi('exchangeAdminTicket', ticket);
    if (operator !== active) {
      await callPhotoApi('signOut', photoSession?.token).catch(() => {});
      return;
    }
    if (photoSession?.role !== 'admin') throw new Error('Photo admin access was not confirmed.');
    enterPhotoWorkspace(photoSession, Math.min(active.expires, Date.now() + 900000));
  } catch {
    if (operator === active) status.textContent = 'Photo administration is unavailable. Check the Photo Archive deployment and admin connection.';
  } finally {
    button.disabled = false;
  }
});

async function openPhotoWorkspace(userId, password) {
  byId('login').disabled = true;
  byId('login-status').textContent = 'Signing in…';
  try {
    const status = await callPhotoApi('status');
    if (status?.service !== 'phd-photo-archive' || status.version !== 1) throw new Error('Photo service update required.');
  } catch {
    // Existing deployments keep accepting the original form POST until updated.
    staffLoginForm.method = 'post';
    staffLoginForm.action = photoApiUrl;
    staffLoginForm.target = '_top';
    HTMLFormElement.prototype.submit.call(staffLoginForm);
    return;
  }
  byId('password').value = '';
  try {
    if (appsScriptFrame) {
      byId('login-status').textContent = 'Open the Dataverse website to sign in to Photo Archive.';
      const link = node('a', 'Open Dataverse');
      link.href = new URL('../', photoArchiveUrl).href;
      link.target = '_top';
      byId('login-status').append(' ', link);
      return;
    }
    const session = await callPhotoApi('signIn', userId, password);
    if (!session?.token) {
      byId('login-status').textContent = 'Sign-in failed. Check your User ID and password or try again later.';
      byId('password').focus();
      return;
    }
    enterPhotoWorkspace(session);
  } catch {
    byId('login-status').textContent = 'Photo sign-in is unavailable. Try again in a moment.';
    byId('password').focus();
  } finally {
    byId('login').disabled = false;
  }
}

function activateStaffSession(session) {
  operator = session;
  clearTimeout(expiresTimer);
  byId('landing').removeAttribute('data-restoring');
  expiresTimer = setTimeout(() => endSession('Your session ended. Sign in again.'), Math.max(0, session.expires - Date.now()));
  byId('login-form').hidden = true;
  byId('login-status').textContent = 'Signed in as ' + (session.loginId||session.userId) + ' · ' + session.role;
  byId('logout').hidden = false;
  byId('registers').hidden = false;
  byId('register-link').hidden = false;
  const hr = session.role === 'hr';
  const admin = adminWorkflowReady && session.canManageRecords === true;
  byId('photo-admin').hidden = !adminWorkflowReady || !staffToolAvailable(session,'photo');
  byId('staff-tree').hidden = !staffToolAvailable(session,'staff');
  byId('staff-database').hidden = byId('staff-tree').hidden;
  byId('staff-enrol-link').hidden = !staffToolAvailable(session,'staffEdit');
  trainingLink.hidden = !staffToolAvailable(session,'training');
  byId('form-creator-launcher').hidden = !canOpenStaffWorkspace(true);
  const custom=(session.managedRole || session.role.startsWith('custom-'));
  byId('register-collection').hidden = hr || (custom && !Object.values(session.permissions).some(rule=>rule.write||rule.read!=='none'));
  byId('guide-link').hidden = hr;
  byId('open-sheet-connector').hidden = session.canManageRecords !== true;
  byId('open-account-creator').hidden = session.canManageRecords !== true;
  byId('open-account-dashboard').hidden = session.canManageRecords !== true;
  byId('open-live-audit').hidden = session.canManageRecords !== true;
  byId('open-role-creator').hidden = session.canManageRecords !== true;
  loadMyProfile(session);
  byId('register-heading').textContent = hr ? 'HR workspace' : admin ? 'Administration' : 'Clinical registers';
  byId('register-description').textContent = hr ? 'Staff Database and Form Creator' : admin ? 'Enter, view, or edit records in these registers.' :
    'Select a register to open its form.';
  byId('review-edits').hidden = hr || !patientWorkflowReady || session.canReviewEdits !== true;
  byId('open-quality').hidden = hr || !Object.values(session.permissions).some(rule=>['own','all'].includes(rule.read));
  renderRegisterSections(session);
  updateNavigation();
}

function restoreStaffSession() {
  if(operator)return true;
  let session;
  try{
    session=JSON.parse(sessionStorage.getItem(staffSessionKey));
    furthestPage=Number(sessionStorage.getItem(navigationKey))||0;
    navigationSessionId=sessionStorage.getItem(navigationSessionKey);
  }catch{return false;}
  if(!session?.token||!session.permissions||!(session.expires>Date.now()))return false;
  let entry=history.state?.dataverse;
  if(!navigationSessionId){
    navigationSessionId=crypto.randomUUID();
    try{sessionStorage.setItem(navigationSessionKey,navigationSessionId);}catch{}
    if(entry&&!entry.sessionId)entry={...entry,sessionId:navigationSessionId};
  }
  if(!entry||entry.sessionId!==navigationSessionId)entry={page:'landing',position:0,sessionId:navigationSessionId};
  history.replaceState({...history.state,dataverse:entry},'');
  activateStaffSession(session);
  const pending=restoreSessionDraftKey(session).then(key=>{if(operator===session)draftKey=key;}).finally(()=>{if(draftKeyRestore===pending)draftKeyRestore=null;});
  draftKeyRestore=pending;
  restorePage(entry);
  return true;
}

const staffLoginForm = byId('login-form');
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  if (operator) {
    let cached;
    try{cached=JSON.parse(sessionStorage.getItem(staffSessionKey));}catch{}
    if(cached?.token!==operator.token){
      // Do not clear or revoke a newer session from an older cached document.
      byId('dataverse-shell')?.setAttribute('inert','');location.reload();return;
    }
    if(operator.expires<=Date.now())endSession('Your session ended. Sign in again.');
    else{updateNavigation();syncBackground();}
    return;
  }
  if (signInReady) restoreStaffSession();
  if (operator) return;
  byId('login').disabled = false;
  byId('password').value = '';
  if (signInReady) byId('login-status').textContent = '';
});
staffLoginForm.addEventListener('submit', event => {
  event.preventDefault();
  if (operator || byId('login').disabled) return;
  const userId = byId('user-id').value.trim();
  const password = byId('password').value;
  // Photo credentials are verified only by the photo deployment.
  if (/^(?:chw-|photo-admin-)/i.test(userId)) {
    openPhotoWorkspace(userId, password);
    return;
  }
  if (!signInReady) return;
  byId('password').value = '';
  byId('login').disabled = true;
  byId('login-status').textContent = 'Signing in…';
  callBackend('login', userId, password).then(async session => {
    if (!session) {
      byId('login').disabled = false;
      byId('login-status').textContent = 'Sign-in failed. Check your User ID and password or try again later.';
      byId('password').focus();
      return;
    }
    try { draftKey = await unlockDrafts(session.userId,password,session); }
    catch { draftKey = null; }
    byId('login').disabled = false;
    try {
      sessionStorage.setItem(staffSessionKey, JSON.stringify(session));
      sessionStorage.removeItem(navigationKey);
    } catch {}
    beginNavigationSession();
    activateStaffSession(session);
    goToRegisters();
    byId(session.role === 'hr' ? 'staff-database' : 'register-collection').querySelector('summary').focus({ preventScroll: true });
  }).catch(() => {
    byId('login').disabled = false;
    byId('login-status').textContent = 'Sign-in is unavailable. Try again or contact your PHD administrator.';
  });
});

function openRecords() {
  if (!active || !operator || operator.permissions[active.tab]?.read === 'none') return;
  const dialog = byId('record-dialog');
  if (dialog.open) return;
  byId('records-title').textContent = dataverseRegisterTitle(active) + ' records';
  byId('patient-search').value = '';
  patientSearch = '';
  dialog.showModal();
  byId('load-records').click();
}

byId('open-records').addEventListener('click', openRecords);
byId('record-dialog').addEventListener('close', () => {
  if (byId('record-dialog').open) return;
  clearTimeout(searchTimer);
  recordsRequest = null;
  recordsCursor = null;
  byId('records-list').replaceChildren();
  byId('records-status').textContent = '';
  byId('load-records').disabled = false;
  byId('load-records').textContent = 'Load records';
});

function updatePatientSearch(immediate = false) {
  clearTimeout(searchTimer);
  recordsRequest = null;
  recordsCursor = null;
  byId('records-list').replaceChildren();
  const button = byId('load-records');
  button.disabled = true;
  const text = byId('patient-search').value.trim().toUpperCase();
  const prefix = patientSearchPrefix(text);
  const query = patientPrefixEnabled ? prefix : patientIdValid(prefix) ? prefix : '';
  if (text && !query) {
    byId('records-status').textContent = patientPrefixEnabled
      ? 'Enter at least three letters or digits of the Patient ID.'
      : 'Enter a complete Patient ID.';
    return;
  }

  patientSearch = query;
  const load = () => {
    if (!byId('record-dialog').open) return;
    button.disabled = false;
    button.click();
  };
  if (immediate || !text) load();
  else {
    byId('records-status').textContent = 'Searching…';
    searchTimer = setTimeout(load, 250);
  }
}

byId('patient-search').addEventListener('input', () => updatePatientSearch());
byId('patient-search-form').addEventListener('submit', event => {
  event.preventDefault();
  updatePatientSearch(true);
});

byId('load-records').addEventListener('click', () => {
  const session = operator;
  const register = active;
  const button = byId('load-records');
  if (!session || !register || !byId('record-dialog').open || session.permissions[register.tab].read === 'none') return;
  const request = Symbol();
  recordsRequest = request;
  button.disabled = true;
  byId('records-status').textContent = 'Loading…';
  const query = patientSearch
    ? callRegisterBackend(register.tab, 'findPatientRecords', session, patientSearch, recordsCursor)
    : callRegisterBackend(register.tab, 'listRecords', session, register.tab, recordsCursor);
  query.then(page => {
    if (operator !== session || request !== recordsRequest) return;
    for (const record of page.records) {
      const source = schema.registers.find(item => item.tab === record.tab) || register;
      if (!centralClinical && iycfTabs.has(source.tab) !== iycfTabs.has(register.tab)) continue;
      const fields = fieldsFor(source);
      const details = node('details');
      const patient = patientSearch && record.values.patientId ? record.values.patientId + ' · ' : '';
      details.append(node('summary', patient + source.tab + ' · Register serial ' + record.values.c1 + ' · ' + record.submitted));
      const list = node('dl');
      list.append(node('dt', 'Submitted by'), node('dd', record.operator));
      if (record.flags) list.append(node('dt', 'DQA flags'), node('dd', record.flags));
      fields.forEach(field => {
        if (record.values[field.id]) list.append(node('dt', field.displayLabel || field.label), node('dd', record.values[field.id]));
      });
      if (record.values.dobSource) list.append(node('dt', 'Date of birth source'), node('dd', record.values.dobSource));
      details.append(list);
      if (adminWorkflowReady && session.canManageRecords === true && record.receipt) {
        const edit = node('button', 'Edit record', 'button');
        edit.type = 'button';
        edit.addEventListener('click', () => startAdminEdit(edit, record));
        details.append(edit);
        if (editHistoryReady) details.append(recordEditHistoryPanel(record));
      }
      byId('records-list').append(details);
    }
    recordsCursor = page.next;
    button.disabled = page.next === null;
    button.textContent = page.next === null ? 'No more records' : 'Load older records';
    byId('records-status').textContent = page.records.length ? '' : page.next === null ? 'No matching records.' : 'No matching records on this page.';
  }).catch(error => {
    if (operator !== session || request !== recordsRequest || handleExpired(error)) return;
    button.disabled = false;
    byId('records-status').textContent = 'Records could not be loaded.';
  });
});

const guideSections = {
  status:'Patient status', consultation:'Consultation', community:'Community', sex:'Sex',
  disability:'Disability types', disease:'General disease codes', ncd:'NCD disease codes',
  tobacco:'Tobacco use', referral:'Referral reason', binary:'NCD responses'
};
for (const [key, title] of Object.entries(guideSections)) {
  const detail = node('details', '', 'panel');
  const list = node('ul');
  list.append(...schema.options[key].map(option => node('li', option.label)));
  detail.append(node('summary', expandDataverseAbbreviations(title)), list);
  byId('guide-data').append(detail);
}

// Existing Guide also contains one searchable/collapsible terminology reference.
const glossary = node('details','','panel');
glossary.append(node('summary','Abbreviations and full forms'));
const glossaryList=node('ul');
for(const [short,full] of Object.entries(dataverseAbbreviations).sort(([a],[b])=>a.localeCompare(b))){
  glossaryList.append(node('li',short+' ('+full+')'));
}
glossary.append(glossaryList);byId('guide-data').append(glossary);

attachWritingFields(document,{'#edit-reason':'documentation'});
byId('patient-lookup-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (!patientWorkflowReady || !operator || !active || saving || submitted || activeEdit) return;
  const session = operator;
  const register = active;
  const method = byId('lookup-method').value;
  const query = byId('lookup-value').value.trim();
  const button = byId('lookup-submit');
  const status = byId('lookup-status');
  const results = byId('lookup-results');
  results.replaceChildren();
  button.disabled = true;
  status.textContent = 'Searching…';
  try {
    const result = await callRegisterBackend(register.tab, 'lookupPatient', session, register.tab, method, query);
    if (session !== operator || register !== active || saving || submitted || activeEdit ||
        query !== byId('lookup-value').value.trim() || method !== byId('lookup-method').value) return;
    if (result.error) {
      status.textContent = result.error;
      return;
    }
    if (!result.matches.length) {
      status.textContent = result.unlinked
        ? 'An older record matches but has no Patient ID. Ask your administrator to link it.'
        : 'No patient found. Check the identifier, or leave Patient ID blank for a new patient.';
      return;
    }
    status.textContent = 'Select the patient to fill common fields.';
    for (const match of result.matches) {
      const row = node('li');
      const use = node('button', [match.name, match.id, match.dob && 'DOB ' + match.dob].filter(Boolean).join(' · '), 'button');
      use.type = 'button';
      use.addEventListener('click', () => {
        if (session !== operator || register !== active || saving || submitted || activeEdit) return;
        const existing = byId('patientId').value.trim().toUpperCase();
        if (existing && existing !== match.id) {
          status.textContent = 'Clear Form before switching to a different patient.';
          return;
        }
        const location = register.clinicalLocation;
        const linkedCommunity = location && match.data[location.community];
        if (linkedCommunity && linkedCommunity !== form.elements.namedItem(location.community)?.value) {
          const addressIds = [...new Set([...Object.values(location.refugee), ...Object.values(location.host), location.address, ...Object.values(register.clinicalIdentity || {})])];
          for (const id of addressIds) {
            const control = id && form.elements.namedItem(id);
            if (control) control.value = '';
          }
        }
        for (const [id, value] of Object.entries(match.data)) {
          const field = form.elements.namedItem(id);
          if (field && !field.readOnly) field.value = value;
        }
        if(register.department==='epi'&&match.data.epiRegistration&&byId('c8'))byId('c8').value='FC';
        linkedPatient = true;
        byId('patientId').readOnly = true;
        if (match.data.dob) dobMode = 'reported';
        refresh();
        persistDraft(readForm());
        results.replaceChildren();
        status.textContent = 'Patient linked. Review the details and enter information for this visit.';
        if(['ipd','lab'].includes(register.department)&&register.ipdKind!=='admission'&&byId('ipdAdmissionRef')){
          if(match.ipdAdmissions?.length){
            status.textContent='Patient linked. Choose the correct admission episode if applicable.';
            for(const episode of match.ipdAdmissions){
              const item=node('li'),select=node('button','IPD #'+episode.serial+' · '+episode.date+' · '+(episode.exit?'Exit '+episode.exit:'No exit recorded'),'button');
              select.type='button';select.onclick=()=>{
                if(session!==operator||active!==register||byId('patientId').value!==match.id)return;
                byId('ipdAdmissionRef').value=episode.serial;refresh();persistDraft(readForm());
                results.replaceChildren();status.textContent='Patient and admission episode linked. Date and identity will be verified at submission.';
              };item.append(select);results.append(item);
            }
          }else status.textContent='Patient linked. Enter the admission serial from the verified receipt if this visit belongs to IPD.';
        }

      });
      row.append(use);
      results.append(row);
    }
  } catch (error) {
    if (session === operator && register === active && !handleExpired(error)) status.textContent = 'Patient lookup could not be completed.';
  } finally {
    button.disabled = false;
  }
});

byId('patient-lookup-form').addEventListener('input', () => {
  byId('lookup-results').replaceChildren();
  byId('lookup-status').textContent = '';
});

const editsDialog = byId('edits-dialog');
let reviewMode = false;
let iycfEdits = false;
let editRequestTabs = null;
let editsCursor = null;
let editListGeneration = 0;

function addFieldChoices(container, tab, ids = null) {
  const register = schema.registers.find(item => item.tab === tab);
  if (!register) return;
  const eligible = new Set(editableRecordFields(register).map(field => field.id));
  fieldsFor(register).forEach((field, index) => {
    if (!eligible.has(field.id) || (ids && !ids.includes(field.id))) return;
    const label = node('label');
    const check = node('input');
    check.type = 'checkbox';
    check.value = field.id;
    check.checked = Boolean(ids);
    check.setAttribute('aria-label', field.displayLabel || field.label);
    label.append(check, (index + 1) + '. ' + (field.displayLabel || field.label));
    container.append(label);
  });
}

function refreshRequestFields() {
  const options = byId('edit-field-options');
  options.replaceChildren();
  addFieldChoices(options, byId('edit-register').value);
}

function checkedEditFields(container) {
  return [...container.querySelectorAll('input[type=checkbox]:checked')].map(control => control.value);
}

function editInfo(card, title, pairs) {
  const section = node('section');
  section.append(node('h3', title));
  for (const [label, value] of pairs) if (value) section.append(node('p', label + ' · ' + value));
  card.append(section);
}

function editFieldNames(request, ids) {
  const register = schema.registers.find(item => item.tab === request.tab);
  return ids?.map(id => {
    const field = register && fieldsFor(register).find(field => field.id === id);
    return field?.displayLabel || field?.label || id;
  }).join(', ');
}

function addReviewControls(card, request) {
  if (!scopedEditsReady) return;
  const controls = node('div', '', 'edit-request-form');
  const name = node('input');
  name.maxLength = 120;
  const email = node('input');
  email.type = 'email';
  email.maxLength = 254;
  for (const [label, input] of [['Reviewer name', name], ['Reviewer email', email]]) {
    const field = node('label', label, 'field');
    field.append(input);
    controls.append(field);
  }
  const choices = node('fieldset', '', 'panel');
  const options = node('div', '', 'edit-field-options');
  choices.append(node('legend', 'Fields to approve'), options);
  addFieldChoices(options, request.tab, request.requestedFields || []);
  if (options.childElementCount) controls.append(choices);
  const actions = node('div', '', 'actions');
  for (const decision of ['Approved', 'Rejected']) {
    if (decision === 'Approved' && !options.childElementCount) continue;
    const button = node('button', decision === 'Approved' ? 'Approve selected fields' : 'Reject', 'button');
    button.type = 'button';
    button.addEventListener('click', () => changeEditRequest(button, request, decision,
      { name: name.value, email: email.value, fields: checkedEditFields(options) }));
    actions.append(button);
  }
  controls.append(actions);
  card.append(controls);
}

function inEditRequestScope(tab) {
  return (centralClinical && !iycfEdits || iycfTabs.has(tab) === iycfEdits) && (!editRequestTabs || editRequestTabs.includes(tab));
}

function showEditRequests(review, iycf = false, tabs = null) {
  if (!operator || saving) return;
  reviewMode = review;
  iycfEdits = iycf;
  editRequestTabs = tabs;
  const requestForm = byId('edit-request-form');
  requestForm.hidden = review || !scopedEditsReady;
  requestForm.reset();
  const select = byId('edit-register');
  select.replaceChildren();
  optionList(select, schema.registers.filter(register => inEditRequestScope(register.tab) && operator.permissions[register.tab]?.write)
    .map(register => ({ value: register.tab, label: dataverseRegisterTitle(register) })), false);
  if (active && inEditRequestScope(active.tab) && operator.permissions[active.tab]?.write) select.value = active.tab;
  if (!review && lastSubmission && inEditRequestScope(lastSubmission.tab) && operator.permissions[lastSubmission.tab]?.write) {
    select.value = lastSubmission.tab;
    byId('edit-receipt').value = lastSubmission.receipt;
  }
  byId('edit-title').textContent = (iycfEdits ? 'IYCF-E · ' : '') + (review ? 'Review edit requests' : 'My edit requests');
  refreshRequestFields();
  byId('edit-action-status').textContent = scopedEditsReady ? '' : 'Field-specific approvals require the updated Dataverse server.';
  editsDialog.showModal();
  refreshEditRequests();
}

function refreshEditRequests() {
  editsCursor = null;
  byId('edit-requests-list').replaceChildren();
  loadEditRequests();
}

async function loadEditRequests() {
  if (!operator || !editsDialog.open) return;
  const session = operator;
  const generation = ++editListGeneration;
  const status = byId('edit-list-status');
  const more = byId('edit-more');
  more.disabled = true;
  status.textContent = 'Loading…';
  try {
    const tab = iycfEdits ? iycfTabs.values().next().value : null;
    const page = await callRegisterBackend(tab, 'listEditRequests', session, reviewMode, editsCursor);
    if (session !== operator || !editsDialog.open || generation !== editListGeneration) return;
    const requests = page.requests.filter(request => inEditRequestScope(request.tab));
    for (const request of requests) {
      const card = node('article', '', 'panel edit-request');
      card.append(node('strong', request.tab + ' · ' + request.status),
        node('p', 'Receipt ' + request.receipt),
        node('p', (reviewMode ? request.user + ' · ' : '') + request.reason));
      editInfo(card, 'Editor', [['Name', request.editorName], ['Email', request.editorEmail],
        ['Contact number', request.editorPhone], ['Requested at', request.requestedAt], ['Edited at', request.appliedAt],
        ['Requested fields', editFieldNames(request, request.requestedFields)]]);
      editInfo(card, 'Admin review', [['Name', request.reviewerName || request.reviewedBy], ['Email', request.reviewerEmail],
        ['Approval status', request.status === 'Applied' ? 'Approved' : request.status], ['Reviewed at', request.reviewedAt],
        ['Approved fields', editFieldNames(request, request.approvedFields)]]);
      if (reviewMode && request.status === 'Pending' && request.user !== operator.userId) addReviewControls(card, request);
      if (!reviewMode && request.status === 'Approved' && request.kind !== 'Admin' && !request.approvedFields?.length) {
        card.append(node('p', 'This legacy approval has no field list. Submit a new request to edit specific fields.'));
      }
      if (!reviewMode && request.status === 'Approved' && (request.kind === 'Admin' || request.approvedFields?.length)) {
        const button = node('button', request.kind === 'Admin' ? 'Resume admin edit' : 'Edit approved record', 'button primary');
        button.type = 'button';
        button.addEventListener('click', () => changeEditRequest(button, request));
        card.append(button);
      }
      byId('edit-requests-list').append(card);
    }
    editsCursor = page.next;
    status.textContent = requests.length ? '' : 'No requests on this page.';
    more.hidden = page.next === null;
  } catch (error) {
    if (session === operator && generation === editListGeneration && !handleExpired(error)) status.textContent = 'Edit requests could not be loaded.';
  } finally {
    if (generation === editListGeneration) more.disabled = false;
  }
}

async function changeEditRequest(button, request, decision, details) {
  const session = operator;
  button.disabled = true;
  try {
    if (decision) {
      const result = await callRegisterBackend(request.tab, 'reviewRecordEdit', session, request.id, decision, details);
      if (session !== operator || !editsDialog.open) return;
      if (result.error) {
        byId('edit-action-status').textContent = result.error;
        return;
      }
      byId('edit-action-status').textContent = 'Request ' + result.status.toLowerCase() + '.';
      refreshEditRequests();
      return;
    }

    const record = await callRegisterBackend(request.tab, 'openApprovedEdit', session, request.id);
    const register = schema.registers.find(item => item.tab === record.tab);
    if (session !== operator || !editsDialog.open || !register || saving || restoringDraft) return;
    editsDialog.close();
    await renderRegister(register, false, { id: request.id, ...record });
  } catch (error) {
    if (session === operator && !handleExpired(error)) byId('edit-action-status').textContent = 'The request could not be updated.';
  } finally {
    button.disabled = false;
  }
}

byId('review-edits').addEventListener('click', () => showEditRequests(true));
byId('edit-more').addEventListener('click', loadEditRequests);
byId('edit-refresh').addEventListener('click', refreshEditRequests);
editsDialog.addEventListener('close', () => {
  editListGeneration++;
  byId('edit-requests-list').replaceChildren();
  byId('edit-request-form').reset();
});
byId('edit-register').addEventListener('change', refreshRequestFields);
byId('edit-request-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (!operator || !scopedEditsReady) return;
  const session = operator;
  const button = byId('edit-request-submit');
  const status = byId('edit-action-status');
  button.disabled = true;
  try {
    const tab = byId('edit-register').value;
    const result = await callRegisterBackend(tab, 'requestRecordEdit', session, tab,
      byId('edit-receipt').value.trim(), byId('edit-reason').value.trim(), {
        name: byId('edit-editor-name').value,
        email: byId('edit-editor-email').value,
        phone: byId('edit-editor-phone').value,
        fields: checkedEditFields(byId('edit-field-options'))
      });
    if (session !== operator || !editsDialog.open) return;
    status.textContent = result.error || 'Request is ' + result.status.toLowerCase() + '.';
    if (!result.error) {
      byId('edit-reason').value = '';
      refreshRequestFields();
      refreshEditRequests();
    }
  } catch (error) {
    if (session === operator && !handleExpired(error)) status.textContent = 'Could not request an edit. Check that the receipt belongs to one of your submissions.';
  } finally {
    button.disabled = false;
  }
});

async function startAdminEdit(button, record) {
  const session = operator;
  if (!session?.canManageRecords || saving || restoringDraft) return;
  button.disabled = true;
  try {
    const response = await callRegisterBackend(record.tab, 'openAdminEdit', session, record.tab, record.receipt);
    const register = schema.registers.find(item => item.tab === response.tab);
    if (session !== operator || !register || !byId('record-dialog').open || saving || restoringDraft) return;
    byId('record-dialog').close();
    await renderRegister(register, false, response);
  } catch (error) {
    if (session === operator && !handleExpired(error)) byId('records-status').textContent = 'Could not open this record for editing.';
  } finally {
    button.disabled = false;
  }
}


function recordEditHistoryPanel(record) {
  const panel = node('details', '', 'record-edit-history');
  const content = node('div');
  const status = node('p');
  status.setAttribute('role', 'status');
  panel.append(node('summary', 'Edit history'), status, content);
  let loading = false;
  let loaded = false;
  panel.addEventListener('toggle', async () => {
    if (!panel.open || loading || loaded || !operator?.canManageRecords) return;
    const session = operator;
    loading = true;
    status.textContent = 'Loading edit history…';
    try {
      const history = await callRegisterBackend(record.tab, 'editRecordHistory', session, record.tab, record.receipt);
      if (session !== operator || !panel.isConnected) return;
      loaded = true;
      status.textContent = history.fields.length ? '' : 'No field changes have been recorded for this record.';
      if (history.legacy) content.append(node('p', 'Some earlier edits predate before-and-after tracking.'));
      for (const field of history.fields) {
        const section = node('details');
        section.append(node('summary', field.label + ' · ' + field.count + (field.count === 1 ? ' change' : ' changes')));
        for (const change of field.changes) {
          const time = new Intl.DateTimeFormat('en-GB', {dateStyle:'medium', timeStyle:'medium', timeZone:'Asia/Dhaka'})
            .format(new Date(change.at));
          const entry = node('div', '', 'record-edit-history-entry');
          entry.append(node('p', time + ' (Dhaka) · ' + change.editor));
          const values = node('dl');
          values.append(node('dt', 'Before'), node('dd', change.before === '' ? '(blank)' : change.before),
            node('dt', 'After'), node('dd', change.after === '' ? '(blank)' : change.after));
          entry.append(values);
          section.append(entry);
        }
        content.append(section);
      }
    } catch (error) {
      if (session === operator && panel.isConnected && !handleExpired(error)) {
        status.textContent = 'Edit history could not be loaded. Close and reopen this section to try again.';
      }
    } finally {
      loading = false;
    }
  });
  return panel;
}

const sheetConnectorDialog=byId('sheet-connector');
const sheetConnectorForm=byId('sheet-connector-form');
const sheetConnectorSelect=byId('sheet-connector-form-name');
const sheetConnectorUrl=byId('sheet-connector-url');
const sheetConnectorStatus=byId('sheet-connector-status');
let sheetConnectorRevision=0;

async function runSheetConnector(value) {
  const session=operator;
  const selected=sheetConnectorSelect.value;
  if(!session?.canManageRecords||!selected)return;
  const revision=++sheetConnectorRevision;
  const button=sheetConnectorForm.querySelector('button[type=submit]');
  button.disabled=true;
  sheetConnectorStatus.textContent=value===undefined?'Checking the current connection…':'Copying the response tab and saving the connection…';
  try {
    let result;
    if(selected==='staff')result=await callBackend('staffSheetConnector',session.token,value??null);
    else if(selected==='training')result=await callBackend('trainingGateway',session.token,'trainingSheetConnector',value===undefined?[]:[value]);
    else result=await callRegisterBackend(selected.slice(9),'clinicalConnector',session,selected.slice(9),value??null);
    if(revision!==sheetConnectorRevision||session!==operator||!sheetConnectorDialog.open)return;
    if(result?.ok===false)throw new Error(result.error||'The connection could not be saved.');
    const id=(result?.data||result)?.spreadsheetId;
    if(!id)throw new Error('The current deployment did not return a spreadsheet.');
    const link=document.createElement('a');
    link.href='https://docs.google.com/spreadsheets/d/'+encodeURIComponent(id)+'/edit';
    link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open connected Google Sheet';
    sheetConnectorStatus.replaceChildren(document.createTextNode(value===undefined?'Current destination. ':'Connection saved. '),link);
    if(value!==undefined)sheetConnectorUrl.value='';
  } catch(error) {
    if(revision===sheetConnectorRevision&&session===operator&&sheetConnectorDialog.open)sheetConnectorStatus.textContent=error.message;
  } finally {
    if(revision===sheetConnectorRevision)button.disabled=false;
  }
}

byId('open-sheet-connector').addEventListener('click',()=>{
  if(!operator?.canManageRecords)return;
  const clinical=document.createElement('optgroup');
  clinical.label='Clinical Registers';
  for(const register of schema.registers)clinical.append(new Option(dataverseRegisterTitle(register)||register.tab,'register:'+register.tab));
  sheetConnectorSelect.replaceChildren(new Option('Choose a form',''),clinical,
    new Option('Staff Contact','staff'),new Option('Training Attendance','training'));
  sheetConnectorForm.reset();
  sheetConnectorStatus.textContent='';
  sheetConnectorDialog.showModal();
});
sheetConnectorSelect.addEventListener('change',()=>{
  sheetConnectorUrl.value='';
  if(sheetConnectorSelect.value)runSheetConnector();
  else {
    ++sheetConnectorRevision;
    sheetConnectorForm.querySelector('button[type=submit]').disabled=false;
    sheetConnectorStatus.textContent='';
  }
});
sheetConnectorForm.addEventListener('submit',event=>{
  event.preventDefault();
  runSheetConnector(sheetConnectorUrl.value.trim());
});
sheetConnectorDialog.addEventListener('close',()=>{
  ++sheetConnectorRevision;
  sheetConnectorForm.querySelector('button[type=submit]').disabled=false;
});

/*
MIT License

Copyright (c) 2009 Kazuhiko Arase

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));

// High-privilege operations use a method-specific, scoped server challenge.
// No verification code or authenticator setup secret is stored in the browser.
const privilegedRole=role=>role==='admin'||role==='project-coordinator';
let adminVerificationCleanup=null;
function cancelAdminVerification(){if(adminVerificationCleanup)adminVerificationCleanup();}
function adminVerificationModal(title,id){
  const dialog=node('dialog',null,'panel records-dialog');dialog.style.maxWidth='min(460px, 94vw)';
  dialog.setAttribute('aria-labelledby',id);
  const heading=node('h2',title);heading.id=id;
  dialog.append(heading);document.body.append(dialog);return dialog;
}
function adminChooseMethod(session,options){
  return new Promise((resolve,reject)=>{
    const dialog=adminVerificationModal('Choose verification method','admin-method-title');
    const description=node('p','Verify this protected Administrator account change.');
    const actions=node('div',null,'actions'),email=node('button','Email OTP','button'),app=node('button','Google Authenticator','button primary'),cancel=node('button','Cancel','button');
    email.type=app.type=cancel.type='button';email.disabled=!options.email;app.disabled=!options.authenticator;
    actions.append(email,app,cancel);dialog.append(description,actions);
    let done=false;
    function finish(value){
      if(done)return;done=true;adminVerificationCleanup=null;dialog.close();dialog.remove();
      if(!value||session!==operator)reject(Error('Verification cancelled. No change was made.'));else resolve(value);
    }
    adminVerificationCleanup=()=>finish(null);email.onclick=()=>finish('email');app.onclick=()=>finish('authenticator');cancel.onclick=()=>finish(null);
    dialog.addEventListener('cancel',e=>{e.preventDefault();finish(null);});dialog.addEventListener('close',()=>finish(null));dialog.showModal();
  });
}
async function administratorOtp(session,action,target,revision='',forceEmail=false){
  if(session!==operator||!session?.canManageRecords)throw Error('Sign in again.');
  let method='email';
  if(!forceEmail){
    const options=await callBackend('adminVerificationOptions',session.token);
    if(session!==operator)throw Error('Sign in again.');
    if(options?.authenticator===true)method=options.email===true?await adminChooseMethod(session,options):'authenticator';
  }
  const challenge=method==='email'?await callBackend('requestAdminOtp',session.token,action,target,revision):
    await callBackend('requestAdminOtp',session.token,action,target,revision,method);
  if(session!==operator||!challenge?.challengeId||challenge.method!==method)throw Error('OTP verification is unavailable. Deploy the latest Apps Script.');
  return new Promise((resolve,reject)=>{
    const dialog=adminVerificationModal(method==='email'?'Administrator verification':'Google Authenticator verification','admin-otp-title');
    const description=node('p',method==='email'?'A six-digit code was sent to '+challenge.destination+'. It expires in five minutes and authorizes only '+action+' for '+target+'.':
      'Open Google Authenticator on the registered security phone and enter the current six-digit PHD Dataverse Security code. Codes change every 30 seconds.');
    const form=node('form'),label=node('label','One-time verification code'),input=node('input');
    input.type='text';input.inputMode='numeric';input.autocomplete='one-time-code';input.pattern='[0-9]{6}';input.maxLength=6;input.required=true;
    label.append(input);const actions=node('div',null,'actions');
    const submit=node('button','Verify & continue','button primary');submit.type='submit';
    const cancel=node('button','Cancel','button');cancel.type='button';
    actions.append(submit,cancel);form.append(label,actions);dialog.append(description,form);
    let done=false,timer;
    function finish(value,error){
      if(done)return;done=true;adminVerificationCleanup=null;clearTimeout(timer);input.value='';dialog.close();dialog.remove();
      if(error)reject(error);else resolve(value);
    }
    adminVerificationCleanup=()=>finish(null,Error('Verification cancelled. No change was made.'));
    cancel.onclick=adminVerificationCleanup;
    dialog.addEventListener('cancel',event=>{event.preventDefault();cancel.click();});
    dialog.addEventListener('close',()=>{if(!done)cancel.click();});
    form.onsubmit=event=>{event.preventDefault();if(session!==operator)return finish(null,Error('Sign in again.'));
      if(!/^\d{6}$/.test(input.value))return;
      const proof={challengeId:challenge.challengeId,code:input.value};if(method==='authenticator')proof.method=method;finish(proof);};
    timer=setTimeout(()=>finish(null,Error('Verification expired. Request a new code.')),Math.min(300,Number(challenge.expiresSeconds)||300)*1000);
    dialog.showModal();input.focus();
  });
}

function administratorTotpEnroll(session,setup){
  return new Promise((resolve,reject)=>{
    if(session!==operator||!setup?.setupId||!(/^[A-Z2-7]{32}$/.test(setup.setupKey||'')))return reject(Error('Unable to start Google Authenticator setup.'));
    const dialog=adminVerificationModal(setup.replacing?'Replace Google Authenticator':'Set up Google Authenticator','admin-totp-title');
    const instructions=node('p','Open Google Authenticator on your security phone, tap + and scan this QR code. If scanning is unavailable, choose Enter a setup key, use the account name PHD Dataverse Security, and select Time based.');
    const canvas=node('canvas');canvas.setAttribute('aria-label','Scan with Google Authenticator');canvas.style.cssText='display:block;max-width:100%;height:auto;margin:12px auto;background:white';
    // Entirely local QR generation. The setup key is never sent to a QR website.
    try{
      const qr=qrcode(0,'M');qr.addData('otpauth://totp/PHD%20Dataverse%3ASecurity?secret='+setup.setupKey+'&issuer=PHD%20Dataverse&algorithm=SHA1&digits=6&period=30');qr.make();
      const size=qr.getModuleCount(),scale=5;canvas.width=canvas.height=(size+8)*scale;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
      for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(qr.isDark(r,c))ctx.fillRect((c+4)*scale,(r+4)*scale,scale,scale);
    }catch{canvas.hidden=true;}
    const keyLabel=node('p','Manual setup key (keep private):'),key=node('code',setup.setupKey);
    key.style.cssText='display:block;overflow-wrap:anywhere;user-select:all;margin-bottom:14px';
    const warning=node('p',setup.replacing?'Your existing phone remains valid until the new code is verified. Never share this QR or key.':'Never share this QR or key; it is shown only during this setup.');
    const form=node('form'),label=node('label','Enter the current six-digit code from your phone'),input=node('input');
    input.type='text';input.inputMode='numeric';input.autocomplete='one-time-code';input.pattern='[0-9]{6}';input.maxLength=6;input.required=true;label.append(input);
    const status=node('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    const actions=node('div',null,'actions'),verify=node('button','Activate Authenticator','button primary'),cancel=node('button','Cancel','button');verify.type='submit';cancel.type='button';
    actions.append(verify,cancel);form.append(label,status,actions);dialog.append(instructions,canvas,keyLabel,key,warning,form);
    let done=false,timer,busy=false;const setupId=setup.setupId;
    // Erase the only UI copy (including QR pixels) on cancel, expiry or logout.
    setup.setupKey='';
    function finish(value,error){
      if(done)return;done=true;adminVerificationCleanup=null;clearTimeout(timer);input.value='';key.textContent='';canvas.width=canvas.height=0;dialog.close();dialog.remove();if(error)reject(error);else resolve(value);
    }
    adminVerificationCleanup=()=>finish(null,Error('Setup cancelled. Existing verification methods were not changed.'));
    cancel.onclick=adminVerificationCleanup;
    dialog.addEventListener('cancel',event=>{event.preventDefault();if(!busy)cancel.click();});
    dialog.addEventListener('close',()=>{if(!done)cancel.click();});
    form.onsubmit=async event=>{
      event.preventDefault();if(done||busy||session!==operator||!/^\d{6}$/.test(input.value))return;
      busy=true;verify.disabled=cancel.disabled=true;status.textContent='Verifying phone…';const code=input.value;input.value='';
      try{
        const result=await callBackend('finishAdminTotpSetup',session.token,setupId,code);
        if(done||session!==operator)return;
        if(result?.enabled!==true)throw Error('Activation could not be confirmed. Refresh before retrying.');
        finish(result);
      }catch(error){if(!done){status.textContent=error.message;input.focus();}}
      finally{if(!done){busy=false;verify.disabled=cancel.disabled=false;}}
    };
    timer=setTimeout(()=>finish(null,Error('Setup expired. Start again with email verification.')),Math.min(600,Number(setup.expiresSeconds)||600)*1000);
    dialog.showModal();input.focus();
  });
}

const accountDialog=byId('account-creator');
const accountForm=byId('account-creator-form');
attachWritingFields(accountForm,{'input[name=designation]':'designation'});
const accountRole=byId('account-role');
const accountUserId=byId('account-user-id');
const accountPassword=byId('account-password');
const accountStatus=byId('account-creator-status');
const createAccountButton=accountForm.querySelector('button[type=submit]');
let accountDialogVersion=0;

// Account access management is independent of the create-account form.
// Only a minimal admin-only list is requested, and credentials are never shown.
const accountAccessDetails=byId('account-access-manager');
const accountAccessSearch=byId('account-access-search');
const accountAccessSelect=byId('account-access-select');
const accountAccessNote=byId('account-access-note');
const accountAccessStatus=byId('account-access-status');
const accountAccessRefresh=byId('refresh-account-access');
const accountAccessRemove=byId('remove-account-access');
const accountAccessConfirm=byId('account-access-confirm');
const accountAccessConfirmId=byId('account-access-confirm-id');
const accountAccessConfirmButton=byId('confirm-account-access');
let accountAccessEntries=[],accountAccessRequest=0,accountAccessBusy=false,accountRemovalTarget='';
const accessSelected=()=>accountAccessEntries.find(account=>account.userId===accountAccessSelect.value);
function cancelAccountRemoval(){
  accountRemovalTarget='';
  accountAccessConfirmId.value='';
  accountAccessConfirm.hidden=true;
  accountAccessConfirmButton.disabled=true;
}
function refreshAccountAccessSelection(){
  const selected=accessSelected();
  accountAccessRemove.disabled=accountAccessBusy||selected?.removable!==true;
  accountAccessNote.textContent=!selected?'Choose an existing account.':
    selected.removable===true?'Selected: '+selected.userId+' · '+(selected.roleLabel||selected.role)+
      (selected.enabled===false?' · already disabled':'') : (selected.reason||'This account is protected.');
  if(accountRemovalTarget&&accountRemovalTarget!==selected?.userId)cancelAccountRemoval();
}
function renderAccountAccessList(preferred=''){
  const term=accountAccessSearch.value.trim().toLowerCase();
  const filtered=accountAccessEntries.filter(account=>[account.userId,account.loginId,account.fullName,account.role,account.roleLabel]
    .some(value=>String(value||'').toLowerCase().includes(term)));
  accountAccessSelect.replaceChildren(new Option('Select an account',''),...filtered.map(account=>{
    const label=[account.loginId||account.userId,account.loginId&&account.loginId!==account.userId?'Audit ID: '+account.userId:'',account.fullName,account.roleLabel||account.role,
      account.enabled===false?'Disabled':'',account.removable!==true?'Protected':''].filter(Boolean).join(' · ');
    return new Option(label,account.userId);
  }));
  accountAccessSelect.value=filtered.some(account=>account.userId===preferred)?preferred:'';
  accountAccessSelect.disabled=accountAccessBusy||!filtered.length;
  refreshAccountAccessSelection();
}
function setAccountAccessBusy(busy){
  accountAccessBusy=busy;
  accountAccessRefresh.disabled=busy;
  accountAccessSearch.disabled=busy;
  accountAccessSelect.disabled=busy||accountAccessSelect.options.length<=1;
  accountAccessConfirmId.disabled=busy;
  byId('cancel-account-access').disabled=busy;
  accountAccessConfirmButton.disabled=busy||!accountRemovalTarget||accountAccessConfirmId.value!==accountRemovalTarget;
  refreshAccountAccessSelection();
}
async function loadAccountAccessList(message=''){
  const session=operator,version=accountDialogVersion,request=++accountAccessRequest;
  if(!session?.canManageRecords||!accountDialog.open||!accountAccessDetails.open)return;
  const preferred=accountAccessSelect.value;
  cancelAccountRemoval();
  setAccountAccessBusy(true);
  accountAccessStatus.textContent=message||'Loading existing accounts…';
  try{
    const catalog=await callBackend('accountAdminList',session.token);
    if(session!==operator||version!==accountDialogVersion||request!==accountAccessRequest)return;
    if(!Array.isArray(catalog?.accounts))throw Error('Deploy the updated Dataverse Apps Script to manage accounts.');
    accountAccessEntries=catalog.accounts.filter(account=>typeof account.userId==='string');
    renderAccountAccessList(preferred);
    accountAccessStatus.textContent=message||accountAccessEntries.length+' accounts available.';
  }catch(error){
    if(session===operator&&version===accountDialogVersion&&request===accountAccessRequest){
      accountAccessEntries=[];
      renderAccountAccessList();
      accountAccessStatus.textContent=message?message+' Account list refresh failed: '+error.message:error.message+' Deploy the latest Apps Script if this feature is unavailable.';
    }
  }finally{
    if(session===operator&&version===accountDialogVersion&&request===accountAccessRequest)setAccountAccessBusy(false);
  }
}
accountAccessDetails.addEventListener('toggle',()=>{
  if(accountAccessDetails.open&&accountDialog.open)loadAccountAccessList();
  else if(!accountAccessBusy)cancelAccountRemoval();
});
accountAccessRefresh.onclick=()=>loadAccountAccessList();
accountAccessSearch.oninput=()=>{cancelAccountRemoval();renderAccountAccessList(accountAccessSelect.value);};
accountAccessSelect.onchange=()=>{cancelAccountRemoval();refreshAccountAccessSelection();};
accountAccessRemove.onclick=()=>{
  const selected=accessSelected();
  if(accountAccessBusy||selected?.removable!==true||!operator?.canManageRecords)return;
  accountRemovalTarget=selected.userId;
  accountAccessConfirmId.value='';
  byId('account-access-confirm-text').textContent='Permanently remove '+selected.userId+' ('+(selected.roleLabel||selected.role)+')? This revokes the Dataverse sign-in. Existing records are retained. Previously issued separate-tool sessions may expire after a short delay.';
  accountAccessConfirm.hidden=false;
  accountAccessConfirmButton.disabled=true;
  accountAccessConfirmId.focus();
};
accountAccessConfirmId.oninput=()=>{accountAccessConfirmButton.disabled=accountAccessBusy||!accountRemovalTarget||accountAccessConfirmId.value!==accountRemovalTarget;};
accountAccessConfirmId.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();if(!accountAccessConfirmButton.disabled)accountAccessConfirmButton.click();}});
byId('cancel-account-access').onclick=cancelAccountRemoval;
accountAccessConfirmButton.onclick=async()=>{
  const session=operator,version=accountDialogVersion,request=++accountAccessRequest,target=accountRemovalTarget;
  if(!session?.canManageRecords||accountAccessBusy||!target||accountAccessConfirmId.value!==target||accessSelected()?.userId!==target||accessSelected()?.removable!==true)return;
  setAccountAccessBusy(true);
  accountAccessStatus.textContent='Removing access for '+target+'…';
  try{
    const result=await callBackend('removeAccount',session.token,target);
    if(session!==operator||version!==accountDialogVersion||request!==accountAccessRequest)return;
    if(result?.removed!==true||result.userId!==target)throw Error('Removal could not be confirmed. Refresh accounts before retrying.');
    accountAccessEntries=accountAccessEntries.filter(account=>account.userId!==target);
    cancelAccountRemoval();
    renderAccountAccessList();
    const ttl=Math.max(Number(result.legacyIycfSessionMaxSeconds)||0,Number(result.photoBridgeSessionMaxSeconds)||0);
    const delayed=ttl?' Existing separately issued bridge sessions expire within '+Math.ceil(ttl/60)+' minutes.':'';
    accountAccessStatus.textContent='Account '+target+' permanently removed. Historical records are retained.'+delayed;
  }catch(error){
    if(session===operator&&version===accountDialogVersion&&request===accountAccessRequest)accountAccessStatus.textContent='Removal not confirmed: '+error.message;
  }finally{
    if(session===operator&&version===accountDialogVersion&&request===accountAccessRequest)setAccountAccessBusy(false);
  }
};

byId('open-account-creator').addEventListener('click',async()=>{
  const session=operator;
  if(!session?.canManageRecords)return;
  const version=++accountDialogVersion;
  ++accountAccessRequest;
  accountAccessEntries=[];accountAccessSearch.value='';accountAccessStatus.textContent='';
  accountAccessDetails.open=false;cancelAccountRemoval();setAccountAccessBusy(false);renderAccountAccessList();
  accountForm.reset();
  accountRole.replaceChildren(new Option('Select a role',''));
  accountStatus.textContent='Loading roles…';
  createAccountButton.disabled=true;
  accountDialog.showModal();
  try {
    const result=await callBackend('accountCreatorRoles',session.token,true);
    if(result.profiles!==true)throw new Error('Deploy the updated Apps Script to save account profiles.');
    const roles=result.roles;
    if(session!==operator||version!==accountDialogVersion)return;
    accountRole.append(...roles.map(role=>new Option(role.label,role.value)));
    accountStatus.textContent='';
    createAccountButton.disabled=false;
  } catch(error) {
    if(session===operator&&version===accountDialogVersion)accountStatus.textContent=error.message;
  }
});

accountRole.addEventListener('change',()=>{
  if(accountRole.value==='project-coordinator'&&!accountUserId.value.trim())accountUserId.value='project-coordinator';
});

accountDialog.addEventListener('close',()=>{
  ++accountDialogVersion;++accountAccessRequest;
  accountAccessDetails.open=false;accountAccessEntries=[];accountAccessSearch.value='';accountAccessStatus.textContent='';
  cancelAccountRemoval();setAccountAccessBusy(false);renderAccountAccessList();
  accountForm.reset();
});

accountForm.addEventListener('submit',async event=>{
  event.preventDefault();
  const session=operator,version=accountDialogVersion;
  if(!session?.canManageRecords||createAccountButton.disabled)return;
  createAccountButton.disabled=true;
  accountStatus.textContent='Creating account…';
  try {
    const input={userId:accountUserId.value.trim().toLowerCase(),role:accountRole.value,password:accountPassword.value,profile:readProfileFields(accountForm)};
    let otp;
    if(privilegedRole(input.role)){accountStatus.textContent='Requesting administrator OTP…';otp=await administratorOtp(session,'create',input.userId);}
    if(session!==operator||version!==accountDialogVersion||!accountDialog.open)return;
    const result=await callBackend('createDataverseAccount',session.token,input,otp);
    if(session!==operator||version!==accountDialogVersion)return;
    accountForm.reset();
    accountStatus.textContent='Account created for '+result.userId+'.';
    if(accountAccessDetails.open)loadAccountAccessList();
  } catch(error) {
    if(session===operator&&version===accountDialogVersion)accountStatus.textContent=error.message;
  } finally {
    if(session===operator&&version===accountDialogVersion){
      accountPassword.value='';
      createAccountButton.disabled=false;
    }
  }
});

const roleDialog=byId('role-creator');
const roleForm=byId('role-creator-form');
attachWritingFields(roleForm,{'input[name=label]':'designation'});
const roleStatus=byId('role-creator-status');
const roleSelect=byId('role-existing');
const roleSave=roleForm.querySelector('[type=submit]');
let roleCatalog,roleRequest=0,roleRemovalKey='',roleRemoving=false;
const roleRegisterList=byId('role-registers'),roleRegisterAll=byId('role-registers-all');
const roleRemove=byId('remove-role'),roleRemoveNote=byId('role-remove-note'),roleRemoveConfirm=byId('role-remove-confirm');
const roleRemoveKey=byId('role-remove-confirm-key'),roleRemoveFinal=byId('confirm-role-remove');
const roleRegisterInputs=()=>[...roleRegisterList.querySelectorAll('input[type=checkbox]:not(:disabled)')];
function syncRoleRegisterAll(){
  const inputs=roleRegisterInputs(),selected=inputs.filter(input=>input.checked).length;
  roleRegisterAll.disabled=!inputs.length||roleRemoving;
  roleRegisterAll.checked=inputs.length>0&&selected===inputs.length;
  roleRegisterAll.indeterminate=selected>0&&selected<inputs.length;
}
roleRegisterAll.onchange=()=>{
  if(roleRegisterAll.disabled)return;
  const checked=roleRegisterAll.checked;
  for(const input of roleRegisterInputs())input.checked=checked;
  syncRoleRegisterAll();
};
roleRegisterList.addEventListener('change',event=>{
  if(event.target.matches('input[type=checkbox]'))syncRoleRegisterAll();
});
function cancelRoleRemoval(){
  roleRemovalKey='';roleRemoveKey.value='';roleRemoveConfirm.hidden=true;roleRemoveFinal.disabled=true;
}
function refreshRoleRemoval(){
  const selected=roleCatalog?.roles?.find(role=>roleOptionValue(role)===roleSelect.value);
  roleRemove.disabled=roleRemoving||roleSave.disabled||selected?.removable!==true;
  roleRemoveNote.textContent=selected?
    selected.removable===true?'This custom role can be permanently removed. Assigned accounts must be removed or reassigned first.':
    selected.removeReason||'This role is protected, assigned to accounts, or requires the updated Apps Script.':'Select an existing custom role to remove it.';
  if(roleRemovalKey&&roleRemovalKey!==roleOptionValue(selected||{}))cancelRoleRemoval();
}
roleRemove.onclick=()=>{
  const selected=roleCatalog?.roles?.find(role=>roleOptionValue(role)===roleSelect.value);
  if(roleRemoving||roleSave.disabled||selected?.removable!==true||!operator?.canManageRecords)return;
  roleRemovalKey=roleOptionValue(selected);
  roleRemoveKey.value='';
  byId('role-remove-confirm-text').textContent='Permanently remove '+selected.label+' ('+roleRemovalKey+')? This role will no longer be available. Historical records remain intact.';
  roleRemoveConfirm.hidden=false;roleRemoveFinal.disabled=true;roleRemoveKey.focus();
};
roleRemoveKey.oninput=()=>{roleRemoveFinal.disabled=roleRemoving||!roleRemovalKey||roleRemoveKey.value!==roleRemovalKey;};
roleRemoveKey.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();event.stopPropagation();if(!roleRemoveFinal.disabled)roleRemoveFinal.click();}});
byId('cancel-role-remove').onclick=cancelRoleRemoval;
roleRemoveFinal.onclick=async()=>{
  const session=operator,request=roleRequest,key=roleRemovalKey;
  const selected=roleCatalog?.roles?.find(role=>roleOptionValue(role)===roleSelect.value);
  if(!session?.canManageRecords||roleRemoving||roleSave.disabled||!key||roleRemoveKey.value!==key||selected?.removable!==true||roleOptionValue(selected)!==key)return;
  roleRemoving=true;
  roleSave.disabled=true;roleSelect.disabled=true;roleRemove.disabled=true;roleRemoveFinal.disabled=true;
  roleRemoveKey.disabled=true;byId('cancel-role-remove').disabled=true;syncRoleRegisterAll();
  roleStatus.textContent='Removing role…';
  try{
    const result=await callBackend('removeRole',session.token,key);
    if(session!==operator||request!==roleRequest)return;
    if(result?.removed!==true||result.key!==key)throw Error('Role removal could not be confirmed. Close and reopen Role Creator before retrying.');
    roleCatalog.roles=roleCatalog.roles.filter(role=>roleOptionValue(role)!==key);
    cancelRoleRemoval();renderRoleOptions();
    roleStatus.textContent='Role '+key+' permanently removed.';
  }catch(error){
    if(session===operator&&request===roleRequest)roleStatus.textContent='Removal not confirmed: '+error.message;
  }finally{
    if(session===operator&&request===roleRequest){
      roleRemoving=false;roleSave.disabled=false;roleSelect.disabled=false;
      roleRemoveKey.disabled=false;byId('cancel-role-remove').disabled=false;
      roleRemoveFinal.disabled=!roleRemovalKey||roleRemoveKey.value!==roleRemovalKey;
      syncRoleRegisterAll();refreshRoleRemoval();
    }
  }
};

function roleCheck(label,value,checked) {
  const container=node('label',null,'role-check');
  const input=document.createElement('input');
  input.type='checkbox';
  input.value=value;
  input.checked=checked;
  container.append(input,document.createTextNode(label));
  return container;
}

const roleOptionValue=role=>role.key||role.id;

function renderRoleForm() {
  const selected=roleCatalog.roles.find(role=>roleOptionValue(role)===roleSelect.value);
  roleForm.elements.id.value=selected?.id||'';
  roleForm.elements.id.readOnly=Boolean(selected);
  roleSave.textContent=selected?'Update permissions':'Create role';
  roleForm.elements.label.value=selected?.label||'';
  byId('role-tools').replaceChildren(...Object.entries(roleCatalog.tools).map(([key,label])=>
    roleCheck(label,key,selected?.tools?.includes(key))));
  roleRegisterList.replaceChildren(...roleCatalog.registers.map(({tab,title})=>{
    const row=node('div');
    row.dataset.tab=tab;
    const read=selected?.registers?.[tab]?.read;
    const view=roleCheck(read==='own'?'View own':'View','read',read==='all'||read==='own');
    view.firstElementChild.dataset.scope=read==='own'?'own':'all';
    const enter=roleCheck('Enter','write',selected?.registers?.[tab]?.write===true);
    view.firstElementChild.setAttribute('aria-label','View '+tab);
    enter.firstElementChild.setAttribute('aria-label','Enter '+tab);
    row.append(node('span',title),view,enter);
    return row;
  }));
  cancelRoleRemoval();syncRoleRegisterAll();refreshRoleRemoval();
}

function renderRoleOptions(id='') {
  roleSelect.replaceChildren(new Option('New role',''),...roleCatalog.roles.map(role=>new Option(role.label+' ('+roleOptionValue(role)+')',roleOptionValue(role))));
  roleSelect.value=id;
  renderRoleForm();
}

byId('open-role-creator').onclick=async()=>{
  const session=operator;
  if(!session?.canManageRecords)return;
  const request=++roleRequest;
  roleRemoving=false;roleCatalog=null;roleSelect.disabled=true;
  roleRemoveKey.disabled=false;byId('cancel-role-remove').disabled=false;cancelRoleRemoval();
  roleRegisterList.replaceChildren();byId('role-tools').replaceChildren();
  roleForm.reset();roleSave.disabled=true;syncRoleRegisterAll();refreshRoleRemoval();
  roleStatus.textContent='Loading permissions…';
  roleDialog.showModal();
  try {
    const catalog=await callBackend('roleCreator',session.token);
    if(request!==roleRequest||session!==operator)return;
    roleCatalog=catalog;
    renderRoleOptions();
    roleSave.disabled=false;roleSelect.disabled=false;refreshRoleRemoval();
    roleStatus.textContent=catalog.includesStandardRoles||catalog.roles.length?'':'Update the Dataverse Apps Script deployment to list existing standard roles.';
  } catch(error) {
    if(request===roleRequest&&session===operator)roleStatus.textContent=error.message;
  }
};
roleDialog.addEventListener('close',()=>{++roleRequest;roleRemoving=false;cancelRoleRemoval();roleCatalog=null;roleRegisterList.replaceChildren();byId('role-tools').replaceChildren();syncRoleRegisterAll();refreshRoleRemoval();});
roleSelect.onchange=()=>{if(roleCatalog)renderRoleForm();};

roleForm.onsubmit=async event=>{
  event.preventDefault();
  const session=operator,request=roleRequest;
  if(!session?.canManageRecords||roleSave.disabled||roleRemoving)return;
  if(roleRemovalKey){roleStatus.textContent='Finish or cancel the removal before saving permissions.';return;}
  roleSave.disabled=true;roleRemove.disabled=true;roleSelect.disabled=true;
  roleStatus.textContent='Saving role…';
  try {
    const tools=[...byId('role-tools').querySelectorAll('input:checked')].map(input=>input.value);
    const registers=[...byId('role-registers').children].map(row=>({
      tab:row.dataset.tab,read:row.querySelector('[value=read]').checked?row.querySelector('[value=read]').dataset.scope:'none',
      write:row.querySelector('[value=write]').checked
    }));
    const role=await callBackend('roleCreator',session.token,{
      id:roleForm.elements.id.value,label:roleForm.elements.label.value,update:Boolean(roleSelect.value),key:roleCatalog.roles.find(item=>roleOptionValue(item)===roleSelect.value)?.key,tools,registers
    });
    if(request!==roleRequest||session!==operator)return;
    roleCatalog.roles=roleCatalog.roles.filter(item=>roleOptionValue(item)!==roleOptionValue(role)).concat(role);
    try{const catalog=await callBackend('roleCreator',session.token);if(request!==roleRequest||session!==operator)return;if(catalog?.roles)roleCatalog=catalog;}catch{/* Save succeeded; removal remains server-authoritative. */}
    renderRoleOptions(roleOptionValue(role));
    roleStatus.textContent='Role saved. Existing accounts keep this role. Users can sign in again to refresh their menus.';
  } catch(error) {
    if(request===roleRequest&&session===operator)roleStatus.textContent=error.message;
  } finally {
    if(request===roleRequest&&session===operator){roleSave.disabled=false;roleSelect.disabled=false;refreshRoleRemoval();}
  }
};

const profileKeys=['fullName','email','phone','designation','station','supervisorName','supervisorPhone'];
const profileDialog=byId('my-profile');
const profileForm=byId('my-profile-form');
const profileStatus=byId('my-profile-status');
const profileSave=profileForm.querySelector('[type=submit]');
const profileAvatar=byId('open-my-profile');
const profilePhotoInput=byId('profile-photo');
let currentMyProfile, draftProfilePhoto='', profilePhotoVersion=0;

function readProfileFields(form) {
  return Object.fromEntries(profileKeys.map(key=>[key,form.elements[key].value]));
}
function renderProfileAvatar(profile) {
  const image=profileAvatar.querySelector('img'), initials=profileAvatar.querySelector('span');
  image.hidden=!profile.photo;
  if(profile.photo)image.src=profile.photo;
  else image.removeAttribute('src');
  initials.hidden=Boolean(profile.photo);
  initials.textContent=(profile.fullName||profile.userId||'').trim().split(/\s+/).slice(0,2)
    .map(word=>Array.from(word)[0]||'').join('').toUpperCase()||'?';
  byId('profile-identity').textContent=[profile.email,profile.userId].filter(Boolean).join('\n');
}
function loadMyProfile(session) {
  currentMyProfile=null;
  byId('profile-menu').hidden=false;
  renderProfileAvatar({userId:session.userId});
  callBackend('myProfile',session.token).then(profile=>{
    if(session!==operator||currentMyProfile||!profile?.userId)return;
    currentMyProfile=profile;
    renderProfileAvatar(profile);
  }).catch(()=>{});
}
function clearMyProfile() {
  ++profilePhotoVersion;
  byId('profile-menu').hidden=true;
  profileDialog.close();
  currentMyProfile=null;
  profileForm.reset();
  renderProfileAvatar({});
}
profileAvatar.onclick=async()=>{
  const session=operator;
  if(!session)return;
  profileForm.reset();
  profileSave.disabled=true;
  profileStatus.textContent='Loading profile…';
  profileDialog.showModal();
  const request=++profilePhotoVersion;
  try {
    const profile=currentMyProfile||await callBackend('myProfile',session.token);
    if(session!==operator||request!==profilePhotoVersion)return;
    if(!profile?.userId)throw new Error('Deploy the updated Apps Script to use My Profile.');
    currentMyProfile=profile;
    renderProfileAvatar(profile);
    byId('my-profile-user').value=session.loginId||profile.userId;
    for(const key of profileKeys)profileForm.elements[key].value=profile[key]||'';
    draftProfilePhoto=profile.photo||'';
    profileSave.disabled=false;
    profileStatus.textContent='';
  } catch(error) {
    if(session===operator&&request===profilePhotoVersion)profileStatus.textContent=error.message;
  }
};
profileDialog.addEventListener('close',()=>{++profilePhotoVersion;});
async function resizeProfilePhoto(file) {
  const bitmap=await createImageBitmap(file);
  try {
    const canvas=document.createElement('canvas'),context=canvas.getContext('2d');
    const side=Math.min(bitmap.width,bitmap.height);
    for(const size of [96,72,48]){
      canvas.width=canvas.height=size;
      context.fillStyle='#fff';
      context.fillRect(0,0,size,size);
      context.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,size,size);
      const image=canvas.toDataURL('image/jpeg',.76);
      if(image.length<=6000)return image;
    }
  } finally {bitmap.close();}
  throw new Error('Choose a smaller photo.');
}
profilePhotoInput.onchange=async()=>{
  const [file]=profilePhotoInput.files;
  if(!file||!currentMyProfile)return;
  const version=++profilePhotoVersion;
  profileSave.disabled=true;
  try {
    if(file.size>10*1024*1024)throw new Error('Choose a photo under 10 MB.');
    const photo=await resizeProfilePhoto(file);
    if(version!==profilePhotoVersion)return;
    draftProfilePhoto=photo;
    profileStatus.textContent='Photo ready to save.';
  } catch(error) {
    if(version===profilePhotoVersion)profileStatus.textContent=error.message;
  } finally {
    if(version===profilePhotoVersion)profileSave.disabled=false;
  }
};
byId('remove-profile-photo').onclick=()=>{
  if(!currentMyProfile||profileSave.disabled)return;
  ++profilePhotoVersion;
  draftProfilePhoto='';
  profilePhotoInput.value='';
  profileStatus.textContent='Select Save photo to confirm removal.';
};
profileForm.onsubmit=async event=>{
  event.preventDefault();
  const session=operator,version=profilePhotoVersion;
  if(!session||profileSave.disabled)return;
  profileSave.disabled=true;
  try {
    const profile=await callBackend('myProfile',session.token,{photo:draftProfilePhoto});
    if(session!==operator)return;
    currentMyProfile=profile;
    renderProfileAvatar(profile);
    if(version===profilePhotoVersion)profileStatus.textContent=draftProfilePhoto?'Photo saved.':'Photo removed.';
  } catch(error) {
    if(session===operator&&version===profilePhotoVersion)profileStatus.textContent=error.message;
  } finally {
    if(session===operator&&version===profilePhotoVersion)profileSave.disabled=false;
  }
};

// Admin-only account management. Data stays in this authenticated document;
// no credential hash, saved password or session token is ever rendered.
const accountDashboard=byId('account-dashboard');
const accountDashboardEdit=byId('account-dashboard-edit-form');
const accountDashboardPassword=byId('account-dashboard-password-form');
const accountDashboardMessage=byId('account-dashboard-message');
const accountDashboardSearch=byId('account-dashboard-search');
const accountDashboardRole=byId('account-dashboard-role');
const accountDashboardStatus=byId('account-dashboard-status');
const accountDashboardSize=byId('account-dashboard-size');
const accountDashboardColumns=[
  ['loginId','Login User ID'],['fullName','Full name'],['email','Email'],['phone','Contact'],
  ['role','Role'],['status','Status'],['designation','Designation'],['station','Work station'],
  ['supervisorName','Supervisor'],['supervisorPhone','Supervisor contact']
];
let dashboardAccounts=[],dashboardRoles=[],dashboardPage=1,dashboardGeneration=0,dashboardBusy=false,dashboardTarget=null,dashboardMode='',dashboardDirty=false,dashboardFacet=null;
const dashboardFilters=new Map();
let dashboardVerification={email:false,authenticator:false};
function dashboardRenderVerification(){
  byId('account-authenticator-state').textContent=dashboardVerification.authenticator?'Google Authenticator is active. Email OTP remains available when configured.':'Google Authenticator is not enrolled. Set it up using the designated Gmail verification.';
  byId('account-authenticator-setup').textContent=dashboardVerification.authenticator?'Replace Google Authenticator':'Set up Google Authenticator';
  byId('account-authenticator-setup').disabled=dashboardBusy||!dashboardVerification.email;
}
const dashboardLogin=row=>String(row.loginId||row.userId);
const dashboardValue=(row,key)=>key==='loginId'?dashboardLogin(row):key==='role'?String(row.role||''):
  key==='status'?(row.enabled===true?'Active':'Inactive'):String(row.profile?.[key]||'');
const dashboardRoleLabel=role=>dashboardRoles.find(r=>r.value===role)?.label||
  dashboardAccounts.find(r=>r.role===role)?.roleLabel||role||'Unassigned';
const dashboardLabel=(key,value)=>key==='role'?dashboardRoleLabel(value):value||'Not specified';
const dashboardCurrent=id=>dashboardAccounts.find(row=>row.userId===id);
const dashboardButton=(text,action,disabled=false,danger=false)=>{
  const b=node('button',text,'button'+(danger?' access-danger':''));b.type='button';b.disabled=disabled;b.onclick=action;return b;
};
const dashboardAllowed=()=>operator?.canManageRecords===true&&accountDashboard.open===true;
function dashboardCloseEditor(force=false){
  if(!force&&dashboardDirty&&!confirm('Discard unsaved account changes?'))return false;
  dashboardTarget=null;dashboardMode='';dashboardDirty=false;
  byId('account-dashboard-edit').hidden=true;byId('account-dashboard-password').hidden=true;
  byId('account-dashboard-remove-panel').hidden=true;
  accountDashboardEdit.reset();accountDashboardPassword.reset();
  byId('account-dashboard-remove-confirm').value='';
  byId('account-dashboard-remove-final').disabled=true;
  return true;
}
function dashboardCloseFacet(){
  dashboardFacet=null;byId('account-dashboard-facet').hidden=true;
  byId('account-dashboard-facet-options').replaceChildren();byId('account-dashboard-facet-search').value='';
}
function dashboardWipe(){
  ++dashboardGeneration;
  dashboardAccounts=[];dashboardRoles=[];dashboardFilters.clear();
  dashboardPage=1;dashboardBusy=false;dashboardVerification={email:false,authenticator:false};dashboardRenderVerification();dashboardCloseEditor(true);dashboardCloseFacet();
  for(const id of ['account-dashboard-stats','account-dashboard-roles','account-dashboard-head','account-dashboard-rows','account-dashboard-filter-chips'])byId(id).replaceChildren();
  accountDashboardSearch.value='';accountDashboardStatus.value='';accountDashboardSize.value='20';
  accountDashboardRole.replaceChildren(new Option('All roles',''));
  byId('account-dashboard-updated').textContent='';byId('account-dashboard-range').textContent='';
  accountDashboardMessage.textContent='';
}
function dashboardFiltered(){
  const search=accountDashboardSearch.value.trim().toLowerCase(),role=accountDashboardRole.value,status=accountDashboardStatus.value;
  return dashboardAccounts.filter(row=>
    (!role||row.role===role)&&(!status||dashboardValue(row,'status')===status)&&
    [...dashboardFilters].every(([key,values])=>values.has(dashboardValue(row,key)))&&
    (!search||[row.userId,dashboardLogin(row),row.role,row.roleLabel,...Object.values(row.profile||{}),dashboardValue(row,'status')]
      .some(value=>String(value||'').toLowerCase().includes(search))));
}
function dashboardSyncRoleSelect(){
  const preferred=accountDashboardRole.value;
  const roles=new Set([...dashboardRoles.map(r=>r.value),...dashboardAccounts.map(r=>r.role)]);
  accountDashboardRole.replaceChildren(new Option('All roles',''),...[...roles].filter(Boolean).sort((a,b)=>dashboardRoleLabel(a).localeCompare(dashboardRoleLabel(b))).map(role=>new Option(dashboardRoleLabel(role),role)));
  if(roles.has(preferred))accountDashboardRole.value=preferred;
}
function dashboardRenderStats(){
  const active=dashboardAccounts.filter(a=>a.enabled===true).length;
  const groups=new Map(dashboardRoles.map(r=>[r.value,{role:r.value,total:0,active:0}]));
  for(const row of dashboardAccounts){
    const key=row.role||'';
    if(!groups.has(key))groups.set(key,{role:key,total:0,active:0});
    const group=groups.get(key);group.total++;if(row.enabled===true)group.active++;
  }
  const metrics=[['Total accounts',dashboardAccounts.length],['Active (enabled)',active],['Inactive (disabled)',dashboardAccounts.length-active],['Roles with accounts',[...groups.values()].filter(g=>g.total>0).length]];
  byId('account-dashboard-stats').replaceChildren(...metrics.map(([label,count])=>{
    const card=node('div',null,'account-dashboard-metric');card.append(node('span',label),node('strong',String(count)));return card;
  }));
  byId('account-dashboard-roles').replaceChildren(...[...groups.values()].filter(g=>g.role)
    .sort((a,b)=>b.total-a.total||dashboardRoleLabel(a.role).localeCompare(dashboardRoleLabel(b.role))).map(g=>{
      const card=dashboardButton('',()=>{
        accountDashboardRole.value=accountDashboardRole.value===g.role?'':g.role;dashboardPage=1;dashboardRender();
      },dashboardBusy);
      card.className='account-dashboard-role-card';card.setAttribute('aria-pressed',String(accountDashboardRole.value===g.role));
      const bar=node('span',null,'account-dashboard-role-bar'),fill=node('i');fill.style.width=(g.total?100*g.active/g.total:0)+'%';bar.append(fill);
      card.append(node('strong',dashboardRoleLabel(g.role)),bar,node('small',g.total+' total · '+g.active+' active · '+(g.total-g.active)+' inactive'));return card;
    }));
}
function dashboardRenderChips(){
  byId('account-dashboard-filter-chips').replaceChildren(...[...dashboardFilters].map(([key,values])=>
    dashboardButton(accountDashboardColumns.find(c=>c[0]===key)[1]+': '+values.size+' selected ×',()=>{
      dashboardFilters.delete(key);dashboardPage=1;dashboardRender();
    },dashboardBusy)));
}
function dashboardRender(){
  dashboardRenderStats();dashboardRenderChips();
  const filtered=dashboardFiltered(),size=Number(accountDashboardSize.value)||20,pages=Math.max(1,Math.ceil(filtered.length/size));
  dashboardPage=Math.max(1,Math.min(dashboardPage,pages));
  const start=(dashboardPage-1)*size,rows=filtered.slice(start,start+size);
  const header=node('tr');
  for(const [key,label] of accountDashboardColumns){
    const th=node('th');th.scope='col';
    const button=dashboardButton(label+' ▾',()=>dashboardOpenFacet(key),dashboardBusy);
    button.className='account-dashboard-column-filter';
    button.setAttribute('aria-label','Filter '+label);
    button.setAttribute('aria-pressed',String(dashboardFilters.has(key)));
    th.append(button);header.append(th);
  }
  for(const label of ['Password','Actions']){const th=node('th',label);th.scope='col';header.append(th);}
  byId('account-dashboard-head').replaceChildren(header);
  byId('account-dashboard-rows').replaceChildren(...rows.map(row=>{
    const tr=node('tr');tr.dataset.accountId=row.userId;
    for(const [key] of accountDashboardColumns){
      const td=node('td'),value=dashboardValue(row,key);
      if(key==='status'){
        td.append(node('span',value,'account-dashboard-badge'+(row.enabled===true?'':' inactive')));
        const toggle=dashboardButton(row.enabled===true?'Disable':'Enable',()=>dashboardToggleEnabled(row),dashboardBusy||row.editable!==true);
        toggle.classList.add('account-dashboard-status-toggle');
        if(row.editable!==true)toggle.title=row.reason||'Protected account.';
        td.append(toggle);
      }
      else td.textContent=dashboardLabel(key,value);
      if(key==='loginId'&&dashboardLogin(row)!==row.userId)td.append(node('small','Audit ID: '+row.userId));
      tr.append(td);
    }
    const password=node('td');password.append(node('span','Protected'),node('small','Not viewable'));
    const actions=node('td');const group=node('div',null,'account-dashboard-row-actions');
    const edit=dashboardButton('Edit',()=>dashboardOpenEdit(row),dashboardBusy||row.editable!==true);
    const reset=dashboardButton('Reset password',()=>dashboardOpenPassword(row),dashboardBusy||row.passwordResettable!==true);
    const remove=dashboardButton('Remove',()=>dashboardOpenRemove(row),dashboardBusy||row.removable!==true,true);
    for(const b of [edit,reset,remove])if(b.disabled&&!dashboardBusy)b.title=row.reason||'This account is protected.';
    if(privilegedRole(row.role)&&row.editable===true)group.append(node('small','OTP required'));
    group.append(edit,reset,remove);actions.append(group);tr.append(password,actions);return tr;
  }));
  if(!rows.length){const tr=node('tr'),td=node('td','No matching accounts.');td.colSpan=accountDashboardColumns.length+2;tr.append(td);byId('account-dashboard-rows').append(tr);}
  byId('account-dashboard-range').textContent=filtered.length?
    (start+1)+'–'+(start+rows.length)+' of '+filtered.length+' matching · '+dashboardAccounts.length+' total · Page '+dashboardPage+' of '+pages:
    '0 matching · '+dashboardAccounts.length+' total';
  byId('account-dashboard-prev').disabled=dashboardBusy||dashboardPage<=1;
  byId('account-dashboard-next').disabled=dashboardBusy||dashboardPage>=pages;
}
function dashboardFacetValues(key){
  return [...new Set(dashboardAccounts.map(row=>dashboardValue(row,key)))].sort((a,b)=>dashboardLabel(key,a).localeCompare(dashboardLabel(key,b)));
}
function dashboardRenderFacet(){
  if(!dashboardFacet)return;
  const {key,selected}=dashboardFacet,term=byId('account-dashboard-facet-search').value.trim().toLowerCase();
  const values=dashboardFacetValues(key).filter(value=>dashboardLabel(key,value).toLowerCase().includes(term)||value.toLowerCase().includes(term));
  const count=values.filter(v=>selected.has(v)).length,master=byId('account-dashboard-facet-all');
  master.checked=values.length>0&&count===values.length;master.indeterminate=count>0&&count<values.length;master.disabled=!values.length||dashboardBusy;
  byId('account-dashboard-facet-options').replaceChildren(...values.map(value=>{
    const label=node('label'),input=node('input');input.type='checkbox';input.checked=selected.has(value);input.disabled=dashboardBusy;
    input.onchange=()=>{if(input.checked)selected.add(value);else selected.delete(value);const n=values.filter(v=>selected.has(v)).length;master.checked=n===values.length;master.indeterminate=n>0&&n<values.length;};
    label.append(input,node('span',dashboardLabel(key,value)));return label;
  }));
  master.onchange=()=>{for(const value of values){if(master.checked)selected.add(value);else selected.delete(value);}dashboardRenderFacet();};
}
function dashboardOpenFacet(key){
  if(!dashboardAllowed()||dashboardBusy)return;
  dashboardFacet={key,selected:new Set(dashboardFilters.get(key)||dashboardFacetValues(key))};
  byId('account-dashboard-facet-title').textContent='Filter: '+accountDashboardColumns.find(c=>c[0]===key)[1];
  byId('account-dashboard-facet-search').value='';
  byId('account-dashboard-facet').hidden=false;dashboardRenderFacet();byId('account-dashboard-facet-search').focus();
}
byId('account-dashboard-facet-search').oninput=dashboardRenderFacet;
byId('account-dashboard-facet-close').onclick=dashboardCloseFacet;
byId('account-dashboard-facet-apply').onclick=()=>{
  if(!dashboardFacet||dashboardBusy)return;
  const {key,selected}=dashboardFacet,values=dashboardFacetValues(key);
  if(values.every(value=>selected.has(value)))dashboardFilters.delete(key);else dashboardFilters.set(key,new Set(selected));
  dashboardCloseFacet();dashboardPage=1;dashboardRender();
};
byId('account-dashboard-facet-clear').onclick=()=>{if(dashboardFacet)dashboardFilters.delete(dashboardFacet.key);dashboardCloseFacet();dashboardPage=1;dashboardRender();};
function dashboardSetBusy(busy){
  dashboardBusy=busy;dashboardRenderVerification();
  for(const id of ['account-dashboard-refresh','account-dashboard-create','account-dashboard-live','account-dashboard-clear','account-dashboard-facet-apply','account-dashboard-facet-clear','account-dashboard-search','account-dashboard-role','account-dashboard-status','account-dashboard-size','account-dashboard-remove-confirm','account-dashboard-remove-cancel'])byId(id).disabled=busy;
  for(const form of [accountDashboardEdit,accountDashboardPassword]){
    for(const control of form.querySelectorAll('input,select,button'))control.disabled=busy;
  }
  byId('account-dashboard-remove-final').disabled=busy||dashboardMode!=='remove'||byId('account-dashboard-remove-confirm').value!==dashboardLogin(dashboardTarget||{});
  dashboardRender();
}
async function dashboardLoad(message=''){
  const session=operator,generation=++dashboardGeneration;
  if(!dashboardAllowed())return;
  dashboardSetBusy(true);
  accountDashboardMessage.textContent=message||'Loading account directory…';
  try{
    const catalog=await callBackend('accountManagementList',session.token);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    if(!Array.isArray(catalog?.accounts)||!Array.isArray(catalog?.roles))throw Error('Deploy the latest Main Dataverse Apps Script to enable the account dashboard.');
    dashboardAccounts=catalog.accounts.filter(row=>typeof row.userId==='string');
    dashboardRoles=catalog.roles.filter(role=>typeof role.value==='string');
    dashboardVerification={email:catalog.verification?.email===true,authenticator:catalog.verification?.authenticator===true};dashboardRenderVerification();
    dashboardSyncRoleSelect();
    byId('account-dashboard-updated').textContent='Updated '+new Date().toLocaleString('en-GB',{timeZone:'Asia/Dhaka'});
    accountDashboardMessage.textContent=message||'';
  }catch(error){
    if(session===operator&&generation===dashboardGeneration&&dashboardAllowed()){
      dashboardAccounts=[];dashboardRoles=[];dashboardSyncRoleSelect();accountDashboardMessage.textContent=(message?message+' ':'')+'Account list unavailable: '+error.message+'. Deploy the latest Apps Script if the feature is unavailable.';
    }
  }finally{
    if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())dashboardSetBusy(false);
  }
}
byId('account-authenticator-setup').onclick=async()=>{
  if(dashboardBusy||!dashboardAllowed()||!dashboardVerification.email||!dashboardCloseEditor())return;
  if(dashboardVerification.authenticator&&!confirm('Replace the registered security phone? The previous code will stop working only after the new phone is verified.'))return;
  const session=operator,generation=dashboardGeneration;
  dashboardSetBusy(true);accountDashboardMessage.textContent='Requesting email verification for phone setup…';
  try{
    const otp=await administratorOtp(session,'totp-setup',session.userId,'',true);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const setup=await callBackend('beginAdminTotpSetup',session.token,otp);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const result=await administratorTotpEnroll(session,setup);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    if(result?.enabled!==true)throw Error('Activation could not be confirmed.');
    await dashboardLoad('Google Authenticator is active. Choose it or email OTP for future administrator changes.');
  }catch(error){if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())accountDashboardMessage.textContent=error.message;}
  finally{if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())dashboardSetBusy(false);}
};
function openAccountDashboard(){
  if(!operator?.canManageRecords)return;
  dashboardWipe();accountDashboard.showModal();dashboardLoad();
}
byId('open-account-dashboard').onclick=openAccountDashboard;
byId('account-dashboard-from-creator').onclick=()=>{accountDialog.close();openAccountDashboard();};
byId('account-dashboard-create').onclick=()=>{if(!dashboardBusy&&dashboardCloseEditor()){accountDashboard.close();byId('open-account-creator').click();}};
byId('account-dashboard-live').onclick=()=>{if(!dashboardBusy&&dashboardCloseEditor()){accountDashboard.close();byId('open-live-audit').click();}};
accountDashboard.addEventListener('close',dashboardWipe);
accountDashboardSearch.oninput=()=>{dashboardPage=1;dashboardRender();};
accountDashboardRole.onchange=accountDashboardStatus.onchange=accountDashboardSize.onchange=()=>{dashboardPage=1;dashboardRender();};
byId('account-dashboard-clear').onclick=()=>{dashboardFilters.clear();accountDashboardSearch.value='';accountDashboardRole.value='';accountDashboardStatus.value='';dashboardCloseFacet();dashboardPage=1;dashboardRender();};
byId('account-dashboard-prev').onclick=()=>{dashboardPage--;dashboardRender();};
byId('account-dashboard-next').onclick=()=>{dashboardPage++;dashboardRender();};
byId('account-dashboard-refresh').onclick=()=>{if(!dashboardBusy&&dashboardCloseEditor())dashboardLoad();};
function dashboardBegin(row,mode){
  if(!dashboardAllowed()||dashboardBusy||!dashboardCloseEditor())return false;
  dashboardCloseFacet();dashboardTarget=dashboardCurrent(row.userId);if(!dashboardTarget)return false;
  dashboardMode=mode;accountDashboardMessage.textContent='';return true;
}

async function dashboardToggleEnabled(row){
  // Temporary disable is independent of profile editing, including legacy
  // accounts with incomplete profiles. It never removes the password or role.
  if(!dashboardAllowed()||dashboardBusy||row.editable!==true||!dashboardCloseEditor())return;
  const session=operator,current=dashboardCurrent(row.userId),generation=dashboardGeneration;
  if(!current||current.editable!==true)return;
  const enabled=current.enabled!==true,login=dashboardLogin(current);
  if(!confirm(enabled?'Enable '+login+' again? The existing credentials and assigned role will become usable.':
    'Temporarily disable '+login+'? Sign-in and central sessions will be revoked, but the account, password credential, role and records will be retained. You can enable it later.'))return;
  dashboardSetBusy(true);accountDashboardMessage.textContent=enabled?'Enabling account…':'Disabling account…';
  try{
    let otp;if(privilegedRole(current.role))otp=await administratorOtp(session,'update',current.userId,current.revision);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const result=await callBackend('updateManagedAccount',session.token,current.userId,{enabled,expectedRevision:current.revision},otp);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const updated=result?.account||result;
    if(updated?.userId!==current.userId||updated.enabled!==enabled)throw Error('Status change could not be confirmed. Refresh before retrying.');
    if(current.userId===session.userId&&!enabled){endSession('Your account was disabled. Sign-in is no longer available.');return;}
    dashboardAccounts=dashboardAccounts.map(a=>a.userId===current.userId?updated:a);
    accountDashboardMessage.textContent=enabled?'Account '+login+' enabled again.':
      'Account '+login+' temporarily disabled. Central sessions revoked; credentials, role and historical records retained. Previously issued separate bridge sessions may last until expiry.';
  }catch(error){if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())accountDashboardMessage.textContent='Status change not confirmed: '+error.message;}
  finally{if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())dashboardSetBusy(false);}
}

function dashboardOpenEdit(row){
  if(row.editable!==true||!dashboardBegin(row,'edit'))return;
  const edit=dashboardTarget,form=accountDashboardEdit.elements;
  form.loginId.value=dashboardLogin(edit);
  const options=[...dashboardRoles];
  if(!options.some(r=>r.value===edit.role))options.unshift({value:edit.role,label:edit.roleLabel||edit.role});
  form.role.replaceChildren(...options.map(r=>new Option(r.label,r.value)));
  form.role.value=edit.role;form.enabled.checked=edit.enabled===true;
  for(const key of profileKeys)form[key].value=edit.profile?.[key]||'';
  byId('account-dashboard-edit-context').textContent='Editing '+dashboardLogin(edit)+' · Audit ID '+edit.userId;
  byId('account-dashboard-edit').hidden=false;form.loginId.focus();
}
accountDashboardEdit.addEventListener('input',()=>{dashboardDirty=true;});
byId('account-dashboard-edit-cancel').onclick=()=>dashboardCloseEditor();
accountDashboardEdit.onsubmit=async event=>{
  event.preventDefault();const session=operator,row=dashboardTarget,generation=dashboardGeneration;
  if(!dashboardAllowed()||dashboardBusy||dashboardMode!=='edit'||row?.editable!==true)return;
  const form=accountDashboardEdit.elements,profile=Object.fromEntries(profileKeys.map(key=>[key,form[key].value.trim()]));
  const input={loginId:form.loginId.value.trim().toLowerCase(),role:form.role.value,enabled:form.enabled.checked,profile,expectedRevision:row.revision};
  const accessChanged=input.loginId!==dashboardLogin(row)||input.role!==row.role||input.enabled!==row.enabled;
  if(accessChanged&&!confirm('Apply login ID, role or access-status changes? Current central sessions for this account will be revoked.'))return;
  dashboardSetBusy(true);accountDashboardMessage.textContent='Saving account changes…';
  try{
    let otp;if(privilegedRole(row.role)||privilegedRole(input.role))otp=await administratorOtp(session,'update',row.userId,row.revision);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const result=await callBackend('updateManagedAccount',session.token,row.userId,input,otp);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const updated=result?.account||result;
    if(updated?.userId!==row.userId||!updated.profile)throw Error('The change could not be confirmed. Refresh before retrying.');
    if(row.userId===session.userId&&accessChanged){endSession('Account updated. Sign in again using your current credentials.');return;}
    dashboardAccounts=dashboardAccounts.map(account=>account.userId===row.userId?updated:account);
    dashboardCloseEditor(true);dashboardSyncRoleSelect();
    accountDashboardMessage.textContent='Account updated: '+dashboardLogin(updated)+'.'+(accessChanged?' Central sessions revoked. Separately issued legacy bridge sessions may continue until expiry.':'');
  }catch(error){if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())accountDashboardMessage.textContent='Update not confirmed: '+error.message;}
  finally{if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())dashboardSetBusy(false);}
};
function dashboardOpenPassword(row){
  if(row.passwordResettable!==true||!dashboardBegin(row,'password'))return;
  byId('account-dashboard-password-context').textContent='Reset password for '+dashboardLogin(dashboardTarget)+'. Use a strong, unique password.';
  byId('account-dashboard-password').hidden=false;accountDashboardPassword.elements.password.focus();
}
byId('account-dashboard-password-cancel').onclick=()=>dashboardCloseEditor(true);
accountDashboardPassword.onsubmit=async event=>{
  event.preventDefault();const session=operator,row=dashboardTarget,generation=dashboardGeneration;
  if(!dashboardAllowed()||dashboardBusy||dashboardMode!=='password'||row?.passwordResettable!==true)return;
  const form=accountDashboardPassword.elements;
  if(form.password.value!==form.repeat.value){accountDashboardMessage.textContent='The new passwords do not match.';return;}
  if(!confirm('Reset the password for '+dashboardLogin(row)+' and revoke current central sessions?'))return;
  const password=form.password.value;
  dashboardSetBusy(true);accountDashboardMessage.textContent='Resetting password…';
  try{
    let otp;if(privilegedRole(row.role))otp=await administratorOtp(session,'reset',row.userId,row.revision);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const result=await callBackend('resetManagedPassword',session.token,row.userId,password,row.revision,otp);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    if(result?.reset!==true||result.userId!==row.userId)throw Error('Reset could not be confirmed. Refresh before retrying.');
    if(row.userId===session.userId){endSession('Your password was reset. Sign in again.');return;}
    dashboardCloseEditor(true);
    await dashboardLoad('Password reset for '+dashboardLogin(row)+'. Central sessions revoked. Separate legacy bridge sessions expire within their existing time limit.');
  }catch(error){if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())accountDashboardMessage.textContent='Reset not confirmed: '+error.message;}
  finally{
    if(session===operator&&generation===dashboardGeneration&&dashboardAllowed()){accountDashboardPassword.reset();dashboardSetBusy(false);}
  }
};
function dashboardOpenRemove(row){
  if(row.removable!==true||!dashboardBegin(row,'remove'))return;
  byId('account-dashboard-remove-context').textContent='Remove '+dashboardLogin(dashboardTarget)+' permanently? Existing clinical, staff and historical records will remain. Sign-in and central sessions will be revoked.';
  byId('account-dashboard-remove-panel').hidden=false;byId('account-dashboard-remove-confirm').focus();
}
byId('account-dashboard-remove-cancel').onclick=()=>dashboardCloseEditor(true);
byId('account-dashboard-remove-confirm').oninput=()=>{byId('account-dashboard-remove-final').disabled=dashboardBusy||dashboardMode!=='remove'||byId('account-dashboard-remove-confirm').value!==dashboardLogin(dashboardTarget||{});};
byId('account-dashboard-remove-final').onclick=async()=>{
  const session=operator,row=dashboardTarget,generation=dashboardGeneration;
  if(!dashboardAllowed()||dashboardBusy||dashboardMode!=='remove'||row?.removable!==true||byId('account-dashboard-remove-confirm').value!==dashboardLogin(row))return;
  dashboardSetBusy(true);accountDashboardMessage.textContent='Removing account…';
  try{
    let otp;if(privilegedRole(row.role))otp=await administratorOtp(session,'remove',row.userId,row.revision);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const result=await callBackend('removeAccount',session.token,row.userId,row.revision,otp);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    if(result?.removed!==true||result.userId!==row.userId)throw Error('Removal could not be confirmed. Refresh before retrying.');
    if(row.userId===session.userId){endSession('Your account was permanently removed.');return;}
    dashboardAccounts=dashboardAccounts.filter(account=>account.userId!==row.userId);
    dashboardCloseEditor(true);dashboardSyncRoleSelect();
    accountDashboardMessage.textContent='Account '+dashboardLogin(row)+' permanently removed. Records retained; any pre-issued separate bridge sessions expire within their current limit.';
  }catch(error){if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())accountDashboardMessage.textContent='Removal not confirmed: '+error.message;}
  finally{if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())dashboardSetBusy(false);}
};

// Only coarse workspace context and allowlisted clinical field IDs are sent.
// Never read an input's value, selected option, patient ID, clipboard or screen.
(()=>{
  const dialog=byId('live-audit-dialog');
  if(!dialog)return;
  let lastActivity=Date.now(),lastPulse=0,pulseBusy=false,lastOperator=null,presenceBusy=false,eventBusy=false,version=0;
  let presenceRows=[],eventRows=[],next=null,selectionPresence=null,selectionEvent=null,historyRequest=0,latestEvents=true;
  const touch=()=>{lastActivity=Date.now();};
  for(const event of ['focusin','input','pointerdown'])document.addEventListener(event,touch,true);
  const isOpen=id=>Boolean(byId(id)?.open);
  function context(){
    let area='workspace',tab='',field='';
    const adminDialogs={'live-audit-dialog':'audit','account-dashboard':'account','account-creator':'accountCreator','role-creator':'role',
      'sheet-connector':'connections','my-profile':'profile','edits-dialog':'editRequests','clinical-dashboard':'quality'};
    const visibleAdmin=Object.entries(adminDialogs).find(([id])=>isOpen(id));
    if(visibleAdmin)area=visibleAdmin[1];
    else if(isOpen('training-dialog'))area=byId('training-dialog-title')?.textContent==='Form Creator'?'forms':'training';
    else if(currentSection==='guide')area='guide';
    else if(currentSection==='workspace'&&active){
      area=isOpen('record-dialog')?'records':!byId('bulk-panel')?.hidden?'bulk':'clinical';
      tab=active.tab;
      // IDs only; never read any value. A derived/calculated field has no active typing.
      const focus=document.activeElement;
      if(['clinical','bulk'].includes(area)&&operator?.permissions?.[tab]?.write&&!focus?.disabled&&!focus?.readOnly) {
        const candidate=area==='clinical'&&focus?.closest('#record-form')?focus.id:
          area==='bulk'&&isOpen('bulk-editor')&&focus?.closest('#bulk-fields')?focus.name:'';
        if(candidate&&fieldsFor(active).some(f=>f.id===candidate))field=candidate;
      }
    }
    const activity=Date.now()-lastActivity>=30000?'idle':field||saving?'working':'viewing';
    return {area,tab,field,activity};
  }
  async function pulse(){
    if(!operator||operator.expires<=Date.now()||document.hidden||pulseBusy)return;
    const session=operator,now=Date.now();
    if(lastOperator!==session){lastOperator=session;lastPulse=0;lastActivity=now;}
    if(now-lastPulse<12000)return;
    pulseBusy=true;lastPulse=now;
    try{await callBackend('livePresence',session.token,context());}catch{}finally{pulseBusy=false;}
  }
  setInterval(pulse,15000);setTimeout(pulse,3000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){touch();pulse();}});
  const stamp=iso=>iso?new Date(iso).toLocaleString('en-GB',{timeZone:'Asia/Dhaka',dateStyle:'medium',timeStyle:'medium'}):'—';
  const normalized=value=>String(value??'').toLocaleLowerCase();
  const matched=(search,values)=>normalized(values.join(' ')).includes(normalized(search));
  function empty(tbody,columns,message){
    const tr=node('tr'),td=node('td',message);td.colSpan=columns;tr.append(td);tbody.replaceChildren(tr);
  }
  function detail(list,entries) {
    list.replaceChildren();
    for(const [title,value] of entries)list.append(node('dt',title),node('dd',String(value||'—')));
  }
  function renderPresence(){
    const body=byId('live-presence-rows');
    const query=byId('live-presence-search').value.trim();
    const rows=presenceRows.filter(r=>matched(query,[r.userId,r.loginId,r.name,r.role,r.area,r.register,r.field,r.activity]));
    byId('live-online-count').textContent=String(presenceRows.length);
    const working=presenceRows.filter(r=>r.activity==='working').length;
    byId('live-working-count').textContent=String(working);
    byId('live-idle-count').textContent=String(presenceRows.length-working);
    if(!rows.length)empty(body,5,'No matching recent heartbeats.');
    else body.replaceChildren(...rows.map(r=>{
      const tr=node('tr'),account=node('td'),button=node('button',r.name||r.loginId||r.userId,'button');
      button.type='button';button.onclick=()=>showPresence(r);account.append(button,node('small',[r.loginId,r.role].filter(Boolean).join(' · ')));
      tr.append(account,node('td',[r.area,r.register].filter(Boolean).join(' · ')),node('td',r.field||'—'),node('td',r.activity),node('td',stamp(r.lastSeen)));
      return tr;
    }));
    if(selectionPresence){
      const fresh=presenceRows.find(r=>r.userId===selectionPresence);
      if(fresh)showPresence(fresh);
      else detail(byId('live-presence-detail-list'),[['Account',selectionPresence],['Status','No recent heartbeat.']]);
    }
  }
  function showPresence(row){
    selectionPresence=row.userId;byId('live-presence-detail').hidden=false;
    detail(byId('live-presence-detail-list'),[['Account',row.name||row.loginId],['Login ID',row.loginId],['Audit ID',row.userId],
      ['Role',row.role],['Workspace',row.area],['Register',row.register],['Focused field',row.field],
      ['Activity',row.activity],['Last heartbeat (Dhaka)',stamp(row.lastSeen)]]);
  }
  async function refreshPresence(){
    if(!dialog.open||document.hidden||!operator?.canManageRecords||presenceBusy)return;
    const session=operator,v=version;presenceBusy=true;
    try{
      const data=await callBackend('livePresenceList',session.token);
      if(v!==version||session!==operator||!dialog.open)return;
      presenceRows=data.rows||[];renderPresence();
      byId('live-presence-status').textContent='Updated '+stamp(data.asOf)+' (Dhaka)';
    }catch(error){
      if(v===version){presenceRows=[];renderPresence();byId('live-presence-status').textContent=error.message||'Live activity unavailable. Deploy updated Code.gs.';}
    }finally{if(v===version)presenceBusy=false;}
  }
  function renderEvents(){
    const body=byId('live-event-rows'),query=byId('live-event-search').value.trim();
    const rows=eventRows.filter(r=>matched(query,[r.userId,r.action,r.register,r.target,(r.fields||[]).join(' ')]));
    if(!rows.length)empty(body,6,'No matching events.');
    else body.replaceChildren(...rows.map(r=>{
      const tr=node('tr'),button=node('button','Details','button'),last=node('td');
      button.type='button';button.onclick=()=>showEvent(r);last.append(button);
      tr.append(node('td',stamp(r.at)),node('td',r.userId),node('td',r.action),node('td',r.register||r.target||'—'),node('td',String(r.count)),last);
      return tr;
    }));
    byId('live-event-older').disabled=!next;
  }
  async function refreshEvents(older=false){
    if(!dialog.open||document.hidden||!operator?.canManageRecords||eventBusy||older&&!next)return;
    const session=operator,v=version;eventBusy=true;
    try{
      const data=await callBackend('liveAuditEvents',session.token,older?next:null);
      if(v!==version||session!==operator||!dialog.open)return;
      eventRows=data.rows||[];next=data.next;latestEvents=!older;renderEvents();
      byId('live-event-status').textContent=(data.initialized?'Loaded '+eventRows.length+' events.':'No committed activity logged yet.')+
        (data.failureAt?' Warning: supplemental log write failed at '+stamp(data.failureAt)+'. Original clinical records/history are retained.':'');
    }catch(error){
      if(v===version){eventRows=[];next=null;renderEvents();byId('live-event-status').textContent=error.message||'Audit unavailable.';}
    }finally{if(v===version)eventBusy=false;}
  }
  function showEvent(row){
    selectionEvent=row;++historyRequest;
    byId('live-event-detail').hidden=false;
    byId('live-event-history').replaceChildren();
    detail(byId('live-event-detail-list'),[['Time (Dhaka)',stamp(row.at)],['Actor (audit ID)',row.userId],['Action',row.action],
      ['Register',row.register],['Target account/role',row.target],['Records',row.count],
      ['Changed field names',(row.fields||[]).join(', ')||'—'],['Receipt scope',row.restricted?'Confidential: receipt details omitted':'Authorized record references only']]);
    const controls=byId('live-event-receipts');controls.replaceChildren();
    if(!row.restricted&&row.receipts?.length){
      const label=node('label','Committed receipt','field'),select=node('select');
      for(const receipt of row.receipts)select.add(new Option(receipt,receipt));
      label.append(select);controls.append(label);
      if(row.tab){
        const button=node('button','View current saved record','button');button.type='button';
        button.onclick=()=>showSaved(row,select.value,button);controls.append(button);
      }
      if(row.action==='record edited'&&row.tab){
        const button=node('button','Open authorized committed edit history','button');button.type='button';
        button.onclick=()=>showHistory(row,select.value,button);controls.append(button);
      }
    }
  }
  async function showSaved(row,receipt,button){
    if(row!==selectionEvent||row.restricted||!operator?.canManageRecords)return;
    const v=++historyRequest,session=operator,output=byId('live-event-history');button.disabled=true;
    output.textContent='Loading saved record…';
    try {
      const data=await callBackend('liveAuditRecordDetail',session.token,row.tab,receipt);
      if(v!==historyRequest||session!==operator||row!==selectionEvent||!dialog.open)return;
      output.replaceChildren(node('p','Current committed record as of '+stamp(data.asOf)+'. It may have changed since this audit event. These values are protected clinical information.'));
      const list=node('dl');
      detail(list,(data.fields||[]).map(field=>[field.label,field.value]));output.append(list);
    }catch(error){if(v===historyRequest)output.textContent=error.message||'Saved record unavailable.';}
    finally{button.disabled=false;}
  }
  async function showHistory(row,receipt,button){
    if(row!==selectionEvent||row.restricted||!operator?.canManageRecords)return;
    const v=++historyRequest,session=operator,output=byId('live-event-history');button.disabled=true;
    output.textContent='Loading committed edit history…';
    try {
      const data=await callRegisterBackend(row.tab,'editRecordHistory',session,receipt);
      if(v!==historyRequest||session!==operator||row!==selectionEvent||!dialog.open)return;
      output.replaceChildren(node('p','Saved changes only. These values are protected clinical information.'));
      if(!data.fields?.length)output.append(node('p','No recorded field changes.'));
      for(const field of data.fields||[]){
        const group=node('details'),summary=node('summary',field.label+' · '+field.count+' saved changes');
        group.append(summary);
        for(const change of field.changes||[]){
          const list=node('dl');
          detail(list,[['Editor',change.editor],['Saved at',stamp(change.at)],['Before',change.before],['After',change.after]]);
          group.append(list);
        }output.append(group);
      }
    }catch(error){if(v===historyRequest)output.textContent=error.message||'History unavailable.';}
    finally{button.disabled=false;}
  }
  byId('open-live-audit').onclick=()=>{
    if(!operator?.canManageRecords)return;
    version++;presenceBusy=eventBusy=false;latestEvents=true;dialog.showModal();refreshPresence();refreshEvents();
  };
  dialog.addEventListener('close',()=>{
    version++;historyRequest++;presenceBusy=eventBusy=false;presenceRows=[];eventRows=[];next=null;selectionPresence=selectionEvent=null;
    byId('live-presence-search').value='';byId('live-event-search').value='';
    byId('live-presence-detail').hidden=true;byId('live-event-detail').hidden=true;
    for(const id of ['live-presence-rows','live-presence-detail-list','live-event-rows','live-event-detail-list','live-event-receipts','live-event-history'])byId(id).replaceChildren();
    for(const id of ['live-online-count','live-working-count','live-idle-count','live-presence-status','live-event-status'])byId(id).textContent='—';
    byId('live-event-older').disabled=true;
  });
  byId('live-presence-refresh').onclick=refreshPresence;
  byId('live-presence-search').oninput=renderPresence;
  byId('live-event-search').oninput=renderEvents;
  byId('live-event-refresh').onclick=()=>refreshEvents(false);
  byId('live-event-older').onclick=()=>refreshEvents(true);
  byId('live-presence-detail-close').onclick=()=>{selectionPresence=null;byId('live-presence-detail').hidden=true;byId('live-presence-detail-list').replaceChildren();};
  byId('live-event-detail-close').onclick=()=>{selectionEvent=null;historyRequest++;byId('live-event-detail').hidden=true;for(const id of ['live-event-detail-list','live-event-receipts','live-event-history'])byId(id).replaceChildren();};
  setInterval(refreshPresence,10000);
  setInterval(()=>{if(latestEvents&&!selectionEvent&&!byId('live-event-search').value.trim())refreshEvents(false);},30000);
})();

// Excel copies a quoted TSV stream, including embedded tabs, quotes and line breaks.
function excelSelection(text,columns) {
  if (!text.trim()) throw new Error('Paste the Excel header and data rows.');
  const entries=[];
  let line=1, row=[], value='', quoted=false, closed=false, inputWidth=columns.length;
  const aliases=columns.map(f=>new Map((f.options||[]).flatMap(o=>[[clinicalKey(o.label),o.value],[clinicalKey(o.legacyLabel||o.label),o.value],[clinicalKey(o.value),o.value]])));
  function add(cells) {
    if (line===1) { if(!compatibleEntryHeaders(cells,columns)) throw new Error('Header mismatch. Use this register’s latest template and include the entire header row from A1.'); inputWidth=cells.length; }
    else if(cells.some(Boolean)) {
      if (cells.length!==inputWidth) throw new Error('Excel row '+line+' has missing columns. Include the blank cells at the end.');
      const data={};
      columns.forEach((f,j)=>{
        let raw=cells[j]; if(!raw)return;
        if(f.type==='time' && /^\d:\d{2}$/.test(raw))raw='0'+raw;
        if(f.type==='number' && f.max===100 && /^(\d+)(\.\d+)?\s*%$/.test(raw))raw=raw.slice(0,-1).trim();
        if(f.options)raw=aliases[j].get(clinicalKey(raw))||raw;
        data[f.id]=raw;
      });
      entries.push({id:crypto.randomUUID(),number:line,data,state:'unchecked'});
    }
    line++;
  }
  text = text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  for (let i=0;i<=text.length;i++) {
    const c = text[i];
    if (quoted) {
      if (c==='"' && text[i+1]==='"') { value+='"'; i++; }
      else if (c==='"') { quoted=false; closed=true; }
      else if (c===undefined) throw new Error('Incomplete quoted Excel cell. Copy the selection again.');
      else value+=c;
    } else if (c==='"' && !value && !closed) quoted=true;
    else if (c==='\t' || c==='\n' || c===undefined) {
      row.push(value.trim());
      value=''; closed=false;
      if (row.length>columns.length) throw new Error('Unexpected extra column. Copy only the Entry table.');
      if (c!=='\t') { add(row); row=[]; }
    } else if(closed) throw new Error('Invalid quoted Excel cell in row '+line+'. Copy the selection again.');
    else value+=c;
  }
  if (!entries.length) throw new Error('Include data rows below the header.');
  return entries;
}

const clinicalToday = ()=>dhakaDateFormatter.format(new Date());
const bulkLabels = {all:'All rows',ready:'Ready',error:'Errors',conflict:'ID conflicts',duplicate:'Duplicates',
  review:'Review',saved:'Saved',unchecked:'Unchecked',uncertain:'Check receipt',excluded:'Excluded'};
let batch=null;
const bulkControl = id=>byId('bulk-'+id);
const isFinished = row=>['saved','excluded'].includes(row.state);

function entryMode(bulk) {
  if (!operator || activeEdit || saving || !operator.permissions[active?.tab]?.write) return;
  byId('single-tab').setAttribute('aria-pressed',String(!bulk));
  bulkControl('tab').setAttribute('aria-pressed',String(bulk));
  bulkControl('panel').hidden=!bulk;
  byId('entry-layout').hidden=bulk;
  byId('patient-lookup').hidden=bulk || !patientWorkflowReady;
  if (!bulk) return;
  clearClinicalSaveFeedback();
  if (!batch) {
    batch={session:operator,register:active,columns:entryColumns(active),rows:[],filter:'all',location:draftLocation()+':bulk'};
    loadBatch(batch);
  } else renderBatch(batch);
}

function clearBatchView() {
  batch=null;
  bulkControl('editor').close();
  bulkControl('fields').replaceChildren();
  bulkControl('preview').replaceChildren();
  bulkControl('filters').replaceChildren();
  bulkControl('paste').value='';
  for (const id of ['draft','message','edit-message']) bulkControl(id).textContent='';
  bulkControl('panel').hidden=true;
  bulkControl('progress').hidden=true;
  bulkControl('receipts').hidden=true;
  bulkControl('pager').hidden=true;
}

function renderEntryTools(register,permission,edit) {
  clearBatchView();
  byId('entry-tools').hidden=Boolean(edit) || !permission.write;
  byId('entry-timing').hidden=Boolean(edit) || !permission.write || !byId('entry-timing-summary').textContent;
  byId('single-tab').setAttribute('aria-pressed','true');
  bulkControl('tab').setAttribute('aria-pressed','false');
  byId('offline-template').href=new URL(appsScriptFrame?register.offlineZip:register.offlineTemplate,appsScriptFrame?'https://tech4phd.github.io/dataverse/':location.href).href;
  byId('entry-template').href=new URL(register.template,appsScriptFrame?'https://tech4phd.github.io/dataverse/':location.href).href;
  clearClinicalSaveFeedback();
  byId('save-next').hidden=Boolean(edit);
  byId('save-next').disabled=Boolean(edit)||backendVersion<3;
}

byId('offline-template').onclick=e=>{const url=new URL(e.currentTarget.href);url.searchParams.set('download',Date.now());e.currentTarget.href=url.href;};
byId('single-tab').onclick=()=>entryMode(false);
bulkControl('tab').onclick=()=>entryMode(true);

const BULK_PAGE=100;
let bulkDb=null;
let bulkWrites=Promise.resolve();
function bulkDatabase() {
  if (!bulkDb) bulkDb=new Promise((resolve,reject)=>{
    const request=indexedDB.open('phd-dataverse-bulk-v1',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('drafts');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(new Error('Draft storage blocked.'));
  }).catch(error=>{bulkDb=null;throw error;});
  return bulkDb;
}
async function bulkTransaction(mode,action) {
  const db=await bulkDatabase();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('drafts',mode), store=tx.objectStore('drafts');
    let result;
    tx.oncomplete=()=>resolve(result?.result);
    tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    result=action(store);
  });
}
async function encodeBulk(key,location,data) {
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(location)},key,encoder.encode(JSON.stringify(data)));
  return {iv,data:encrypted};
}
async function decodeBulk(key,location,value) {
  const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:value.iv,additionalData:encoder.encode(location)},key,value.data);
  return JSON.parse(new TextDecoder().decode(bytes));
}
const bulkPageKey=(location,page)=>location+':page:'+page;
function bulkIndex(b) { b.positions=new Map(b.rows.map((r,i)=>[r.id,i])); }
function storeBatch(b,changed=null) {
  if (b!==batch || !draftKey || b.storageBlocked) return Promise.resolve(false);
  const location=b.location,key=draftKey;
  const write=async()=>{
    if(!b.positions)bulkIndex(b);
    const all=!b.persisted || changed===null;
    const pages=all?Array.from({length:Math.ceil(b.rows.length/BULK_PAGE)},(_,i)=>i):[...new Set(changed.map(r=>Math.floor(b.positions.get(r.id)/BULK_PAGE)))];
    // Bound encryption/transaction memory. Manifest and first set of pages are published only after all pages exist.
    for (let i=0;i<pages.length;i+=10) {
      const records=await Promise.all(pages.slice(i,i+10).map(async page=>{
        const k=bulkPageKey(location,page);
        return [k,await encodeBulk(key,k,b.rows.slice(page*BULK_PAGE,(page+1)*BULK_PAGE))];
      }));
      await bulkTransaction('readwrite',store=>{for(const [k,v] of records)store.put(v,k);});
    }
    if(all) {
      const manifest=await encodeBulk(key,location,{headers:b.columns.map(c=>c.header),total:b.rows.length});
      await bulkTransaction('readwrite',store=>store.put(manifest,location));
    }
    b.persisted=true;
    if(b===batch)bulkControl('draft').textContent='Encrypted draft saved on this device';
    return true;
  };
  const job=bulkWrites.then(write).catch(()=>{
    if(b===batch)bulkControl('draft').textContent='Draft storage unavailable. Keep your Excel source. Submission requires reliable receipt storage.';
    return false;
  });
  bulkWrites=job.then(()=>{});
  return job;
}
async function deleteBulkDraft(b) {
  await bulkWrites;
  await bulkTransaction('readwrite',store=>{
    const range=IDBKeyRange.bound(b.location+':page:',b.location+':page:\uffff');
    store.delete(range);store.delete(b.location);
  });
  await removeDraft(b.location);
}
async function loadBatch(b) {
  b.loading=true;bulkControl('legacy').hidden=clinicalEntryReady;renderBatch(b);
  try {
    await draftWrites;await bulkWrites;
    if(b!==batch||!draftKey)return;
    const raw=await bulkTransaction('readonly',store=>store.get(b.location));
    let saved;
    if(raw) {
      const manifest=await decodeBulk(draftKey,b.location,raw);
      if(!Number.isSafeInteger(manifest.total)||manifest.total<0)throw new Error('Invalid manifest.');
      if(!compatibleEntryHeaders(manifest.headers,b.columns))throw new Error('Template changed.');
      const rows=[];
      for(let page=0;page<Math.ceil(manifest.total/BULK_PAGE);page++) {
        if(b!==batch)return;
        const k=bulkPageKey(b.location,page),item=await bulkTransaction('readonly',store=>store.get(k));
        if(!item)throw new Error('Missing draft page.');
        const decoded=await decodeBulk(draftKey,k,item);
        if(!Array.isArray(decoded)||decoded.length!==Math.min(BULK_PAGE,manifest.total-page*BULK_PAGE))throw new Error('Invalid draft page.');
        rows.push(...decoded);
      }
      saved={headers:manifest.headers,rows};b.persisted=true;
    } else {
      const legacy=localStorage.getItem(b.location);
      if(!legacy)return;
      const item=JSON.parse(legacy);
      const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:textToBytes(item.iv),additionalData:encoder.encode(b.location)},draftKey,textToBytes(item.data));
      saved=JSON.parse(new TextDecoder().decode(bytes));
    }
    if(b!==batch)return;
    if(!compatibleEntryHeaders(saved.headers,b.columns)||!Array.isArray(saved.rows))throw new Error('Template changed.');
    b.rows=saved.rows;bulkIndex(b);
    if(b.positions.size!==b.rows.length)throw new Error('Invalid receipt list.');
    // Previously reviewed rows remain reviewable; server rechecks ready rows at commit. Any uncertain receipt must be verified first.
    b.resume=b.rows.some(r=>['unchecked','uncertain'].includes(r.state));
    if(!b.persisted && await storeBatch(b))await removeDraft(b.location);
    bulkControl('message').textContent='Batch restored. Continue validation or submit remaining verified rows. Original receipt IDs retained.';
  }catch {
    if(b===batch){b.storageBlocked=true;bulkControl('message').textContent='Saved batch could not be read safely. Do not paste or submit again; resolve earlier receipts and browser storage first.';}
  }finally{
    if(b===batch){b.loading=false;renderBatch(b);if(!draftKey)bulkControl('draft').textContent='Draft storage unavailable. Sign in again to unlock drafts.';}
  }
}

function bulkIssue(b,r) {
  return [...Object.entries(r.errors||{}).map(([key,value])=>{
    const field=b.columns.find(c=>c.id===key);
    return (field?field.label+' · ':'')+value;
  }),...(r.warnings||[])].join(' ');
}

function renderBatch(b) {
  if (!b || b!==batch) return;
  const {rows,columns}=b;
  const grid=bulkControl('preview'), filters=bulkControl('filters');
  const ready=rows.filter(r=>r.state==='ready');
  const pager=bulkControl('pager');
  const showPage=(delta)=>{b.page=(b.page||0)+delta;renderBatch(b);};
  const busy=saving||b.loading;
  const counts={all:rows.length};
  rows.forEach(row=>counts[row.state]=(counts[row.state]||0)+1);
  if (!counts[b.filter]) b.filter='all';
  grid.hidden=filters.hidden=!rows.length;
  bulkControl('panel').querySelector('h3').textContent=rows.length?'Review visits':'Paste from Excel';
  bulkControl('validate').classList.toggle('primary',!rows.length);
  bulkControl('input').hidden=Boolean(rows.length);
  bulkControl('submit').hidden=!rows.length;
  bulkControl('submit').disabled=busy||b.storageBlocked||!ready.length||Boolean(counts.uncertain)||Boolean(counts.unchecked);
  bulkControl('submit').textContent='Submit '+ready.length+' ready';
  bulkControl('validate').textContent=rows.length?(b.resume?'Continue validation':'Revalidate'):'Validate & preview';
  bulkControl('validate').disabled=busy||b.storageBlocked||Boolean(rows.length && rows.every(isFinished));
  bulkControl('reset').disabled=busy||b.storageBlocked;
  bulkControl('receipts').hidden=!rows.length;
  bulkControl('receipts').disabled=busy;
  bulkControl('pause').hidden=!saving;
  bulkControl('pause').disabled=Boolean(b.pauseRequested);
  pager.hidden=!rows.length;
  bulkControl('paste').disabled=busy||b.storageBlocked;
  filters.replaceChildren();
  grid.replaceChildren();
  if (!rows.length) return;
  for (const [key,label] of Object.entries(bulkLabels)) {
    if (!counts[key]&&!['ready','error','conflict','duplicate'].includes(key)) continue;
    const button=node('button','','entry-stat '+key);
    button.append(node('strong',String(counts[key]||0)),node('span',label));
    button.type='button';
    button.disabled=!counts[key]||busy;
    button.setAttribute('aria-pressed',String(b.filter===key));
    button.onclick=()=>{b.filter=key;b.page=0;renderBatch(b);};
    filters.append(button);
  }
  const table=node('table'), head=table.createTHead().insertRow(),body=table.createTBody();
  const filtered=b.filter==='all'?rows:rows.filter(r=>r.state===b.filter);
  const pages=Math.max(1,Math.ceil(filtered.length/50));
  b.page=Math.min(pages-1,Math.max(0,b.page||0));
  const displayColumns=columns;
  bulkControl('previous').disabled=busy||b.page===0;
  bulkControl('next').disabled=busy||b.page>=pages-1;
  bulkControl('previous').onclick=()=>showPage(-1);
  bulkControl('next').onclick=()=>showPage(1);
  bulkControl('page-label').textContent='Page '+(b.page+1)+' of '+pages+' · '+filtered.length+' rows';
  const nameId=fieldsFor(b.register).find(f=>/^(patient name|name of patient|name)$/i.test(f.label))?.id;
  const visible=displayColumns.filter(f=>f.id!==nameId);
  for (const label of ['Row','Patient','Status','Check / receipt',...visible.map(f=>f.label)]) head.append(node('th',label));
  for (const r of filtered.slice(b.page*50,(b.page+1)*50)) {
    const tr=body.insertRow();
    tr.insertCell().textContent=r.number;
    const name=tr.insertCell();
    name.textContent=r.data[nameId]||'—';
    const status=tr.insertCell();
    status.append(node('strong',bulkLabels[r.state],'entry-state '+r.state));
    const message=tr.insertCell();
    if (r.state==='saved') {
      message.append(node('strong',r.patientId+' · #'+r.serial),node('small',r.id));
    } else if (!isFinished(r)) {
      const edit=node('button','Review row','button');
      edit.disabled=busy||r.state==='uncertain';
      edit.onclick=()=>editBatchRow(b,r);
      status.append(edit);
      message.textContent=r.state==='uncertain'?'Could not confirm. Revalidate with the original receipt.':bulkIssue(b,r)||r.link||'—';
      if (clinicalEntryReady && ['review','duplicate'].includes(r.state)) {
        const confirmRow=node('button',r.state==='duplicate'?'Confirm separate visit':'Confirm values','button');
        confirmRow.disabled=busy;
        confirmRow.onclick=()=>{
          if (!window.confirm('Row '+r.number+' · '+bulkIssue(b,r)+'\nHave you verified this entry against the original record?')) return;
          r.confirm=true; b.dirty=true;b.resume=false;
          if (r.state==='duplicate') r.distinct=true;
          runBatch('preview');
        };
        message.append(confirmRow);
      }
    }
    for (const f of visible) {
      const td=tr.insertCell();
      td.textContent=r.data[f.id]||'—';
      if (r.errors?.[f.id]) td.className='entry-invalid';
    }
  }
  grid.append(table);
}

function editBatchRow(b,row) {
  const dialog=bulkControl('editor'), section=bulkControl('fields');
  section.replaceChildren();
  bulkControl('editor-title').textContent='Excel row '+row.number;
  bulkControl('edit-message').textContent=bulkIssue(b,row);
  let first;
  for (const field of b.columns) {
    const wrapper=node('label','','field');
    const value=row.data[field.id]||'';
    wrapper.append(node('span',field.label+(field.required?' *':'')));
    const control=node(field.options?'select':field.type==='textarea'?'textarea':'input');
    control.name=field.id;
    if(control.tagName!=='SELECT'){control.spellcheck=false;control.autocomplete='off';}
    if (field.options) {
      control.add(new Option('Select…',''));
      for (const opt of field.options) control.add(new Option(opt.label,opt.value));
      if (value && !field.options.some(o=>o.value===value)) control.add(new Option(value+' · invalid',value));
    }
    control.value=value;
    wrapper.append(control);
    if (row.errors?.[field.id]) {
      control.setAttribute('aria-invalid','true');
      wrapper.append(node('small',row.errors[field.id]));
      first ||= control;
    }
    const topic=clinicalWritingTopic(field,b.register);
    if(topic){const block=node('div','','field writing-field-block');block.append(wrapper);addWritingAssist(control,topic,block);section.append(block);}
    else section.append(wrapper);
  }
  bulkControl('cancel').onclick=()=>dialog.close();
  bulkControl('remove').onclick=async()=>{
    if (!confirm('Exclude row '+row.number+' from this submission?')) return;
    row.state='excluded'; b.dirty=true;b.resume=false;
    dialog.close();
    await runBatch('preview');
  };
  bulkControl('edit-form').onsubmit=e=>{
    e.preventDefault();
    row.data=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()]).filter(([,v])=>v));
    row.confirm=row.distinct=false;
    row.state='unchecked';b.dirty=true;b.resume=false;
    dialog.close();
    runBatch('preview');
  };
  dialog.showModal();
  first?.focus();
}

function entryChunks(rows) {
  const chunks=[];
  let chunk=[], length=0;
  for (const r of rows) {
    const size=JSON.stringify(r).length+1;
    if (size>120000) throw new Error('A row exceeds the server limit. Shorten long text fields.');
    if (chunk.length>=100 || length+size>120000) {
      chunks.push(chunk);
      chunk=[]; length=0;
    }
    chunk.push(r);
    length+=size;
  }
  if (chunk.length) chunks.push(chunk);
  return chunks;
}

function entryPayload(row) {
  return {id:row.id,data:row.data,confirm:row.confirm===true,distinct:row.distinct===true};
}

async function runBatch(mode) {
  const b=batch;
  if(!b||saving||b.loading||b.storageBlocked||b.session!==operator)return;
  const message=bulkControl('message'), progress=bulkControl('progress');
  const commit=mode==='submit';
  let sent=false;
  try {
    if(!b.rows.length){b.rows=excelSelection(bulkControl('paste').value,b.columns);bulkIndex(b);b.dirty=true;bulkControl('paste').value='';}
    if(!cvdChartReady&&b.rows.some(r=>!isFinished(r)&&b.columns.some(f=>f.cvdExtension&&r.data[f.id]))){
      await storeBatch(b);message.textContent='WHO South Asia 2019 inputs require the updated Apps Script. Deploy it, then reload and resume this encrypted batch.';renderBatch(b);return;
    }
    if(commit && b.rows.some(r=>['uncertain','unchecked'].includes(r.state)))return;
    const pending=b.rows.filter(r=>!isFinished(r));
    const resume=!commit&&b.resume&&!b.dirty;
    const rows=pending.filter(r=>commit?r.state==='ready':resume?['uncertain','unchecked'].includes(r.state):true);
    if(commit&&!confirm('Submit '+rows.length+' verified visits to '+active.tab+'? Other rows will remain here.'))return;
    saving=true;b.filter='all';b.page=0;b.pauseRequested=false;
    message.textContent=commit?'Saving verified rows…':'Checking dates, identities and possible duplicates…';
    progress.hidden=false;progress.max=rows.length||1;progress.value=0;renderBatch(b);
    await new Promise(resolve=>setTimeout(resolve,0));
    if(b!==batch)return;
    // Include all pending rows, not just a resumed chunk, when detecting in-paste conflicts.
    const today=clinicalToday(), checks=pending.map(row=>({row,...entryCheck(b.register,row.data,today,true,b.columns)}));
    const {conflicts,duplicates,bagConflicts}=batchRelationships(checks);
    const lookup=new Map(checks.map(check=>[check.row.id,check]));
    const todo=rows.map(r=>lookup.get(r.id));
    if(!commit&&!resume)for(const r of rows)if(r.state!=='uncertain')r.state='unchecked';
    // Preview rechecks the entire paste; known conflicts never get sent for commitment even if a stale row was marked ready.
    if(commit)for(const c of todo){if(conflicts.has(c)||duplicates.has(c)&&!c.row.distinct){c.row.state=conflicts.has(c)?'conflict':'duplicate';c.row.errors=bagConflicts.has(c)?{labBagNo:'The same blood unit appears more than once in this batch.'}:{record:'Review conflicting or repeated visits before submission.'};b.dirty=true;}}
    const sorted=todo.filter(c=>!commit||c.row.state==='ready').sort((a,b)=>(a.visit.key||a.visit.patient).localeCompare(b.visit.key||b.visit.patient)||a.visit.date.localeCompare(b.visit.date)||a.visit.time.localeCompare(b.visit.time));
    const chunks=entryChunks(sorted.map(c=>entryPayload(c.row)));
    if(b.dirty||!b.persisted||!commit&&!resume){if(!await storeBatch(b)){message.textContent='Could not securely save this batch draft. Free browser storage or sign in again, then retry. No rows submitted.';return;}b.dirty=false;}
    if(!clinicalEntryReady){
      for(const c of checks){if(c.row.state==='uncertain')continue;c.row.errors=c.errors;c.row.warnings=c.warnings;c.row.state=Object.keys(c.errors).length?'error':conflicts.has(c)?'conflict':duplicates.has(c)?'duplicate':c.warnings.length?'review':'unchecked';if(c.row.state==='conflict')c.row.errors=bagConflicts.has(c)?{labBagNo:'The same blood unit appears more than once in this batch.'}:{patientId:'Personal details differ for the same identifier.'};if(c.row.state==='duplicate')c.row.errors={record:'Check for a repeated visit in this paste.'};}
      await storeBatch(b,checks.map(c=>c.row));message.textContent='Local checks only. Update the Dataverse Apps Script to verify patients and enable bulk submission.';return;
    }
    b.resume=!commit;
    const excluded=b.rows.filter(r=>r.state==='excluded'&&!r.discarded), excludedMap=new Map(excluded.map(r=>[r.id,r]));
    for(const part of entryChunks(excluded.map(entryPayload))){
      if(b.pauseRequested)break;
      await callBackend('clinicalBatch',b.session.token,b.register.tab,part,'discard');if(b!==batch)return;
      const changed=part.map(i=>excludedMap.get(i.id));for(const r of changed)r.discarded=true;
      if(!await storeBatch(b,changed))throw new Error('Draft storage unavailable.');
    }
    let processed=0;const started=performance.now();
    for(const chunk of chunks){
      if(b.pauseRequested||b!==batch||b.session!==operator)break;
      const changed=chunk.map(item=>lookup.get(item.id).row);
      if(commit){
        for(const r of changed)r.state='uncertain';
        if(!await storeBatch(b,changed)){for(const r of changed)r.state='ready';throw new Error('Receipt storage unavailable. This request was not submitted.');}
      }
      if(b!==batch||b.session!==operator)return;
      sent=true;
      const response=await callBackend('clinicalBatch',b.session.token,b.register.tab,chunk,mode);
      if(b!==batch||b.session!==operator)return;
      if(response?.rows?.length!==chunk.length)throw new Error('Incomplete receipt list.');
      // Validate every receipt before changing any local receipt state.
      response.rows.forEach((result,i)=>{if(result.id!==chunk[i].id||!['error','saved','review','duplicate','conflict','ready'].includes(result.state)||(result.state==='saved'&&(!result.ok||!result.patientId||!result.serial))||(commit&&result.state==='ready'))throw new Error('Unconfirmed row.');});
      for(const result of response.rows){
        const check=lookup.get(result.id),r=check.row;
        Object.assign(r,{state:result.state,errors:result.errors||{},warnings:result.warnings||[],link:result.link||''});
        if(r.state==='saved')Object.assign(r,{serial:result.serial,patientId:result.patientId,...(result.monthlySerial?{monthlySerial:result.monthlySerial}:{})});
        else if(conflicts.has(check)){r.state='conflict';r.errors=bagConflicts.has(check)?{labBagNo:'The same blood unit appears more than once in this batch.'}:{patientId:'Another row with this identifier has different personal details.'};}
        else if(duplicates.has(check)&&!r.distinct&&r.state==='ready'){r.state='duplicate';r.errors={record:'Check for a repeated visit in this paste.'};}
      }
      if(!await storeBatch(b,changed)){for(const r of changed)r.state='uncertain';throw new Error('Receipt response could not be stored securely. Revalidate original receipt IDs.');}
      processed+=chunk.length;progress.value=processed;message.textContent=processed+' of '+rows.length+(commit?' processed…':' checked…');
    }
    const count=b.rows.filter(r=>r.state==='saved').length, left=b.rows.filter(r=>r.state==='ready').length;
    b.resume=b.rows.some(r=>['unchecked','uncertain'].includes(r.state));
    if(commit)recordSaveTime(performance.now()-started,rows.filter(r=>r.state==='saved').length);
    message.textContent=count+' of '+b.rows.length+' saved. '+(b.pauseRequested?'Paused. '+left+' ready; continue when connected.':b.rows.every(isFinished)?'Keep your receipts and clear this batch when finished.':'Choose a status to filter. Review or correct the remaining rows here.');
  }catch(error){
    if(b===batch&&!handleExpired(error)){b.resume=b.rows.some(r=>['unchecked','uncertain'].includes(r.state));message.textContent=(error.message||'Connection interrupted.')+(sent?' Revalidate original receipts before retrying.':'');}
  }finally{
    if(b===batch){saving=false;b.pauseRequested=false;progress.hidden=true;renderBatch(b);}
  }
}

bulkControl('pause').onclick=()=>{if(batch&&saving){batch.pauseRequested=true;bulkControl('pause').disabled=true;bulkControl('message').textContent='Pausing after current request…';}};
bulkControl('paste').addEventListener('paste',()=>{
  // Native paste fills the textarea before this callback; never auto-submit.
  setTimeout(()=>{if(batch&&!batch.rows.length&&!saving&&bulkControl('paste').value.trim())runBatch('preview');},0);
});
bulkControl('receipts').onclick=()=>{
  const b=batch;if(!b||saving||!b.rows.length)return;
  const csv=v=>{
    let text=String(v??'');
    // Spreadsheet formula injection is disallowed in downloaded reports.
    if(/^[=+@-]/.test(text.trimStart())||/^[\t\r]/.test(text))text="'"+text;
    return '"'+text.replaceAll('"','""')+'"';
  };
  const lab=b.register.department==='lab';
  const lines=[['Excel row','Status','Receipt ID','Patient ID','Register serial',...(lab?['Monthly issue serial']:[]),'Check / reason'].map(csv).join(',')];
  for(const r of b.rows)lines.push([r.number,bulkLabels[r.state],r.id,r.patientId||'',r.serial||'',...(lab?[r.monthlySerial||'']:[]),r.state==='uncertain'?'Revalidate original receipt':bulkIssue(b,r)].map(csv).join(','));
  const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const link=node('a');link.href=url;link.download=b.register.tab.replace(/[^a-z0-9_-]+/gi,'-')+'-receipts.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
};
bulkControl('validate').onclick=()=>runBatch('preview');
bulkControl('submit').onclick=()=>runBatch('submit');
bulkControl('reset').onclick=async()=>{
  const b=batch;
  if (!b || saving || b.loading) return;
  if (b.rows.some(r=>r.state==='uncertain')) {
    bulkControl('message').textContent='Revalidate to resolve uncertain receipts before clearing this batch.';
    return;
  }
  if (b.rows.length && !confirm('Clear this batch and its browser draft? Saved visits will remain in the register.')) return;
  const pending=b.rows.filter(r=>!isFinished(r));
  if (pending.length && clinicalEntryReady) {
    saving=true;
    try {
      for (const chunk of entryChunks(pending.map(entryPayload))) {
        await callBackend('clinicalBatch',b.session.token,b.register.tab,chunk,'discard');
        if (batch!==b) return;
      }
    } catch(error) {
      if (batch===b && !handleExpired(error)) bulkControl('message').textContent='Could not close pending checks. Retry when connected.';
      return;
    } finally { if (batch===b) saving=false; }
  }
  try { await deleteBulkDraft(b); } catch { bulkControl('message').textContent='Draft could not be cleared. Retry after storage is available.'; return; }
  if (batch!==b) return;
  clearBatchView();
  entryMode(true);
};

// Client round-trip only. No patient, register or operator identifiers are logged.
const saveSamples=[];
let lastBatchTiming='';
function recordSaveTime(ms,bulkCount=null) {
  if (bulkCount===0) return;
  if (bulkCount===null) saveSamples.push(ms);
  else lastBatchTiming='Last batch · '+bulkCount+' confirmed in '+(ms/1000).toFixed(1)+' s.';
  const ordered=saveSamples.slice().sort((a,b)=>a-b);
  const n=ordered.length;
  const p95=n && ordered[Math.ceil(n*0.95)-1];
  const onTime=ordered.filter(t=>t<=3000).length;
  byId('entry-timing-summary').textContent=(n ? 'Single saves · '+onTime+' of '+n+' confirmed within 3 s. 95th percentile '+(p95/1000).toFixed(2)+' s. ' : '')+lastBatchTiming;
  byId('entry-timing').hidden=false;
}

const qualityDialog=byId('clinical-dashboard');
let qualitySequence=0;
let reportCsv=[];
const qualityColumns={
  visits:'Visits',unique:'Unique patients',newVisits:'New',follow:'Follow-up',missing:'Missing',flags:'Flags',
  pending:'Pending',errors:'Errors',conflicts:'ID conflicts',duplicates:'Duplicates',review:'Review',checked:'Checked',firstErrors:'Initial errors',rate:'Initial error %'
};

function clearClinicalQuality() {
  qualitySequence++;
  qualityDialog.close();
  byId('open-quality').hidden=true;
  byId('quality-report').replaceChildren();
  byId('report-tab').replaceChildren();
  byId('quality-message').textContent='';
  reportCsv=[];
}

function qualityCells(row) {
  const rate=row.checked ? (100*row.firstErrors/row.checked).toFixed(1)+'%' : '—';
  return Object.keys(qualityColumns).map(k=>String(k==='rate'?rate:row[k]));
}

function qualityBreakdown(label,rows,open=false) {
  const detail=node('details');
  detail.open=open;
  detail.append(node('summary',label+' · '+rows.length));
  const wrap=node('div','','entry-scroll');
  wrap.tabIndex=0;
  const table=node('table');
  const head=table.createTHead().insertRow();
  const headers=[label,...Object.values(qualityColumns)];
  reportCsv.push(headers);
  for (const title of headers) head.append(node('th',title));
  const body=table.createTBody();
  for (const row of rows) {
    const tr=body.insertRow(), values=[row.name,...qualityCells(row)];
    reportCsv.push(values);
    for (const value of values) tr.insertCell().textContent=value;
  }
  reportCsv.push([]);
  wrap.append(table);
  detail.append(wrap);
  return detail;
}

async function loadQuality(rebuild=false) {
  const session=operator,sequence=++qualitySequence;
  const message=byId('quality-message'),report=byId('quality-report');
  const filters={tab:byId('report-tab').value,from:byId('report-from').value,to:byId('report-to').value,
    interval:byId('report-interval').value,rebuild};
  report.replaceChildren();
  reportCsv=[];
  byId('quality-export').disabled=true;
  if (!clinicalEntryReady) { message.textContent='Update the Dataverse Apps Script to enable clinical reporting.'; return; }
  if (!validDate(filters.from)||!validDate(filters.to)||filters.from>filters.to) {
    message.textContent='Choose a valid reporting period.'; return;
  }
  message.textContent='Checking the registers you can read…';
  try {
    const data=await callBackend('clinicalQuality',session.token,filters);
    if (operator!==session || sequence!==qualitySequence || !qualityDialog.open) return;
    const stats=node('div','','entry-stats');
    const details=node('div','','quality-counts');
    for (const [key,label] of Object.entries(qualityColumns)) {
      if (['checked','firstErrors','rate'].includes(key)) continue;
      const stat=node('div','','entry-stat '+key);
      stat.append(node('strong',String(data.totals[key])),node('span',label));
      if (['visits','unique','newVisits','follow','pending','flags'].includes(key)) stats.append(stat);
      else details.append(stat);
    }
    reportCsv.push(['From','To','Register'],[filters.from,filters.to,filters.tab||'All permitted registers'],[],
      ['Summary',...Object.values(qualityColumns)],['Total',...qualityCells(data.totals)],[]);
    report.append(stats,details,qualityBreakdown('Register',data.registers,true),
      qualityBreakdown({day:'Day',week:'Week starting',month:'Month'}[filters.interval],data.periods),
      qualityBreakdown('Operator',data.operators));
    message.textContent=(data.totals.visits||data.totals.pending?'':'No visits or pending checks in this period. ')+
      'Saved visits by service date · Pending by last check date.'+
      (data.undated?' '+data.undated+' undated records excluded from this date range.':'');
    byId('quality-export').disabled=false;
  } catch(error) {
    if (operator===session && sequence===qualitySequence && !handleExpired(error)) message.textContent=error.message;
  }
}

byId('open-quality').onclick=()=>{
  const today=clinicalToday();
  byId('report-from').value=today.slice(0,8)+'01';
  byId('report-to').value=today;
  const select=byId('report-tab');
  select.replaceChildren(new Option('All registers',''));
  for (const r of schema.registers) if (['own','all'].includes(operator.permissions[r.tab]?.read)) select.add(new Option(r.tab,r.tab));
  byId('quality-rebuild').hidden=!operator.canManageRecords;
  qualityDialog.showModal();
  loadQuality();
};
byId('quality-filters').onsubmit=event=>{event.preventDefault();loadQuality();};
byId('quality-filters').onchange=()=>{
  qualitySequence++;
  byId('quality-report').replaceChildren();
  byId('quality-export').disabled=true;
  byId('quality-message').textContent='Select Refresh to apply filters.';
};
byId('quality-rebuild').onclick=()=>loadQuality(true);
byId('quality-export').onclick=()=>{
  const csv=reportCsv.map(row=>row.map(value=>{
    const safe=String(value).replace(/^\s*[=+\-@]/,"'$&");
    return '"'+safe.replaceAll('"','""')+'"';
  }).join(',')).join('\r\n');
  const link=node('a');
  link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8;'}));
  link.download='Clinical-quality-'+clinicalToday()+'.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
