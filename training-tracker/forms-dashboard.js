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
 const active=['search','from','to','answer'].filter(name=>query[name]).length;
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
 select.value=questions.some(item=>item.id===chosen)?chosen:(questions.find(item=>item.counts.length||item.numeric)||questions[0])?.id||'';
 renderDashboardBreakdown();
}

function renderDashboardBreakdown() {
 const data=formsDashboard.data;
 const question=data?.questions.find(item=>item.id===el('formChartQuestion').value);
 const target=el('formAnswerChart');
 target.replaceChildren();
 if(!question){target.append(component('p','No questions to chart.'));return;}
 target.append(component('p',question.answered+' of '+data.matched+' answered'));
 if(question.counts.length){
  const counts=question.counts.slice(0,10);
  const others=question.counts.slice(10).reduce((sum,[,count])=>sum+count,0);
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
  for(const [label,value] of counts)breakdown.append(dashboardBar(label??'Other or previous choices',value,
   Math.max(...counts.map(([,count])=>count)),label===null?null:()=>applyDashboardChartFilter({field:question.id,answer:label})));
  target.append(breakdown);
 }else if(question.numeric){
  const {min,mean,max}=question.numeric;
  target.append(component('p','Minimum '+numberLabel.format(min)+' · Average '+numberLabel.format(mean)+' · Maximum '+numberLabel.format(max)));
 }else if(data.matched){
  target.append(dashboardBar('Answered',question.answered,data.matched),dashboardBar('Blank',data.matched-question.answered,data.matched));
 }
}

function renderDashboardTable(data) {
 const table=el('formResponsesTable');
 const headers=component('tr');
 for(const label of ['Response','Submitted',...data.previewFields.map(field=>field.label)]){
  const cell=component('th',label);cell.scope='col';headers.append(cell);
 }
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
     line.append(heading,component('td',field.value||'—'));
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
  row.append(cell,component('td',dashboardDate(record.submittedAt)),...record.values.map(value=>component('td',value||'—')));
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
 dashboardStatus.textContent='Loading responses…';
 for(const name of ['formPagePrev','formPageNext'])el(name).disabled=true;
 try{
  const data=await api('customFormDashboard',id,{...formsDashboard.query});
  if(sequence!==formsDashboard.sequence||el('customDashboard').hidden)return;
  if(!Array.isArray(data.records))throw Error('Update the Training Tracker Apps Script deployment to use the responses dashboard.');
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
  if(formsDashboard.data)renderDashboardTable(formsDashboard.data);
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
 else{formsDashboard.sequence++;dashboardStatus.textContent='Select a published form.';}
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
el('formChartQuestion').onchange=renderDashboardBreakdown;
el('formRowsPerPage').onchange=event=>applyDashboardChartFilter({pageSize:Number(event.target.value)});
el('formPagePrev').onclick=()=>{formsDashboard.query.page--;loadFormsDashboard();};
el('formPageNext').onclick=()=>{formsDashboard.query.page++;loadFormsDashboard();};
