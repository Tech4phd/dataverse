// Admin-only account management. Data stays in this authenticated document;
// no credential hash, saved password or session token is ever rendered.
const accountDashboard=byId('account-dashboard');
const accountDashboardEdit=byId('account-dashboard-edit-form');
const accountDashboardPassword=byId('account-dashboard-password-form');
const accountDashboardMessage=byId('account-dashboard-message');
const accountDashboardSearch=byId('account-dashboard-search');
const accountDashboardRole=byId('account-dashboard-role');
const accountDashboardStatus=byId('account-dashboard-status');
const accountDashboardSize=byId('account-dashboard-size');
const accountDashboardColumns=[
  ['loginId','Login User ID'],['fullName','Full name'],['email','Email'],['phone','Contact'],
  ['role','Role'],['status','Status'],['designation','Designation'],['station','Work station'],
  ['supervisorName','Supervisor'],['supervisorPhone','Supervisor contact']
];
let dashboardAccounts=[],dashboardRoles=[],dashboardPage=1,dashboardGeneration=0,dashboardBusy=false,dashboardTarget=null,dashboardMode='',dashboardDirty=false,dashboardFacet=null;
const dashboardFilters=new Map();
let dashboardVerification={email:false,authenticator:false};
function dashboardRenderVerification(){
  byId('account-authenticator-state').textContent=dashboardVerification.authenticator?'Google Authenticator is active. Email OTP remains available when configured.':'Google Authenticator is not enrolled. Set it up using the designated Gmail verification.';
  byId('account-authenticator-setup').textContent=dashboardVerification.authenticator?'Replace Google Authenticator':'Set up Google Authenticator';
  byId('account-authenticator-setup').disabled=dashboardBusy||!dashboardVerification.email;
}
const dashboardLogin=row=>String(row.loginId||row.userId);
const dashboardValue=(row,key)=>key==='loginId'?dashboardLogin(row):key==='role'?String(row.role||''):
  key==='status'?(row.enabled===true?'Active':'Inactive'):String(row.profile?.[key]||'');
const dashboardRoleLabel=role=>dashboardRoles.find(r=>r.value===role)?.label||
  dashboardAccounts.find(r=>r.role===role)?.roleLabel||role||'Unassigned';
const dashboardLabel=(key,value)=>key==='role'?dashboardRoleLabel(value):value||'Not specified';
const dashboardCurrent=id=>dashboardAccounts.find(row=>row.userId===id);
const dashboardButton=(text,action,disabled=false,danger=false)=>{
  const b=node('button',text,'button'+(danger?' access-danger':''));b.type='button';b.disabled=disabled;b.onclick=action;return b;
};
const dashboardAllowed=()=>operator?.canManageRecords===true&&accountDashboard.open===true;
function dashboardCloseEditor(force=false){
  if(!force&&dashboardDirty&&!confirm('Discard unsaved account changes?'))return false;
  dashboardTarget=null;dashboardMode='';dashboardDirty=false;
  byId('account-dashboard-edit').hidden=true;byId('account-dashboard-password').hidden=true;
  byId('account-dashboard-remove-panel').hidden=true;
  accountDashboardEdit.reset();accountDashboardPassword.reset();
  byId('account-dashboard-remove-confirm').value='';
  byId('account-dashboard-remove-final').disabled=true;
  return true;
}
function dashboardCloseFacet(){
  dashboardFacet=null;byId('account-dashboard-facet').hidden=true;
  byId('account-dashboard-facet-options').replaceChildren();byId('account-dashboard-facet-search').value='';
}
function dashboardWipe(){
  ++dashboardGeneration;
  dashboardAccounts=[];dashboardRoles=[];dashboardFilters.clear();
  dashboardPage=1;dashboardBusy=false;dashboardVerification={email:false,authenticator:false};dashboardRenderVerification();dashboardCloseEditor(true);dashboardCloseFacet();
  for(const id of ['account-dashboard-stats','account-dashboard-roles','account-dashboard-head','account-dashboard-rows','account-dashboard-filter-chips'])byId(id).replaceChildren();
  accountDashboardSearch.value='';accountDashboardStatus.value='';accountDashboardSize.value='20';
  accountDashboardRole.replaceChildren(new Option('All roles',''));
  byId('account-dashboard-updated').textContent='';byId('account-dashboard-range').textContent='';
  accountDashboardMessage.textContent='';
}
function dashboardFiltered(){
  const search=accountDashboardSearch.value.trim().toLowerCase(),role=accountDashboardRole.value,status=accountDashboardStatus.value;
  return dashboardAccounts.filter(row=>
    (!role||row.role===role)&&(!status||dashboardValue(row,'status')===status)&&
    [...dashboardFilters].every(([key,values])=>values.has(dashboardValue(row,key)))&&
    (!search||[row.userId,dashboardLogin(row),row.role,row.roleLabel,...Object.values(row.profile||{}),dashboardValue(row,'status')]
      .some(value=>String(value||'').toLowerCase().includes(search))));
}
function dashboardSyncRoleSelect(){
  const preferred=accountDashboardRole.value;
  const roles=new Set([...dashboardRoles.map(r=>r.value),...dashboardAccounts.map(r=>r.role)]);
  accountDashboardRole.replaceChildren(new Option('All roles',''),...[...roles].filter(Boolean).sort((a,b)=>dashboardRoleLabel(a).localeCompare(dashboardRoleLabel(b))).map(role=>new Option(dashboardRoleLabel(role),role)));
  if(roles.has(preferred))accountDashboardRole.value=preferred;
}
function dashboardRenderStats(){
  const active=dashboardAccounts.filter(a=>a.enabled===true).length;
  const groups=new Map(dashboardRoles.map(r=>[r.value,{role:r.value,total:0,active:0}]));
  for(const row of dashboardAccounts){
    const key=row.role||'';
    if(!groups.has(key))groups.set(key,{role:key,total:0,active:0});
    const group=groups.get(key);group.total++;if(row.enabled===true)group.active++;
  }
  const metrics=[['Total accounts',dashboardAccounts.length],['Active (enabled)',active],['Inactive (disabled)',dashboardAccounts.length-active],['Roles with accounts',[...groups.values()].filter(g=>g.total>0).length]];
  byId('account-dashboard-stats').replaceChildren(...metrics.map(([label,count])=>{
    const card=node('div',null,'account-dashboard-metric');card.append(node('span',label),node('strong',String(count)));return card;
  }));
  byId('account-dashboard-roles').replaceChildren(...[...groups.values()].filter(g=>g.role)
    .sort((a,b)=>b.total-a.total||dashboardRoleLabel(a.role).localeCompare(dashboardRoleLabel(b.role))).map(g=>{
      const card=dashboardButton('',()=>{
        accountDashboardRole.value=accountDashboardRole.value===g.role?'':g.role;dashboardPage=1;dashboardRender();
      },dashboardBusy);
      card.className='account-dashboard-role-card';card.setAttribute('aria-pressed',String(accountDashboardRole.value===g.role));
      const bar=node('span',null,'account-dashboard-role-bar'),fill=node('i');fill.style.width=(g.total?100*g.active/g.total:0)+'%';bar.append(fill);
      card.append(node('strong',dashboardRoleLabel(g.role)),bar,node('small',g.total+' total · '+g.active+' active · '+(g.total-g.active)+' inactive'));return card;
    }));
}
function dashboardRenderChips(){
  byId('account-dashboard-filter-chips').replaceChildren(...[...dashboardFilters].map(([key,values])=>
    dashboardButton(accountDashboardColumns.find(c=>c[0]===key)[1]+': '+values.size+' selected ×',()=>{
      dashboardFilters.delete(key);dashboardPage=1;dashboardRender();
    },dashboardBusy)));
}
function dashboardRender(){
  dashboardRenderStats();dashboardRenderChips();
  const filtered=dashboardFiltered(),size=Number(accountDashboardSize.value)||20,pages=Math.max(1,Math.ceil(filtered.length/size));
  dashboardPage=Math.max(1,Math.min(dashboardPage,pages));
  const start=(dashboardPage-1)*size,rows=filtered.slice(start,start+size);
  const header=node('tr');
  for(const [key,label] of accountDashboardColumns){
    const th=node('th');th.scope='col';
    const button=dashboardButton(label+' ▾',()=>dashboardOpenFacet(key),dashboardBusy);
    button.className='account-dashboard-column-filter';
    button.setAttribute('aria-label','Filter '+label);
    button.setAttribute('aria-pressed',String(dashboardFilters.has(key)));
    th.append(button);header.append(th);
  }
  for(const label of ['Password','Actions']){const th=node('th',label);th.scope='col';header.append(th);}
  byId('account-dashboard-head').replaceChildren(header);
  byId('account-dashboard-rows').replaceChildren(...rows.map(row=>{
    const tr=node('tr');tr.dataset.accountId=row.userId;
    for(const [key] of accountDashboardColumns){
      const td=node('td'),value=dashboardValue(row,key);
      if(key==='status'){
        td.append(node('span',value,'account-dashboard-badge'+(row.enabled===true?'':' inactive')));
        const toggle=dashboardButton(row.enabled===true?'Disable':'Enable',()=>dashboardToggleEnabled(row),dashboardBusy||row.editable!==true);
        toggle.classList.add('account-dashboard-status-toggle');
        if(row.editable!==true)toggle.title=row.reason||'Protected account.';
        td.append(toggle);
      }
      else td.textContent=dashboardLabel(key,value);
      if(key==='loginId'&&dashboardLogin(row)!==row.userId)td.append(node('small','Audit ID: '+row.userId));
      tr.append(td);
    }
    const password=node('td');password.append(node('span','Protected'),node('small','Not viewable'));
    const actions=node('td');const group=node('div',null,'account-dashboard-row-actions');
    const edit=dashboardButton('Edit',()=>dashboardOpenEdit(row),dashboardBusy||row.editable!==true);
    const reset=dashboardButton('Reset password',()=>dashboardOpenPassword(row),dashboardBusy||row.passwordResettable!==true);
    const remove=dashboardButton('Remove',()=>dashboardOpenRemove(row),dashboardBusy||row.removable!==true,true);
    for(const b of [edit,reset,remove])if(b.disabled&&!dashboardBusy)b.title=row.reason||'This account is protected.';
    if(privilegedRole(row.role)&&row.editable===true)group.append(node('small','OTP required'));
    group.append(edit,reset,remove);actions.append(group);tr.append(password,actions);return tr;
  }));
  if(!rows.length){const tr=node('tr'),td=node('td','No matching accounts.');td.colSpan=accountDashboardColumns.length+2;tr.append(td);byId('account-dashboard-rows').append(tr);}
  byId('account-dashboard-range').textContent=filtered.length?
    (start+1)+'–'+(start+rows.length)+' of '+filtered.length+' matching · '+dashboardAccounts.length+' total · Page '+dashboardPage+' of '+pages:
    '0 matching · '+dashboardAccounts.length+' total';
  byId('account-dashboard-prev').disabled=dashboardBusy||dashboardPage<=1;
  byId('account-dashboard-next').disabled=dashboardBusy||dashboardPage>=pages;
}
function dashboardFacetValues(key){
  return [...new Set(dashboardAccounts.map(row=>dashboardValue(row,key)))].sort((a,b)=>dashboardLabel(key,a).localeCompare(dashboardLabel(key,b)));
}
function dashboardRenderFacet(){
  if(!dashboardFacet)return;
  const {key,selected}=dashboardFacet,term=byId('account-dashboard-facet-search').value.trim().toLowerCase();
  const values=dashboardFacetValues(key).filter(value=>dashboardLabel(key,value).toLowerCase().includes(term)||value.toLowerCase().includes(term));
  const count=values.filter(v=>selected.has(v)).length,master=byId('account-dashboard-facet-all');
  master.checked=values.length>0&&count===values.length;master.indeterminate=count>0&&count<values.length;master.disabled=!values.length||dashboardBusy;
  byId('account-dashboard-facet-options').replaceChildren(...values.map(value=>{
    const label=node('label'),input=node('input');input.type='checkbox';input.checked=selected.has(value);input.disabled=dashboardBusy;
    input.onchange=()=>{if(input.checked)selected.add(value);else selected.delete(value);const n=values.filter(v=>selected.has(v)).length;master.checked=n===values.length;master.indeterminate=n>0&&n<values.length;};
    label.append(input,node('span',dashboardLabel(key,value)));return label;
  }));
  master.onchange=()=>{for(const value of values){if(master.checked)selected.add(value);else selected.delete(value);}dashboardRenderFacet();};
}
function dashboardOpenFacet(key){
  if(!dashboardAllowed()||dashboardBusy)return;
  dashboardFacet={key,selected:new Set(dashboardFilters.get(key)||dashboardFacetValues(key))};
  byId('account-dashboard-facet-title').textContent='Filter: '+accountDashboardColumns.find(c=>c[0]===key)[1];
  byId('account-dashboard-facet-search').value='';
  byId('account-dashboard-facet').hidden=false;dashboardRenderFacet();byId('account-dashboard-facet-search').focus();
}
byId('account-dashboard-facet-search').oninput=dashboardRenderFacet;
byId('account-dashboard-facet-close').onclick=dashboardCloseFacet;
byId('account-dashboard-facet-apply').onclick=()=>{
  if(!dashboardFacet||dashboardBusy)return;
  const {key,selected}=dashboardFacet,values=dashboardFacetValues(key);
  if(values.every(value=>selected.has(value)))dashboardFilters.delete(key);else dashboardFilters.set(key,new Set(selected));
  dashboardCloseFacet();dashboardPage=1;dashboardRender();
};
byId('account-dashboard-facet-clear').onclick=()=>{if(dashboardFacet)dashboardFilters.delete(dashboardFacet.key);dashboardCloseFacet();dashboardPage=1;dashboardRender();};
function dashboardSetBusy(busy){
  dashboardBusy=busy;dashboardRenderVerification();
  for(const id of ['account-dashboard-refresh','account-dashboard-create','account-dashboard-live','account-dashboard-clear','account-dashboard-facet-apply','account-dashboard-facet-clear','account-dashboard-search','account-dashboard-role','account-dashboard-status','account-dashboard-size','account-dashboard-remove-confirm','account-dashboard-remove-cancel'])byId(id).disabled=busy;
  for(const form of [accountDashboardEdit,accountDashboardPassword]){
    for(const control of form.querySelectorAll('input,select,button'))control.disabled=busy;
  }
  byId('account-dashboard-remove-final').disabled=busy||dashboardMode!=='remove'||byId('account-dashboard-remove-confirm').value!==dashboardLogin(dashboardTarget||{});
  dashboardRender();
}
async function dashboardLoad(message=''){
  const session=operator,generation=++dashboardGeneration;
  if(!dashboardAllowed())return;
  dashboardSetBusy(true);
  accountDashboardMessage.textContent=message||'Loading account directory…';
  try{
    const catalog=await callBackend('accountManagementList',session.token);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    if(!Array.isArray(catalog?.accounts)||!Array.isArray(catalog?.roles))throw Error('Deploy the latest Main Dataverse Apps Script to enable the account dashboard.');
    dashboardAccounts=catalog.accounts.filter(row=>typeof row.userId==='string');
    dashboardRoles=catalog.roles.filter(role=>typeof role.value==='string');
    dashboardVerification={email:catalog.verification?.email===true,authenticator:catalog.verification?.authenticator===true};dashboardRenderVerification();
    dashboardSyncRoleSelect();
    byId('account-dashboard-updated').textContent='Updated '+new Date().toLocaleString('en-GB',{timeZone:'Asia/Dhaka'});
    accountDashboardMessage.textContent=message||'';
  }catch(error){
    if(session===operator&&generation===dashboardGeneration&&dashboardAllowed()){
      dashboardAccounts=[];dashboardRoles=[];dashboardSyncRoleSelect();accountDashboardMessage.textContent=(message?message+' ':'')+'Account list unavailable: '+error.message+'. Deploy the latest Apps Script if the feature is unavailable.';
    }
  }finally{
    if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())dashboardSetBusy(false);
  }
}
byId('account-authenticator-setup').onclick=async()=>{
  if(dashboardBusy||!dashboardAllowed()||!dashboardVerification.email||!dashboardCloseEditor())return;
  if(dashboardVerification.authenticator&&!confirm('Replace the registered security phone? The previous code will stop working only after the new phone is verified.'))return;
  const session=operator,generation=dashboardGeneration;
  dashboardSetBusy(true);accountDashboardMessage.textContent='Requesting email verification for phone setup…';
  try{
    const otp=await administratorOtp(session,'totp-setup',session.userId,'',true);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const setup=await callBackend('beginAdminTotpSetup',session.token,otp);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const result=await administratorTotpEnroll(session,setup);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    if(result?.enabled!==true)throw Error('Activation could not be confirmed.');
    await dashboardLoad('Google Authenticator is active. Choose it or email OTP for future administrator changes.');
  }catch(error){if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())accountDashboardMessage.textContent=error.message;}
  finally{if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())dashboardSetBusy(false);}
};
function openAccountDashboard(){
  if(!operator?.canManageRecords)return;
  dashboardWipe();accountDashboard.showModal();dashboardLoad();
}
byId('open-account-dashboard').onclick=openAccountDashboard;
byId('account-dashboard-from-creator').onclick=()=>{accountDialog.close();openAccountDashboard();};
byId('account-dashboard-create').onclick=()=>{if(!dashboardBusy&&dashboardCloseEditor()){accountDashboard.close();byId('open-account-creator').click();}};
byId('account-dashboard-live').onclick=()=>{if(!dashboardBusy&&dashboardCloseEditor()){accountDashboard.close();byId('open-live-audit').click();}};
accountDashboard.addEventListener('close',dashboardWipe);
accountDashboardSearch.oninput=()=>{dashboardPage=1;dashboardRender();};
accountDashboardRole.onchange=accountDashboardStatus.onchange=accountDashboardSize.onchange=()=>{dashboardPage=1;dashboardRender();};
byId('account-dashboard-clear').onclick=()=>{dashboardFilters.clear();accountDashboardSearch.value='';accountDashboardRole.value='';accountDashboardStatus.value='';dashboardCloseFacet();dashboardPage=1;dashboardRender();};
byId('account-dashboard-prev').onclick=()=>{dashboardPage--;dashboardRender();};
byId('account-dashboard-next').onclick=()=>{dashboardPage++;dashboardRender();};
byId('account-dashboard-refresh').onclick=()=>{if(!dashboardBusy&&dashboardCloseEditor())dashboardLoad();};
function dashboardBegin(row,mode){
  if(!dashboardAllowed()||dashboardBusy||!dashboardCloseEditor())return false;
  dashboardCloseFacet();dashboardTarget=dashboardCurrent(row.userId);if(!dashboardTarget)return false;
  dashboardMode=mode;accountDashboardMessage.textContent='';return true;
}

async function dashboardToggleEnabled(row){
  // Temporary disable is independent of profile editing, including legacy
  // accounts with incomplete profiles. It never removes the password or role.
  if(!dashboardAllowed()||dashboardBusy||row.editable!==true||!dashboardCloseEditor())return;
  const session=operator,current=dashboardCurrent(row.userId),generation=dashboardGeneration;
  if(!current||current.editable!==true)return;
  const enabled=current.enabled!==true,login=dashboardLogin(current);
  if(!confirm(enabled?'Enable '+login+' again? The existing credentials and assigned role will become usable.':
    'Temporarily disable '+login+'? Sign-in and central sessions will be revoked, but the account, password credential, role and records will be retained. You can enable it later.'))return;
  dashboardSetBusy(true);accountDashboardMessage.textContent=enabled?'Enabling account…':'Disabling account…';
  try{
    let otp;if(privilegedRole(current.role))otp=await administratorOtp(session,'update',current.userId,current.revision);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const result=await callBackend('updateManagedAccount',session.token,current.userId,{enabled,expectedRevision:current.revision},otp);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const updated=result?.account||result;
    if(updated?.userId!==current.userId||updated.enabled!==enabled)throw Error('Status change could not be confirmed. Refresh before retrying.');
    if(current.userId===session.userId&&!enabled){endSession('Your account was disabled. Sign-in is no longer available.');return;}
    dashboardAccounts=dashboardAccounts.map(a=>a.userId===current.userId?updated:a);
    accountDashboardMessage.textContent=enabled?'Account '+login+' enabled again.':
      'Account '+login+' temporarily disabled. Central sessions revoked; credentials, role and historical records retained. Previously issued separate bridge sessions may last until expiry.';
  }catch(error){if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())accountDashboardMessage.textContent='Status change not confirmed: '+error.message;}
  finally{if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())dashboardSetBusy(false);}
}

function dashboardOpenEdit(row){
  if(row.editable!==true||!dashboardBegin(row,'edit'))return;
  const edit=dashboardTarget,form=accountDashboardEdit.elements;
  form.loginId.value=dashboardLogin(edit);
  const options=[...dashboardRoles];
  if(!options.some(r=>r.value===edit.role))options.unshift({value:edit.role,label:edit.roleLabel||edit.role});
  form.role.replaceChildren(...options.map(r=>new Option(r.label,r.value)));
  form.role.value=edit.role;form.enabled.checked=edit.enabled===true;
  for(const key of profileKeys)form[key].value=edit.profile?.[key]||'';
  byId('account-dashboard-edit-context').textContent='Editing '+dashboardLogin(edit)+' · Audit ID '+edit.userId;
  byId('account-dashboard-edit').hidden=false;form.loginId.focus();
}
accountDashboardEdit.addEventListener('input',()=>{dashboardDirty=true;});
byId('account-dashboard-edit-cancel').onclick=()=>dashboardCloseEditor();
accountDashboardEdit.onsubmit=async event=>{
  event.preventDefault();const session=operator,row=dashboardTarget,generation=dashboardGeneration;
  if(!dashboardAllowed()||dashboardBusy||dashboardMode!=='edit'||row?.editable!==true)return;
  const form=accountDashboardEdit.elements,profile=Object.fromEntries(profileKeys.map(key=>[key,form[key].value.trim()]));
  const input={loginId:form.loginId.value.trim().toLowerCase(),role:form.role.value,enabled:form.enabled.checked,profile,expectedRevision:row.revision};
  const accessChanged=input.loginId!==dashboardLogin(row)||input.role!==row.role||input.enabled!==row.enabled;
  if(accessChanged&&!confirm('Apply login ID, role or access-status changes? Current central sessions for this account will be revoked.'))return;
  dashboardSetBusy(true);accountDashboardMessage.textContent='Saving account changes…';
  try{
    let otp;if(privilegedRole(row.role)||privilegedRole(input.role))otp=await administratorOtp(session,'update',row.userId,row.revision);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const result=await callBackend('updateManagedAccount',session.token,row.userId,input,otp);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const updated=result?.account||result;
    if(updated?.userId!==row.userId||!updated.profile)throw Error('The change could not be confirmed. Refresh before retrying.');
    if(row.userId===session.userId&&accessChanged){endSession('Account updated. Sign in again using your current credentials.');return;}
    dashboardAccounts=dashboardAccounts.map(account=>account.userId===row.userId?updated:account);
    dashboardCloseEditor(true);dashboardSyncRoleSelect();
    accountDashboardMessage.textContent='Account updated: '+dashboardLogin(updated)+'.'+(accessChanged?' Central sessions revoked. Separately issued legacy bridge sessions may continue until expiry.':'');
  }catch(error){if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())accountDashboardMessage.textContent='Update not confirmed: '+error.message;}
  finally{if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())dashboardSetBusy(false);}
};
function dashboardOpenPassword(row){
  if(row.passwordResettable!==true||!dashboardBegin(row,'password'))return;
  byId('account-dashboard-password-context').textContent='Reset password for '+dashboardLogin(dashboardTarget)+'. Use a strong, unique password.';
  byId('account-dashboard-password').hidden=false;accountDashboardPassword.elements.password.focus();
}
byId('account-dashboard-password-cancel').onclick=()=>dashboardCloseEditor(true);
accountDashboardPassword.onsubmit=async event=>{
  event.preventDefault();const session=operator,row=dashboardTarget,generation=dashboardGeneration;
  if(!dashboardAllowed()||dashboardBusy||dashboardMode!=='password'||row?.passwordResettable!==true)return;
  const form=accountDashboardPassword.elements;
  if(form.password.value!==form.repeat.value){accountDashboardMessage.textContent='The new passwords do not match.';return;}
  if(!confirm('Reset the password for '+dashboardLogin(row)+' and revoke current central sessions?'))return;
  const password=form.password.value;
  dashboardSetBusy(true);accountDashboardMessage.textContent='Resetting password…';
  try{
    let otp;if(privilegedRole(row.role))otp=await administratorOtp(session,'reset',row.userId,row.revision);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const result=await callBackend('resetManagedPassword',session.token,row.userId,password,row.revision,otp);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    if(result?.reset!==true||result.userId!==row.userId)throw Error('Reset could not be confirmed. Refresh before retrying.');
    if(row.userId===session.userId){endSession('Your password was reset. Sign in again.');return;}
    dashboardCloseEditor(true);
    await dashboardLoad('Password reset for '+dashboardLogin(row)+'. Central sessions revoked. Separate legacy bridge sessions expire within their existing time limit.');
  }catch(error){if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())accountDashboardMessage.textContent='Reset not confirmed: '+error.message;}
  finally{
    if(session===operator&&generation===dashboardGeneration&&dashboardAllowed()){accountDashboardPassword.reset();dashboardSetBusy(false);}
  }
};
function dashboardOpenRemove(row){
  if(row.removable!==true||!dashboardBegin(row,'remove'))return;
  byId('account-dashboard-remove-context').textContent='Remove '+dashboardLogin(dashboardTarget)+' permanently? Existing clinical, staff and historical records will remain. Sign-in and central sessions will be revoked.';
  byId('account-dashboard-remove-panel').hidden=false;byId('account-dashboard-remove-confirm').focus();
}
byId('account-dashboard-remove-cancel').onclick=()=>dashboardCloseEditor(true);
byId('account-dashboard-remove-confirm').oninput=()=>{byId('account-dashboard-remove-final').disabled=dashboardBusy||dashboardMode!=='remove'||byId('account-dashboard-remove-confirm').value!==dashboardLogin(dashboardTarget||{});};
byId('account-dashboard-remove-final').onclick=async()=>{
  const session=operator,row=dashboardTarget,generation=dashboardGeneration;
  if(!dashboardAllowed()||dashboardBusy||dashboardMode!=='remove'||row?.removable!==true||byId('account-dashboard-remove-confirm').value!==dashboardLogin(row))return;
  dashboardSetBusy(true);accountDashboardMessage.textContent='Removing account…';
  try{
    let otp;if(privilegedRole(row.role))otp=await administratorOtp(session,'remove',row.userId,row.revision);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    const result=await callBackend('removeAccount',session.token,row.userId,row.revision,otp);
    if(session!==operator||generation!==dashboardGeneration||!dashboardAllowed())return;
    if(result?.removed!==true||result.userId!==row.userId)throw Error('Removal could not be confirmed. Refresh before retrying.');
    if(row.userId===session.userId){endSession('Your account was permanently removed.');return;}
    dashboardAccounts=dashboardAccounts.filter(account=>account.userId!==row.userId);
    dashboardCloseEditor(true);dashboardSyncRoleSelect();
    accountDashboardMessage.textContent='Account '+dashboardLogin(row)+' permanently removed. Records retained; any pre-issued separate bridge sessions expire within their current limit.';
  }catch(error){if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())accountDashboardMessage.textContent='Removal not confirmed: '+error.message;}
  finally{if(session===operator&&generation===dashboardGeneration&&dashboardAllowed())dashboardSetBusy(false);}
};
