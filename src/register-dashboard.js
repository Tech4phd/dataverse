// Shared register dashboard UI. All live values are aggregate-only responses.
// Demo records are generated locally and never enter the submission workflow.
let registerDashboardDialog=null;
function closeRegisterDashboard(){if(registerDashboardDialog?.open)registerDashboardDialog.close();}
const rdNumber_=new Intl.NumberFormat('en-US');
const rdFormat_=v=>v===null||v===undefined?'Suppressed / unavailable':rdNumber_.format(v);
function rdButton_(text,action,cls='button'){const b=node('button',text,cls);b.type='button';b.onclick=action;return b;}
function rdField_(label,control){const wrap=node('label','','field');wrap.append(node('span',label),control);return wrap;}
function rdSelect_(choices,value){const select=node('select');select.append(...choices.map(([v,label])=>new Option(label,v)));select.value=value;return select;}
function rdDate_(value,type='date'){const input=node('input');input.type=type;input.value=value;input.required=true;return input;}
const rdSpecificLabels_={currentServiceRecords:'Current-service records',historyRecords:'Cumulative history records (not current doses)',recordedCurrentDoses:'Current-service doses marked received',recordedLiveBirths:'Recorded live births',recordedStillBirths:'Recorded stillbirths',unknownBirthOutcome:'Birth outcome not verified',referralEvents:'Issued referral events',serviceTargets:'Requested service targets (not completed services)',uniqueNeedsIdentified:'Unique outreach people with documented needs'};

function openRegisterDashboard(register=active){
 const session=operator;
 if(!session||!register||!['all','own'].includes(session.permissions[register.tab]?.read))return;
 closeRegisterDashboard();
 const dialog=node('dialog','','panel records-dialog register-dashboard');
 registerDashboardDialog=dialog;dialog.setAttribute('aria-label',dataverseRegisterTitle(register)+' dashboard');
 const header=node('div','','records-dialog-header rd-header'),head=node('div');
 head.append(node('p','Clinical registers · aggregate reporting','eyebrow'),node('h2',dataverseRegisterTitle(register)+' Dashboard'));
 const headerActions=node('div','','actions');
 if(typeof openDonorReportingCoverage==='function')headerActions.append(rdButton_('Donor reporting coverage',()=>{dialog.close();openDonorReportingCoverage();}));
 headerActions.append(rdButton_('Close',()=>dialog.close()));header.append(head,headerActions);dialog.append(header);
 const note=node('p','Register-specific record counts are not automatically completed services, unique people or donor actuals. Unique Patient IDs are deduplicated inside the selected register and period; do not sum them across registers. Filter by Service facility separately from patient residence; historical records without a verified facility remain Not recorded.','muted');
 dialog.append(note);
 const form=node('form','','rd-toolbar fields'),today=clinicalToday(),mode=rdSelect_([['live','Live · saved records'],['demo','Demo · 15 synthetic records']],'live');
 const from=rdDate_(today.slice(0,7)+'-01'),to=rdDate_(today),month=rdDate_(today.slice(0,7),'month');
 const interval=rdSelect_([['day','Daily'],['week','Weekly'],['month','Monthly']],'month');
 const group=rdSelect_([['','Default register category']],'');
 const split=rdSelect_([['','None']],'');
 form.append(rdField_('Data source',mode));
 if(register.sensitive)form.append(rdField_('Reporting month (restricted)',month));
 else form.append(rdField_('From (service date)',from),rdField_('To (service date)',to),rdField_('Trend interval',interval),rdField_('Group table by',group),rdField_('Split table by',split));
 const refresh=node('button','Refresh dashboard','button primary');refresh.type='submit';form.append(refresh);
 dialog.append(form);
 const banner=node('p','','rd-demo-banner');banner.hidden=true;banner.setAttribute('role','status');dialog.append(banner);
 const status=node('p','','muted');status.setAttribute('role','status');dialog.append(status);
 const facetPanel=node('section','','panel rd-facet-panel');facetPanel.hidden=true;
 const filterBar=node('div','','rd-filter-bar actions'),chips=node('div','','rd-filter-bar actions'),result=node('div','','rd-result');
 dialog.append(filterBar,chips,facetPanel,result);
 document.body.append(dialog);
 let sequence=0,data=null,filters=new Map(),page=1,pageSize=20;
 dialog.addEventListener('close',()=>{sequence++;result.replaceChildren();facetPanel.replaceChildren();dialog.remove();if(registerDashboardDialog===dialog)registerDashboardDialog=null;},{once:true});
 dialog.showModal();
 function query(){
  if(register.sensitive){
   const [year,m]=month.value.split('-').map(Number),last=new Date(Date.UTC(year,m,0)).toISOString().slice(0,10);
   return {from:month.value+'-01',to:last,interval:'month',filters:{},groupBy:'',splitBy:''};
  }
  return {from:from.value,to:to.value,interval:interval.value,filters:Object.fromEntries([...filters].map(([k,v])=>[k,[...v]])),groupBy:group.value,splitBy:split.value};
 }
 function paintBanner(){
  banner.hidden=mode.value!=='demo';
  banner.textContent=mode.value==='demo'?'DEMO MODE · 15 deterministic synthetic register records for dashboard testing only. No patient records, network data requests, spreadsheet writes, exports or donor actuals. Change to Live to see saved records.':'';
 }
 async function load(){
  const ticket=++sequence;page=1;data=null;
  facetPanel.hidden=true;facetPanel.replaceChildren();result.replaceChildren();filterBar.replaceChildren();chips.replaceChildren();
  paintBanner();refresh.disabled=true;
  status.textContent=mode.value==='demo'?'Calculating synthetic examples locally…':'Reading your permitted register and calculating aggregates…';
  try{
   const input=query();
   const payload=mode.value==='demo'?registerDashboardDemo_(register,input,clinicalToday()):
    await callRegisterBackend(register.tab,'registerDashboard',session,register.tab,input);
   if(operator!==session||!dialog.open||ticket!==sequence)return;
   if(!payload||payload.register!==register.tab||!payload.totals)throw Error('Update the Dataverse Apps Script to enable register dashboards.');
   data=payload;render();
   status.textContent=(mode.value==='demo'?'Synthetic data only. ':data.scope==='own'?'Only records submitted by your account are included. ':'Your authorized register read scope. ')+
    data.from+' to '+data.to+' · by recorded service date.'+(data.sensitive?' Whole-month aggregate only.':' Distinct valid recorded IDs are an identification coverage measure, not a confirmed donor beneficiary count.');
  }catch(error){
   if(operator===session&&dialog.open&&ticket===sequence&&!handleExpired(error))status.textContent=(error.message==='Invalid request.'?'Dashboard service unavailable or filters are invalid. Check the dates and deploy the updated Apps Script.':error.message);
  }finally{if(ticket===sequence)refresh.disabled=false;}
 }
 form.onsubmit=e=>{e.preventDefault();load();};
 mode.onchange=()=>{sequence++;filters.clear();group.value='';split.value='';from.value=today.slice(0,7)+'-01';to.value=today;month.value=today.slice(0,7);interval.value='month';load();};
 interval.onchange=()=>{filters.delete('servicePeriod');load();};
 from.onchange=to.onchange=()=>{filters.delete('servicePeriod');load();};
 month.onchange=()=>load();
 group.onchange=()=>{if(split.value===group.value)split.value='';load();};
 split.onchange=()=>load();
 function facet(key){return data?.facets?.find(f=>f.key===key);}
 function toggleFilter(key,value){
  const selected=filters.get(key);
  if(selected?.size===1&&selected.has(value))filters.delete(key);
  else filters.set(key,new Set([value]));
  load();
 }
 function facetLabel(key,value){return facet(key)?.options.find(o=>o.value===value)?.label||value;}
 function openFacet(key){
  const field=facet(key);if(!field)return;
  facetPanel.hidden=false;facetPanel.replaceChildren();
  const title=node('h3',field.label+' filter'),search=node('input');
  search.type='search';search.placeholder='Search allowed categories';search.autocomplete='off';search.spellcheck=false;
  const optionList=node('div','','rd-facet-options'),allLabel=node('label','','role-check'),all=node('input');all.type='checkbox';
  const allText=node('span','Select all matching options');allLabel.append(all,allText);
  const selection=new Set(filters.get(key)||field.options.map(o=>o.value));
  const actions=node('div','','actions');actions.append(
   rdButton_('Apply filter',()=>{if(field.options.every(o=>selection.has(o.value)))filters.delete(key);else filters.set(key,new Set(selection));load();},'button primary'),
   rdButton_('Clear this filter',()=>{filters.delete(key);load();}),
   rdButton_('Cancel',()=>{facetPanel.hidden=true;facetPanel.replaceChildren();}));
  facetPanel.append(title,rdField_('Search categories',search),allLabel,optionList,actions);
  let matches=[];
  const checked=()=>{const count=matches.filter(o=>selection.has(o.value)).length;all.checked=matches.length>0&&count===matches.length;all.indeterminate=count>0&&count<matches.length;all.disabled=!matches.length;};
  function paintOptions(){
   const term=search.value.trim().toLowerCase();matches=field.options.filter(o=>o.label.toLowerCase().includes(term));
   optionList.replaceChildren();
   for(const option of matches){
    const label=node('label','','role-check'),check=node('input');check.type='checkbox';check.checked=selection.has(option.value);
    check.onchange=()=>{if(check.checked)selection.add(option.value);else selection.delete(option.value);checked();};
    label.append(check,node('span',option.label+' · '+rdFormat_(option.count)));optionList.append(label);
   }
   if(!matches.length)optionList.append(node('p','No matching categories.','muted'));
   checked();
  }
  search.oninput=paintOptions;all.onchange=()=>{for(const o of matches){if(all.checked)selection.add(o.value);else selection.delete(o.value);}paintOptions();};
  paintOptions();search.focus({preventScroll:true});
 }
 function renderFilters(){
  filterBar.replaceChildren();chips.replaceChildren();
  const fields=data.facets||[];
  filterBar.append(node('strong','Field title filters'));
  for(const f of fields){
   const b=rdButton_(f.label+(filters.has(f.key)?' · '+filters.get(f.key).size:''),()=>openFacet(f.key),'button rd-facet-button');
   b.dataset.facet=f.key;b.setAttribute('aria-pressed',String(filters.has(f.key)));filterBar.append(b);
  }
  for(const [key,values] of filters){
   const text=[...values].map(v=>facetLabel(key,v)).join(', ');
   chips.append(rdButton_((facet(key)?.label||key)+': '+(values.size?values.size>2?values.size+' selected':text:'None')+' ×',()=>{filters.delete(key);load();}));
  }
  if(filters.size)chips.append(rdButton_('Clear all field filters',()=>{filters.clear();load();}));
 }
 function stat(label,value,description=''){
  const card=node('div','','rd-stat');card.append(node('strong',rdFormat_(value)),node('span',label));if(description)card.append(node('small',description,'muted'));return card;
 }
 function plot(title,rows,click){
  const block=node('section','','panel rd-chart');block.append(node('h3',title));
  if(!rows.length){block.append(node('p','No matching recorded categories.','muted'));return block;}
  const max=Math.max(...rows.map(r=>r.count),1);
  for(const row of rows){
   const button=node('button','','rd-bar-row');button.type='button';button.append(node('span',row.label||row.value),node('strong',rdFormat_(row.count)));
   const track=node('span','','rd-bar-track'),fill=node('i');fill.style.width=100*row.count/max+'%';track.append(fill);button.append(track);
   button.onclick=()=>click(row);block.append(button);
  }
  return block;
 }
 function renderMap(){
  const panel=node('section','','panel rd-map-panel');panel.append(node('h3','Verified location distribution'),
   node('p','Camp polygons use the existing Staff Database map. Host unions are listed separately: no verified host-union geometry is embedded. Unknown or unverified locations are not placed on a map.','muted'));
  const mapData=registerDashboardMapData,features=mapData.features||[],counts=new Map(data.locations.map(v=>[v.value,v.count]));
  const polys=f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
  const coords=features.flatMap(f=>polys(f).flat(2));
  if(coords.length){
   const [west,south,east,north]=coords.reduce(([w,s,e,n],[x,y])=>[Math.min(w,x),Math.min(s,y),Math.max(e,x),Math.max(n,y)],[Infinity,Infinity,-Infinity,-Infinity]);
   const longitudeScale=Math.cos((south+north)/2*Math.PI/180),width=860,height=470;
   const scale=Math.min((width-40)/Math.max((east-west)*longitudeScale,.001),(height-40)/Math.max(north-south,.001));
   const project=([x,y])=>[width/2+(x-(west+east)/2)*longitudeScale*scale,height/2-(y-(south+north)/2)*scale];
   const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 '+width+' '+height);svg.setAttribute('aria-label','Interactive camp location map');svg.classList.add('rd-map');
   const max=Math.max(...features.map(f=>counts.get('camp:'+f.properties.name)||0),1);
   for(const f of features){
    const name=f.properties.name,key='camp:'+name,count=counts.get(key)||0,shape=document.createElementNS(ns,'path');
    shape.setAttribute('d',polys(f).flatMap(poly=>poly.map(ring=>ring.map((point,i)=>(i?'L':'M')+project(point).map(x=>x.toFixed(2)).join(' ')).join(' ')+'Z')).join(' '));
    shape.setAttribute('fill-rule','evenodd');shape.setAttribute('fill',count?'hsl(166 65% '+(32+28*count/max)+'%)':'var(--surface)');
    shape.setAttribute('stroke','var(--muted)');shape.setAttribute('stroke-width','1');shape.setAttribute('tabindex','0');shape.setAttribute('role','button');
    shape.setAttribute('aria-label',name+' · '+rdFormat_(count)+' records');shape.dataset.location=key;
    const title=document.createElementNS(ns,'title');title.textContent=name+' · '+rdFormat_(count)+' records';shape.append(title);
    shape.onclick=()=>toggleFilter('location',key);shape.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();shape.onclick();}};
    svg.append(shape);
   }
   panel.append(svg,node('small',mapData.metadata?.source||'Existing Staff Database camp boundaries','muted'));
   // Accessible list mirrors the map and includes host/unknown rows.
  }
  panel.append(plot('Location totals (click to filter)',data.locations,row=>toggleFilter('location',row.value)));
  return panel;
 }
 function renderTable(){
  const container=node('section','','panel rd-table-panel');container.append(node('h3','Aggregate table'));
  const table=node('table','','rd-table'),head=table.createTHead().insertRow();
  const labels=[data.groupBy,...(data.splitBy?[data.splitBy]:[])];
  for(const key of labels){const th=node('th');th.append(rdButton_(facet(key)?.label||key,()=>openFacet(key),'button rd-facet-button'));head.append(th);}
  for(const text of ['Register rows','Distinct valid IDs','Linked rows','Unlinked / invalid ID rows'])head.append(node('th',text));
  const body=table.createTBody(),pager=node('div','','actions rd-pager'),count=node('span','','muted');
  const prev=rdButton_('Previous',()=>{if(page>1){page--;paint();}}),next=rdButton_('Next',()=>{if(page<Math.ceil(data.table.length/pageSize)){page++;paint();}});
  const size=rdSelect_([['20','20'],['50','50'],['100','100']],String(pageSize));size.onchange=()=>{pageSize=Number(size.value);page=1;paint();};
  pager.append(count,rdField_('Rows per page',size),prev,next);
  const wrap=node('div','','rd-table-scroll entry-scroll');wrap.tabIndex=0;wrap.append(table);
  container.append(node('p','When a record has multiple selected categories it can appear in more than one row. Distinct IDs within grouped rows must not be added to estimate total unique people.','muted'),wrap,pager);
  function paint(){
   body.replaceChildren();
   const begin=(page-1)*pageSize;
   for(const row of data.table.slice(begin,begin+pageSize)){
    const tr=body.insertRow();row.labels.forEach((label,i)=>{const td=tr.insertCell();td.append(rdButton_(label,()=>toggleFilter(labels[i],row.values[i]),'button rd-cell-filter'));});
    for(const v of [row.rows,row.unique,row.linkedRows,row.unlinkedRows])tr.insertCell().textContent=rdFormat_(v);
   }
   if(!data.table.length){const td=body.insertRow().insertCell();td.colSpan=labels.length+4;td.textContent='No rows match these filters.';}
   count.textContent=data.table.length?'Showing '+(begin+1)+'–'+Math.min(begin+pageSize,data.table.length)+' of '+data.table.length+' groups':'0 groups';
   prev.disabled=page===1;next.disabled=begin+pageSize>=data.table.length;
  }
  paint();return container;
 }
 function exportCsv(){
  if(!data||mode.value==='demo')return;
  const rows=[['Aggregate operational report (not approved donor actuals)'],['Register',dataverseRegisterDisplay(data.register)],['From',data.from,'To',data.to,'Scope',data.scope],['Record unit',data.unitLabel],
   ['Metric','Value'],...Object.entries(data.totals).map(([key,v])=>[key,v??'Suppressed']),...Object.entries(data.specific||{}).map(([k,v])=>[rdSpecificLabels_[k]||k,v])];
  if(!data.sensitive)rows.push([],['Applied filters'],...[...filters].map(([k,v])=>[facet(k)?.label||k,[...v].map(x=>facetLabel(k,x)).join('; ')]),
   [],['Service period','Register rows'],...data.trend.map(r=>[r.value,r.count]),
   [],['Verified coarse location','Register rows'],...data.locations.map(r=>[r.label,r.count]),[],
   [facet(data.groupBy)?.label||data.groupBy,...(data.splitBy?[facet(data.splitBy)?.label||data.splitBy]:[]),'Register rows','Distinct valid IDs','Linked rows','Unlinked rows'],
   ...data.table.map(r=>[...r.labels,r.rows,r.unique,r.linkedRows,r.unlinkedRows]));
  const csv=rows.map(row=>row.map(value=>'"'+String(value??'').replace(/^\s*[=+\-@]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
  const link=node('a');link.download=(dataverseFormNumber(data.register)||'Register')+'-aggregate-'+data.register.replace(/[^\w-]+/g,'-')+'-'+data.from+'-'+data.to+'.csv';
  link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8;'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 }
 function render(){
  result.replaceChildren();
  const summary=node('div','','rd-stats');
  if(data.sensitive){
   filterBar.replaceChildren();chips.replaceChildren();
   summary.append(stat(data.unitLabel,data.totals.rows,'Whole calendar month only'));
   result.append(summary,node('p','Restricted aggregate: location, identifiable records, detailed categories and positive counts below five are suppressed. No cross-register joins or unique-person assumptions.','muted'));
   // Neither demo nor restricted sensitive dashboard permits granular exports.
   return;
  }
  const dimensions=data.facets.map(f=>[f.key,f.label]);
  group.replaceChildren(...dimensions.map(([v,l])=>new Option(l,v)));group.value=data.groupBy;
  split.replaceChildren(new Option('None',''),...dimensions.filter(([v])=>v!==data.groupBy).map(([v,l])=>new Option(l,v)));split.value=data.splitBy||'';
  renderFilters();
  const t=data.totals;
  summary.append(stat(data.unitLabel,t.rows,'Rows with a stored receipt'),stat('Distinct valid recorded Patient IDs',t.unique,'Deduplicated within selected records'),
   stat('Rows with a valid recorded ID',t.linkedRows),stat('Missing / invalid Patient ID rows',t.unlinkedRows),
   stat('Saved quality-flag rows',t.flaggedRows),stat('Duplicate receipt rows',t.duplicateReceipts),stat('Unverified receipt rows',t.unverifiedReceipts),stat('Undated rows excluded',t.undatedRows,'Before date and field filtering'));
  for(const [k,v] of Object.entries(data.specific||{}))summary.append(stat(rdSpecificLabels_[k]||k,v,'Documented operational count, not donor actual'));
  const actions=node('div','','actions');
  if(mode.value==='live'){
   actions.append(rdButton_('Download aggregate CSV',exportCsv));
   if(register.department==='chw'&&typeof openChwReport==='function')actions.append(rdButton_('CHW indicator reports',()=>{dialog.close();openChwReport();}));
  }
  result.append(summary,actions);
  const charts=node('div','','rd-charts');
  charts.append(plot('Trend by service date',data.trend,row=>toggleFilter('servicePeriod',row.value)),
   plot('Top filtered categories',data.table.slice(0,12).map(r=>({...r,label:r.labels.join(' / '),count:r.rows})),row=>{
    filters.set(data.groupBy,new Set([row.values[0]]));if(data.splitBy)filters.set(data.splitBy,new Set([row.values[1]]));load();
   }));
  result.append(charts);
  if(facet('location'))result.append(renderMap());
  result.append(renderTable());
 }
 load();
}

function updateRegisterDashboardButton(register,permission,edit){
 for(const id of ['open-register-dashboard','open-register-dashboard-records']){
  const button=byId(id);if(button)button.hidden=Boolean(edit)||!['own','all'].includes(permission?.read);
 }
}
byId('open-register-dashboard').onclick=()=>openRegisterDashboard();
byId('open-register-dashboard-records').onclick=()=>{byId('record-dialog').close();openRegisterDashboard();};
