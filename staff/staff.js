'use strict';
const $=id=>document.getElementById(id);
const fields={id:'Staff ID',name:'Name',designation:'Designation',location:'Posting location',award:'Award / programme',joining:'Joining date',mobile:'Mobile',email:'Email'};
const standard=['id','name','designation','location','award'];
const known=['designation','location','award'];
const number=new Intl.NumberFormat();
const collate=new Intl.Collator(undefined,{sensitivity:'base',numeric:true});
const filters=$('filters');
let account, endpoint, records=[], visible=[], page=1, canEdit=false, editing, editingField, chartRows=[], saving=false;
const node=(tag,value)=>{const el=document.createElement(tag);if(value!==undefined)el.textContent=value;return el;};
const columnFilters=new Map();
const columns=()=>canEdit?[...standard,'joining','mobile','email']:standard;
const credentials=()=>JSON.parse(sessionStorage.getItem('phd.dataverse.staff-session')||'null');

async function api(action,input){
 const session=credentials();
 if(!session||session.token!==account.token||session.expires<=Date.now())throw Error('Sign in to Dataverse again.');
 const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},credentials:'omit',
  body:JSON.stringify({action:'staffDirectory',args:[session.token,action,input]})});
 const result=await response.json();
 if(!result.ok)throw Error(result.error||'The staff database is unavailable.');
 return result.data;
}

function updateOptions(){
 for(const key of known){
  const select=filters.elements[key],old=select.value;
  const options=[...new Set(records.map(row=>row[key]).filter(Boolean))].sort(collate.compare);
  select.replaceChildren(new Option('All',''),...options.map(value=>new Option(value,value)));
  select.value=options.includes(old)?old:'';
 }
}

function columnHeader(key){
 const cell=node('th',fields[key]);cell.scope='col';
 const label=node('label');
 const name=node('span',fields[key]);name.className='column-filter-label';
 const select=node('select');select.setAttribute('aria-label','Filter by '+fields[key]);select.dataset.column=key;
 const values=[...new Set(records.map(row=>row[key]||''))].sort(collate.compare);
 select.append(new Option('All categories','all'),...values.map(value=>new Option(value||'Blank','value:'+value)));
 select.value=columnFilters.has(key)?'value:'+columnFilters.get(key):'all';
 select.onchange=()=>{
  if(select.value==='all')columnFilters.delete(key);
  else columnFilters.set(key,select.value.slice(6));
  page=1;render();
  $('records').querySelector('select[data-column="'+key+'"]').focus({preventScroll:true});
 };
 label.append(name,select);cell.append(label);
 return cell;
}

function render(){
 const selection=Object.fromEntries(new FormData(filters));
 const term=selection.search.toLowerCase().trim();
 visible=records.filter(row=>known.every(key=>!selection[key]||row[key]===selection[key])&&
  [...columnFilters].every(([key,value])=>(row[key]||'')===value)&&
  (!term||columns().some(key=>String(row[key]||'').toLowerCase().includes(term))));
 $('total').textContent=number.format(records.length);$('matching').textContent=number.format(visible.length);
 $('roles').textContent=number.format(new Set(visible.map(row=>row.designation).filter(Boolean)).size);
 const key=$('category').value, groups=new Map();
 for(const row of visible){const value=row[key]||'';groups.set(value,(groups.get(value)||0)+1);}
 chartRows=[...groups].sort((a,b)=>b[1]-a[1]||collate.compare(a[0],b[0]));
 $('chart').replaceChildren();
 for(const [value,count] of chartRows){
  const label=node('span',value||'Unspecified'), track=node('span'),fill=node('i'),button=node('button');
  track.className='bar';track.setAttribute('aria-hidden','true');fill.style.width=count/chartRows[0][1]*100+'%';
  track.append(fill);button.append(label,track,node('strong',number.format(count)));
  button.onclick=()=>{if(!value)return;filters.elements[key].value=value===selection[key]?'':value;page=1;render();};
  $('chart').append(button);
 }
 if(!chartRows.length)$('chart').append(node('p','No matching staff records.'));
 const size=Number($('size').value),pages=Math.max(1,Math.ceil(visible.length/size));
 page=Math.min(page,pages);
 const start=(page-1)*size, table=$('records'),header=node('tr');
 for(const key of columns())header.append(columnHeader(key));
 table.tHead.replaceChildren(header);
 table.tBodies[0].replaceChildren(...visible.slice(start,start+size).map(row=>{
  const tr=node('tr');
  for(const key of columns()){
   const cell=node('td');
   if(canEdit&&key!=='id'){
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
 $('range').textContent=visible.length?`${start+1}–${Math.min(start+size,visible.length)} of ${visible.length} · Page ${page} of ${pages}`:'No matching records';
 $('prev').disabled=page<=1;$('next').disabled=page>=pages;
 for(const id of ['excel','csv','google','png'])$(id).disabled=!visible.length;
}

function openRecord(row,key){
 editing=row;
 editingField=key;
 $('dialog-title').textContent=key?'Edit '+fields[key]+' · '+row.name:row?.name||'Enroll staff member';
 $('edit-status').textContent='';
 $('fields').replaceChildren();
 for(const key of editingField?[editingField]:columns().filter(key=>key!=='id'||row)){
  const label=node('label',fields[key]),input=node('input');
  input.name=key;input.value=row?.[key]||'';input.maxLength=300;
  if(key==='joining')input.type='date';
  input.required=['name','designation','location'].includes(key);
  input.readOnly=!canEdit||key==='id';
  label.append(input);$('fields').append(label);
 }
 $('save').hidden=!canEdit;
 $('detail').showModal();
 if(editingField)$('fields').querySelector('input')?.focus();
}

async function load(){
 $('status').textContent='Loading staff records…';
 try{
  const result=await api('list');records=result.rows;canEdit=result.canEdit;
  $('workspace').hidden=false;$('enrol').hidden=!canEdit;
  $('connection').hidden=!account.canManageRecords;
  for(const [key,value] of columnFilters){
   if(!columns().includes(key)||!records.some(row=>(row[key]||'')===value))columnFilters.delete(key);
  }
  updateOptions();render();$('status').textContent='';
 }catch(error){$('workspace').hidden=true;$('connection').hidden=!account.canManageRecords;$('status').textContent=error.message;}
}

$('editor').onsubmit=async event=>{
 event.preventDefault();
 if(!canEdit||saving)return;
 saving=true;$('save').disabled=true;$('cancel').disabled=true;
 $('edit-status').textContent='Saving…';
 try{
  await api('save',{...editing,...Object.fromEntries(new FormData(event.currentTarget)),id:editing?.id,revision:editing?.revision});
  $('detail').close();await load();if(!$('status').textContent)$('status').textContent='Staff record saved.';
 }catch(error){$('edit-status').textContent=error.message;}
 finally{saving=false;$('save').disabled=false;$('cancel').disabled=false;}
};
$('detail').oncancel=event=>{if(saving)event.preventDefault();};
$('cancel').onclick=()=>$('detail').close();
$('connection').onsubmit=async event=>{
 event.preventDefault();
 try{await api('connect',event.currentTarget.elements.spreadsheet.value);await load();}
 catch(error){$('status').textContent=error.message;}
};
$('reload').onclick=load;$('enrol').onclick=()=>openRecord();
filters.oninput=()=>{page=1;render();};filters.onreset=()=>queueMicrotask(()=>{columnFilters.clear();page=1;render();});
$('category').onchange=render;$('size').onchange=()=>{page=1;render();};
$('prev').onclick=()=>{page--;render();};$('next').onclick=()=>{page++;render();};

function exportRows(){return visible.map(row=>columns().map(key=>row[key]||''));}
function download(blob,name){
 const url=URL.createObjectURL(blob),link=node('a');
 link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
$('excel').onclick=()=>downloadSimpleWorkbook(columns().map(key=>fields[key]),exportRows(),'Staff Records','PHD Staff Database.xlsx');
$('csv').onclick=()=>{
 const quote=value=>'"'+(/^[=+\-@\t\r\n]/.test(value)?"'"+value:value).replaceAll('"','""')+'"';
 const csv=[columns().map(key=>fields[key]),...exportRows()].map(row=>row.map(quote).join(',')).join('\r\n');
 download(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}),'PHD Staff Database.csv');
};
$('google').onclick=async()=>{
 $('google').disabled=true;
 try{
  const {url}=await api('exportSheet',visible.map(row=>row.id));
  const link=node('a','Open your filtered Google Sheet');link.href=url;link.target='_blank';link.rel='noopener';
  $('status').replaceChildren(link);
 }catch(error){$('status').textContent=error.message;}
 finally{$('google').disabled=false;}
};
$('png').onclick=()=>{
 const canvas=node('canvas');canvas.width=1200;canvas.height=90+chartRows.length*37;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.fillStyle='#102c44';ctx.font='bold 24px sans-serif';ctx.fillText('PHD Staff Database · '+fields[$('category').value],24,40);
 ctx.font='16px sans-serif';
 chartRows.forEach(([label,count],index)=>{
  const y=72+index*37,length=640*count/chartRows[0][1];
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
  if(canEdit&&new URLSearchParams(location.search).get('view')==='enrol')openRecord();
 }catch(error){$('status').textContent=error.message;}
})();
