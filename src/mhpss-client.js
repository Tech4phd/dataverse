// MHPSS is session-only in the browser: no localStorage, IndexedDB, cloud
// spellcheck, generic drafts, or identifiable offline exports. The optional
// writing assistant uses embedded local terminology, with user-confirmed edits.
let mhpssViewVersion=0,mhpssAccess=null;
const mhpssAvailable=s=>Boolean(s?.tools?.some(t=>['mhpssClinical','mhpssReport'].includes(t))||s?.canManageRecords);
function clearMhpssWorkspace(){
 mhpssViewVersion++;mhpssAccess=null;
 byId('mhpss-content')?.replaceChildren();byId('mhpss-action')?.replaceChildren();
 if(byId('mhpss-access-status'))byId('mhpss-access-status').textContent='';
}
async function openMhpssWorkspace(){
 if(!operator||!mhpssAvailable(operator)||saving)return;
 clearMhpssWorkspace();const ticket=mhpssViewVersion,session=operator;
 show('mhpss-workspace');const message=byId('mhpss-access-status');message.textContent='Checking MHPSS permissions and assigned facilities…';
 try{
  const access=await callBackend('mhpssWorkspace',session.token,'access');
  if(ticket!==mhpssViewVersion||operator!==session)return;
  mhpssAccess=access;
  message.textContent=access.allFacilities?'Full-access administration · Restricted clinical records from all facilities, reports, review and bulk tools.':access.clinical?'Confidential clinical workspace. Identifying data stays in the restricted MHPSS store.':access.report?'Aggregate reports only. Clinical entry requires an assigned MHPSS clinical account.':'No clinical facility or report access is assigned. Contact your administrator.';
  const choices=access.clinical?[['new','New participant'],['returning','Returning participant'],['group','Group / awareness session'],['staff','Staff activity']]:[];
  if(access.allFacilities&&typeof mhpssOfflineMode==='undefined')choices.unshift(['adminRecords','All saved MHPSS records']);
  if(access.bulk&&typeof mhpssOfflineMode==='undefined')choices.push(['bulk','Excel Bulk Entry']);
  if(access.clinical&&typeof mhpssOfflineMode==='undefined')choices.push(['corrections',access.review?'Correction review':'My correction requests']);
  if(access.report)choices.push(['report','Indicator reports']);
  for(const [mode,label] of choices){const b=node('button',label,'button');b.type='button';b.dataset.action=mode;b.setAttribute('aria-pressed','false');b.onclick=()=>{if(saving)return;for(const child of byId('mhpss-action').children)child.setAttribute('aria-pressed',String(child===b));if(mode==='report')mhpssRenderReport();else if(mode==='corrections')mhpssRenderCorrections();else if(mode==='bulk')mhpssRenderBulk();else if(mode==='adminRecords')mhpssRenderAdminRecords();else mhpssRenderEntry(mode);};byId('mhpss-action').append(b);}
  if(access.bulk&&typeof mhpssOfflineMode==='undefined'){
   for(const [name,asset] of [['Download Offline App','mhpss-offline.html'],['Download Excel Template','mhpss-entry.xlsx']]){
    const a=node('a',name,'button');a.href='https://tech4phd.github.io/dataverse/dataverse/mhpss/'+asset;a.download=dataverseFormNumber('MHPSS')+'-'+asset;byId('mhpss-action').append(a);
   }
  }
  byId('mhpss-action').firstElementChild?.click();
 }catch(e){if(ticket===mhpssViewVersion&&operator===session&&!handleExpired(e))message.textContent='MHPSS could not open. Deploy the updated Main Apps Script and check the assigned permissions.';}
}
byId('mhpss-back').onclick=()=>backToPrevious(goToRegisters);
// Explicitly permit assistance only for prose. Names, aliases, addresses,
// identifiers, facility/agency names, medication names/doses and rating-scale
// versions/scores remain exact-source fields, not inferred by a dictionary.
function mhpssWritingTopic(name){return ({
 note:'mhpssClinical',followOutcome:'mhpssFollowup',medication:'mhpssMedication',
 correctionReason:'mhpssCorrection'
 })[name]||'';}
function mhpssInput(name,label,opts={}){
 const wrap=node('label','','field');if(opts.wide)wrap.classList.add('mhpss-wide');wrap.append(node('span',label+(opts.required?' *':'')));
 let control;
 if(opts.options){control=node('select');control.add(new Option('Select…',''));for(const x of opts.options){const a=Array.isArray(x)?x:[x,x];control.add(new Option(a[1],a[0]));}}
 else {control=node(opts.type==='textarea'?'textarea':'input');if(control.tagName==='INPUT')control.type=opts.type||'text';if(opts.max)control.maxLength=opts.max;if(opts.type==='number'){control.min='0';control.step='1';}control.spellcheck=false;control.autocomplete='off';}
 control.name=name;control.required=Boolean(opts.required);if(opts.value!==undefined)control.value=opts.value;wrap.append(control);
 const topic=opts.writingTopic??mhpssWritingTopic(name);
 if(topic&&typeof addWritingAssist==='function'){
  const block=node('div','','field writing-field-block');if(opts.wide)block.classList.add('mhpss-wide');wrap.classList.remove('mhpss-wide');
  block.append(wrap);addWritingAssist(control,topic,block);return {wrap:block,control,label};
 }
 return {wrap,control,label};
}
function mhpssToday(){const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(p=>[p.type,p.value]));return parts.year+'-'+parts.month+'-'+parts.day;}
function mhpssCodeOptions(groups){return groups.flatMap(g=>(mhpssCatalog[g]?.options||[]).filter((o,i)=>!(['2','6'].includes(g)&&[1,3].includes(i)||g==='4'&&i===1)).map(o=>[o.id,['2','4','6'].includes(g)?o.label.replace(/^([0-9.]+)\s*New Participant\s+/i,'$1 Participant '):o.label]));}
function mhpssRenderEntry(mode){
 const parent=byId('mhpss-content');parent.replaceChildren();const session=operator,access=mhpssAccess,view=mhpssViewVersion;
 let receipt=crypto.randomUUID(),selected=null,uncertain=false;
 const form=node('form');form.noValidate=true;form.autocomplete='off';const controls={};
 const notice=node('div','','mhpss-result');notice.hidden=true;notice.setAttribute('role','status');
 function feedback(message,state){notice.hidden=false;notice.textContent=message;notice.dataset.state=state;}
 function panel(title){const p=node('fieldset','','panel');p.append(node('legend',title));const grid=node('div','','fields');p.append(grid);form.append(p);return grid;}
 function add(grid,name,label,opts){const f=mhpssInput(name,label,opts);controls[name]=f;grid.append(f.wrap);return f.control;}
 function hide(name,flag){const f=controls[name];if(!f)return;f.wrap.hidden=flag;f.control.disabled=flag;if(flag){f.control.value='';for(const panel of f.wrap.querySelectorAll('.writing-assist,.writing-spelling-overlay')){panel.hidden=true;panel.replaceChildren();}}}
 const common=panel('Service context');
 if(access.allFacilities){
  const control=add(common,'facility','Facility / Camp (all facilities)',{max:80,value:access.facilities.length===1?access.facilities[0]:'',required:true});
  const list=node('datalist');list.id='mhpss-admin-facility-options';for(const facility of access.facilities){const option=node('option');option.value=facility;list.append(option);}control.setAttribute('list',list.id);common.append(list);
 }else add(common,'facility','Facility / Camp',{options:access.facilities,value:access.facilities.length===1?access.facilities[0]:'',required:true});
 const date=add(common,'date','Event date',{type:'date',value:mhpssToday(),required:true});
 add(common,'provider','Service provider role',{options:mhpssProviders,required:true});
 const status=add(common,'status','Actual service status',{options:mode==='new'||mode==='returning'?['Delivered / completed','Recorded only','Scheduled / not delivered']:['Delivered / completed','Scheduled / not delivered'],required:true,value:mode==='new'?'Recorded only':'Delivered / completed'});
 if(mode==='new'){
  const p=panel('Participant details (complete once)');
  add(p,'name','Name or approved alias',{max:160,required:true});
  add(p,'paperId','Existing paper client ID (if any)',{max:40});
  add(p,'community','Community',{options:mhpssCommunity,required:true});
  add(p,'gender','Gender',{options:mhpssGender,required:true});
  add(p,'disability','Disability status',{options:mhpssDisability,required:true});
  const dob=add(p,'dob','Date of birth (if known)',{type:'date'});
  const age=add(p,'age','Age (if DOB unknown)',{type:'number'}),unit=add(p,'ageUnit','Age unit',{options:mhpssAgeUnits,value:'Years'});
  const ageResult=node('p','','muted mhpss-wide');p.append(ageResult);
  function updateAge(){if(mhDate(dob.value)&&mhDate(date.value)){const n=mhYears(dob.value,date.value);age.value=n===null?'':n;unit.value='Years';age.readOnly=true;unit.disabled=true;ageResult.textContent=n===null?'Check event date and DOB.':'Automatic age: '+n+' years · '+(n<18?'0–17':'18+');}else{age.readOnly=false;unit.disabled=false;ageResult.textContent=age.value!==''&&mhDate(date.value)&&mhpssAgeUnits.includes(unit.value)&&Number.isInteger(Number(age.value))&&Number(age.value)>=0&&Number(age.value)<={Years:120,Months:1440,Days:43830}[unit.value]?'Estimated DOB: '+mhEstimate(date.value,Number(age.value),unit.value)+' (not reported DOB)':'';}}
  [dob,date,age,unit].forEach(el=>el.addEventListener('input',updateAge));
  add(p,'location','Living address (only if necessary)',{max:200});add(p,'respondent','Direct respondent',{options:['Self','Caregiver','Guardian','Family focal person','Other authorized respondent']});
  add(p,'guardian','Guardian / caregiver (only if necessary)',{max:160});
  add(p,'referralSource','How participant was referred',{options:mhpssCodeOptions(['1']),required:true,wide:true});updateAge();
 }
 if(mode==='returning'){
  const p=panel('Find an existing participant');
  const look=add(p,'lookup','MHPSS ID or paper client code',{max:40,required:true});const btn=node('button','Find participant','button');btn.type='button';p.append(btn);
  const result=node('div','','mhpss-wide');p.append(result);
  const ep=add(p,'episodeAction','Episode',{options:['Existing episode','Relapse / new episode'],value:'Existing episode',required:true});
  btn.onclick=async()=>{if(saving)return;selected=null;result.textContent='Checking…';btn.disabled=true;
   try{const found=await callBackend('mhpssWorkspace',session.token,'lookup',look.value.trim());if(operator!==session||!form.isConnected)return;if(!found){result.textContent='No exact participant in your assigned facility. Check the ID; do not create a duplicate.';return;}selected=found;if(found.facility)controls.facility.control.value=found.facility;ep.value=found.status==='Closed'?'Relapse / new episode':'Existing episode';
    result.replaceChildren(node('strong',found.name+' · '+found.participantId),node('p',found.unverified?'Existing ID not in this local dataset; the server will verify identity, facility and earlier episode before importing.':found.community+' · '+found.gender+' · '+found.disability+' · Last contact '+found.lastDate+' · '+found.status,'muted'));
    const details=node('details');details.append(node('summary','Recent clinical history (restricted)'));const list=node('div','','mhpss-history');
    for(const e of found.history||[]){const r=node('article');r.append(node('strong',e.date+' · '+(e.service||'Enrollment')+' · '+e.eventStatus),node('p',[...e.additional,...e.screening,e.note,e.medication,e.followOutcome,e.destination,e.referralStatus,e.instrument,e.preScore,e.postScore,e.feedback].filter(Boolean).join('\n')));if(e.receipt&&typeof mhpssOfflineMode==='undefined'){const edit=node('button','Request correction','button');edit.type='button';const editBox=node('div');edit.onclick=()=>{editBox.replaceChildren();const f=mhpssInput('correctionField','Field to correct',{options:Object.keys(mhpssCorrectionFields).map(k=>[k,mhpssCorrectionLabels[k]])}),reason=mhpssInput('correctionReason','Reason',{max:300,required:true}),send=node('button','Submit for review','button primary'),msg=node('p','','muted');send.type='button';let val=mhpssInput('correctionValue','Correct value',{type:'textarea',max:2000});f.control.onchange=()=>{const target=f.control.value,old=val.wrap;val=mhpssInput('correctionValue','Correct value',{type:'textarea',max:mhpssCorrectionFields[target]||2000,writingTopic:mhpssWritingTopic(target)});val.control.value=target==='note'?e.note||'':e[target]||'';old.replaceWith(val.wrap);};send.onclick=async()=>{send.disabled=true;try{const response=await callBackend('mhpssWorkspace',session.token,'requestCorrection',{receipt:e.receipt,reason:reason.control.value,changes:{[f.control.value]:val.control.value}});if(operator===session&&editBox.isConnected){msg.textContent=response.ok?'Correction requested; original record remains until approval.':'Not submitted.';if(response.ok){send.disabled=true;return;}}}catch(err){if(operator===session&&!handleExpired(err))msg.textContent='Correction not confirmed: '+err.message;}finally{if(!msg.textContent.startsWith('Correction requested'))send.disabled=false;}};editBox.append(f.wrap,val.wrap,reason.wrap,send,msg);};r.append(edit,editBox);}list.append(r);}details.append(list);result.append(details);
   }catch(e){if(operator===session&&!handleExpired(e))result.textContent='Lookup not available. Check your assigned access.';}finally{btn.disabled=false;}};
  look.oninput=()=>{selected=null;result.replaceChildren();};
 }
 const selectionLists={};function choices(grid,name,label,groups){const d=node('details','','mhpss-wide');d.append(node('summary',label));const search=node('input');search.type='search';search.placeholder='Search categories…';search.spellcheck=false;search.autocomplete='off';d.append(search);const list=node('div','','mhpss-choice-list');for(const [id,label] of mhpssCodeOptions(groups)){const l=node('label');const box=node('input');box.type='checkbox';box.value=id;l.append(box,node('span',label));list.append(l);}d.append(list);grid.append(d);search.oninput=()=>{const q=search.value.toLowerCase();for(const label of list.children)label.hidden=!label.textContent.toLowerCase().includes(q)&&!label.firstChild.checked;};selectionLists[name]=list;return d;}
 let extra,screening,attendanceGrid,roster;
 if(mode==='new'||mode==='returning'){
  const g=panel('Service details');
  const primary=add(g,'primary',mode==='new'?'First service delivered (optional)':'Service / follow-up action',{options:mhpssCodeOptions(['2','3','4','5','6','8','9','10','11','12']),wide:true,required:mode==='returning'});
  extra=choices(g,'extra','Additional service activities (optional)',['2','4','5','6','8','9','10']);screening=choices(g,'screening','Documented provisional screening / disability screening (optional)',['3','12']);
  add(g,'destination','Referral destination / agency',{max:160});add(g,'slip','Referral slip / reference',{max:60});add(g,'referralStatus','Referral status',{options:['Issued','Accepted','Completed','Not completed','Unknown']});
  add(g,'followOutcome','Home visit / follow-up findings',{max:300,wide:true});
  const assess=panel('Clinical assessment, ratings and next contact (optional)');
  add(assess,'assessmentDate','Assessment completion date',{type:'date'});
  add(assess,'instrument','Approved rating scale / version',{max:100});add(assess,'preScore','Pre-service self-rating',{max:40});add(assess,'postScore','Post-service self-rating',{max:40});add(assess,'feedback','Feedback score',{max:40});
  add(assess,'medication','Documented medication update',{max:500,type:'textarea',wide:true});
  add(assess,'note','Restricted clinical note / presenting concerns',{max:2000,type:'textarea',wide:true});
  add(assess,'nextContact','Planned next contact',{type:'date'});
  const sync=()=>{const codes=[primary.value,...[...selectionLists.extra.querySelectorAll(':checked')].map(x=>x.value)];const referral=codes.some(c=>['5','9'].includes(mhGroup(c))),follow=codes.some(c=>mhGroup(c)==='10');for(const k of ['destination','slip','referralStatus'])hide(k,!referral);hide('followOutcome',!follow);if(primary.value&&mode==='new'&&status.value==='Recorded only')status.value='Delivered / completed';};primary.onchange=sync;extra.onchange=sync;sync();
 }else if(mode==='group'){
  const g=panel('Group / awareness or peer support session');
  const primary=add(g,'primary','Session type / topic',{options:mhpssCodeOptions(['7.1','13.1','14.1']),required:true,wide:true});
  add(g,'groupId','Existing group code (for follow-up)',{max:100});add(g,'sessionMode','Session format',{options:mhpssModes,required:true,value:'Group'});add(g,'phase','New or follow-up session',{options:['New','Follow-up'],required:true,value:'New'});
  roster=add(g,'attendance','Coded participant IDs (one per line; optional)',{type:'textarea',wide:true,max:20000});
  const anonymous=panel('Anonymous attendance (only when no coded participant ID)');
  anonymous.append(node('p','Do not enter the same participant in both the coded list and anonymous attendance. Unknown / anonymous people are not counted as confirmed unique reach.','muted mhpss-wide'));
  attendanceGrid=node('div','','mhpss-wide');anonymous.append(attendanceGrid);
  function addRow(){const r=node('div','','mhpss-member-row');for(const [n,l,o] of [['community','Community',mhpssCommunity],['ageBand','Age band',['0–17','18+','Unknown']],['gender','Gender',mhpssGender],['disability','Disability',mhpssDisability],['count','Number',null]]){const f=mhpssInput(n,l,o?{options:o,required:true}:{type:'number',required:true});r.append(f.wrap);}const del=node('button','Remove','button');del.type='button';del.onclick=()=>r.remove();r.append(del);attendanceGrid.append(r);}
  const addButton=node('button','Add demographic count','button');addButton.type='button';addButton.onclick=addRow;anonymous.append(addButton);
 }else {
  const g=panel('Staff activity');add(g,'primary','Activity type',{options:mhpssCodeOptions(['15']),required:true,wide:true});add(g,'note','Short operational note (no patient identifiers)',{max:300,type:'textarea',wide:true,writingTopic:'mhpssStaff'});
 }
 const actions=node('div','','actions'),save=node('button',typeof mhpssOfflineMode==='undefined'?'Save & Next':'Save locally & Next','button primary'),clear=node('button','Clear Form','button');save.type='submit';clear.type='button';clear.onclick=()=>{if(!saving&&!uncertain&&confirm('Clear this unsaved form?'))mhpssRenderEntry(mode);};actions.append(save,clear);form.append(actions,notice);parent.append(form);
 function getInput(){const v={action:mode};for(const [k,f] of Object.entries(controls)){if(!f.control.disabled&&k!=='lookup')v[k]=f.control.value;}if(mode==='returning')v.participantId=selected?.participantId||'';
  for(const [k,list] of Object.entries(selectionLists))v[k]=[...list.querySelectorAll(':checked')].map(x=>x.value);
  if(mode==='group'){v.attendance=roster.value.split(/[\s,;]+/).filter(Boolean).map(x=>x.toUpperCase());v.anonymous=[...attendanceGrid.children].map(r=>Object.fromEntries([...r.querySelectorAll('input,select')].map(c=>[c.name,c.value])));}
  return v;}
 let pending=null;
 form.onsubmit=async(event)=>{event.preventDefault();if(saving||operator!==session)return;const data=uncertain?pending:getInput(),checked=mhValidate(data,mhpssToday(),mhAllowedFacilities(access,data));
  if(!checked.ok){feedback(Object.entries(checked.errors).map(([k,v])=>(controls[k]?.label||k)+': '+v).join(' · '),'error');return;}
  saving=true;save.disabled=true;clear.disabled=true;pending=data;
  for(const f of form.querySelectorAll('input,select,textarea,button'))if(f!==save&&f!==clear){if(!('mhWasDisabled' in f.dataset))f.dataset.mhWasDisabled=String(f.disabled);f.disabled=true;}
  feedback('Saving securely…','uncertain');
  try{const r=await callBackend('mhpssWorkspace',session.token,'save',data,receipt);
   if(operator!==session||!form.isConnected)return;
   if(r?.ok===true&&r.receipt===receipt){saving=false;mhpssRenderEntry(mode);const result=node('div',(typeof mhpssOfflineMode==='undefined'?'✓ Record saved successfully. Receipt: ':'✓ Saved locally only. Server submission still required. Receipt: ')+r.receipt+(r.participantId?' · MHPSS ID: '+r.participantId:''),'mhpss-result');result.dataset.state='success';result.setAttribute('role','status');parent.prepend(result);return;}
   uncertain=false;pending=null;feedback('Record not saved. '+Object.values(r?.errors||{}).join(' · '),'error');
  }catch(e){if(operator!==session||handleExpired(e))return;const message=e.message||'';const known=['not configured','not assigned','not found','already registered','episode is closed','Close the existing','Event date precedes','headers do not match','receipt already exists'].some(s=>message.includes(s));uncertain=!known;
   feedback(known?'Record not saved. '+message:'Save not confirmed. Retry the same submission; the receipt prevents duplicate records. Do not re-enter this record.',''+(known?'error':'uncertain'));
  }finally{saving=false;if(form.isConnected){save.disabled=false;clear.disabled=uncertain;for(const f of form.querySelectorAll('[data-mh-was-disabled]')){f.disabled=uncertain||f.dataset.mhWasDisabled==='true';if(!uncertain)delete f.dataset.mhWasDisabled;}save.textContent=uncertain?'Retry same submission':typeof mhpssOfflineMode==='undefined'?'Save & Next':'Save locally & Next';}}
 };
}
function mhpssDemoAggregate_(from,to,facility,today=mhpssToday()){
 const participants=new Map(),events=[],month=today.slice(0,7),day=Number(today.slice(8,10));
 const date=i=>month+'-'+String(1+Math.floor(i*Math.max(day-1,0)/14)).padStart(2,'0');
 const code=g=>mhpssCatalog[g]?.options?.[0]?.id||'';
 const sites=['Camp 21','Camp 4','Camp 5','Camp 12'];const site=i=>sites[i%4];
 for(let i=0;i<8;i++){
  const participantId='MH-DEMO'+String(i+1).padStart(12,'0');
  const p={participantId,community:i%3?'Rohingya':'Host',dob:(1990+i*4)+'-01-01',gender:i%2?'Female':'Male',disability:i%4?'Without disability':'With disability'};
  participants.set(participantId,p);
  events.push({...p,action:'new',facility:site(i),date:date(i),receipt:'synthetic-'+i,submitted:date(i),primary:code(i%2?'6':'2'),referralSource:code('1'),eventStatus:'Delivered / completed'});
 }
 const ids=[...participants.keys()];
 for(let i=8;i<12;i++)events.push({action:'returning',participantId:ids[i-8],facility:site(i),date:date(i),receipt:'synthetic-'+i,submitted:date(i),primary:code('6'),eventStatus:'Delivered / completed'});
 for(let i=12;i<14;i++)events.push({action:'group',facility:site(i),date:date(i),receipt:'synthetic-'+i,submitted:date(i),primary:code('13.1'),groupId:'synthetic-group-'+i,attendance:[ids[0],ids[1],ids[2]],anonymous:[{community:'Host',ageBand:'18+',gender:'Female',disability:'Not assessed',count:2}],eventStatus:'Delivered / completed'});
 events.push({action:'staff',facility:site(14),date:date(14),receipt:'synthetic-14',submitted:date(14),primary:code('15'),eventStatus:'Delivered / completed'});
 return {...mhAggregate(events,participants,[],from,to,facility),facilities:sites,demo:true};
}
function mhpssRenderReport(){
 const parent=byId('mhpss-content');parent.replaceChildren();const session=operator;
 const form=node('form','','panel');const grid=node('div','','fields');const today=mhpssToday(),from=mhpssInput('from','From',{type:'date',value:today.slice(0,7)+'-01',required:true}),to=mhpssInput('to','To',{type:'date',value:today,required:true}),facility=mhpssInput('facility','Facility',{options:['Camp 21','Camp 4','Camp 5','Camp 12']});facility.control.options[0].text='All facilities';const mode=mhpssInput('mode','Report data source',{options:[['live','Live · permitted aggregates'],['demo','Demo · 15 synthetic events']]});mode.control.value='live';const b=node('button','Generate report','button primary');b.type='submit';grid.append(mode.wrap,from.wrap,to.wrap,facility.wrap,b);form.append(grid);
 const result=node('div'),status=node('p','','muted');status.setAttribute('role','status');parent.append(form,status,result);
 let report=null,reportSequence=0;
 mode.control.onchange=()=>{reportSequence++;b.disabled=false;report=null;result.replaceChildren();facility.control.replaceChildren(new Option('All facilities',''),...['Camp 21','Camp 4','Camp 5','Camp 12'].map(x=>new Option(x,x)));status.textContent=mode.control.value==='demo'?'DEMO MODE · 15 synthetic events only, no network requests, patient data, submissions, exports or donor actuals.':'Live report selected. Generate a new aggregate report.';};
 function table(headers,rows){const wrap=node('div','','mhpss-table-wrap'),t=node('table','','mhpss-table'),h=node('thead'),hr=node('tr');for(const x of headers)hr.append(node('th',x));h.append(hr);t.append(h);const body=node('tbody');for(const row of rows){const tr=node('tr');for(const x of row)tr.append(node('td',String(x??'')));body.append(tr);}t.append(body);wrap.append(t);return wrap;}
 function breakdown(obj){return Object.entries(obj||{}).map(([k,v])=>[...k.split(' | '),v]);}
 form.onsubmit=async e=>{e.preventDefault();const ticket=++reportSequence,demo=mode.control.value==='demo';b.disabled=true;status.textContent=demo?'DEMO MODE · Calculating 15 synthetic events locally…':'Calculating aggregate totals…';result.replaceChildren();
  try{const args={from:from.control.value,to:to.control.value,facility:facility.control.value};if(!mhDate(args.from)||!mhDate(args.to)||args.from>args.to)throw Error('Invalid reporting period.');const r=demo?mhpssDemoAggregate_(args.from,args.to,args.facility):await callBackend('mhpssWorkspace',session.token,'report',args);if(operator!==session||!form.isConnected||ticket!==reportSequence)return;report=r;
   const previous=facility.control.value;facility.control.replaceChildren(new Option('All facilities',''),...(r.facilities||[]).map(x=>new Option(x,x)));facility.control.value=previous;
   status.textContent=demo?'DEMO MODE · Synthetic aggregated events only. Anonymous attendance is not a unique-person count. Exports and donor actuals disabled.':'Aggregate internal report. Approved donor definitions are required before export as final donor actuals.';
   const cards=node('div','','mhpss-report-grid');const labels={registered:'New registrations',individualContacts:'Individual contacts',sessions:'Delivered sessions',attendance:'Attendances',staffActivities:'Staff activities',referrals:'Referrals',closures:'Closures',anonymousAttendance:'Anonymous attendance',knownUniqueParticipants:'Known unique people',clinicalUnique:'Clinical unique people'};
   for(const [key,val] of Object.entries(r.totals)){const card=node('div','','mhpss-metric');card.append(node('strong',String(val)),node('span',labels[key]||key));cards.append(card);}
   result.append(cards,node('h3','Donor indicator readiness'),table(['Donor','Indicator','Unit','Status','Verified eligible count','Anonymous not deduplicated'],r.donors.map(d=>[d.donor,d.id,d.unit,d.state,d.state.startsWith('Awaiting')?'Not configured':d.total,d.anonymousNotDeduplicated])),node('h3','Known unique participants (deduplicated)'),table(['Community','Age','Gender','Disability','Count'],breakdown(r.uniqueBreakdown)),node('h3','Daily tally categories — selected period'),table(['Component','Source category','Count'],r.tally.map(t=>[t.component,t.label,t.total])));
   const dl=node('button','Download aggregate CSV','button');dl.type='button';dl.onclick=()=>{
    const rows=[['Metric','Category','Community','Age','Gender','Disability','Count','Note'],...Object.entries(report.totals).map(([k,v])=>['Operational',k,'','','','',v,'Internal; not donor actual']),...breakdown(report.uniqueBreakdown).map(x=>['Known unique','All',...x,'Distinct coded people']),...report.tally.flatMap(t=>[[t.component,t.label,'','','','',t.total,'Operational tally'],...breakdown(t.breakdown).map(x=>[t.component,t.label,...x,'Demographic breakdown'])]),...report.donors.map(d=>[d.donor,d.id+' / '+d.unit,'','','','',d.state.startsWith('Awaiting')?'':d.total,d.state+'; review coverage'])];
    const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=node('a');a.href=url;a.download='CR-040-MHPSS-aggregate-'+from.control.value+'-'+to.control.value+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
   if(!demo)result.prepend(dl);
  }catch(e){if(ticket===reportSequence&&operator===session&&!handleExpired(e))status.textContent=demo?'Demo unavailable. Check date range.':'Report unavailable. Check date range, MHPSS storage and permissions.';}finally{if(ticket===reportSequence)b.disabled=false;}};
}

const mhpssCorrectionLabels={note:'Clinical note',medication:'Medication update',instrument:'Rating instrument',preScore:'Pre-service rating',postScore:'Post-service rating',feedback:'Feedback score',followOutcome:'Follow-up findings',nextContact:'Next contact date',referralStatus:'Referral status'};
async function mhpssRenderCorrections(){
 const parent=byId('mhpss-content'),session=operator,access=mhpssAccess;parent.replaceChildren(node('p','Loading restricted correction requests…','muted'));
 try{const rows=await callBackend('mhpssWorkspace',session.token,'corrections');if(operator!==session||!parent.isConnected||currentSection!=='mhpss-workspace'||byId('mhpss-action').querySelector('[aria-pressed=true]')?.dataset.action!=='corrections')return;
 parent.replaceChildren(node('h3','Correction requests'),node('p','The original entry is retained. A different authorized clinical reviewer must approve a correction.','muted'));
 if(!rows.length){parent.append(node('p','No requests.'));return;}
 for(const r of rows){const card=node('article','','panel');card.append(node('strong',r.status+' · '+r.facility),node('p','Requested by '+r.requestedBy+' · '+r.requestedAt),node('p',r.reason));
 if(access.review&&r.status==='Pending'&&r.requestedBy!==session.userId){const btn=node('button','Review requested change','button'),details=node('div');btn.type='button';btn.onclick=async()=>{btn.disabled=true;try{const d=await callBackend('mhpssWorkspace',session.token,'correctionDetail',r.id);if(operator!==session||!card.isConnected)return;details.replaceChildren();for(const [k,v] of Object.entries(d.changes)){details.append(node('h4',mhpssCorrectionLabels[k]||k),node('p','Current: '+v.old),node('p','Requested: '+v.next));}if(d.stale)details.append(node('p','Original version changed. Reject this request and ask for a fresh one.'));const reason=mhpssInput('reviewReason','Review note',{max:300});details.append(reason.wrap);for(const decision of ['Approved','Rejected']){const action=node('button',decision==='Approved'?'Approve correction':'Reject correction','button');action.type='button';action.disabled=d.stale&&decision==='Approved';action.onclick=async()=>{action.disabled=true;try{await callBackend('mhpssWorkspace',session.token,'reviewCorrection',{id:r.id,decision,reason:reason.control.value});if(operator===session&&card.isConnected)mhpssRenderCorrections();}catch(err){if(operator===session&&!handleExpired(err)){details.append(node('p','Not confirmed: '+err.message,'notice'));action.disabled=false;}}};details.append(action);}}
 catch(err){if(operator===session&&!handleExpired(err))details.textContent='Cannot load correction detail.';}finally{btn.disabled=false;}};card.append(btn,details);}
 parent.append(card);}
 }catch(e){if(operator===session&&!handleExpired(e))parent.textContent='Restricted correction requests are unavailable.';}
}
