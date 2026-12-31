'use strict';
const $=id=>document.getElementById(id);
const fields={id:'Staff ID',name:'Name',designation:'Designation',location:'Posting location',award:'Award / programme',joining:'Joining date',mobile:'Mobile',email:'Email',status:'Staff Status',resignation:'Resignation date'};
const standard=['id','name','designation','location','award'];
const number=new Intl.NumberFormat();
const collate=new Intl.Collator(undefined,{sensitivity:'base',numeric:true});
const filters=$('filters');
const staffUpdates=typeof BroadcastChannel==='function'?new BroadcastChannel('phd-staff-directory'):null;
let account, endpoint, records=[], visible=[], page=1, canEdit=false, employmentFields=false, canRemove=false, editing, editingField, chartRows=[], pivotData, pivotRecordIds, exportingSheet=false, saving=false;
const node=(tag,value)=>{const el=document.createElement(tag);if(value!==undefined)el.textContent=value;return el;};
const columns=()=>[...standard,...(employmentFields?['status']:[]),...(canEdit?['joining','mobile','email',...(employmentFields?['resignation']:[])]:[])];
const fieldValue=(row,key)=>{
 const value=String(row[key]??'').trim();
 return key==='location'&&isCoxCity(value)?"Cox's Bazar":value;
};
const credentials=()=>JSON.parse(sessionStorage.getItem('phd.dataverse.staff-session')||'null');

async function api(action,input){
 const session=credentials();
 if(!session||session.token!==account.token||session.expires<=Date.now())throw Error('Sign in to Dataverse again.');
 const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},credentials:'omit',
  referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(30000),
  body:JSON.stringify({action:'staffDirectory',args:[session.token,action,input]})});
 const result=await response.json();
 if(!result.ok)throw Error(result.error||'The staff database is unavailable.');
 return result.data;
}

function columnHeader(key){
 const cell=node('th');cell.scope='col';cell.append(filterButton(key));return cell;
}

function render(){
 const term=filterText(filters.elements.search.value),activeFilters=[...filterValues],searchColumns=columns();
 visible=records.filter(row=>activeFilters.every(([key,values])=>values.has(fieldValue(row,key)))&&
  (!term||searchColumns.some(key=>filterText(row[key]||'').includes(term))));
 renderStaffOverview();
 renderStaffInsights();
 const key=$('category').value, groups=new Map();
 for(const row of visible){const value=fieldValue(row,key);groups.set(value,(groups.get(value)||0)+1);}
 chartRows=[...groups].sort((a,b)=>compareStaffGroups(key,a,b));
 const chartMax=chartRows.reduce((max,[,count])=>Math.max(max,count),1);
 $('chart').replaceChildren();
 for(const [index,[value,count]] of chartRows.entries()){
  const label=node('span',value||'Unspecified'), track=node('span'),fill=node('i'),button=node('button');
  track.className='bar';track.setAttribute('aria-hidden','true');fill.style.width=count/chartMax*100+'%';
  track.append(fill);button.append(label,track,node('strong',number.format(count)));
  button.type='button';button.className='staff-chart-row';button.setAttribute('aria-pressed',String(filterValues.get(key)?.has(value)===true));
  button.style.setProperty('--motion-order',Math.min(index,10));
  button.onclick=()=>selectStaffFilters([[key,value]]);
  $('chart').append(button);
 }
 if(!chartRows.length)$('chart').append(node('p','No matching staff records.'));
 $('png').disabled=!visible.length;
 renderPivot();
 renderRecords();
}

const displayedRecords=()=>pivotRecordIds?visible.filter(row=>pivotRecordIds.has(row.id)):visible;

function renderRecords(){
 const matching=displayedRecords();
 $('clear-pivot-records').hidden=!pivotRecordIds;
 const size=Number($('size').value),pages=Math.max(1,Math.ceil(matching.length/size));
 page=Math.min(page,pages);
 const start=(page-1)*size, table=$('records'),header=node('tr'),visibleColumns=columns();
 for(const key of visibleColumns)header.append(columnHeader(key));
 table.tHead.replaceChildren(header);
 table.tBodies[0].replaceChildren(...matching.slice(start,start+size).map((row,index)=>{
  const tr=node('tr');tr.style.setProperty('--motion-order',Math.min(index,10));
  for(const key of visibleColumns){
   const cell=node('td');
   if(key==='status')cell.dataset.staffStatus=row.status;
   if(key==='id'){
    const button=node('button',row.id);
    button.type='button';button.className='editable-cell';
    button.setAttribute('aria-label','View staff record '+row.id+' for '+row.name);
    button.onclick=()=>openRecord(row);cell.append(button);
   }else if(canEdit){
    const button=node('button',row[key]||'—');
    button.type='button';button.className='editable-cell';
    button.setAttribute('aria-label','Edit '+fields[key]+' for '+row.name);
    button.onclick=()=>openRecord(row,key);cell.append(button);
   }else if(key==='name'){
    const button=node('button',row[key]);button.type='button';
    button.onclick=()=>openRecord(row);cell.append(button);
   }else cell.textContent=row[key]||'—';
   tr.append(cell);
  }
  return tr;
 }));
 $('range').textContent=matching.length?`${start+1}–${Math.min(start+size,matching.length)} of ${matching.length} · Page ${page} of ${pages}`:'No matching records. Review the active filters above.';
 $('prev').disabled=page<=1;$('next').disabled=page>=pages;
 refreshFilterLabels();rememberStaffView();
}

const staffChoiceFields=new Set(['designation','location','award']);

function staffChoiceField(key,current){
 const title=fields[key],required=key!=='award';
 const values=new Set(records.map(row=>fieldValue(row,key)).filter(Boolean));
 if(current)values.add(current);
 const sorted=[...values].sort(key==='designation'?compareStaffDesignations:collate.compare);
 const options=sorted.map((label,index)=>({label,value:String(index)}));
 const row=node('div'),label=node('label','Search '+title.toLowerCase()),search=node('input');
 const selectLabel=node('label',title+(required?' (required)':''));
 const status=node('small'),results=node('div'),select=node('select');
 const otherLabel=node('label','Enter new '+title.toLowerCase()),other=node('input'),value=node('input');
 row.className='staff-choice-field';
 search.type='search';search.autocomplete='off';search.placeholder='Type to search';
 search.spellcheck=false;
 label.append(search);
 status.className='search-status';status.setAttribute('role','status');
 results.className='search-matches';results.setAttribute('role','group');
 results.setAttribute('aria-label','Suggestions for '+title);
 select.required=required;
 select.append(new Option('Select '+title.toLowerCase(),''),...options.map(option=>new Option(expandDataverseAbbreviations(option.label),option.value)),new Option('Other','other'));
 select.value=options.find(option=>option.label===current)?.value??'';
 selectLabel.append(select);
 other.type='text';other.maxLength=300;otherLabel.append(other);
 value.type='hidden';value.name=key;
 const sync=()=>{
  const custom=select.value==='other';
  otherLabel.hidden=!custom;other.disabled=!custom;other.required=custom;
  value.value=custom?other.value.trim():select.value?options[Number(select.value)].label:'';
  other.setCustomValidity(custom&&!value.value?'Enter a value.':'');
 };
 select.addEventListener('input',sync);
 select.addEventListener('change',()=>{sync();if(select.value==='other')other.focus();});
 other.addEventListener('input',sync);
 connectChoiceSearch({search,select,status,results,options:options.map(o=>({...o,label:expandDataverseAbbreviations(o.label)}))});
 sync();
 row.append(label,status,results,selectLabel,otherLabel,value);
 if(['designation','award'].includes(key))addWritingAssist(other,key==='designation'?'designation':'programme',otherLabel,'afterend');
 return row;
}

const staffFormEntrance=formEntrance($('staff-form-entrance'),$('staff-form-enter'),()=>{
 if(canEdit)openRecord();
},{escapeToEnter:false});

function openStaffEnrollment(){
 if(canEdit)staffFormEntrance.show('Staff Database Form');
}

function openRecord(row,key){
 editing=row;
 editingField=key;
 $('staff-form-brand').hidden=!!key;
 $('dialog-title').textContent=key?'Edit '+fields[key]+' · '+row.name:row?.name||'Enroll staff member';
 $('edit-status').textContent='';
 $('fields').replaceChildren();
 const editFields=editingField
  ? (['status','resignation'].includes(editingField)?['status','resignation']:[editingField])
  : columns().filter(key=>key!=='id'||row);
 for(const key of editFields){
  if(key==='status'&&canEdit){
   const label=node('label',expandDataverseAbbreviations(fields[key])),select=node('select');
   select.name=key;
   select.append(new Option('Current','Current'),new Option('Passed','Passed'));
   select.value=row?.status||'Current';
   label.append(select);$('fields').append(label);continue;
  }
  if(canEdit&&staffChoiceFields.has(key)){
   $('fields').append(staffChoiceField(key,row?.[key]||''));
   continue;
  }
  const label=node('label',expandDataverseAbbreviations(fields[key])),input=node('input');
  input.name=key;input.value=row?.[key]||'';input.maxLength=300;
  if(key==='status')input.dataset.staffStatus=input.value;
  if(key==='joining'||key==='resignation')input.type='date';
  input.required=['name','designation','location'].includes(key);
  input.readOnly=!canEdit||key==='id';
  label.append(input);$('fields').append(label);
 }
 $('save').hidden=!canEdit;
 $('remove-staff').hidden=!row||!canRemove;
 $('detail').showModal();
 if(editingField)$('fields').querySelector('[name="'+editingField+'"]')?.focus();
}

async function load(){
 $('status').textContent='Loading staff records…';
 try{
  const result=await api('list');records=[...result.rows].sort(compareStaffRecords);canEdit=result.canEdit;
  employmentFields=result.employmentFields===true;canRemove=result.canRemove===true;
  $('workspace').hidden=false;$('enrol').hidden=!canEdit;
  $('connection-panel').hidden=!account.canManageRecords;
  for(const key of filterValues.keys())if(!columns().includes(key))filterValues.delete(key);
  updatePivotOptions();mountFilters();render();startStaffNavigation();$('status').textContent='';
 }catch(error){$('workspace').hidden=true;$('connection-panel').hidden=!account.canManageRecords;$('status').textContent=error.message;}
}

$('editor').onsubmit=async event=>{
 event.preventDefault();
 if(!canEdit||saving)return;
 saving=true;$('save').disabled=true;$('cancel').disabled=true;
 $('edit-status').textContent='Saving…';
 try{
  const changes=Object.fromEntries(new FormData(event.currentTarget));
  const result=await api('save',{...editing,...changes,id:editing?.id,revision:editing?.revision,changes});
  $('detail').close();
  if(result.record){
   records=[...records.filter(row=>row.id!==result.record.id),result.record].sort(compareStaffRecords);
   render();
  }else await load();
  if(!$('workspace').hidden)$('status').textContent='Updated staff information saved to Google Sheets.';
  staffUpdates?.postMessage('saved');
 }catch(error){$('edit-status').textContent=error.message;}
 finally{saving=false;$('save').disabled=false;$('cancel').disabled=false;}
};
$('remove-staff').onclick=()=>{
 if(!canRemove||!editing||saving)return;
 $('remove-staff-message').textContent='Permanently remove the entire record for '+editing.name+' ('+editing.id+') from Google Sheets?';
 $('remove-staff-status').textContent='';
 $('remove-staff-confirmation').showModal();
};
$('remove-staff-confirmation').oncancel=event=>{if(saving)event.preventDefault();};
$('remove-staff-cancel').onclick=()=>$('remove-staff-confirmation').close();
$('remove-staff-form').onsubmit=async event=>{
 event.preventDefault();
 if(!canRemove||!editing||saving)return;
 const target=editing;
 saving=true;$('remove-staff-submit').disabled=true;$('remove-staff-cancel').disabled=true;
 try{
  await api('remove',{id:target.id,revision:target.revision});
  $('remove-staff-confirmation').close();$('detail').close();
  records=records.filter(row=>row.id!==target.id);
  render();$('status').textContent='Staff record removed.';
  staffUpdates?.postMessage('saved');
 }catch(error){$('remove-staff-status').textContent=error.message;}
 finally{saving=false;$('remove-staff-submit').disabled=false;$('remove-staff-cancel').disabled=false;}
};
if(staffUpdates)staffUpdates.onmessage=event=>{
 const session=credentials();
 if(event.data==='saved'&&account&&session?.token===account.token&&session.expires>Date.now()&&
    !$('detail').open&&!$('workspace').hidden)load();
};
$('detail').oncancel=event=>{if(saving)event.preventDefault();};
$('cancel').onclick=()=>$('detail').close();
$('connection').onsubmit=async event=>{
 event.preventDefault();
 try{await api('connect',event.currentTarget.elements.spreadsheet.value);await load();}
 catch(error){$('status').textContent=error.message;}
};
$('reload').onclick=load;$('enrol').onclick=openStaffEnrollment;
filters.onsubmit=event=>{event.preventDefault();commitStaffView();};
filters.oninput=()=>{page=1;render();rememberStaffView(250);};
filters.onreset=event=>{
 event.preventDefault();
 clearStaffFilters();updateFilteredStaff();
};
$('category').onchange=()=>{mountFilters();render();};$('size').onchange=()=>{page=1;renderRecords();};
$('prev').onclick=()=>{page--;renderRecords();};$('next').onclick=()=>{page++;renderRecords();};
$('clear-pivot-records').onclick=()=>{pivotRecordIds=undefined;page=1;renderRecords();syncDownload();$('records').parentElement.focus();};

$('pivot-export').onclick=()=>{
 $('download-scope').value='pivot';syncDownload();
 const menu=$('download-scope').closest('details');menu.open=true;
 menu.scrollIntoView({block:'nearest'});$('download-format').focus({preventScroll:true});
};

function download(blob,name){
 const url=URL.createObjectURL(blob),link=node('a');
 link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}

function syncDownload(){
 const scope=$('download-scope').value;
 $('download-data').disabled=exportingSheet||!(scope==='all'?records.length:scope==='pivot'?pivotData?.included:displayedRecords().length);
}

$('download-scope').onchange=$('download-format').onchange=syncDownload;
$('download-data').onclick=async()=>{
 const scope=$('download-scope').value,format=$('download-format').value;
 const selection=scope==='all'?records:displayedRecords();
 const data=scope==='pivot'?pivotData:{
  headers:columns().map(key=>fields[key]),rows:selection.map(row=>columns().map(key=>row[key]||''))
 };
 const suffix={all:'Full',filtered:'Filtered',pivot:'Pivot'}[scope];
 const name='PHD Staff Database - '+suffix;
 try{
  if(format==='excel'){
   downloadSimpleWorkbook(data.headers,data.rows,scope==='pivot'?'Pivot Summary':'Staff Records',name+'.xlsx');
  }else if(format==='csv'){
   const quote=value=>typeof value==='number'?String(value):
    '"'+(/^[=+\-@\t\r\n]/.test(value)?"'"+value:value).replaceAll('"','""')+'"';
   const csv=[data.headers,...data.rows].map(row=>row.map(quote).join(',')).join('\r\n');
   download(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}),name+'.csv');
  }else if(format==='python'){
   // The keys match the arguments to pandas.DataFrame.
   download(new Blob([JSON.stringify({columns:data.headers,data:data.rows})],{type:'application/json'}),name+'.json');
  }else if(format==='r'){
   // Embed escaped literals so the script can be sourced without a separate CSV file.
   const colNames=data.headers.map(value=>JSON.stringify(value));
   const vectors=data.headers.map((_,index)=>{
    const column=data.rows.map(row=>row[index]);
    return '  c('+column.map(value=>JSON.stringify(value)).join(', ')+')';
   });
   const script='staff_data <- setNames(data.frame(\n'+vectors.join(',\n')+
    ',\n  check.names = FALSE, stringsAsFactors = FALSE\n), c('+colNames.join(', ')+'))\n';
   download(new Blob([script],{type:'text/plain;charset=utf-8'}),name+'.R');
  }else if(format==='google'){
   exportingSheet=true;syncDownload();
   const {url}=await api('exportSheet',scope==='pivot'?{ids:pivotRecords().map(row=>row.id),settings:readPivotSettings()}:selection.map(row=>row.id));
   const link=node('a','Open your exported Google Sheet');link.href=url;link.target='_blank';link.rel='noopener';
   $('export-status').replaceChildren(link);
  }
 }catch(error){
  $('export-status').textContent=error.message;
  if(format==='google'&&scope==='pivot'){
   const fallback=node('button','Download for Google Sheets import');
   fallback.type='button';
   fallback.onclick=()=>downloadSimpleWorkbook(data.headers,data.rows,'Pivot Summary',name+'.xlsx');
   $('export-status').append(' ',fallback);
  }
 }
 finally{exportingSheet=false;syncDownload();}
};
$('png').onclick=()=>{
 const canvas=node('canvas');canvas.width=1200;canvas.height=90+chartRows.length*37;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.fillStyle='#102c44';ctx.font='bold 24px sans-serif';ctx.fillText('PHD Staff Database · '+fields[$('category').value],24,40);
 ctx.font='16px sans-serif';
 const chartMax=chartRows.reduce((max,[,count])=>Math.max(max,count),1);
 chartRows.forEach(([label,count],index)=>{
  const y=72+index*37,length=640*count/chartMax;
  ctx.fillStyle='#102c44';ctx.fillText(label||'Unspecified',24,y+13,420);
  ctx.fillStyle='#0a8196';ctx.fillRect(465,y,length,17);
  ctx.fillStyle='#102c44';ctx.fillText(number.format(count),480+length,y+13);
 });
 canvas.toBlob(blob=>{if(blob)download(blob,'PHD Staff Database chart.png');});
};
(async()=>{
 try{
  account=credentials();
  if(!account||account.expires<=Date.now())throw Error('Sign in through Dataverse to view the staff database.');
  const config=await fetch('../deployment.json',{cache:'no-store'});
  endpoint=(await config.json()).appsScriptUrl;
  if(!/^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?macros\/s\/[\w-]+\/exec$/.test(endpoint||''))throw Error('Dataverse deployment is not configured.');
  await load();
  if(new URLSearchParams(location.search).get('view')==='enrol')openStaffEnrollment();
 }catch(error){$('status').textContent=error.message;}
})();
