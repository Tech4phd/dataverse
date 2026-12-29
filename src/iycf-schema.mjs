// The five visible data-entry tabs of the Camp 21 IYCF workbook.
export function addIycfRegisters(schema) {
  const base = schema.registers.find(register => register.tab === 'OPD');
  const opd = new Map(base.groups.flatMap(group => group.fields).map(field => [field.id, field]));
  const field = (id, label, type = 'text', config = {}) => ({id, label, type, ...config});
  const select = (id, label, options, config = {}) => field(id, label, 'select', {options, searchable:true, ...config});
  const number = (id, label, max, config = {}) => field(id, label, 'number', {min:0, max, ...config});
  const notes = (id, label, config = {}) => field(id, label, 'textarea', {writingTopic:'notes', ...config});
  const derived = (id, label, calculation, source, ...additional) =>
    field(id, label, 'calculated', {calculation, derivedFrom:[source, ...additional]});

  const nutritionalStatuses = [
    'Severe Acute Malnutrition (SAM)', 'Moderate Acute Malnutrition (MAM)', 'Normal Nutritional Status', 'Overweight'
  ];
  for (const [key, values] of Object.entries({
    iycfService: ['New', 'Follow-up'],
    iycfDisability: ['Hearing', 'Walking', 'Remembering', 'Self-care', 'Communication', 'Seeing', 'No'],
    iycfOedema: ['No', '+', '++', '+++'],
    iycfAssessment: ['Only Rapid Assessment', 'Full Assessment'],
    iycfNutritionStatus: nutritionalStatuses
  })) schema.options[key] = values.map(value => ({label:value, value}));

  const location = {
    community:'c9', address:'locationDetails',
    refugee:{upazila:'refugeeUpazila', camp:'c12', block:'campBlock', subblock:'campSubBlock', household:'c11'},
    host:{upazila:'hostUpazila', union:'hostUnion', ward:'hostWard', village:'hostVillage'}
  };
  const locationFields = [
    {...opd.get('c9'), required:true},
    ...['refugeeUpazila','c12','campBlock','campSubBlock','c11'].map(id => opd.get(id)),
    field('hostUpazila','Host upazila'), field('hostUnion','Host union / municipality'),
    field('hostWard','Host ward'), field('hostVillage','Host village / para'),
    notes('locationDetails','Location details (with consent)'),
    ...['c6','c7','hostIdType','hostNid','hostBirthRegistration','hostHolding'].map(id => opd.get(id))
  ];
  const household = field('householdNumber','Household number (host, if applicable)','text',{when:'c9',whenValue:'HC'});
  const group = (title, fields) => ({title, fields});
  const disability = select('iycfDisability','PWD identification','iycfDisability');
  const counselling = notes('counsellingTopic','Counselling topic or code');
  const followUp = notes('iycfFollowUp','Follow-up outcome / date',{when:'iycfServiceType',whenValue:'Follow-up'});
  const staff = group('Clinical details and staff', [
    ...['c20','historyChoice','c21','c22','c25','c26','c27','c28','c30','c32','c33','c34','c35'].map(id => opd.get(id)),
    field('clinicalSite','Clinical site','text',{fixed:'MCH'})
  ]);
  const maternalAssessment = (auto = true) => [
    number('maternalHeight','Mother’s height (cm)',300),
    number('maternalWeight','Mother’s weight (kg)',350),
    number('maternalMuac','Mother’s MUAC (cm)',100),
    auto ? derived('maternalNutrition','Mother’s nutritional status from MUAC','maternalMuac','maternalMuac') :
      select('maternalNutrition','Nutritional status','iycfNutritionStatus')
  ];
  const childMeasurements = [
    number('childHeight','Child’s length / height (cm)',250),
    number('childWeight','Child’s weight (kg)',150),
    number('childMuac','Child’s MUAC (cm)',100),
    select('oedema','Child’s oedema','iycfOedema'),
    select('childWhz','Child’s nutritional status (WHZ)','iycfNutritionStatus',{searchable:false})
  ];
  const childMuacStatus = derived('childMuacStatus','Child’s nutritional status from MUAC','childMuac','childMuac');
  const caregiver = [
    field('caregiver','Mother / nurse / caregiver name'),
    number('caregiverAge','Caregiver age (years)',125),
    derived('caregiverAgeCategory','Caregiver age category','ageCategory','caregiverAge'),
    derived('caregiverGender','Caregiver gender from workbook age rule','femaleAgeBand','caregiverAge'),
    field('fatherName','Father / husband name')
  ];

  function register(tab, title, description, age, groups, extras = {}) {
    const { beneficiary, ...config } = extras;
    const serviceDate = {...opd.get('c2'), displayLabel:'Date of service', past:true};
    return {
      tab, title, description, department:'iycf', ageField:'c4', serviceDateField:'c2',
      clinicalLocation:location, clinicalIdentity:{...base.clinicalIdentity}, ...config,
      groups: [
        group('Visit and beneficiary', [
          opd.get('c1'), opd.get('patientId'), serviceDate,
          field('reportingMonth','Reporting month','month'),
          select('iycfServiceType','Service type','iycfService',{required:true}),
          ...(beneficiary ? [field('beneficiaryType','Beneficiary type','text',{fixed:beneficiary})] : []),
          {...opd.get('c3'), displayLabel:'Beneficiary name'}, opd.get('dob'),
          {...opd.get('c4'), ...age},
          ...(age.ageUnit === 'months' ? [derived('ageInMonthsAndDays','Exact age at service','ageInMonthsAndDays','dob','c2')] : []),
          ...(tab === 'IYCF - Pregnant Women'
            ? [derived('beneficiaryAgeCategory','Age category','ageCategory','c4'),
              {...derived('c5','Sex','femaleAgeBand','c4'), options:'sex'}]
            : [{...opd.get('c5'), searchable:false}]),
          field('legacyRegistration','Previous register number (if available)')
        ]),
        group('Location and identifiers', locationFields),
        ...groups,
        staff
      ]
    };
  }

  const capturedAge = (min, max) => ({ageUnit:'months', min, max});
  schema.registers.push(
    register('IYCF - Pregnant Women','IYCF-E · Pregnant women','Pregnancy assessment, measurements and counselling.',
      {ageUnit:'years'}, [group('Pregnancy and nutrition', [
        number('pregnancyWeeks','Gestational age (weeks)',42,{integer:true}),
        field('expectedDelivery','Expected date of delivery','date'), disability,
        select('assessmentType','Assessment type','iycfAssessment'),
        number('ancCount','ANC check-up number',100,{integer:true}),
        ...maternalAssessment(false), counselling, followUp
      ])], {beneficiary:'Pregnant Women (PW)'}),
    register('IYCF - CIMAMI 0-6 Months','CIMAMI · 0–6 months','Infant and caregiver assessment and enrolment.',
      capturedAge(0,6), [
        group('Caregiver and enrolment', [...caregiver, disability,
          select('infChild','Registered in INF (child)','yesno'),
          select('infMother','Registered in INF (mother)','yesno'),
          number('pncCount','Number of PNC check-ups',10,{integer:true}),
          select('cmamiEnrolment','CMAMI enrolment','yesno')]),
        group('Infant and maternal measurements', [...childMeasurements, ...maternalAssessment(), counselling, followUp])
      ], {beneficiary:'Child, 0–6 months'}),
    register('IYCF - Growth Monitoring 24-59','Growth monitoring · 24–59 months','Growth measurements, nutrition status and counselling.',
      capturedAge(24,59), [group('Growth monitoring', [household, field('caregiver','Mother / nurse / caregiver name'),
        field('fatherName','Father / husband name'), disability, select('registeredInf','Registered in INF','yesno'),
        ...childMeasurements, childMuacStatus, counselling, followUp])], {beneficiary:'Child, 24–59 months'}),
    register('IYCF - Child 6-23 Months','IYCF-E · 6–23 months','Feeding assessment, growth measurements and counselling.',
      capturedAge(6,23), [
        group('Caregiver and assessment', [household, ...caregiver, disability,
          select('fullAssessment','Underwent full IYCF assessment','yesno'), select('registeredInf','Registered in INF','yesno')]),
        group('Child and maternal measurements', [...childMeasurements, childMuacStatus, ...maternalAssessment(), counselling, followUp])
      ], {beneficiary:'Child, 6–23 months'}),
    register('IYCF - Referral Out','IYCF-E · Referral out','Outgoing referrals and follow-up outcomes.', {},
      [group('Referral details', [
        field('referralNumber','Number on referral form'), field('referralTime','Time','time'),
        field('attendant','Attendant name'), field('attendantPhone','Attendant contact number','text',{inputMode:'tel'}),
        notes('referralDiagnosis','Diagnosis'), notes('referralReason','Reason for referral'),
        field('referralHospital','Referral hospital'), field('referralName','Referral name'),
        notes('referralOutcome','Follow-up outcome')
      ])])
  );
}
