'use strict';

let nextCustomQuestion = 0;

function customLabel(text, control) {
 const label=component('label',text);
 label.append(control);
 return label;
}

function customInput(type,name,value='') {
 const input=component('input');
 input.type=type;
 input.name=name;
 if(type==='checkbox')input.checked=Boolean(value);
 else input.value=value;
 return input;
}

function addCustomQuestion(field) {
 const list=el('customQuestions');
 if(list.children.length>=40){notify('A form can contain up to 40 questions and section headings.',true);return;}
 const card=component('fieldset',null,'custom-question');
 card.dataset.id=field?.id ?? 'q'+(++nextCustomQuestion);
 const label=customInput('text','label'),type=component('select'),help=customInput('text','help');
 const required=customInput('checkbox','required'),writing=customInput('checkbox','writing');
 const choices=component('textarea'),min=customInput('number','min'),max=customInput('number','max');
 const source=component('select'),operator=component('select'),expected=component('select');
 type.name='type';choices.name='choices';source.name='source';operator.name='operator';expected.name='expected';
 label.maxLength=120;help.maxLength=500;min.step=max.step='any';
 type.append(...Object.entries(formFieldTypes).map(([value,text])=>new Option(text,value)));
 operator.append(new Option('Matches','is'),new Option('Does not match','isNot'));
 const choiceLabel=customLabel('Choices (one per line)',choices);
 const bounds=component('div',null,'grid');bounds.append(customLabel('Minimum',min),customLabel('Maximum',max));
 const writingLabel=customLabel('Enable dictionary suggestions',writing);writingLabel.className='check';
 const requiredLabel=customLabel('Required',required);requiredLabel.className='check';
 const advanced=component('details',null,'filter-details');
 advanced.append(component('summary','Conditional logic'),customLabel('Show this question based on',source),
  customLabel('Condition',operator),customLabel('Answer',expected));
 const controls=component('div',null,'invite-tools');
 const createButton=(text,action)=>{
  const button=component('button',text);button.type='button';button.onclick=action;controls.append(button);
 };
 createButton('Move up',()=>{if(card.previousElementSibling)list.insertBefore(card,card.previousElementSibling);refreshCustomRules();});
 createButton('Move down',()=>{if(card.nextElementSibling)list.insertBefore(card.nextElementSibling,card);refreshCustomRules();});
 createButton('Remove',()=>{card.remove();refreshCustomRules();});
 card.append(component('legend','Question'),customLabel('Question or heading',label),customLabel('Field type',type),
  customLabel('Help text',help),requiredLabel,choiceLabel,bounds,writingLabel,advanced,controls);
 type.addEventListener('change',()=>{
  if(type.value!=='section' && editingCustomForm?.reservedIds.includes(card.dataset.id) &&
      editingCustomForm.definition.fields.some(field=>field.id===card.dataset.id&&field.type==='section')){
   card.dataset.id='q'+(++nextCustomQuestion);
  }
  choiceLabel.hidden=!formChoiceTypes.includes(type.value);
  bounds.hidden=type.value!=='number';
  writingLabel.hidden=!['text','paragraph'].includes(type.value);
  requiredLabel.hidden=type.value==='section';
  refreshCustomRules();
 });
 source.addEventListener('change',refreshCustomRules);
 label.addEventListener('input',refreshCustomRules);
 choices.addEventListener('input',refreshCustomRules);
 if(field){
  label.value=field.label;type.value=field.type;help.value=field.help||'';
  required.checked=field.required;writing.checked=field.writing;
  choices.value=(field.options||[]).join('\n');min.value=field.min??'';max.value=field.max??'';
 }
 list.append(card);
 type.dispatchEvent(new Event('change'));
 if(field?.rule){
  source.value=field.rule.source;operator.value=field.rule.operator;
  refreshCustomRules();expected.value=field.rule.value;
 }
 if(!field)label.focus();
}

function customQuestionCards() { return Array.from(el('customQuestions').children); }
function customControl(card,name) { return card.querySelector('[name='+name+']'); }
function customChoices(card) { return customControl(card,'choices').value.split(/\r?\n/).map(value=>value.trim()).filter(Boolean); }

function refreshCustomRules() {
 const prior=[];
 for(const [index,card] of customQuestionCards().entries()){
  card.querySelector('legend').textContent='Item '+(index+1);
  const source=customControl(card,'source'),expected=customControl(card,'expected');
  const sourceId=source.value,value=expected.value;
  // Keep references to removed or reordered questions visibly invalid until the admin resolves them.
  const missing=sourceId&&!prior.some(item=>item.id===sourceId);
  source.replaceChildren(new Option('Always show',''),...prior.map(item=>new Option(item.label,item.id)));
  if(missing)source.append(new Option('Unavailable question — choose another',sourceId));
  source.value=sourceId;
  const candidates=prior.find(item=>item.id===source.value)?.choices||[];
  expected.replaceChildren(new Option('Select answer',''),...candidates.map(option=>new Option(option,option)));
  expected.value=candidates.includes(value)?value:'';
  const type=customControl(card,'type').value;
  if(type==='checkbox'||formChoiceTypes.includes(type))prior.push({id:card.dataset.id,
   label:customControl(card,'label').value.trim()||'Item '+(index+1),
   choices:type==='checkbox'?['Yes','No']:customChoices(card)});
 }
}

function readCustomDefinition() {
 const form=el('createCustomForm').elements;
 const fields=customQuestionCards().map(card=>{
  const value=name=>customControl(card,name).value;
  return {id:card.dataset.id,label:value('label'),type:value('type'),help:value('help'),
   required:customControl(card,'required').checked,writing:customControl(card,'writing').checked,
   options:customChoices(card),min:value('min'),max:value('max'),
   rule:{source:value('source'),operator:value('operator'),value:value('expected')}};
 });
 return normalizeFormDefinition({title:form.title.value,description:form.description.value,fields});
}

async function listCustomLinks() {
 const items=await api('listCustomForms');
 const list=el('publishedCustomForm');
 const selected=list.value;
 list.replaceChildren(new Option('Select a form',''),...items.map(item=>new Option(item.title,item.id)));
 list.value=items.some(item=>item.id===selected)?selected:'';
 syncCustomFormButtons();
 return items;
}

function displayCustomLink(invite) {
 const url=new URL(location.pathname,location.origin);
 url.hash=new URLSearchParams({form:invite.token}).toString();
 el('customLinkResult').hidden=false;
 el('customFormUrl').value=url.href;
 el('openCustomLink').href=url.href;
 el('customExpiry').textContent='Expires '+new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Dhaka'}).format(new Date(invite.expiresAt))+' (Bangladesh time)';
 el('downloadCustomQr').href=renderQr(el('customQr'),url.href);
}

function customStaffField(field,row,title,token,cache,onStaffSelect) {
 const name=field.type==='staffName',kind=name?'name':'role';
 const input=customInput('search',''),choice=component('select'),status=component('p',null,'search-status');
 const custom=customInput('text',''),other=component('button','Other','search-other');
 const suggestions=component('div',null,'search-matches');
 choice.name=field.id;
 choice.setAttribute('aria-label','Select '+field.label);
 status.setAttribute('role','status');
 suggestions.setAttribute('role','group');
 suggestions.setAttribute('aria-label','Suggestions for '+field.label);
 input.placeholder='Search '+(name?'staff name':'designation');
 input.maxLength=100;custom.maxLength=120;
 input.spellcheck=false;custom.spellcheck=false;
 other.type='button';
 const manualLabel=customLabel('Enter '+(name?'staff name':'designation'),custom);
 row.classList.add('suggest-field');
 row.append(customLabel(title,input),status,suggestions,other,choice,manualLabel);
 const lookup=async query=>{
  const key=kind+'|'+nameLookupText(query);
  if(cache.has(key))return cache.get(key);
  const items=token?await api('suggestCustomStaff',token,field.id,query):[];
  if(cache.size>=50)cache.delete(cache.keys().next().value);
  cache.set(key,items);
  return items;
 };
 const widget=searchableField(kind,name?'staff name':'designation',{
  input,choice,status,customLabel:manualLabel,custom,other,suggestions,lookup,
  canSearch:()=>row.isConnected&&!row.hidden,
  cacheLookup:query=>name?cachedNameLookup(kind,query,cache):null,
  isRequired:()=>field.required&&!row.hidden,
  onSelect:item=>{if(name)onStaffSelect(item);},
  onClear:()=>{if(name)onStaffSelect(null);}
 });
 return {
  ...widget,
  setRequired(visible){
   choice.required=visible&&field.required;
   custom.required=choice.value==='other'&&choice.required;
  }
 };
}

function renderCustomQuestions(definition,target,token) {
 const controls=[],staffCache=new Map(),designations=[];
 const pair=definition.fields.filter(field=>field.type==='staffName').length===1&&
  definition.fields.filter(field=>field.type==='staffDesignation').length===1;
 let autoDesignation='';
 function selectStaff(person){
  const designation=designations[0];
  if(!pair||!designation)return;
  const current=designation.value();
  if(current&&current!==autoDesignation)return;
  autoDesignation=person?.role||'';
  designation.selectDesignation(autoDesignation);
 }
 target.replaceChildren();
 for(const field of definition.fields){
  const row=component('div',null,'custom-answer');
  const title=field.label+(field.required&&field.type!=='section'?' (required)':'');
  let read=()=>'',setRequired=()=>{};
  if(field.type==='section')row.append(component('h2',field.label));
  else if(field.type==='radio'||field.type==='multiple'){
   const group=component('fieldset');group.append(component('legend',title));
   const choices=field.options.map(value=>{
    const input=customInput(field.type==='radio'?'radio':'checkbox',field.id);
    input.value=value;
    const label=component('label',null,'check');label.append(input,document.createTextNode(value));
    group.append(label);return input;
   });
   read=()=>field.type==='radio'?(choices.find(choice=>choice.checked)?.value||''):choices.filter(choice=>choice.checked).map(choice=>choice.value);
   setRequired=active=>{if(field.type==='radio')choices[0].required=active&&field.required;};
   row.append(group);
  }else if(field.type==='checkbox'){
   const input=customInput('checkbox',field.id);
   const label=component('label',null,'check');label.append(input,document.createTextNode(title));row.append(label);
   read=()=>input.checked?'Yes':'No';
   setRequired=active=>{input.required=active&&field.required;};
  }else if(['staffName','staffDesignation'].includes(field.type)){
   const widget=customStaffField(field,row,title,token,staffCache,selectStaff);
   if(field.type==='staffDesignation')designations.push(widget);
   read=widget.value;
   setRequired=widget.setRequired;
  }else if(field.type==='select'){
   const search=customInput('search',''),select=component('select');
   const status=component('small',null,'search-status'),results=component('div',null,'search-matches');
   search.placeholder='Search '+field.label;
   search.autocomplete='off';
   select.name=field.id;
   select.append(new Option('Select an answer',''),...field.options.map(option=>new Option(option,option)));
   status.setAttribute('role','status');
   results.setAttribute('role','group');
   results.setAttribute('aria-label','Suggestions for '+field.label);
   function refresh(){
    const terms=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches=terms.length?field.options.filter(option=>terms.every(term=>option.toLowerCase().includes(term))):[];
    results.replaceChildren(...matches.map(option=>{
     const button=component('button',option);
     button.type='button';
     button.onclick=()=>{
      select.value=option;
      search.value='';
      refresh();
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.focus();
     };
     return button;
    }));
    results.hidden=!matches.length;
    status.textContent=terms.length?(matches.length?matches.length+' matches':'No matches.'):'';
    status.hidden=!terms.length;
   }
   search.addEventListener('input',refresh);
   search.addEventListener('keydown',event=>{
    if(event.isComposing||results.hidden)return;
    if(event.key==='ArrowDown'||event.key==='Enter'){
     event.preventDefault();
     results.firstElementChild?.focus();
    }
    if(event.key==='Escape'){
     event.stopPropagation();
     results.hidden=true;
     status.hidden=true;
    }
   });
   results.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
     event.stopPropagation();
     results.hidden=true;
     status.hidden=true;
     search.focus();
    }else if(event.key==='ArrowDown'||event.key==='ArrowUp'){
     event.preventDefault();
     const next=event.key==='ArrowDown'?event.target.nextElementSibling||select:event.target.previousElementSibling||search;
     next.focus();
    }
   });
   select.addEventListener('change',()=>{search.value='';refresh();});
   refresh();
   row.append(customLabel('Search choices for '+field.label,search),status,results,customLabel(title,select));
   read=()=>select.value;
   setRequired=active=>{select.required=active&&field.required;};
  }else{
   const input=field.type==='paragraph'?component('textarea'):customInput(({text:'text',phone:'tel'})[field.type]||field.type,field.id);
   input.name=field.id;
   if(field.type==='number'){
    input.step='any';
    if(field.min!==undefined)input.min=field.min;
    if(field.max!==undefined)input.max=field.max;
   }else if(['text','paragraph','phone','email'].includes(field.type)){
    input.maxLength=({text:500,paragraph:4000,phone:30,email:254})[field.type];
   }
   const label=customLabel(title,input);row.append(label);
   if(field.writing&&typeof addWritingAssist==='function')addWritingAssist(input,'general',label,'afterend');
   read=()=>input.value;
   setRequired=active=>{input.required=active&&field.required;};
  }
  if(field.help)row.append(component('small',field.help));
  controls.push({field,row,read,setRequired});
  target.append(row);
 }
 function update(){
  const answers=Object.create(null);
  for(const {field,row,read,setRequired} of controls){
   const visible=formFieldVisible(field,answers);
   row.hidden=!visible;
   setRequired(visible);
   for(const control of row.querySelectorAll('input,select,textarea'))control.disabled=!visible;
   if(visible&&field.type!=='section')answers[field.id]=read();
  }
  return answers;
 }
 target.oninput=update;
 target.onchange=update;
 update();
 return update;
}

let editingCustomForm;
function syncCustomExpiryEditor(){
 const form=el('createCustomForm').elements;
 form.amount.disabled=form.unit.disabled=Boolean(editingCustomForm)&&!form.changeExpiry.checked;
}
el('createCustomForm').elements.changeExpiry.onchange=syncCustomExpiryEditor;

function syncCustomFormButtons() {
 const available=Boolean(el('publishedCustomForm').value);
 for(const id of ['editCustomForm','openCustomDashboard','renewCustomForm']){
  const control=id==='renewCustomForm'?el(id).querySelector('button'):el(id);
  control.disabled=!available;
 }
}

async function refreshCustomCatalog() {
 const status=el('customCatalogStatus');
 status.textContent='Loading published forms…';
 try {
  const items=await listCustomLinks();
  status.textContent=items.length?'':'No published forms yet.';
 } catch (error) {
  status.textContent=error.message+' Select Reload forms to retry.';
 }
}

function showCustomBuilder(edit) {
 editingCustomForm=edit;
 const form=el('createCustomForm');
 form.reset();
 el('customQuestions').replaceChildren();
 el('customLinkResult').hidden=true;
 el('customFormEditorTitle').textContent=edit?'Edit published form':'New form';
 el('saveCustomForm').textContent=edit?'Save form changes':'Publish and generate link';
 el('customExpiryEditOption').hidden=!edit;
 el('customCurrentExpiry').hidden=!edit;
 const expiresAt=Date.parse(edit?.expiresAt||'');
 el('customCurrentExpiry').textContent=Number.isFinite(expiresAt)?'Current expiry: '+dashboardDate(edit.expiresAt):'';
 form.elements.changeExpiry.checked=false;
 syncCustomExpiryEditor();
 el('customSheetHelp').textContent=edit?
  'Changing the spreadsheet copies existing responses to the new file and sends future submissions there. The shared form link stays the same.':
  'Publishing creates a new response tab in the selected spreadsheet.';
 el('customFormBuilder').hidden=false;
 el('customDashboard').hidden=true;
 el('formCreator').classList.add('narrow');
 nextCustomQuestion=edit?Math.max(0,...[...edit.reservedIds,...edit.definition.fields.map(field=>field.id)].map(id=>Number(id.slice(1)))):0;
 if(edit){
  form.elements.title.value=edit.definition.title;
  form.elements.description.value=edit.definition.description;
  form.elements.spreadsheet.value=edit.spreadsheetUrl||'';
  form.elements.tab.value=edit.tab||'';
  for(const field of edit.definition.fields)addCustomQuestion(field);
 }else addCustomQuestion();
}

el('publishedCustomForm').onchange=()=>{
 syncCustomFormButtons();
 if(!el('customDashboard').hidden)openFormsDashboard(el('publishedCustomForm').value);
};
el('reloadCustomForms').onclick=refreshCustomCatalog;
el('newCustomForm').onclick=()=>showCustomBuilder();
el('editCustomForm').onclick=()=>run(el('editCustomForm'),async()=>{
 const id=el('publishedCustomForm').value;
 const edit=await api('getCustomFormEditor',id);
 if(el('publishedCustomForm').value===id)showCustomBuilder({id,...edit});
});
el('openCustomDashboard').onclick=()=>openFormsDashboard(el('publishedCustomForm').value);
syncCustomFormButtons();
el('addCustomQuestion').onclick=()=>addCustomQuestion();
el('previewCustomForm').onclick=()=>run(el('previewCustomForm'),async()=>{
 const definition=readCustomDefinition();
 el('customPreviewTitle').textContent=definition.title;
 renderCustomQuestions(definition,el('customPreviewQuestions'));
 el('customFormPreview').showModal();
});
el('createCustomForm').onsubmit=event=>{
 event.preventDefault();
 const form=event.currentTarget;
 run(form.querySelector('[type=submit]'),async()=>{
  const config=Object.fromEntries(new FormData(form));
  if(editingCustomForm){
   const edit=editingCustomForm;
   const definition=readCustomDefinition();
   const changes={...definition,spreadsheet:config.spreadsheet,tab:config.tab,
    changeExpiry:config.changeExpiry==='on',amount:config.amount,unit:config.unit};
   const key=JSON.stringify(changes);
   const requestId=edit.pendingSave?.key===key?edit.pendingSave.requestId:crypto.randomUUID();
   edit.pendingSave={key,requestId};
   const save=()=>api('updateCustomForm',edit.id,edit.revision,{...changes,requestId});
   let saved;
   try{saved=await save();}
   catch(error){
    if(!error.retryable||editingCustomForm!==edit)throw error;
    notify('Confirming the previous save…');
    saved=await save();
   }
   if(editingCustomForm!==edit)return;
   delete edit.pendingSave;
   edit.revision=saved.revision;
   edit.definition=definition;
   edit.reservedIds=[...new Set([...edit.reservedIds,...definition.fields.filter(field=>field.type!=='section').map(field=>field.id)])];
   if(saved.spreadsheetUrl)form.elements.spreadsheet.value=saved.spreadsheetUrl;
   if(saved.tab)form.elements.tab.value=saved.tab;
   if(saved.expiresAt){
    edit.expiresAt=saved.expiresAt;
    el('customCurrentExpiry').textContent='Current expiry: '+dashboardDate(saved.expiresAt);
   }
   form.elements.changeExpiry.checked=false;
   syncCustomExpiryEditor();
   notify(saved.moved?'Form saved. Existing responses were copied and new submissions will go to the new spreadsheet.':
    'Form changes saved. The current shared link still uses this form.');
   await refreshCustomCatalog();
   return;
  }
  const spreadsheetId=config.spreadsheet.trim().match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)(?:[/?#]|$)/)?.[1]||config.spreadsheet.trim();
  const result=await api('publishCustomForm',{...readCustomDefinition(),spreadsheetId,
   tab:config.tab,amount:config.amount,unit:config.unit});
  displayCustomLink(result);
  el('customFormUrl').focus();
  try {await listCustomLinks();el('publishedCustomForm').value=result.id;syncCustomFormButtons();}
  catch {notify('Form published. Reopen Form Creator to reload the published forms list.');}
 });
};
el('renewCustomForm').onsubmit=event=>{
 event.preventDefault();
 const form=event.currentTarget;
 run(form.querySelector('button'),async()=>{
  const {formId,amount,unit}=Object.fromEntries(new FormData(form));
  displayCustomLink(await api('renewCustomForm',formId,amount,unit));
  el('customFormUrl').focus();
 });
};
el('copyCustomLink').onclick=()=>run(el('copyCustomLink'),async()=>{
 try {await navigator.clipboard.writeText(el('customFormUrl').value);notify('Form URL copied.');}
 catch {el('customFormUrl').select();notify('Select and copy the form URL.');}
});

async function openCustomResponse(token) {
 show('customResponse');
 const form=el('customResponseForm');
 form.hidden=true;el('customReceipt').hidden=true;
 el('customResponseTitle').textContent='Open form';
 el('customResponseDescription').hidden=true;
 const result=await api('customForm',token);
 if(new URLSearchParams(location.hash.slice(1)).get('form')!==token)return;
 const {definition}=result;
 el('customResponseTitle').textContent=definition.title;
 el('customResponseDescription').textContent=definition.description;
 el('customResponseDescription').hidden=!definition.description;
 const read=renderCustomQuestions(definition,el('customResponseQuestions'),token);
 const requestId=crypto.randomUUID();
 form.hidden=false;
 showParticipantEntrance(definition.title,el('customResponseTitle'),el('customResponseDescription'));
 form.onsubmit=event=>{
  event.preventDefault();
  run(form.querySelector('button[type=submit]'),async()=>{
   const answers=validateFormAnswers(definition,read());
   const receipt=await api('submitCustomForm',token,requestId,answers);
   form.hidden=true;
   el('customReceipt').textContent='Response submitted successfully. Receipt '+receipt.id+'.';
   el('customReceipt').hidden=false;
   el('customReceipt').focus();
  });
 };
}

el('importLegacyForms').hidden=new URLSearchParams(location.search).get('legacyImport')==='0';
el('importLegacyForms').onsubmit=event=>{
 event.preventDefault();
 const form=event.currentTarget;
 run(form.querySelector('button'),async()=>{
  const result=await api('importCustomForms',form.elements.source.value);
  await refreshCustomCatalog();
  notify(result.imported+' imported · '+result.skipped+' already present · '+result.unavailable+
   ' unavailable. For unavailable forms, check the Dataverse account’s access to their response spreadsheets.',result.unavailable>0);
 });
};
