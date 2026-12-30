// Shared by the template builder, the browser and Apps Script.
function entryColumns(register) {
  const columns = [];
  const { progress, fcn } = register.clinicalIdentity;
  for (const field of fieldsFor(register)) {
    if (field.fixed || ['serial','calculated'].includes(field.type) || field.id === 'reportingMonth') continue;
    const label = field.id === progress ? 'ProGres ID (RC)' : field.id === fcn ? 'FCN (RC)' :
      field.id === 'patientId' ? 'Existing Patient ID (optional)' :
      field.displayLabel || field.label;
    columns.push({...field, label, options: field.type === 'select' ? schema.options[field.options] : null});
    if (field.type === 'age' && !field.ageUnit) columns.push({
      type:'select',id:field.id+'unit', label:'Age unit', required:true,
      options:['years','months'].map(value => ({value,label:value}))
    });
    if (field.id === 'childWhz') columns.push({type:'select',id:'measurementPosition',label:'Measurement position',
      options:['length','height'].map(value => ({value,label:value}))});
  }
  return columns.map((field,i) => ({...field, header:(i === 0 ? register.tab+' · ' : '') +
    field.label + (field.required ? ' *' : field.when ? ' †' : '') + ' [' + field.id + ']'}));
}

function clinicalKey(value) {
  return String(value ?? '').trim().replace(/\s+/g,' ').toLowerCase();
}

function entryIdentity(register, values) {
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
  const name = fields.find(f => /^(patient name|name of patient|name)$/i.test(f.label));
  const sex = fields.find(f => f.options === 'sex');
  const consultation = fields.find(f => f.options === 'consultation');
  const time = fields.find(f => f.type === 'time');
  const gender = values[sex?.id];
  const kind = values[consultation?.id] || values.iycfServiceType;
  return {patient:values.patientId || '', key:entryIdentity(register,values), name:clinicalKey(values[name?.id]),
    sex:gender === 'Boy' ? 'Male' : gender === 'Girl' ? 'Female' : gender || '',
    dob:values.dobSource === 'Reported' ? values.dob : '',
    date:values[register.serviceDateField] || '', time:values[time?.id] || '',
    kind:kind === 'FC' || kind === 'Follow-up' ? 'follow' : kind === 'NC' || kind === 'New' ? 'new' : 'other'};
}

function differentIdentity(a,b) {
  return ['name','sex','dob','patient'].some(key => a[key] && b[key] && a[key] !== b[key]) ||
    Boolean(a.key && b.key && a.key.split(':')[0] === b.key.split(':')[0] && a.key !== b.key);
}

function sameVisit(a,b) {
  if (a.date !== b.date || (a.time && b.time && a.time !== b.time)) return false;
  if (a.patient && b.patient) return a.patient === b.patient;
  if (a.key && b.key) return a.key === b.key;
  return a.name && a.name === b.name && a.sex === b.sex && (!a.dob || !b.dob || a.dob === b.dob);
}

// Check the entire paste before splitting it into requests. Never merge by FCN or name.
function batchRelationships(entries) {
  const conflicts = new Set(), duplicates = new Set();
  const groups = new Map();
  for (const item of entries) {
    const v = item.visit;
    if (!v) continue;
    for (const key of [v.key, v.patient, v.name && 'name:'+v.name+'|'+v.date]) {
      if (!key) continue;
      if (!groups.has(key)) groups.set(key,[]);
      const group = groups.get(key);
      for (const other of group) {
        if (!key.startsWith('name:') && differentIdentity(v,other.visit)) {
          conflicts.add(item); conflicts.add(other);
        } else if (sameVisit(v,other.visit)) {
          duplicates.add(item); duplicates.add(other);
        }
      }
      group.push(item);
    }
  }
  return {conflicts,duplicates};
}

function entryCheck(register, input, today, bulk) {
  const result = checkRecord(register,input,today);
  const {values,errors,warnings} = result;
  const visit = visitSummary(register,values);
  const identity = register.clinicalIdentity;
  const age = register.ageField;
  if (visit.kind === 'follow' && !values.patientId && visit.key) delete errors.patientId; // resolved against earlier visits on the server
  if (bulk) {
    for (const field of entryColumns(register)) {
      const raw = input[field.id];
      if (!raw || !String(raw).trim()) continue;
      if (field.id === 'measurementPosition' || field.id === age+'unit') continue;
      if (values[field.id] === undefined && !errors[field.id]) {
        errors[field.id] = field.when ? 'Check the parent answer or clear this inactive field.' :
          'Check the community and identification type or clear this field.';
      }
      if (field.when && input[field.when] !== conditionalValue(field)) errors[field.id] = 'Clear this field or correct the related answer.';
      if (field.id === age && values.dobSource === 'Reported' && Number(raw) !== parseFloat(values[age])) {
        errors[age] = 'Age disagrees with date of birth. Check the unit or leave age blank.';
      }
    }
    if (['OPD','NCD'].includes(register.tab) && input.c14 && input.c13 !== 'Yes' && input.c14 !== 'Not applicable') {
      errors.c14 = 'Check the disability answer.';
    }
    const loc=register.clinicalLocation;
    if (!values[loc.community] && [...Object.values(loc.host),...Object.values(loc.refugee),...Object.values(identity)].some(id=>input[id])) {
      errors[loc.community]='Select the community to verify the address and identifiers.';
    }
    if (input[identity.progress] && !visit.key) errors[identity.progress] = 'Choose RC for ProGres ID.';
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
