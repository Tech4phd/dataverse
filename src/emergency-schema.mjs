// Day and night records use the same fields and have distinct register tabs.
export function addEmergencyRegisters(schema) {
  const opd = schema.registers.find(register => register.tab === 'OPD');
  const fields = new Map(opd.groups.flatMap(group => group.fields).map(field => [field.id, field]));
  const pick = (...ids) => ids.map(id => fields.get(id));
  const group = (title, fields) => ({title,fields});
  const choices = ['Dressing','Stitch/cut injury','Burn Case Management','Emergency Referral','Pass/Drainage','Others'];
  schema.options.emergencyService = choices.map(value => ({value,label:value}));
  const note = (id,label,extra={}) => ({id,label,type:'textarea',...extra});
  const yesNo = (id,label) => ({id,label,type:'select',options:'yesno'});
  for (const shift of ['Day','Night']) {
    schema.registers.push({
      tab:'Emergency '+shift+' Shift', title:'Emergency '+shift+' Shift',
      description:'Emergency encounters, management, referrals and follow-up.',
      department:'emergency',ageField:'c4',serviceDateField:'c2',
      clinicalLocation:opd.clinicalLocation,clinicalIdentity:opd.clinicalIdentity,
      groups:[
        group('Visit and patient identification',[
          ...pick('c1','patientId'),
          {...fields.get('c2'),displayLabel:'Date of service'},
          {id:'emergencyShift',label:'Shift',type:'text',fixed:shift+' Shift'},
          {id:'arrivalTime',label:'Arrival time (if available)',type:'time'},
          ...pick('c3','dob','c4','c5'),
          {id:'emergencyAgeBand',label:'Reporting age band',type:'calculated',calculation:'emergencyAgeBand',derivedFrom:['c4']},
          {...fields.get('c8'),required:true}
        ]),
        group('Community, address and disability',[
          ...pick('c9','c6','c7','refugeeUpazila','c12','campBlock','campSubBlock','c11','hostWard','c10',
            'hostIdType','hostNid','hostBirthRegistration','hostHolding','c13'),
          {...fields.get('c14'),when:'c13'}
        ]),
        group('Complaint, examination and measurements',[
          {...fields.get('c20'),required:true},
          ...pick('historyChoice','c21'),
          note('physicalExam','Physical examination',{writingTopic:'findings'}),
          ...pick('c22'),
          {...fields.get('c15'),displayLabel:'Blood pressure (mmHg)'},
          {...fields.get('muac'),displayLabel:'MUAC (mm)'},
          {...fields.get('c16'),displayLabel:'Respiratory rate (breaths/min)'},
          {...fields.get('c17'),displayLabel:'Pulse rate (beats/min)'},
          {...fields.get('c18'),displayLabel:'Temperature (°C)'},
          {...fields.get('c19'),displayLabel:'Under-5 weight (kg)'},
          {id:'emergencyCvdRisk',label:'Recorded CVD risk (%)',type:'number',min:0,max:100,placeholder:'e.g. 12.5',
            hint:'Enter the percentage already recorded in the clinical assessment. For example, enter 12.5 for 12.5%. Use a number from 0 to 100, or leave blank if it has not been assessed.'}
        ]),
        group('Diagnosis and emergency management',[
          {...fields.get('c23'),displayLabel:'Provisional diagnosis',sheetLabel:'Provisional diagnosis',writingTopic:'provisionalDiagnosis'},
          {...fields.get('c24'),displayLabel:'Additional diagnosis',sheetLabel:'Additional diagnosis',writingTopic:'additionalDiagnosis'},
          note('differentialDiagnosis','Differential diagnosis',{writingTopic:'differentialDiagnosis'}),
          ...pick('c25','c26','c27','c28'),
          {id:'emergencyService',label:'Emergency service category',type:'select',options:'emergencyService',searchable:true},
          note('emergencyOtherService','Specify the other emergency service',{when:'emergencyService',whenValue:'Others',required:true}),
          note('emergencyManagement','Emergency management recorded',{writingTopic:'emergencyManagement'}),
          ...pick('c30')
        ]),
        group('Referral and follow-up',[
          yesNo('emergencyReferralIn','Received from a referral?'),
          note('emergencyReferralSource','Referring facility, CHW or other service',{when:'emergencyReferralIn'}),
          yesNo('emergencyReferralOut','Referred onward?'),
          note('emergencyReferralDestination','Referral destination',{when:'emergencyReferralOut'}),
          note('emergencyReferralReason','Referral reason',{when:'emergencyReferralOut'}),
          {id:'emergencyFollowUpDate',label:'Follow-up plan date',type:'date'},
          note('emergencyFollowUpOutcome','Follow-up outcome',{when:'c8',whenValue:'FC'})
        ]),
        group('Staff and notes',[...pick('c32','c34','c35')])
      ]
    });
  }
}
