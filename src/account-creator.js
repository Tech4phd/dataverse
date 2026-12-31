const accountDialog=byId('account-creator');
const accountForm=byId('account-creator-form');
attachWritingFields(accountForm,{'input[name=designation]':'designation'});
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
      userId:accountUserId.value,role:accountRole.value,password:accountPassword.value,
      profile:readProfileFields(accountForm)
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

const roleDialog=byId('role-creator');
const roleForm=byId('role-creator-form');
attachWritingFields(roleForm,{'input[name=label]':'designation'});
const roleStatus=byId('role-creator-status');
const roleSelect=byId('role-existing');
const roleSave=roleForm.querySelector('[type=submit]');
let roleCatalog,roleRequest=0;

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

function renderRoleForm() {
  const selected=roleCatalog.roles.find(role=>roleOptionValue(role)===roleSelect.value);
  roleForm.elements.id.value=selected?.id||'';
  roleForm.elements.id.readOnly=Boolean(selected);
  roleSave.textContent=selected?'Update permissions':'Create role';
  roleForm.elements.label.value=selected?.label||'';
  byId('role-tools').replaceChildren(...Object.entries(roleCatalog.tools).map(([key,label])=>
    roleCheck(label,key,selected?.tools?.includes(key))));
  byId('role-registers').replaceChildren(...roleCatalog.registers.map(({tab,title})=>{
    const row=node('div');
    row.dataset.tab=tab;
    const read=selected?.registers?.[tab]?.read;
    const view=roleCheck(read==='own'?'View own':'View','read',read==='all'||read==='own');
    view.firstElementChild.dataset.scope=read==='own'?'own':'all';
    const enter=roleCheck('Enter','write',selected?.registers?.[tab]?.write===true);
    view.firstElementChild.setAttribute('aria-label','View '+tab);
    enter.firstElementChild.setAttribute('aria-label','Enter '+tab);
    row.append(node('span',title),view,enter);
    return row;
  }));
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
  roleForm.reset();
  roleSave.disabled=true;
  roleStatus.textContent='Loading permissions…';
  roleDialog.showModal();
  try {
    const catalog=await callBackend('roleCreator',session.token);
    if(request!==roleRequest||session!==operator)return;
    roleCatalog=catalog;
    renderRoleOptions();
    roleSave.disabled=false;
    roleStatus.textContent=catalog.includesStandardRoles||catalog.roles.length?'':'Update the Dataverse Apps Script deployment to list existing standard roles.';
  } catch(error) {
    if(request===roleRequest&&session===operator)roleStatus.textContent=error.message;
  }
};
roleDialog.addEventListener('close',()=>{++roleRequest;});
roleSelect.onchange=()=>{if(roleCatalog)renderRoleForm();};

roleForm.onsubmit=async event=>{
  event.preventDefault();
  const session=operator,request=roleRequest;
  if(!session?.canManageRecords||roleSave.disabled)return;
  roleSave.disabled=true;
  roleStatus.textContent='Saving role…';
  try {
    const tools=[...byId('role-tools').querySelectorAll('input:checked')].map(input=>input.value);
    const registers=[...byId('role-registers').children].map(row=>({
      tab:row.dataset.tab,read:row.querySelector('[value=read]').checked?row.querySelector('[value=read]').dataset.scope:'none',
      write:row.querySelector('[value=write]').checked
    }));
    const role=await callBackend('roleCreator',session.token,{
      id:roleForm.elements.id.value,label:roleForm.elements.label.value,update:Boolean(roleSelect.value),key:roleCatalog.roles.find(item=>roleOptionValue(item)===roleSelect.value)?.key,tools,registers
    });
    if(request!==roleRequest||session!==operator)return;
    roleCatalog.roles=roleCatalog.roles.filter(item=>roleOptionValue(item)!==roleOptionValue(role)).concat(role);
    renderRoleOptions(roleOptionValue(role));
    roleStatus.textContent='Role saved. Existing accounts keep this role. Users can sign in again to refresh their menus.';
  } catch(error) {
    if(request===roleRequest&&session===operator)roleStatus.textContent=error.message;
  } finally {
    if(request===roleRequest&&session===operator)roleSave.disabled=false;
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
    byId('my-profile-user').value=profile.userId;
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
