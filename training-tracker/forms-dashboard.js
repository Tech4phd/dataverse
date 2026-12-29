'use strict';

const formsDashboard = {id:'', sequence:0, data:null, query:{page:1,pageSize:20}};
const dashboardFilters = el('formsDashboardFilters');
const dashboardStatus = el('formsDashboardStatus');
const numberLabel = new Intl.NumberFormat(undefined,{maximumFractionDigits:2});
const responseDate = new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Dhaka'});
const chartColors = ['#096d91','#008078','#624a9d','#b45027','#a92e64','#3c6380'];
const dashboardDate = value => Number.isFinite(Date.parse(value)) ? responseDate.format(new Date(value)) : value || '—';

function setDashboardAnswer(value='') {
 const field=formsDashboard.data?.fields.find(item=>item.id===dashboardFilters.elements.field.value);
 const input=component(field?.options.length?'select':'input');
 input.name='answer';
 input.setAttribute('aria-label','Answer');
 if(input.tagName==='SELECT')input.append(new Option('Any answer',''),...field.options.map(option=>new Option(option,option)));
 else {input.type='search';input.maxLength=200;input.placeholder='Contains';}
 input.disabled=!field;
 input.value=value;
 el('formFilterAnswer').replaceChildren(input);
}

function syncDashboardFilters(data) {
 const {query}=formsDashboard;
 const field=dashboardFilters.elements.field;
 field.replaceChildren(new Option('Any question',''),...data.fields.map(item=>new Option(item.label+(item.archived?' (archived)':''),item.id)));
 field.value=query.field||'';
 for(const name of ['search','from','to'])dashboardFilters.elements[name].value=query[name]||'';
 setDashboardAnswer(query.answer);
 const active=['search','from','to','answer'].filter(name=>query[name]).length+Object.keys(query.columns||{}).length;
 el('formFilterCount').textContent=active?'('+active+' active)':'';
}

function dashboardBar(label,value,max,action) {
 const row=component(action?'button':'div',null,'forms-bar');
 if(action){row.type='button';row.onclick=action;row.title='Filter responses';}
 const track=component('span',null,'forms-bar-track');
 track.setAttribute('aria-hidden','true');
 const fill=component('span',null,'forms-bar-fill');
 fill.style.width=(100*value/Math.max(1,max))+'%';
 track.append(fill);row.append(component('span',label),track,component('strong',numberLabel.format(value)));
 return row;
}

function applyDashboardChartFilter(patch) {
 Object.assign(formsDashboard.query,patch,{page:1});
 loadFormsDashboard();
}

function renderDashboardCharts(data) {
 const trend=el('formTrendChart');
 const days=data.days.slice(-14);
 const max=Math.max(1,...days.map(([,value])=>value));
 const bars=component('div',null,'forms-bars');
 for(const [day,value] of days)bars.append(dashboardBar(day,value,max,()=>applyDashboardChartFilter({from:day,to:day})));
 trend.replaceChildren(component('p',days.length?'Latest '+days.length+' submission dates · Bangladesh time':'No dated submissions match.'),bars);
 const select=el('formChartQuestion');
 const chosen=select.value;
 const questions=data.questions;
 select.replaceChildren(...questions.map(item=>new Option(item.label,item.id)));
 select.disabled=!questions.length;
 select.value=data.chartId||(questions.some(item=>item.id===chosen)?chosen:questions[0]?.id)||'';
 renderDashboardBreakdown();
}

function renderDashboardBreakdown() {
 const data=formsDashboard.data;
 const question=data?.questions.find(item=>item.id===el('formChartQuestion').value);
 const target=el('formAnswerChart');
 target.replaceChildren();
 if(!question){target.append(component('p','No questions to chart.'));return;}
 target.append(component('p',question.answered+' of '+data.matched+' answered'));
 const categories=data.chartCounts||question.counts;
 if(categories.length){
  const counts=categories.slice(0,10);
  const others=categories.slice(10).reduce((sum,[,count])=>sum+count,0);
  if(others)counts.push([null,others]);
  const sum=counts.reduce((total,[,value])=>total+value,0);
  let angle=0;
  const segments=counts.map(([,value],i)=>{
   const end=angle+100*value/sum;
   const segment=chartColors[i%chartColors.length]+' '+angle+'% '+end+'%';
   angle=end;
   return segment;
  });
  const ring=component('div',null,'forms-donut');
  ring.setAttribute('aria-hidden','true');
  ring.style.background='conic-gradient('+segments.join(',')+')';
  ring.append(component('strong',numberLabel.format(sum)));
  target.append(ring);
  const breakdown=component('div',null,'forms-bars');
  const max=categories.reduce((highest,[,count])=>Math.max(highest,count),1);
  for(const [label,value] of categories)breakdown.append(dashboardBar(label??'Previous choices',value,max,
   label===null?null:()=>setColumnFilter(question.id,label,true)));
  target.append(breakdown);
 }else if(question.numeric){
  const {min,mean,max}=question.numeric;
  target.append(component('p','Minimum '+numberLabel.format(min)+' · Average '+numberLabel.format(mean)+' · Maximum '+numberLabel.format(max)));
 }else if(data.matched){
  target.append(dashboardBar('Answered',question.answered,data.matched),dashboardBar('Blank',data.matched-question.answered,data.matched));
 }
}

function setColumnFilter(id,value,exact) {
 const columns={...formsDashboard.query.columns};
 if(value.trim())columns[id]={value,exact};
 else delete columns[id];
 applyDashboardChartFilter({columns});
}

function dashboardColumnHeader(id,label) {
 const cell=component('th');
 cell.scope='col';
 const filter=formsDashboard.query.columns?.[id];
 cell.append(component('span',label));
 const menu=component('details',null,'forms-column-filter');
 const summary=component('summary',filter?'Filter active':'Filter');
 summary.setAttribute('aria-label','Filter '+label);
 const form=component('form');
 const search=component('input');
 search.type='search';search.maxLength=4000;search.placeholder='Contains';search.value=filter?.value||'';
 search.setAttribute('aria-label','Search '+label);
 const select=component('select');
 select.setAttribute('aria-label',label+' categories');
 select.disabled=true;
 const status=component('small');
 status.setAttribute('role','status');
 const go=component('button','Apply');go.type='submit';
 const clear=component('button','Clear');clear.type='button';
 clear.onclick=()=>setColumnFilter(id,'',false);
 select.onchange=()=>{if(select.value)setColumnFilter(id,select.value,true);};
 form.onsubmit=event=>{event.preventDefault();setColumnFilter(id,search.value,false);};
 form.append(search,select,status,go,clear);
 menu.append(summary,form);
 menu.addEventListener('toggle',async()=>{
  if(!menu.open||menu.dataset.loaded)return;
  menu.dataset.loaded='loading';
  status.textContent='Loading categories…';
  try{
   const data=await api('customFormDashboard',formsDashboard.id,{...formsDashboard.query,facet:id});
   if(!menu.isConnected)return;
   select.replaceChildren(new Option('Select a category',''),...data.categories.map(([value,count])=>new Option(value+' ('+count+')',value)));
   if(filter?.exact)select.value=filter.value;
   select.disabled=!data.categories.length;
   status.textContent=select.disabled?'No matching categories.':'';
  }catch(error){delete menu.dataset.loaded;status.textContent=error.message;}
 });
 cell.append(menu);
 return cell;
}

const downloadResponsesButton=el('downloadCustomResponses');
let exportingResponses=false;
let dashboardLoading=false;
function syncResponseDownload(){
 downloadResponsesButton.disabled=exportingResponses||dashboardLoading||!formsDashboard.data?.matched;
}

downloadResponsesButton.onclick=async()=>{
 const id=formsDashboard.id, data=formsDashboard.data;
 if(!id||!data?.matched||exportingResponses||dashboardLoading)return;
 const query={...formsDashboard.query};
 const sequence=formsDashboard.sequence;
 const current=()=>formsDashboard.id===id&&formsDashboard.sequence===sequence&&!el('customDashboard').hidden;
 exportingResponses=true;
 syncResponseDownload();
 dashboardStatus.textContent='Preparing Excel download…';
 try{
  let beforeRow=null,headers;
  const rows=[];
  do {
   const batch=await api('customFormDashboard',id,{...query,exportResponses:true,beforeRow});
   if(!current())return;
   if(!Array.isArray(batch.headers)||!Array.isArray(batch.rows)){
    throw Error('Update the Training Tracker Apps Script deployment to download responses.');
   }
   if(!headers)headers=batch.headers;
   if(JSON.stringify(headers)!==JSON.stringify(batch.headers)||batch.rows.some(row=>!Array.isArray(row)||row.length!==headers.length)){
    throw Error('The form changed while exporting. Reload the dashboard and try again.');
   }
   if(batch.nextRow!=null&&(!Number.isSafeInteger(batch.nextRow)||batch.nextRow<2||
       (beforeRow!==null&&batch.nextRow>=beforeRow)))throw Error('The export could not continue. Reload the dashboard and try again.');
   for(const row of batch.rows)rows.push(row);
   beforeRow=batch.nextRow??null;
  }while(beforeRow!==null);
  const title=data.title.replace(/[\\/:*?"<>|\u0000-\u001f]/g,' ').trim()||'Form';
  downloadSimpleWorkbook(headers,rows,'Responses',title+'.xlsx');
  dashboardStatus.textContent=rows.length+' responses exported.';
 }catch(error){
  if(current())dashboardStatus.textContent=error.message;
 }finally{
  exportingResponses=false;
  syncResponseDownload();
 }
};

let editingDashboardCell;
const dashboardEdit = el('formResponseEdit');
const dashboardEditDialog = el('formResponseEditDialog');
const dashboardEditStatus = el('formResponseEditStatus');

function editDashboardCell(responseId,field,original) {
 const type=field.type;
 const input=component(field.options.length?'select':type==='paragraph'?'textarea':'input');
 input.name='editedValue';
 input.setAttribute('aria-labelledby','formResponseEditLabel');
 input.required=field.required;
 if(input.tagName==='SELECT'){
  input.multiple=type==='multiple';
  if(!input.multiple)input.append(new Option('Select…',''));
  input.append(...field.options.map(value=>new Option(value,value)));
  let values=[original];
  if(input.multiple){try{values=JSON.parse(original||'[]');}catch{}}
  if(!Array.isArray(values))values=[original];
  for(const value of values)if(value&&!field.options.includes(value))input.append(new Option(value+' (previous answer)',value));
  for(const option of input.options)option.selected=values.includes(option.value);
 }else{
  if(input.tagName==='INPUT')input.type=({number:'number',email:'email',phone:'tel',date:'date',time:'time'})[type]||'text';
  if(type==='number'){input.step='any';input.min=field.min??'';input.max=field.max??'';}
  input.maxLength=type==='paragraph'?4000:type==='text'?500:254;
  input.value=original;
 }
 editingDashboardCell={formId:formsDashboard.id,responseId,field:field.id,original};
 el('formResponseEditLabel').textContent=field.label;
 el('formResponseEditor').replaceChildren(input);
 dashboardEditStatus.textContent='';
 dashboardEditDialog.showModal();
}

function responseValueCell(responseId,field,value) {
 const cell=component('td');
 if(!field.id){cell.textContent=value||'—';return cell;}
 const button=component('button',value||'—','forms-edit-cell');
 button.type='button';
 button.setAttribute('aria-label','Edit '+field.label+(value?' ('+value+')':' (blank)'));
 button.onclick=()=>editDashboardCell(responseId,field,value||'');
 cell.append(button);
 return cell;
}

el('cancelFormResponseEdit').onclick=()=>dashboardEditDialog.close();
dashboardEditDialog.addEventListener('cancel',event=>{
 if(dashboardEdit.querySelector('[type=submit]').disabled)event.preventDefault();
});
dashboardEdit.onsubmit=async event=>{
 event.preventDefault();
 const edit=editingDashboardCell;
 const input=dashboardEdit.elements.editedValue;
 const submit=dashboardEdit.querySelector('[type=submit]');
 if(!edit||submit.disabled)return;
 const value=input.multiple?Array.from(input.selectedOptions,option=>option.value):input.value;
 submit.disabled=el('cancelFormResponseEdit').disabled=true;
 dashboardEditStatus.textContent='Saving…';
 try{
  await api('customFormDashboard',edit.formId,{edit:{responseId:edit.responseId,field:edit.field,original:edit.original,value}});
  dashboardEditDialog.close();
  if(edit.formId===formsDashboard.id){
   await loadFormsDashboard();
   if(!dashboardStatus.textContent)dashboardStatus.textContent='Response saved to Google Sheet.';
  }
 }catch(error){dashboardEditStatus.textContent=error.message;}
 finally{submit.disabled=el('cancelFormResponseEdit').disabled=false;}
};

function renderDashboardTable(data) {
 const table=el('formResponsesTable');
 const headers=component('tr');
 headers.append(dashboardColumnHeader('responseId','Response'),dashboardColumnHeader('submittedAt','Submitted'),
  ...data.fields.map(field=>dashboardColumnHeader(field.id,field.label+(field.archived?' (archived)':''))));
 table.tHead.replaceChildren(headers);
 const body=table.tBodies[0];
 body.replaceChildren();
 for(const [index,record] of data.records.entries()){
  const row=component('tr'),cell=component('td'),button=component('button','View response','forms-row-toggle');
  const details=component('tr',null,'forms-response-detail'),detailCell=component('td');
  const formId=formsDashboard.id;
  details.id='form-response-detail-'+index;
  details.hidden=true;
  detailCell.colSpan=headers.cells.length;
  details.append(detailCell);
  button.type='button';
  button.setAttribute('aria-label','View response '+record.id);
  button.setAttribute('aria-expanded','false');
  button.setAttribute('aria-controls',details.id);
  button.onclick=async()=>{
   details.hidden=!details.hidden;
   button.setAttribute('aria-expanded',String(!details.hidden));
   button.textContent=details.hidden?'View response':'Hide response';
   if(details.hidden||detailCell.dataset.loaded)return;
   detailCell.dataset.loaded='pending';
   detailCell.textContent='Loading response…';
   try{
    const response=await api('customFormDashboard',formId,{responseId:record.id});
    if(!details.isConnected||formId!==formsDashboard.id)return;
    const detailTable=component('table');
    const body=component('tbody');
    for(const field of [{label:'Response ID',value:response.id},{label:'Submitted at',value:dashboardDate(response.submittedAt)},...response.fields]){
     const line=component('tr'),heading=component('th',field.label+(field.archived?' (archived)':''));
     heading.scope='row';
     line.append(heading,responseValueCell(record.id,field,field.value));
     body.append(line);
    }
    detailTable.append(body);
    detailCell.replaceChildren(detailTable);
   }catch(error){
    detailCell.textContent=error.message+' Close and reopen this response to retry.';
    delete detailCell.dataset.loaded;
   }
  };
  cell.append(button);
  row.append(cell,component('td',dashboardDate(record.submittedAt)),...record.values.map((value,index)=>responseValueCell(record.id,data.fields[index],value)));
  body.append(row,details);
 }
 if(!data.records.length){
  const row=component('tr'),cell=component('td','No responses match these filters.');
  cell.colSpan=headers.cells.length;row.append(cell);body.append(row);
 }
 const start=data.matched?(data.page-1)*data.pageSize+1:0;
 el('formTableCount').textContent='('+numberLabel.format(data.matched)+')';
 el('formTableRange').textContent=start+'–'+(start?start+data.records.length-1:0)+' of '+numberLabel.format(data.matched)+' · Page '+data.page+' of '+data.pages;
 el('formPagePrev').disabled=data.page<=1;
 el('formPageNext').disabled=data.page>=data.pages;
}

async function loadFormsDashboard() {
 const id=formsDashboard.id;
 const sequence=++formsDashboard.sequence;
 if(!id)return;
 dashboardLoading=true;
 syncResponseDownload();
 dashboardStatus.textContent='Loading responses…';
 for(const name of ['formPagePrev','formPageNext'])el(name).disabled=true;
 try{
  const data=await api('customFormDashboard',id,{...formsDashboard.query});
  if(sequence!==formsDashboard.sequence||el('customDashboard').hidden)return;
  if(!Array.isArray(data.records)||!Array.isArray(data.chartCounts))throw Error('Update the Training Tracker Apps Script deployment to use the responses dashboard.');
  formsDashboard.data=data;
  formsDashboard.query.page=data.page;
  el('customDashboardTitle').textContent=data.title+' · Responses';
  syncDashboardFilters(data);
  const metrics=el('formResponseMetrics');
  metrics.replaceChildren();
  const complete=data.questions.reduce((sum,question)=>sum+question.answered,0);
  for(const [label,value] of [['Total submissions',data.total],['Matching filters',data.matched],['Answers recorded',complete]]){
   const item=component('div',null,'forms-metric');
   item.append(component('span',label),component('strong',numberLabel.format(value)));
   metrics.append(item);
  }
  renderDashboardCharts(data);
  renderDashboardTable(data);
  el('customDashboardContent').hidden=false;
  dashboardStatus.textContent='';
 }catch(error){
  if(sequence!==formsDashboard.sequence||el('customDashboard').hidden)return;
  dashboardStatus.textContent=error.message;
  // The previous table may represent a different filter selection.
  formsDashboard.data=null;
  el('customDashboardContent').hidden=true;
 }finally{
  if(sequence===formsDashboard.sequence){
   dashboardLoading=false;
   syncResponseDownload();
  }
 }
}

function openFormsDashboard(id) {
 el('customFormBuilder').hidden=true;
 el('customDashboard').hidden=false;
 el('formCreator').classList.remove('narrow');
 if(id!==formsDashboard.id||!id){
  formsDashboard.id=id;
  formsDashboard.data=null;
  formsDashboard.query={page:1,pageSize:20};
  el('formRowsPerPage').value='20';
  el('customDashboardContent').hidden=true;
  el('customDashboardTitle').textContent='Responses dashboard';
  el('formChartQuestion').replaceChildren();
 }
 if(id)loadFormsDashboard();
 else{formsDashboard.sequence++;dashboardLoading=false;syncResponseDownload();dashboardStatus.textContent='Select a published form.';}
}

dashboardFilters.elements.field.onchange=()=>setDashboardAnswer();
dashboardFilters.onsubmit=event=>{
 event.preventDefault();
 formsDashboard.query={...formsDashboard.query,...Object.fromEntries(new FormData(dashboardFilters)),page:1};
 if(!dashboardFilters.elements.field.value)formsDashboard.query.answer='';
 loadFormsDashboard();
};
el('clearFormFilters').onclick=()=>{
 formsDashboard.query={page:1,pageSize:formsDashboard.query.pageSize};
 syncDashboardFilters(formsDashboard.data);
 loadFormsDashboard();
};
el('formChartQuestion').onchange=event=>applyDashboardChartFilter({chartField:event.target.value});
el('formRowsPerPage').onchange=event=>applyDashboardChartFilter({pageSize:Number(event.target.value)});
el('formPagePrev').onclick=()=>{formsDashboard.query.page--;loadFormsDashboard();};
el('formPageNext').onclick=()=>{formsDashboard.query.page++;loadFormsDashboard();};
