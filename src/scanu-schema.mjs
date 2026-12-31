// SCANU Admission Register / Refer Out, using original header and coded Guide
// metadata only. No patient records or household identifier values are included.
export function addScanuRegisters(schema){
 const opd=schema.registers.find(r=>r.tab==='OPD'),master=new Map(opd.groups.flatMap(g=>g.fields).map(f=>[f.id,f]));
 const copy=(id,extra={})=>({...master.get(id),...extra}),pick=(...ids)=>ids.map(id=>copy(id));
 const f=(id,label,type,extra={})=>({id,label,type,...extra}),group=(title,fields)=>({title,fields});
 const sel=(id,label,options,extra={})=>f(id,label,'select',{options,...extra});
 const date=(id,label,extra={})=>f(id,label,'date',{past:true,...extra});
 const txt=(id,label,extra={})=>f(id,label,'text',extra), area=(id,label,extra={})=>f(id,label,'textarea',extra);
 const num=(id,label,min,max,extra={})=>f(id,label,'number',{min,max,...extra});
 const time=(id,label,extra={})=>f(id,label,'time',extra);
 const calc=(id,label,calculation,derivedFrom,extra={})=>f(id,label,'calculated',{calculation,derivedFrom,...extra});
 const opt=(id,values)=>schema.options[id]=values.map(value=>({value,label:value}));
 const multi=(id,label,multiChoices,extra={})=>area(id,label,{multiChoices,hint:'Choose recorded value(s). Separate multiple values with semicolon (;).',...extra});
 opt('scanuYesNo',['No','Yes']);
 opt('scanuSex',['Boy','Girl','Other']);
 opt('scanuDeliveryMode',['Normal vaginal delivery (NVD)','Caesarean section (C-section)','Assisted vaginal delivery','Other','Not documented']);
 opt('scanuTreatmentResult',['Discharge with Advice','Discharge on Request','Discharge on Risk Bond','Absconded','Death','Referred (as documented)','Not documented']);
 opt('scanuFollowOutcome',['Healthy','Unhealthy','Death']);
 opt('scanuReferralCategory',['SCANU','IPD','Emergency']);
 opt('scanuReferralOutcome',['Cured','Improved','Not Improved','Death','Other Information','Pending / not documented']);
 const anomalies=['None / N/A','Anencephaly','Cleft Lip','Cleft Palate','Imperforate Anus','Spina Bifida','Polydactyly','Oligodactyly','Adactyly','Hypospadias','Others'];
 const reasons=['Pre-maturity','LBW (Low Birth Weight)','Birth Asphyxia','Jaundice','Neonatal Sepsis','Hypothermia','Hyperthermia','Respiratory Distress','Hypoglycemia','Hyperglycemia','Apnea','Convulsion','Others'];
 const complications=['None','Jaundice','Neonatal Sepsis','Hypothermia','Hyperthermia','Respiratory Distress','Hypoglycemia','Hyperglycemia','Apnea','Convulsion','Poor Feeding','Abdominal Distension','Hemorrhagic Disorder in Neonate','Others'];
 const treatments=['Thermal Care','Oxygen Therapy','I/V Fluid','Antibiotics','Phototherapy','CPAP','Ventilator','Blood Transfusion','Others'];
 const diagnoses=['Pre-term (P07.3)','Low Birth Weight (LBW) (P07.1)','Neonatal Jaundice (P59.9)','Sepsis (P36.9)','Perinatal Asphyxia (PNA) (P21.0)','Transient Tachypnea of Newborn (TTN) (P22.1)','Respiratory Distress Syndrome (RDS) (P22.0)','Meconium Aspiration Syndrome (P24)','Shock (R57.9)','Pneumonia (J18.9)','Hyperglycaemia (R73.9)','Hypoglycemia (E16.2)','Meningitis (P36.0)','Acute Kidney Injury (AKI) (N17.9)','Hyponatremia (E87.1)','TORCH Infection (P00.2)','Others'];
 const identity=(admission)=>group('Newborn identification and age',[
  copy('patientId',{hint:'Use the newborn’s own Dataverse Patient ID, never the mother’s or a sibling’s.'}),
  copy('c3',{displayLabel:'Patient name (newborn as recorded)'}),
  copy('dob',{required:false,hint:'Use the reported date of birth; never invent an exact birth date.'}),
  copy('c4',{required:true,...(admission?{ageUnit:'days',min:0,max:36600}:{ageUnits:['years','months','days']}),hint:'Automatically calculated from reported DOB; if unavailable enter the documented age. Any DOB derived from age is estimated, not a reported birth date.'}),
  sel('c5','Sex (as recorded)','scanuSex',{required:true}),
  ...(admission?[time('scanuBirthTime','Time of birth (if documented)'),calc('scanuAdmissionAgeDays','Age at admission (calendar days from reported DOB)','scanuAdmissionAgeDays',['dob','c2'])]:[
    calc('scanuReferralAgeDays','Age at referral (calendar days from reported DOB)','scanuAdmissionAgeDays',['dob','c2'])])
 ]);
 const address=()=>group('Community, address and identifiers',[
   copy('c9',{required:true}),
   copy('c6',{displayLabel:'Family counting number (if documented)',hint:'Household identifier; does not uniquely identify this newborn.'}),
   copy('c7',{displayLabel:'Newborn’s own ProGres identifier (if verified)',hint:'Do not enter a mother’s or sibling’s ProGres ID here.'}),
   ...pick('refugeeUpazila','c12','campBlock','campSubBlock','c11','hostWard','c10','hostIdType','hostNid','hostBirthRegistration','hostHolding'),
   txt('scanuSourceFamilyId','FCN / MRC / UP holding number as written on source (if not already mapped)'),
   txt('scanuSourceIndividualId','NID / ProGres as written on source (if owner not verified)',{hint:'Stored as a source note only; never used to merge patient identities.'}),
   txt('scanuHouseShade','House / shade / shelter as recorded'),
   txt('scanuDistrict','District (if documented)'),
   area('scanuAddressDetail','Additional source address (if documented)')]);
 const create=(tab,title,kind,description,groups)=>schema.registers.push({tab,title,department:'scanu',scanuKind:kind,description,ageField:'c4',serviceDateField:'c2',
   clinicalLocation:{...opd.clinicalLocation,refugee:{...opd.clinicalLocation.refugee},host:{...opd.clinicalLocation.host}},clinicalIdentity:{...opd.clinicalIdentity},groups});
 create('SCANU Admission','SCANU Admission Register','admission','Special Care Newborn Unit (SCANU) admission, documented measurements, care, referral, discharge and follow-up. Record clinical findings from the source; this form does not diagnose or prescribe.',[
  group('Admission & registration',[
   copy('c1'),copy('c2',{displayLabel:'Date of admission'}),time('scanuAdmissionTime','Time of admission',{required:true}),
   txt('scanuAdmissionNo','Facility registration number',{required:true,hint:'Copy registration number exactly, preserving leading zeros. Newborn/episode identifier, not maternal number.'}),
   sel('scanuDeliveryMode','Mode of delivery','scanuDeliveryMode',{required:true}),
   txt('scanuDeliveryOther','Other mode as documented',{when:'scanuDeliveryMode',whenValue:'Other',required:true}),
   calc('reportingMonth','Admission reporting month','serviceMonth',['c2'])
  ]),identity(true),
  group('Parent / caregiver information',[
   txt('scanuFather','Father’s name (if recorded)'),txt('scanuMother','Mother’s name (if recorded)'),
   txt('scanuMotherRegistration','Mother’s registration number (M/Regi No)',{hint:'Maternal identifier only — do not use as infant patient ID.'}),
   txt('scanuContactPhone','Contact number (if documented)',{inputMode:'tel'})
  ]),address(),
  group('Baby note and gestation',[
   num('scanuWeight','Baby-note recorded weight (kg)',0,30,{hint:'Enter measured weight in kilograms as documented.'}),
   num('scanuApgar1','Apgar score at 1 minute',0,10,{integer:true}),
   num('scanuApgar5','Apgar score at 5 minutes',0,10,{integer:true}),
   num('scanuApgar10','Apgar score at 10 minutes',0,10,{integer:true}),
   sel('scanuPreterm','Was baby pre-term? (source clinical assessment)','scanuYesNo',{required:true}),
   num('scanuGestationWeeks','Documented completed gestation weeks',0,45,{integer:true,hint:'Record the clinical gestational assessment; exact completed weeks, not estimated from weight.'}),
   num('scanuGestationDays','Additional gestation days (if known)',0,6,{integer:true}),
   multi('scanuAnomalies','Congenital anomalies',anomalies),
   area('scanuAnomalyOther','Congenital anomalies — others specify',{when:'scanuAnomalies',whenContains:'Others',required:true})
  ]),
  group('Referral in and admission assessment',[
   sel('scanuReferIn','Refer in?','scanuYesNo',{required:true}),
   txt('scanuReferFrom','Referred from (facility / source)',{when:'scanuReferIn',whenValue:'Yes',required:true}),
   multi('scanuAdmissionReason','Reason for admission',reasons,{required:true}),
   area('scanuAdmissionOther','Reason for admission — others specify',{when:'scanuAdmissionReason',whenContains:'Others',required:true}),
   sel('scanuResuscitation','Resuscitation?','scanuYesNo',{required:true}),
   area('scanuResuscitationDetail','Resuscitation as documented',{when:'scanuResuscitation',whenValue:'Yes',required:true}),
   txt('scanuAttendantDoctor','Attendant doctor (recorded name)'),txt('scanuAttendantNurse','Attendant nurse(s) (recorded name)')
  ]),
  group('Care, complications and treatment',[
   multi('scanuComplications','Post-admission complications',complications),
   area('scanuComplicationOther','Post-admission complications — others specify',{when:'scanuComplications',whenContains:'Others',required:true}),
   multi('scanuTreatment','Treatment as documented',treatments),
   area('scanuTreatmentOther','Treatment — others specify',{when:'scanuTreatment',whenContains:'Others',required:true})
  ]),
  group('Referral out',[
   sel('scanuReferralMade','Refer to another facility?','scanuYesNo',{required:true}),
   area('scanuReferralReason','Causes of referral',{when:'scanuReferralMade',whenValue:'Yes',required:true}),
   date('scanuReferralDate','Referral date',{when:'scanuReferralMade',whenValue:'Yes',required:true}),
   time('scanuReferralTime','Referral time',{when:'scanuReferralMade',whenValue:'Yes',required:true}),
   txt('scanuReferralFacility','Referral facility',{when:'scanuReferralMade',whenValue:'Yes',required:true}),
   txt('scanuEscort','Escort (if documented)',{when:'scanuReferralMade',whenValue:'Yes'})
  ]),
  group('Discharge and follow-up',[
   sel('scanuDischarged','Exit / discharge documented?','scanuYesNo',{required:true,hint:'Select No while admitted; complete discharge through the approved record-edit workflow.'}),
   sel('scanuResult','Result of treatment (recorded disposition)','scanuTreatmentResult',{when:'scanuDischarged',whenValue:'Yes',required:true}),
   multi('scanuDischargeDiagnosis','Discharge diagnosis (source ICD-10 terminology)',diagnoses,{when:'scanuDischarged',whenValue:'Yes',hint:'Select only the documented diagnoses; source labels are preserved. Verify the clinician-recorded code.'}),
   area('scanuDiagnosisOther','Discharge diagnosis — others specify',{when:'scanuDischargeDiagnosis',whenContains:'Others',required:true}),
   date('scanuExitDate','Discharge / exit date',{when:'scanuDischarged',whenValue:'Yes',required:true}),
   time('scanuExitTime','Discharge / exit time',{when:'scanuDischarged',whenValue:'Yes'}),
   num('scanuDischargeWeight','Discharge weight (kg)',0,30,{when:'scanuDischarged',whenValue:'Yes'}),
   calc('scanuDischargeAgeDays','Age at discharge (calendar days from reported DOB)','scanuDischargeAgeDays',['dob','scanuExitDate']),
   txt('scanuReportedDischargeAge','Discharge age as reported (if exact DOB unavailable)',{when:'scanuDischarged',whenValue:'Yes'}),
   calc('scanuLengthStayDays','Length of stay (calendar days)','scanuLengthStayDays',['c2','scanuExitDate']),
   calc('scanuLengthStayMinutes','Length of stay (elapsed minutes)','scanuLengthStayMinutes',['c2','scanuAdmissionTime','scanuExitDate','scanuExitTime']),
   txt('scanuDischargingDoctor','Discharging doctor (if documented)',{when:'scanuDischarged',whenValue:'Yes'}),
   txt('scanuDischargingNurse','Discharging nurse (if documented)',{when:'scanuDischarged',whenValue:'Yes'}),
   sel('scanuFollow1','First follow-up completed?','scanuYesNo',{when:'scanuDischarged',whenValue:'Yes'}),
   sel('scanuFollow1Outcome','First follow-up outcome','scanuFollowOutcome',{when:'scanuFollow1',whenValue:'Yes',required:true}),
   sel('scanuFollow2','Second follow-up completed?','scanuYesNo',{when:'scanuDischarged',whenValue:'Yes'}),
   sel('scanuFollow2Outcome','Second follow-up outcome','scanuFollowOutcome',{when:'scanuFollow2',whenValue:'Yes',required:true})
  ]),
  group('Data entry and notes',[copy('c34',{displayLabel:'Data registrar'}),area('scanuRemarks','Remarks / source discrepancy')])
 ]);
 create('SCANU Referral Out','SCANU Referral Out Register','referral-out','Outgoing referral from SCANU, IPD or emergency services; verify newborn identity, referral dates and link the originating SCANU admission if applicable.',[
   group('Referral reference and time',[
    copy('c1'),copy('c2',{displayLabel:'Date of referral'}),time('scanuReferralTime','Time of referral',{required:true}),
    sel('scanuReferralCategory','Originating category','scanuReferralCategory',{required:true}),
    txt('scanuReferralNumber','Patient ID / number on paper referral form',{required:true,hint:'Paper referral-form identifier; not necessarily the Dataverse Patient ID.'}),
    txt('scanuAdmissionRef','Linked SCANU admission serial (if applicable)',{inputMode:'numeric',when:'scanuReferralCategory',whenValue:'SCANU',required:true,hint:'Use the existing saved SCANU Admission receipt serial. Required for SCANU referrals.'}),
    calc('reportingMonth','Referral reporting month','serviceMonth',['c2'])
   ]),identity(false),address(),
   group('Referral details and follow-up',[
    txt('scanuContactPhone','Attendant or contact number (if recorded)',{inputMode:'tel'}),
    area('scanuDiagnosisAtFacility','Diagnosis at initiating facility (as documented)'),
    area('scanuServiceSummary','Summary of services received at initiating facility'),
    txt('scanuReferralFacility','Referred to (receiving facility)',{required:true}),
    area('scanuReferralReason','Reason for referral',{required:true}),
    txt('scanuReferringOfficer','Referring officer',{required:true}),
    sel('scanuReferralOutcome','Final outcome (as documented)','scanuReferralOutcome'),
    area('scanuReferralOutcomeOther','Other outcome information',{when:'scanuReferralOutcome',whenValue:'Other Information',required:true}),
    area('scanuRemarks','Remarks / source discrepancy')
   ])
 ]);
}
