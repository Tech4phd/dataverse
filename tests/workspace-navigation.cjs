// Actual multi-document/iframe navigation with synthetic account and backend.
// No production requests or records.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {fixture,schema}=await import('./clinical-fixture.mjs'),{permissions}=fixture();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:1350,height:900},reducedMotion:'reduce'});
 const calls=[],errors=[];
 const capabilities={version:3,clinicalEntry:true,multiFacility:true,cvdChart2019:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true};
 const session={role:'admin',userId:'demo',token:'t'.repeat(43),expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions,tools:['staff','staffEdit','forms','training','photo']};
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.addInitScript(()=>{
  if(!location.pathname.endsWith('/dataverse/')||!sessionStorage.getItem('phd.dataverse.staff-session'))return;
  // Detect any visible password form on a cold return with a valid session.
  const observer=new MutationObserver(()=>{
    const form=document.getElementById('login-form');
    if(form&&!form.hidden&&form.getClientRects().length)sessionStorage.setItem('audit-login-flash','yes');
  });observer.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','style','class']});
 });
 await p.route('**/*',async r=>{
  const url=r.request().url();
  if(url.startsWith(base)){const relative=new URL(url).pathname.slice('/dataverse/'.length),file=path.resolve(root,relative+(relative===''||relative.endsWith('/')?'index.html':''));
   return fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort();}
  if(!url.startsWith('https://script.google.com/'))return r.abort();
  const {action,args}=r.request().postDataJSON()||{};calls.push(action+':'+(['trainingGateway','formsAdmin'].includes(action)?args?.[1]:''));
  if(action==='status')await new Promise(r=>setTimeout(r,350));
  let data={status:capabilities,login:session,myProfile:{userId:'demo',fullName:'Demo'},staffDirectory:{rows:[],canEdit:true,employmentFields:true},
   formsAdmin:[],trainingGateway:{ok:true,data:{role:'organizer',trainings:[],records:[]}},photoAdminTicket:'synthetic-ticket',
   exchangeAdminTicket:{token:'a'.repeat(43),role:'admin',user:'Synthetic admin'},listPhotos:{photos:[],matches:0,total:0},photoStatus:{}}[action];
  return r.fulfill({json:{ok:true,data},contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'}});
 });
 const get=id=>p.locator('#'+id);const home=()=>p.waitForFunction(()=>location.pathname==='/dataverse/'&&typeof operator!=='undefined'&&operator?.userId==='demo'&&!document.getElementById('registers').hidden&&!document.getElementById('training-dialog').open);
 const route=async(page,tab)=>{await p.waitForFunction(({page,tab})=>history.state?.dataverse?.page===page&&(!tab||history.state.dataverse.tab===tab),{page,tab});};
 const checkAuth=async()=>{await home();assert.equal(await get('login-form').isVisible(),false);assert.equal(await p.evaluate(()=>sessionStorage.getItem('audit-login-flash')),null);};
 try{
  await p.goto(base);await p.waitForFunction(()=>typeof signInReady!=='undefined'&&signInReady);
  await get('user-id').fill('demo');await get('password').fill('synthetic-password');await get('password').press('Enter');await checkAuth();
  const initial=await p.evaluate(()=>history.length);
  // Actual register, in-app Back/Forward and the expanded tree state.
  await get('register-collection').locator('>summary').click();await get('cards').getByText('Emergency Unit',{exact:true}).click();
  await p.getByRole('button',{name:/Emergency Day Shift/}).click();await route('workspace','Emergency Day Shift');
  await get('c3').fill('Synthetic draft navigation');
  await p.evaluate(()=>draftWrites);
  await get('history-back').click();await route('landing');await checkAuth();
  assert.ok(await p.getByRole('button',{name:/Emergency Day Shift/}).isVisible());
  await get('history-forward').click();await route('workspace','Emergency Day Shift');
  await get('history-back').click();await checkAuth();
  // The close action originally appended a second home entry. No history growth.
  await get('staff-database').locator('>summary').click();await p.locator('.staff-database-links a').first().click();await p.waitForURL('**/staff/');
  await p.locator('#workspace').waitFor();const h=await p.evaluate(()=>history.length);
  await p.locator('.staff-close').click();await p.waitForURL(base);await checkAuth();
  assert.equal(await p.evaluate(()=>history.length),h);
  assert.ok(await get('staff-database').evaluate(d=>d.open));
  await get('history-forward').click();await p.waitForURL('**/staff/');await p.locator('#workspace').waitFor();
  await p.goBack();await checkAuth();
  await p.getByRole('button',{name:/Emergency Day Shift/}).click();await route('workspace','Emergency Day Shift');
  await p.waitForFunction(()=>document.getElementById('c3').value==='Synthetic draft navigation'&&Boolean(draftKey));
  const sealed=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('phd.dataverse.draft-unlock-v1')));
  assert.ok(sealed.ciphertext&&sealed.iv&&!sealed.password&&!sealed.raw);
  await get('history-back').click();await checkAuth();
  // Modal and child-tool routes stay one history entry per screen.
  await get('training-database-link').click();await route('training','home');
  const frame=p.frameLocator('#training-frame');await frame.locator('#openDashboard').click();await route('training','dashboard');
  await frame.locator('#dashboard').waitFor();const reads=calls.filter(x=>x==='trainingGateway:workspace').length;
  await p.goBack();await route('training','home');await frame.locator('#home').waitFor();
  await p.goForward();await route('training','dashboard');await frame.locator('#dashboard').waitFor();
  assert.equal(calls.filter(x=>x==='trainingGateway:workspace').length,reads,'warm dashboard navigation should not repeat the workspace read');
  await p.goBack();await route('training','home');await p.goBack();await checkAuth();
  await get('open-form-creator').click();await route('forms');await frame.locator('#formCreator').waitFor();
  await get('training-dialog').getByRole('button',{name:'Close'}).click();await checkAuth();
  await get('history-forward').click();await route('forms');await frame.locator('#formCreator').waitFor();
  await p.goBack();await checkAuth();
  // Genuine external-module handoff and return, not a new login.
  await get('photo-admin').click();await p.waitForURL('**/photo-archive/');await p.locator('#workspace').waitFor();const photoLen=await p.evaluate(()=>history.length);
  await p.locator('#back-to-dataverse').click();await p.waitForURL(base);await checkAuth();assert.equal(await p.evaluate(()=>history.length),photoLen);
  // One public status request per document, one actual login in the full journey.
  assert.equal(calls.filter(x=>x==='login:').length,1);
  assert.ok(initial>=1);assert.deepEqual(errors,[]);
  console.log('PASS authenticated clinical, staff, training, Form Creator and Photo Archive Back/Forward; no password flash, duplicate home entry or redundant warm training read; encrypted draft unlocked across tool navigation.',{calls:calls.length});
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
