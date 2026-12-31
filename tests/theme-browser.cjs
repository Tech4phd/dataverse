// Synthetic form and local-file exercise. All online API calls intercepted.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),os=require('os');
const {pathToFileURL}=require('node:url'),inspect=require('./form-layout-geometry.cjs');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
const launch={executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox'],headless:true};
const widths=[320,375,768,1024,1440];
const theme=page=>page.locator('html').getAttribute('data-dv-theme');
async function setTheme(page,mode){
 if(await theme(page)!==mode)await page.locator('[data-dv-theme-toggle]').first().evaluate(b=>b.click());
 assert.equal(await theme(page),mode);
}
async function geometry(page,scope,label,width){
 const issues=await page.evaluate(inspect,scope);
 if(issues.length)console.error(label,width,issues);
 assert.deepEqual(issues,[],label+' '+width+'px');
}
async function colors(page,scope,label){
 // Actual normal-text colors of representative enabled native controls and
 // buttons. Their opaque themed surfaces are set by shared CSS.
 const result=await page.evaluate(scope=>{
  const root=document.querySelector(scope), parse=s=>s.match(/rgba?\(([^)]+)\)/)?.[1].split(',').map(Number);
  const lum=a=>a.slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
  const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  const issues=[];let count=0;
  for(const el of root.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea,button')){
   if(!el.getClientRects().length||el.disabled||el.closest('[hidden]')||el.tagName==='BUTTON'&&!el.textContent.trim())continue;
   const st=getComputedStyle(el),fg=parse(st.color),bg=parse(st.backgroundColor);
   if(!fg||!bg||bg.length===4&&bg[3]<1||st.backgroundImage!=='none')continue;
   count++;const r=ratio(fg,bg);
   if(r<4.5)issues.push({id:el.id||el.name||el.textContent.trim().slice(0,50),fg:st.color,bg:st.backgroundColor,ratio:r});
  }
  return {count,issues};
 },scope);
 assert.ok(result.count>0,label+' must check real controls');
 assert.deepEqual(result.issues,[],label+' actual control contrast');
 return result.count;
}
(async()=>{
 const {schema,fixture,sample}=await import('./clinical-fixture.mjs'),{permissions}=fixture();
 const browser=await chromium.launch(launch),page=await browser.newPage({viewport:{width:1024,height:900},reducedMotion:'reduce'}),errors=[];
 const status={version:3,clinicalEntry:true,multiFacility:true,cvdChart2019:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,hostHoldingNumber:true};
 const session={role:'admin',userId:'demo',token:'t'.repeat(43),expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions,tools:['staff','staffEdit','forms','training','photo','mhpssClinical','mhpssReport']};
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const url=route.request().url();
  if(url.startsWith(base)){const rel=new URL(url).pathname.slice('/dataverse/'.length),f=path.resolve(root,rel+(rel===''||rel.endsWith('/')?'index.html':''));return fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f}):route.abort();}
  if(url.startsWith('https://script.google.com/')){const {action,args}=route.request().postDataJSON()||{};let data={status,login:session,myProfile:{userId:'demo',fullName:'Demo'},listRecords:{records:[],next:null}}[action];if(action==='mhpssWorkspace'&&args[1]==='access')data={clinical:true,report:true,facilities:['Camp 21']};return route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});}
  return route.abort();
 });
 let count=0,contrasts=0;
 try{
  await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');assert.equal(await theme(page),'dark');
  await page.locator('[data-dv-theme-toggle]').first().click();assert.equal(await theme(page),'light');
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');assert.equal(await theme(page),'light','theme survives reload');
  await page.locator('#user-id').fill('demo');await page.locator('#password').fill('synthetic');await page.locator('#password').press('Enter');await page.locator('#register-collection').waitFor();
  for(const mode of ['light','dark']){
   await setTheme(page,mode);
   for(const width of widths){await page.setViewportSize({width,height:900});await geometry(page,'header',mode+' header',width);}
   for(const r of schema.registers.filter(r=>!process.env.REGISTER||r.tab===process.env.REGISTER)){
    await page.evaluate(async({tab,raw})=>{const r=schema.registers.find(r=>r.tab===tab);await renderRegister(r,false);for(const [id,v] of Object.entries(raw)){const e=document.getElementById(id);if(e)e.value=v;}refresh();},{tab:r.tab,raw:sample(r,1234)});
    for(const width of widths){
     await page.setViewportSize({width,height:900});await geometry(page,'#workspace',mode+' '+r.tab,width);count++;
    }
    contrasts+=await colors(page,'#workspace',mode+' '+r.tab);
   }
   // Every MHPSS entry mode shares the same local theme.
   await page.evaluate(()=>openMhpssWorkspace());await page.getByRole('button',{name:'New participant',exact:true}).waitFor();
   for(const name of ['New participant','Returning participant','Group / awareness session','Staff activity']){
    await page.getByRole('button',{name,exact:true}).click();
    for(const width of widths){await page.setViewportSize({width,height:900});await geometry(page,'#mhpss-workspace',mode+' MHPSS '+name,width);count++;}
    contrasts+=await colors(page,'#mhpss-workspace',mode+' MHPSS '+name);
   }
   await page.evaluate(()=>goToRegisters());await page.locator('#landing').waitFor();
   console.log(mode+' online forms checked: '+count+' geometry checks, '+contrasts+' actual control contrast checks total');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'dv-theme-test-')),ctx=await chromium.launchPersistentContext(path.join(temp,'profile'),{...launch,viewport:{width:375,height:900}}),p=ctx.pages()[0]||await ctx.newPage(),net=[],offlineErrors=[];
 p.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())});p.on('pageerror',e=>offlineErrors.push(e.message));
 try{
  const ordinary=schema.registers.filter(r=>['OPD','EPI Immunization'].includes(r.tab)||r.department==='chw');
  for(const r of ordinary){
   await p.goto(pathToFileURL(path.join(root,r.offlineTemplate)).href);await p.getByLabel('Passphrase',{exact:true}).fill('Synthetic-only-test-12345');await p.getByLabel('Repeat passphrase').fill('Synthetic-only-test-12345');await p.getByRole('button',{name:'Set passphrase & open'}).click();await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('ready'));
   for(const mode of ['dark','light']){await setTheme(p,mode);for(const width of widths){await p.setViewportSize({width,height:900});await geometry(p,'main',mode+' offline '+r.tab,width);count++;}contrasts+=await colors(p,'main',mode+' offline '+r.tab);}
  }
  await p.goto(pathToFileURL(path.join(root,'dataverse/mhpss/mhpss-offline.html')).href);await p.getByRole('button',{name:'Set passphrase & open'}).waitFor();await p.locator('#offline-facility').fill('Camp 21');await p.locator('#password').fill('Synthetic-vault-passphrase-2026');await p.locator('#repeat-password').fill('Synthetic-vault-passphrase-2026');await p.locator('#unlock').click();await p.getByRole('button',{name:'New participant',exact:true}).waitFor();
  for(const mode of ['dark','light']){await setTheme(p,mode);for(const width of widths){await p.setViewportSize({width,height:900});await geometry(p,'main',mode+' offline MHPSS',width);count++;}contrasts+=await colors(p,'main',mode+' offline MHPSS');}
  assert.deepEqual(net,[]);assert.deepEqual(offlineErrors,[]);
 }finally{await ctx.close();fs.rmSync(temp,{recursive:true,force:true});}
 console.log('PASS persisted theme toggle; '+count+' responsive geometry checks; '+contrasts+' rendered-control contrast checks; offline zero HTTP');
})().catch(e=>{console.error(e);process.exitCode=1});
