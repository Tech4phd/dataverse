// Data-management review packages are metadata only. Authorization, current
// source evidence, revision checks and audit history are enforced by the server.
(() => {
  'use strict';
  const dialog=byId('workflow-stages-dialog');
  const createForm=byId('wf-create-form'),assignForm=byId('wf-assign-form'),attestForm=byId('wf-attest-form');
  const filters={tab:byId('wf-filter-tab'),site:byId('wf-filter-site'),month:byId('wf-filter-month'),stage:byId('wf-filter-stage'),action:byId('wf-filter-actionable')};
  const stageNames={entry:'Service point',assistant_mis:'Assistant Officer MIS',mis_officer:'MIS Officer',mis_manager:'MIS Manager',meal:'MEAL Coordinator'};
  const evidenceLabels={unchecked:'Not checked',verified:'Last check verified',changed:'Source changed after check',unavailable:'Source unavailable'};
  const returnReasons=new Set(['missing-data','validation-issues','source-changed','correction-needed','other-review-needed','assignment-changed']);
  const approvalReasons=new Set(['ready','dqa-reviewed','reconciled','report-reviewed','release-approved']);
  const defaults={entry:'ready',assistant_mis:'dqa-reviewed',mis_officer:'reconciled',mis_manager:'report-reviewed',meal:'release-approved'};
  const countLabels={rows:'Source rows',flagged:'Flagged rows',unverifiedDates:'Unverified dates',unverifiedSites:'Unverified service sites',invalidReceipts:'Invalid receipts',duplicateReceipts:'Duplicate receipts'};
  let generation=0,session=null,catalog=null,items=[],selectedId='',page=1,working=false,reading=false;
  const pageSize=24,own=(a)=>a&&a.userId===session?.userId&&a.enabled===true;
  const safe=value=>typeof value==='string'||typeof value==='number'?String(value).slice(0,300):'';
  const title=value=>safe(value).replace(/[_-]+/g,' ').replace(/\b\w/g,s=>s.toUpperCase());
  const options=arr=>Array.isArray(arr)?arr.filter(o=>o&&typeof o.value==='string'):[];
  const choiceLabel=(arr,value)=>safe(options(arr).find(o=>o.value===value)?.label)||safe(value)||'Not specified';
  const stageLabel=value=>stageNames[value]||choiceLabel(catalog?.stages,value)||title(value);
  const tabLabel=value=>dataverseRegisterDisplay(value,choiceLabel(catalog?.registers,value));
  const siteLabel=value=>choiceLabel(catalog?.sites,value);
  const accountLabel=value=>{const a=catalog?.accounts?.find(a=>a.userId===value);return a?(safe(a.displayName)||safe(a.userId))+(a.displayName&&a.displayName!==a.userId?' · '+safe(a.userId):''):safe(value)||'—';};
  const nowMonth=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit'}).format(new Date()).replace(/[^0-9]/g,'-').slice(0,7);
  const dateText=value=>{const date=new Date(value);return value&&Number.isFinite(date.getTime())?new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dhaka',dateStyle:'medium',timeStyle:'short'}).format(date)+' BD time': '—';};
  const make=(tag,text,cls)=>node(tag,text,cls);
  const valid=(g)=>dialog.open&&operator===session&&generation===g&&!!session;
  function tell(text,kind=''){const msg=byId('wf-message');msg.textContent=text;msg.dataset.kind=kind;}
  function selectOptions(select,rows,placeholder,preserve=true){
    const previous=preserve?select.value:'';
    select.replaceChildren(new Option(placeholder,''),...options(rows).map(o=>new Option(select===filters.tab||select===createForm.elements.tab||select===assignForm.elements.tab||select===attestForm.elements.tab?dataverseRegisterDisplay(o.value,safe(o.label)||safe(o.value)):safe(o.label)||safe(o.value),o.value)));
    if(options(rows).some(o=>o.value===previous))select.value=previous;
  }
  function localMonth(){const input=createForm.elements.month;input.value=nowMonth();input.max=nowMonth();}
  function enabledEntries(){return Array.isArray(catalog?.assignments)?catalog.assignments.filter(a=>own(a)&&a.stage==='entry'):[];}
  const attested=(tab,site)=>Array.isArray(catalog?.attestations)&&catalog.attestations.some(a=>a.tab===tab&&a.site===site&&a.verified===true);
  const confirmedEntries=()=>enabledEntries().filter(a=>['Camp 21','Camp 4','Camp 5','Camp 12'].includes(a.site)&&attested(a.tab,a.site));
  function siteOptionsForTab(tab,entries=null){
    const register=options(catalog?.registers).find(r=>r.value===tab);
    const allowed=register?.sites;
    let result=options(catalog?.sites).filter(s=>!tab||Array.isArray(allowed)&&allowed.includes(s.value));
    if(entries)result=result.filter(s=>entries.some(a=>a.tab===tab&&a.site===s.value));
    result=result.filter(s=>['Camp 21','Camp 4','Camp 5','Camp 12'].includes(s.value));
    return result;
  }
  function syncCreateSites(){const rows=siteOptionsForTab(createForm.elements.tab.value,confirmedEntries());selectOptions(createForm.elements.site,rows,'Select service scope');if(rows.length===1)createForm.elements.site.value=rows[0].value;createForm.querySelector('[type=submit]').disabled=working||!rows.length;}
  function syncAttestSites(){const rows=siteOptionsForTab(attestForm.elements.tab.value);selectOptions(attestForm.elements.site,rows,'Select service facility');if(rows.length===1)attestForm.elements.site.value=rows[0].value;}
  function syncAssignSites(){const rows=siteOptionsForTab(assignForm.elements.tab.value);selectOptions(assignForm.elements.site,rows,'Select service scope');if(rows.length===1)assignForm.elements.site.value=rows[0].value;}
  function setWorking(flag){working=flag;dialog.setAttribute('aria-busy',String(flag||reading));
    for(const b of [byId('wf-refresh'),createForm.querySelector('[type=submit]'),assignForm.querySelector('[type=submit]'),attestForm.querySelector('[type=submit]'),byId('wf-detail').querySelector('[type=submit]')])if(b)b.disabled=flag;
    if(!flag){createForm.querySelector('[type=submit]').disabled=!confirmedEntries().some(a=>a.tab===createForm.elements.tab.value);const actionForm=byId('wf-detail').querySelector('.wf-action-form');if(actionForm)actionForm.querySelector('[type=submit]').disabled=!actionForm.querySelector('select').value;}
  }
  function wipe(){
    generation++;session=null;catalog=null;items=[];selectedId='';page=1;working=false;reading=false;
    byId('wf-access').hidden=true;byId('wf-create-section').hidden=true;byId('wf-queue-section').hidden=true;byId('wf-assign-section').hidden=true;
    byId('wf-scope-note').textContent='';byId('wf-create-scope-note').textContent='';byId('wf-queue-count').textContent='';byId('wf-page-label').textContent='';
    byId('wf-scope-chips').replaceChildren();byId('wf-items').replaceChildren();byId('wf-assignment-list').replaceChildren();byId('wf-attestation-list').replaceChildren();
    byId('wf-detail').replaceChildren(make('p','Select a package to review its metadata.','muted'));
    byId('wf-pagination').hidden=true;
    createForm.reset();assignForm.reset();attestForm.reset();
    for(const el of dialog.querySelectorAll('select'))el.replaceChildren();
    assignForm.elements.enabled.replaceChildren(new Option('Enabled','true'),new Option('Disabled','false'));
    attestForm.elements.verified.replaceChildren(new Option('Select action',''),new Option('Confirm facility coding and source','true'),new Option('Revoke / source mixed or uncertain','false'));
    byId('wf-attest-confirm-wrap').hidden=true;attestForm.elements.confirm.required=false;
    filters.month.value='';filters.action.checked=false;
    for(const el of dialog.querySelectorAll('[data-wf-stage]'))delete el.dataset.wfAssigned;
    dialog.removeAttribute('aria-busy');tell('Open the workflow to check your assigned scope.');
  }
  function close(){if(dialog.open)dialog.close();wipe();}
  // Called by the shared logout/history guard, including expiry. All fetched
  // metadata and account lists are removed even if a request is in flight.
  window.closeDataWorkflow=close;
  dialog.addEventListener('close',()=>{if(!dialog.open)wipe();});
  function closeFromUser(e){
    e.preventDefault();
    if(working){tell('A review operation is still awaiting confirmation. Please wait.','warning');return;}
    close();
  }
  dialog.querySelector('form[method="dialog"]').addEventListener('submit',closeFromUser);
  dialog.addEventListener('cancel',closeFromUser);
  const open=byId('open-data-workflow');
  open.addEventListener('click',()=>{
    if(!operator||saving)return;
    wipe();session=operator;dialog.showModal();localMonth();reload(true);
  });
  byId('wf-refresh').addEventListener('click',()=>reload(true));
  byId('wf-print').addEventListener('click',()=>{
    document.documentElement.classList.add('wf-print-mode');
    window.print();
    document.documentElement.classList.remove('wf-print-mode');
  });
  window.addEventListener('afterprint',()=>document.documentElement.classList.remove('wf-print-mode'));
  function renderCatalog(){
    const entries=enabledEntries(),assignments=Array.isArray(catalog?.assignments)?catalog.assignments:[];
    const assigned=assignments.filter(own),stages=[...new Set(assigned.map(a=>a.stage))];
    byId('wf-access').hidden=false;
    byId('wf-scope-note').textContent=catalog.admin===true?
      'Administrator: review assignment coverage and package metadata; transition actions still require the assigned stage.':
      assigned.length?'Your queue and actions are limited to your enabled register, service-scope and stage assignments.':'No enabled workflow assignments. Contact your administrator to request a scoped assignment; the architecture is available for reference.';
    byId('wf-scope-chips').replaceChildren(...stages.map(s=>make('span',stageLabel(s),'wf-chip')));
    for(const el of dialog.querySelectorAll('[data-wf-stage]'))el.dataset.wfAssigned=String(stages.includes(el.dataset.wfStage));
    byId('wf-create-section').hidden=!entries.length;
    const confirmed=confirmedEntries();
    byId('wf-create-scope-note').textContent=confirmed.length?confirmed.length+' enabled entry scope(s) with confirmed facility source attestation.':'No assigned source has a confirmed facility source attestation. Ask the administrator to verify the source before creating a package.';
    const createTabs=options(catalog.registers).filter(r=>confirmed.some(a=>a.tab===r.value));
    selectOptions(createForm.elements.tab,createTabs,'Select register');
    if(createTabs.length===1)createForm.elements.tab.value=createTabs[0].value;
    syncCreateSites();if(!createForm.elements.month.value)localMonth();
    byId('wf-queue-section').hidden=false;
    selectOptions(filters.tab,catalog.registers,'All registers');
    selectOptions(filters.site,catalog.sites,'All service scopes');
    selectOptions(filters.stage,catalog.stages,'All stages');
    byId('wf-assign-section').hidden=catalog.admin!==true;
    if(catalog.admin===true){
      selectOptions(assignForm.elements.tab,catalog.registers,'Select register');syncAssignSites();
      selectOptions(assignForm.elements.stage,catalog.stages,'Select review layer');
      const accounts=Array.isArray(catalog.accounts)?catalog.accounts:[];
      selectOptions(assignForm.elements.userId,accounts.filter(a=>typeof a.userId==='string').map(a=>({value:a.userId,label:accountLabel(a.userId)+(a.role?' · '+safe(a.role):'')})),'Select account');
      selectOptions(attestForm.elements.tab,catalog.registers,'Select register');syncAttestSites();
      renderAssignments();renderAttestations();
    }else{
      byId('wf-assignment-list').replaceChildren();byId('wf-attestation-list').replaceChildren();
      for(const s of [assignForm.elements.tab,assignForm.elements.site,assignForm.elements.stage,assignForm.elements.userId,attestForm.elements.tab,attestForm.elements.site])s.replaceChildren();
    }
  }
  function renderAttestations(){
    const target=byId('wf-attestation-list');target.replaceChildren();
    if(catalog?.admin!==true)return;
    const records=Array.isArray(catalog.attestations)?catalog.attestations:[];
    target.append(make('p',records.length?records.length+' source attestation record(s).':'No facility source attestation has been configured.','muted'));
    for(const a of records.slice(0,100)){
      const row=make('div','','wf-assignment'),scope=make('div'),state=make('div');
      scope.append(make('strong',tabLabel(a.tab)),make('p',siteLabel(a.site),'muted'));
      const b=make('span',a.verified===true?'Facility scope attested':'Revoked / not verified','wf-badge');b.dataset.evidence=a.verified===true?'verified':'unavailable';
      state.append(b,make('p',dateText(a.at)+' · '+accountLabel(a.userId),'muted'));
      const edit=make('button','Select source','button');edit.type='button';edit.onclick=()=>{if(working)return;attestForm.elements.tab.value=a.tab;syncAttestSites();attestForm.elements.site.value=a.site;attestForm.elements.verified.value='';attestForm.elements.confirm.checked=false;attestForm.elements.verified.dispatchEvent(new Event('change'));attestForm.scrollIntoView({block:'nearest'});};
      row.append(scope,state,edit);target.append(row);
    }
    if(records.length>100)target.append(make('p','Showing the first 100 source declarations; select the exact source in the form to change it.','muted'));
  }
  function renderAssignments(){
    const container=byId('wf-assignment-list');container.replaceChildren();
    if(catalog?.admin!==true)return;
    const assignments=Array.isArray(catalog?.assignments)?catalog.assignments:[];
    container.append(make('p',assignments.length+' configured assignment layer(s).','muted'));
    // Administrative assignment lists are scoped and may be long; do not
    // create thousands of DOM nodes. Existing rows remain editable via the form.
    for(const a of assignments.slice(0,150)){
      const row=make('div','','wf-assignment'),who=make('div'),scope=make('div');
      who.append(make('strong',accountLabel(a.userId)),make('p',stageLabel(a.stage),'muted'));
      scope.append(make('span',tabLabel(a.tab)),make('p',siteLabel(a.site),'muted'));
      const status=make('div'),badge=make('span',a.enabled===true?'Enabled':'Disabled','wf-chip'),edit=make('button','Select','button');
      edit.type='button';edit.addEventListener('click',()=>{if(working)return;assignForm.elements.tab.value=a.tab;syncAssignSites();assignForm.elements.site.value=a.site;assignForm.elements.stage.value=a.stage;assignForm.elements.userId.value=a.userId;assignForm.elements.enabled.value=String(a.enabled===true);assignForm.scrollIntoView({block:'nearest'});});
      status.append(badge,edit);row.append(who,scope,status);container.append(row);
    }
    if(assignments.length>150)container.append(make('p','Showing the first 150 assignments. To change any assignment, choose its exact register, site, layer and account above.','muted'));
  }
  function statusLabel(item){return title(item.status)||'Status not provided';}
  function actionLabel(action,item){
    if(action==='submit')return 'Submit for first review';
    if(action==='approve')return item.stage==='meal'?'Approve reporting readiness':'Approve and hand off';
    if(action==='return')return 'Return for correction';
    if(action==='reopen')return 'Reopen changed package';
    if(action==='verify')return 'Verify current source evidence';
    return title(action);
  }
  const availableActions=item=>Array.isArray(item?.actions)?item.actions.filter(a=>['submit','approve','return','reopen','verify'].includes(a)):[];
  const badge=(item)=>{const b=make('span',evidenceLabels[item.evidenceStatus]||'Evidence not checked','wf-badge');if(evidenceLabels[item.evidenceStatus])b.dataset.evidence=item.evidenceStatus;return b;};
  const attestationBadge=item=>{const b=make('span',item.attestationStatus==='confirmed'?'Facility source attested':'Facility source unconfirmed','wf-badge');b.dataset.evidence=item.attestationStatus==='confirmed'?'verified':'unavailable';return b;};
  function matching(){return items.filter(i=>(!filters.tab.value||i.tab===filters.tab.value)&&(!filters.site.value||i.site===filters.site.value)&&(!filters.month.value||i.month===filters.month.value)&&(!filters.stage.value||i.stage===filters.stage.value)&&(!filters.action.checked||availableActions(i).length));}
  function renderQueue(){
    const list=matching(),pages=Math.max(1,Math.ceil(list.length/pageSize));page=Math.min(page,pages);
    byId('wf-queue-count').textContent=list.length+' matching / '+items.length+' available packages';
    const target=byId('wf-items');target.replaceChildren();
    if(!list.length)target.append(make('p','No package matches the current filters.','muted'));
    for(const i of list.slice((page-1)*pageSize,page*pageSize)){
      const card=make('article','','wf-item');card.dataset.selected=String(i.id===selectedId);
      const head=make('div','','wf-item-head');head.append(make('strong',tabLabel(i.tab)),make('span',statusLabel(i),'wf-chip'));
      card.append(head,make('p',[safe(i.month),siteLabel(i.site),stageLabel(i.stage)].filter(Boolean).join(' · '),'muted'));
      const chips=make('div','','wf-chips');chips.append(badge(i),attestationBadge(i));if(availableActions(i).length)chips.append(make('span','Action available','wf-chip'));card.append(chips);
      const row=make('div','','actions'),button=make('button','Review package','button');button.type='button';button.setAttribute('aria-pressed',String(i.id===selectedId));
      button.onclick=()=>{if(working)return;selectedId=i.id;renderQueue();if(innerWidth<=760)byId('wf-detail').scrollIntoView({block:'nearest'});};row.append(button);card.append(row);target.append(card);
    }
    byId('wf-pagination').hidden=pages<=1;byId('wf-page-prev').disabled=page===1;byId('wf-page-next').disabled=page===pages;byId('wf-page-label').textContent='Page '+page+' of '+pages;
    if(!items.some(i=>i.id===selectedId))selectedId='';
    renderDetail();
  }
  function renderDetail(){
    const target=byId('wf-detail'),item=items.find(i=>i.id===selectedId);target.replaceChildren();
    if(!item){target.append(make('p','Select a package to review its metadata.','muted'));return;}
    target.append(make('h4',tabLabel(item.tab)),make('p',safe(item.month)+' · '+siteLabel(item.site),'muted'),make('p','Review layer: '+stageLabel(item.stage)+' · '+statusLabel(item)),badge(item),attestationBadge(item));
    const dl=make('dl','','wf-detail-grid');
    function fact(name,value){const g=make('div');g.append(make('dt',name),make('dd',value));dl.append(g);}
    fact('Revision',Number.isInteger(item.revision)?String(item.revision):safe(item.revision)||'—');
    fact('Updated',dateText(item.updatedAt));fact('Package ID',safe(item.id));
    for(const [key,label] of Object.entries(countLabels)){const value=item.counts?.[key];fact(label,Number.isFinite(value)?String(value):'Not checked');}
    target.append(dl,make('small','Counts describe the most recent server check, not a frozen export. Verify source evidence before progressing. Patient records are not shown here.'));
    const acts=availableActions(item);
    if(acts.length){
      const actionForm=make('form','','wf-action-form'),actionLabelEl=make('label','Action','field'),actionSelect=make('select');actionSelect.required=true;
      actionSelect.setAttribute('aria-label','Workflow action');
      actionSelect.append(new Option('Select an action',''),...acts.map(a=>new Option(actionLabel(a,item),a)));actionLabelEl.append(actionSelect);
      const reasonLabel=make('label','Operational reason','field'),reason=make('select');reason.setAttribute('aria-label','Operational reason');reasonLabel.append(reason);reasonLabel.hidden=true;
      const help=make('p','Select an action to see its effect.','muted'),submit=make('button','Confirm action','button primary');submit.type='submit';submit.disabled=true;
      actionForm.append(actionLabelEl,reasonLabel,help,submit);
      const setReason=()=>{
        const action=actionSelect.value;submit.textContent=action?actionLabel(action,item):'Confirm action';submit.disabled=!action||working;
        reasonLabel.hidden=action==='verify'||!action;reason.required=!reasonLabel.hidden;
        const preferred=action==='submit'?'ready':defaults[item.stage];
        const allowed=action==='return'||action==='reopen'?returnReasons:new Set(preferred?[preferred]:[]);
        selectOptions(reason,options(catalog.reasons).filter(r=>allowed.has(r.value)),'Select reason',false);
        if(action==='submit'||action==='approve'){if(options(catalog.reasons).some(r=>r.value===preferred))reason.value=preferred;}
        help.textContent=action==='verify'?'Check source changes without sending or exporting records.':
          action==='return'?'Return the package for correction through the existing authorised register workflow.':
          action==='reopen'?'Clear prior review progress and restart the package because evidence or assignments changed.':
          action==='approve'&&item.stage==='meal'?'Approve internal readiness only. This does not send a report.':
          action==='approve'?'Complete this review layer and hand off to the next assigned stage.':
          action==='submit'?'Submit this period/register package to the first MIS review layer.':'Select an action to see its effect.';
      };
      actionSelect.onchange=setReason;
      actionForm.onsubmit=e=>{e.preventDefault();if(working||!acts.includes(actionSelect.value)||(!reasonLabel.hidden&&!reason.value))return;
        const action=actionSelect.value,reasonCode=reasonLabel.hidden?'':reason.value;
        if(action!=='verify'&&!confirm(actionLabel(action,item)+' for '+tabLabel(item.tab)+' · '+safe(item.month)+' · '+siteLabel(item.site)+'?'))return;
        mutate('transition',{id:item.id,revision:item.revision,action,reason:reasonCode},actionLabel(action,item)+' saved.');};
      target.append(actionForm);
    }else target.append(make('p','No action is permitted for your account at this stage.','muted'));
    const h=make('h4','Audit history'),history=make('ol','','wf-audit-list');target.append(h,history);
    const entries=Array.isArray(item.history)?item.history:[];
    if(!entries.length)history.append(make('li','No audit event available.'));
    for(const e of entries.slice().reverse().slice(0,100)){
      const li=make('li');
      li.append(make('strong',actionLabel(safe(e.action),{stage:e.stage})||title(e.action)),make('p',stageLabel(e.stage)+' · '+accountLabel(e.userId)+' · '+dateText(e.at),'muted'));
      if(e.reason)li.append(make('small',choiceLabel(catalog.reasons,e.reason)));history.append(li);
    }
    if(entries.length>100)history.append(make('li','Showing the latest 100 audit events.'));
  }
  async function reload(withCatalog=false,successText=''){
    if(reading||!session||!dialog.open)return;
    const g=generation,current=session;reading=true;dialog.setAttribute('aria-busy','true');
    if(!successText)tell('Checking assigned package scope and queue…');
    try{
      if(withCatalog||!catalog){
        const response=await callBackend('workflowStages',current.token,'catalog',{});
        if(!valid(g))return;
        if(!response||!Array.isArray(response.stages)||!Array.isArray(response.assignments))throw Error('Workflow service returned an unexpected catalog.');
        catalog=response;renderCatalog();
      }
      const response=await callBackend('workflowStages',current.token,'list',{});
      if(!valid(g))return;
      if(!response||!Array.isArray(response.items))throw Error('Workflow service returned an unexpected queue.');
      items=response.items.filter(i=>i&&typeof i.id==='string');renderQueue();
      tell(successText||'Current assigned queue loaded.','success');
    }catch(error){
      if(valid(g)&&!handleExpired(error)){
        if(!catalog){byId('wf-access').hidden=true;byId('wf-create-section').hidden=true;byId('wf-queue-section').hidden=true;byId('wf-assign-section').hidden=true;}
        tell((successText?successText+' Queue refresh was not confirmed. ':'Workflow is unavailable or not assigned. ')+safe(error?.message||'Check access or deploy the current Apps Script.'),'warning');
      }
    }finally{if(valid(g)){reading=false;dialog.setAttribute('aria-busy',String(working));}}
  }
  async function mutate(operation,payload,successText){
    if(working||reading||!session||!dialog.open)return;
    const g=generation,current=session;setWorking(true);tell('Waiting for the server to confirm the operation…');
    try{
      const response=await callBackend('workflowStages',current.token,operation,payload);
      if(!valid(g))return;
      if(operation==='assign'?!response?.assignment:operation==='attest'?!response?.attestation:!response?.item)throw Error('The server did not return a confirmed result.');
      if(response.item?.id)selectedId=response.item.id;
      if(operation==='attest'){attestForm.elements.verified.value='';attestForm.elements.confirm.checked=false;attestForm.elements.verified.dispatchEvent(new Event('change'));}
      page=1;
      await reload(operation==='assign'||operation==='attest',successText);
    }catch(error){if(valid(g)&&!handleExpired(error)){
      tell('Operation not confirmed. Refresh the queue to check the current revision and evidence before trying again. '+safe(error?.message),'error');
    }}finally{if(valid(g))setWorking(false);}
  }
  createForm.elements.tab.addEventListener('change',syncCreateSites);
  assignForm.elements.tab.addEventListener('change',syncAssignSites);
  attestForm.elements.tab.addEventListener('change',()=>{syncAttestSites();attestForm.elements.confirm.checked=false;});
  attestForm.elements.site.addEventListener('change',()=>{attestForm.elements.confirm.checked=false;});
  attestForm.elements.verified.addEventListener('change',()=>{const yes=attestForm.elements.verified.value==='true';byId('wf-attest-confirm-wrap').hidden=!yes;attestForm.elements.confirm.required=yes;attestForm.elements.confirm.checked=false;});
  attestForm.onsubmit=e=>{
    e.preventDefault();if(working||reading||catalog?.admin!==true)return;
    const verified=attestForm.elements.verified.value==='true';
    const payload={tab:attestForm.elements.tab.value,site:attestForm.elements.site.value,verified};
    if(!payload.tab||!payload.site||!attestForm.elements.verified.value||verified&&!attestForm.elements.confirm.checked)return tell('Select the exact service facility and explicitly confirm its source coding, or choose revoke.','error');
    const message=verified?'Confirm that you independently verified '+tabLabel(payload.tab)+' · '+siteLabel(payload.site)+' has verified service-facility coding and that unresolved historical rows will be corrected before approval?':'Revoke the service facility source declaration for '+tabLabel(payload.tab)+' · '+siteLabel(payload.site)+'?';
    if(!confirm(message))return;
    mutate('attest',payload,verified?'Facility source attestation saved.':'Source attestation revoked.');
  };
  createForm.onsubmit=e=>{
    e.preventDefault();if(working||reading)return;
    const payload={tab:createForm.elements.tab.value,site:createForm.elements.site.value,month:createForm.elements.month.value};
    if(!payload.tab||!payload.site||!/^\d{4}-\d{2}$/.test(payload.month)||!confirmedEntries().some(a=>a.tab===payload.tab&&a.site===payload.site))return tell('Choose an enabled entry assignment with confirmed facility source attestation and reporting month.','error');
    if(!confirm('Create the '+payload.month+' package for '+tabLabel(payload.tab)+' · '+siteLabel(payload.site)+'?'))return;
    mutate('create',payload,'Package created.');
  };
  assignForm.onsubmit=e=>{
    e.preventDefault();if(working||reading||catalog?.admin!==true)return;
    const payload={tab:assignForm.elements.tab.value,site:assignForm.elements.site.value,stage:assignForm.elements.stage.value,userId:assignForm.elements.userId.value,enabled:assignForm.elements.enabled.value==='true'};
    if(!payload.tab||!payload.site||!payload.stage||!payload.userId)return tell('Choose the register, service scope, review layer and account.','error');
    if(!confirm((payload.enabled?'Enable':'Disable')+' this exact workflow assignment? It does not change the underlying account role or clinical register permissions.'))return;
    mutate('assign',payload,'Workflow assignment updated.');
  };
  for(const el of Object.values(filters))el.addEventListener('change',()=>{page=1;renderQueue();});
  byId('wf-clear-filters').onclick=()=>{for(const [k,el] of Object.entries(filters))if(k==='action')el.checked=false;else el.value='';page=1;renderQueue();};
  byId('wf-page-prev').onclick=()=>{page=Math.max(1,page-1);renderQueue();};
  byId('wf-page-next').onclick=()=>{page++;renderQueue();};
})();
