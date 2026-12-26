const accountDialog=byId('account-creator');
const accountForm=byId('account-creator-form');
const accountRole=byId('account-role');
const accountUserId=byId('account-user-id');
const accountPassword=byId('account-password');
const accountStatus=byId('account-creator-status');
const createAccountButton=accountForm.querySelector('button[type=submit]');
let accountDialogVersion=0;

byId('open-account-creator').addEventListener('click',async()=>{
  const session=operator;
  if(!session?.canManageRecords)return;
  const version=++accountDialogVersion;
  accountForm.reset();
  accountRole.replaceChildren(new Option('Select a role',''));
  accountStatus.textContent='Loading roles…';
  createAccountButton.disabled=true;
  accountDialog.showModal();
  try {
    const roles=await callBackend('accountCreatorRoles',session.token);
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
  ++accountDialogVersion;
  accountForm.reset();
});

accountForm.addEventListener('submit',async event=>{
  event.preventDefault();
  const session=operator,version=accountDialogVersion;
  if(!session?.canManageRecords||createAccountButton.disabled)return;
  createAccountButton.disabled=true;
  accountStatus.textContent='Creating account…';
  try {
    const result=await callBackend('createDataverseAccount',session.token,{
      userId:accountUserId.value,role:accountRole.value,password:accountPassword.value
    });
    if(session!==operator||version!==accountDialogVersion)return;
    accountForm.reset();
    accountStatus.textContent='Account created for '+result.userId+'.';
  } catch(error) {
    if(session===operator&&version===accountDialogVersion)accountStatus.textContent=error.message;
  } finally {
    if(session===operator&&version===accountDialogVersion){
      accountPassword.value='';
      createAccountButton.disabled=false;
    }
  }
});
