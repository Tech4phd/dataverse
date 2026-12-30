// Excel copies a quoted TSV stream, including embedded tabs, quotes and line breaks.
function excelSelection(text,columns) {
  if (!text.trim() || text.length>3000000) throw new Error('Paste the Excel header and up to 500 rows (3 MB).');
  const rows = [];
  let row=[], value='', quoted=false;
  text = text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  for (let i=0;i<=text.length;i++) {
    const c = text[i];
    if (quoted) {
      if (c==='"' && text[i+1]==='"') { value+='"'; i++; }
      else if (c==='"') quoted=false;
      else if (c===undefined) throw new Error('Incomplete quoted Excel cell. Copy the selection again.');
      else value+=c;
    } else if (c==='"' && !value) quoted=true;
    else if (c==='\t' || c==='\n' || c===undefined) {
      row.push(value.trim());
      value='';
      if (row.length>columns.length) throw new Error('Unexpected extra column. Copy only the Entry table.');
      if (c!=='\t') { rows.push(row); row=[]; }
    } else value+=c;
  }
  const headers = rows.shift();
  if (columns.some((f,i)=>headers[i]!==f.header)) throw new Error('Header mismatch. Use this register’s latest template and include the entire header row from A1.');
  const entries=[];
  rows.forEach((cells,i)=>{
    if (!cells.some(Boolean)) return;
    if (cells.length!==columns.length) throw new Error('Excel row '+(i+2)+' has missing columns. Include the blank cells at the end.');
    const data={};
    columns.forEach((f,j)=>{
      let raw=cells[j];
      if (!raw) return;
      if (f.type==='time' && /^\d:\d{2}$/.test(raw)) raw='0'+raw;
      if (f.type==='number' && f.max===100 && /^(\d+)(\.\d+)?\s*%$/.test(raw)) raw=raw.slice(0,-1).trim();
      if (f.options) raw=f.options.find(o=>clinicalKey(o.value)===clinicalKey(raw) || clinicalKey(o.label)===clinicalKey(raw))?.value || raw;
      data[f.id]=raw;
    });
    entries.push({id:crypto.randomUUID(),number:i+2,data,state:'unchecked'});
  });
  if (!entries.length || entries.length>500) throw new Error('Include 1 to 500 non-empty data rows below the header.');
  return entries;
}

const clinicalToday = ()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Dhaka'}).format(new Date());
const bulkLabels = {all:'All rows',ready:'Ready',error:'Errors',conflict:'ID conflicts',duplicate:'Duplicates',
  review:'Review',saved:'Saved',unchecked:'Unchecked',uncertain:'Check receipt',excluded:'Excluded'};
let batch=null;
const bulkControl = id=>byId('bulk-'+id);
const isFinished = row=>['saved','excluded'].includes(row.state);

function entryMode(bulk) {
  if (!operator || activeEdit || saving || !operator.permissions[active?.tab]?.write) return;
  byId('single-tab').setAttribute('aria-pressed',String(!bulk));
  bulkControl('tab').setAttribute('aria-pressed',String(bulk));
  bulkControl('panel').hidden=!bulk;
  byId('entry-layout').hidden=bulk;
  byId('patient-lookup').hidden=bulk || !patientWorkflowReady;
  if (!bulk) return;
  byId('next-receipt').hidden=true;
  byId('next-receipt').replaceChildren();
  if (!batch) {
    batch={session:operator,register:active,columns:entryColumns(active),rows:[],filter:'all',location:draftLocation()+':bulk'};
    loadBatch(batch);
  } else renderBatch(batch);
}

function clearBatchView() {
  batch=null;
  bulkControl('editor').close();
  bulkControl('fields').replaceChildren();
  bulkControl('preview').replaceChildren();
  bulkControl('filters').replaceChildren();
  bulkControl('paste').value='';
  for (const id of ['draft','message','edit-message']) bulkControl(id).textContent='';
  bulkControl('panel').hidden=true;
}

function renderEntryTools(register,permission,edit) {
  clearBatchView();
  byId('entry-tools').hidden=Boolean(edit) || !permission.write;
  byId('entry-timing').hidden=Boolean(edit) || !permission.write || !byId('entry-timing-summary').textContent;
  byId('single-tab').setAttribute('aria-pressed','true');
  bulkControl('tab').setAttribute('aria-pressed','false');
  byId('entry-template').href=new URL(register.template,appsScriptFrame?'https://tech4phd.github.io/dataverse/':location.href).href;
  byId('next-receipt').hidden=true;
  byId('next-receipt').textContent='';
  byId('save-next').hidden=Boolean(edit);
  byId('save-next').disabled=backendVersion<3;
}

byId('single-tab').onclick=()=>entryMode(false);
bulkControl('tab').onclick=()=>entryMode(true);

function storeBatch(b) {
  if (batch!==b || !draftKey) return;
  const location=b.location, key=draftKey;
  const data=JSON.stringify({headers:b.columns.map(c=>c.header),rows:b.rows});
  draftWrites=draftWrites.then(async()=>{
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(location)},key,encoder.encode(data));
    localStorage.setItem(location,JSON.stringify({iv:bytesToText(iv),data:bytesToText(new Uint8Array(encrypted))}));
    if (b===batch) bulkControl('draft').textContent='Encrypted draft saved on this device';
  }).catch(()=>{
    if (b===batch) bulkControl('draft').textContent='Draft unavailable. Keep your Excel file until all receipts are confirmed.';
  });
}

async function loadBatch(b) {
  b.loading=true;
  bulkControl('legacy').hidden=clinicalEntryReady;
  renderBatch(b);
  try {
    await draftWrites;
    if (batch!==b || !draftKey) return;
    const raw=localStorage.getItem(b.location);
    if (!raw) return;
    const draft=JSON.parse(raw);
    const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:textToBytes(draft.iv),additionalData:encoder.encode(b.location)},draftKey,textToBytes(draft.data));
    if (batch!==b) return;
    const saved=JSON.parse(new TextDecoder().decode(bytes));
    if (JSON.stringify(saved.headers)!==JSON.stringify(b.columns.map(c=>c.header))) throw new Error();
    b.rows=saved.rows;
    for (const r of b.rows) if (!isFinished(r) && r.state!=='uncertain') r.state='unchecked';
    bulkControl('message').textContent='Batch restored. Validate before submitting any remaining rows.';
  } catch {
    if (batch===b) bulkControl('message').textContent='The saved batch could not be read. Check earlier receipts before pasting again.';
  } finally {
    if (batch===b) {
      b.loading=false;
      renderBatch(b);
      if (!draftKey) bulkControl('draft').textContent='Draft storage unavailable. Sign in again to unlock drafts, or keep this tab open.';
    }
  }
}

function bulkIssue(b,r) {
  return [...Object.entries(r.errors||{}).map(([key,value])=>{
    const field=b.columns.find(c=>c.id===key);
    return (field?field.label+' · ':'')+value;
  }),...(r.warnings||[])].join(' ');
}

function renderBatch(b) {
  if (!b || b!==batch) return;
  const {rows,columns}=b;
  const grid=bulkControl('preview'), filters=bulkControl('filters');
  const ready=rows.filter(r=>r.state==='ready');
  const busy=saving||b.loading;
  const counts={all:rows.length};
  rows.forEach(row=>counts[row.state]=(counts[row.state]||0)+1);
  if (!counts[b.filter]) b.filter='all';
  grid.hidden=filters.hidden=!rows.length;
  bulkControl('panel').querySelector('h3').textContent=rows.length?'Review visits':'Paste from Excel';
  bulkControl('validate').classList.toggle('primary',!rows.length);
  bulkControl('input').hidden=Boolean(rows.length);
  bulkControl('submit').hidden=!rows.length;
  bulkControl('submit').disabled=busy||!ready.length||Boolean(counts.uncertain)||Boolean(counts.unchecked);
  bulkControl('submit').textContent='Submit '+ready.length+' ready';
  bulkControl('validate').textContent=rows.length?'Revalidate':'Validate & preview';
  bulkControl('validate').disabled=busy||Boolean(rows.length && rows.every(isFinished));
  bulkControl('reset').disabled=busy;
  bulkControl('paste').disabled=busy;
  filters.replaceChildren();
  grid.replaceChildren();
  if (!rows.length) return;
  for (const [key,label] of Object.entries(bulkLabels)) {
    if (!counts[key]&&!['ready','error','conflict','duplicate'].includes(key)) continue;
    const button=node('button','','entry-stat '+key);
    button.append(node('strong',String(counts[key]||0)),node('span',label));
    button.type='button';
    button.disabled=!counts[key]||busy;
    button.setAttribute('aria-pressed',String(b.filter===key));
    button.onclick=()=>{b.filter=key;renderBatch(b);};
    filters.append(button);
  }
  const table=node('table'), head=table.createTHead().insertRow(),body=table.createTBody();
  const displayColumns=columns.filter(f=>f.required || rows.some(r=>r.data[f.id]));
  const nameId=fieldsFor(b.register).find(f=>/^(patient name|name of patient|name)$/i.test(f.label))?.id;
  const visible=displayColumns.filter(f=>f.id!==nameId);
  for (const label of ['Row','Patient','Status','Check / receipt',...visible.map(f=>f.label)]) head.append(node('th',label));
  for (const r of rows) {
    if (b.filter!=='all' && r.state!==b.filter) continue;
    const tr=body.insertRow();
    tr.insertCell().textContent=r.number;
    const name=tr.insertCell();
    name.textContent=r.data[nameId]||'—';
    const status=tr.insertCell();
    status.append(node('strong',bulkLabels[r.state],'entry-state '+r.state));
    const message=tr.insertCell();
    if (r.state==='saved') {
      message.append(node('strong',r.patientId+' · #'+r.serial),node('small',r.id));
    } else if (!isFinished(r)) {
      const edit=node('button','Review row','button');
      edit.disabled=busy||r.state==='uncertain';
      edit.onclick=()=>editBatchRow(b,r);
      status.append(edit);
      message.textContent=r.state==='uncertain'?'Could not confirm. Revalidate with the original receipt.':bulkIssue(b,r)||r.link||'—';
      if (clinicalEntryReady && ['review','duplicate'].includes(r.state)) {
        const confirmRow=node('button',r.state==='duplicate'?'Confirm separate visit':'Confirm values','button');
        confirmRow.disabled=busy;
        confirmRow.onclick=()=>{
          if (!window.confirm('Row '+r.number+' · '+bulkIssue(b,r)+'\nHave you verified this entry against the original record?')) return;
          r.confirm=true;
          if (r.state==='duplicate') r.distinct=true;
          runBatch('preview');
        };
        message.append(confirmRow);
      }
    }
    for (const f of visible) {
      const td=tr.insertCell();
      td.textContent=r.data[f.id]||'—';
      if (r.errors?.[f.id]) td.className='entry-invalid';
    }
  }
  grid.append(table);
}

function editBatchRow(b,row) {
  const dialog=bulkControl('editor'), section=bulkControl('fields');
  section.replaceChildren();
  bulkControl('editor-title').textContent='Excel row '+row.number;
  bulkControl('edit-message').textContent=bulkIssue(b,row);
  let first;
  for (const field of b.columns) {
    const wrapper=node('label','','field');
    const value=row.data[field.id]||'';
    wrapper.append(node('span',field.label+(field.required?' *':'')));
    const control=node(field.options?'select':field.type==='textarea'?'textarea':'input');
    control.name=field.id;
    if (field.options) {
      control.add(new Option('Select…',''));
      for (const opt of field.options) control.add(new Option(opt.label,opt.value));
      if (value && !field.options.some(o=>o.value===value)) control.add(new Option(value+' · invalid',value));
    }
    control.value=value;
    wrapper.append(control);
    if (row.errors?.[field.id]) {
      control.setAttribute('aria-invalid','true');
      wrapper.append(node('small',row.errors[field.id]));
      first ||= control;
    }
    section.append(wrapper);
  }
  bulkControl('cancel').onclick=()=>dialog.close();
  bulkControl('remove').onclick=async()=>{
    if (!confirm('Exclude row '+row.number+' from this submission?')) return;
    row.state='excluded';
    dialog.close();
    await runBatch('preview');
  };
  bulkControl('edit-form').onsubmit=e=>{
    e.preventDefault();
    row.data=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()]).filter(([,v])=>v));
    row.confirm=row.distinct=false;
    row.state='unchecked';
    dialog.close();
    runBatch('preview');
  };
  dialog.showModal();
  first?.focus();
}

function entryChunks(rows) {
  const chunks=[];
  let chunk=[], length=0;
  for (const r of rows) {
    const size=JSON.stringify(r).length+1;
    if (size>120000) throw new Error('A row exceeds the server limit. Shorten long text fields.');
    if (chunk.length>=100 || length+size>120000) {
      chunks.push(chunk);
      chunk=[]; length=0;
    }
    chunk.push(r);
    length+=size;
  }
  if (chunk.length) chunks.push(chunk);
  return chunks;
}

function entryPayload(row) {
  return {id:row.id,data:row.data,confirm:row.confirm===true,distinct:row.distinct===true};
}

async function runBatch(mode) {
  const b=batch;
  if (!b || saving || b.loading || b.session!==operator) return;
  const message=bulkControl('message');
  try {
    if (!b.rows.length) {
      b.rows=excelSelection(bulkControl('paste').value,b.columns);
      bulkControl('paste').value='';
    }
    const commit=mode==='submit';
    if (commit && b.rows.some(r=>['uncertain','unchecked'].includes(r.state))) return;
    const rows=b.rows.filter(r=>commit?r.state==='ready':!isFinished(r));
    if (commit && !confirm('Submit '+rows.length+' verified visits to '+active.tab+'? Other rows will remain here.')) return;
    saving=true;
    b.filter='all';
    message.textContent=commit?'Saving verified rows…':'Checking dates, identities and possible duplicates…';
    const today=clinicalToday();
    const checks=rows.map(row=>({row,...entryCheck(b.register,row.data,today,true)}));
    const {conflicts,duplicates}=batchRelationships(checks);
    if (!commit) for (const r of rows) if (r.state!=='uncertain') r.state='unchecked';
    const lookup=new Map(checks.map(check=>[check.row.id,check]));
    const sorted=checks.slice().sort((a,b)=>
      (a.visit.key||a.visit.patient).localeCompare(b.visit.key||b.visit.patient)||
      a.visit.date.localeCompare(b.visit.date)||a.visit.time.localeCompare(b.visit.time));
    const chunks=entryChunks(sorted.map(c=>entryPayload(c.row)));
    storeBatch(b);
    renderBatch(b);
    if (!clinicalEntryReady) {
      for (const c of checks) {
        if (c.row.state==='uncertain') continue;
        c.row.errors=c.errors; c.row.warnings=c.warnings;
        c.row.state=Object.keys(c.errors).length?'error':conflicts.has(c)?'conflict':duplicates.has(c)?'duplicate':c.warnings.length?'review':'unchecked';
        if (c.row.state==='conflict') c.row.errors={patientId:'Personal details differ for the same identifier.'};
        if (c.row.state==='duplicate') c.row.errors={record:'Check for a repeated visit in this paste.'};
      }
      message.textContent='Local checks only. Update the Dataverse Apps Script to verify patients and enable bulk submission.';
      return;
    }
    const excluded=b.rows.filter(r=>r.state==='excluded' && !r.discarded);
    for (const part of entryChunks(excluded.map(entryPayload))) {
      await callBackend('clinicalBatch',b.session.token,b.register.tab,part,'discard');
      if (b!==batch) return;
      const discardedIds=new Set(part.map(i=>i.id));
      for (const r of excluded) if (discardedIds.has(r.id)) r.discarded=true;
    }
    let processed=0;
    const started=performance.now();
    for (const chunk of chunks) {
      if (commit) {
        for (const item of chunk) lookup.get(item.id).row.state='uncertain';
        storeBatch(b);
        await draftWrites;
      }
      if (b!==batch || b.session!==operator) return;
      const response=await callBackend('clinicalBatch',b.session.token,b.register.tab,chunk,mode);
      if (b!==batch || b.session!==operator) return;
      if (response?.rows?.length!==chunk.length) throw new Error('Incomplete receipt list.');
      for (const [i,result] of response.rows.entries()) {
        if (result.id!==chunk[i].id || !['error','saved','review','duplicate','conflict','ready'].includes(result.state) ||
           (result.state==='saved' && (!result.ok || !result.patientId || !result.serial)) ||
           (commit && result.state==='ready')) throw new Error('Unconfirmed row.');
        const check=lookup.get(result.id), r=check.row;
        Object.assign(r,{state:result.state,errors:result.errors||{},warnings:result.warnings||[],link:result.link||''});
        if (r.state==='saved') Object.assign(r,{serial:result.serial,patientId:result.patientId});
        else if (conflicts.has(check)) {
          r.state='conflict';r.errors={patientId:'Another row with this identifier has different personal details.'};
        } else if (duplicates.has(check) && !r.distinct && r.state==='ready') {
          r.state='duplicate';r.errors={record:'Check for a repeated visit in this paste.'};
        }
      }
      processed+=chunk.length;
      storeBatch(b);
      message.textContent=processed+' of '+rows.length+' checked…';
    }
    const count=b.rows.filter(r=>r.state==='saved').length;
    if (commit) recordSaveTime(performance.now()-started,rows.filter(r=>r.state==='saved').length);
    message.textContent=count+' of '+b.rows.length+' saved. '+(b.rows.every(isFinished)?'Keep your receipts and clear this batch when finished.':
      'Choose a status to filter. Review or correct the remaining rows here.');
  } catch(error) {
    if (b===batch && !handleExpired(error)) message.textContent=(error.message||'Connection interrupted.')+
      (b.rows.length?' Revalidate to check receipts before retrying.':'');
  } finally {
    if (b===batch) {
      saving=false;
      if (b.rows.length) storeBatch(b);
      renderBatch(b);
    }
  }
}

bulkControl('validate').onclick=()=>runBatch('preview');
bulkControl('submit').onclick=()=>runBatch('submit');
bulkControl('reset').onclick=async()=>{
  const b=batch;
  if (!b || saving || b.loading) return;
  if (b.rows.some(r=>r.state==='uncertain')) {
    bulkControl('message').textContent='Revalidate to resolve uncertain receipts before clearing this batch.';
    return;
  }
  if (b.rows.length && !confirm('Clear this batch and its browser draft? Saved visits will remain in the register.')) return;
  const pending=b.rows.filter(r=>!isFinished(r));
  if (pending.length && clinicalEntryReady) {
    saving=true;
    try {
      for (const chunk of entryChunks(pending.map(entryPayload))) {
        await callBackend('clinicalBatch',b.session.token,b.register.tab,chunk,'discard');
        if (batch!==b) return;
      }
    } catch(error) {
      if (batch===b && !handleExpired(error)) bulkControl('message').textContent='Could not close pending checks. Retry when connected.';
      return;
    } finally { if (batch===b) saving=false; }
  }
  await removeDraft(b.location);
  if (batch!==b) return;
  clearBatchView();
  entryMode(true);
};

// Client round-trip only. No patient, register or operator identifiers are logged.
const saveSamples=[];
let lastBatchTiming='';
function recordSaveTime(ms,bulkCount=null) {
  if (bulkCount===0) return;
  if (bulkCount===null) saveSamples.push(ms);
  else lastBatchTiming='Last batch · '+bulkCount+' confirmed in '+(ms/1000).toFixed(1)+' s.';
  const ordered=saveSamples.slice().sort((a,b)=>a-b);
  const n=ordered.length;
  const p95=n && ordered[Math.ceil(n*0.95)-1];
  const onTime=ordered.filter(t=>t<=3000).length;
  byId('entry-timing-summary').textContent=(n ? 'Single saves · '+onTime+' of '+n+' confirmed within 3 s. 95th percentile '+(p95/1000).toFixed(2)+' s. ' : '')+lastBatchTiming;
  byId('entry-timing').hidden=false;
}
