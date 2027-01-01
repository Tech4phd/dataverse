// Shared paginated full-field record table for master and register dashboards.
// No persistent client storage or confidential master joins.
let masterRecordsDialog=null;
function closeMasterRecordFilter_(){
 if(masterRecordsDialog?.open)masterRecordsDialog.close();
 masterRecordsDialog?.remove();masterRecordsDialog=null;
}
function masterRecordWorkspace_(target,input,session,isCurrent,mode,authorized,register=null){
 const card=mdCard_('Saved Clinical Records',register?'Every saved field of this register. Edits use the existing validated source workflow.':'All applicable register fields in the same master column union. Data come from authorized original records; edits use the existing validated source workflow.');
 card.classList.add('md-record-card');
 if(target==='T5'||register?.sensitive){
  card.append(node('p','Identifiable confidential records must remain in their restricted register. The master dashboard shows protected aggregates only.','md-caption'));
  if(session.canManageRecords)for(const code of ['CR-016','CR-040'])if(authorized.some(x=>x.value===code))card.append(mdButton_('Open '+code+' restricted workspace ↗',()=>mdOpenRegister_(code,session),'button'));
  return card;
 }
 if(mode==='demo'){card.append(node('p','Demo dashboard counts are synthetic. The full record table is available only in Live mode; no patient records are fetched in Demo mode.','md-caption'));return card;}
 const search=node('input'),pageSize=mdSelect_([['20','20'],['35','35'],['50','50']],'20'),colSearch=node('input');
 search.type='search';search.placeholder='Search across authorized record fields';search.autocomplete='off';search.spellcheck=false;search.maxLength=150;
 colSearch.type='search';colSearch.placeholder='Find a column by field title';colSearch.autocomplete='off';colSearch.spellcheck=false;
 const refresh=mdButton_('Load record table',()=>{cursor=null;previous=[];load();},'button primary'),form=node('form','','md-record-tools');form.append(mdField_('Record search',search),mdField_('Rows per page',pageSize),refresh);
 card.append(form);const viewTools=node('div','','md-record-tools');viewTools.hidden=true;viewTools.append(mdField_('Visible field titles (display only)',colSearch),mdButton_('Show all fields',()=>{colSearch.value='';fieldStart=0;windowSize.value='0';layout.hidden.clear();layout.first.clear();paint();}));card.append(viewTools);
 let fieldStart=0,exportEpoch=0;
 const windowSize=mdSelect_([['0','All'],['12','12'],['24','24'],['48','48']],matchMedia('(max-width:700px)').matches?'12':'0');
 const fieldRange=node('output'),selectedCount=node('output');
 function shiftFields(delta){
  fieldStart+=delta*Number(windowSize.value);body.scrollLeft=0;paint();
 }
 const left=mdButton_('Previous fields',()=>shiftFields(-1)),right=mdButton_('Next fields',()=>shiftFields(1));
 windowSize.onchange=()=>{fieldStart=0;shiftFields(0);};
 viewTools.append(mdField_('Fields per view',windowSize),left,fieldRange,right,selectedCount);
 const sort=mdSelect_([['','Source order']],'');const direction=mdSelect_([['asc','Ascending'],['desc','Descending']],'asc');
 const then=mdSelect_([['','None']],'');
 const preferences=dashboardPreferences_.get(session)||new Map(),ns='layout|'+target;
 dashboardPreferences_.set(session,preferences);
 if(!preferences.has(ns))preferences.set(ns,{hidden:new Set(),first:new Set()});
 const layout=preferences.get(ns),keys=()=>[sort,then].filter(x=>x.value!=='').map(x=>Number(x.value));
 const fetchPage=q=>register?callRegisterBackend(register.tab,'registerDashboardRecords',session,register.tab,q):callBackend('masterTrackerRecords',session.token,target,q);
 const allSorted=mdButton_('Sort all matches',async()=>{
  if(!result||allSorted.disabled)return;
  if(!keys().length){status.textContent='Choose a sort field first.';return;}
  const data=result,current=()=>isCurrent()&&result===data&&operator===session&&pending.hidden;
  const visible=fieldWindow(),indices=[...new Set([...visible.map(c=>c.index),...keys()])],order=keys().map(i=>indices.indexOf(i)),desc=direction.value==='desc';
  if(!visible.length)return;
  allSorted.disabled=true;status.textContent='Sorting authorized results…';
  try{
   const batch=await dashboardCollectExport_(cursor=>fetchPage({...loadedQuery,cursor,pageSize:50}),null,data.columns,indices,{current});
   if(!current())return;
   if(batch.next)throw Error('Sort limit reached. Narrow the filters or visible fields.');
   dvOrder_(batch.rows,order,desc);
   for(const row of batch.rows)row.length=visible.length;
   status.textContent='Sorted '+batch.rows.length+' records.';dvSortedView_(visible,batch.rows);
  }catch(e){if(current()&&!handleExpired(e))status.textContent=e.message;}finally{allSorted.disabled=false;}
 });
 viewTools.append(mdField_('Sort current page',sort),mdField_('Then by',then),mdField_('Direction',direction),allSorted,
  mdButton_('Move sort field first',()=>{if(result&&sort.value!==''){const id=result.columns[sort.value].id;layout.hidden.delete(id);layout.first=new Set([id,...layout.first]);paint();}}),
  mdButton_('Hide sort field',()=>{if(result&&sort.value!==''&&visibleColumns().length>1){layout.hidden.add(result.columns[sort.value].id);paint();}}));
 sort.onchange=then.onchange=direction.onchange=()=>paint();
 const status=node('p','Load the table to view permitted saved records.','md-caption');status.setAttribute('role','status');
 const chips=node('div','','md-chips'),body=node('div','','md-record-scroll'),footer=node('div','','md-table-actions');body.tabIndex=0;body.setAttribute('aria-label','Horizontally scrollable full clinical record table');body.hidden=true;
 card.append(status,chips,body,footer);
 const exportHost=node('div'),reviewHost=node('div');card.append(reviewHost,exportHost);
 let result=null,cursor=null,previous=[],revision=0,filterState=new Map(),columnCount=0,loadedQuery=null,selection=new Set();
 const query=()=>({...input,search:search.value.trim(),columnFilters:Object.fromEntries([...filterState].map(([id,values])=>[id,[...values]])),cursor,pageSize:Number(pageSize.value)});
 const previousButton=mdButton_('Previous',()=>{if(previous.length){cursor=previous.pop();load();}}),next=mdButton_('Next',()=>{if(result?.next){previous.push(cursor);cursor=result.next;load();}}),pageLabel=node('span','','md-caption');
 footer.append(pageLabel,previousButton,next);footer.hidden=true;
 form.onsubmit=e=>{e.preventDefault();cursor=null;previous=[];load();};pageSize.onchange=()=>{if(result){cursor=null;previous=[];load();}};
 const pending=node('p','Search not applied. Press Enter or Search / Refresh to update the records.','md-caption');
 pending.setAttribute('role','status');pending.hidden=true;form.after(pending);
 function pendingSearch(){
  const dirty=Boolean(result&&search.value.trim()!==loadedQuery.search);
  pending.hidden=!dirty;
  for(const el of [viewTools,body,footer,reviewHost,exportHost,chips])el.inert=dirty;
  return dirty;
 }
 search.oninput=()=>{exportEpoch++;if(pendingSearch())closeMasterRecordFilter_();};
 let repaint=0;
 colSearch.oninput=()=>{exportEpoch++;fieldStart=0;cancelAnimationFrame(repaint);repaint=requestAnimationFrame(()=>{if(result)paint();});};

 async function load(){
  if(!isCurrent()||operator!==session)return;
  closeMasterRecordFilter_();const rev=++revision;result=null;viewTools.hidden=true;reviewHost.replaceChildren();exportHost.replaceChildren();body.replaceChildren();body.hidden=true;footer.hidden=true;refresh.disabled=true;previousButton.disabled=next.disabled=true;status.textContent='Reading permitted source records…';
  try{
   const requested=query();pending.hidden=true;
   const data=await fetchPage(requested);
   if(!isCurrent()||operator!==session||rev!==revision)return;
   if(data?.target!==target||!Array.isArray(data.columns)||!Array.isArray(data.records))throw Error('Deploy the latest Main Dataverse Apps Script to enable the full record table.');
   result=data;loadedQuery=requested;pendingSearch();
   if(sort.options.length===1)for(const control of [sort,then])data.columns.forEach((c,i)=>control.add(new Option(c.label,String(i))));selection.clear();resetExport();
   if(register&&session.canManageRecords)reviewHost.replaceChildren(dvReview_(register,session,data,selection,()=>isCurrent()&&result===data,()=>{closeRegisterDashboard();openRegisterDashboard(register);}));viewTools.hidden=false;refresh.textContent='Search / Refresh';body.hidden=false;footer.hidden=false;paint();
   status.textContent=(data.scope?.partial?'Authorized partial scope. ':'Authorized source records. ')+data.records.length+' rows on this page; '+data.columns.length+' master fields. '+(data.scanLimited?'Scan paused at the safe limit. Next continues from the source cursor. ':'')+(data.warnings||[]).join(' ');
  }catch(e){if(isCurrent()&&operator===session&&rev===revision&&!handleExpired(e))status.textContent=e.message||'Record table unavailable.';}
  finally{if(isCurrent()&&rev===revision)refresh.disabled=false;}
 }
 function resetAndLoad(){cursor=null;previous=[];load();}
 function paintChips(){
  chips.replaceChildren();if(!result)return;
  for(const [id,set] of filterState){const title=result.columns.find(c=>c.id===id)?.label||id;chips.append(mdButton_(title+' · '+set.size+' selected ×',()=>{filterState.delete(id);resetAndLoad();},'md-chip'));}
  if(filterState.size)chips.append(mdButton_('Clear column filters',()=>{filterState.clear();resetAndLoad();}));
 }
 async function recordEdit(record,button){
  if(mode!=='live'||!record.editable||!session.canManageRecords||!isCurrent()||operator!==session||saving||restoringDraft)return;
  const register=schema.registers.find(r=>r.tab===record.tab);
  if(!register||register.sensitive||!record.receipt||!['all','own'].includes(session.permissions?.[record.tab]?.read))return;
  button.disabled=true;
  try{
   const response=await callRegisterBackend(record.tab,'openAdminEdit',session,record.tab,record.receipt);
   if(!isCurrent()||operator!==session||saving||restoringDraft)return;
   if(!response||response.tab!==record.tab||response.error)throw Error(response?.error||'The original record could not be opened for editing.');
   closeMasterRecordFilter_();if(typeof closeRegisterDashboard==='function')closeRegisterDashboard();await renderRegister(register,false,response);
  }catch(e){if(isCurrent()&&operator===session&&!handleExpired(e))status.textContent=e.message||'Could not open this source record for editing.';}
  finally{button.disabled=false;}
 }
 function openColumnFilter(column,index){
  if(!result)return;closeMasterRecordFilter_();
  const dialog=node('dialog','','panel md-popup md-column-filter'),title=node('h2',column.label);masterRecordsDialog=dialog;
  const header=node('div','','records-dialog-header');header.append(title,mdButton_('Close',()=>dialog.close(),'button'));
  const selected=new Set(filterState.get(column.id)||[]),sample=new Set(result.records.map(r=>String(r.values[index]??'')).filter(v=>v.length<=5000)),all=new Set([...sample,...selected]);
  const filterSearch=node('input');filterSearch.type='search';filterSearch.placeholder='Find a displayed value';filterSearch.autocomplete='off';filterSearch.spellcheck=false;
  const typed=node('input');typed.type='text';typed.maxLength=200;typed.autocomplete='off';typed.placeholder='Enter an exact value (empty = blank)';typed.spellcheck=false;
  const note=node('p','The choices are values on this page. Add an exact value to filter all matching source records; select multiple values. Blank and Not applicable are different.','md-caption');
  const list=node('div','','md-options'),allCheck=node('input');allCheck.type='checkbox';const allLabel=node('label','','md-check');allLabel.append(allCheck,node('span','Select all shown choices'));
  let visible=[];
  function paint(){const term=filterSearch.value.toLowerCase();visible=[...all].filter(v=>v.toLowerCase().includes(term)).sort((a,b)=>a.localeCompare(b));list.replaceChildren();
   for(const value of visible){const c=node('input');c.type='checkbox';c.checked=selected.has(value);c.onchange=()=>{if(c.checked)selected.add(value);else selected.delete(value);check();};const l=node('label','','md-check');l.append(c,node('span',value===''?'(Blank)':value));list.append(l);}check();}
  function check(){const n=visible.filter(v=>selected.has(v)).length;allCheck.checked=visible.length>0&&n===visible.length;allCheck.indeterminate=n>0&&n<visible.length;allCheck.disabled=!visible.length;}
  allCheck.onchange=()=>{visible.forEach(v=>allCheck.checked?selected.add(v):selected.delete(v));paint();};filterSearch.oninput=paint;
  const add=mdButton_('Add exact value',()=>{const value=typed.value;if(value.length>200)return;all.add(value);selected.add(value);typed.value='';paint();});
  const addRow=node('div','','md-actions');addRow.append(typed,add);
  const actions=node('div','','md-actions'),err=node('p','','md-caption');
  actions.append(mdButton_('Apply to all records',()=>{if(selected.size>50){err.textContent='Select up to 50 exact values for one column.';return;}if(!filterState.has(column.id)&&selected.size&&filterState.size>=30){err.textContent='Clear one column filter before adding another.';return;}if(selected.size)filterState.set(column.id,new Set(selected));else filterState.delete(column.id);dialog.close();resetAndLoad();},'button primary'),mdButton_('Clear this filter',()=>{filterState.delete(column.id);dialog.close();resetAndLoad();}),mdButton_('Cancel',()=>dialog.close()));
  dialog.append(header,note,filterSearch,allLabel,list,addRow,err,actions);document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();if(masterRecordsDialog===dialog)masterRecordsDialog=null;},{once:true});dialog.showModal();paint();filterSearch.focus({preventScroll:true});
 }
 function details(record){
  if(!result||!isCurrent()||operator!==session)return;
  closeMasterRecordFilter_();const dialog=node('dialog','','panel md-popup md-column-filter');masterRecordsDialog=dialog;
  const header=node('div','','records-dialog-header');header.append(node('h2','Record details · '+record.code),mdButton_('Close',()=>dialog.close(),'button'));dialog.append(header);
  const list=node('dl','','dashboard-record-details');result.columns.forEach((c,i)=>{list.append(node('dt',c.label),node('dd',String(record.values[i]??'')));});dialog.append(list);
  document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();if(masterRecordsDialog===dialog)masterRecordsDialog=null;},{once:true});dialog.showModal();
 }
 function resetExport(){
  exportHost.replaceChildren();if(!result||!session.canManageRecords||register&&session.permissions?.[register.tab]?.read!=='all')return;
  const panel=mdCard_('Record Export Centre','Restricted clinical data. Raw downloads require an owner-approved administrator. Use the minimum necessary fields; confidential GBV/MHPSS are never included.');
  const format=dashboardExportSelect_(),scope=mdSelect_([['filtered','All filtered source records'],['full','All dates · report exclusions omitted'],['current','Current page'],['selected','Selected records on current page']],'filtered'),columns=mdSelect_([['all','All fields'],['visible','Visible fields only']],'all');
  const confirmation=node('input');confirmation.type='checkbox';const acknowledge=node('label','','md-check');acknowledge.append(confirmation,node('span','I am authorized to download and securely handle these restricted records.'));
  const info=node('p','','md-caption');info.setAttribute('role','status');
  let continuation=null,part=1,plan=null,exporting=false;
  const reset=()=>{continuation=null;part=1;plan=null;button.textContent='Download records';info.textContent='';};
  const button=mdButton_('Download records',async()=>{
   if(!result||!isCurrent()||operator!==session||!confirmation.checked||exporting)return;
   if(plan&&plan.epoch!==exportEpoch){reset();info.textContent='View changed. Restart the export from part one.';return;}
   const epoch=exportEpoch;
   const cancel=mdButton_('Cancel export',()=>{exportEpoch++;cancel.disabled=true;info.textContent='Stopping after this request…';});
   button.after(cancel);
   const source=result,rev=revision;exporting=true;button.disabled=true;format.disabled=scope.disabled=columns.disabled=true;info.textContent='Preparing authorized export…';
   const current=()=>isCurrent()&&operator===session&&revision===rev&&result===source&&pending.hidden&&epoch===exportEpoch&&confirmation.checked;
   try{
    if(!plan){
     const single=['current','selected'].includes(scope.value),selected=scope.value==='selected'?[...selection]:scope.value==='current'?source.records.map(r=>r.code+'|'+r.receipt):null;
     if(selected&&new Set(selected).size!==selected.length)throw Error('Repeated receipt on this page. Resolve duplicates before exporting a selection.');
     if(selected&&!selected.length)throw Error('Select at least one record using the table checkboxes.');
     const indices=columns.value==='visible'?fieldWindow().map(c=>c.index):source.columns.map((c,i)=>i);
     if(!indices.length)throw Error('Select at least one field.');
     plan={epoch,format:format.value,scope:scope.value,columns:indices.map(i=>source.columns[i]),indices,single,selected,query:{...loadedQuery,cursor:null,pageSize:single?loadedQuery.pageSize:50}};
     continuation=single?loadedQuery.cursor:null;
    }
    let pages=0;
    const loadPage=async cursor=>{info.textContent='Part '+part+' · Reading page '+(++pages)+'…';const page=await callBackend('dashboardExportRecords',session.token,register?'register':'master',target,plan.scope,plan.format,{...plan.query,cursor});
     if(!page.exportScope||plan.stamp&&plan.stamp!==page.exportScope)throw Error('Export permissions changed. Reload and check the backend version.');
     plan.stamp=page.exportScope;return page;
    };
    const batch=await dashboardCollectExport_(loadPage,continuation,source.columns,plan.indices,{single:plan.single,selected:plan.selected,current});
    if(!current()||!confirmation.checked)return;
    cancel.remove();info.textContent='Encoding '+batch.rows.length+' records…';
    await dvJob_(()=>current()&&confirmation.checked,button,()=>callBackend('dashboardExportConfirm',session.token,plan.stamp),plan.format,plan.columns,batch.rows,dashboardFileName_(register?.formNumber||target)+'-records-'+plan.scope+'-part-'+String(part).padStart(3,'0'),{kind:'authorized clinical records',scope:plan.scope,target,part,hasMore:Boolean(batch.next),filters:plan.scope==='full'?{}:dvExportMetadata_(plan.query),ordinaryOnly:true});
    if(!current()||!confirmation.checked)return;info.textContent='Part '+part+' prepared · '+batch.rows.length+' records.'+(batch.next?' More source pages remain; download the next part.':' Export completed.');
    continuation=batch.next;if(continuation){part++;button.textContent='Download next part';}else{plan=null;part=1;button.textContent='Download records';}
   }catch(e){if(current()&&!handleExpired(e)){info.textContent=e.message||'Export unavailable.';plan=null;part=1;continuation=null;button.textContent='Download records';}}
   finally{
    cancel.remove();
    if(epoch!==exportEpoch&&result===source){reset();info.textContent='Export stopped. Check the selection before restarting.';}
    exporting=false;button.disabled=!confirmation.checked;format.disabled=scope.disabled=columns.disabled=false;}
  },'button primary');
  for(const control of [format,scope,columns])control.onchange=()=>{if(!exporting)reset();};
  confirmation.onchange=()=>{if(!confirmation.checked)exportEpoch++;button.disabled=!confirmation.checked||exporting;};button.disabled=true;
  const tools=node('div','','md-actions');tools.append(mdField_('Format',format),mdField_('Scope',scope),mdField_('Fields',columns),button);panel.append(tools,acknowledge,info);exportHost.append(panel);
 }
 function visibleColumns(){
  const term=colSearch.value.trim().toLowerCase();const byId=new Map(result.columns.map((c,i)=>[c.id,{...c,index:i}]));
  return [...new Set([...layout.first,...byId.keys()])].map(id=>byId.get(id)).filter(c=>c&&!layout.hidden.has(c.id)).filter(c=>!term||c.label.toLowerCase().includes(term)||c.id.toLowerCase().includes(term)||['@form','@service','@key','@receipt'].includes(c.id));
 }
 function fieldWindow(){
  const cols=visibleColumns(),size=Number(windowSize.value);
  if(!size||fieldStart<0||fieldStart>=cols.length)fieldStart=0;
  const end=size?Math.min(fieldStart+size,cols.length):cols.length;
  fieldRange.textContent=cols.length?(fieldStart+1)+'–'+end+' / '+cols.length:'0';
  left.disabled=!fieldStart;right.disabled=end>=cols.length;
  return size?cols.slice(fieldStart,end):cols;
 }
 function paint(){
  if(!result)return;exportEpoch++;paintChips();body.replaceChildren();const shown=fieldWindow();
  columnCount=shown.length;const table=node('table','','md-record-table'),th=table.createTHead().insertRow(),action=node('th','Record');action.className='md-record-action';th.append(action);
  const selectPage=node('input'),checks=[],pageKeys=new Set(result.records.map(r=>r.code+'|'+r.receipt));
  selectPage.type='checkbox';selectPage.setAttribute('aria-label','Select all records on this page');
  selectPage.disabled=!pageKeys.size||pageKeys.size!==result.records.length;
  function countSelection(){
   selectedCount.textContent=selection.size+' / '+result.records.length+' selected';
   selectPage.checked=pageKeys.size>0&&selection.size===pageKeys.size;
   selectPage.indeterminate=selection.size>0&&!selectPage.checked;
  }
  selectPage.onchange=()=>{exportEpoch++;selection.clear();if(selectPage.checked)for(const key of pageKeys)selection.add(key);for(const c of checks)c.checked=selectPage.checked;countSelection();};
  action.prepend(selectPage);countSelection();
  for(const c of shown){const head=node('th'),btn=mdButton_(c.label+(filterState.has(c.id)?' · '+filterState.get(c.id).size:' ▾'),()=>openColumnFilter(c,c.index));btn.title='Filter '+c.label;head.style.resize='horizontal';head.style.overflow='auto';head.append(btn);th.append(head);}
  const tbody=table.createTBody(),fragment=document.createDocumentFragment();
  const ordered=keys().length?dvOrder_([...result.records],keys(),direction.value==='desc',r=>r.values):result.records;
  for(const record of ordered){const tr=node('tr'),first=node('td','','md-record-action'),key=record.code+'|'+record.receipt;const choose=node('input');choose.type='checkbox';choose.checked=selection.has(key);choose.setAttribute('aria-label','Select record '+record.receipt);checks.push(choose);choose.disabled=selectPage.disabled;choose.onchange=()=>{exportEpoch++;if(choose.checked)selection.add(key);else selection.delete(key);countSelection();};first.append(choose,node('strong',record.code),mdButton_('View',()=>details(record),'button'));if(record.editable&&session.canManageRecords){const edit=mdButton_('Edit',()=>recordEdit(record,edit),'button');edit.title='Edit original source record';first.append(edit);}else first.append(node('small','Read only','md-caption'));tr.append(first);
   for(const c of shown){const td=node('td'),value=record.values[c.index];td.append(node('div',String(value??''),'md-cell-text'));tr.append(td);}fragment.append(tr);}
  tbody.append(fragment);if(!result.records.length){const tr=tbody.insertRow(),td=tr.insertCell();td.colSpan=Math.max(1,shown.length+1);td.textContent='No matching records on this page.';}
  body.append(table);pageLabel.textContent='Page '+(previous.length+1)+' · '+result.records.length+' records · '+columnCount+' / '+result.columns.length+' fields visible';
  previousButton.disabled=!previous.length;next.disabled=!result.next;
 }
 return card;
}

