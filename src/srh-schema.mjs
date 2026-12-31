// SRH Register 01 and 02: active clinical schemas only. The original
// workbooks' coding guides inform choices. No patient records are included.
export function addSrhRegisters(schema){
 const opd=schema.registers.find(r=>r.tab==='OPD');
 const master=new Map(opd.groups.flatMap(g=>g.fields).map(f=>[f.id,f]));
 const copy=(id,extra={})=>({...master.get(id),...extra});
 const pick=(...ids)=>ids.map(id=>copy(id));
 const f=(id,label,type,extra={})=>({id,label,type,...extra});
 const sel=(id,label,options,extra={})=>f(id,label,'select',{options,...extra});
 const txt=(id,label,extra={})=>f(id,label,'text',extra);
 const area=(id,label,extra={})=>f(id,label,'textarea',extra);
 const num=(id,label,min,max,extra={})=>f(id,label,'number',{min,max,...extra});
 const whole=(id,label,min=0,max=99,extra={})=>num(id,label,min,max,{integer:true,...extra});
 const date=(id,label,extra={})=>f(id,label,'date',{past:true,...extra});
 const time=(id,label,extra={})=>f(id,label,'time',extra);
 const calc=(id,label,calculation,derivedFrom)=>f(id,label,'calculated',{calculation,derivedFrom});
 const group=(title,fields)=>({title,fields});
 const opt=(name,values)=>schema.options[name]=values.map(value=>({value,label:value}));
 opt('srhYN',['No','Yes','Unknown','Not applicable']);
 opt('srhTest',['Not done','Positive','Negative','Indeterminate','Pending','Not applicable']);
 opt('srhReactive',['Not done','Positive (Reactive)','Negative (Non-reactive)','Indeterminate','Pending','Not applicable']);
 opt('srhBlood',['A+','A−','B+','B−','AB+','AB−','O+','O−','Unknown']);
 opt('srhMuacUnit',['mm','cm']);opt('srhHbUnit',['g/dL','g/L','% (as recorded)']);
 opt('srhSugarUnit',['mmol/L','mg/dL']);
 opt('srhLocationDelivery',['Home/Community','MCH Facility','Other Facility','Unknown']);
 opt('srhModeDelivery',['SVD','AVD','Cesarean','Unknown']);
 opt('srhDateMethod',['Not documented','Recorded LMP','Recorded clinical EDD','Reported completed weeks']);
 opt('srhIPTp',['Not applicable','Not recorded','IPTp1','IPTp2','IPTp3','IPTp4','IPTp5 or more']);
 opt('srhTT',['Not recorded','Not applicable','TT1','TT2','TT3','TT4','TT5','Fully vaccinated']);
 opt('srhTTDose',['Not recorded','Not applicable','1st dose vaccinated','2nd dose vaccinated','Fully vaccinated']);
 opt('srhFpClient',['New client','Returning client (refill)','Other / not documented']);
 opt('srhFpMethod',['Not applicable','Combined oral contraceptive pills-new','Combined oral contraceptive pills-revisit','Progestin only oral contraceptive pills-new','Progestin only oral contraceptive pills-revisit','Emergency contraception-new','Emergency contraception-revisit','Injectable-new','Injectable-revisit','Implant-Insertion','Implant-Removal','General IUD insertion','IUD Removal','Condom-new','Condom-revisit','Other']);
 opt('srhFpTiming',['Not applicable','PP10','PPCS','PP48','IUD Removal']);
 opt('srhMaternalComplication',['None','Postpartum haemorrhage','Prolonged labour','Uterine rupture','Severe infection','Pre-eclampsia/eclampsia','Ectopic pregnancy','Other','Unknown']);
 opt('srhMaternalOutcome',['Discharge (recovered)','Referred','Maternal death','Discharged against medical advice','Still receiving care','Unknown']);
 opt('srhBirthOutcome',['Livebirth (single)','Livebirth (twins)','Stillbirth (single)','Stillbirth (twins)','Mixed twin outcome','Other / unknown']);
 opt('srhNewbornComplication',['None','Birth asphyxia','Delayed crying','Other','Unknown']);
 opt('srhNewbornOutcome',['Discharge (recovered)','Referred','Discharged against medical advice','Newborn death','Still receiving care','Not applicable','Unknown']);
 opt('srhBabySex',['Male','Female','Unknown']);
 opt('srhTwinStatus',['Livebirth','Stillbirth']);
 opt('srhPacMode',['MVA','D&C','Misoprostol','No need for removal','Other','Unknown']);
 opt('srhPacComplication',['Not applicable','Haemorrhage','Septicaemia','Shock','Cervical lacerations','Vaginal lacerations','Uterine perforation','Other','Unknown']);
 opt('srhContraception',['Not applicable','Oral contraceptive pills','Injectable','Implant','IUD','Tubal ligation','No method accepted','Condoms','Other']);
 opt('srhColor',['Red','Yellow','Green','Unknown']);
 opt('srhPresentation',['Cephalic','Breech','Shoulder / other','Unknown']);
 opt('srhLie',['Longitudinal','Transverse','Oblique','Unknown']);
 const yn=(id,label,extra={})=>sel(id,label,'srhYN',extra);
 const test=(id,label,extra={})=>sel(id,label,'srhTest',extra);
 const reactive=(id,label,extra={})=>sel(id,label,'srhReactive',extra);
 const identity=(label='Date of visit',clock=null)=>group('Visit and patient identification',[
    copy('c1'),copy('patientId'),copy('c2',{displayLabel:label}),...(clock?[time(clock,'In / encounter time')]:[]),...pick('c3','dob','c4','c5')
 ]);
 const address=()=>group('Community, individual identification and address',[copy('c9',{required:true}),...pick('c6','c7','refugeeUpazila','c12','campBlock','campSubBlock','c11','hostWard','c10','hostIdType','hostNid','hostBirthRegistration','hostHolding')]);
 const pwd=()=>[copy('c13'),copy('c14',{when:'c13',whenValue:'Yes'})];
 const consultation=()=>copy('c8',{required:true});
 const ancNumber=()=>txt('srhAncNumber','ANC number from source register (if available)');
 const ancLink=()=>txt('srhAncRef','Linked ANC register serial (if available)',{inputMode:'numeric',hint:'Use the saved ANC register serial, not the paper ANC number. The server verifies the patient and chronology.'});
 const link=(id,label)=>txt(id,label,{inputMode:'numeric',hint:'Use the saved register serial from the receipt. Patient identity and chronology are checked online.'});
 const gravida=()=>whole('srhGravida','Gravida (total pregnancies)');
 const parity=()=>whole('srhParity','Parity (pregnancies beyond 20 weeks)');
 const muac=()=>[num('srhMuac','MUAC measured value',0,1000),sel('srhMuacUnit','MUAC measurement unit','srhMuacUnit'),calc('srhMuacMm','MUAC (mm)','srhMuacMm',['srhMuac','srhMuacUnit'])];
 const hb=()=>[num('srhHb','Measured haemoglobin',0,1000),sel('srhHbUnit','Reported Hb unit','srhHbUnit')];
 const rbs=()=>[num('srhRbs','Measured blood glucose / RBS',0,5000),sel('srhRbsUnit','Reported blood glucose unit','srhSugarUnit')];
 const vitals=()=>[copy('c15',{displayLabel:'Blood pressure (systolic/diastolic, mmHg)'}),...pick('c16','c17','c18')];
 const med=()=>copy('c30',{displayLabel:'Provided treatment / medication'});
 const clinician=()=>copy('c32',{displayLabel:'Clinician on duty'});
 const registrar=()=>copy('c34',{displayLabel:'Registrar / data entry'});
 const comments=()=>area('srhRemarks','Remarks / comments');
 const referral=(destLabel='Receiving facility / destination')=>[
  yn('srhReferred','Referred to another facility?'),
  txt('srhReferralDestination',destLabel,{when:'srhReferred',required:true}),
  area('srhReferralReason','Reason for referral',{when:'srhReferred',required:true})
 ];
 const dating=()=>[
  sel('srhDateMethod','Pregnancy dating source','srhDateMethod',{required:true}),
  date('srhLmp','Recorded last menstrual period (LMP)',{when:'srhDateMethod',whenValue:'Recorded LMP',required:true}),
  f('srhEdd','Clinically recorded EDD','date',{when:'srhDateMethod',whenValue:'Recorded clinical EDD',required:true}),
  whole('srhGestationWeeks','Gestational age (completed weeks)',0,42),
  calc('srhGestationExact','Gestation from recorded date (weeks and days)','srhGestationExact',['srhDateMethod','c2']),
  calc('srhEddEstimate','LMP-based estimated due date (not confirmed clinical EDD)','srhEddEstimate',['srhLmp']),
  calc('srhEddRange','Approximate EDD range from reported completed weeks','srhEddRange',['srhDateMethod','srhGestationWeeks','c2'])
 ];
 const formNumber=()=>[sel('srhReferralFormAvailable','Referral form number documented?','ipdBinary',{required:true}),
    txt('srhReferralNumber','Referral form number',{when:'srhReferralFormAvailable',required:true}),
    txt('srhReferralMissing','Reason referral form number is unavailable',{when:'srhReferralFormAvailable',whenValue:'No',required:true})];
 const create=(tab,title,kind,department,description,groups,extra={})=>schema.registers.push({
    tab,title,description,department,srh:true,srhKind:kind,ageField:'c4',serviceDateField:'c2',
    clinicalLocation:{...opd.clinicalLocation,refugee:{...opd.clinicalLocation.refugee},host:{...opd.clinicalLocation.host}},
    clinicalIdentity:{...opd.clinicalIdentity},groups,...extra
 });
 create('SRH ANC','ANC Register','anc','srh','Antenatal care, pregnancy dating, screening, prevention and counselling.',[
  identity('Visit date'),group('ANC record',[ancNumber(),consultation(),parity(),whole('srhAncVisits','ANC visit number',1,99),calc('srhAncVisitBand','ANC visit reporting category','srhVisitBand',['srhAncVisits'])]),address(),
  group('Pregnancy assessment',[...dating(),...muac(),...pwd(),copy('c23',{displayLabel:'Diagnosis'}),yn('srhHighRisk','High-risk pregnancy identified?'),area('srhHighRiskDetails','Recorded high-risk findings',{when:'srhHighRisk',required:true}),yn('srhDanger','Danger sign identified?'),area('srhDangerDetails','Recorded danger sign(s)',{when:'srhDanger',required:true})]),
  group('Screening & investigations',[reactive('srhSyphilis','Syphilis screening / test result'),yn('srhPartnerTreated','Partner treated?'),yn('srhPmtctScreen','PMTCT screening status'),reactive('srhPmtctResult','PMTCT testing result'),...hb(),...rbs(),sel('srhBloodGroup','Blood group','srhBlood'),area('srhUrine','Urine analysis'),reactive('srhHbv','HBV status'),reactive('srhHcv','HCV status')]),
  group('Prevention, commodities and counselling',[sel('srhIptp','IPTp-SP recorded dose','srhIPTp'),sel('srhTtDose','Tetanus toxoid dose','srhTTDose'),yn('srhAnthelminthic','Anthelminthic provided?'),yn('srhItn','ITN provided?'),yn('srhCdk','CDK provided?'),yn('srhNewbornKit','Newborn kit distributed?'),yn('srhCounselBirth','Birth plan counselling'),yn('srhCounselIycf','IYCF-E counselling'),yn('srhCounselPpFp','Postpartum FP counselling'),area('srhCounselOther','Other counselling (recorded)'),yn('srhPostpartumFp','Postpartum FP done?'),med()]),group('Staff and notes',[registrar(),comments()])
 ]);
 create('SRH PNC','PNC Register','pnc','srh','Postnatal visit, maternal and newborn assessment, counselling and onward referral.',[
  identity('Date of visit'),group('Postnatal linkage',[txt('srhPncNumber','PNC number (source register)'),ancLink(),link('srhDeliveryRef','Linked delivery register serial (if available)'),consultation(),parity(),whole('srhPncVisits','PNC visit number',1,99),calc('srhPncVisitBand','PNC visit reporting category','srhVisitBand',['srhPncVisits'])]),address(),
  group('Delivery and maternal assessment',[yn('srhDeliveryKnown','Delivery date documented?',{required:true}),date('srhDeliveryDate','Date of delivery',{when:'srhDeliveryKnown',required:true}),calc('srhPostpartumDays','Days since delivery','srhDays',['srhDeliveryDate','c2']),sel('srhDeliveryLocation','Location of delivery','srhLocationDelivery'),yn('srhSkilledAttendant','Assisted by skilled birth attendant?'),sel('srhDeliveryMode','Mode of delivery','srhModeDelivery'),...muac(),...pwd(),area('srhVitals','Recorded vitals'),area('srhMaternalComplication','Postnatal complications identified'),med()]),
  group('Newborn and counselling',[sel('srhBabySex','Baby sex','srhBabySex'),num('srhBabyKg','Baby weight (kg, as measured)',0,25),yn('srhBcg','BCG vaccination taken?'),yn('srhVitK','Vitamin K provided?'),yn('srhHygiene','Hygiene counselling done?'),yn('srhNewbornDanger','Newborn danger sign?'),area('srhNewbornDangerDetails','Newborn danger sign(s)',{when:'srhNewbornDanger'}),yn('srhCounselIycf','IYCF counselling done?'),yn('srhPostpartumFp','Postpartum FP done?'),...referral()]),group('Staff and notes',[registrar(),comments()])
 ]);
 create('SRH FP','Family Planning Register','fp','srh','Family planning counselling, methods, follow-up and complications.',[
  identity('Visit date'),address(),group('Client and assessment',[sel('srhFpClient','Type of client','srhFpClient',{required:true}),parity(),...pwd(),yn('srhFpCounselled','Counselled on family planning?'),...vitals(),test('srhPregnancyTest','Pregnancy test result')]),
  group('Services and follow-up',[sel('srhFp1','FP service provided (selection 1)','srhFpMethod'),sel('srhFp2','FP service provided (selection 2)','srhFpMethod'),sel('srhFp3','FP service timing / selection 3','srhFpTiming'),area('srhFpComplication','Complications recorded'),...referral(),date('srhFollowupDate','Follow-up date (if occurred)'),f('srhNextDate','Next visit date','date'),area('srhReceivedService','Service received'),txt('srhProviderInitials','Health-care provider initials (source record)')]),group('Staff and notes',[registrar(),comments()])
 ]);
 create('SRH Maternity Admission','Maternity Admission Register','admission','maternity','Maternity admission, clinical assessment and referral.',[
  identity('Admission date',['srhAdmissionTime','Admission time']),group('Admission linkage',[txt('srhFatherName',"Father’s name (if documented)"),ancLink(),consultation(),calc('srhUnder18','Age under 18 years (0/1)','srhUnder18',['c4','dob','c2']),calc('srh18Plus','Age 18+ years (0/1)','srh18Plus',['c4','dob','c2'])]),address(),
  group('Pregnancy assessment',[...dating(),parity(),gravida(),...muac(),...pwd(),...vitals(),...hb(),area('srhUrine','Urinalysis findings'),test('srhPregnancyTest','Pregnancy test'),reactive('srhSyphilis','Syphilis test'),test('srhRdt','RDT recorded result'),...rbs(),num('srhFh','Fundal height (cm, if documented)',0,100),num('srhFhr','Fetal heart rate (beats/min, if documented)',0,300),sel('srhPresentation','Fetal presentation','srhPresentation'),sel('srhLie','Fetal lie','srhLie')]),
  group('Complaint and clinical care',[copy('c20'),copy('c23'),copy('c24'),med(),...referral()]),group('Staff and notes',[registrar(),comments()])
 ]);
 create('SRH Normal Delivery','Normal Delivery Register','delivery','maternity','Delivery, maternal outcome, and separate newborn records including twin outcomes.',[
  identity('Register entry date'),group('Delivery linkage',[txt('srhFatherName',"Father’s name (if documented)"),ancLink(),link('srhAdmissionRef','Linked maternity admission serial (if available)'),parity(),whole('srhAncVisits','Number of ANC visits',0,99)]),address(),
  group('Pregnancy and delivery',[date('srhDeliveryDate','Actual date of delivery',{required:true}),time('srhDeliveryTime','Actual time of delivery'),...dating(),...pwd(),reactive('srhSyphilis','Syphilis screening result'),sel('srhTt','TT vaccination','srhTT'),yn('srhIptpTreatment','IPTp-SP treatment recorded?'),sel('srhDeliveryLocation','Location of delivery','srhLocationDelivery'),txt('srhDeliveryAttendant','Delivery attended by'),sel('srhDeliveryMode','Mode of delivery','srhModeDelivery',{required:true}),sel('srhMaternalComplication','Maternal complication','srhMaternalComplication'),area('srhMaternalComplicationOther','Other complication',{when:'srhMaternalComplication',whenValue:'Other',required:true}),sel('srhMaternalOutcome','Maternal outcome','srhMaternalOutcome',{required:true})]),
  group('Birth outcomes and newborn care',[sel('srhBirthOutcome','Birth outcome','srhBirthOutcome',{required:true}),calc('srhLiveBirths','Live births','srhLiveBirths',['srhBirthOutcome']),calc('srhStillBirths','Stillbirths','srhStillBirths',['srhBirthOutcome']),
    sel('srhTwin1Status','Mixed twin: first newborn birth status','srhTwinStatus',{when:'srhBirthOutcome',whenValue:'Mixed twin outcome',required:true}),
    sel('srhTwin2Status','Mixed twin: second newborn birth status','srhTwinStatus',{when:'srhBirthOutcome',whenValue:'Mixed twin outcome',required:true}),
    ...[1,2].flatMap(i=>[sel('srhBaby'+i+'Sex','Baby '+i+' sex','srhBabySex'),num('srhBaby'+i+'Weight','Baby '+i+' birth weight (grams)',0,9000,{integer:true}),yn('srhBaby'+i+'Resuscitated','Baby '+i+' resuscitated?'),sel('srhBaby'+i+'Complication','Baby '+i+' complication','srhNewbornComplication'),area('srhBaby'+i+'ComplicationOther','Baby '+i+' other complication',{when:'srhBaby'+i+'Complication',whenValue:'Other',required:true}),sel('srhBaby'+i+'Outcome','Baby '+i+' neonatal outcome','srhNewbornOutcome')])
  ]),group('Post-delivery care',[yn('srhPostpartumFp','Postpartum FP counselling'),yn('srhCounselIycf','IYCF counselling'),yn('srhNewbornKit','Newborn kit distributed?'),area('srhDeliveryComments','Comments / reasons for referral'),yn('srhMinorSurgery','Minor surgical procedure done?'),clinician(),registrar(),comments()])
 ]);
 const referralContacts=[txt('srhAttendant','Attendant name (if documented)'),txt('srhAttendantPhone','Attendant contact (if documented)',{inputMode:'tel'}),copy('c23',{displayLabel:'Diagnosis'})];
 create('SRH Referral In','SRH Referral In','referral-in','srh','Incoming referral with form number, facility and follow-up.',[
  identity('Referral date',['srhReferralTime','Referral time']),group('Referral linkage',[...formNumber(),link('srhAdmissionRef','Linked maternity admission serial (if available)')]),address(),
  group('Referral details',[...referralContacts.map(x=>({...x})),sel('srhColour','Recorded colour / triage category','srhColor'),area('srhReferralReason','Reason for referral',{required:true}),txt('srhReferringFacility','Referring facility',{required:true}),txt('srhReferringOfficer','Name of referring officer'),area('srhReferralOutcome','Follow-up outcome')])
 ]);
 create('SRH Referral Out','SRH Referral Out','referral-out','srh','Outgoing referral, receiving facility and follow-up.',[
  identity('Referral date',['srhReferralTime','Referral time']),group('Referral linkage',[...formNumber(),link('srhAdmissionRef','Linked maternity admission serial (if available)')]),address(),
  group('Referral details',[...referralContacts.map(x=>({...x})),area('srhReferralReason','Reason for referral',{required:true}),txt('srhReferralDestination','Receiving facility / hospital',{required:true}),copy('c32',{displayLabel:'Duty doctor'}),area('srhReferralOutcome','Follow-up outcome'),comments()])
 ]);
 create('SRH Ultrasound','Ultrasound Register','ultrasound','srh','Ultrasound indication, type and report.',[
  identity('Ultrasound date'),address(),group('Investigation',[...pwd(),area('srhIndication','Indication',{required:true}),txt('srhUsgName','Name / type of USG',{required:true}),area('srhUsgReport','Recorded ultrasound report'),comments()])
 ]);
 create('SRH PAC','PAC Register','pac','srh','Recorded post-abortion care assessment, procedure, complications and contraception.',[
  identity('Visit date'),address(),group('Assessment and management',[parity(),whole('srhPacWeeks','Gestational weeks as recorded',0,42),sel('srhPacMode','Primary uterine evacuation mode','srhPacMode'),area('srhPacModeOther','Other documented mode',{when:'srhPacMode',whenValue:'Other',required:true}),
  ...[1,2,3].map(i=>sel('srhPacComp'+i,'Complication '+i,'srhPacComplication')),area('srhPacCompOther','Other complications (if applicable)'),med()]),
  group('Counselling and referral',[yn('srhFpCounselled','FP counselling done?'),sel('srhContraception1','Contraception before discharge (method 1)','srhContraception'),sel('srhContraception2','Contraception before discharge (method 2)','srhContraception'),...referral(),txt('srhProviderInitials','Health-care provider initials'),copy('c32',{displayLabel:'Clinician on site'}),txt('srhDutyClinician','Clinician on duty'),comments()])
 ]);
 create('SRH ASRH Session','ASRH Session Register','asrh','srh','Adolescent session attendance, topics and kit distribution.',[
  identity('Session date'),address(),group('Session attendance and support',[txt('srhSession','Session / session ID',{required:true}),txt('srhMotherName','Mother’s name (only if documented)'),area('srhSessionTopic','Session topic',{required:true}),txt('srhConductedBy','Conducted by',{required:true}),yn('srhKitIssued','Kit distributed?'),txt('srhKitName','Name of kit',{when:'srhKitIssued',required:true}),yn('srhKitSignature','Source distribution signature documented?',{when:'srhKitIssued'}),...pwd(),copy('c32',{displayLabel:'Clinician on site'}),txt('srhDutyClinician','Clinician on duty')])
 ]);
 create('SRH High Risk','High Risk ANC Register','high-risk','maternity','High-risk ANC case, recorded diagnosis, risk colour and follow-up.',[
  identity('Visit date'),group('ANC linkage',[ancNumber(),ancLink()]),address(),group('High-risk clinical assessment',[txt('srhCase','Case / recorded category'),copy('c23',{displayLabel:'Diagnosis'}),sel('srhColour','Recorded risk colour','srhColor'),area('srhTreatment','Treatment as recorded'),area('srhFollowup','Follow-up plan / outcome'),comments()])
 ]);
 create('SRH Maternity Observation','Maternity Observation Register','observation','maternity','Maternity observation, clinical findings, treatment and referral.',[
  identity('Date of visit'),group('Encounter linkage',[consultation(),link('srhAdmissionRef','Linked maternity admission serial (if available)')]),address(),
  group('Examination',[...pwd(),...vitals(),...muac(),num('srhWeight','Weight (kg)',0,350),copy('c20'),area('srhHistory','Past / family history'),area('srhPhysicalExam','Physical examination'),copy('c22'),num('srhRecordedCvd','Recorded CVD risk (%)',0,100,{hint:'WHO adult chart is available only if a clinician confirms eligibility; do not apply it to pregnancy.'}),copy('c23',{displayLabel:'Provisional diagnosis'}),area('srhDifferential','Differential diagnosis'),med()]),
  group('Referral and follow-up',[area('srhReferralReason','Referral reason'),txt('srhRefHealth','Received from health facility'),txt('srhRefChw','Received from CHW / other services'),txt('srhReferralDestination','Referred to (facility name)'),f('srhFollowupPlan','Follow-up plan date','date'),area('srhFollowupOutcome','Follow-up outcome'),clinician(),comments()])
 ]);
 const infection=()=>[test('srhPregnancyTest','Pregnancy test'),reactive('srhSyphilis','Syphilis test'),reactive('srhHiv','HIV test'),test('srhMalaria','Malaria test'),reactive('srhHbv','HBsAg status'),reactive('srhHcv','HCV status'),sel('srhBloodGroup','Blood group','srhBlood')];
 create('SRH OT','OT Register','ot','ot','Operation theatre register, documented operation, investigations and provider details.',[
  identity('OT date',['srhOtInTime','In time']),group('OT linkage',[txt('srhPaperReg','Paper OT registration number'),link('srhAdmissionRef','Linked maternity admission serial (if available)'),link('srhPreOpRef','Linked pre-operative register serial (if available)')]),address(),
  group('Procedure and investigations',[area('srhIndication','Indication',{required:true}),txt('srhOperation','Name of operation',{required:true}),num('srhFhr','Fetal heart rate (beats/min, if documented)',0,300),area('srhBabyNote','Baby note (if applicable)'),reactive('srhHiv','HIV test'),reactive('srhHbv','HBsAg status'),reactive('srhHcv','HCV status'),sel('srhBloodGroup','Blood group','srhBlood'),txt('srhSurgeon','Name of surgeon'),txt('srhAnaesthesiologist','Name of anaesthesiologist'),txt('srhAssistant','Name of assistant'),txt('srhAnesthesia','Nature of anaesthesia'),comments()])
 ]);
 create('SRH Pre-Operative','Pre-Operative Register','pre-op','ot','Pre-operative clinical and transfer records.',[
  identity('Pre-operative date',['srhPreInTime','In time']),group('Encounter linkage',[link('srhAdmissionRef','Linked maternity admission serial (if available)')]),address(),
  group('Pre-operative assessment',[copy('c20'),...infection(),copy('c23',{displayLabel:'Diagnosis at initiating facility'}),area('srhOtReason','Reason for OT'),area('srhAnaestheticCheck','Pre-anaesthetic check-up (recorded)'),clinician(),yn('srhHighRisk','High risk documented?'),area('srhAdvice','Recorded advice'),area('srhOtPlan','Plan of OT'),area('srhPreManagement','Pre-operative management'),txt('srhTransferPerson','Transferring responsible person'),txt('srhReceivingPerson','Receiving responsible person for OT'),txt('srhReceivingDoctor','Patient receiving doctor'),txt('srhOutDoctor','Patient out doctor'),...referral(),date('srhExitDate','Exit date (if known)'),time('srhExitTime','Patient exit time'),comments()])
 ]);
 create('SRH Post-Operative','Post-Operative Register','post-op','ot','Post-operative care, procedure timing, transfer and exit.',[
  identity('Post-operative record date',['srhPostInTime','In time']),group('Encounter linkage',[link('srhOtRef','Linked OT register serial (if available)'),link('srhPreOpRef','Linked pre-operative register serial (if available)'),link('srhAdmissionRef','Linked maternity admission serial (if available)')]),address(),
  group('Procedure and investigations',[copy('c20'),...infection(),copy('c23',{displayLabel:'Diagnosis at initiating facility'}),txt('srhOperation','Name of OT / operation'),date('srhOtStartDate','OT starting date'),time('srhOtStartTime','OT starting time'),date('srhOtEndDate','OT ending date'),time('srhOtEndTime','OT ending time'),calc('srhOtMinutes','OT duration (minutes)','srhDuration',['srhOtStartDate','srhOtStartTime','srhOtEndDate','srhOtEndTime']),txt('srhSurgeon','Surgeon'),txt('srhAssistantSurgeon','Assistant surgeon'),txt('srhAnaesthesiologist','Anaesthesiologist'),txt('srhAssistantAnaesthesiologist','Assistant anaesthesiologist'),yn('srhTransfusion','Blood transfusion recorded?'),med(),area('srhBabyNote','Baby note (if applicable)')]),
  group('Transfer and exit',[txt('srhReceivingDoctor','Receiving doctor'),txt('srhReceivingNurse','Receiving nurse'),txt('srhOutDoctor','Out doctor'),txt('srhOutNurse','Out nurse'),...referral(),date('srhExitDate','Exit / discharge date (if known)'),time('srhExitTime','Exit / discharge time'),area('srhComments','Comments'),comments()])
 ]);
 // GBV is a separately permissioned, coded-only register. It must never participate
 // in routine patient identity lookup or cross-register demographic linking.
 opt('srhGVisit',['First visit','Follow-up','Unknown']);
 schema.registers.push({tab:'SRH GBV Confidential',title:'GBV Confidential Register',description:'Coded survivor service records only. No names, addresses, DOB, phone or national ID. Clinical care is recorded, never inferred. Restricted access.',
 department:'srh',srh:true,srhKind:'gbv',sensitive:true,ageField:'c4',serviceDateField:'c2',clinicalLocation:null,clinicalIdentity:{},groups:[
  group('Confidential coded consultation',[copy('c1'),copy('patientId',{displayLabel:'GBV record reference (optional)'}),copy('c2',{displayLabel:'Date of consultation'}),time('srhGConsultTime','Consultation time (if documented)'),txt('c3','Non-identifying client code',{required:true,hint:'Use the assigned survivor code, never a name, telephone, NID, FCN or ordinary PHD patient ID.'}),copy('c4'),copy('c5'),
   date('srhGIncidentDate','Recorded incident date (if known)'),time('srhGIncidentTime','Recorded incident time (if known)'),calc('srhGHours','Hours from recorded incident to consultation','srhGHours',['srhGIncidentDate','srhGIncidentTime','c2','srhGConsultTime']),calc('srhGTimeBand','Elapsed time category (source reporting)','srhGTimeBand',['srhGIncidentDate','srhGIncidentTime','c2','srhGConsultTime']),sel('srhGVisit','Visit type','srhGVisit',{required:true}),txt('srhGReporting','Reporting code (code 1 as documented)'),txt('srhGReferredBy','Referral source code (code 2; first visit)',{when:'srhGVisit',whenValue:'First visit'})]),
  group('Recorded symptoms and violence categories',[
   area('srhGInjury','Presenting symptom category: injuries (coded, no identifying detail)'),area('srhGSrh','Sexual / reproductive health condition code (3)'),area('srhGMental','Mental / emotional problem code (4)'),area('srhGSymOther','Other coded symptom'),
   yn('srhGPhysical','Physical violence recorded?'),yn('srhGSexual','Sexual violence recorded?'),yn('srhGRape','Rape recorded?'),calc('srhGRape72Code','Source reporting code 72 (recorded rape within 72 hours)','srhGRape72Code',['srhGRape','srhGIncidentDate','srhGIncidentTime','c2','srhGConsultTime']),yn('srhGPsych','Psychological / emotional violence recorded?'),yn('srhGOther','Other violence recorded?'),txt('srhGPerpetrator','Perpetrator category / relationship code only (no names)')]),
  group('Clinical care actually recorded (not recommendations)',[
   ...[['srhGFirstLine','First-line support'],['srhGSafety','Safety assessment'],['srhGWound','Injuries / wound care'],['srhGTetanus','Tetanus prophylaxis'],['srhGHeadExam','Head-to-toe / genital examination'],['srhGEmergencyContraception','Emergency contraception'],['srhGPregnancyTest','Pregnancy test'],['srhGPEP','HIV PEP'],['srhGHivTest','HIV test'],['srhGSTI','STI prevention / treatment'],['srhGMR','Menstrual regulation']].map(([id,label])=>yn(id,label+' recorded?')),area('srhGOtherCare','Other care code'),area('srhGAdditionalOther','Other additional care code')]),
  group('External referrals and follow-up recorded',[
   ...[['srhGRefClinical','Clinical care at higher-level facility'],['srhGRefCrisis','Crisis intervention counselling'],['srhGRefPolice','Police'],['srhGRefLegal','Legal aid'],['srhGRefChildProtection','Child protection'],['srhGRefCaseManagement','GBV case management'],['srhGRefMental','Mental health']].map(([id,label])=>yn(id,label+' referral recorded?')),area('srhGRefOther','Other external referral code'),txt('srhGProvider','Provider initials (as documented)'),area('srhGFollowup','Coded follow-up plan (no identifying details)'),area('srhGRemarks','Non-identifying remarks only')])
 ]});

}
