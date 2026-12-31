// Synthetic data only, all network intercepted. New online and offline UIs.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {schema,sample,fixture}=await import('./clinical-fixture.mjs'),{permissions}=fixture();
 const registers=schema.registers.filter(r=>r.scanuKind||r.rehabKind||r.labExtraKind);
 const launch={executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']};
 const browser=await chromium.launch(launch),page=await browser.newPage({viewport:{width:1024,height:900}}),errors=[];
 const status={version:3,clinicalEntry:true,multiFacility:true,cvdChart2019:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true};
 const session={role:'admin',userId:'demo',token:'t'.repeat(43),expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions};
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.route('**/*',async route=>{
  const url=route.request().url();
  if(url.startsWith(base)){
   let rel=new URL(url).pathname.slice('/dataverse/'.length),file=path.resolve(root,rel+(rel===''||rel.endsWith('/')?'index.html':''));
   return fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.abort();
  }
  if(url.startsWith('https://script.google.com/')){
   const {action}=route.request().postDataJSON()||{};
   const data={status,login:session,myProfile:{userId:'demo',fullName:'Demo'},listRecords:{records:[],next:null}}[action];
   return route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});
  }return route.abort();
 });
 const el=id=>page.locator('#'+id);
 try{
  await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');
  await el('user-id').fill('demo');await el('password').fill('synthetic-password');await el('password').press('Enter');await el('register-collection').waitFor();
  for(const r of registers){
   await page.evaluate(tab=>renderRegister(schema.registers.find(r=>r.tab===tab),false),r.tab);
   await el('form-title').waitFor();assert.ok(await el('save-next').isVisible(),r.tab);
   assert.equal(await el('form-fields').locator('.field').count(),r.groups.flatMap(g=>g.fields).length);
   for(const width of [375,1024]){
    await page.setViewportSize({width,height:900});
    const overflow=await page.locator('#form-fields').evaluate(root=>[...root.querySelectorAll('.field')].filter(e=>e.getClientRects().length).some(e=>e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left<-1));
    assert.equal(overflow,false,r.tab+' width '+width);
   }
   if(r.scanuKind==='admission'){
    await el('scanuAdmissionReason-choices').selectOption('Others');assert.match(await el('scanuAdmissionReason').inputValue(),/Others/);assert.ok(await el('scanuAdmissionOther').isVisible());
    await page.locator('.medication-item button[aria-label="Remove Others"]').click();assert.equal(await el('scanuAdmissionOther').isVisible(),false);
    assert.deepEqual(await page.locator('select[name=c4unit] option').allTextContents(),['Days']);
   }
   if(r.labExtraKind==='general')assert.ok((await page.locator('select[name=c4unit] option').allTextContents()).includes('Days'));
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'new-offline-'));
 const offline=await chromium.launchPersistentContext(path.join(temp,'profile'),{...launch,acceptDownloads:true});
 const p=offline.pages()[0]||await offline.newPage();const offlineErrors=[],network=[];
 p.on('pageerror',e=>offlineErrors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});p.on('dialog',d=>d.accept());
 try{
  for(const [i,r] of registers.entries()){
   await p.goto(pathToFileURL(path.join(root,r.offlineTemplate)).href);await p.getByLabel('Passphrase',{exact:true}).fill('Synthetic-passphrase-registers-2026');
   await p.getByLabel('Repeat passphrase').fill('Synthetic-passphrase-registers-2026');await p.getByRole('button',{name:'Set passphrase & open'}).click();await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('ready'));
   await p.locator('#save').click();assert.match(await p.locator('#status').textContent(),/Record not saved locally/);
   if(r.scanuKind==='admission'){
    const lookup=p.locator('#med-scanuAdmissionReason'),details=p.locator('#field-scanuAdmissionOther');
    assert.ok(await details.isHidden());
    await lookup.fill('Others');
    await lookup.locator('..').getByRole('button',{name:'Add',exact:true}).click();
    assert.ok(await details.isVisible(),'Add must immediately reveal the required detail');
    await details.fill('Documented reason');
    await p.locator('#field-scanuAdmissionReason').fill('');
    assert.ok(await details.isHidden());
    assert.equal(await details.inputValue(),'');
    await lookup.fill('Unfinished search');
    await p.locator('#clear').click();
    assert.equal(await lookup.inputValue(),'');
   }
   const data=sample(r,7300+i);
   await p.evaluate(raw=>{for(const [id,value] of Object.entries(raw)){const control=document.getElementById('field-'+id);if(control)control.value=value;}document.querySelector('#fields input').dispatchEvent(new Event('input',{bubbles:true}));},data);
   await p.locator('#save').click();
   await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('Record saved locally successfully'),null,{timeout:8000});
   assert.match(await p.locator('#count').textContent(),/1 local record/);
   assert.equal(await p.locator('#download').isDisabled(),false);
  }
  assert.deepEqual(network,[]);assert.deepEqual(offlineErrors,[]);
  console.log('PASS all nine new online forms at phone/laptop widths, SCANU multi-choice conditional details and days age, offline validation and encrypted local save, zero network.');
 }finally{await offline.close();fs.rmSync(temp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
