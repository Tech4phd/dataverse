const trainingTrackerHtml = "<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>PHD Training Tracker</title>\n<style>\n:root{font:16px system-ui,sans-serif;color:#142638;background:#edf3f6;--navy:#102c44;--teal:#08786c;--line:#d5e2e8}*{box-sizing:border-box}body{margin:0}header{background:var(--navy);color:white;padding:22px max(5vw,16px);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px}header strong{font-size:1.25rem}main{max-width:1200px;margin:auto;padding:28px 16px}h1,h2,h3{margin:0 0 12px}h1{font-size:clamp(1.6rem,4vw,2.3rem)}p{margin:0 0 16px;color:#476273}header p{color:#bfd4df;margin:4px 0 0}nav,.filters{display:flex;gap:8px;flex-wrap:wrap}button,input,select{font:inherit}button,select,input{min-height:42px;border:1px solid var(--line);border-radius:8px;padding:9px 12px}button{cursor:pointer;background:white;color:var(--navy);font-weight:650}button[aria-current=true],.primary{background:var(--teal);color:white;border-color:var(--teal)}button:disabled{opacity:.6;cursor:wait}button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #17a494;outline-offset:2px}.panel,.metric{background:white;border:1px solid var(--line);border-radius:14px;padding:18px}.narrow{max-width:720px}.grid,.metrics,.charts{display:grid;gap:12px}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.metrics{grid-template-columns:repeat(auto-fit,minmax(142px,1fr));margin:18px 0}.metric{text-align:left}.metric strong{display:block;font-size:1.8rem;color:var(--teal)}.charts{grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:18px}.barrow{display:grid;grid-template-columns:minmax(86px,42%) minmax(0,1fr) auto;align-items:center;gap:8px;margin:9px 0;font-size:.85rem}.track{height:11px;background:#e8f0f3;border-radius:6px;overflow:hidden}.fill{display:block;height:100%;background:linear-gradient(90deg,#116984,#10a48b);border-radius:6px;transform-origin:left;animation:reveal .45s ease both}@keyframes reveal{from{transform:scaleX(0)}to{transform:scaleX(1)}}@media(prefers-reduced-motion:reduce){.fill{animation:none}}label{display:grid;gap:6px;font-weight:650}label input,label select{width:100%}.check{display:flex;align-items:center;gap:8px}.check input{width:18px;min-height:18px}form{display:grid;gap:14px}.formhead{background:#e5f4f1;padding:16px;border-radius:10px;margin-bottom:16px}.formhead p{margin:0}.tablewrap{overflow:auto}table{width:100%;border-collapse:collapse;text-align:left}th,td{padding:10px;border-bottom:1px solid var(--line);vertical-align:top}th{white-space:nowrap}.filters label{font-size:.85rem}.status{padding:10px 12px;border-radius:8px;background:#e5f4f1;overflow-wrap:anywhere}.error{background:#fff1ec;color:#8b2519}[hidden]{display:none!important}dialog{max-width:min(94vw,520px);border:1px solid var(--line);border-radius:14px;padding:22px}dialog::backdrop{background:#0a233680}@media(max-width:650px){.grid,.charts{grid-template-columns:1fr}.filters>*{flex:1 1 130px}}\n</style></head>\n<body><header><div><strong>PHD Training Tracker</strong><p id=\"environment\"></p></div><nav id=\"nav\" aria-label=\"Training Tracker\"></nav></header>\n<main><p id=\"message\" class=\"status\" role=\"status\" hidden></p>\n<section id=\"dashboard\" hidden><h1>Training dashboard</h1><p id=\"updated\"></p>\n<div class=\"filters\"><label>From<input id=\"from\" type=\"date\"></label><label>To<input id=\"to\" type=\"date\"></label><label>Project<select id=\"project\"></select></label><label>Training<select id=\"batchFilter\"></select></label><label>Participant type<select id=\"typeFilter\"><option value=\"\">All</option><option>Staff</option><option>Volunteer</option></select></label><label>Posting<select id=\"posting\"></select></label><label>Verification<select id=\"verification\"><option value=\"\">All</option><option>Submitted</option><option>Verified</option><option>Needs correction</option></select></label><label>Form number<input id=\"search\" type=\"search\" placeholder=\"Search receipt\"></label></div>\n<div class=\"metrics\" id=\"metrics\"></div><div class=\"charts\" id=\"charts\"></div>\n<div class=\"panel\"><h2>Training records</h2><p id=\"recordCount\"></p><div class=\"tablewrap\"><table><thead><tr><th>Form number</th><th>Training</th><th>Participant</th><th>Verification</th><th>Attendance</th><th></th></tr></thead><tbody id=\"records\"></tbody></table></div></div></section>\n<section id=\"participant\" class=\"panel narrow\" hidden><h1>Participant registration</h1><div id=\"event\" class=\"formhead\"></div>\n<form id=\"entry\"><label>Participant type <select id=\"kind\" required><option value=\"\">Select participant type</option><option>Staff</option><option>Volunteer</option></select></label>\n<div id=\"identity\" hidden><h3 id=\"identityTitle\"></h3><label>Invitation code<input id=\"code\" autocomplete=\"off\"></label><button type=\"button\" id=\"identify\">Confirm identity</button></div>\n<div id=\"person\" class=\"formhead\" hidden></div>\n<label class=\"check\"><input type=\"checkbox\" id=\"confirm\" required> I confirm my identity and training details.</label>\n<button class=\"primary\" id=\"submit\" disabled>Submit registration</button></form></section>\n<section id=\"setup\" class=\"panel narrow\" hidden><h1>Training setup</h1><form id=\"create\">\n<div class=\"grid\"><label>Training topic<input name=\"topic\" required maxlength=\"160\"></label><label>Training type<select name=\"type\" required><option value=\"\">Select</option><option>Orientation</option><option>Initial Training</option><option>Refresher</option><option>ToT</option><option>Workshop</option><option>Other</option></select></label>\n<label>Project / Programme<input name=\"project\" required maxlength=\"160\"></label><label>Participant target <input name=\"target\" type=\"number\" min=\"1\" max=\"99999\"></label>\n<label>Start date<input name=\"start\" type=\"date\" required></label><label>End date<input name=\"end\" type=\"date\" required></label>\n<label>Training mode<select name=\"mode\" required><option>In-person</option><option>Online</option><option>Hybrid</option></select></label><label><span id=\"venueLabel\">Venue</span><input name=\"venue\" required maxlength=\"160\"></label></div>\n<button class=\"primary\">Create training</button></form><p id=\"trainingLink\" class=\"status\" hidden></p></section>\n</main><dialog id=\"recordDialog\"><h2 id=\"dialogTitle\"></h2><p id=\"dialogInfo\"></p><p id=\"reviewMessage\" class=\"status error\" role=\"status\" hidden></p><form id=\"reviewForm\"><label>Verification<select name=\"verification\"><option>Submitted</option><option>Verified</option><option>Needs correction</option></select></label><label>Attendance<select name=\"attendance\"><option>Not recorded</option><option>Present</option><option>Partial</option><option>Absent</option></select></label><button class=\"primary\">Save review</button></form><button id=\"closeDialog\">Close</button></dialog>\n<script>\nconst el = id => document.getElementById(id);\nconst live = Boolean(window.google?.script?.run);\nconst params = new URLSearchParams(location.search);\nconst demoPeople = {'STAFF-DEMO':{id:'S-1',type:'Staff',name:'Demo Staff',role:'Health Officer',posting:'Camp 21'},'VOL-DEMO':{id:'V-1',type:'Volunteer',name:'Demo Volunteer',role:'CHW',posting:'Camp 04'}};\nconst demoStore = (!live && JSON.parse(localStorage.getItem('phd-training-design') || 'null')) || {\n trainings:[{id:'batch-01',topic:'Infection Prevention',type:'Refresher',project:'MCH',start:'2026-01-12',end:'2026-01-12',mode:'In-person',venue:'Camp 21',target:'4'},{id:'batch-02',topic:'Community Outreach',type:'Workshop',project:'Outreach',start:'2026-02-11',end:'2026-02-12',mode:'Hybrid',venue:'Camp 04',target:'3'}],\n records:[{form:'TR-DEMO-001',trainingId:'batch-02',participantId:'S-1',topic:'Community Outreach',project:'Outreach',start:'2026-02-11',end:'2026-02-12',type:'Staff',name:'Demo Staff',role:'Health Officer',posting:'Camp 21',submitted:'2026-02-10',verification:'Verified',attendance:'Present'},{form:'TR-DEMO-002',trainingId:'batch-02',participantId:'V-1',topic:'Community Outreach',project:'Outreach',start:'2026-02-11',end:'2026-02-12',type:'Volunteer',name:'Demo Volunteer',role:'CHW',posting:'Camp 04',submitted:'2026-02-10',verification:'Submitted',attendance:'Not recorded'}]};\nlet state, eventData, currentRecord, metricFilter='';\nfunction demo(action,args){\n const [id,type,code]=args;\n if(action==='workspace')return {role:'organizer',...demoStore};\n if(action==='training')return demoStore.trainings.find(e=>e.id===id);\n if(action==='identify'||action==='submit'){\n  const person=demoPeople[code];\n  if(!person||person.type!==type)throw Error('Use the matching demonstration invitation code.');\n  if(action==='identify')return person;\n  const event=demo('training',[id]);\n  const existing=demoStore.records.find(r=>r.trainingId===id&&r.participantId===person.id);\n  if(existing)return {form:existing.form,duplicate:true};\n  const record={...person,form:'TR-DEMO-'+String(demoStore.records.length+1).padStart(3,'0'),trainingId:id,participantId:person.id,topic:event.topic,project:event.project,start:event.start,end:event.end,submitted:new Date().toISOString(),verification:'Submitted',attendance:'Not recorded'};\n  demoStore.records.push(record);\n  saveDemo();return {form:record.form,duplicate:false};\n }\n if(action==='createTraining'){\n  const event={...id,id:'batch-'+Date.now()};\n  if(event.end<event.start)throw Error('End date must follow start date.');\n  demoStore.trainings.push(event);saveDemo();return event.id;\n }\n if(action==='review'){\n  if(code!=='Not recorded'&&type!=='Verified')throw Error('Verify the registration before recording attendance.');\n  const r=demoStore.records.find(item=>item.form===id);\n  Object.assign(r,{verification:type,attendance:code,reviewed:new Date().toISOString(),reviewer:'Demo organizer'});saveDemo();return true;\n }\n}\nfunction saveDemo(){ localStorage.setItem('phd-training-design',JSON.stringify(demoStore)); }\nasync function api(action,...args){\n if(!live)return demo(action,args);\n return new Promise((resolve,reject)=>google.script.run.withSuccessHandler(resolve).withFailureHandler(reject)[action](...args));\n}\nfunction component(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}\nfunction notify(text,error=false){const m=el('message');m.hidden=!text;m.textContent=text;m.classList.toggle('error',error);}\nasync function run(control,action){\n control.disabled=true;notify('');\n try{await action();}catch(error){notify(error.message||String(error),true);}finally{control.disabled=false;}\n}\nconst screens={dashboard:'Dashboard',participant:'Participant form',setup:'Organizer setup'};\nfunction show(id){for(const key of Object.keys(screens))el(key).hidden=key!==id;\n for(const button of el('nav').children)button.setAttribute('aria-current',String(button.dataset.screen===id));}\nfunction options(id,values){\n const s=el(id),selected=s.value;s.replaceChildren(new Option('All',''),...values.map(v=>new Option(v[1]||v[0],v[0])));\n if(values.some(v=>v[0]===selected))s.value=selected;\n}\nfunction chart(title,rows){\n const block=component('section',null,'panel');block.append(component('h3',title));\n const high=Math.max(1,...rows.map(r=>r[1]));\n if(!rows.length)block.append(component('p','No matching data.'));\n for(const [label,value] of rows){\n  const line=component('div',null,'barrow'),track=component('div',null,'track'),fill=component('span',null,'fill');\n  fill.style.width=100*value/high+'%';track.append(fill);line.append(component('span',label),track,component('strong',value));block.append(line);\n }return block;\n}\nconst distinct=values=>[...new Set(values.filter(Boolean))].sort();\nconst attended=r=>['Present','Partial'].includes(r.attendance);\nconst matchingEvent=e=>(!el('project').value||e.project===el('project').value)&&(!el('batchFilter').value||e.id===el('batchFilter').value)&&(!el('from').value||e.end>=el('from').value)&&(!el('to').value||e.start<=el('to').value);\nfunction dashboard(){\n const events=state.trainings.filter(matchingEvent),ids=new Set(events.map(e=>e.id)),query=el('search').value.trim().toLowerCase();\n const rows=state.records.filter(r=>ids.has(r.trainingId)&&(!el('typeFilter').value||el('typeFilter').value===r.type)&&(!el('posting').value||el('posting').value===r.posting)&&(!el('verification').value||el('verification').value===r.verification)&&(!query||r.form.toLowerCase().includes(query)));\n const present=rows.filter(attended), pending=r=>r.verification!=='Verified', missing=r=>r.attendance==='Not recorded';\n const cards=[['Training batches',events.length,''],['Forms submitted',rows.length,''],['Verification pending',rows.filter(pending).length,'pending'],['Attendance records',present.length,'present'],['Unique attendees',new Set(present.map(r=>r.participantId)).size,'unique'],['Attendance pending',rows.filter(missing).length,'missing']];\n el('metrics').replaceChildren(...cards.map(([label,value,key])=>{\n const button=component('button',label,'metric');button.append(component('strong',value));button.setAttribute('aria-pressed',String(Boolean(key)&&key===metricFilter));button.onclick=()=>{metricFilter=metricFilter===key?'':key;dashboard();};return button;}));\n const months=distinct(events.map(e=>e.start.slice(0,7)));\n const groups=distinct(rows.map(r=>r.type));\n el('charts').replaceChildren(chart('Training batches by month',months.map(m=>[m,events.filter(e=>e.start.startsWith(m)).length])),\n chart('Registration to attendance',[['Submitted',rows.length],['Verified',rows.filter(r=>r.verification==='Verified').length],['Attended',present.length]]),\n chart('Attendance by participant type',groups.map(g=>[g,present.filter(r=>r.type===g).length])),\n chart('Batch target and attendance',events.flatMap(e=>[[e.topic+' · '+e.start+' · target',Number(e.target)||0],[e.topic+' · '+e.start+' · attended',present.filter(r=>r.trainingId===e.id).length]])));\n const visible=metricFilter==='pending'?rows.filter(pending):metricFilter==='missing'?rows.filter(missing):metricFilter==='present'?present:metricFilter==='unique'?Array.from(new Map(present.map(r=>[r.participantId,r])).values()):rows;\n el('recordCount').textContent=visible.length+' matching records';\n el('records').replaceChildren(...visible.map(r=>{const tr=component('tr');\n for(const value of [r.form,r.topic,r.name+' · '+r.type,r.verification,r.attendance])tr.append(component('td',value));\n const cell=component('td'),button=component('button','Details');button.onclick=()=>openRecord(r);cell.append(button);tr.append(cell);return tr;}));\n}\nasync function refresh(){\n state=await api('workspace');\n if(state.role==='participant')return;\n options('project',distinct(state.trainings.map(e=>e.project)).map(x=>[x]));\n options('batchFilter',state.trainings.map(e=>[e.id,e.topic+' · '+e.start]));\n options('posting',distinct(state.records.map(r=>r.posting)).map(x=>[x]));\n el('updated').textContent='Last updated '+new Date().toLocaleString();dashboard();\n}\nfunction resetIdentity(){el('person').hidden=true;el('person').replaceChildren();el('confirm').checked=false;el('submit').disabled=true;}\nel('kind').onchange=()=>{resetIdentity();el('code').value='';el('identity').hidden=!el('kind').value;el('identityTitle').textContent=el('kind').value+' details';};\nel('code').oninput=resetIdentity;\nel('identify').onclick=()=>run(el('identify'),async()=>{\n const code=el('code').value.trim(),type=el('kind').value;\n const person=await api('identify',eventData.id,type,code);\n if(code!==el('code').value.trim()||type!==el('kind').value)return;\n el('person').replaceChildren(component('strong',person.name),component('p',person.role+' · '+person.posting));el('person').hidden=false;el('submit').disabled=false;\n});\nel('entry').onsubmit=e=>{e.preventDefault();run(el('submit'),async()=>{\n const r=await api('submit',eventData.id,el('kind').value,el('code').value.trim(),el('confirm').checked);\n notify((r.duplicate?'Already submitted. Form number ':'Submitted. Form number ')+r.form);\n if(!live)await refresh();\n});};\nfunction openRecord(record){\n currentRecord=record;el('reviewMessage').hidden=true;el('dialogTitle').textContent=record.form;\n el('dialogInfo').textContent=[record.name,record.topic,record.posting,record.verification,record.attendance,record.reviewer,record.reviewed].filter(Boolean).join(' · ');\n const f=el('reviewForm');f.hidden=state.role!=='organizer';f.elements.verification.value=record.verification;f.elements.attendance.value=record.attendance;el('recordDialog').showModal();\n}\nel('closeDialog').onclick=()=>el('recordDialog').close();\nel('reviewForm').onsubmit=async e=>{\n e.preventDefault();const f=e.currentTarget,button=f.querySelector('button'),status=el('reviewMessage');\n status.hidden=true;button.disabled=true;\n try{await api('review',currentRecord.form,f.elements.verification.value,f.elements.attendance.value);el('recordDialog').close();await refresh();notify('Review saved.');}\n catch(error){status.textContent=error.message;status.hidden=false;}\n finally{button.disabled=false;}\n};\nel('create').elements.start.onchange=e=>{if(!el('create').elements.end.value||el('create').elements.end.value<e.target.value)el('create').elements.end.value=e.target.value;};\nel('create').elements.mode.onchange=e=>{el('venueLabel').textContent={Online:'Platform or meeting link',Hybrid:'Venue and online platform','In-person':'Venue'}[e.target.value];};\nel('create').onsubmit=e=>{e.preventDefault();const f=e.currentTarget;run(f.querySelector('button'),async()=>{\n const id=await api('createTraining',Object.fromEntries(new FormData(f)));await refresh();\n if(!live){eventData=await api('training',id);drawTraining();}\n const link=el('trainingLink');link.hidden=false;link.textContent='Training ID '+id;\n if(live){link.append(component('p','Append ?training='+encodeURIComponent(id)+' to the deployed web app URL.'));}\n});};\nfor(const field of document.querySelectorAll('.filters input,.filters select'))field.addEventListener('input',()=>{metricFilter='';dashboard();});\nfunction drawTraining(){el('event').replaceChildren(component('h2',eventData.topic),component('p',[eventData.id,eventData.start,eventData.end,eventData.mode,eventData.venue].join(' · ')));el('entry').hidden=false;}\n(async()=>{\n el('environment').textContent=live?'Training registration and monitoring':'Interactive design preview · sample data';\n const locationData=live?await new Promise(resolve=>google.script.url.getLocation(resolve)):{parameter:Object.fromEntries(params)};\n await refresh();\n const id=locationData.parameter.training||(!live?'batch-01':'');\n if(id){eventData=await api('training',id);drawTraining();}else{el('event').textContent='Open your training invitation link to register.';el('entry').hidden=true;}\n if(!live)el('event').append(component('p','Try STAFF-DEMO or VOL-DEMO with the matching participant type.'));\n const allowed=state.role==='organizer'?Object.keys(screens):state.role==='program'?['dashboard','participant']:['participant'];\n for(const key of allowed){const button=component('button',screens[key]);button.dataset.screen=key;button.onclick=()=>{show(key);if(key==='dashboard')refresh().catch(e=>notify(e.message,true));};el('nav').append(button);}\n if(state.role!=='participant'){const button=component('button','Refresh data');button.onclick=()=>run(button,refresh);el('nav').append(button);}\n show(locationData.parameter.training||state.role==='participant'?'participant':'dashboard');\n if(live&&state.role!=='participant')setInterval(()=>{if(!el('dashboard').hidden&&!document.hidden)refresh().catch(()=>{});},30000);\n})().catch(error=>notify(error.message,true));\n</script></body></html>\n";

const BOOK = '1SA_lPo7cq0FkZ3sYnlmUGydZ2C1kCBOn3rerGjuPZ5w';
const HEADERS = {
  Trainings: ['id','topic','type','project','start','end','mode','venue','target'],
  Directory: ['id','type','name','role','posting'],
  Invitations: ['code','trainingId','participantId'],
  'Training Register': ['form','trainingId','participantId','topic','project','start','end','type','name','role','posting','submitted','verification','attendance','reviewer','reviewed'],
  'Review History': ['form','time','reviewer','verificationBefore','verificationAfter','attendanceBefore','attendanceAfter']
};

function doGet() {
  return HtmlService.createHtmlOutput(trainingTrackerHtml).setTitle('PHD Training Tracker');
}

function sheet_(name) {
  const sheet = SpreadsheetApp.openById(BOOK).getSheetByName(name);
  if (!sheet) throw new Error('Training Tracker has not been initialized.');
  return sheet;
}

function rows_(name) {
  return sheet_(name).getDataRange().getDisplayValues().slice(1).filter(row => row[0])
    .map(row => Object.fromEntries(HEADERS[name].map((key, i) => [key, row[i]])));
}

function setup_() {
  const book = SpreadsheetApp.openById(BOOK);
  for (const [name, headers] of Object.entries(HEADERS)) {
    const sheet = book.getSheetByName(name) || book.insertSheet(name);
    if (!sheet.getLastRow()) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    } else if (sheet.getRange(1, 1, 1, headers.length).getDisplayValues()[0].join('|') !== headers.join('|')) {
      throw new Error('Unexpected headers in ' + name);
    }
  }
}

function access_() {
  const email = Session.getActiveUser().getEmail().toLowerCase();
  const p = PropertiesService.getScriptProperties();
  const contains = key => (p.getProperty(key) || '').toLowerCase().split(',').map(item => item.trim()).includes(email);
  const admin = Boolean(email && contains('ORGANIZER_EMAILS'));
  return { admin, read: admin || Boolean(email && contains('PROGRAM_EMAILS')), email };
}

function training(id) {
  const value = rows_('Trainings').find(row => row.id === id);
  if (!value) throw new Error('Training link was not found.');
  return value;
}

function workspace() {
  const access = access_();
  if (!access.read) return { role: 'participant', trainings: [], records: [] };
  return { role: access.admin ? 'organizer' : 'program', trainings: rows_('Trainings'), records: rows_('Training Register') };
}

function identity_(id, type, code) {
  if (!['Staff','Volunteer'].includes(type) || typeof code !== 'string' || code.length > 100 || !code.trim()) throw new Error('Enter a valid invitation code.');
  const invite = rows_('Invitations').find(row => row.trainingId === id && row.code === code.trim());
  const person = invite && rows_('Directory').find(row => row.id === invite.participantId && row.type === type);
  if (!person) throw new Error('Invitation code does not match this training and participant type.');
  return person;
}

function identify(id, type, code) {
  training(id);
  const {name, role, posting} = identity_(id, type, code);
  return {name, role, posting};
}

function locked_(action) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try { return action(); } finally { lock.releaseLock(); }
}

function writeRow_(sheet, row, values) {
  const range = sheet.getRange(row, 1, 1, values.length);
  range.setNumberFormat('@');
  range.setValues([values.map(value => /^[=+\-@]/.test(String(value)) ? "'" + value : String(value))]);
  SpreadsheetApp.flush();
}

function submit(id, type, code, confirmed) {
  if (confirmed !== true) throw new Error('Confirm your details before submitting.');
  const event = training(id);
  const person = identity_(id, type, code);
  return locked_(() => {
    const existing = rows_('Training Register').find(row => row.trainingId === id && row.participantId === person.id);
    if (existing) return { form: existing.form, duplicate: true };
    const form = 'TR-' + Utilities.getUuid().toUpperCase();
    const sheet = sheet_('Training Register');
    writeRow_(sheet, sheet.getLastRow() + 1, [form,id,person.id,event.topic,event.project,event.start,event.end,
      person.type,person.name,person.role,person.posting,new Date().toISOString(),'Submitted','Not recorded','','']);
    return { form, duplicate: false };
  });
}

function createTraining(input) {
  if (!access_().admin) throw new Error('Organizer access required.');
  const text = key => String(input[key] || '').trim();
  const [topic,type,project,start,end,mode,venue] = ['topic','type','project','start','end','mode','venue'].map(text);
  const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
  if (![topic,type,project,venue].every(value => value && value.length <= 160) ||
    !['Orientation','Initial Training','Refresher','ToT','Workshop','Other'].includes(type) ||
    !['In-person','Online','Hybrid'].includes(mode) || !validDate(start) || !validDate(end) || end < start ||
    (text('target') && !/^[1-9]\d{0,4}$/.test(text('target')))) throw new Error('Check the required fields, dates and target.');
  return locked_(() => {
    const sheet = sheet_('Trainings');
    const id = Utilities.getUuid();
    writeRow_(sheet, sheet.getLastRow() + 1, [id,topic,type,project,start,end,mode,venue,text('target')]);
    return id;
  });
}

function review(form, verification, attendance) {
  const access = access_();
  if (!access.admin) throw new Error('Organizer access required.');
  if (!['Submitted','Verified','Needs correction'].includes(verification) ||
      !['Not recorded','Present','Partial','Absent'].includes(attendance) ||
      (attendance !== 'Not recorded' && verification !== 'Verified')) throw new Error('Verify the registration before recording attendance.');
  return locked_(() => {
    const sheet = sheet_('Training Register');
    const data = sheet.getDataRange().getDisplayValues();
    const n = data.findIndex((row, i) => i > 0 && row[0] === form);
    if (n < 1) throw new Error('Form number was not found.');
    const previous = data[n];
    if (previous[12] === verification && previous[13] === attendance) return true;
    const time = new Date().toISOString();
    const log = sheet_('Review History');
    writeRow_(log, log.getLastRow() + 1, [form,time,access.email,previous[12],verification,previous[13],attendance]);
    sheet.getRange(n+1, 13, 1, 4).setValues([[verification,attendance,access.email,time]]);
    SpreadsheetApp.flush();
    return true;
  });
}
