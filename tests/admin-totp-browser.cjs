// Synthetic browser: no email or production API calls.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {fixture}=await import('./clinical-fixture.mjs'),{permissions}=fixture();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox'],headless:true});
 const p=await browser.newPage({viewport:{width:375,height:800}}),calls=[],errors=[];
 const session={role:'admin',userId:'synthetic-admin',token:'t'.repeat(43),expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions};
 const status={version:3,clinicalEntry:true,multiFacility:true,cvdChart2019:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true};
 const roles=[{value:'admin',label:'Administrator'},{value:'assistant-officer-mis',label:'Assistant Officer MIS'}];
 const profile={fullName:'Synthetic Administrator',email:'test@example.invalid',phone:'01700000000',designation:'Administrator',station:'Demo',supervisorName:'',supervisorPhone:''};
 let enabled=false;const syntheticKey='GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
 let row={userId:'other-admin',loginId:'other-admin',role:'admin',roleLabel:'Administrator',enabled:true,profile,editable:true,passwordResettable:true,removable:true,revision:'r1'};
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.route('**/*',async route=>{
  const url=route.request().url();
  if(url.startsWith(base)){
   const rel=new URL(url).pathname.slice('/dataverse/'.length),f=path.resolve(root,rel+(rel===''||rel.endsWith('/')?'index.html':''));
   return fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f}):route.abort();
  }
  if(!url.startsWith('https://script.google.com/'))return route.abort();
  const {action,args}=route.request().postDataJSON()||{};calls.push([action,args]);
  let data={status,login:session,myProfile:{userId:session.userId,fullName:'Synthetic administrator'}}[action],ok=true,error;
  if(action==='accountManagementList')data={accounts:[row],roles,verification:{email:true,authenticator:enabled}};
  if(action==='adminVerificationOptions')data={email:true,authenticator:enabled};
  if(action==='requestAdminOtp'){
   if(args[1]==='totp-setup'){assert.deepEqual(args,[session.token,'totp-setup',session.userId,'']);data={challengeId:'setup-otp',method:'email',destination:'te***@example.invalid',expiresSeconds:300};}
   else {assert.deepEqual(args,[session.token,'update','other-admin','r1','authenticator']);data={challengeId:'phone-otp',method:'authenticator',expiresSeconds:300};}
  }
  if(action==='beginAdminTotpSetup'){assert.deepEqual(args,[session.token,{challengeId:'setup-otp',code:'123456'}]);data={setupId:'synthetic-setup',setupKey:syntheticKey,accountName:'PHD Dataverse Security',expiresSeconds:600,replacing:false};}
  if(action==='finishAdminTotpSetup'){assert.deepEqual(args,[session.token,'synthetic-setup','234567']);enabled=true;data={enabled:true,replaced:false};}
  if(action==='updateManagedAccount'){
   assert.deepEqual(args[3],{method:'authenticator',challengeId:'phone-otp',code:'345678'});
   row={...row,profile:{...row.profile,...args[2].profile},revision:'r2'};data=row;
  }
  await route.fulfill({json:{ok,data,error},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 const el=id=>p.locator('#'+id),otp=p.locator('dialog[aria-labelledby="admin-otp-title"]');
 try{
  await p.goto(base,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');
  await el('user-id').fill('synthetic-admin');await el('password').fill('synthetic-test-password');await el('password').press('Enter');await el('register-collection').waitFor();
  await el('open-account-dashboard').click();await el('account-authenticator-setup').click();
  await otp.waitFor();assert.match(await otp.innerText(),/te\*\*\*@example.invalid/);
  await otp.locator('input').fill('123456');await otp.getByRole('button',{name:'Verify & continue'}).click();
  const enrollment=p.locator('dialog[aria-labelledby="admin-totp-title"]');await enrollment.waitFor();
  assert.match(await enrollment.innerText(),new RegExp(syntheticKey));
  assert.ok(await enrollment.locator('canvas').evaluate(c=>c.width>100&&c.getContext('2d').getImageData(20,20,5,5).data.length>0));
  const box=await enrollment.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=375);
  assert.equal(enabled,false);await enrollment.locator('input').fill('234567');await enrollment.getByRole('button',{name:'Activate Authenticator'}).click();
  await p.waitForFunction(()=>document.querySelector('#account-authenticator-state').textContent.includes('is active'));
  assert.equal(await enrollment.count(),0);
  assert.equal(await p.locator('body').innerText().then(t=>t.includes(syntheticKey)),false);
  await p.getByRole('button',{name:'Edit',exact:true}).click();await p.locator('#account-dashboard-edit-form [name=designation]').fill('Phone approved');
  await el('account-dashboard-save').click();
  const choose=p.locator('dialog[aria-labelledby="admin-method-title"]');await choose.waitFor();
  assert.equal(await choose.getByRole('button',{name:'Email OTP',exact:true}).isEnabled(),true);
  await choose.getByRole('button',{name:'Google Authenticator',exact:true}).click();await otp.waitFor();
  assert.match(await otp.innerText(),/registered security phone/);
  assert.equal(calls.filter(([a])=>a==='updateManagedAccount').length,0);
  await otp.locator('input').fill('345678');await otp.getByRole('button',{name:'Verify & continue'}).click();
  await p.waitForFunction(()=>document.querySelector('#account-dashboard-message').textContent.includes('Account updated'));
  assert.match(await el('account-dashboard-rows').innerText(),/Phone approved/);
  assert.deepEqual(errors,[]);
  console.log('PASS mobile email-secured authenticator enrollment, local QR, setup key cleared, choice of email or phone code, authenticated protected mutation.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
