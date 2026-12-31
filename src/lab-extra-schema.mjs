// Source: December 2026 tab (Laboratory Register, B6:U6) and five active
// hard-copy sample-register templates. Only header/coded-list metadata used.
// Existing Blood Transfusion Issue form is separate. Results are documented,
// not inferred; a general result may contain several analytes for a panel.
export function addLabExtraRegisters(schema) {
 const opd=schema.registers.find(r=>r.tab==='OPD'), master=new Map(opd.groups.flatMap(g=>g.fields).map(f=>[f.id,f]));
 const copy=(id,extra={})=>({...master.get(id),...extra}), pick=(...ids)=>ids.map(id=>copy(id));
 const f=(id,label,type,extra={})=>({id,label,type,...extra}), group=(title,fields)=>({title,fields});
 const sel=(id,label,options,extra={})=>f(id,label,'select',{options,...extra});
 const calc=(id,label,calculation,derivedFrom)=>f(id,label,'calculated',{calculation,derivedFrom});
 const opt=(id,values)=>schema.options[id]=values.map(v=>typeof v==='string'?{value:v,label:v}:v);
 const req={required:true}, past={past:true};
 const testList=[
  ['Hb%','Haemoglobin (Hb%)'], ['CBC','Complete Blood Count (CBC)'], ['RBS','Random Blood Sugar (RBS)'],
  ['B. Group','Blood group'], ['BT-CT','Bleeding time / clotting time (BT-CT)'], ['FBS','Fasting Blood Sugar (FBS)'],
  ['2HABF','2HABF (local source test code)'], ['Urine R/E','Urine routine examination'], ['Stool R/E','Stool routine examination'],
  ['Preg Test','Pregnancy test'], ['HBsAg','Hepatitis B surface antigen (HBsAg)'], ['HCV','Hepatitis C virus (HCV)'],
  ['Syphilis','Syphilis'], ['Dengue NS1','Dengue NS1 antigen'], ['Deng IgG-IgM','Dengue immunoglobulin G / M (IgG / IgM)'],
  ['Salmonella','Salmonella'], ['Malaria','Malaria'], ['Cholera','Cholera'], ['Electrolyte','Electrolytes'],
  ['Creat','Creatinine'], ['Chol','Cholesterol'], ['TG','Triglycerides (TG)'], ['HDL','High-density lipoprotein (HDL)'],
  ['LDL','Low-density lipoprotein (LDL)'], ['Urea','Urea'], ['U Acid','Uric acid'], ['Alk Phos','Alkaline phosphatase'],
  ['SGPT','Serum glutamic-pyruvic transaminase (SGPT)'], ['SGOT','Serum glutamic-oxaloacetic transaminase (SGOT)'],
  ['Bili (T)','Total bilirubin'], ['Chikungnya','Chikungunya'], ['ESR','Erythrocyte sedimentation rate (ESR)'],
  ['HIV','Human immunodeficiency virus (HIV)'], ['U. DipStick','Urine dipstick'], ['CRP','C-reactive protein (CRP)'],
  ['Prothrom. T.','Prothrombin time'], ['RPR','Rapid plasma reagin (RPR)'], ['HbA1c','Glycated haemoglobin (HbA1c)'],
  ['T3','Triiodothyronine (T3)'], ['T4','Thyroxine (T4)'], ['TSH','Thyroid-stimulating hormone (TSH)'],
  ['Other','Other documented laboratory test']
 ];
 opt('labExtraTestNames',testList.map(([value,label])=>({value,label})));
 opt('labExtraReferralService',['Maternity','IPD','OPD','Post-Op','Emergency','ANC','SCANU','Isolation','Other','Not documented']);
 opt('labExtraReportDelivery',['Done','Not Done','Not Given']);
 opt('labExtraRecordedStatus',['Yes','No','Not documented']);
 opt('labExtraPositiveRdt',['Positive']);
 const identifier=(id,label,required=false,hint='Copy exactly as documented; preserve leading zeroes.')=>f(id,label,'text',{required,hint});
 const date=(id,label,required=false)=>f(id,label,'date',{required,past:true});
 const dateGroup=(displayLabel='Register date')=>group('Register reference',[
  copy('c1'),copy('c2',{displayLabel}),calc('reportingMonth','Reporting month','serviceMonth',['c2'])
 ]);
 const sharedAge=()=>copy('c4',{ageUnits:['years','months','days']});
 const identity=(communityRequired=false)=>[
  group('Patient identification',[copy('patientId'),...pick('c3','dob'),sharedAge(),copy('c5')]),
  group('Community and recorded address',[copy('c9',{required:communityRequired}),...pick('c6','c7','refugeeUpazila','c12','campBlock','campSubBlock','c11','hostWard','c10','hostIdType','hostNid','hostBirthRegistration','hostHolding'),
   f('labAddress','Additional address as documented','textarea',{hint:'Record the exact address only when the coded location does not capture it.'})])
 ];
 const personFields=(measles=false)=>[
  group('Patient identification',[copy('patientId'),...pick('c3','dob'),sharedAge(),copy('c5',{required:!measles}),
   ...(measles?[f('labParentNames','Father and mother name(s), as recorded','text')]:[])]),
  ...identity(false).slice(1)
 ];
 const remarks=()=>f('labExtraRemarks','Remarks','textarea');
 const sampleRef=()=>identifier('labSampleId','Sample ID (Identification)',true);
 const common={department:'lab',ageField:'c4',serviceDateField:'c2',clinicalLocation:{...opd.clinicalLocation},clinicalIdentity:{...opd.clinicalIdentity}};
 const add=(tab,title,kind,description,duplicateKeyFields,groups)=>schema.registers.push({...common,tab,title,labExtraKind:kind,description,duplicateKeyFields,groups});
 add('Lab General Tests','General Laboratory Test Register','general',
  'One documented test or panel per row, based on the December 2026 monthly laboratory register. Multiple tests from the same patient or lab identifier are legitimate. Unique patient count is a reporting aggregation, not a guessed per-row entry.',
  ['labTestName','labOtherTestName','labRegistrationId'],[
  dateGroup('Test / register date'),group('Laboratory reference',[identifier('labRegistrationId','Lab registration ID (Identification)',false,'Copy the Lab ID when documented; several tests from one lab registration may share this number.'),identifier('labPreSampleId','Pre Sample ID (Identification) (if recorded)')]),
  ...identity(true),group('Test and delivery documentation',[
    sel('labTestName','Test name','labExtraTestNames',{required:true,searchable:true}),
    f('labOtherTestName','Exact other test name','text',{when:'labTestName',whenValue:'Other',required:true}),
    f('labExtraResult','Verified laboratory result exactly as reported (including units and flags)','textarea',{hint:'Do not calculate a clinical diagnosis or invent a result. Panels can include all documented components. Leave pending or unknown results blank.'}),
    f('labPlateletCount','Platelet count (PLT Count) exactly as documented, including unit','text',{hint:'Only enter a value if separately reported. The source has no specified platelet unit; no conversion or reference range is assumed.'}),
    sel('labReferringService','Referring department / service','labExtraReferralService',{required:true}),
    f('labOtherService','Exact other service name','text',{when:'labReferringService',whenValue:'Other',required:true}),
    f('labPerformer','Laboratory test performer (as documented)','text',{required:true}),
    sel('labReportDelivery','Report delivery (source status)','labExtraReportDelivery',{required:true,hint:'Done = report delivered; Not Done or Not Given can have a pending or unavailable result.'}),
    f('labReferralDetails','Referral (“Reffer” in source) as documented','text'),
    sel('labDisability','Disability (as documented)','labExtraRecordedStatus'),
    calc('labUnderFive','Under five years (calculated at service date)','labExtraUnderFive',['c4']),
    remarks(),copy('c34')
  ])
 ]);
 add('Lab HepC Pre Assessment','Hepatitis C Pre-Assessment / Screening Sample Register','hep-pre',
  'Record the screening sample and source collection documentation. This register does not infer infection status or treatment eligibility.',
  ['labSampleId'],[dateGroup(),...personFields(),group('Sample collection',[sampleRef(),f('labCollectionDetails','Collection as documented (source column “Collection”)','text'),remarks(),copy('c34')])]);
 add('Lab HepC Post Assessment','Hepatitis C Post-Assessment Sample Register','hep-post',
  'Record post-assessment specimen, recorded PG information and sample handover dates. The source does not define PG Info or require an inferred interpretation.',
  ['labSampleId'],[dateGroup(),...personFields(),group('Sample collection and handover',[sampleRef(),f('labPgInfo','PG Info (source label; exact documented text)','text'),date('labCollectionDate','Date of sample collection',true),date('labSentDate','Date of sample sent'),remarks(),copy('c34')])]);
 add('Lab Cholera RDT Positive','Cholera Rapid Diagnostic Test Positive Sample Register','cholera',
  'Only documented positive rapid diagnostic test sample entries belong in this source register; positivity is recorded, not generated by the system. Other results belong in the General Laboratory Test Register.',
  ['labSampleId'],[dateGroup(),...personFields(),group('Documented sample and laboratory findings',[
    sampleRef(),sel('labCholeraRdtResult','Recorded rapid diagnostic test result','labExtraPositiveRdt',{required:true}),
    f('labCholeraCsResult','Culture / sensitivity (C/S) result as reported','textarea',{hint:'Leave pending or unavailable culture / sensitivity results blank. Do not infer from the rapid diagnostic test.'}),
    date('labSentDate','Date sample sent to Cox’s Bazar (CXB)'),remarks(),copy('c34')
  ])]);
 add('Lab AMR Sample','Antimicrobial Resistance (AMR) Sample Register','amr',
  'Document case, collected specimen and reported antimicrobial resistance findings. No organisms, resistance conclusions or antimicrobial recommendations are inferred.',
  ['labCaseId','labSampleType','labCollectionDate'],[dateGroup(),...personFields(),group('Specimen and laboratory findings',[
    identifier('labCaseId','Case ID (Identification)',true),f('labSampleType','Sample type as documented','text',{required:true}),
    date('labCollectionDate','Date of collection',true),f('labAmrResult','Antimicrobial resistance result as documented','textarea',{hint:'Enter the verified result, organism or susceptibility report when available; do not infer.'}),remarks(),copy('c34')
  ])]);
 add('Lab Measles Sample','Measles Sample Register','measles',
  'Document the recorded sample collection date, family identifiers and address. This specimen register does not diagnose measles.',
  ['labCollectionDate'],[dateGroup(),...personFields(true),group('Specimen collection',[date('labCollectionDate','Sample collection date',true),remarks(),copy('c34')])]);
}
