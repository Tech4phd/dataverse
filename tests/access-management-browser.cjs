// Synthetic browser test: no production account or permission is modified.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {schema,fixture}=await import('./clinical-fixture.mjs');
 const {permissions}=fixture();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox'],headless:true});
 const p=await browser.newPage({viewport:{width:768,height:900}});
 const errors=[],calls=[];
 const session={role:'admin',userId:'synthetic-admin',token:'t'.repeat(43),expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions};
 const status={version:3,clinicalEntry:true,cvdChart2019:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true};
 const registers=schema.registers.map(r=>({tab:r.tab,title:r.title}));
 const permissionCount=2*registers.length; // View and Enter for every register.
 let roles=[
  {key:'custom-partial',id:'partial',label:'Partial access',tools:[],registers:{[registers[0].tab]:{read:'own',write:true}},removable:true,assignedCount:0},
  {key:'custom-assigned',id:'assigned',label:'Assigned role',tools:[],registers:{},removable:false,assignedCount:1,removeReason:'Assigned to 1 account; remove or reassign access first.'},
  {key:'registrar',id:'registrar',label:'Built-in role',tools:[],registers:{},removable:false,removeReason:'Built-in role is protected.'}
 ];
 let accounts=[
  {userId:'synthetic-admin',role:'admin',roleLabel:'Administrator',enabled:true,removable:false,reason:'Protected administrator'},
  {userId:'synthetic-staff',fullName:'Synthetic Staff',role:'custom-assigned',roleLabel:'Assigned role',enabled:true,removable:true},
  {userId:'synthetic-inactive',fullName:'Synthetic Inactive',role:'registrar',enabled:false,removable:true}
 ];
 let rejectOnce=true;
 const catalog=()=>({tools:{staff:'Staff Database'},registers,includesStandardRoles:true,roles});
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',async route=>{
  const url=route.request().url();
  if(url.startsWith(base)){
   const rel=new URL(url).pathname.slice('/dataverse/'.length);
   const file=path.resolve(root,rel+(rel===''||rel.endsWith('/')?'index.html':''));
   return fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.abort();
  }
  if(!url.startsWith('https://script.google.com/'))return route.abort();
  const {action,args}=route.request().postDataJSON()||{};calls.push([action,args]);
  let data={status,login:session,myProfile:{userId:session.userId,fullName:'Synthetic administrator'},accountCreatorRoles:{profiles:true,roles:[{label:'Assigned role',value:'custom-assigned'}]}}[action];
  let ok=true,error;
  if(action==='roleCreator'){
   if(args.length===1)data=catalog();
   else{
    const input=args[1],key=input.update?input.key:'custom-'+input.id;
    data={key,id:input.id,label:input.label,tools:input.tools,registers:Object.fromEntries(input.registers.filter(r=>r.read!=='none'||r.write).map(r=>[r.tab,{read:r.read,write:r.write}])),removable:true,assignedCount:0};
    roles=roles.filter(r=>r.key!==key).concat(data);
   }
  }
  if(action==='accountAdminList')data={accounts};
  if(action==='removeAccount'){
   const id=args[1];
   if(rejectOnce){rejectOnce=false;ok=false;error='Synthetic refusal';}
   else {accounts=accounts.filter(a=>a.userId!==id);data={userId:id,removed:true,legacyIycfSessionMaxSeconds:345,photoBridgeSessionMaxSeconds:945};}
  }
  if(action==='removeRole'){
   const key=args[1];roles=roles.filter(r=>r.key!==key);data={key,removed:true};
  }
  await route.fulfill({json:ok?{ok:true,data}:{ok:false,error},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 const el=id=>p.locator('#'+id);
 const counts=()=>p.evaluate(()=>({all:document.querySelectorAll('#role-registers input').length,checked:document.querySelectorAll('#role-registers input:checked').length,master:document.querySelector('#role-registers-all').checked,partial:document.querySelector('#role-registers-all').indeterminate}));
 try{
   await p.goto(base,{waitUntil:'domcontentloaded'});
   await p.waitForSelector('#login-form');await p.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');
   await el('user-id').fill('synthetic-admin');await el('password').fill('synthetic-test-password');await el('password').press('Enter');
   await el('register-collection').waitFor();
   await el('open-role-creator').click();
   await p.waitForFunction(total=>document.querySelectorAll('#role-registers input').length===total,permissionCount);
   assert.deepEqual(await counts(),{all:permissionCount,checked:0,master:false,partial:false});
   await el('role-registers-all').check();
   assert.deepEqual(await counts(),{all:permissionCount,checked:permissionCount,master:true,partial:false});
   await p.locator('#role-registers input').first().uncheck();
   assert.deepEqual(await counts(),{all:permissionCount,checked:permissionCount-1,master:false,partial:true});
   await el('role-registers-all').click();
   assert.equal((await counts()).checked,permissionCount);
   await el('role-registers-all').uncheck();
   assert.deepEqual(await counts(),{all:permissionCount,checked:0,master:false,partial:false});
   await el('role-existing').selectOption('custom-partial');
   assert.deepEqual(await counts(),{all:permissionCount,checked:2,master:false,partial:true});
   await el('role-registers-all').click();
   assert.equal(await p.locator('#role-registers [value=read]').first().getAttribute('data-scope'),'own');
   // Confirm exact data submitted; master is never itself a permission value.
   await p.locator('#role-creator-form button[type=submit]').click();
   await p.waitForFunction(()=>document.querySelector('#role-creator-status').textContent.includes('Role saved'));
   const save=calls.find(([action,args])=>action==='roleCreator'&&args.length>1)[1][1];
   assert.equal(save.registers.length,registers.length);
   assert.equal(save.registers[0].read,'own');
   assert.ok(save.registers.every(r=>r.write&&['all','own'].includes(r.read)));
   await el('role-existing').selectOption('custom-assigned');
   assert.equal(await el('remove-role').isDisabled(),true);
   assert.match(await el('role-remove-note').textContent(),/Assigned to 1 account/);
   await el('role-existing').selectOption('registrar');
   assert.equal(await el('remove-role').isDisabled(),true);
   await el('role-existing').selectOption('custom-partial');
   await el('remove-role').click();
   await el('role-remove-confirm-key').fill('partial');
   assert.equal(await el('confirm-role-remove').isDisabled(),true);
   await el('role-remove-confirm-key').fill('custom-partial');
   assert.equal(await el('confirm-role-remove').isEnabled(),true);
   await el('cancel-role-remove').click();
   assert.equal(calls.filter(([a])=>a==='removeRole').length,0);
   await el('remove-role').click();
   await el('role-remove-confirm-key').fill('custom-partial');
   await el('confirm-role-remove').click();
   await p.waitForFunction(()=>document.querySelector('#role-creator-status').textContent.includes('permanently removed'));
   assert.equal(await el('role-existing').inputValue(),'');
   assert.equal(await el('role-existing').locator('option[value=custom-partial]').count(),0);
   assert.deepEqual(await counts(),{all:permissionCount,checked:0,master:false,partial:false});
   for(const width of [320,375,768,1440]){
    await p.setViewportSize({width,height:900});
    const overflow=await el('role-registers-all').evaluate(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth;});
    assert.equal(overflow,false,'master width '+width);
   }
   await el('role-creator').locator('.records-dialog-header button').click();
   await el('open-account-creator').click();
   await p.waitForFunction(()=>!document.querySelector('#account-creator-form button[type=submit]').disabled);
   await el('account-access-manager').locator('summary').click();
   await p.waitForFunction(()=>document.querySelector('#account-access-select').options.length===4);
   await el('account-access-select').selectOption('synthetic-admin');
   assert.equal(await el('remove-account-access').isDisabled(),true);
   await el('account-access-search').fill('Synthetic Staff');
   assert.equal(await el('account-access-select').locator('option').count(),2);
   await el('account-access-select').selectOption('synthetic-staff');
   await el('remove-account-access').click();
   await el('account-access-confirm-id').fill('synthetic-staf');
   assert.equal(await el('confirm-account-access').isDisabled(),true);
   await el('account-access-confirm-id').fill('synthetic-staff');
   await el('cancel-account-access').click();
   assert.equal(calls.filter(([a])=>a==='removeAccount').length,0);
   await el('remove-account-access').click();
   await el('account-access-confirm-id').fill('synthetic-staff');
   await el('confirm-account-access').click();
   await p.waitForFunction(()=>document.querySelector('#account-access-status').textContent.includes('Removal not confirmed'));
   assert.equal(await el('account-access-select').locator('option[value=synthetic-staff]').count(),1);
   await el('confirm-account-access').click();
   await p.waitForFunction(()=>document.querySelector('#account-access-status').textContent.includes('permanently removed'));
   assert.equal(await el('account-access-select').locator('option[value=synthetic-staff]').count(),0);
   assert.match(await el('account-access-status').textContent(),/16 minutes/);
   assert.deepEqual(errors,[]);
   console.log('PASS '+registers.length+'-register select all/clear/partial synchronization, existing read-own preservation, user/role protection, typed confirmation, cancellation, failed removal retained, success removed, four viewport widths.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
