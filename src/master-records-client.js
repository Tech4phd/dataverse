// Authorized, paginated full-field record table. No client-side storage,
// identifier export, confidential master joins, or direct Sheet editing.
let masterRecordsDialog=null;
function closeMasterRecordFilter_(){
 if(masterRecordsDialog?.open)masterRecordsDialog.close();
 masterRecordsDialog?.remove();masterRecordsDialog=null;
}
function masterRecordWorkspace_(target,input,session,isCurrent,mode,authorized){
 const card=mdCard_('Saved Clinical Records','All applicable register fields in the same master column union. Data come from authorized original records; edits use the existing validated source workflow.');
 card.classList.add('md-record-card');
 if(target==='T5'){
  card.append(node('p','Identifiable confidential records must remain in their restricted register. The master dashboard shows protected aggregates only.','md-caption'));
  if(session.canManageRecords)for(const code of ['CR-016','CR-040'])if(authorized.some(x=>x.value===code))card.append(mdButton_('Open '+code+' restricted workspace ↗',()=>mdOpenRegister_(code,session),'button'));
  return card;
 }
 if(mode==='demo'){card.append(node('p','Demo dashboard counts are synthetic. The full record table is available only in Live mode; no patient records are fetched in Demo mode.','md-caption'));return card;}
 const tool=node('div','','md-record-tools'),search=node('input'),pageSize=mdSelect_([['20','20'],['35','35'],['50','50']],'20'),colSearch=node('input');
 search.type='search';search.placeholder='Search across authorized record fields';search.autocomplete='off';search.spellcheck=false;search.maxLength=150;
 colSearch.type='search';colSearch.placeholder='Find a column by field title';colSearch.autocomplete='off';colSearch.spellcheck=false;
 const refresh=mdButton_('Load record table',()=>{cursor=null;previous=[];load();},'button primary'),form=node('form','','md-record-tools');form.append(mdField_('Record search',search),mdField_('Rows per page',pageSize),refresh);
 card.append(form);const viewTools=node('div','','md-record-tools');viewTools.hidden=true;viewTools.append(mdField_('Visible field titles (display only)',colSearch),mdButton_('Show all fields',()=>{colSearch.value='';paint();}));card.append(viewTools);
 const status=node('p','Load the table to view permitted saved records.','md-caption');status.setAttribute('role','status');
 const chips=node('div','','md-chips'),body=node('div','','md-record-scroll'),footer=node('div','','md-table-actions');body.tabIndex=0;body.setAttribute('aria-label','Horizontally scrollable full clinical record table');body.hidden=true;
 card.append(status,chips,body,footer);
 let result=null,cursor=null,previous=[],revision=0,filterState=new Map(),columnCount=0;
 const query=()=>({...input,search:search.value.trim(),columnFilters:Object.fromEntries([...filterState].map(([id,values])=>[id,[...values]])),cursor,pageSize:Number(pageSize.value)});
 const previousButton=mdButton_('Previous',()=>{if(previous.length){cursor=previous.pop();load();}}),next=mdButton_('Next',()=>{if(result?.next){previous.push(cursor);cursor=result.next;load();}}),pageLabel=node('span','','md-caption');
 footer.append(pageLabel,previousButton,next);footer.hidden=true;
 form.onsubmit=e=>{e.preventDefault();cursor=null;previous=[];load();};pageSize.onchange=()=>{if(result){cursor=null;previous=[];load();}};
 colSearch.oninput=()=>{if(result)paint();};
 async function load(){
  if(!isCurrent()||operator!==session)return;
  closeMasterRecordFilter_();const rev=++revision;result=null;body.replaceChildren();body.hidden=true;footer.hidden=true;refresh.disabled=true;previousButton.disabled=next.disabled=true;status.textContent='Reading permitted source records…';
  try{
   const data=await callBackend('masterTrackerRecords',session.token,target,query());
   if(!isCurrent()||operator!==session||rev!==revision)return;
   if(data?.target!==target||!Array.isArray(data.columns)||!Array.isArray(data.records))throw Error('Deploy the latest Main Dataverse Apps Script to enable the full record table.');
   result=data;viewTools.hidden=false;refresh.textContent='Search / Refresh';body.hidden=false;footer.hidden=false;paint();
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
   closeMasterRecordFilter_();await renderRegister(register,false,response);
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
 function paint(){
  if(!result)return;paintChips();body.replaceChildren();const term=colSearch.value.trim().toLowerCase();
  const shown=result.columns.map((c,i)=>({...c,index:i})).filter(c=>!term||c.label.toLowerCase().includes(term)||c.id.toLowerCase().includes(term)||['@form','@service','@key'].includes(c.id));
  columnCount=shown.length;const table=node('table','','md-record-table'),th=table.createTHead().insertRow(),action=node('th','Record');action.className='md-record-action';th.append(action);
  for(const c of shown){const head=node('th'),btn=mdButton_(c.label+(filterState.has(c.id)?' · '+filterState.get(c.id).size:' ▾'),()=>openColumnFilter(c,c.index));btn.title='Filter '+c.label;head.append(btn);th.append(head);}
  const tbody=table.createTBody(),fragment=document.createDocumentFragment();
  for(const record of result.records){const tr=node('tr'),first=node('td','','md-record-action');first.append(node('strong',record.code));if(record.editable&&session.canManageRecords){const edit=mdButton_('Edit',()=>recordEdit(record,edit),'button');edit.title='Edit original source record';first.append(edit);}else first.append(node('small','Read only','md-caption'));tr.append(first);
   for(const c of shown){const td=node('td'),value=record.values[c.index];td.append(node('div',String(value??''),'md-cell-text'));tr.append(td);}fragment.append(tr);}
  tbody.append(fragment);if(!result.records.length){const tr=tbody.insertRow(),td=tr.insertCell();td.colSpan=Math.max(1,shown.length+1);td.textContent='No matching records on this page.';}
  body.append(table);pageLabel.textContent='Page '+(previous.length+1)+' · '+result.records.length+' records · '+columnCount+' / '+result.columns.length+' fields visible';
  previousButton.disabled=!previous.length;next.disabled=!result.next;
 }
 return card;
}
