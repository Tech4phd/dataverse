// Master Architecture integration using synthetic sessions only. No live API or records.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {existsSync,statSync}=require('node:fs');
const {resolve}=require('node:path');
const root=resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {fixture,schema}=await import('./clinical-fixture.mjs'),{permissions}=fixture();
 const adminPermissions=Object.fromEntries(schema.registers.map(r=>[r.tab,{read:'all',write:true}]));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1350,height:900},reducedMotion:'reduce'});
 const calls=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
 const status={version:3,centralClinical:false,clinicalEntry:true,multiFacility:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,communityIdentifiers:true,hostHoldingNumber:true};
 let session={role:'admin',userId:'demo',token:'admin',expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions:adminPermissions};
 await page.route('**/*',async route=>{
   const url=route.request().url();if(url.startsWith(base)){const path=new URL(url).pathname.slice('/dataverse/'.length),file=resolve(root,path+(path===''||path.endsWith('/')?'index.html':''));return existsSync(file)&&statSync(file).isFile()?route.fulfill({path:file}):route.abort();}
   if(!url.startsWith('https://script.google.com/'))return route.abort();
   const {action,args}=route.request().postDataJSON()||{};calls.push([action,args?.[1]]);
   const data={status,login:session,myProfile:{userId:'demo',fullName:'Synthetic'},listRecords:{records:[],next:null},iycfAccessTicket:'synthetic',exchangeIycfTicket:{token:'iycf',expires:Date.now()+200000},mhpssWorkspace:{clinical:false,report:true,review:false,bulk:false,allFacilities:false,facilities:['Camp 21']}}[action];
   return route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 const get=id=>page.locator('#'+id),graph=get('master-architecture-graph'),vp=get('master-architecture-viewport');
 const login=async()=>{await get('user-id').fill('demo');await get('password').fill('synthetic');await get('password').press('Enter');await get('registers').waitFor();};
 try{
   await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');
   assert.equal(await get('master-architecture').isVisible(),false);
   await login();
   await get('master-tracker-architecture').click();
   await get('master-architecture').waitFor();
   assert.equal(await graph.locator('[data-register-code]').count(),48);
   assert.equal(await graph.locator('[data-target]').count(),6);
   assert.equal(await get('master-architecture-catalog').locator('[data-ma-catalog-code]').count(),48);
   assert.equal(await get('master-architecture-catalog').locator('.ma-catalog-purpose').count(),5);
   await page.waitForFunction(()=>document.querySelectorAll('.ma-flow path').length>40);
   assert.ok(await vp.evaluate(el=>el.scrollWidth>el.clientWidth&&el.scrollHeight>el.clientHeight),'diagram has both overflow axes');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'scroll only in diagram');
   await get('master-architecture-search').fill('CR-047');
   assert.equal(await graph.locator('.ma-match-current').getAttribute('data-register-code'),'CR-047');
   await get('master-architecture-zoom-out').click();assert.equal(await get('master-architecture-zoom-value').innerText(),'90%');
   await get('master-architecture-reset').click();
   await graph.locator('[data-register-code="CR-001"]').click();await get('workspace').waitFor();assert.match(await get('form-title').innerText(),/CR-001/);
   await get('history-back').click();await get('master-architecture').waitFor();assert.equal(await graph.locator('[data-register-code]').count(),48);
   await graph.locator('[data-register-code="CR-040"]').click();await get('mhpss-workspace').waitFor();
   await get('history-back').click();await get('master-architecture').waitFor();
   await graph.locator('[data-register-code="CR-018"]').click();await get('workspace').waitFor();assert.ok(calls.some(c=>c[0]==='exchangeIycfTicket'),'IYCF guard runs');
   await get('history-back').click();await get('master-architecture').waitFor();
   // Architecture hand-off to dashboard entry point, independent of backend.
   await page.evaluate(()=>window.openMasterDashboard=target=>{window.__archTarget=target;});
   await graph.locator('[data-target="T4"]').click();assert.equal(await page.evaluate(()=>window.__archTarget),'T4');
   await graph.locator('[data-target="ALL"]').click();assert.equal(await page.evaluate(()=>window.__archTarget),'ALL');
   await get('master-architecture-reset').click();
   await page.locator('[data-dv-theme-toggle]').click();
   assert.equal(await page.locator('html').getAttribute('data-dv-theme'),'light');
   await page.screenshot({path:'/tmp/master-architecture-light.png'});
   await page.locator('[data-dv-theme-toggle]').click();
   await page.setViewportSize({width:390,height:844});
   assert.ok(await vp.evaluate(el=>el.scrollWidth>el.clientWidth&&el.scrollHeight>el.clientHeight));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no page-level mobile overflow');
   await page.screenshot({path:'/tmp/master-architecture-mobile.png'});
   await page.setViewportSize({width:1350,height:900});await page.screenshot({path:'/tmp/master-architecture-desktop.png'});
   await get('logout').click();await get('login-form').waitFor();assert.equal(await graph.locator('[data-register-code]').count(),0);
   session={role:'custom-arch-test',managedRole:true,userId:'limited',token:'limited',expires:Date.now()+1000000,canManageRecords:false,canReviewEdits:false,permissions:{OPD:{read:'own',write:false},'IPD Register':{read:'none',write:true}}};
   await login();await get('master-tracker-architecture').click();
   assert.deepEqual(await graph.locator('[data-register-code]').evaluateAll(els=>els.map(e=>e.dataset.tab).sort()),['IPD Register','OPD']);
   assert.deepEqual(await graph.locator('[data-target]').evaluateAll(els=>els.map(e=>e.dataset.target).sort()),['ALL','T1']);
   assert.equal(await graph.locator('[data-register-code="CR-040"]').count(),0);
   assert.equal(await get('master-architecture-catalog').locator('[data-ma-catalog-code]').count(),2);
   await get('master-architecture-catalog').locator('[data-ma-catalog-code="CR-001"]').click();await get('record-dialog').waitFor();assert.ok(await get('entry-layout').isHidden());
   await page.keyboard.press('Escape');await get('logout').click();await get('login-form').waitFor();
   session={role:'hr',userId:'hr',token:'hr',expires:Date.now()+1000000,permissions:{},tools:['staff'],canManageRecords:false};
   await login();assert.ok(await get('master-tracker-architecture').isHidden());
   assert.deepEqual(errors,[]);
   console.log('PASS 48/6 architecture nodes, curved connectors, two-axis scroll desktop and mobile, search/zoom, CR/legacy IYCF/MHPSS routes, history, dashboard handoff, limited role and HR exclusion, logout cleanup.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
