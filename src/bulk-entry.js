// Excel copies a quoted TSV stream, including embedded tabs, quotes and line breaks.
function excelSelection(text,columns) {
  if (!text.trim()) throw new Error('Paste the Excel header and data rows.');
  const entries=[];
  let line=1, row=[], value='', quoted=false, closed=false, inputWidth=columns.length;
  const aliases=columns.map(f=>new Map((f.options||[]).flatMap(o=>[[clinicalKey(o.label),o.value],[clinicalKey(o.legacyLabel||o.label),o.value],[clinicalKey(o.value),o.value]])));
  function add(cells) {
    if (line===1) { if(!compatibleEntryHeaders(cells,columns)) throw new Error('Header mismatch. Use this register’s latest template and include the entire header row from A1.'); inputWidth=cells.length; }
    else if(cells.some(Boolean)) {
      if (cells.length!==inputWidth) throw new Error('Excel row '+line+' has missing columns. Include the blank cells at the end.');
      const data={};
      columns.forEach((f,j)=>{
        let raw=cells[j]; if(!raw)return;
        if(f.type==='time' && /^\d:\d{2}$/.test(raw))raw='0'+raw;
        if(f.type==='number' && f.max===100 && /^(\d+)(\.\d+)?\s*%$/.test(raw))raw=raw.slice(0,-1).trim();
        if(f.options)raw=aliases[j].get(clinicalKey(raw))||raw;
        data[f.id]=raw;
      });
      entries.push({id:crypto.randomUUID(),number:line,data,state:'unchecked'});
    }
    line++;
  }
  text = text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  for (let i=0;i<=text.length;i++) {
    const c = text[i];
    if (quoted) {
      if (c==='"' && text[i+1]==='"') { value+='"'; i++; }
      else if (c==='"') { quoted=false; closed=true; }
      else if (c===undefined) throw new Error('Incomplete quoted Excel cell. Copy the selection again.');
      else value+=c;
    } else if (c==='"' && !value && !closed) quoted=true;
    else if (c==='\t' || c==='\n' || c===undefined) {
      row.push(value.trim());
      value=''; closed=false;
      if (row.length>columns.length) throw new Error('Unexpected extra column. Copy only the Entry table.');
      if (c!=='\t') { add(row); row=[]; }
    } else if(closed) throw new Error('Invalid quoted Excel cell in row '+line+'. Copy the selection again.');
    else value+=c;
  }
  if (!entries.length) throw new Error('Include data rows below the header.');
  return entries;
}

const clinicalToday = ()=>dhakaDateFormatter.format(new Date());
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
  byId('patient-lookup').hidden=bulk || !patientWorkflowReady || Boolean(active?.sensitive);
  if (!bulk) return;
  clearClinicalSaveFeedback();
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
  bulkControl('facility').value='';
  for (const id of ['draft','message','edit-message']) bulkControl(id).textContent='';
  bulkControl('panel').hidden=true;
  bulkControl('progress').hidden=true;
  bulkControl('receipts').hidden=true;
  bulkControl('pager').hidden=true;
}

function renderEntryTools(register,permission,edit) {
  clearBatchView();
  byId('entry-tools').hidden=Boolean(edit) || !permission.write;
  byId('entry-timing').hidden=Boolean(edit) || !permission.write || !byId('entry-timing-summary').textContent;
  byId('single-tab').setAttribute('aria-pressed','true');
  bulkControl('tab').setAttribute('aria-pressed','false');
  byId('offline-template').href=new URL(appsScriptFrame?register.offlineZip:register.offlineTemplate,appsScriptFrame?'https://tech4phd.github.io/dataverse/':location.href).href;
  byId('entry-template').href=new URL(register.template,appsScriptFrame?'https://tech4phd.github.io/dataverse/':location.href).href;
  for(const id of ['offline-template','entry-template']){const a=byId(id);a.download=register.formNumber+'-'+new URL(a.href).pathname.split('/').pop();}
  clearClinicalSaveFeedback();
  byId('save-next').hidden=Boolean(edit);
  byId('save-next').disabled=Boolean(edit)||backendVersion<3;
}

byId('offline-template').onclick=e=>{const url=new URL(e.currentTarget.href);url.searchParams.set('download',Date.now());e.currentTarget.href=url.href;};
byId('single-tab').onclick=()=>entryMode(false);
bulkControl('tab').onclick=()=>entryMode(true);

const BULK_PAGE=100;
let bulkDb=null;
let bulkWrites=Promise.resolve();
function bulkDatabase() {
  if (!bulkDb) bulkDb=new Promise((resolve,reject)=>{
    const request=indexedDB.open('phd-dataverse-bulk-v1',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('drafts');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(new Error('Draft storage blocked.'));
  }).catch(error=>{bulkDb=null;throw error;});
  return bulkDb;
}
async function bulkTransaction(mode,action) {
  const db=await bulkDatabase();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('drafts',mode), store=tx.objectStore('drafts');
    let result;
    tx.oncomplete=()=>resolve(result?.result);
    tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    result=action(store);
  });
}
async function encodeBulk(key,location,data) {
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(location)},key,encoder.encode(JSON.stringify(data)));
  return {iv,data:encrypted};
}
async function decodeBulk(key,location,value) {
  const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:value.iv,additionalData:encoder.encode(location)},key,value.data);
  return JSON.parse(new TextDecoder().decode(bytes));
}
const bulkPageKey=(location,page)=>location+':page:'+page;
function bulkIndex(b) { b.positions=new Map(b.rows.map((r,i)=>[r.id,i])); }
function storeBatch(b,changed=null) {
  if (b!==batch || !draftKey || b.storageBlocked) return Promise.resolve(false);
  const location=b.location,key=draftKey;
  const write=async()=>{
    if(!b.positions)bulkIndex(b);
    const all=!b.persisted || changed===null;
    const pages=all?Array.from({length:Math.ceil(b.rows.length/BULK_PAGE)},(_,i)=>i):[...new Set(changed.map(r=>Math.floor(b.positions.get(r.id)/BULK_PAGE)))];
    // Bound encryption/transaction memory. Manifest and first set of pages are published only after all pages exist.
    for (let i=0;i<pages.length;i+=10) {
      const records=await Promise.all(pages.slice(i,i+10).map(async page=>{
        const k=bulkPageKey(location,page);
        return [k,await encodeBulk(key,k,b.rows.slice(page*BULK_PAGE,(page+1)*BULK_PAGE))];
      }));
      await bulkTransaction('readwrite',store=>{for(const [k,v] of records)store.put(v,k);});
    }
    if(all) {
      const manifest=await encodeBulk(key,location,{headers:b.columns.map(c=>c.header),total:b.rows.length});
      await bulkTransaction('readwrite',store=>store.put(manifest,location));
    }
    b.persisted=true;
    if(b===batch)bulkControl('draft').textContent='Encrypted draft saved on this device';
    return true;
  };
  const job=bulkWrites.then(write).catch(()=>{
    if(b===batch)bulkControl('draft').textContent='Draft storage unavailable. Keep your Excel source. Submission requires reliable receipt storage.';
    return false;
  });
  bulkWrites=job.then(()=>{});
  return job;
}
async function deleteBulkDraft(b) {
  await bulkWrites;
  await bulkTransaction('readwrite',store=>{
    const range=IDBKeyRange.bound(b.location+':page:',b.location+':page:\uffff');
    store.delete(range);store.delete(b.location);
  });
  await removeDraft(b.location);
}
async function loadBatch(b) {
  b.loading=true;bulkControl('legacy').hidden=clinicalEntryReady;renderBatch(b);
  try {
    await draftWrites;await bulkWrites;
    if(b!==batch||!draftKey)return;
    const raw=await bulkTransaction('readonly',store=>store.get(b.location));
    let saved;
    if(raw) {
      const manifest=await decodeBulk(draftKey,b.location,raw);
      if(!Number.isSafeInteger(manifest.total)||manifest.total<0)throw new Error('Invalid manifest.');
      if(!compatibleEntryHeaders(manifest.headers,b.columns))throw new Error('Template changed.');
      const rows=[];
      for(let page=0;page<Math.ceil(manifest.total/BULK_PAGE);page++) {
        if(b!==batch)return;
        const k=bulkPageKey(b.location,page),item=await bulkTransaction('readonly',store=>store.get(k));
        if(!item)throw new Error('Missing draft page.');
        const decoded=await decodeBulk(draftKey,k,item);
        if(!Array.isArray(decoded)||decoded.length!==Math.min(BULK_PAGE,manifest.total-page*BULK_PAGE))throw new Error('Invalid draft page.');
        rows.push(...decoded);
      }
      saved={headers:manifest.headers,rows};b.persisted=true;
    } else {
      const legacy=localStorage.getItem(b.location);
      if(!legacy)return;
      const item=JSON.parse(legacy);
      const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:textToBytes(item.iv),additionalData:encoder.encode(b.location)},draftKey,textToBytes(item.data));
      saved=JSON.parse(new TextDecoder().decode(bytes));
    }
    if(b!==batch)return;
    if(!compatibleEntryHeaders(saved.headers,b.columns)||!Array.isArray(saved.rows))throw new Error('Template changed.');
    b.rows=saved.rows;bulkIndex(b);
    if(b.positions.size!==b.rows.length)throw new Error('Invalid receipt list.');
    // Previously reviewed rows remain reviewable; server rechecks ready rows at commit. Any uncertain receipt must be verified first.
    b.resume=b.rows.some(r=>['unchecked','uncertain'].includes(r.state));
    if(!b.persisted && await storeBatch(b))await removeDraft(b.location);
    bulkControl('message').textContent='Batch restored. Continue validation or submit remaining verified rows. Original receipt IDs retained.';
  }catch {
    if(b===batch){b.storageBlocked=true;bulkControl('message').textContent='Saved batch could not be read safely. Do not paste or submit again; resolve earlier receipts and browser storage first.';}
  }finally{
    if(b===batch){b.loading=false;renderBatch(b);if(!draftKey)bulkControl('draft').textContent='Draft storage unavailable. Sign in again to unlock drafts.';}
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
  const pager=bulkControl('pager');
  const showPage=(delta)=>{b.page=(b.page||0)+delta;renderBatch(b);};
  const busy=saving||b.loading;
  const counts={all:rows.length};
  rows.forEach(row=>counts[row.state]=(counts[row.state]||0)+1);
  if (!counts[b.filter]) b.filter='all';
  grid.hidden=filters.hidden=!rows.length;
  bulkControl('panel').querySelector('h3').textContent=rows.length?'Review visits':'Paste from Excel';
  bulkControl('validate').classList.toggle('primary',!rows.length);
  bulkControl('input').hidden=Boolean(rows.length);
  bulkControl('submit').hidden=!rows.length;
  bulkControl('submit').disabled=busy||b.storageBlocked||!ready.length||Boolean(counts.uncertain)||Boolean(counts.unchecked);
  bulkControl('submit').textContent='Submit '+ready.length+' ready';
  bulkControl('validate').textContent=rows.length?(b.resume?'Continue validation':'Revalidate'):'Validate & preview';
  bulkControl('validate').disabled=busy||b.storageBlocked||Boolean(rows.length && rows.every(isFinished));
  bulkControl('reset').disabled=busy||b.storageBlocked;
  bulkControl('receipts').hidden=!rows.length;
  bulkControl('receipts').disabled=busy;
  bulkControl('pause').hidden=!saving;
  bulkControl('pause').disabled=Boolean(b.pauseRequested);
  pager.hidden=!rows.length;
  bulkControl('paste').disabled=busy||b.storageBlocked;
  bulkControl('facility').disabled=bulkControl('facility-fill').disabled=busy||b.storageBlocked;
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
    button.onclick=()=>{b.filter=key;b.page=0;renderBatch(b);};
    filters.append(button);
  }
  const table=node('table'), head=table.createTHead().insertRow(),body=table.createTBody();
  const filtered=b.filter==='all'?rows:rows.filter(r=>r.state===b.filter);
  const pages=Math.max(1,Math.ceil(filtered.length/50));
  b.page=Math.min(pages-1,Math.max(0,b.page||0));
  const displayColumns=columns;
  bulkControl('previous').disabled=busy||b.page===0;
  bulkControl('next').disabled=busy||b.page>=pages-1;
  bulkControl('previous').onclick=()=>showPage(-1);
  bulkControl('next').onclick=()=>showPage(1);
  bulkControl('page-label').textContent='Page '+(b.page+1)+' of '+pages+' · '+filtered.length+' rows';
  const nameId=fieldsFor(b.register).find(f=>/^(patient name|name of patient|name)$/i.test(f.label))?.id;
  const visible=displayColumns.filter(f=>f.id!==nameId);
  for (const label of ['Row','Patient','Status','Check / receipt',...visible.map(f=>f.label)]) head.append(node('th',label));
  for (const r of filtered.slice(b.page*50,(b.page+1)*50)) {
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
          r.confirm=true; b.dirty=true;b.resume=false;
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
    if(control.tagName!=='SELECT'){control.spellcheck=false;control.autocomplete='off';}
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
    const topic=clinicalWritingTopic(field,b.register);
    if(topic){const block=node('div','','field writing-field-block');block.append(wrapper);addWritingAssist(control,topic,block);section.append(block);}
    else section.append(wrapper);
  }
  bulkControl('cancel').onclick=()=>dialog.close();
  bulkControl('remove').onclick=async()=>{
    if (!confirm('Exclude row '+row.number+' from this submission?')) return;
    row.state='excluded'; b.dirty=true;b.resume=false;
    dialog.close();
    await runBatch('preview');
  };
  bulkControl('edit-form').onsubmit=e=>{
    e.preventDefault();
    row.data=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()]).filter(([,v])=>v));
    row.confirm=row.distinct=false;
    row.state='unchecked';b.dirty=true;b.resume=false;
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
  if(!b||saving||b.loading||b.storageBlocked||b.session!==operator)return;
  const message=bulkControl('message'), progress=bulkControl('progress');
  const commit=mode==='submit';
  let sent=false;
  try {
    if(!b.rows.length){b.rows=excelSelection(bulkControl('paste').value,b.columns);bulkIndex(b);b.dirty=true;bulkControl('paste').value='';}
    if(!multiFacilityReady||b.register.department==='iycf'&&!centralClinical){await storeBatch(b);message.textContent='Deploy the updated central Apps Script before validating or submitting multi-facility rows.';renderBatch(b);return;}
    if((!donorCoverageReady||b.register.department==='iycf'&&!centralClinical)&&b.rows.some(r=>!isFinished(r)&&b.columns.some(f=>f.donorExtension&&r.data[f.id]))){
      await storeBatch(b);message.textContent='New donor reporting fields require the updated Apps Script. Deploy it, then reload and resume this encrypted batch.';renderBatch(b);return;
    }
    if(!cvdChartReady&&b.rows.some(r=>!isFinished(r)&&b.columns.some(f=>f.cvdExtension&&r.data[f.id]))){
      await storeBatch(b);message.textContent='WHO South Asia 2019 inputs require the updated Apps Script. Deploy it, then reload and resume this encrypted batch.';renderBatch(b);return;
    }
    if(commit && b.rows.some(r=>['uncertain','unchecked'].includes(r.state)))return;
    const pending=b.rows.filter(r=>!isFinished(r));
    const resume=!commit&&b.resume&&!b.dirty;
    const rows=pending.filter(r=>commit?r.state==='ready':resume?['uncertain','unchecked'].includes(r.state):true);
    if(commit&&!confirm('Submit '+rows.length+' verified visits to '+dataverseRegisterTitle(active)+'? Other rows will remain here.'))return;
    saving=true;b.filter='all';b.page=0;b.pauseRequested=false;
    message.textContent=commit?'Saving verified rows…':'Checking dates, identities and possible duplicates…';
    progress.hidden=false;progress.max=rows.length||1;progress.value=0;renderBatch(b);
    await new Promise(resolve=>setTimeout(resolve,0));
    if(b!==batch)return;
    // Include all pending rows, not just a resumed chunk, when detecting in-paste conflicts.
    const today=clinicalToday(), checks=pending.map(row=>({row,...entryCheck(b.register,row.data,today,true,b.columns)}));
    const {conflicts,duplicates,bagConflicts}=batchRelationships(checks);
    const lookup=new Map(checks.map(check=>[check.row.id,check]));
    const todo=rows.map(r=>lookup.get(r.id));
    if(!commit&&!resume)for(const r of rows)if(r.state!=='uncertain')r.state='unchecked';
    // Preview rechecks the entire paste; known conflicts never get sent for commitment even if a stale row was marked ready.
    if(commit)for(const c of todo){if(conflicts.has(c)||duplicates.has(c)&&!c.row.distinct){c.row.state=conflicts.has(c)?'conflict':'duplicate';c.row.errors=bagConflicts.has(c)?{labBagNo:'The same blood unit appears more than once in this batch.'}:{record:'Review conflicting or repeated visits before submission.'};b.dirty=true;}}
    const sorted=todo.filter(c=>!commit||c.row.state==='ready').sort((a,b)=>(a.visit.key||a.visit.patient).localeCompare(b.visit.key||b.visit.patient)||a.visit.date.localeCompare(b.visit.date)||a.visit.time.localeCompare(b.visit.time));
    const chunks=entryChunks(sorted.map(c=>entryPayload(c.row)));
    if(b.dirty||!b.persisted||!commit&&!resume){if(!await storeBatch(b)){message.textContent='Could not securely save this batch draft. Free browser storage or sign in again, then retry. No rows submitted.';return;}b.dirty=false;}
    if(!clinicalEntryReady){
      for(const c of checks){if(c.row.state==='uncertain')continue;c.row.errors=c.errors;c.row.warnings=c.warnings;c.row.state=Object.keys(c.errors).length?'error':conflicts.has(c)?'conflict':duplicates.has(c)?'duplicate':c.warnings.length?'review':'unchecked';if(c.row.state==='conflict')c.row.errors=bagConflicts.has(c)?{labBagNo:'The same blood unit appears more than once in this batch.'}:{patientId:'Personal details differ for the same identifier.'};if(c.row.state==='duplicate')c.row.errors={record:'Check for a repeated visit in this paste.'};}
      await storeBatch(b,checks.map(c=>c.row));message.textContent='Local checks only. Update the Dataverse Apps Script to verify patients and enable bulk submission.';return;
    }
    b.resume=!commit;
    const excluded=b.rows.filter(r=>r.state==='excluded'&&!r.discarded), excludedMap=new Map(excluded.map(r=>[r.id,r]));
    for(const part of entryChunks(excluded.map(entryPayload))){
      if(b.pauseRequested)break;
      await callBackend('clinicalBatch',b.session.token,b.register.tab,part,'discard');if(b!==batch)return;
      const changed=part.map(i=>excludedMap.get(i.id));for(const r of changed)r.discarded=true;
      if(!await storeBatch(b,changed))throw new Error('Draft storage unavailable.');
    }
    let processed=0;const started=performance.now();
    for(const chunk of chunks){
      if(b.pauseRequested||b!==batch||b.session!==operator)break;
      const changed=chunk.map(item=>lookup.get(item.id).row);
      if(commit){
        for(const r of changed)r.state='uncertain';
        if(!await storeBatch(b,changed)){for(const r of changed)r.state='ready';throw new Error('Receipt storage unavailable. This request was not submitted.');}
      }
      if(b!==batch||b.session!==operator)return;
      sent=true;
      const response=await callBackend('clinicalBatch',b.session.token,b.register.tab,chunk,mode);
      if(b!==batch||b.session!==operator)return;
      if(response?.rows?.length!==chunk.length)throw new Error('Incomplete receipt list.');
      // Validate every receipt before changing any local receipt state.
      response.rows.forEach((result,i)=>{if(result.id!==chunk[i].id||!['error','saved','review','duplicate','conflict','ready'].includes(result.state)||(result.state==='saved'&&(!result.ok||!result.patientId||!result.serial))||(commit&&result.state==='ready'))throw new Error('Unconfirmed row.');});
      for(const result of response.rows){
        const check=lookup.get(result.id),r=check.row;
        Object.assign(r,{state:result.state,errors:result.errors||{},warnings:result.warnings||[],link:result.link||''});
        if(r.state==='saved')Object.assign(r,{serial:result.serial,patientId:result.patientId,masterSync:result.masterSync,...(result.monthlySerial?{monthlySerial:result.monthlySerial}:{})});
        else if(conflicts.has(check)){r.state='conflict';r.errors=bagConflicts.has(check)?{labBagNo:'The same blood unit appears more than once in this batch.'}:{patientId:'Another row with this identifier has different personal details.'};}
        else if(duplicates.has(check)&&!r.distinct&&r.state==='ready'){r.state='duplicate';r.errors={record:'Check for a repeated visit in this paste.'};}
      }
      if(!await storeBatch(b,changed)){for(const r of changed)r.state='uncertain';throw new Error('Receipt response could not be stored securely. Revalidate original receipt IDs.');}
      processed+=chunk.length;progress.value=processed;message.textContent=processed+' of '+rows.length+(commit?' processed…':' checked…');
    }
    const count=b.rows.filter(r=>r.state==='saved').length, left=b.rows.filter(r=>r.state==='ready').length;
    b.resume=b.rows.some(r=>['unchecked','uncertain'].includes(r.state));
    const masterPending=b.rows.filter(r=>r.state==='saved'&&['pending','not-configured'].includes(r.masterSync)).length;
    if(commit)recordSaveTime(performance.now()-started,rows.filter(r=>r.state==='saved').length);
    message.textContent=count+' of '+b.rows.length+' saved. '+(b.pauseRequested?'Paused. '+left+' ready; continue when connected.':b.rows.every(isFinished)?'Keep your receipts and clear this batch when finished.':'Choose a status to filter. Review or correct the remaining rows here.')+(masterPending?' '+masterPending+' source records saved; master tracker sync pending.':'');
  }catch(error){
    if(b===batch&&!handleExpired(error)){b.resume=b.rows.some(r=>['unchecked','uncertain'].includes(r.state));message.textContent=(error.message||'Connection interrupted.')+(sent?' Revalidate original receipts before retrying.':'');}
  }finally{
    if(b===batch){saving=false;b.pauseRequested=false;progress.hidden=true;renderBatch(b);}
  }
}

bulkControl('pause').onclick=()=>{if(batch&&saving){batch.pauseRequested=true;bulkControl('pause').disabled=true;bulkControl('message').textContent='Pausing after current request…';}};
bulkControl('paste').addEventListener('paste',()=>{
  // Native paste fills the textarea before this callback; never auto-submit.
  setTimeout(()=>{if(batch&&!batch.rows.length&&!saving&&bulkControl('paste').value.trim())runBatch('preview');},0);
});
bulkControl('receipts').onclick=()=>{
  const b=batch;if(!b||saving||!b.rows.length)return;
  const csv=v=>{
    let text=String(v??'');
    // Spreadsheet formula injection is disallowed in downloaded reports.
    if(/^[=+@-]/.test(text.trimStart())||/^[\t\r]/.test(text))text="'"+text;
    return '"'+text.replaceAll('"','""')+'"';
  };
  const lab=b.register.tab==='Lab Blood Transfusion Issue';
  const lines=[['Excel row','Status','Receipt ID','Patient ID','Register serial',...(lab?['Monthly issue serial']:[]),'Check / reason'].map(csv).join(',')];
  for(const r of b.rows)lines.push([r.number,bulkLabels[r.state],r.id,r.patientId||'',r.serial||'',...(lab?[r.monthlySerial||'']:[]),r.state==='uncertain'?'Revalidate original receipt':bulkIssue(b,r)].map(csv).join(','));
  const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const link=node('a');link.href=url;link.download=b.register.formNumber+'-'+b.register.tab.replace(/[^a-z0-9_-]+/gi,'-')+'-receipts.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
};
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
  try { await deleteBulkDraft(b); } catch { bulkControl('message').textContent='Draft could not be cleared. Retry after storage is available.'; return; }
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

bulkControl('facility-fill').onclick=async()=>{
 const b=batch,facility=bulkControl('facility').value,message=bulkControl('message');
 if(!b||saving||b.loading||b.storageBlocked||!['Camp 21','Camp 4','Camp 5','Camp 12'].includes(facility))return;
 try{
   if(!b.rows.length){b.rows=excelSelection(bulkControl('paste').value,b.columns);bulkIndex(b);b.dirty=true;bulkControl('paste').value='';}
   const missing=b.rows.filter(r=>!isFinished(r)&&r.state!=='uncertain'&&!r.data.serviceFacility);
   if(!missing.length){renderBatch(b);message.textContent='No editable rows have a missing facility. Resolve uncertain receipts before changing them.';return;}
   if(!confirm('Confirm that all '+missing.length+' unallocated editable rows received their service at '+facility+'. Existing facilities and uncertain or saved receipts will not be changed.')){renderBatch(b);return;}
   for(const r of missing){r.data.serviceFacility=facility;r.state='unchecked';r.errors={};r.warnings=[];r.confirm=r.distinct=false;}
   b.dirty=true;b.resume=false;b.filter='all';b.page=0;renderBatch(b);
   const stored=await storeBatch(b);if(batch===b)message.textContent=stored?'Facility filled for '+missing.length+' rows. Revalidate before submission.':'Facility filled in memory; encrypted draft was not confirmed. Keep your Excel source.';
 }catch(e){message.textContent=e.message;}
};
