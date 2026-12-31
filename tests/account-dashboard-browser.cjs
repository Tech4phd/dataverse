// Synthetic browser only. Never sends data to a production server.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {fixture}=await import('./clinical-fixture.mjs');
 const {permissions}=fixture();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox'],headless:true});
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[],calls=[];
 const session={role:'admin',userId:'synthetic-admin',token:'t'.repeat(43),expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions};
 const status={version:3,clinicalEntry:true,multiFacility:true,cvdChart2019:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true};
 const roles=[{value:'custom-clinical',label:'Clinical Officer'},{value:'registrar',label:'Registrar'},{value:'custom-unused',label:'Unused role'}];
 const profile=(name,email,station)=>({fullName:name,email,phone:'01700000000',designation:'Synthetic staff',station,supervisorName:'Synthetic Supervisor',supervisorPhone:''});
 let accounts=[
  {userId:'synthetic-admin',loginId:'synthetic-admin',role:'admin',roleLabel:'Administrator',enabled:true,profile:profile('Synthetic Administrator','admin@example.invalid','HQ'),editable:false,passwordResettable:false,removable:false,reason:'Protected administrator',revision:'r1'},
  {userId:'synthetic-staff',loginId:'synthetic-staff',role:'custom-clinical',roleLabel:'Clinical Officer',enabled:true,profile:profile('Synthetic Staff','staff@example.invalid','Camp 21'),editable:true,passwordResettable:true,removable:true,revision:'r2'},
  {userId:'synthetic-inactive',loginId:'synthetic-inactive',role:'registrar',roleLabel:'Registrar',enabled:false,profile:profile('Synthetic Inactive','inactive@example.invalid','Camp 21'),editable:true,passwordResettable:true,removable:true,revision:'r3'}
 ];
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.route('**/*',async route=>{
   const url=route.request().url();
   if(url.startsWith(base)){
    const rel=new URL(url).pathname.slice('/dataverse/'.length),f=path.resolve(root,rel+(rel===''||rel.endsWith('/')?'index.html':''));
    return fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f}):route.abort();
   }
   if(!url.startsWith('https://script.google.com/'))return route.abort();
   const {action,args}=route.request().postDataJSON()||{};calls.push([action,args]);
   let data={status,login:session,myProfile:{userId:session.userId,fullName:'Synthetic administrator'},accountCreatorRoles:{profiles:true,roles}}[action];
   if(action==='accountManagementList')data={accounts,roles};
   if(action==='updateManagedAccount'){
     const [token,id,input]=args,old=accounts.find(a=>a.userId===id);
     assert.equal(input.expectedRevision,old.revision);assert.equal(token,session.token);
     data={...old,...(input.loginId?{loginId:input.loginId}:{}),...(input.role?{role:input.role,roleLabel:roles.find(r=>r.value===input.role).label}:{}),...(typeof input.enabled==='boolean'?{enabled:input.enabled}:{}),...(input.profile?{profile:input.profile}:{}),revision:'r4'};
     accounts=accounts.map(a=>a.userId===id?data:a);
   }
   if(action==='resetManagedPassword'){
     assert.equal(args[1],'synthetic-staff');assert.equal(args[2],'Synthetic-New-Passphrase-2027');assert.equal(args[3],'r4');
     accounts=accounts.map(a=>a.userId===args[1]?{...a,revision:'r5'}:a);
     data={userId:args[1],reset:true};
   }
   if(action==='removeAccount'){
     assert.equal(args[1],'synthetic-staff');assert.equal(args[2],'r5');accounts=accounts.filter(a=>a.userId!==args[1]);data={userId:args[1],removed:true};
   }
   await route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 const el=id=>p.locator('#'+id),row=id=>p.locator('#account-dashboard-rows tr[data-account-id="'+id+'"]'),edit=name=>p.locator('#account-dashboard-edit-form [name="'+name+'"]');
 try{
   await p.goto(base,{waitUntil:'domcontentloaded'});await p.waitForSelector('#login-form');await p.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');
   await el('user-id').fill('synthetic-admin');await el('password').fill('synthetic-test-password');await el('password').press('Enter');await el('register-collection').waitFor();
   await el('open-account-dashboard').click();
   await p.waitForFunction(()=>document.querySelectorAll('#account-dashboard-rows tr[data-account-id]').length===3);
   assert.match(await el('account-dashboard-stats').innerText(),/Total accounts\s*3/);
   assert.match(await el('account-dashboard-stats').innerText(),/Active \(enabled\)\s*2/);
   assert.match(await el('account-dashboard-roles').innerText(),/Unused role\s*0 total/);
   assert.equal(await row('synthetic-admin').getByRole('button',{name:'Edit'}).isDisabled(),true);
   assert.equal(await row('synthetic-admin').getByRole('button',{name:'Reset password'}).isDisabled(),true);
   assert.match(await row('synthetic-staff').innerText(),/Protected|Not viewable/);
   await el('account-dashboard-search').fill('Camp 21');assert.equal(await p.locator('#account-dashboard-rows tr[data-account-id]').count(),2);
   await el('account-dashboard-status').selectOption('Inactive');assert.equal(await p.locator('#account-dashboard-rows tr[data-account-id]').count(),1);
   await el('account-dashboard-clear').click();
   await p.getByRole('button',{name:'Filter Email',exact:true}).click();
   await el('account-dashboard-facet-search').fill('staff@example.invalid');
   await el('account-dashboard-facet-all').uncheck();
   await el('account-dashboard-facet-apply').click();
   assert.equal(await row('synthetic-staff').count(),0);
   assert.equal(await p.locator('#account-dashboard-rows tr[data-account-id]').count(),2);
   await el('account-dashboard-clear').click();
   await row('synthetic-inactive').getByRole('button',{name:'Enable',exact:true}).click();
   await p.waitForFunction(()=>document.querySelector('#account-dashboard-message').textContent.includes('enabled again'));
   assert.match(await el('account-dashboard-stats').innerText(),/Active \(enabled\)\s*3/);
   await row('synthetic-inactive').getByRole('button',{name:'Disable',exact:true}).click();
   await p.waitForFunction(()=>document.querySelector('#account-dashboard-message').textContent.includes('temporarily disabled'));
   assert.match(await el('account-dashboard-stats').innerText(),/Active \(enabled\)\s*2/);
   await row('synthetic-staff').getByRole('button',{name:'Edit',exact:true}).click();
   await edit('loginId').fill('synthetic-staff-renamed');await edit('role').selectOption('registrar');await edit('email').fill('updated@example.invalid');
   await el('account-dashboard-save').click();await p.waitForFunction(()=>document.querySelector('#account-dashboard-message').textContent.includes('Account updated'));
   assert.match(await row('synthetic-staff').innerText(),/synthetic-staff-renamed/);
   assert.match(await row('synthetic-staff').innerText(),/Audit ID: synthetic-staff/);
   assert.match(await row('synthetic-staff').innerText(),/updated@example.invalid/);
   await row('synthetic-staff').getByRole('button',{name:'Reset password'}).click();
   await p.locator('#account-dashboard-password-form [name=password]').fill('Synthetic-New-Passphrase-2027');
   await p.locator('#account-dashboard-password-form [name=repeat]').fill('Different-passphrase-2027');
   await el('account-dashboard-reset').click();assert.match(await el('account-dashboard-message').textContent(),/do not match/);
   assert.equal(calls.filter(([a])=>a==='resetManagedPassword').length,0);
   await p.locator('#account-dashboard-password-form [name=repeat]').fill('Synthetic-New-Passphrase-2027');
   await el('account-dashboard-reset').click();await p.waitForFunction(()=>document.querySelector('#account-dashboard-message').textContent.includes('Password reset for'));
   await p.waitForFunction(()=>!document.querySelector('#account-dashboard-refresh').disabled);
   assert.equal(await p.locator('#account-dashboard-password-form [name=password]').inputValue(),'');
   await row('synthetic-staff').getByRole('button',{name:'Remove',exact:true}).click();
   await el('account-dashboard-remove-confirm').fill('synthetic-staff');assert.equal(await el('account-dashboard-remove-final').isDisabled(),true);
   await el('account-dashboard-remove-confirm').fill('synthetic-staff-renamed');await el('account-dashboard-remove-final').click();
   await p.waitForFunction(()=>document.querySelector('#account-dashboard-message').textContent.includes('permanently removed'));
   assert.equal(await row('synthetic-staff').count(),0);assert.match(await el('account-dashboard-stats').innerText(),/Total accounts\s*2/);
   for(const width of [320,375,768,1024,1440]){
    await p.setViewportSize({width,height:900});
    const overflow=await el('account-dashboard').evaluate(d=>{const r=d.getBoundingClientRect(),table=d.querySelector('.account-dashboard-table-scroll').getBoundingClientRect();return r.left<0||r.right>innerWidth||table.left<r.left||table.right>r.right;});
    assert.equal(overflow,false,'viewport '+width);
   }
   await el('account-dashboard').getByRole('button',{name:'Close',exact:true}).click();await p.waitForFunction(()=>document.querySelector('#account-dashboard-rows').children.length===0);
   assert.deepEqual(errors,[]);
   console.log('PASS dashboard metrics and role counts, multi-field and column filters, protected accounts, editable login/profile/role, stable audit ID, stale revision sent, password reset, permanent removal, five widths and private DOM cleared on exit.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
