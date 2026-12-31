// Real browser tests; every HTTP request is mocked and contains synthetic data.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {schema,fixture}=await import('./clinical-fixture.mjs');
 const {permissions}=fixture();
 const launch={executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox'],headless:true};
 const browser=await chromium.launch(launch);
 const page=await browser.newPage({viewport:{width:375,height:900}});
 const errors=[],requests=[];
 const session={role:'admin',userId:'demo',token:'t'.repeat(43),expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions};
 const status={version:3,clinicalEntry:true,multiFacility:true,cvdChart2019:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true};
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
   const url=route.request().url();requests.push(url);
   if(url.startsWith(base)){
     const p=new URL(url).pathname.slice('/dataverse/'.length);
     const file=path.resolve(root,p+(p===''||p.endsWith('/')?'index.html':''));
     return fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.abort();
   }
   if(url.startsWith('https://script.google.com/')){
     const {action}=route.request().postDataJSON()||{};
     const data={status,login:session,myProfile:{userId:'demo',fullName:'Demo'},listRecords:{records:[],next:null}}[action];
     return route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});
   }
   return route.abort();
 });
 async function check(p,selector,typed,button,replace){
   const input=p.locator(selector);
   await input.fill(typed);
   const panel=input.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," field ")][1]').locator('.writing-assist');
   await panel.getByRole('button',{name:button,exact:false}).first().waitFor();
   assert.equal(await input.inputValue(),typed,'Never automatically replace source data');
   await panel.getByRole('button',{name:button,exact:false}).first().click();
   assert.match(await input.inputValue(),replace);
 }
 async function show(tab){await page.evaluate(async tab=>renderRegister(schema.registers.find(r=>r.tab===tab),false),tab);}
 try{
   await page.goto(base,{waitUntil:'domcontentloaded'});
   await page.waitForSelector('#login-form');
   await page.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');
   await page.locator('#user-id').fill('demo');await page.locator('#password').fill('synthetic-password');await page.locator('#password').press('Enter');
   await page.locator('#register-collection').waitFor();
   let count=0;
   for(const register of schema.registers){
     await show(register.tab);
     const covered=await page.evaluate(()=>{
       const expected=active.groups.flatMap(g=>g.fields).filter(f=>clinicalWritingTopic(f,active));
       return {expected:expected.length,missing:expected.filter(f=>document.getElementById(f.id)?.dataset.writingAssist!==clinicalWritingTopic(f,active)).map(f=>f.id),extra:[...document.querySelectorAll('#form-fields [data-writing-assist]')].length};
     });
     assert.deepEqual(covered.missing,[],register.tab);assert.equal(covered.extra,covered.expected,register.tab);count+=covered.expected;
   }
   await show('OPD');
   assert.equal(await page.locator('#c3').getAttribute('data-writing-assist'),null);
   assert.equal(await page.locator('#c3').getAttribute('spellcheck'),'false');
   await check(page,'#c23','pneu','Pneumonia',/pneumonia/i);
   await check(page,'#c22','haemoglobn','Replace haemoglobn with haemoglobin',/haemoglobin/i);
   await show('EPI Immunization');await check(page,'#epiReason','pneumoc','Pneumococcal',/pneumococcal/i);
   await show('Lab Blood Transfusion Issue');await check(page,'#labRemarks','packed red','Packed red blood cells',/packed red blood cells/i);
   await show('SRH ANC');
   const target=page.locator('#form-fields input[data-writing-assist*="diagnosis"]').first();
   assert.equal(await target.count(),1);
   await check(page,'#'+await target.getAttribute('id'),'gestat','Gestational',/gestational/i);
   assert.ok(requests.every(url=>!/haemoglobn|gestat|pneumoc|packed.red/i.test(url)));
   assert.deepEqual(errors,[]);
   console.log('PASS online '+count+' topic-enabled fields across all 46 registers; domain terms, spelling corrections, protected patient name, explicit choice and no typed-text network request');
 }finally{await browser.close();}
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dict-offline-'));
 const ctx=await chromium.launchPersistentContext(path.join(dir,'profile'),{...launch,viewport:{width:375,height:900}});
 const offline=ctx.pages()[0]||await ctx.newPage(),network=[],offlineErrors=[];
 offline.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});offline.on('pageerror',e=>offlineErrors.push(e.message));
 try{
   for(const [tab,selector,typed,button,replace] of [
     ['OPD','#field-c23','pneu','Pneumonia',/pneumonia/i],
     ['EPI Immunization','#field-epiReason','pneumococal','Replace pneumococal with pneumococcal',/pneumococcal/i],
     ['Lab Blood Transfusion Issue','#field-labRemarks','packed red','Packed red blood cells',/packed red blood cells/i]
   ]){
     const r=schema.registers.find(r=>r.tab===tab);
     await offline.goto(pathToFileURL(path.join(root,r.offlineTemplate)).href);
     await offline.getByLabel('Passphrase',{exact:true}).fill('Synthetic-only-test-12345');
     await offline.getByLabel('Repeat passphrase').fill('Synthetic-only-test-12345');
     await offline.getByRole('button',{name:'Set passphrase & open'}).click();
     await offline.waitForFunction(()=>document.querySelector('#status').textContent.includes('ready'));
     await check(offline,selector,typed,button,replace);
     if(tab==='OPD')assert.equal(await offline.locator('#field-c3').getAttribute('data-writing-assist'),null);
   }
   assert.deepEqual(network,[]);assert.deepEqual(offlineErrors,[]);
   console.log('PASS offline local vocabulary and correction, no HTTP requests or automatic replacement');
 }finally{await ctx.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
