// Five active clinical registers from the IPD workbook. Only schema and
// documented validation choices are represented; no patient records are included.
export function addIpdRegisters(schema){
 const opd=schema.registers.find(r=>r.tab==='OPD');
 const master=new Map(opd.groups.flatMap(g=>g.fields).map(f=>[f.id,f]));
 const copy=(id,extra={})=>({...master.get(id),...extra});
 const pick=(...ids)=>ids.map(id=>copy(id));
 const f=(id,label,type,extra={})=>({id,label,type,...extra});
 const select=(id,label,options,extra={})=>f(id,label,'select',{options,...extra});
 const text=(id,label,extra={})=>f(id,label,'text',extra);
 const area=(id,label,extra={})=>f(id,label,'textarea',extra);
 const num=(id,label,min,max,extra={})=>f(id,label,'number',{min,max,...extra});
 const date=(id,label,extra={})=>f(id,label,'date',{past:true,...extra});
 const time=(id,label,extra={})=>f(id,label,'time',extra);
 const calc=(id,label,calculation,derivedFrom)=>f(id,label,'calculated',{calculation,derivedFrom});
 const group=(title,fields)=>({title,fields});
 const opt=(name,values)=>schema.options[name]=values.map(value=>({value,label:value}));
 opt('ipdBinary',['No','Yes']);opt('ipdKnown',['Unknown','No','Yes']);
 opt('ipdAdmissionType',['New','Revisit']);
 opt('ipdExitReason',['Discharged','Referred','Left against medical advice','Absconded','Died','Other','Unknown']);
 opt('ipdTestResult',['Not done','Positive','Negative','Indeterminate','Pending','Not applicable']);
 opt('ipdHbUnit',['g/dL','g/L','% (as recorded)']);
 opt('ipdMuacUnit',['mm','cm']);
 opt('ipdReferralSource',['OPD','IPD','ER']);
 opt('ipdEcgDepartment',['IPD','OPD','ER','Emergency','NCD','Maternity','SRH','SCANU','OT','Other']);
 const identity=(label='Date of service',clock=null)=>group('Patient identification and encounter',[
   copy('c1'),copy('patientId'),copy('c2',{displayLabel:label}),
   ...(clock?[time(clock[0],clock[1],clock[2]||{})]:[]),
   ...pick('c3','dob','c4','c5'),calc('ipdExactAge','Exact age at service (reported DOB)','ageInMonthsAndDays',['dob','c2'])
 ]);
 const address=()=>group('Community, individual identification and address',[
   copy('c9',{required:true}),...pick('c6','c7','refugeeUpazila','c12','campBlock','campSubBlock','c11','hostWard','c10','hostIdType','hostNid','hostBirthRegistration','hostHolding'),
   area('ipdAddressDetail','Additional address details (if documented)')
 ]);
 const link=(extra={})=>text('ipdAdmissionRef','IPD admission serial (from saved IPD Register receipt)',{inputMode:'numeric',hint:'Use the IPD admission register serial, not Patient ID or a referral number. Linked identity and episode dates are verified on the server.',...extra});
 const referralForm=()=>[
    select('ipdFormAvailable','Referral form number available?','ipdBinary',{required:true}),
    text('ipdReferralNumber','Referral form number',{when:'ipdFormAvailable',whenValue:'Yes',required:true}),
    text('ipdMissingFormReason','Why referral form number is unavailable',{when:'ipdFormAvailable',whenValue:'No',required:true})
 ];
 const chief=()=>copy('c20',{displayLabel:'Patient complaint'});
 const diagnosis=()=>copy('c23',{displayLabel:'Diagnosis'});
 const create=(tab,title,kind,description,groups)=>schema.registers.push({
   tab,title,description,department:'ipd',ipdKind:kind,ageField:'c4',serviceDateField:'c2',
   clinicalLocation:{...opd.clinicalLocation,refugee:{...opd.clinicalLocation.refugee},host:{...opd.clinicalLocation.host}},
   clinicalIdentity:{...opd.clinicalIdentity},groups
 });
 create('IPD Register','IPD Admission Register','admission','Inpatient admission, clinical assessment, treatment and discharge. Complete discharge through the approved record editing workflow.',[
   identity('Admission date',['ipdAdmissionTime','Admission time (if documented)']),
   group('Admission and reporting indicators',[
      text('ipdPaperRegistration','Previous paper registration number (if available)'),
      select('ipdAdmissionType','Admission type','ipdAdmissionType',{required:true}),
      calc('ipdNewFlag','New admission (0/1)','ipdNewFlag',['ipdAdmissionType']),
      calc('ipdRevisitFlag','Revisit (0/1)','ipdRevisitFlag',['ipdAdmissionType']),
      calc('ipdAgeCategory','Detailed reporting age group','ipdAgeCategory',['c4','dob','c2']),
      calc('ipdAgeUnder5','Age group 0–59 months (0/1)','ipdUnder5',['c4','dob','c2']),
      calc('ipdAge5To17','Age group 5–17 years (0/1)','ipd5To17',['c4','dob','c2']),
      calc('ipdAge18Plus','Age group 18 years and above (0/1)','ipd18Plus',['c4','dob','c2'])
   ]),
   address(),
   group('Patient profile and measurements',[
      calc('ipdRefugeeFlag','Refugee (0/1)','ipdRefugee',['c9']),
      calc('ipdHostFlag','Host community (0/1)','ipdHost',['c9']),
      select('ipdDisability','Person with disability','ipdKnown',{required:true}),
      calc('ipdChildPwd','Child or person with disability (0/1)','ipdChildPwd',['c4','dob','c2','ipdDisability']),
      num('ipdMuacValue','MUAC measured value',0,1000),
      select('ipdMuacUnit','MUAC measurement unit','ipdMuacUnit'),
      calc('ipdMuacMm','MUAC normalized to mm','ipdMuacMm',['ipdMuacValue','ipdMuacUnit'])
   ]),
   group('Complaint, investigations and diagnosis',[
      chief(),copy('c22'),copy('c23'),copy('c24'),
      num('ipdHb','Hb measured value (as documented)',0,1000),
      select('ipdHbUnit','Hb unit (as documented)','ipdHbUnit'),
      area('ipdUrine','Urine analysis (recorded findings)'),
      select('ipdPregnancyTest','Pregnancy test result','ipdTestResult'),
      select('ipdSyphilis','Syphilis test result','ipdTestResult'),
      select('ipdRdt','RDT result','ipdTestResult'),
      text('ipdRdtType','RDT assay / type (if documented)'),
      area('ipdImaging','Imaging investigations')
   ]),
   group('Treatment and onward referral',[
      copy('c30'),select('ipdReferralMade','Referral made during this admission?','ipdBinary',{required:true}),
      area('ipdReferralReason','Referral reason',{when:'ipdReferralMade',whenValue:'Yes',required:true}),
      text('ipdReferralDestination','Referral destination',{when:'ipdReferralMade',whenValue:'Yes',required:true}),
      area('ipdComments','Comments')
   ]),
   group('Exit and discharge',[
      select('ipdExitRecorded','Patient exited the inpatient unit?','ipdBinary',{required:true}),
      date('ipdExitDate','Exit / discharge date',{when:'ipdExitRecorded',whenValue:'Yes',required:true}),
      time('ipdExitTime','Exit time (if documented)',{when:'ipdExitRecorded',whenValue:'Yes'}),
      select('ipdExitReason','Reason of exit','ipdExitReason',{when:'ipdExitRecorded',whenValue:'Yes',required:true}),
      area('ipdExitOther','Other exit reason',{when:'ipdExitReason',whenValue:'Other',required:true}),
      calc('ipdLengthStay','Length of stay (calendar days)','ipdLengthStay',['c2','ipdExitDate']),
      text('ipdFrom','From / originating facility (if documented)')
   ]),
   group('Staff and data entry',[copy('c32'),copy('c34',{displayLabel:'Data entry / registrar'})])
 ]);
 create('IPD Referral In','IPD Referral In Register','referral-in','Incoming referrals with verified patient identity and optional admission episode linkage.',[
    identity('Referral date',['ipdReferralTime','Referral time',{required:true}]),
    group('Referral identification',[...referralForm(),link()]),address(),
    group('Referral details',[
      text('ipdAttendant','Attendant name (if applicable)'),text('ipdAttendantPhone','Attendant contact number (if available)',{inputMode:'tel'}),
      diagnosis(),area('ipdReferralReason','Reason for referral',{required:true}),
      text('ipdReferralFacility','Referring facility',{required:true}),
      area('ipdReferralOutcome','Follow-up outcome (if known)')
    ])
 ]);
 create('IPD Referral Out','IPD Referral Out Register','referral-out','Outgoing referrals from OPD, inpatient and emergency care; episode verification for IPD referrals.',[
    identity('Referral date',['ipdReferralTime','Referral time',{required:true}]),
    group('Referral identification',[
      select('ipdSourceDepartment','Originating department','ipdReferralSource',{required:true}),
      link(),...referralForm()
    ]),address(),
    group('Referral details',[
      text('ipdAttendant','Attendant name (if applicable)'),text('ipdAttendantPhone','Attendant contact number (if available)',{inputMode:'tel'}),
      diagnosis(),area('ipdReferralReason','Reason for referral',{required:true}),
      text('ipdReferralDestination','Receiving facility / hospital',{required:true}),
      copy('c32',{displayLabel:'Duty doctor'}),area('ipdReferralOutcome','Follow-up outcome (if known)'),
      select('ipdRhuSent',"Sent to Cox’s Bazar RHU?",'ipdKnown',{required:true}),
      area('ipdRhuOutcome','RHU follow-up outcome (if known)',{when:'ipdRhuSent',whenValue:'Yes'})
    ])
 ]);
 create('IPD Observation','IPD Observation Register','observation','Observation encounters, care and verified observation end time; link an admission where applicable.',[
    identity('Observation start date',['ipdObservationInTime','In time',{required:true}]),
    group('Encounter linkage',[link()]),address(),
    group('Observation and management',[
      diagnosis(),area('ipdManagement','Management / care recorded'),
      select('ipdObservationComplete','Observation completed?','ipdBinary',{required:true}),
      date('ipdObservationOutDate','Observation end date',{when:'ipdObservationComplete',whenValue:'Yes',required:true}),
      time('ipdObservationOutTime','Out time',{when:'ipdObservationComplete',whenValue:'Yes',required:true}),
      calc('ipdObservationMinutes','Observation duration (minutes)','ipdObservationMinutes',['c2','ipdObservationInTime','ipdObservationOutDate','ipdObservationOutTime']),
      area('ipdRemarks','Remarks')
    ])
 ]);
 create('ECG','ECG Register','ecg','ECG procedure records and paper use, linked to inpatient admission when applicable.',[
    identity('ECG date',['ipdEcgTime','ECG time',{required:true}]),
    group('Department and encounter linkage',[
      select('ipdEcgDepartment','Department','ipdEcgDepartment',{required:true}),
      text('ipdEcgDepartmentOther','Other department',{when:'ipdEcgDepartment',whenValue:'Other',required:true}),
      link()
    ]),address(),
    group('ECG procedure',[
      diagnosis(),num('ipdEcgPaper','Number of ECG paper sheets',0,1000,{integer:true,required:true,hint:'Use 0 if no paper was used; enter the actual count.'}),
      text('ipdDutyPerson','Duty person name',{required:true}),area('ipdRemarks','Remarks')
    ])
 ]);
}
