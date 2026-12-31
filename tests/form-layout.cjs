// Run after node build.mjs (and offline app regeneration). All server calls are mocked.
// Geometry audit uses real DOM/CSS in Chromium; no patient information is sent.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'), base='https://tech4phd.github.io/dataverse/';
const widths=[320,375,768,1024,1440];
const inspect=require('./form-layout-geometry.cjs');
const openSuggestions=({scope,tag})=>{
  const control=[...document.querySelectorAll(scope+' '+tag+'[data-writing-assist]')]
    .find(e=>!e.disabled&&!e.readOnly&&e.getClientRects().length&&e.offsetWidth>0);
  if(!control)return false;
  control.focus({preventScroll:true});
  control.value='pateint recieved ';
  control.setSelectionRange(control.value.length,control.value.length);
  control.dispatchEvent(new Event('input',{bubbles:true}));
  const field=control.closest('.writing-field-block')||control.closest('.field');
  const panel=field?.querySelector('.writing-assist:not([hidden])');
  panel?.scrollIntoView({block:'nearest'});
  return Boolean(panel);
};
(async()=>{
 const {fixture,sample,schema}=await import('./clinical-fixture.mjs');
 const {permissions}=fixture();
 const launch={executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']};
 const browser=await chromium.launch(launch);
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const errors=[],issues=[];
 const status={version:3,clinicalEntry:true,multiFacility:true,cvdChart2019:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true};
 const session={role:'admin',userId:'demo',token:'t'.repeat(43),expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions};
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.route('**/*',async route=>{
   const url=route.request().url();
   if(url.startsWith(base)){
     let local=new URL(url).pathname.slice('/dataverse/'.length);let file=path.resolve(root,local+(local===''||local.endsWith('/')?'index.html':''));
     return fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.abort();
   }
   if(url.startsWith('https://script.google.com/')){
     const {action}=route.request().postDataJSON()||{};
     const data={status,login:session,myProfile:{userId:'demo',fullName:'Demo'},listRecords:{records:[],next:null}}[action];
     return route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});
   }
   return route.abort();
 });
 try {
   if(!process.env.OFFLINE_ONLY){
     await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForSelector('#login-form');await page.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');
     await page.locator('#user-id').fill('demo');await page.locator('#password').fill('synthetic-password');await page.locator('#password').press('Enter');
     await page.locator('#register-collection').waitFor();
     for(const width of widths){
       await page.setViewportSize({width,height:900});
       if(!process.env.BULK_ONLY)for(const r of schema.registers.filter(r=>!process.env.REGISTER||r.tab===process.env.REGISTER)){
         await page.evaluate(async tab=>renderRegister(schema.registers.find(r=>r.tab===tab),false),r.tab);
         // Test both fresh state and representative populated form, including known branch fields.
         for(const populated of [false,true]){
           if(populated)await page.evaluate(raw=>{for(const [id,value] of Object.entries(raw)){const e=document.getElementById(id);if(e)e.value=value;}refresh();},sample(r,1234));
           const findings=await page.evaluate(inspect,'#workspace');
           if(findings.length)issues.push({mode:'online',tab:r.tab,width,populated,findings});
           if(populated){
             for(const tag of ['input','textarea'])if(await page.evaluate(openSuggestions,{scope:'#form-fields',tag})){
               const findings=await page.evaluate(inspect,'#workspace');
               if(findings.length)issues.push({mode:'online-suggestions-'+tag,tab:r.tab,width,findings});
             }
           }
         }
       }
       // Synthetic review-row dialog: all clinical correction columns and
       // an explicit field error, without staging/saving any production data.
       for(const r of schema.registers.filter(r=>!process.env.REGISTER||r.tab===process.env.REGISTER)){
         await page.evaluate(async ({tab,raw})=>{
           const reg=schema.registers.find(r=>r.tab===tab);
           await renderRegister(reg,false);
           const columns=entryColumns(reg);
           const field=columns.find(c=>c.type==='textarea')||columns[0];
           editBatchRow({register:reg,columns},{number:2,data:raw,errors:{[field.id]:'Review this synthetic field against the original record.'},warnings:[]});
         },{tab:r.tab,raw:sample(r,4321)});
         const findings=await page.evaluate(inspect,'#bulk-editor');
         if(findings.length)issues.push({mode:'bulk-editor',tab:r.tab,width,findings});
         for(const tag of ['input','textarea'])if(await page.evaluate(openSuggestions,{scope:'#bulk-fields',tag})){
           const findings=await page.evaluate(inspect,'#bulk-editor');
           if(findings.length)issues.push({mode:'bulk-suggestions-'+tag,tab:r.tab,width,findings});
         }
         await page.locator('#bulk-cancel').click();
         await page.locator('#bulk-editor').waitFor({state:'hidden'});
       }
       console.log(process.env.BULK_ONLY?'Bulk correction width':'Online and bulk width',width,'checked',schema.registers.filter(r=>!process.env.REGISTER||r.tab===process.env.REGISTER).length,'forms; total issue cases',issues.length);
     }
   }
 }finally{await browser.close();}
 if(!process.env.ONLINE_ONLY){
   const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offline-layout-'));
   const ctx=await chromium.launchPersistentContext(path.join(dir,'profile'),{...launch,viewport:{width:1440,height:900},reducedMotion:'reduce'});
   const offline=ctx.pages()[0]||await ctx.newPage();
   offline.on('pageerror',e=>errors.push(e.message));offline.on('dialog',d=>d.accept());
   try{
     for(const r of schema.registers.filter(r=>!process.env.REGISTER||r.tab===process.env.REGISTER)){
       await offline.goto(pathToFileURL(path.join(root,r.offlineTemplate)).href);
       const pass='Synthetic-only-layout-test-123';
       await offline.getByLabel('Passphrase',{exact:true}).fill(pass);await offline.getByLabel('Repeat passphrase').fill(pass);
       await offline.getByRole('button',{name:'Set passphrase & open'}).click();await offline.waitForFunction(()=>document.querySelector('#status').textContent.includes('ready'));
       await offline.locator('details').first().evaluate(e=>e.open=true);
       for(const populated of [false,true]){
         if(populated)await offline.evaluate(raw=>{for(const [id,value] of Object.entries(raw)){const e=document.getElementById('field-'+id);if(e)e.value=value;}document.querySelector('#fields input').dispatchEvent(new Event('input',{bubbles:true}));},sample(r,1234));
         for(const width of widths){
           await offline.setViewportSize({width,height:900});
           const findings=await offline.evaluate(inspect,'main');
           if(findings.length)issues.push({mode:'offline',tab:r.tab,width,populated,findings});
           if(populated){
             for(const tag of ['input','textarea'])if(await offline.evaluate(openSuggestions,{scope:'#fields',tag})){
               const findings=await offline.evaluate(inspect,'main');
               if(findings.length)issues.push({mode:'offline-suggestions-'+tag,tab:r.tab,width,findings});
             }
           }
         }
       }
       console.log('Offline',r.tab,'checked; total issue cases',issues.length);
     }
   }finally{await ctx.close();fs.rmSync(dir,{recursive:true,force:true});}
 }
 if(issues.length)console.log(JSON.stringify(issues,null,2));
 if(!process.env.REPORT_ONLY){assert.deepEqual(errors,[]);assert.deepEqual(issues,[]);}
 console.log('Layout audit complete', {issues:issues.length,errors});
})().catch(e=>{console.error(e);process.exitCode=1});
