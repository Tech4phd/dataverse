// Rehabilitation Services Register.xlsx: Consultation is the active register.
// "unique" repeats exactly the same A:BP header and is an analytical deduplication
// view; Pvt is reporting, and Sheet1 is hidden. No patient data are imported.
export function addRehabRegisters(schema){
 const opd=schema.registers.find(r=>r.tab==='OPD'),master=new Map(opd.groups.flatMap(g=>g.fields).map(f=>[f.id,f]));
 const copy=(id,extra={})=>({...master.get(id),...extra}),pick=(...ids)=>ids.map(id=>copy(id));
 const f=(id,label,type,extra={})=>({id,label,type,...extra}),g=(title,fields)=>({title,fields});
 const sel=(id,label,options,extra={})=>f(id,label,'select',{options,...extra});
 const text=(id,label,extra={})=>f(id,label,'text',extra);
 const area=(id,label,extra={})=>f(id,label,'textarea',extra);
 const num=(id,label,min,max,extra={})=>f(id,label,'number',{min,max,...extra});
 const date=(id,label,extra={})=>f(id,label,'date',{past:true,...extra});
 const calc=(id,label,calculation,derivedFrom,extra={})=>f(id,label,'calculated',{calculation,derivedFrom,...extra});
 const opt=(id,items)=>schema.options[id]=items.map(v=>typeof v==='string'?{value:v,label:v}:v);
 opt('rehabProject',['CBM','MFAT','Others']);
 opt('rehabStatus',[
  {value:'New',label:'New consultation'},{value:'OLD',label:'Existing patient / follow-up'},
  {value:'Cargiver Training',label:'Caregiver training'},{value:'Discharge',label:'Discharge'},
  {value:'Refrral',label:'Referral'},{value:'AD',label:'Assistive device distribution'},
  {value:'FU-AD',label:'Assistive device follow-up'},{value:'H.Modification',label:'Home modification'}
 ]);
 opt('rehabConsent',['Yes','No','Not documented']);
 opt('rehabNationality',['Myanmarese','Bangladeshi','Other','Not documented']);
 opt('rehabKnown',['Yes','No','Not documented','Not applicable','Declined to answer']);
 opt('rehabCaregiverSex',['Male','Female','Other','Not documented']);
 opt('rehabFrequency',['Daily','Weekly','Monthly','A few times a year','Never','Refused','Not ascertained',"Don't know"]);
 opt('rehabIntensity',['A little','A lot','Somewhere between a little and a lot',"Don't Know",'Refused']);
 opt('rehabConfirmedReferral',['Yes','No','Pending','Not documented']);
 opt('rehabAidUse',[{value:'AD are being used',label:'Assistive device is being used'},'Not using','Not documented']);
 opt('rehabAidCondition',['Good','Partially damaged','Fully damaged','Not documented']);
 opt('rehabAidSatisfaction',[
  'Fully satisfy','Satisfy','Partially','Not satisfy',"I don't know",
  {value:'I do not prefer to share need to Modify',label:'I do not prefer to share / need to modify (source option)'},
  'Not documented'
 ]);
 const domainDefs=[
  ['Seeing','Seeing','S'],['Hearing','Hearing','H'],['Walking','Walking / climbing steps','W'],
  ['Remembering','Remembering / concentrating','R'],['SelfCare','Self-care','SC'],['Understanding','Understanding / communicating','U']
 ];
 const difficulty=domainDefs.map(([id,label,code])=>{
  const key='rehabDifficulty'+id;
  opt(key,[{value:code+'_No_difficulty',label:'No difficulty'},
   {value:code+'_Yes_some_difficulty',label:'Yes, some difficulty'},
   {value:code+'_Yes_a_lot_of_difficulty',label:'Yes, a lot of difficulty'},
   {value:code+'_Cannot_do_at_all',label:'Cannot do at all'}]);
  return sel('rehab'+id,label,key,{hint:'Record the actual reported response; leave blank if not assessed. This is not a diagnosis.'});
 });
 const access=['Education','Water, sanitation and hygiene (WaSH)','Food security and livelihood','Health','Nutrition','Shelter, settlement and non-food items (NFI)','Protection'];
 const accessIds=['Education','Wash','Food','Health','Nutrition','Shelter','Protection'];
 schema.registers.push({
  tab:'Rehabilitation Consultation',title:'Rehabilitation Consultation Register',department:'rehab',rehabKind:'consultation',
  description:'Clinical consultation, documented functioning, rehabilitation services, caregiver training, referral and assistive device distribution / follow-up. Capture one documented visit; do not treat questionnaire responses or scores as a diagnosis.',
  serviceDateField:'c2',ageField:'c4',clinicalLocation:{...opd.clinicalLocation,refugee:{...opd.clinicalLocation.refugee},host:{...opd.clinicalLocation.host}},clinicalIdentity:{...opd.clinicalIdentity},
  groups:[
   g('Registration and visit',[copy('c1'),copy('patientId'),copy('c2',{displayLabel:'Date of visit'}),calc('reportingMonth','Reporting month','serviceMonth',['c2']),
    calc('rehabReportingYear','Reporting year','rehabYear',['c2']),
    sel('rehabProject','Project name','rehabProject',{required:true}),text('rehabOtherProject','Other project name',{when:'rehabProject',whenValue:'Others',required:true}),
    sel('rehabConsent','Consent to record consultation information (as documented)','rehabConsent',{required:true,hint:'Record documented consent under the facility data protection procedure. This does not constitute consent to treatment.'}),
    text('rehabRegistration','Organisation registration number (if documented)',{hint:'Use original rehabilitation registration number, distinct from Dataverse Patient ID or household ID.'}),
    sel('rehabSessionStatus','Session status','rehabStatus',{required:true})
   ]),
   g('Beneficiary identification',[copy('c3'),copy('dob'),copy('c4'),copy('c5',{displayLabel:'Sex / gender (as recorded, age-specific Dataverse category)'}),
    calc('rehabExactAge','Exact age on service date (reported date of birth)','ageInMonthsAndDays',['dob','c2']),
    calc('rehabAgeBand','Detailed reporting age group','rehabAgeBand',['c4','c2']),
    sel('rehabNationality','Nationality (as documented)','rehabNationality',{required:true}),
    text('rehabOtherNationality','Other nationality',{when:'rehabNationality',whenValue:'Other',required:true}),
    text('rehabGuardianName','Name of guardian (if applicable and documented)'),text('rehabGuardianRelation','Relationship to guardian'),text('rehabMobile','Mobile number (if documented)',{inputMode:'tel'})
   ]),
   g('Community and address',[copy('c9',{required:true}),...pick('c6','c7','refugeeUpazila','c12','campBlock','campSubBlock','c11','hostWard','c10','hostIdType','hostNid','hostBirthRegistration','hostHolding'),
    text('rehabMajhi','Majhi (if documented)')]),
   g('Household and services accessed',[
    num('rehabFamilyMembers','Number of family members',1,1000,{integer:true}),
    num('rehabChildren','Number of family members who are children',0,1000,{integer:true}),
    calc('rehabAdultMembers','Number of adult family members','rehabAdultMembers',['rehabFamilyMembers','rehabChildren']),
    ...access.map((label,i)=>sel('rehabAccess'+accessIds[i],'Family has access to: '+label,'rehabKnown'))
   ]),
   g('Functional difficulties (self-report / as recorded)',[...difficulty,
    sel('rehabPwd','Person with disability (recorded status)','rehabKnown',{hint:'Use documented status, not an automated disability classification. The reported questions do not themselves establish a diagnosis.'})
   ]),
   g('Emotional well-being (record actual response; optional)',[
    sel('rehabAnxietyFrequency','How often do you feel worried, nervous or anxious?','rehabFrequency'),
    sel('rehabAnxietyIntensity','Thinking about the last time, how would you describe the level of those feelings?','rehabIntensity'),
    sel('rehabDepressionFrequency','How often do you feel depressed?','rehabFrequency'),
    sel('rehabDepressionIntensity','Thinking about the last time, how depressed did you feel?','rehabIntensity')
   ]),
   g('Physiotherapy and rehabilitation',[copy('c23',{displayLabel:'Physiotherapy diagnosis (clinician-recorded)'}),
    area('rehabPhysiotherapy','Physiotherapy / rehabilitation intervention (as documented)'),
    area('rehabHomeModification','Home modification details (if applicable)')
   ]),
   g('Caregiver and training (complete when applicable)',[
    text('rehabCaregiverName','Caregiver name'),sel('rehabCaregiverGender','Caregiver gender','rehabCaregiverSex'),
    num('rehabCaregiverAge','Caregiver age in completed years',0,125,{integer:true}),text('rehabCaregiverRelation','Relationship of caregiver'),
    area('rehabTrainingType','Type(s) of training provided to caregiver'),date('rehabTrainingDate','Date of caregiver training')
   ]),
   g('Discharge and Functional Independence Measure',[
    date('rehabDischargeDate','Discharge date'),area('rehabDischargeReason','Reason for discharge'),
    num('rehabPreFim','Pre Functional Independence Measure (full 18-item total score)',18,126,{integer:true,hint:'Record a documented full total score, not an incomplete assessment or subscale.'}),
    num('rehabPostFim','Post Functional Independence Measure (full 18-item total score)',18,126,{integer:true,hint:'Record documented full total score on the same instrument.'}),
    calc('rehabFimChange','Change in Functional Independence Measure total score (post − pre)','rehabFimChange',['rehabPreFim','rehabPostFim'],{hint:'Arithmetic only; do not infer a clinical outcome or diagnosis.'})
   ]),
   g('Referral (complete when applicable)',[
    text('rehabReferredFrom','Referred from'),text('rehabReferredTo','Referred to'),
    area('rehabReferralReason','Reason for referral'),date('rehabReferralDate','Referral date'),
    sel('rehabReferralConfirmed','Referral confirmed (as documented)','rehabConfirmedReferral')
   ]),
   g('Assistive device distribution (complete when applicable)',[
    text('rehabDeviceName','Assistive device name'),num('rehabDeviceQty','Quantity of assistive devices',1,1000,{integer:true}),
    date('rehabDeviceDate','Assistive device distribution date')
   ]),
   g('Assistive device follow-up (complete when applicable)',[
    text('rehabFollowupDevice','Assistive device name at follow-up'),date('rehabFollowupDate','Assistive device follow-up date'),
    sel('rehabDeviceUse','Assistive device usage status','rehabAidUse'),
    area('rehabDeviceNoUseReason','Reason for not using the device',{when:'rehabDeviceUse',whenValue:'Not using',required:true}),
    sel('rehabDeviceCondition','Assistive device condition','rehabAidCondition'),
    sel('rehabDeviceSatisfaction','Satisfaction level (as reported)','rehabAidSatisfaction')
   ]),
   g('Comments and recorded staff',[area('rehabComments','Comments of client (if any)'),copy('c32',{displayLabel:'Rehabilitation clinician / responsible staff'}),copy('c34',{displayLabel:'Registrar / data entry'})])
  ]
 });
}
