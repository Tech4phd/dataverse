// Uses synthetic participants only. All requests on the online fixture are intercepted.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),os=require('os');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
const launch={executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox'],headless:true};
async function exercise(page,offline){
 const field=n=>page.locator('#mhpss-content [name="'+n+'"]');
 const panel=n=>field(n).locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," writing-field-block ")][1]').locator('.writing-assist');
 async function check(n,typed,choice,expected){
  const f=field(n);await f.fill(typed);
  const btn=panel(n).getByRole('button',{name:choice}).first();await btn.waitFor();
  assert.equal(await f.inputValue(),typed,'No automatic replacement');
  await btn.click();assert.match(await f.inputValue(),expected);
 }
 await page.getByRole('button',{name:'New participant',exact:true}).waitFor();
 for(const name of ['name','paperId','location','guardian','facility','instrument','preScore','postScore','feedback','slip','destination']){
  assert.equal(await field(name).getAttribute('data-writing-assist'),null,name+' exact-source field');
 }
 assert.equal(await field('note').getAttribute('data-writing-assist'),'mhpssClinical');
 assert.equal(await field('medication').getAttribute('data-writing-assist'),'mhpssMedication');
 await check('note','psychoeduc',/Psychoeducation/i,/psychoeducation/i);
 await check('note','psychosocil',/Replace psychosocil with psychosocial/i,/psychosocial/i);
 await check('note','The participant are present.',/Use corrected sentence/i,/The participant is present/i);
 await check('medication','medication hist',/Medication history/i,/medication history/i);
 const follow=await field('primary').locator('option').evaluateAll(opts=>opts.find(o=>o.value.startsWith('10:'))?.value);
 assert.ok(follow);await field('primary').selectOption(follow);
 assert.equal(await field('followOutcome').getAttribute('data-writing-assist'),'mhpssFollowup');
 await check('followOutcome','home vis',/Home visit/i,/home visit/i);
 for(const w of [320,375,768,1024,1440]){
  await page.setViewportSize({width:w,height:900});
  assert.equal(await page.locator('#mhpss-content').evaluate(root=>[...root.querySelectorAll('.field,.writing-assist:not([hidden])')].filter(e=>e.getClientRects().length).some(e=>e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left<-1)),false,'MHPSS fields fit '+w);
 }
 assert.equal(await page.evaluate(()=>[...spellingCache.keys()].filter(k=>/^mhpss/.test(k)).length),0);
 await page.getByRole('button',{name:'Group / awareness session',exact:true}).click();
 assert.equal(await field('attendance').getAttribute('data-writing-assist'),null);
 await page.getByRole('button',{name:'Staff activity',exact:true}).click();
 assert.equal(await field('note').getAttribute('data-writing-assist'),'mhpssStaff');
 await check('note','community engage',/Community engagement/i,/community engagement/i);
 if(offline)await page.locator('#offline-lock').click();
 else await page.locator('#mhpss-back').click();
 assert.equal(await page.locator('#mhpss-content').textContent(),'','Confidential DOM removed on exit');
}
(async()=>{
 const browser=await chromium.launch(launch),page=await browser.newPage({viewport:{width:375,height:900}}),errors=[],requests=[];
 const status={version:3,clinicalEntry:true,multiFacility:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,campHierarchy:true,separatedClinicalLocations:true};
 const session={role:'custom-mhpss',managedRole:true,userId:'demo',token:'t'.repeat(43),expires:Date.now()+1000000,permissions:{},tools:['mhpssClinical','mhpssReport']};
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const url=route.request().url();requests.push({url,body:route.request().postData()||''});
  if(url.startsWith(base)){const rel=new URL(url).pathname.slice('/dataverse/'.length),f=path.resolve(root,rel+(rel===''||rel.endsWith('/')?'index.html':''));return fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f}):route.abort();}
  if(url.startsWith('https://script.google.com/')){const {action,args}=route.request().postDataJSON()||{};let data={status,login:session,myProfile:{userId:'demo',fullName:'Demo'}}[action];if(action==='mhpssWorkspace'&&args[1]==='access')data={clinical:true,report:true,facilities:['Camp 21']};return route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});}
  return route.abort();
 });
 try{
  await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');await page.locator('#user-id').fill('demo');await page.locator('#password').fill('synthetic');await page.locator('#password').press('Enter');await page.locator('#register-collection').waitFor();
  await page.locator('#register-collection > summary').click();await page.locator('details[data-section-key=MHPSS] > summary').click();await page.getByRole('button',{name:/MHPSS Support Services/}).click();await exercise(page,false);
  assert.equal(requests.some(r=>r.url.includes('english-words-v1')||/psychosocil|psychoeduc|medication hist|home vis|community engage/i.test(r.body)),false,'No MHPSS dictionary/network lookup');
  assert.deepEqual(errors,[]);console.log('PASS MHPSS online dictionary, user-selected corrections, exact field protection, 5 viewports, no typed-text requests');
 }finally{await browser.close();}
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mhpss-writing-')),ctx=await chromium.launchPersistentContext(path.join(temp,'profile'),{...launch,viewport:{width:375,height:900}}),p=ctx.pages()[0]||await ctx.newPage(),net=[],offlineErrors=[];
 p.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url());});p.on('pageerror',e=>offlineErrors.push(e.message));
 try{
  await p.goto(pathToFileURL(path.join(root,'dataverse/mhpss/mhpss-offline.html')).href);await p.getByRole('button',{name:'Set passphrase & open'}).waitFor();
  await p.locator('#offline-facility').fill('Camp 21');await p.locator('#password').fill('Synthetic-vault-passphrase-2026');await p.locator('#repeat-password').fill('Synthetic-vault-passphrase-2026');await p.locator('#unlock').click();await exercise(p,true);
  assert.deepEqual(net,[]);assert.deepEqual(offlineErrors,[]);console.log('PASS MHPSS offline embedded dictionary, spelling/grammar, private DOM cleanup, no HTTP requests');
 }finally{await ctx.close();fs.rmSync(temp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
