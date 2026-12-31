// Source: active Blood Transfusion Issue Register, with dropdowns from the
// source Guide. No real patient or unit records are included.
export function addLabRegisters(schema){
 const opd=schema.registers.find(r=>r.tab==='OPD'),master=new Map(opd.groups.flatMap(g=>g.fields).map(f=>[f.id,f]));
 const copy=(id,extra={})=>({...master.get(id),...extra}),pick=(...ids)=>ids.map(id=>copy(id));
 const f=(id,label,type,extra={})=>({id,label,type,...extra}),group=(title,fields)=>({title,fields});
 const sel=(id,label,options,extra={})=>f(id,label,'select',{options,...extra});
 const calc=(id,label,calculation,derivedFrom,extra={})=>f(id,label,'calculated',{calculation,derivedFrom,...extra});
 const opt=(id,values)=>schema.options[id]=values.map(value=>({value,label:value}));
 opt('labBloodGroup',['A+ (A positive)','A− (A negative)','B+ (B positive)','B− (B negative)','AB+ (AB positive)','AB− (AB negative)','O+ (O positive)','O− (O negative)','Not mentioned']);
 opt('labCompatibility',['Yes','No','Not documented']);
 opt('labComponent',['Whole blood','Red blood cells / packed red cells','Platelets','Fresh frozen plasma','Cryoprecipitate','Other','Not documented']);
 opt('labWard',['IPD','Emergency Unit','OPD','SCANU','Maternity','OT','Other','Not documented']);
 schema.registers.push({tab:'Lab Blood Transfusion Issue',title:'Blood Transfusion Issue Register',department:'lab',ageField:'c4',serviceDateField:'c2',description:'Document verified blood-unit issue and traceability records. This register does not approve transfusions or calculate clinical compatibility.',clinicalLocation:{...opd.clinicalLocation},clinicalIdentity:{...opd.clinicalIdentity},groups:[
 group('Issue reference and time',[
   copy('c1'),copy('c2',{displayLabel:'Date of issue'}),f('labIssueTime','Issue time','time',{required:true}),
   calc('reportingMonth','Issue month','serviceMonth',['c2']),
   calc('labMonthlySerial','Monthly issue serial — assigned on successful server save','labMonthlySerial',['c2'],{hint:'The server assigns a unique sequence per issue month under lock. Offline and preview do not allocate a number.'}),
   f('labBagNo','Bag / full unique blood unit number','text',{required:true,hint:'Copy the complete physical unit identifier, including product or split suffix when present. Preserve leading zeros. One row per issued unit.'}),
   sel('labBagGroup','Bag blood group (from unit label)','labBloodGroup',{required:true}),
   sel('labComponent','Blood component (from unit label)','labComponent',{required:true}),
   f('labOtherComponent','Exact component as documented','text',{when:'labComponent',whenValue:'Other',required:true})
 ]),
 group('Recipient identification',[
   copy('patientId'),copy('c3'),copy('dob'),copy('c4'),copy('c5',{required:false}),
   calc('labExactAge','Exact age at issue (reported date of birth)','ageInMonthsAndDays',['dob','c2']),
   sel('labPatientGroup','Patient blood group (from verified laboratory record)','labBloodGroup',{required:true}),
   f('labFacilityReg','Facility admission registration number','text',{required:true,hint:'Use the recorded admission/temporary hospital identifier, not the bag number.'}),
   f('ipdAdmissionRef','Linked IPD admission serial (if available)','text',{inputMode:'numeric',hint:'Use the Dataverse IPD admission receipt serial. Identity and issue dates are checked against the saved admission.'}),
   sel('labWard','Ward / service area','labWard',{required:true}),
   f('labOtherWard','Recorded ward / unit','text',{when:'labWard',whenValue:'Other',required:true}),
   f('labBed','Bed number (if assigned)','text')
 ]),
 group('Optional community and identity details',[copy('c9',{required:false}),...pick('c6','c7','refugeeUpazila','c12','campBlock','campSubBlock','c11','hostWard','c10','hostIdType','hostNid','hostBirthRegistration','hostHolding')]),
 group('Laboratory documentation and handover',[
   sel('labCompatibility','Blood compatibility result (as documented by laboratory)','labCompatibility',{required:true,hint:'Record the actual compatibility result; no automatic compatibility or clearance determination is made.'}),
   f('labCompatibilityRef','Compatibility test / lab release reference (if documented)','text'),
   f('labIssuedBy','Issued by (responsible person)','text',{required:true}),
   f('labReceivedBy','Received by','text',{required:true}),
   f('labRemarks','Remarks / documented discrepancy or exception','textarea',{hint:'For an incompatible, undocumented or discrepant entry, record the documented circumstances and authorised review reference. This is documentation, not release authorization.'}),
   copy('c34',{displayLabel:'Data entry / registrar'})
 ])
 ]});
}
