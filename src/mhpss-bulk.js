// Authorized clinical psychologist only. Identifiable pasted rows never go to
// generic clinical drafts, localStorage, external tools, or the general audit.
async function mhStableReceipt(input,user){
 const keys=Object.keys(input).sort(),canonical=JSON.stringify(keys.map(k=>[k,input[k]]));
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('MHPSS bulk v1|'+user+'|'+canonical)));
 bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
 const hex=[...bytes.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join('');
 return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}
function mhpssRenderBulk(){
 if(!mhpssAccess?.bulk||!operator)return;
 const session=operator,access=mhpssAccess,parent=byId('mhpss-content');parent.replaceChildren();
 let rows=[],page=0,paused=false,busy=false,filter='All';
 const intro=node('div','','panel');intro.append(node('h3',access.allFacilities?'Administrator · Excel Bulk Entry':'Clinical psychologist · Excel Bulk Entry'),node('p','Copy the Entry sheet from A1, including every header. The system checks all rows automatically and submits bounded batches in source order. Keep the original Excel file on approved encrypted storage until receipts are confirmed.'),node('p','Identifying data stays in memory until submission. Do not paste patient data from another facility. When a result is uncertain, retry the same receipt; do not change the workbook or generate a different ID.','muted'));
 const paste=node('textarea');paste.className='mhpss-wide';paste.placeholder='Paste MHPSS Entry rows here';paste.spellcheck=false;paste.autocomplete='off';paste.setAttribute('aria-label','Paste MHPSS Excel Entry');paste.rows=6;paste.style.width='100%';intro.append(paste);
 const actions=node('div','','mhpss-actions'),preview=node('button','Validate & preview','button primary'),submit=node('button','Submit ready / retry uncertain','button primary'),pause=node('button','Pause after current batch','button'),clear=node('button','Clear batch','button'),receiptDownload=node('button','Download receipt report','button');for(const b of [preview,submit,pause,clear,receiptDownload]){b.type='button';actions.append(b);}intro.append(actions);
 const state=node('p','','notice');state.setAttribute('role','status');
 const progress=node('progress');progress.style.width='100%';progress.hidden=true;
 const filters=node('div','','mhpss-actions'),fsel=node('select');for(const v of ['All','Ready','Saved','Error','Uncertain'])fsel.add(new Option(v,v));const prev=node('button','Previous','button'),next=node('button','Next','button'),pageLabel=node('span');prev.type=next.type='button';filters.append(fsel,prev,pageLabel,next);
 const table=node('div','','mhpss-table-wrap');parent.append(intro,state,progress,filters,table);
 function alive(){return operator===session&&parent.isConnected&&currentSection==='mhpss-workspace'&&byId('mhpss-action').querySelector('[aria-pressed=true]')?.dataset.action==='bulk';}
 function render(){if(!alive())return;const counts={Ready:0,Saved:0,Error:0,Uncertain:0};for(const r of rows)counts[r.state]++;
  state.textContent=rows.length?rows.length.toLocaleString()+' rows · '+counts.Ready+' ready · '+counts.Saved+' saved · '+counts.Error+' errors · '+counts.Uncertain+' uncertain': 'No rows validated yet.';
  progress.hidden=!rows.length;progress.max=rows.length||1;progress.value=counts.Saved;submit.disabled=busy||!(counts.Ready+counts.Uncertain);preview.disabled=busy;clear.disabled=busy;pause.disabled=!busy;receiptDownload.disabled=!rows.length||busy;paste.disabled=busy;
  const filtered=filter==='All'?rows:rows.filter(r=>r.state===filter);const max=Math.max(1,Math.ceil(filtered.length/50));page=Math.max(0,Math.min(max-1,page));pageLabel.textContent=(page+1)+' / '+max;prev.disabled=page===0;next.disabled=page>=max-1;
  table.replaceChildren();const t=node('table','','mhpss-table'),head=node('tr');for(const x of ['Excel row','Action','Facility','Date','MHPSS ID / provisional ID','Status','Details'])head.append(node('th',x));const thead=node('thead');thead.append(head);t.append(thead);const body=node('tbody');
  for(const r of filtered.slice(page*50,page*50+50)){const tr=node('tr');for(const x of [r.number,r.input.action,r.input.facility,r.input.date,r.result?.participantId||r.input.participantId||r.input.offlineParticipantId||'',r.state,Object.values(r.errors||{}).join(' · ')])tr.append(node('td',String(x??'')));body.append(tr);}t.append(body);table.append(t);
 }
 fsel.onchange=()=>{filter=fsel.value;page=0;render();};prev.onclick=()=>{page--;render();};next.onclick=()=>{page++;render();};pause.onclick=()=>{paused=true;pause.disabled=true;};
 clear.onclick=()=>{if(!busy&&confirm('Clear the in-memory batch? Keep the original workbook and receipt report.')){rows=[];paste.value='';render();}};
 preview.onclick=async()=>{if(busy)return;if(rows.some(r=>r.state==='Saved'||r.state==='Uncertain')&&!confirm('Replace this batch? Keep your receipt report and original workbook. Saved rows will retain their server receipts.'))return;
  busy=true;render();try{const parsed=mhParseExcel(paste.value),seen=new Set(),newIds=new Set();for(const r of parsed){
    const validated=mhValidate(r.input,mhpssToday(),mhAllowedFacilities(access,r.input));r.errors={...validated.errors,...r.errors};
    if(r.input.offlineParticipantId&&(!mhId(r.input.offlineParticipantId)||r.input.action!=='new'))r.errors.offlineParticipantId='Invalid new provisional MHPSS ID.';
    if(!r.receipt)r.receipt=await mhStableReceipt(r.input,session.userId);
    if(seen.has(r.receipt))r.errors.receipt='Duplicate receipt in this selection.';seen.add(r.receipt);
    if(r.input.action==='new'&&r.input.offlineParticipantId){if(newIds.has(r.input.offlineParticipantId))r.errors.offlineParticipantId='Duplicate provisional participant in selection.';newIds.add(r.input.offlineParticipantId);}
    r.state=Object.keys(r.errors).length?'Error':'Ready';
   }rows=parsed;filter='All';fsel.value=filter;page=0;paste.value='';}
  catch(e){state.textContent=e.message;rows=[];}finally{busy=false;render();if(!rows.length)state.textContent='No rows validated. Check the exact header and quoted Excel cells.';}
 };
 submit.onclick=async()=>{if(busy||!rows.length||!confirm('Submit validated MHPSS records to the restricted server?'))return;busy=true;saving=true;paused=false;render();
  try{const encoder=new TextEncoder(),eligible=rows.filter(r=>r.state==='Ready'||r.state==='Uncertain');let i=0;
   while(i<eligible.length&&!paused&&operator===session){const batch=[];let size=2;
    while(i<eligible.length&&batch.length<25){const row=eligible[i],entry={receipt:row.receipt,input:row.input},n=encoder.encode(JSON.stringify(entry)).length+1;
     if(n>95000){row.state='Error';row.errors={record:'This row is too large for a single server request.'};i++;continue;}
     if(batch.length&&size+n>95000)break;batch.push(row);size+=n;i++;
    }
    if(!batch.length)continue;
    try{const result=await callBackend('mhpssWorkspace',session.token,'bulk',batch.map(r=>({receipt:r.receipt,input:r.input})));
     if(operator!==session)return;
     if(!Array.isArray(result?.results)||result.results.length!==batch.length)throw Error('Invalid response');
     for(let j=0;j<batch.length;j++){const r=batch[j],response=result.results[j];if(response.ok===true&&response.receipt===r.receipt){r.state='Saved';r.result=response;r.errors={};}else{r.state=response.uncertain?'Uncertain':'Error';r.errors=response.errors||{record:'Not saved.'};}}
     if(batch.some(r=>r.state==='Uncertain'))paused=true; // resolve earlier receipts before dependent rows
    }catch(e){if(operator!==session||handleExpired(e))return;for(const r of batch){r.state='Uncertain';r.errors={record:'Save not confirmed. Retry this receipt.'};}paused=true;}
    render();await new Promise(resolve=>setTimeout(resolve,0));
   }
  }finally{busy=false;saving=false;render();if(paused&&alive())state.textContent+=' · Paused; retry the same receipts or review errors.';}
 };
 receiptDownload.onclick=()=>{const data=[['Excel row','Receipt','Action','MHPSS ID','Status','Details'],...rows.map(r=>[r.number,r.receipt,r.input.action,r.result?.participantId||r.input.participantId||r.input.offlineParticipantId||'',r.state,Object.values(r.errors||{}).join(' · ')])];
  const safe=x=>/^[=+\-@]/.test(String(x))?"'"+x:x;const csv=data.map(r=>r.map(x=>'"'+String(safe(x??'')).replace(/"/g,'""')+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=node('a');a.href=url;a.download='CR-040-MHPSS-receipts.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };render();
}
