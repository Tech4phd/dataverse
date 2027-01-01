// Only coarse workspace context and allowlisted clinical field IDs are sent.
// Never read an input's value, selected option, patient ID, clipboard or screen.
(()=>{
  const dialog=byId('live-audit-dialog');
  if(!dialog)return;
  let lastActivity=Date.now(),lastPulse=0,pulseBusy=false,lastOperator=null,presenceBusy=false,eventBusy=false,version=0;
  let presenceRows=[],eventRows=[],next=null,selectionPresence=null,selectionEvent=null,historyRequest=0,latestEvents=true;
  const touch=()=>{lastActivity=Date.now();};
  for(const event of ['focusin','input','pointerdown'])document.addEventListener(event,touch,true);
  const isOpen=id=>Boolean(byId(id)?.open);
  function context(){
    let area='workspace',tab='',field='';
    const adminDialogs={'live-audit-dialog':'audit','account-dashboard':'account','account-creator':'accountCreator','role-creator':'role',
      'sheet-connector':'connections','my-profile':'profile','edits-dialog':'editRequests','clinical-dashboard':'quality'};
    const visibleAdmin=Object.entries(adminDialogs).find(([id])=>isOpen(id));
    if(visibleAdmin)area=visibleAdmin[1];
    else if(isOpen('training-dialog'))area=byId('training-dialog-title')?.textContent==='Form Creator'?'forms':'training';
    else if(currentSection==='guide')area='guide';
    else if(currentSection==='mhpss-workspace')area='mhpss';
    else if(currentSection==='workspace'&&active){
      area=isOpen('record-dialog')?'records':!byId('bulk-panel')?.hidden?'bulk':'clinical';
      tab=active.tab;
      // IDs only; never read any value. A derived/calculated field has no active typing.
      const focus=document.activeElement;
      if(['clinical','bulk'].includes(area)&&operator?.permissions?.[tab]?.write&&!focus?.disabled&&!focus?.readOnly) {
        const candidate=area==='clinical'&&focus?.closest('#record-form')?focus.id:
          area==='bulk'&&isOpen('bulk-editor')&&focus?.closest('#bulk-fields')?focus.name:'';
        if(candidate&&fieldsFor(active).some(f=>f.id===candidate))field=candidate;
      }
    }
    const activity=Date.now()-lastActivity>=30000?'idle':field||saving||area==='mhpss'&&document.activeElement?.closest('#mhpss-content')?'working':'viewing';
    return {area,tab,field,activity};
  }
  async function pulse(){
    if(!operator||operator.expires<=Date.now()||document.hidden||pulseBusy)return;
    const session=operator,now=Date.now();
    if(lastOperator!==session){lastOperator=session;lastPulse=0;lastActivity=now;}
    if(now-lastPulse<12000)return;
    pulseBusy=true;lastPulse=now;
    try{await callBackend('livePresence',session.token,context());}catch{}finally{pulseBusy=false;}
  }
  setInterval(pulse,15000);setTimeout(pulse,3000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){touch();pulse();}});
  const stamp=iso=>iso?new Date(iso).toLocaleString('en-GB',{timeZone:'Asia/Dhaka',dateStyle:'medium',timeStyle:'medium'}):'—';
  const normalized=value=>String(value??'').toLocaleLowerCase();
  const matched=(search,values)=>normalized(values.join(' ')).includes(normalized(search));
  function empty(tbody,columns,message){
    const tr=node('tr'),td=node('td',message);td.colSpan=columns;tr.append(td);tbody.replaceChildren(tr);
  }
  function detail(list,entries) {
    list.replaceChildren();
    for(const [title,value] of entries)list.append(node('dt',title),node('dd',String(value||'—')));
  }
  function renderPresence(){
    const body=byId('live-presence-rows');
    const query=byId('live-presence-search').value.trim();
    const rows=presenceRows.filter(r=>matched(query,[r.userId,r.loginId,r.name,r.role,r.area,dataverseNumberFromTitle(r.register),r.field,r.activity]));
    byId('live-online-count').textContent=String(presenceRows.length);
    const working=presenceRows.filter(r=>r.activity==='working').length;
    byId('live-working-count').textContent=String(working);
    byId('live-idle-count').textContent=String(presenceRows.length-working);
    if(!rows.length)empty(body,5,'No matching recent heartbeats.');
    else body.replaceChildren(...rows.map(r=>{
      const tr=node('tr'),account=node('td'),button=node('button',r.name||r.loginId||r.userId,'button');
      button.type='button';button.onclick=()=>showPresence(r);account.append(button,node('small',[r.loginId,r.role].filter(Boolean).join(' · ')));
      tr.append(account,node('td',[r.area,dataverseNumberFromTitle(r.register)].filter(Boolean).join(' · ')),node('td',r.field||'—'),node('td',r.activity),node('td',stamp(r.lastSeen)));
      return tr;
    }));
    if(selectionPresence){
      const fresh=presenceRows.find(r=>r.userId===selectionPresence);
      if(fresh)showPresence(fresh);
      else detail(byId('live-presence-detail-list'),[['Account',selectionPresence],['Status','No recent heartbeat.']]);
    }
  }
  function showPresence(row){
    selectionPresence=row.userId;byId('live-presence-detail').hidden=false;
    detail(byId('live-presence-detail-list'),[['Account',row.name||row.loginId],['Login ID',row.loginId],['Audit ID',row.userId],
      ['Role',row.role],['Workspace',row.area],['Register',dataverseNumberFromTitle(row.register)],['Focused field',row.field],
      ['Activity',row.activity],['Last heartbeat (Dhaka)',stamp(row.lastSeen)]]);
  }
  async function refreshPresence(){
    if(!dialog.open||document.hidden||!operator?.canManageRecords||presenceBusy)return;
    const session=operator,v=version;presenceBusy=true;
    try{
      const data=await callBackend('livePresenceList',session.token);
      if(v!==version||session!==operator||!dialog.open)return;
      presenceRows=data.rows||[];renderPresence();
      byId('live-presence-status').textContent='Updated '+stamp(data.asOf)+' (Dhaka)';
    }catch(error){
      if(v===version){presenceRows=[];renderPresence();byId('live-presence-status').textContent=error.message||'Live activity unavailable. Deploy updated Code.gs.';}
    }finally{if(v===version)presenceBusy=false;}
  }
  function renderEvents(){
    const body=byId('live-event-rows'),query=byId('live-event-search').value.trim();
    const rows=eventRows.filter(r=>matched(query,[r.userId,r.action,dataverseNumberFromTitle(r.register),r.target,(r.fields||[]).join(' ')]));
    if(!rows.length)empty(body,6,'No matching events.');
    else body.replaceChildren(...rows.map(r=>{
      const tr=node('tr'),button=node('button','Details','button'),last=node('td');
      button.type='button';button.onclick=()=>showEvent(r);last.append(button);
      tr.append(node('td',stamp(r.at)),node('td',r.userId),node('td',r.action),node('td',dataverseNumberFromTitle(r.register)||r.target||'—'),node('td',String(r.count)),last);
      return tr;
    }));
    byId('live-event-older').disabled=!next;
  }
  async function refreshEvents(older=false){
    if(!dialog.open||document.hidden||!operator?.canManageRecords||eventBusy||older&&!next)return;
    const session=operator,v=version;eventBusy=true;
    try{
      const data=await callBackend('liveAuditEvents',session.token,older?next:null);
      if(v!==version||session!==operator||!dialog.open)return;
      eventRows=data.rows||[];next=data.next;latestEvents=!older;renderEvents();
      byId('live-event-status').textContent=(data.initialized?'Loaded '+eventRows.length+' events.':'No committed activity logged yet.')+
        (data.failureAt?' Warning: supplemental log write failed at '+stamp(data.failureAt)+'. Original clinical records/history are retained.':'');
    }catch(error){
      if(v===version){eventRows=[];next=null;renderEvents();byId('live-event-status').textContent=error.message||'Audit unavailable.';}
    }finally{if(v===version)eventBusy=false;}
  }
  function showEvent(row){
    selectionEvent=row;++historyRequest;
    byId('live-event-detail').hidden=false;
    byId('live-event-history').replaceChildren();
    detail(byId('live-event-detail-list'),[['Time (Dhaka)',stamp(row.at)],['Actor (audit ID)',row.userId],['Action',row.action],
      ['Register',dataverseNumberFromTitle(row.register)],['Target account/role',row.target],['Records',row.count],
      ['Changed field names',(row.fields||[]).join(', ')||'—'],['Receipt scope',row.restricted?'Confidential: receipt details omitted':'Authorized record references only']]);
    const controls=byId('live-event-receipts');controls.replaceChildren();
    if(!row.restricted&&row.receipts?.length){
      const label=node('label','Committed receipt','field'),select=node('select');
      for(const receipt of row.receipts)select.add(new Option(receipt,receipt));
      label.append(select);controls.append(label);
      if(row.tab){
        const button=node('button','View current saved record','button');button.type='button';
        button.onclick=()=>showSaved(row,select.value,button);controls.append(button);
      }
      if(row.action==='record edited'&&row.tab){
        const button=node('button','Open authorized committed edit history','button');button.type='button';
        button.onclick=()=>showHistory(row,select.value,button);controls.append(button);
      }
    }
  }
  async function showSaved(row,receipt,button){
    if(row!==selectionEvent||row.restricted||!operator?.canManageRecords)return;
    const v=++historyRequest,session=operator,output=byId('live-event-history');button.disabled=true;
    output.textContent='Loading saved record…';
    try {
      const data=await callBackend('liveAuditRecordDetail',session.token,row.tab,receipt);
      if(v!==historyRequest||session!==operator||row!==selectionEvent||!dialog.open)return;
      output.replaceChildren(node('p','Current committed record as of '+stamp(data.asOf)+'. It may have changed since this audit event. These values are protected clinical information.'));
      const list=node('dl');
      detail(list,(data.fields||[]).map(field=>[field.label,field.value]));output.append(list);
    }catch(error){if(v===historyRequest)output.textContent=error.message||'Saved record unavailable.';}
    finally{button.disabled=false;}
  }
  async function showHistory(row,receipt,button){
    if(row!==selectionEvent||row.restricted||!operator?.canManageRecords)return;
    const v=++historyRequest,session=operator,output=byId('live-event-history');button.disabled=true;
    output.textContent='Loading committed edit history…';
    try {
      const data=await callRegisterBackend(row.tab,'editRecordHistory',session,receipt);
      if(v!==historyRequest||session!==operator||row!==selectionEvent||!dialog.open)return;
      output.replaceChildren(node('p','Saved changes only. These values are protected clinical information.'));
      if(!data.fields?.length)output.append(node('p','No recorded field changes.'));
      for(const field of data.fields||[]){
        const group=node('details'),summary=node('summary',field.label+' · '+field.count+' saved changes');
        group.append(summary);
        for(const change of field.changes||[]){
          const list=node('dl');
          detail(list,[['Editor',change.editor],['Saved at',stamp(change.at)],['Before',change.before],['After',change.after]]);
          group.append(list);
        }output.append(group);
      }
    }catch(error){if(v===historyRequest)output.textContent=error.message||'History unavailable.';}
    finally{button.disabled=false;}
  }
  byId('open-live-audit').onclick=()=>{
    if(!operator?.canManageRecords)return;
    version++;presenceBusy=eventBusy=false;latestEvents=true;dialog.showModal();refreshPresence();refreshEvents();
  };
  dialog.addEventListener('close',()=>{
    version++;historyRequest++;presenceBusy=eventBusy=false;presenceRows=[];eventRows=[];next=null;selectionPresence=selectionEvent=null;
    byId('live-presence-search').value='';byId('live-event-search').value='';
    byId('live-presence-detail').hidden=true;byId('live-event-detail').hidden=true;
    for(const id of ['live-presence-rows','live-presence-detail-list','live-event-rows','live-event-detail-list','live-event-receipts','live-event-history'])byId(id).replaceChildren();
    for(const id of ['live-online-count','live-working-count','live-idle-count','live-presence-status','live-event-status'])byId(id).textContent='—';
    byId('live-event-older').disabled=true;
  });
  byId('live-presence-refresh').onclick=refreshPresence;
  byId('live-presence-search').oninput=renderPresence;
  byId('live-event-search').oninput=renderEvents;
  byId('live-event-refresh').onclick=()=>refreshEvents(false);
  byId('live-event-older').onclick=()=>refreshEvents(true);
  byId('live-presence-detail-close').onclick=()=>{selectionPresence=null;byId('live-presence-detail').hidden=true;byId('live-presence-detail-list').replaceChildren();};
  byId('live-event-detail-close').onclick=()=>{selectionEvent=null;historyRequest++;byId('live-event-detail').hidden=true;for(const id of ['live-event-detail-list','live-event-receipts','live-event-history'])byId(id).replaceChildren();};
  setInterval(refreshPresence,10000);
  setInterval(()=>{if(latestEvents&&!selectionEvent&&!byId('live-event-search').value.trim())refreshEvents(false);},30000);
})();
