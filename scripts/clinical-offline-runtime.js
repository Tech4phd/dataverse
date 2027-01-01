(()=>{
'use strict';
const $=id=>document.getElementById(id), R=offlineRegister, F=offlineFields;
const loc=R.clinicalLocation||{community:'',host:{},refugee:{}}, ident=R.clinicalIdentity||{}, controls=new Map(), records=[], index=new Map(), referralIndex=new Map();
let editing=-1, changed=false, formDirty=false, refreshing=false, dobMode='age', whzAuto=false, pregnancyAuto=false;
const fieldById=new Map(F.map(f=>[f.id,f]));
const fullFields=fieldsFor(R), groups=new Map(R.groups.flatMap(g=>g.fields.map(f=>[f.id,g.displayTitle||g.title])));
const age=fieldById.get(R.ageField), service=R.serviceDateField;
const sourceField=id=>fullFields.find(f=>f.id===id);
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Dhaka'}).format(new Date());
const val=id=>controls.get(id)?.input.value||'';
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const unique=a=>[...new Set(a.filter(Boolean))];
const key=s=>String(s).trim().toLowerCase().replace(/[\s_-]+/g,'');
const lastColumn=i=>(i>=26?lastColumn(Math.floor(i/26)-1):'')+String.fromCharCode(65+i%26);
const setStatus=(text,kind='')=>{$('status').textContent=text;$('status').className='status'+(kind?' '+kind:'');};
// Estimated dates are display-only. Keep the original age and omit inferred DOB from
// bulk rows so the server records the DOB source as Estimated from age, not Reported.
const values=()=>Object.fromEntries(F.map(f=>[f.id,f.id==='dob'&&dobMode==='age'?'':val(f.id)]));
const displayFields=[...fullFields.filter(f=>f.facilityExtension),...fullFields.filter(f=>!f.facilityExtension)].flatMap(f=>{
  if(f.type==='calculated'||f.id==='reportingMonth')return [{...f,label:f.displayLabel||f.label,derivedOnly:true}];
  const field=fieldById.get(f.id);if(!field)return [];
  return [field,fieldById.get(f.id+'unit'),f.id==='childWhz'?fieldById.get('measurementPosition'):null].filter(Boolean);
});
const displayUnit=()=>age.ageUnit||val(age.id+'unit');
$('title').textContent='PHD Dataverse · '+dataverseRegisterTab(R);
$('subtitle').textContent=(R.displayTitle||R.title)+' • Offline clinical data entry • no network';
let section, grid, group;
function datalist(label,id,parent){const dl=make('datalist');dl.id='options-'+id;dl.setAttribute('aria-label',label);parent.append(dl);return dl;}
function setList(dl,items){const signature=JSON.stringify(items);if(dl.dataset.signature===signature)return;dl.dataset.signature=signature;dl.replaceChildren(...items.map(o=>{const item=make('option');item.value=typeof o==='string'?o:o.value; if(typeof o!=='string')item.label=o.label||o.value;return item;}));}
function isLocation(id){return [...Object.values(loc.host),...Object.values(loc.refugee)].includes(id)&&!['household'].some(k=>loc.refugee[k]===id&&loc.host.union!==id);}
for(const f of displayFields){
  const name=groups.get(f.id)||group||'Identity';
  if(name!==group){group=name;section=make('fieldset');section.append(make('legend',name));grid=make('div',null,'grid');section.append(grid);$('fields').append(section);}
  const field=make('div',null,'field'+(f.type==='textarea'?' wide':''));
  const box=make('div',null,'field-body');
  const label=make('label',f.label+(f.id===age.id&&age.ageUnit?' ('+age.ageUnit+')':'')+(f.required?' *':f.when?' †':''));label.htmlFor='field-'+f.id;field.append(label,box);
  const input=make(f.type==='textarea'?'textarea':f.id===age.id+'unit'||f.id==='measurementPosition'||f.facilityExtension?'select':'input');input.id='field-'+f.id;input.autocomplete='off';input.spellcheck=false;
  if(f.derivedOnly){input.type='text';input.readOnly=true;input.placeholder='Calculated automatically';input.classList.add('derived');}
  else if(input.tagName==='SELECT'){if(f.id==='measurementPosition')input.append(new Option('Select measurement position…',''));if(f.facilityExtension)input.append(new Option('Select actual service facility…',''));for(const o of f.options)input.append(new Option(o.label||o.value,o.value));}
  else if(f.type==='date'){input.type='date';input.min='1900-01-01';if(f.past)input.max=today();}
  else if(f.type==='time'){input.type='time';input.step='60';}
  else if(['number','age'].includes(f.type)){input.type='number';input.min=f.min??0;input.max=f.max??1000000;input.step=f.integer||f.type==='age'?'1':'any';}
  else{if(f.type!=='textarea')input.type='text';input.maxLength=f.type==='textarea'?2000:250;if(f.inputMode)input.inputMode=f.inputMode;}
  const err=make('small','', 'error');err.id='error-'+f.id;input.setAttribute('aria-describedby',err.id);
  let dl=null;
  if(!f.derivedOnly&&input.tagName!=='SELECT'&&(f.options?.length||isLocation(f.id))){dl=datalist(f.label,f.id,box);input.setAttribute('list',dl.id);if(f.options?.length)setList(dl,f.options);}
  if(f.medicationPicker||f.multiChoices){
    const approved=f.multiChoices||medicationNames;
    const controlled=Boolean(f.multiChoices);
    const med=make('input');med.type='text';med.id='med-'+f.id;med.placeholder=controlled?'Search approved choices':'Search approved medicine';med.autocomplete='off';med.spellcheck=false;
    const md=datalist(controlled?'Approved choices':'Medication catalogue','med-'+f.id,box);setList(md,approved.map(value=>({value,label:expandDataverseAbbreviations(value)})));med.setAttribute('list',md.id);
    const line=make('div',null,'medrow'), add=make('button','Add','secondary');add.type='button';line.append(med,add);box.append(line);
    med.setAttribute('aria-label',med.placeholder+' for '+f.label);
    const addMed=()=>{
      const name=approved.find(v=>v===med.value);
      if(!name){setStatus('Choose an approved item from the search suggestions.','warning');return;}
      const old=input.value.split(';').map(v=>v.trim()).filter(Boolean);
      if(old.some(v=>v.toLowerCase()===name.toLowerCase())){med.value='';return;}
      const next=[...old,name].join('; ');
      if(next.length>input.maxLength){setStatus('The list is too long.','error');return;}
      input.value=next;med.value='';
      // Run the same dependent-field checks as a manual edit, including SCANU Others.
      input.dispatchEvent(new Event('input',{bubbles:true}));
    };
    add.addEventListener('click',addMed);med.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addMed();}});
    box.append(make('small',controlled?'Choose exact documented options; multiple items use semicolon + space.':'Select approved medication names; multiple medicines use semicolon + space.'));
  }
  box.append(input,err);if(dl&&f.options?.length)box.append(make('small','Type to search, then choose the exact approved option.'));
  if(isLocation(f.id)&&!f.options?.length)box.append(make('small','Search official location names. Enter the verified source label if Other is required.'));
  if(f.type==='date')box.append(make('small','Calendar input; export uses YYYY-MM-DD.'));
  if(f.id==='dob'){
    const hint=make('small','Enter the actual date of birth or enter age instead.');hint.id='dob-hint';hint.setAttribute('aria-live','polite');box.append(hint);
    const useAge=make('button','Use age instead','secondary');useAge.type='button';useAge.id='use-age';useAge.hidden=true;useAge.addEventListener('click',()=>{dobMode='age';formDirty=true;refresh();controls.get(age.id).input.focus();});box.append(useAge);
  }
  if(f.id===age.id){const hint=make('small','Completed age at service (or today if no service date).');hint.id='age-hint';box.append(hint);}
  if(f.id==='cvdMethod'){const hint=make('small','WHO chart calculations appear automatically after verified measurements.');hint.id='cvd-chart-note';hint.setAttribute('aria-live','polite');box.append(hint);}
  if(f.id==='expectedDelivery'){const hint=make('small','Enter the clinically recorded EDD. Completed weeks alone can only estimate a due-date range.');hint.id='pregnancy-timing-note';hint.setAttribute('aria-live','polite');box.append(hint);}
  if(f.id==='childWhz'){const hint=make('small','Enter age, sex, weight, length/height, measurement position and oedema.');hint.id='child-whz-note';hint.setAttribute('aria-live','polite');box.append(hint);}
  if(f.derivedOnly){const hint=make('small',f.calculation==='labMonthlySerial'?'Assigned after successful server submission, not locally.':f.calculation==='ageInMonthsAndDays'?'Exact age requires a reported date of birth and service date.':'Calculated automatically from verified source fields.');box.append(hint);}
  if(f.type==='patientId')box.append(make('small',R.sensitive?'Previous GBV receipt reference only; leave blank to link by coded client ID. Never use the ordinary patient ID.':'Blank for a new patient; use the previous receipt for a known patient.'));
  if(['ipd','scanu','rehab','lab'].includes(R.department)&&f.hint)box.append(make('small',f.hint));
  if(f.id===ident.progress||f.id===ident.nid||f.id===ident.birthRegistration||f.id===ident.fcn)box.append(make('small','Preserve the original identifier including leading zeros.'));
  grid.append(field);controls.set(f.id,{f,input,box:field,err,dl,lookup:box.querySelector('.medrow input')});
  const topic=f.multiChoices?null:clinicalWritingTopic(sourceField(f.id)||f,R);if(topic)addWritingAssist(input,topic,box);
  const onInput=()=>{
    if(refreshing||f.derivedOnly)return;
    formDirty=true;
    if(f.id==='dob'){
      if(input.value||input.validity.badInput)dobMode='reported';
      else {if(dobMode==='reported')controls.get(age.id).input.value='';dobMode='age';}
    }
    clearErrors();refresh();
  };
  input.addEventListener('input',onInput);
  // Native date and select controls dispatch input; change supports browsers that only
  // dispatch change. Do not turn our estimated visible date into a reported DOB.
  input.addEventListener('change',()=>{if(f.id!=='dob')onInput();});

}
function clearErrors(){for(const {input,err} of controls.values()){input.removeAttribute('aria-invalid');err.textContent='';}}
function campChoices(level){
  const r=loc.refugee, a=val(r.upazila), camp=val(r.camp), block=val(r.block);
  if(level==='camp')return a&&CAMP_UPAZILAS[a]?CAMP_UPAZILAS[a]:Object.values(CAMP_UPAZILAS).flat();
  const blocks=campLocations.find(([n])=>key(n)===key(camp))?.[1]||[];
  return level==='block'?blocks.map(x=>x[0]):blocks.find(([n])=>key(n)===key(block))?.[1]||[];
}
function hostChoices(level){
  const h=loc.host, a=val(h.upazila), u=val(h.union), w=val(h.ward);
  if(level==='upazila')return Object.keys(hostLocations);
  const unions=hostLocations[key(a)==='ukhia'||key(a)==='ukhiya'?'Ukhiya':key(a)==='teknaf'?'Teknaf':'']||[];
  if(level==='union')return unions.map(([n,aliases])=>({value:n,label:[n,...aliases].join(' • ')}));
  const wards=unions.find(([n,al])=>[n,...al].some(x=>key(x)===key(u)))?.[2]||[];
  if(level==='ward')return wards.map(x=>x[0]);
  const ward=wards.find(([n])=>key(n)===key(w)||Number(n.match(/\d+$/)?.[0])===Number(w.match(/\d+$/)?.[0]));
  return (ward?.[1]||[]).map(([n,b])=>({value:n,label:n+' • '+b}));
}
function refresh(){
  refreshing=true;
  const community=val(loc.community), unit=displayUnit(), current=today();
  const dateInput=val(service), day=validDate(dateInput)&&dateInput<=current?dateInput:current;
  const ageInput=controls.get(age.id).input, dobInput=controls.get('dob')?.input;
  // A genuinely supplied DOB is always authoritative. A calculated DOB never
  // becomes a reported date merely because it appears inside the date control.
  if(dobInput&&dobMode==='reported'){
    ageInput.value=validDate(dobInput.value)&&dobInput.value<=day&&allowedAgeUnits(age).includes(unit)?ageFromBirth(dobInput.value,day,unit):'';
  }
  ageInput.readOnly=dobMode==='reported';
  const ageValue=ageInput.value;
  if($('use-age'))$('use-age').hidden=dobMode!=='reported';
  $('age-hint').textContent=dobMode==='reported'?'Automatically calculated from reported date of birth.':'Enter completed '+(unit||'years or months')+' at service (or today if no service date).';
  const cvdMode=val('cvdMethod'), cvdAuto=whoRiskMode(cvdMode);
  const choice=controls.get('cvdChoice')?.input;
  if(choice&&cvdAuto)choice.value=cvdMode.endsWith(' non-lab')||cvdMode.endsWith(' both')?'Yes':'Not Applicable';
  if(choice&&cvdMode==='Not assessed')choice.value='Not Applicable';
  const h=loc.host,r=loc.refugee;
  for(const [id,control] of controls){
    const {f,input,box,dl}=control;
    if(f.derivedOnly)continue;
    let active=!R.srh||srhActiveField(R,f,{srhBirthOutcome:val('srhBirthOutcome'),srhDateMethod:val('srhDateMethod')});
    const isRC=Object.values(r).includes(id),isHC=Object.values(h).includes(id);
    if(isRC&&!isHC&&community==='HC'||isHC&&!isRC&&community==='RC')active=false;
    if([ident.progress,ident.fcn].includes(id)&&community==='HC')active=false;
    if([ident.hostType,ident.holding,ident.nid,ident.birthRegistration].includes(id)&&community!=='HC')active=false;
    if(id===ident.nid&&val(ident.hostType)!=='NID')active=false;
    if(id===ident.birthRegistration&&val(ident.hostType)!=='Birth registration')active=false;
    if(f.when&&(!matchesConditional(f,val(f.when))||controls.get(f.when)?.input.disabled))active=false;
    if(['OPD','NCD'].includes(R.tab)&&id==='c14'&&val('c13')!=='Yes')active=false;
    if(R.department==='emergency'&&id==='emergencyCvdRisk'&&ageValue!==''&&Number(ageValue)*(unit==='years'?12:1)<480)active=false;
    if(f.cvdExtension&&id!=='cvdMethod')active=cvdAuto&&(!['cvdDiabetes','cvdCholesterol'].includes(id)||!cvdMode.endsWith(' non-lab'))&&(!['cvdWeightKg','cvdHeightCm'].includes(id)||!cvdMode.endsWith(' lab'));
    box.hidden=!active;input.disabled=!active;
    if(!active){
      input.value='';
      if(control.lookup)control.lookup.value='';
    }
    if(f.type==='age'){input.max=ageUnitMaximum(f,unit)??125;}
    if(id==='epiRegistrationDate')input.max=day;
    if(id==='dob'&&validDate(day))input.max=day<today()?day:today();
    if(['ipdExitDate','ipdObservationOutDate','emergencyFollowUpDate'].includes(id)&&validDate(day))input.min=day;
    if(R.srh&&['srhDeliveryDate','srhLmp','srhGIncidentDate'].includes(id))input.max=day;
    if(R.srh&&['srhFollowupDate','srhFollowupPlan','srhNextDate','srhExitDate'].includes(id))input.min=day;
    if(id==='srhOtEndDate')input.min=validDate(val('srhOtStartDate'))?val('srhOtStartDate'):'1900-01-01';
    if(dl){
      if(sourceField(id)?.options==='sex'){
        const options=sexOptions(ageValue,unit,day);
        setList(dl,options.length?options:f.options||[]);
        if(options.length&&input.value&&!options.some(x=>x.value===input.value))input.value='';
      }
      else if(community==='HC'&&Object.entries(h).some(([level,field])=>field===id&&['upazila','union','ward','village'].includes(level))){const l=Object.entries(h).find(([level,field])=>field===id&&['upazila','union','ward','village'].includes(level))[0];setList(dl,hostChoices(l));}
      else if(community==='RC'&&Object.entries(r).some(([level,field])=>field===id&&['camp','block','subblock'].includes(level))){const l=Object.entries(r).find(([level,field])=>field===id&&['camp','block','subblock'].includes(level))[0];setList(dl,campChoices(l));}
      else if(f.options?.length)setList(dl,f.options);
    }
  }
  if(pregnancyAuto&&!val('expectedDelivery'))controls.get('pregnancyWeeks').input.value='';
  const sw=controls.get('srhGestationWeeks')?.input;
  const srhAuto=['Recorded LMP','Recorded clinical EDD'].includes(val('srhDateMethod'));
  if(sw&&sw.dataset.srhAuto==='true'&&!srhAuto)sw.value='';
  const result=checkRecord(R,values(),current);
  if(sw){if(srhAuto)sw.value=result.errors.srhDateMethod?'':result.values.srhGestationWeeks??'';sw.readOnly=srhAuto;sw.dataset.srhAuto=String(srhAuto);}
  updateOfflinePregnancy(result);
  updateOfflineCvd(result,cvdMode);
  if(dobInput&&dobMode==='age'){
    dobInput.value=result.values.dobSource==='Estimated from age'?result.values.dob:'';
    $('dob-hint').textContent=dobInput.value?'Estimated from age, not a reported birth date. Only age is exported; the server recalculates this estimate.':'Enter a reported date of birth or completed age.';
  }else if($('dob-hint'))$('dob-hint').textContent='Reported date of birth. Age recalculates when the service date or unit changes.';
  for(const {f,input} of controls.values()){
    if(!f.derivedOnly)continue;
    input.value=(f.id==='c45'&&(result.errors.c43||result.errors.c44))?'':result.values[f.id]??'';
  }
  updateOfflineWhz(result);
  refreshing=false;
}
function updateOfflineCvd(result,mode){
  if(!controls.has('cvdMethod'))return;
  const auto=whoRiskMode(mode),risk=whoRiskAssessment(R,result.values,result.errors);
  for(const {f,input} of controls.values()){
    if(!f.cvdOutput)continue;
    if(auto||mode==='Not assessed')input.value=result.values[f.id]??'';
    else if(input.dataset.cvdAuto==='true')input.value='';
    input.readOnly=mode!=='Recorded clinical assessment';input.dataset.cvdAuto=String(auto);
  }
  const choice=controls.get('cvdChoice')?.input;if(choice)choice.disabled=auto||mode==='Not assessed';
  const scoreText=risk&&!Object.keys(risk.issues).length?Object.entries(risk.scores).map(([id,score])=>(id==='c27'||risk.lab&&!risk.nonlab?'Lab':'Non-lab')+': '+score+'%').join(' · '):'';
  $('cvd-chart-note').textContent=risk?(scoreText?'WHO South Asia 2019 estimated 10-year risk: '+scoreText+(risk.nonlab&&risk.bmi?' · BMI '+risk.bmi.toFixed(1):''):Object.values(risk.issues).join(' ')):'Select WHO chart for automatic calculation or record an existing clinician assessment.';
}
function updateOfflinePregnancy(result){
  const c=controls.get('pregnancyWeeks');if(!c)return;
  const day=val(service),edd=val('expectedDelivery');
  const timing=pregnancyTiming(day,edd,c.input.value);
  const validService=validDate(day)&&!result.errors[service], auto=Boolean(validService&&edd&&timing&&!timing.invalid&&!result.errors.expectedDelivery);
  if(auto)c.input.value=result.values.pregnancyWeeks;
  else if(pregnancyAuto)c.input.value='';
  c.input.readOnly=auto;pregnancyAuto=auto;
  $('pregnancy-timing-note').textContent=!validService?'Enter date of service to calculate gestation.':auto?
    'Gestational age from recorded EDD: '+timing.weeks+' weeks '+timing.days+' days.':
    timing?.invalid?'Verify the recorded due date and service date.':
    !edd&&timing?'Approximate EDD range from completed weeks: '+timing.earliest+' to '+timing.latest+'. Enter the clinically recorded EDD if available.':
    'Enter the clinically recorded EDD. Completed weeks alone can only estimate a due-date range.';
}
function updateOfflineWhz(result){
  const c=controls.get('childWhz');if(!c)return;
  const {values:checked,errors}=result;
  let score=null, note='Enter age, sex, weight, length/height, measurement position and oedema.';
  if(['+','++','+++'].includes(checked.oedema))note='Automatic WHZ is unavailable when oedema is recorded.';
  else if(val('measurementPosition')&&checked.oedema==='No'&&!['c4','c5','c2','dob','childWeight','childHeight'].some(id=>errors[id])){
    score=childWhz(checked.childWeight,checked.childHeight,checked.c5,parseFloat(checked[age.id]),val('measurementPosition'));
    note=score===null?'Check that age, sex and measurements are within the WHO reference range.':Math.abs(score)>5?'WHO plausibility flag. Check measurements before selecting status.':score>3?'Obesity range. Register records this under Overweight.':'Status calculated using WHO reference.';
  }
  const auto=score!==null&&Math.abs(score)<=5;
  if(auto)c.input.value=childWhzStatus(score);
  else if(whzAuto)c.input.value='';
  whzAuto=auto;c.input.readOnly=auto;
  $('child-whz-note').textContent=(score===null?'':'Z '+score.toFixed(2)+' · ')+note;
}

function currentCheck(raw){
  const check=entryCheck(R,raw,today(),true);
  for(const {input,f} of controls.values()){
    if(input.validity.badInput&&!input.disabled)check.errors[f.id]='Enter a valid '+f.type+'.';
    if(f.medicationPicker&&raw[f.id]&&raw[f.id].split(';').map(s=>s.trim()).filter(Boolean).some(s=>!medicationNames.includes(s)))check.errors[f.id]='Choose exact medication names from the approved catalogue.';
  }
  return check;
}
function showErrors(errors){
  clearErrors();const lines=[];let focus;
  for(const [id,message] of Object.entries(errors)){
    const c=controls.get(id);lines.push((c?.f.label||id)+': '+message);
    if(c){c.err.textContent=message;c.input.setAttribute('aria-invalid','true');if(!focus&&!c.input.disabled)focus=c.input;}
  }
  setStatus('Record not saved locally. Correct the following:\n'+lines.join('\n'),'error');
  focus?.focus();focus?.scrollIntoView({block:'center'});
}
function identityKeys(v){return unique([v.key,v.patient,v.name&&'name:'+v.name+'|'+v.date,v.labBagNo&&'bag:'+v.labBagNo]);}
function addIndex(record){for(const k of identityKeys(record.visit)){if(!index.has(k))index.set(k,new Set());index.get(k).add(record);}const key=record.visit.ipdReferralKey;if(key){if(!referralIndex.has(key))referralIndex.set(key,new Set());referralIndex.get(key).add(record);}}
function rebuildIndex(){index.clear();referralIndex.clear();for(const rec of records)addIndex(rec);}
function relationships(check){
  let conflict=false,duplicate=false,overlap=false,boundary=false;const ignored=records[editing];
  for(const k of identityKeys(check.visit))for(const rec of index.get(k)||[]){
    if(rec===ignored)continue;
    if(R.ipdKind==='admission'&&!k.startsWith('name:')){if(ipdEpisodesOverlap(check.visit,rec.visit))overlap=true;else if(ipdSameDayBoundary(check.visit,rec.visit))boundary=true;}
    if(!k.startsWith('name:')&&differentIdentity(check.visit,rec.visit))conflict=true;
    else if(sameVisit(check.visit,rec.visit))duplicate=true;
  }
  const bagDuplicate=check.visit.labBagNo&&[...(index.get('bag:'+check.visit.labBagNo)||[])].some(r=>r!==ignored);
  const referralDuplicate=check.visit.ipdReferralKey&&[...(referralIndex.get(check.visit.ipdReferralKey)||[])].some(r=>r!==ignored);
  return {conflict,duplicate,overlap,boundary,referralDuplicate,bagDuplicate};
}
function resetForm(){refreshing=true;for(const {input,lookup} of controls.values()){input.value='';if(lookup)lookup.value='';}dobMode='age';whzAuto=false;pregnancyAuto=false;if(!age.ageUnit)controls.get(age.id+'unit').input.value=allowedAgeUnits(age)[0];editing=-1;formDirty=false;refreshing=false;clearErrors();refresh();$('save').textContent='Save locally & Next';}
function render(){
  $('count').textContent=records.length.toLocaleString()+' local record'+(records.length===1?'':'s')+(changed?' • Excel backup recommended':'');
  for(const id of ['download','copy','tsv'])$(id).disabled=!records.length;
  const rows=[];
  for(let i=Math.max(0,records.length-20);i<records.length;i++){
    const rec=records[i], tr=make('tr'), actions=make('td'), edit=make('button','Edit','secondary'), del=make('button','Remove','secondary');
    edit.type=del.type='button'; edit.addEventListener('click',()=>editRecord(i));del.addEventListener('click',()=>removeRecord(i));
    actions.append(edit,' ',del);tr.append(make('td',String(i+1)),make('td',[rec.visit.name||'Record',rec.visit.date,rec.visit.kind].filter(Boolean).join(' · ')),actions);rows.push(tr);
  }
  $('recent').replaceChildren(...rows.reverse());
}
function editRecord(i){if(!vaultReady||vaultWorking)return;if(formDirty&&!confirm('Discard the current unsaved form?'))return;resetForm();editing=i;refreshing=true;for(const f of F)controls.get(f.id).input.value=records[i].raw[f.id]||'';dobMode=records[i].raw.dob?'reported':'age';refreshing=false;refresh();$('save').textContent='Update local row '+(i+1);setStatus('Editing local row '+(i+1)+'.');$('form').scrollIntoView({behavior:'smooth'});}
async function removeRecord(i){if(!vaultReady||vaultWorking)return;if(!confirm('Remove local row '+(i+1)+' from this dataset?'))return;busy(true);try{await commitVault({deletes:[records[i].uid]});records.splice(i,1);if(editing===i)resetForm();else if(editing>i)editing--;rebuildIndex();changed=true;render();setStatus('Local row removed from encrypted storage. Download an updated backup.');}catch(e){setStatus('Row was not removed: '+e.message,'error');}finally{if(vaultReady)busy(false);}}
$('form').addEventListener('submit',async e=>{
  e.preventDefault();if(!vaultReady||vaultWorking)return;if(editing<0&&records.length>=1048575){setStatus('Excel worksheet is full (1,048,575 records). Download a backup before removing old rows.','error');return;}
  const raw=values(), check=currentCheck(raw), {conflict,duplicate,overlap,boundary,referralDuplicate,bagDuplicate}=relationships(check);
  if(bagDuplicate)check.errors.labBagNo='This blood unit already has an issue in the local dataset. Check the previous row.';
  if(overlap)check.errors.c2='This admission overlaps another saved local admission. Record the earlier exit before creating a new admission.';
  if(conflict)check.errors.patientId='Conflicting identity against another local row. Review the patient identifier and details.';
  if(Object.keys(check.errors).length){showErrors(check.errors);return;}
  const warnings=[...check.warnings];if(referralDuplicate)warnings.push('Verify repeated referral form number, date and facility against the local dataset.');if(boundary)warnings.push('Verify separate stays: same-day exit and admission times are incomplete.');if(duplicate)warnings.push('A possible duplicate visit already exists in this local dataset. Verify the source.');
  if(warnings.length&&!confirm('Review warnings before saving locally:\n\n'+warnings.join('\n')+'\n\nSave this record locally anyway?')){setStatus('Review the record. Nothing was saved.','warning');return;}
  const rec=assignRecord(raw,check.visit,records[editing]);busy(true);
  try{
    await commitVault({puts:[rec]});
    if(editing<0){records.push(rec);addIndex(rec);}else{records[editing]=rec;rebuildIndex();}
    changed=true;resetForm();if(controls.has('serviceFacility')){controls.get('serviceFacility').input.value=raw.serviceFacility;refresh();}render();setStatus('Record saved locally successfully. '+records.length.toLocaleString()+' encrypted local records. Not submitted to Dataverse.');
    $('status').scrollIntoView({behavior:'smooth',block:'center'});
  }catch(e){setStatus('Record was not saved: '+e.message+'. Your answers remain in the form.','error');}finally{if(vaultReady)busy(false);}

});
$('clear').addEventListener('click',()=>{if(formDirty&&!confirm('Discard unrecorded answers?'))return;resetForm();setStatus('Form cleared. Previously saved local rows are unchanged.');});
window.addEventListener('beforeunload',e=>{if(vaultWorking||formDirty){e.preventDefault();e.returnValue='';}});
function download(bytes,name,type){const url=URL.createObjectURL(new Blob([bytes],{type})),a=make('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);}
const escapeXml=v=>String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const excelEpoch=Date.UTC(1899,11,30), leapCut=Date.UTC(1900,2,1);
function dateSerial(value){const t=Date.parse(value+'T00:00:00Z');return (t-excelEpoch)/86400000-(t<leapCut?1:0);}
function serialDate(value){const n=Number(value);if(!Number.isInteger(n)||n<1||n===60||n>2958465)throw Error('Invalid Excel date.');return new Date(excelEpoch+(n<60?n+1:n)*86400000).toISOString().slice(0,10);}
function timeSerial(v){const [h,m]=v.split(':').map(Number);return (h*60+m)/1440;}
const style=f=>f.type==='date'?5:f.type==='time'?6:['number','age'].includes(f.type)?7:4;
function dataCell(f,value,i,n){if(!value)return '';const id=lastColumn(i)+n,s=style(f),base='<c r="'+id+'" s="'+s+'"';
  if(f.type==='date')return base+'><v>'+dateSerial(value)+'</v></c>';
  if(f.type==='time')return base+'><v>'+timeSerial(value)+'</v></c>';
  if(['number','age'].includes(f.type))return base+'><v>'+escapeXml(value)+'</v></c>';
  return base+' t="inlineStr"><is><t xml:space="preserve">'+escapeXml(value)+'</t></is></c>';
}
function toWorkbook(){
  const bytes=Uint8Array.from(atob(blankWorkbook),x=>x.charCodeAt(0));const files=fflate.unzipSync(bytes),path='xl/worksheets/sheet1.xml';
  const original=fflate.strFromU8(files[path]);
  const filled=records.map((rec,i)=>{const n=i+2;return '<row r="'+n+'">'+F.map((f,j)=>dataCell(f,rec.raw[f.id],j,n)).join('')+'</row>';}).join('');
  files[path]=fflate.strToU8(original.replace('</sheetData>',filled+'</sheetData>'));
  return fflate.zipSync(files,{level:6,mtime:new Date(2021,0,1)});
}
function busy(isBusy){for(const id of ['download','copy','tsv','save','clear','importBtn','lock','resetDataset'])$(id).disabled=isBusy||!vaultReady||(!records.length&&['download','copy','tsv','resetDataset'].includes(id));}
$('download').addEventListener('click',async()=>{
  if(!vaultReady||vaultWorking||!records.length)return;busy(true);setStatus('Preparing '+records.length.toLocaleString()+' records for Excel…');
  await new Promise(resolve=>setTimeout(resolve,40));
  try{const bytes=toWorkbook();download(bytes,R.formNumber+'-'+templateName.replace(/\.xlsx$/,'-local-data.xlsx'),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');changed=false;render();setStatus('Excel download started. Verify the file is saved in your approved secure folder. '+records.length.toLocaleString()+' records included.');}
  catch(e){setStatus('Excel export failed: '+e.message+'. Use Download TSV as a fallback; the local data is still here.','error');}finally{if(vaultReady)busy(false);}
});
const tsvCell=value=>{const s=String(value??'');return /[\t\n\r"]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;};
const tsv=()=>[F.map(f=>tsvCell(f.header)).join('\t'),...records.map(rec=>F.map(f=>tsvCell(rec.raw[f.id])).join('\t'))].join('\r\n');
$('tsv').addEventListener('click',()=>{if(!vaultReady||vaultWorking)return;try{download(tsv(),R.formNumber+'-'+templateName.replace(/\.xlsx$/,'-bulk.tsv'),'text/tab-separated-values;charset=utf-8');setStatus('TSV download started. Excel export is recommended for preserving identifier types. Open the TSV as text when pasting online.');}catch(e){setStatus('TSV export failed: '+e.message,'error');}});
$('copy').addEventListener('click',async()=>{if(!vaultReady||vaultWorking)return;const text=tsv();try{await navigator.clipboard.writeText(text);setStatus('Copied '+records.length.toLocaleString()+' records with exact headers for Dataverse Bulk Entry.');}catch(e){$('clipboardFallback').hidden=false;$('clipboardText').value=text;$('clipboardText').focus();$('clipboardText').select();setStatus('Clipboard unavailable. Copy the selected text manually or use Download TSV.','warning');}});
const tags=(node,name)=>[...node.getElementsByTagNameNS('*',name)];
const inline=cell=>tags(cell,'t').map(t=>t.textContent).join('');
function readCell(cell,f){
  if(tags(cell,'f').length)throw Error('Formula cells are not accepted. Use the original offline-downloaded workbook.');
  const type=cell.getAttribute('t');
  if(type==='inlineStr')return inline(cell);
  const v=tags(cell,'v')[0]?.textContent||'';
  if(!v)return '';
  if(type==='s')throw Error('This workbook was resaved by another application. Import the original offline-downloaded workbook.');
  if(type==='str')return v;
  if(type&&type!=='n')throw Error('Unsupported Excel cell type.');
  if(f.type==='date')return serialDate(v);
  if(f.type==='time'){const minutes=Math.round(Number(v)*1440);if(!Number.isFinite(minutes)||minutes<0||minutes>=1440)throw Error('Invalid time value.');return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');}
  if(['number','age'].includes(f.type))return v;
  throw Error('A text or identifier cell was converted to a number. Verify its original value before import.');
}
function fromWorkbook(bytes){
  const path='xl/worksheets/sheet1.xml';
  const files=fflate.unzipSync(bytes,{filter:file=>file.name===path});
  if(!files[path])throw Error('Not a compatible offline workbook.');
  const doc=new DOMParser().parseFromString(fflate.strFromU8(files[path]),'application/xml');
  if(doc.querySelector('parsererror'))throw Error('Invalid worksheet XML.');
  const sheetData=tags(doc,'sheetData')[0];if(!sheetData)throw Error('Worksheet has no data.');
  const sheetRows=tags(sheetData,'row');if(!sheetRows.length)throw Error('Worksheet has no header.');
  const headers=tags(sheetRows[0],'c').map(inline);
  if(!compatibleEntryHeaders(headers,F))throw Error('This workbook belongs to another register or template version.');
  const byCol=new Map(F.map((f,i)=>[lastColumn(i),f]));const incoming=[];
  for(const row of sheetRows.slice(1)){
    const raw=Object.fromEntries(F.map(f=>[f.id,'']));
    for(const cell of tags(row,'c')){
      const letter=cell.getAttribute('r')?.match(/^([A-Z]+)\d+$/)?.[1], f=byCol.get(letter);
      if(!f)throw Error('Unknown worksheet column.');raw[f.id]=readCell(cell,f);
    }
    if(!Object.values(raw).some(Boolean))continue;
    const check=entryCheck(R,raw,today(),true);
    if(Object.keys(check.errors).length)throw Error('Excel row '+row.getAttribute('r')+' failed validation: '+Object.values(check.errors).join('; '));
    incoming.push({raw,visit:check.visit});
  }
  return incoming;
}
$('importBtn').addEventListener('click',()=>{if(!vaultReady||vaultWorking)return;if((records.length||formDirty)&&!confirm('Import replaces this tab’s local dataset and clears the form. Export current records first if needed. Continue?'))return;$('import').click();});
$('import').addEventListener('change',async()=>{
  if(!vaultReady||vaultWorking)return;const file=$('import').files[0];$('import').value='';if(!file)return;
  busy(true);setStatus('Reading local workbook…');
  try{
    const incoming=fromWorkbook(new Uint8Array(await file.arrayBuffer()));
    if(R.department==='lab'){const seen=new Set();for(const r of incoming){const bag=r.visit.labBagNo;if(seen.has(bag))throw Error('The same physical blood unit appears more than once in the workbook. Correct the duplicate before import.');seen.add(bag);}}
    const loaded=incoming.map(r=>assignRecord(r.raw,r.visit));await commitVault({replace:true,puts:loaded});resetForm();records.length=0;for(const rec of loaded)records.push(rec);rebuildIndex();changed=false;render();setStatus('Imported '+records.length.toLocaleString()+' records into encrypted local storage. No data was sent to Dataverse.');
  }catch(e){setStatus('Import failed: '+e.message+'. Your current local dataset has not changed.','error');}finally{if(vaultReady)busy(false);}
});
let vaultDb=null,vaultKey=null,vaultRevision=0,vaultReady=false,vaultWorking=false,nextOrder=1;
const vaultScope='PHD-Dataverse-Offline-v1|'+R.tab;
const vaultHeader=F.map(f=>f.header).join('\u001f');
const encode=v=>new TextEncoder().encode(v),decode=v=>new TextDecoder().decode(v);
const requestResult=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||Error('Storage request failed.'));});
function completed(tx){return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Storage transaction aborted.'));tx.onerror=()=>reject(tx.error||Error('Storage transaction failed.'));});}
function transaction(stores,mode='readonly'){try{return vaultDb.transaction(stores,mode,mode==='readwrite'?{durability:'strict'}:undefined);}catch(e){return vaultDb.transaction(stores,mode);}}
async function deriveVaultKey(password,salt){const base=await crypto.subtle.importKey('raw',encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function encryptVault(value,aad,key=vaultKey){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encode(aad)},key,encode(JSON.stringify(value)));return {iv,ct};}
async function decryptVault(box,aad,key=vaultKey){const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:box.iv,additionalData:encode(aad)},key,box.ct);return JSON.parse(decode(p));}
function passphrasePanel(setup,error=''){
  return new Promise(resolve=>{
    const panel=make('section',null,'notice'), title=make('h2',setup?'Secure this offline register':'Unlock local register'), message=make('p',setup?'Choose a strong passphrase (at least 12 characters). Your clinical records are encrypted before storage. Remember this passphrase; it cannot be recovered.':'Enter your local passphrase. No password or records are sent anywhere.'), form=make('form'), first=make('input'), second=make('input'), button=make('button',setup?'Set passphrase & open':'Unlock register'), feedback=make('p',error,'error');
    first.type='password';first.autocomplete=setup?'new-password':'current-password';first.required=true;first.placeholder='Passphrase';first.setAttribute('aria-label','Passphrase');first.minLength=setup?12:1;first.style.cssText='display:block;width:min(100%,420px);padding:10px;font:inherit;margin:8px 0';
    second.type='password';second.required=setup;second.autocomplete='new-password';second.placeholder='Repeat passphrase';second.setAttribute('aria-label','Repeat passphrase');second.style.cssText=first.style.cssText;
    button.type='submit';panel.append(title,message,feedback);form.append(first);if(setup)form.append(second);form.append(button);panel.append(form);$('status').before(panel);first.focus();
    form.addEventListener('submit',e=>{e.preventDefault();if(setup&&(first.value.length<12||first.value!==second.value)){feedback.textContent='Use at least 12 characters and enter the same passphrase twice.';return;}const pass=first.value;first.value=second.value='';panel.remove();resolve(pass);});
  });
}
function openVaultDb(){return new Promise((resolve,reject)=>{const request=indexedDB.open(vaultScope,1);request.onupgradeneeded=()=>{const db=request.result;db.createObjectStore('meta',{keyPath:'id'});db.createObjectStore('rows',{keyPath:'uid'});};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||Error('IndexedDB unavailable.'));request.onblocked=()=>reject(Error('Close other copies of this offline HTML and reopen.'));});}
async function readVaultConfig(){const tx=transaction(['meta']),done=completed(tx),config=await requestResult(tx.objectStore('meta').get('config'));await done;return config;}
async function initializeVault(){
  if(!globalThis.crypto?.subtle||!globalThis.indexedDB)throw Error('Secure encrypted local storage is unavailable. Open this file in a current Chrome or Edge browser with local storage enabled.');
  vaultDb=await openVaultDb();vaultDb.onversionchange=()=>{vaultDb.close();freezeVault('Local storage changed in another tab. Reopen this file.');};
  let config=await readVaultConfig();
  if(!config){
    const pass=await passphrasePanel(true),salt=crypto.getRandomValues(new Uint8Array(16)),key=await deriveVaultKey(pass,salt),verifier=await encryptVault('PHD offline vault verified',vaultScope+'|verifier',key);
    const tx=transaction(['meta'],'readwrite'),done=completed(tx),store=tx.objectStore('meta');
    if(await requestResult(store.get('config'))){tx.abort();await done.catch(()=>{});throw Error('Another tab created this register. Reopen this HTML.');}
    config={id:'config',salt,verifier,header:vaultHeader,revision:0};store.add(config);await done;vaultKey=key;
  }else{
    if(!compatibleEntryHeaders(config.header.split('\u001f'),F))throw Error('This offline file version does not match the stored register columns. Open the previous version to export a backup.');
    let error='';for(;;){const pass=await passphrasePanel(false,error);const key=await deriveVaultKey(pass,config.salt);try{if(await decryptVault(config.verifier,vaultScope+'|verifier',key)!=='PHD offline vault verified')throw Error();vaultKey=key;break;}catch(e){error='Incorrect passphrase, or local storage is damaged. Try again.';}}
  }
  const tx=transaction(['meta','rows']),done=completed(tx),freshP=requestResult(tx.objectStore('meta').get('config')),rowsP=requestResult(tx.objectStore('rows').getAll());
  const [fresh,encrypted]=await Promise.all([freshP,rowsP]);await done;
  if(!fresh||!compatibleEntryHeaders(fresh.header.split('\u001f'),F))throw Error('Register storage changed. Reopen this file.');
  vaultRevision=fresh.revision;encrypted.sort((a,b)=>a.order-b.order||a.uid.localeCompare(b.uid));
  const decoded=[];
  for(let i=0;i<encrypted.length;i+=256){const chunk=await Promise.all(encrypted.slice(i,i+256).map(async item=>{const raw=await decryptVault(item,vaultScope+'|'+item.uid+'|'+item.order);const check=entryCheck(R,raw,today(),true);return {uid:item.uid,order:item.order,raw,visit:check.visit};}));decoded.push(...chunk);}
  records.length=0;for(const rec of decoded){records.push(rec);nextOrder=Math.max(nextOrder,rec.order+1);}rebuildIndex();vaultReady=true;
}
async function encryptedRow(rec){const encrypted=await encryptVault(rec.raw,vaultScope+'|'+rec.uid+'|'+rec.order);return {uid:rec.uid,order:rec.order,...encrypted};}
function assignRecord(raw,visit,previous){return {uid:previous?.uid||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''),order:previous?.order||nextOrder++,raw,visit};}
async function commitVault({puts=[],deletes=[],replace=false}={}){
  if(!vaultReady||!vaultKey)throw Error('Local vault is locked.');
  if(vaultWorking)throw Error('A local write is in progress.');vaultWorking=true;
  try{
    const payload=[];for(let i=0;i<puts.length;i+=256)payload.push(...await Promise.all(puts.slice(i,i+256).map(encryptedRow)));
    const tx=transaction(['meta','rows'],'readwrite'),done=completed(tx),meta=tx.objectStore('meta'),rows=tx.objectStore('rows');
    const config=await requestResult(meta.get('config'));
    if(!config||config.revision!==vaultRevision){tx.abort();await done.catch(()=>{});freezeVault('Another tab modified this register. Your stale tab was locked to prevent data loss. Reopen it.');throw Error('Concurrent change detected.');}
    if(replace)rows.clear();for(const uid of deletes)rows.delete(uid);for(const rec of payload)rows.put(rec);
    config.revision++;config.header=vaultHeader;meta.put(config);await done;vaultRevision=config.revision;
  }finally{vaultWorking=false;}
}
$('lock').addEventListener('click',()=>{if(!vaultReady||vaultWorking)return;if(formDirty&&!confirm('Discard the current unsaved form and lock the app?'))return;formDirty=false;location.reload();});
$('resetDataset').addEventListener('click',async()=>{if(!vaultReady||vaultWorking||!records.length)return;if(!confirm('This permanently removes ALL '+records.length.toLocaleString()+' records from this local workspace. Confirm that your Excel backup is safely saved and verified before continuing.'))return;if(!confirm('Start a new empty local dataset?'))return;busy(true);try{await commitVault({replace:true});records.length=0;resetForm();rebuildIndex();changed=false;render();setStatus('New empty local dataset ready. Previous Excel exports are unchanged.');}catch(e){setStatus('Dataset was not reset: '+e.message,'error');}finally{if(vaultReady)busy(false);}});
function freezeVault(message){vaultReady=false;vaultKey=null;busy(true);$('form').hidden=true;$('recent').replaceChildren();setStatus(message,'error');}
async function startVault(){busy(true);$('form').hidden=true;setStatus('Opening encrypted local storage…');try{await initializeVault();$('form').hidden=false;refresh();render();busy(false);setStatus(records.length?'Unlocked '+records.length.toLocaleString()+' encrypted local records. Download Excel backups regularly.':'Encrypted local register ready. Enter a record below.');}catch(e){freezeVault('Local data entry is locked: '+e.message+' Do not clear browser storage unless you have an encrypted backup / Excel export.');}}
if(!age.ageUnit)controls.get(age.id+'unit').input.value=allowedAgeUnits(age)[0];
startVault();

})();
