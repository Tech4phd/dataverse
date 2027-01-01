// High-privilege operations use a method-specific, scoped server challenge.
// No verification code or authenticator setup secret is stored in the browser.
const privilegedRole=role=>role==='admin'||role==='project-coordinator';
let adminVerificationCleanup=null;
function cancelAdminVerification(){if(adminVerificationCleanup)adminVerificationCleanup();}
function adminVerificationModal(title,id){
  const dialog=node('dialog',null,'panel records-dialog');dialog.style.maxWidth='min(460px, 94vw)';
  dialog.setAttribute('aria-labelledby',id);
  const heading=node('h2',title);heading.id=id;
  dialog.append(heading);document.body.append(dialog);return dialog;
}
function adminChooseMethod(session,options){
  return new Promise((resolve,reject)=>{
    const dialog=adminVerificationModal('Choose verification method','admin-method-title');
    const description=node('p','Verify this protected Administrator account change.');
    const actions=node('div',null,'actions'),email=node('button','Email OTP','button'),app=node('button','Google Authenticator','button primary'),cancel=node('button','Cancel','button');
    email.type=app.type=cancel.type='button';email.disabled=!options.email;app.disabled=!options.authenticator;
    actions.append(email,app,cancel);dialog.append(description,actions);
    let done=false;
    function finish(value){
      if(done)return;done=true;adminVerificationCleanup=null;dialog.close();dialog.remove();
      if(!value||session!==operator)reject(Error('Verification cancelled. No change was made.'));else resolve(value);
    }
    adminVerificationCleanup=()=>finish(null);email.onclick=()=>finish('email');app.onclick=()=>finish('authenticator');cancel.onclick=()=>finish(null);
    dialog.addEventListener('cancel',e=>{e.preventDefault();finish(null);});dialog.addEventListener('close',()=>finish(null));dialog.showModal();
  });
}
async function administratorOtp(session,action,target,revision='',forceEmail=false){
  if(session!==operator||!session?.canManageRecords)throw Error('Sign in again.');
  let method='email';
  if(!forceEmail){
    const options=await callBackend('adminVerificationOptions',session.token);
    if(session!==operator)throw Error('Sign in again.');
    if(options?.authenticator===true)method=options.email===true?await adminChooseMethod(session,options):'authenticator';
  }
  const challenge=method==='email'?await callBackend('requestAdminOtp',session.token,action,target,revision):
    await callBackend('requestAdminOtp',session.token,action,target,revision,method);
  if(session!==operator||!challenge?.challengeId||challenge.method!==method)throw Error('OTP verification is unavailable. Deploy the latest Apps Script.');
  return new Promise((resolve,reject)=>{
    const dialog=adminVerificationModal(method==='email'?'Administrator verification':'Google Authenticator verification','admin-otp-title');
    const description=node('p',method==='email'?'A six-digit code was sent to '+challenge.destination+'. It expires in five minutes and authorizes only '+action+' for '+target+'.':
      'Open Google Authenticator on the registered security phone and enter the current six-digit PHD Dataverse Security code. Codes change every 30 seconds.');
    const form=node('form'),label=node('label','One-time verification code'),input=node('input');
    input.type='text';input.inputMode='numeric';input.autocomplete='one-time-code';input.pattern='[0-9]{6}';input.maxLength=6;input.required=true;
    label.append(input);const actions=node('div',null,'actions');
    const submit=node('button','Verify & continue','button primary');submit.type='submit';
    const cancel=node('button','Cancel','button');cancel.type='button';
    actions.append(submit,cancel);form.append(label,actions);dialog.append(description,form);
    let done=false,timer;
    function finish(value,error){
      if(done)return;done=true;adminVerificationCleanup=null;clearTimeout(timer);input.value='';dialog.close();dialog.remove();
      if(error)reject(error);else resolve(value);
    }
    adminVerificationCleanup=()=>finish(null,Error('Verification cancelled. No change was made.'));
    cancel.onclick=adminVerificationCleanup;
    dialog.addEventListener('cancel',event=>{event.preventDefault();cancel.click();});
    dialog.addEventListener('close',()=>{if(!done)cancel.click();});
    form.onsubmit=event=>{event.preventDefault();if(session!==operator)return finish(null,Error('Sign in again.'));
      if(!/^\d{6}$/.test(input.value))return;
      const proof={challengeId:challenge.challengeId,code:input.value};if(method==='authenticator')proof.method=method;finish(proof);};
    timer=setTimeout(()=>finish(null,Error('Verification expired. Request a new code.')),Math.min(300,Number(challenge.expiresSeconds)||300)*1000);
    dialog.showModal();input.focus();
  });
}

function administratorTotpEnroll(session,setup){
  return new Promise((resolve,reject)=>{
    if(session!==operator||!setup?.setupId||!(/^[A-Z2-7]{32}$/.test(setup.setupKey||'')))return reject(Error('Unable to start Google Authenticator setup.'));
    const dialog=adminVerificationModal(setup.replacing?'Replace Google Authenticator':'Set up Google Authenticator','admin-totp-title');
    const instructions=node('p','Open Google Authenticator on your security phone, tap + and scan this QR code. If scanning is unavailable, choose Enter a setup key, use the account name PHD Dataverse Security, and select Time based.');
    const canvas=node('canvas');canvas.setAttribute('aria-label','Scan with Google Authenticator');canvas.style.cssText='display:block;max-width:100%;height:auto;margin:12px auto;background:white';
    // Entirely local QR generation. The setup key is never sent to a QR website.
    try{
      const qr=qrcode(0,'M');qr.addData('otpauth://totp/PHD%20Dataverse%3ASecurity?secret='+setup.setupKey+'&issuer=PHD%20Dataverse&algorithm=SHA1&digits=6&period=30');qr.make();
      const size=qr.getModuleCount(),scale=5;canvas.width=canvas.height=(size+8)*scale;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
      for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(qr.isDark(r,c))ctx.fillRect((c+4)*scale,(r+4)*scale,scale,scale);
    }catch{canvas.hidden=true;}
    const keyLabel=node('p','Manual setup key (keep private):'),key=node('code',setup.setupKey);
    key.style.cssText='display:block;overflow-wrap:anywhere;user-select:all;margin-bottom:14px';
    const warning=node('p',setup.replacing?'Your existing phone remains valid until the new code is verified. Never share this QR or key.':'Never share this QR or key; it is shown only during this setup.');
    const form=node('form'),label=node('label','Enter the current six-digit code from your phone'),input=node('input');
    input.type='text';input.inputMode='numeric';input.autocomplete='one-time-code';input.pattern='[0-9]{6}';input.maxLength=6;input.required=true;label.append(input);
    const status=node('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    const actions=node('div',null,'actions'),verify=node('button','Activate Authenticator','button primary'),cancel=node('button','Cancel','button');verify.type='submit';cancel.type='button';
    actions.append(verify,cancel);form.append(label,status,actions);dialog.append(instructions,canvas,keyLabel,key,warning,form);
    let done=false,timer,busy=false;const setupId=setup.setupId;
    // Erase the only UI copy (including QR pixels) on cancel, expiry or logout.
    setup.setupKey='';
    function finish(value,error){
      if(done)return;done=true;adminVerificationCleanup=null;clearTimeout(timer);input.value='';key.textContent='';canvas.width=canvas.height=0;dialog.close();dialog.remove();if(error)reject(error);else resolve(value);
    }
    adminVerificationCleanup=()=>finish(null,Error('Setup cancelled. Existing verification methods were not changed.'));
    cancel.onclick=adminVerificationCleanup;
    dialog.addEventListener('cancel',event=>{event.preventDefault();if(!busy)cancel.click();});
    dialog.addEventListener('close',()=>{if(!done)cancel.click();});
    form.onsubmit=async event=>{
      event.preventDefault();if(done||busy||session!==operator||!/^\d{6}$/.test(input.value))return;
      busy=true;verify.disabled=cancel.disabled=true;status.textContent='Verifying phone…';const code=input.value;input.value='';
      try{
        const result=await callBackend('finishAdminTotpSetup',session.token,setupId,code);
        if(done||session!==operator)return;
        if(result?.enabled!==true)throw Error('Activation could not be confirmed. Refresh before retrying.');
        finish(result);
      }catch(error){if(!done){status.textContent=error.message;input.focus();}}
      finally{if(!done){busy=false;verify.disabled=cancel.disabled=false;}}
    };
    timer=setTimeout(()=>finish(null,Error('Setup expired. Start again with email verification.')),Math.min(600,Number(setup.expiresSeconds)||600)*1000);
    dialog.showModal();input.focus();
  });
}

const accountDialog=byId('account-creator');
const accountForm=byId('account-creator-form');
attachWritingFields(accountForm,{'input[name=designation]':'designation'});
const accountRole=byId('account-role');
const accountUserId=byId('account-user-id');
const accountPassword=byId('account-password');
const accountStatus=byId('account-creator-status');
const createAccountButton=accountForm.querySelector('button[type=submit]');
let accountDialogVersion=0;

// Account access management is independent of the create-account form.
// Only a minimal admin-only list is requested, and credentials are never shown.
const accountAccessDetails=byId('account-access-manager');
const accountAccessSearch=byId('account-access-search');
const accountAccessSelect=byId('account-access-select');
const accountAccessNote=byId('account-access-note');
const accountAccessStatus=byId('account-access-status');
const accountAccessRefresh=byId('refresh-account-access');
const accountAccessRemove=byId('remove-account-access');
const accountAccessConfirm=byId('account-access-confirm');
const accountAccessConfirmId=byId('account-access-confirm-id');
const accountAccessConfirmButton=byId('confirm-account-access');
let accountAccessEntries=[],accountAccessRequest=0,accountAccessBusy=false,accountRemovalTarget='';
const accessSelected=()=>accountAccessEntries.find(account=>account.userId===accountAccessSelect.value);
function cancelAccountRemoval(){
  accountRemovalTarget='';
  accountAccessConfirmId.value='';
  accountAccessConfirm.hidden=true;
  accountAccessConfirmButton.disabled=true;
}
function refreshAccountAccessSelection(){
  const selected=accessSelected();
  accountAccessRemove.disabled=accountAccessBusy||selected?.removable!==true;
  accountAccessNote.textContent=!selected?'Choose an existing account.':
    selected.removable===true?'Selected: '+selected.userId+' · '+(selected.roleLabel||selected.role)+
      (selected.enabled===false?' · already disabled':'') : (selected.reason||'This account is protected.');
  if(accountRemovalTarget&&accountRemovalTarget!==selected?.userId)cancelAccountRemoval();
}
function renderAccountAccessList(preferred=''){
  const term=accountAccessSearch.value.trim().toLowerCase();
  const filtered=accountAccessEntries.filter(account=>[account.userId,account.loginId,account.fullName,account.role,account.roleLabel]
    .some(value=>String(value||'').toLowerCase().includes(term)));
  accountAccessSelect.replaceChildren(new Option('Select an account',''),...filtered.map(account=>{
    const label=[account.loginId||account.userId,account.loginId&&account.loginId!==account.userId?'Audit ID: '+account.userId:'',account.fullName,account.roleLabel||account.role,
      account.enabled===false?'Disabled':'',account.removable!==true?'Protected':''].filter(Boolean).join(' · ');
    return new Option(label,account.userId);
  }));
  accountAccessSelect.value=filtered.some(account=>account.userId===preferred)?preferred:'';
  accountAccessSelect.disabled=accountAccessBusy||!filtered.length;
  refreshAccountAccessSelection();
}
function setAccountAccessBusy(busy){
  accountAccessBusy=busy;
  accountAccessRefresh.disabled=busy;
  accountAccessSearch.disabled=busy;
  accountAccessSelect.disabled=busy||accountAccessSelect.options.length<=1;
  accountAccessConfirmId.disabled=busy;
  byId('cancel-account-access').disabled=busy;
  accountAccessConfirmButton.disabled=busy||!accountRemovalTarget||accountAccessConfirmId.value!==accountRemovalTarget;
  refreshAccountAccessSelection();
}
async function loadAccountAccessList(message=''){
  const session=operator,version=accountDialogVersion,request=++accountAccessRequest;
  if(!session?.canManageRecords||!accountDialog.open||!accountAccessDetails.open)return;
  const preferred=accountAccessSelect.value;
  cancelAccountRemoval();
  setAccountAccessBusy(true);
  accountAccessStatus.textContent=message||'Loading existing accounts…';
  try{
    const catalog=await callBackend('accountAdminList',session.token);
    if(session!==operator||version!==accountDialogVersion||request!==accountAccessRequest)return;
    if(!Array.isArray(catalog?.accounts))throw Error('Deploy the updated Dataverse Apps Script to manage accounts.');
    accountAccessEntries=catalog.accounts.filter(account=>typeof account.userId==='string');
    renderAccountAccessList(preferred);
    accountAccessStatus.textContent=message||accountAccessEntries.length+' accounts available.';
  }catch(error){
    if(session===operator&&version===accountDialogVersion&&request===accountAccessRequest){
      accountAccessEntries=[];
      renderAccountAccessList();
      accountAccessStatus.textContent=message?message+' Account list refresh failed: '+error.message:error.message+' Deploy the latest Apps Script if this feature is unavailable.';
    }
  }finally{
    if(session===operator&&version===accountDialogVersion&&request===accountAccessRequest)setAccountAccessBusy(false);
  }
}
accountAccessDetails.addEventListener('toggle',()=>{
  if(accountAccessDetails.open&&accountDialog.open)loadAccountAccessList();
  else if(!accountAccessBusy)cancelAccountRemoval();
});
accountAccessRefresh.onclick=()=>loadAccountAccessList();
accountAccessSearch.oninput=()=>{cancelAccountRemoval();renderAccountAccessList(accountAccessSelect.value);};
accountAccessSelect.onchange=()=>{cancelAccountRemoval();refreshAccountAccessSelection();};
accountAccessRemove.onclick=()=>{
  const selected=accessSelected();
  if(accountAccessBusy||selected?.removable!==true||!operator?.canManageRecords)return;
  accountRemovalTarget=selected.userId;
  accountAccessConfirmId.value='';
  byId('account-access-confirm-text').textContent='Permanently remove '+selected.userId+' ('+(selected.roleLabel||selected.role)+')? This revokes the Dataverse sign-in. Existing records are retained. Previously issued separate-tool sessions may expire after a short delay.';
  accountAccessConfirm.hidden=false;
  accountAccessConfirmButton.disabled=true;
  accountAccessConfirmId.focus();
};
accountAccessConfirmId.oninput=()=>{accountAccessConfirmButton.disabled=accountAccessBusy||!accountRemovalTarget||accountAccessConfirmId.value!==accountRemovalTarget;};
accountAccessConfirmId.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();if(!accountAccessConfirmButton.disabled)accountAccessConfirmButton.click();}});
byId('cancel-account-access').onclick=cancelAccountRemoval;
accountAccessConfirmButton.onclick=async()=>{
  const session=operator,version=accountDialogVersion,request=++accountAccessRequest,target=accountRemovalTarget;
  if(!session?.canManageRecords||accountAccessBusy||!target||accountAccessConfirmId.value!==target||accessSelected()?.userId!==target||accessSelected()?.removable!==true)return;
  setAccountAccessBusy(true);
  accountAccessStatus.textContent='Removing access for '+target+'…';
  try{
    const result=await callBackend('removeAccount',session.token,target);
    if(session!==operator||version!==accountDialogVersion||request!==accountAccessRequest)return;
    if(result?.removed!==true||result.userId!==target)throw Error('Removal could not be confirmed. Refresh accounts before retrying.');
    accountAccessEntries=accountAccessEntries.filter(account=>account.userId!==target);
    cancelAccountRemoval();
    renderAccountAccessList();
    const ttl=Math.max(Number(result.legacyIycfSessionMaxSeconds)||0,Number(result.photoBridgeSessionMaxSeconds)||0);
    const delayed=ttl?' Existing separately issued bridge sessions expire within '+Math.ceil(ttl/60)+' minutes.':'';
    accountAccessStatus.textContent='Account '+target+' permanently removed. Historical records are retained.'+delayed;
  }catch(error){
    if(session===operator&&version===accountDialogVersion&&request===accountAccessRequest)accountAccessStatus.textContent='Removal not confirmed: '+error.message;
  }finally{
    if(session===operator&&version===accountDialogVersion&&request===accountAccessRequest)setAccountAccessBusy(false);
  }
};

byId('open-account-creator').addEventListener('click',async()=>{
  const session=operator;
  if(!session?.canManageRecords)return;
  const version=++accountDialogVersion;
  ++accountAccessRequest;
  accountAccessEntries=[];accountAccessSearch.value='';accountAccessStatus.textContent='';
  accountAccessDetails.open=false;cancelAccountRemoval();setAccountAccessBusy(false);renderAccountAccessList();
  accountForm.reset();
  accountRole.replaceChildren(new Option('Select a role',''));
  accountStatus.textContent='Loading roles…';
  createAccountButton.disabled=true;
  accountDialog.showModal();
  try {
    const result=await callBackend('accountCreatorRoles',session.token,true);
    if(result.profiles!==true)throw new Error('Deploy the updated Apps Script to save account profiles.');
    const roles=result.roles;
    if(session!==operator||version!==accountDialogVersion)return;
    accountRole.append(...roles.map(role=>new Option(role.label,role.value)));
    accountStatus.textContent='';
    createAccountButton.disabled=false;
  } catch(error) {
    if(session===operator&&version===accountDialogVersion)accountStatus.textContent=error.message;
  }
});

accountRole.addEventListener('change',()=>{
  if(accountRole.value==='project-coordinator'&&!accountUserId.value.trim())accountUserId.value='project-coordinator';
});

accountDialog.addEventListener('close',()=>{
  ++accountDialogVersion;++accountAccessRequest;
  accountAccessDetails.open=false;accountAccessEntries=[];accountAccessSearch.value='';accountAccessStatus.textContent='';
  cancelAccountRemoval();setAccountAccessBusy(false);renderAccountAccessList();
  accountForm.reset();
});

accountForm.addEventListener('submit',async event=>{
  event.preventDefault();
  const session=operator,version=accountDialogVersion;
  if(!session?.canManageRecords||createAccountButton.disabled)return;
  createAccountButton.disabled=true;
  accountStatus.textContent='Creating account…';
  try {
    const input={userId:accountUserId.value.trim().toLowerCase(),role:accountRole.value,password:accountPassword.value,profile:readProfileFields(accountForm)};
    let otp;
    if(privilegedRole(input.role)){accountStatus.textContent='Requesting administrator OTP…';otp=await administratorOtp(session,'create',input.userId);}
    if(session!==operator||version!==accountDialogVersion||!accountDialog.open)return;
    const result=await callBackend('createDataverseAccount',session.token,input,otp);
    if(session!==operator||version!==accountDialogVersion)return;
    accountForm.reset();
    accountStatus.textContent='Account created for '+result.userId+'.';
    if(accountAccessDetails.open)loadAccountAccessList();
  } catch(error) {
    if(session===operator&&version===accountDialogVersion)accountStatus.textContent=error.message;
  } finally {
    if(session===operator&&version===accountDialogVersion){
      accountPassword.value='';
      createAccountButton.disabled=false;
    }
  }
});

const roleDialog=byId('role-creator');
const roleForm=byId('role-creator-form');
attachWritingFields(roleForm,{'input[name=label]':'designation'});
const roleStatus=byId('role-creator-status');
const roleSelect=byId('role-existing');
const roleId=byId('role-id'),roleIdHelp=byId('role-id-help'),roleIdError=byId('role-id-error');
function checkRoleId(showRequired=false){
  const value=roleId.value;
  let message='';
  if(!roleId.readOnly&&(value||showRequired)){
    if(!value)message='Enter a role ID, for example phd-mis-02.';
    else if(!/^[A-Za-z]/.test(value))message='Start with an English letter (A–Z).';
    else if(/[^A-Za-z0-9-]/.test(value))message='Use only English letters, digits and hyphens (-). Remove spaces or other symbols.';
    else if(value.length<2||value.length>32)message='Use 2–32 characters.';
  }
  roleId.setCustomValidity(message);
  roleId.setAttribute('aria-invalid',String(Boolean(message)));
  roleIdError.textContent=message;
  roleIdError.hidden=!message;
}
roleId.addEventListener('input',()=>checkRoleId());
roleId.addEventListener('invalid',()=>checkRoleId(true));
const roleSave=roleForm.querySelector('[type=submit]');
let roleCatalog,roleRequest=0,roleRemovalKey='',roleRemoving=false;
const roleRegisterList=byId('role-registers'),roleRegisterMasters={read:byId('role-registers-view-all'),write:byId('role-registers-enter-all')};
const roleRemove=byId('remove-role'),roleRemoveNote=byId('role-remove-note'),roleRemoveConfirm=byId('role-remove-confirm');
const roleRemoveKey=byId('role-remove-confirm-key'),roleRemoveFinal=byId('confirm-role-remove');
const roleRegisterInputs=kind=>[...roleRegisterList.querySelectorAll('input[type=checkbox][value="'+kind+'"]:not(:disabled)')];
function syncRoleRegisterAll(){
  for(const [kind,master] of Object.entries(roleRegisterMasters)){
    const inputs=roleRegisterInputs(kind),selected=inputs.filter(input=>input.checked).length;
    master.disabled=!inputs.length||roleRemoving;
    master.checked=inputs.length>0&&selected===inputs.length;
    master.indeterminate=selected>0&&selected<inputs.length;
  }
}
for(const [kind,master] of Object.entries(roleRegisterMasters))master.onchange=()=>{
  if(master.disabled)return;
  for(const input of roleRegisterInputs(kind))input.checked=master.checked;
  syncRoleRegisterAll();
};
roleRegisterList.addEventListener('change',event=>{
  if(event.target.matches('input[type=checkbox]'))syncRoleRegisterAll();
});
function cancelRoleRemoval(){
  roleRemovalKey='';roleRemoveKey.value='';roleRemoveConfirm.hidden=true;roleRemoveFinal.disabled=true;
}
function refreshRoleRemoval(){
  const selected=roleCatalog?.roles?.find(role=>roleOptionValue(role)===roleSelect.value);
  roleRemove.disabled=roleRemoving||roleSave.disabled||selected?.removable!==true;
  roleRemoveNote.textContent=selected?
    selected.removable===true?'This custom role can be permanently removed. Assigned accounts must be removed or reassigned first.':
    selected.removeReason||'This role is protected, assigned to accounts, or requires the updated Apps Script.':'Select an existing custom role to remove it.';
  if(roleRemovalKey&&roleRemovalKey!==roleOptionValue(selected||{}))cancelRoleRemoval();
}
roleRemove.onclick=()=>{
  const selected=roleCatalog?.roles?.find(role=>roleOptionValue(role)===roleSelect.value);
  if(roleRemoving||roleSave.disabled||selected?.removable!==true||!operator?.canManageRecords)return;
  roleRemovalKey=roleOptionValue(selected);
  roleRemoveKey.value='';
  byId('role-remove-confirm-text').textContent='Permanently remove '+selected.label+' ('+roleRemovalKey+')? This role will no longer be available. Historical records remain intact.';
  roleRemoveConfirm.hidden=false;roleRemoveFinal.disabled=true;roleRemoveKey.focus();
};
roleRemoveKey.oninput=()=>{roleRemoveFinal.disabled=roleRemoving||!roleRemovalKey||roleRemoveKey.value!==roleRemovalKey;};
roleRemoveKey.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();event.stopPropagation();if(!roleRemoveFinal.disabled)roleRemoveFinal.click();}});
byId('cancel-role-remove').onclick=cancelRoleRemoval;
roleRemoveFinal.onclick=async()=>{
  const session=operator,request=roleRequest,key=roleRemovalKey;
  const selected=roleCatalog?.roles?.find(role=>roleOptionValue(role)===roleSelect.value);
  if(!session?.canManageRecords||roleRemoving||roleSave.disabled||!key||roleRemoveKey.value!==key||selected?.removable!==true||roleOptionValue(selected)!==key)return;
  roleRemoving=true;
  roleSave.disabled=true;roleSelect.disabled=true;roleRemove.disabled=true;roleRemoveFinal.disabled=true;
  roleRemoveKey.disabled=true;byId('cancel-role-remove').disabled=true;syncRoleRegisterAll();
  roleStatus.textContent='Removing role…';
  try{
    const result=await callBackend('removeRole',session.token,key);
    if(session!==operator||request!==roleRequest)return;
    if(result?.removed!==true||result.key!==key)throw Error('Role removal could not be confirmed. Close and reopen Role Creator before retrying.');
    roleCatalog.roles=roleCatalog.roles.filter(role=>roleOptionValue(role)!==key);
    cancelRoleRemoval();renderRoleOptions();
    roleStatus.textContent='Role '+key+' permanently removed.';
  }catch(error){
    if(session===operator&&request===roleRequest)roleStatus.textContent='Removal not confirmed: '+error.message;
  }finally{
    if(session===operator&&request===roleRequest){
      roleRemoving=false;roleSave.disabled=false;roleSelect.disabled=false;
      roleRemoveKey.disabled=false;byId('cancel-role-remove').disabled=false;
      roleRemoveFinal.disabled=!roleRemovalKey||roleRemoveKey.value!==roleRemovalKey;
      syncRoleRegisterAll();refreshRoleRemoval();
    }
  }
};

function roleCheck(label,value,checked) {
  const container=node('label',null,'role-check');
  const input=document.createElement('input');
  input.type='checkbox';
  input.value=value;
  input.checked=checked;
  container.append(input,document.createTextNode(label));
  return container;
}

const roleOptionValue=role=>role.key||role.id;

function setRoleId(selected) {
  roleId.value=selected?.id||'';
  roleId.readOnly=Boolean(selected);
  roleIdHelp.hidden=roleId.readOnly;
  checkRoleId();
}

function renderRoleForm() {
  const selected=roleCatalog.roles.find(role=>roleOptionValue(role)===roleSelect.value);
  setRoleId(selected);
  roleSave.textContent=selected?'Update permissions':'Create role';
  roleForm.elements.label.value=selected?.label||'';
  byId('role-tools').replaceChildren(...Object.entries(roleCatalog.tools).map(([key,label])=>
    roleCheck(key.startsWith('mhpss')?dataverseNumberedLabel('MHPSS',label):label,key,selected?.tools?.includes(key))));
  roleRegisterList.replaceChildren(...[...roleCatalog.registers].sort((a,b)=>dataverseRegisterOrder(a.tab,b.tab)).map(({tab,title})=>{
    const row=node('div');
    row.dataset.tab=tab;
    const read=selected?.registers?.[tab]?.read;
    const view=roleCheck(read==='own'?'View own':'View','read',read==='all'||read==='own');
    view.firstElementChild.dataset.scope=read==='own'?'own':'all';
    const enter=roleCheck('Enter','write',selected?.registers?.[tab]?.write===true);
    view.firstElementChild.setAttribute('aria-label','View '+tab);
    enter.firstElementChild.setAttribute('aria-label','Enter '+tab);
    row.append(node('span',dataverseRegisterDisplay(tab,title)),view,enter);
    return row;
  }));
  cancelRoleRemoval();syncRoleRegisterAll();refreshRoleRemoval();
}

function renderRoleOptions(id='') {
  roleSelect.replaceChildren(new Option('New role',''),...roleCatalog.roles.map(role=>new Option(role.label+' ('+roleOptionValue(role)+')',roleOptionValue(role))));
  roleSelect.value=id;
  renderRoleForm();
}

byId('open-role-creator').onclick=async()=>{
  const session=operator;
  if(!session?.canManageRecords)return;
  const request=++roleRequest;
  roleRemoving=false;roleCatalog=null;roleSelect.disabled=true;
  roleRemoveKey.disabled=false;byId('cancel-role-remove').disabled=false;cancelRoleRemoval();
  roleRegisterList.replaceChildren();byId('role-tools').replaceChildren();
  roleForm.reset();setRoleId();roleSave.disabled=true;syncRoleRegisterAll();refreshRoleRemoval();
  roleStatus.textContent='Loading permissions…';
  roleDialog.showModal();
  try {
    const catalog=await callBackend('roleCreator',session.token);
    if(request!==roleRequest||session!==operator)return;
    roleCatalog=catalog;
    renderRoleOptions();
    roleSave.disabled=false;roleSelect.disabled=false;refreshRoleRemoval();
    roleStatus.textContent=catalog.includesStandardRoles||catalog.roles.length?'':'Update the Dataverse Apps Script deployment to list existing standard roles.';
  } catch(error) {
    if(request===roleRequest&&session===operator)roleStatus.textContent=error.message;
  }
};
roleDialog.addEventListener('close',()=>{++roleRequest;roleRemoving=false;cancelRoleRemoval();roleCatalog=null;roleRegisterList.replaceChildren();byId('role-tools').replaceChildren();syncRoleRegisterAll();refreshRoleRemoval();});
roleSelect.onchange=()=>{if(roleCatalog)renderRoleForm();};

roleForm.onsubmit=async event=>{
  event.preventDefault();
  const session=operator,request=roleRequest;
  if(!session?.canManageRecords||roleSave.disabled||roleRemoving)return;
  if(roleRemovalKey){roleStatus.textContent='Finish or cancel the removal before saving permissions.';return;}
  roleSave.disabled=true;roleRemove.disabled=true;roleSelect.disabled=true;
  roleStatus.textContent='Saving role…';
  try {
    const tools=[...byId('role-tools').querySelectorAll('input:checked')].map(input=>input.value);
    const registers=[...byId('role-registers').children].map(row=>({
      tab:row.dataset.tab,read:row.querySelector('[value=read]').checked?row.querySelector('[value=read]').dataset.scope:'none',
      write:row.querySelector('[value=write]').checked
    }));
    const role=await callBackend('roleCreator',session.token,{
      id:roleId.readOnly?roleId.value:roleId.value.toLowerCase(),label:roleForm.elements.label.value,update:Boolean(roleSelect.value),key:roleCatalog.roles.find(item=>roleOptionValue(item)===roleSelect.value)?.key,tools,registers
    });
    if(request!==roleRequest||session!==operator)return;
    roleCatalog.roles=roleCatalog.roles.filter(item=>roleOptionValue(item)!==roleOptionValue(role)).concat(role);
    try{const catalog=await callBackend('roleCreator',session.token);if(request!==roleRequest||session!==operator)return;if(catalog?.roles)roleCatalog=catalog;}catch{/* Save succeeded; removal remains server-authoritative. */}
    renderRoleOptions(roleOptionValue(role));
    roleStatus.textContent='Role saved. Existing accounts keep this role. Users can sign in again to refresh their menus.';
  } catch(error) {
    if(request===roleRequest&&session===operator)roleStatus.textContent=error.message;
  } finally {
    if(request===roleRequest&&session===operator){roleSave.disabled=false;roleSelect.disabled=false;refreshRoleRemoval();}
  }
};

const profileKeys=['fullName','email','phone','designation','station','supervisorName','supervisorPhone'];
const profileDialog=byId('my-profile');
const profileForm=byId('my-profile-form');
const profileStatus=byId('my-profile-status');
const profileSave=profileForm.querySelector('[type=submit]');
const profileAvatar=byId('open-my-profile');
const profilePhotoInput=byId('profile-photo');
let currentMyProfile, draftProfilePhoto='', profilePhotoVersion=0;

function readProfileFields(form) {
  return Object.fromEntries(profileKeys.map(key=>[key,form.elements[key].value]));
}
function renderProfileAvatar(profile) {
  const image=profileAvatar.querySelector('img'), initials=profileAvatar.querySelector('span');
  image.hidden=!profile.photo;
  if(profile.photo)image.src=profile.photo;
  else image.removeAttribute('src');
  initials.hidden=Boolean(profile.photo);
  initials.textContent=(profile.fullName||profile.userId||'').trim().split(/\s+/).slice(0,2)
    .map(word=>Array.from(word)[0]||'').join('').toUpperCase()||'?';
  byId('profile-identity').textContent=[profile.email,profile.userId].filter(Boolean).join('\n');
}
function loadMyProfile(session) {
  currentMyProfile=null;
  byId('profile-menu').hidden=false;
  renderProfileAvatar({userId:session.userId});
  callBackend('myProfile',session.token).then(profile=>{
    if(session!==operator||currentMyProfile||!profile?.userId)return;
    currentMyProfile=profile;
    renderProfileAvatar(profile);
  }).catch(()=>{});
}
function clearMyProfile() {
  ++profilePhotoVersion;
  byId('profile-menu').hidden=true;
  profileDialog.close();
  currentMyProfile=null;
  profileForm.reset();
  renderProfileAvatar({});
}
profileAvatar.onclick=async()=>{
  const session=operator;
  if(!session)return;
  profileForm.reset();
  profileSave.disabled=true;
  profileStatus.textContent='Loading profile…';
  profileDialog.showModal();
  const request=++profilePhotoVersion;
  try {
    const profile=currentMyProfile||await callBackend('myProfile',session.token);
    if(session!==operator||request!==profilePhotoVersion)return;
    if(!profile?.userId)throw new Error('Deploy the updated Apps Script to use My Profile.');
    currentMyProfile=profile;
    renderProfileAvatar(profile);
    byId('my-profile-user').value=session.loginId||profile.userId;
    for(const key of profileKeys)profileForm.elements[key].value=profile[key]||'';
    draftProfilePhoto=profile.photo||'';
    profileSave.disabled=false;
    profileStatus.textContent='';
  } catch(error) {
    if(session===operator&&request===profilePhotoVersion)profileStatus.textContent=error.message;
  }
};
profileDialog.addEventListener('close',()=>{++profilePhotoVersion;});
async function resizeProfilePhoto(file) {
  const bitmap=await createImageBitmap(file);
  try {
    const canvas=document.createElement('canvas'),context=canvas.getContext('2d');
    const side=Math.min(bitmap.width,bitmap.height);
    for(const size of [96,72,48]){
      canvas.width=canvas.height=size;
      context.fillStyle='#fff';
      context.fillRect(0,0,size,size);
      context.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,size,size);
      const image=canvas.toDataURL('image/jpeg',.76);
      if(image.length<=6000)return image;
    }
  } finally {bitmap.close();}
  throw new Error('Choose a smaller photo.');
}
profilePhotoInput.onchange=async()=>{
  const [file]=profilePhotoInput.files;
  if(!file||!currentMyProfile)return;
  const version=++profilePhotoVersion;
  profileSave.disabled=true;
  try {
    if(file.size>10*1024*1024)throw new Error('Choose a photo under 10 MB.');
    const photo=await resizeProfilePhoto(file);
    if(version!==profilePhotoVersion)return;
    draftProfilePhoto=photo;
    profileStatus.textContent='Photo ready to save.';
  } catch(error) {
    if(version===profilePhotoVersion)profileStatus.textContent=error.message;
  } finally {
    if(version===profilePhotoVersion)profileSave.disabled=false;
  }
};
byId('remove-profile-photo').onclick=()=>{
  if(!currentMyProfile||profileSave.disabled)return;
  ++profilePhotoVersion;
  draftProfilePhoto='';
  profilePhotoInput.value='';
  profileStatus.textContent='Select Save photo to confirm removal.';
};
profileForm.onsubmit=async event=>{
  event.preventDefault();
  const session=operator,version=profilePhotoVersion;
  if(!session||profileSave.disabled)return;
  profileSave.disabled=true;
  try {
    const profile=await callBackend('myProfile',session.token,{photo:draftProfilePhoto});
    if(session!==operator)return;
    currentMyProfile=profile;
    renderProfileAvatar(profile);
    if(version===profilePhotoVersion)profileStatus.textContent=draftProfilePhoto?'Photo saved.':'Photo removed.';
  } catch(error) {
    if(session===operator&&version===profilePhotoVersion)profileStatus.textContent=error.message;
  } finally {
    if(session===operator&&version===profilePhotoVersion)profileSave.disabled=false;
  }
};
