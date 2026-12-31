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
      options:allowedAgeUnits(field).map(value => ({value,label:value}))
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
// CVD or donor capture fields. Do not silently remap arbitrary or reordered columns.
function compatibleEntryHeaders(headers,columns){
 return Array.isArray(headers)&&headers.length>0&&headers.length<=columns.length&&headers.every((h,i)=>h===columns[i].header||h===columns[i].legacyHeader)&&columns.slice(headers.length).every(f=>f.cvdExtension||f.donorExtension||f.facilityExtension);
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
  const sex = fields.find(f => f.options === 'sex'||f.id==='c5');
  const consultation = fields.find(f => f.options === 'consultation');
  const time = fields.find(f => f.type === 'time');
  const gender = values[sex?.id];
  const kind = values[consultation?.id] || values.iycfServiceType || values.ipdAdmissionType || values.srhGVisit || (['OLD','FU-AD','Discharge'].includes(values.rehabSessionStatus)?'Follow-up':values.rehabSessionStatus);
  return {patient:values.patientId || '', key:entryIdentity(register,values), name:clinicalKey(values[name?.id]),
    sex:gender === 'Boy' ? 'Male' : gender === 'Girl' ? 'Female' : gender || '',
    dob:values.dobSource === 'Reported' ? values.dob : '',
    date:values[register.serviceDateField] || '', time:values[time?.id] || '', facility:values.serviceFacility||'',
    variant:register.duplicateKeyFields?.length?JSON.stringify(register.duplicateKeyFields.map(id=>register.department==='chw'&&id==='chwServices'?chwCodes(values[id]).map(clinicalKey).sort().join(';'):clinicalKey(values[id]))):'',
    kind:kind === 'FC' || kind === 'Follow-up' || kind==='Revisit' ? 'follow' : kind === 'NC' || kind === 'New' || kind==='First visit' ? 'new' : 'other',
    ...(register.tab==='Lab Blood Transfusion Issue'?{labBagNo:labUnitKey(values.labBagNo),labPatientGroup:values.labPatientGroup||'',labFacilityReg:labUnitKey(values.labFacilityReg),labMonthlySerial:Number(values.labMonthlySerial)||0,ipdAdmissionRef:String(values.ipdAdmissionRef||'')}:{}),
    ...(register.department==='scanu'?{scanuKind:register.scanuKind,scanuAdmissionNo:scanuIdentifierKey(values.scanuAdmissionNo),scanuAdmissionRef:String(values.scanuAdmissionRef||''),scanuExitDate:values.scanuExitDate||'',scanuExitTime:values.scanuExitTime||''}:{}),
    ...(register.department==='rehab'?{rehabRegistration:rehabRegistrationKey(values.rehabRegistration)}:{}),
    ...(register.department==='chw'?{chwReferralIssued:values.chwReferralIssued||'',chwPreviousReferral:String(values.chwPreviousReferral||''),chwReceivedDate:values.chwReceivedDate||'',chwReferralSlip:clinicalKey(values.chwReferralSlip),chwFacility:clinicalKey(values.chwFacility),chwReferralDestination:clinicalKey(values.chwReferralDestination),activity:values.chwAction||''}:{}),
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
  if(a.facility&&b.facility&&a.facility!==b.facility)return false;
  if ((a.variant||'')!==(b.variant||'') || a.date !== b.date || (a.time && b.time && a.time !== b.time)) return false;
  if (a.patient && b.patient) return a.patient === b.patient;
  if (a.key && b.key) return a.key === b.key;
  return a.name && a.name === b.name && a.sex === b.sex && (!a.dob || !b.dob || a.dob === b.dob);
}

// Compatible dates/times, IDs and name fallback without pairwise scans.
// Presence masks enforce sameVisit's precedence: patient > scoped identifier > name/sex/DOB.
function visitMatchIndex(visits) {
  const groups=new Map(),bagCounts=new Map();
  const mask=v=>(v.patient?1:0)|(v.key?2:0);
  const group=(kind,v,m,facility)=>JSON.stringify(kind==='patient'?[kind,v.patient,v.date,v.variant||'',facility]:kind==='key'?[kind,v.key,v.date,v.variant||'',m,facility]:[kind,v.name,v.sex,v.date,v.variant||'',m,facility]);
  const plus=(map,k)=>map.set(k,(map.get(k)||0)+1);
  function add(k,time,dob){
    let b=groups.get(k);if(!b){b={n:0,t:new Map(),d:new Map(),td:new Map()};groups.set(k,b);}
    b.n++;plus(b.t,time);plus(b.d,dob);plus(b.td,JSON.stringify([time,dob]));
  }
  for(const v of visits){
    if(!v)continue;
    if(v.labBagNo){plus(bagCounts,v.labBagNo);continue;}
    const t=v.time||'',d=v.dob||'';
    for(const facility of ['@all',v.facility||'']){
      if(v.patient)add(group('patient',v,undefined,facility),t,'');
      if(v.key)add(group('key',v,mask(v)&1,facility),t,'');
      if(v.name)add(group('name',v,mask(v),facility),t,d);
    }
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
    const matched=(kind,m,dob)=>v.facility?count(group(kind,v,m,v.facility),t,dob)+count(group(kind,v,m,''),t,dob):count(group(kind,v,m,'@all'),t,dob);
    if(v.patient&&matched('patient',undefined,'')>deduct)return true;
    if(v.key){
      let n=matched('key',0,'');if(!v.patient)n+=matched('key',1,'');
      if(n>(self&&!v.patient?1:0))return true;
    }
    if(v.name){
      let n=0;for(let k=0;k<4;k++)if(!(k&m))n+=matched('name',k,d);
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
  if(fieldsFor(register).some(f=>f.facilityExtension)&&!values.serviceFacility&&!errors.serviceFacility)
    errors.serviceFacility='Select the actual service facility. For older Excel files, add the facility to each row before submission.';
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
      if (field.when && !(field.cvdOutput&&whoRiskMode(input.cvdMethod)) && !recordConditionActive(register,field,input)) errors[field.id] = 'Clear this field or correct the related answer.';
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
  if (bulk && input[age+'unit'] && !allowedAgeUnits(fieldsFor(register).find(f=>f.id===age)).includes(input[age+'unit'])) errors[age+'unit']='Select an approved age unit.';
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
