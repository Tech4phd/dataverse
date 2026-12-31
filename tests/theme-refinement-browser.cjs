// Real-browser visual regression against the restored scenic dark style,
// with synthetic login, local assets and no actual clinical data requests.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
const widths=[320,375,768,1024,1440];
const modes=['dark','light'];
const imageDir=process.env.THEME_SCREENSHOTS||'/tmp/dataverse-theme-refinement-screenshots';
fs.mkdirSync(imageDir,{recursive:true});
(async()=>{
 const {fixture,schema,sample}=await import('./clinical-fixture.mjs'),{api,permissions}=fixture();
 api.CAMP_UPAZILAS=JSON.parse(fs.readFileSync(path.join(root,'photo-apps-script/Server.gs'),'utf8').match(/^const CAMP_UPAZILAS = (.+);$/m)[1]);api.registerDashboardHostAreas_=JSON.parse(fs.readFileSync(path.join(root,'src/host-locations.json'),'utf8'));
 for(const f of ['register-dashboard-model.js','RegisterDashboard.gs'])vm.runInContext(fs.readFileSync(path.join(root,'src',f),'utf8'),api);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[],calls=[];
 p.on('pageerror',e=>errors.push(e.message));
 const status={version:3,centralClinical:true,clinicalEntry:true,multiFacility:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,communityIdentifiers:true,hostHoldingNumber:true};
 const session={role:'admin',userId:'demo',token:'demo',expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions};
 await p.route('**/*',async r=>{
  const url=r.request().url();if(url.startsWith(base)){const rel=new URL(url).pathname.slice('/dataverse/'.length),f=path.resolve(root,rel+(rel===''||rel.endsWith('/')?'index.html':''));return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort();}
  if(!url.startsWith('https://script.google.com/'))return r.abort();const {action,args}=r.request().postDataJSON()||{};calls.push(action);
  let data={status,login:session,myProfile:{userId:'demo',fullName:'Synthetic Test'},listRecords:{records:[],next:null}}[action];
  if(action==='registerDashboard'){const reg=schema.registers.find(x=>x.tab===args[1]),geo=api.rdLocationOptions_(),dims=reg.sensitive?new Map():api.registerDashboardDimensions_(reg,geo),q=api.rdQuery_(reg,args[2],dims);data={...api.registerDashboardAggregation_(reg,[],q,dims),register:reg.tab,unitLabel:'Saved live records',from:q.from,to:q.to,scope:'all'};}
  return r.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 const set=async(mode)=>{if(await p.locator('html').getAttribute('data-dv-theme')!==mode)await p.locator('[data-dv-theme-toggle]').first().evaluate(b=>b.click());assert.equal(await p.locator('html').getAttribute('data-dv-theme'),mode);};
 const screens=async(name)=>p.screenshot({path:path.join(imageDir,name+'.png'),animations:'disabled'});
 try{
  await p.goto(base,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');await p.locator('.hero-art img').evaluate(img=>img.decode().catch(()=>{}));
  // Exact legacy colors/gradient instead of a new opaque dark repaint.
  await set('dark');const original=await p.evaluate(()=>({ink:getComputedStyle(document.documentElement).getPropertyValue('--ink').trim(),body:getComputedStyle(document.body).backgroundImage,login:getComputedStyle(document.querySelector('.login')).backgroundImage,veil:getComputedStyle(document.querySelector('.hero-art'),'::after').backgroundImage}));
  assert.equal(original.ink,'#f3fafc');assert.match(original.body,/radial-gradient/);assert.match(original.login,/linear-gradient/);assert.match(original.veil,/linear-gradient/);
  await screens('01-original-dark-login');
  await set('light');const glass=await p.evaluate(()=>({background:getComputedStyle(document.documentElement).backgroundImage,login:getComputedStyle(document.querySelector('.login')).backgroundImage,blur:getComputedStyle(document.querySelector('.login')).backdropFilter,input:getComputedStyle(document.querySelector('#user-id')).backgroundColor,primary:getComputedStyle(document.querySelector('#login')).backgroundColor}));
  assert.match(glass.background,/radial-gradient/);assert.match(glass.login,/linear-gradient/);assert.match(glass.blur,/blur/);assert.equal(glass.input,'rgb(255, 255, 255)');assert.equal(glass.primary,'rgb(6, 103, 93)');
  await screens('02-crystal-light-login');
  await p.locator('#user-id').fill('demo');await p.locator('#password').fill('synthetic');await p.locator('#password').press('Enter');await p.locator('#register-collection').waitFor();
  await p.evaluate(()=>document.querySelector('#register-collection').open=true);await screens('03-crystal-light-registers');
  let n=0;
  for(const r of schema.registers.filter(r=>!process.env.REGISTER||r.tab===process.env.REGISTER)){
   await p.setViewportSize({width:1440,height:900});await p.evaluate(async t=>renderRegister(schema.registers.find(x=>x.tab===t),false),r.tab);await p.locator('#open-register-dashboard').click();
   const rd=p.locator('.register-dashboard');await rd.locator('.rd-stat').first().waitFor();const before=calls.filter(a=>a==='registerDashboard').length;
   await rd.getByLabel('Data source').selectOption('demo');assert.equal(await rd.locator('.rd-stat strong').first().textContent(),'15');assert.equal(before,calls.filter(a=>a==='registerDashboard').length);
   for(const mode of modes){
    await set(mode);
    for(const width of widths){
     await p.setViewportSize({width,height:900});
     const fit=await rd.evaluate(e=>({w:e.clientWidth,sw:e.scrollWidth,win:innerWidth,rect:e.getBoundingClientRect().width}));
     assert.ok(fit.sw<=fit.w+2,mode+' '+r.tab+' '+width+' dashboard scroll width '+JSON.stringify(fit));assert.ok(fit.rect<=fit.win+2,mode+' dashboard exceeds viewport');n++;
    }
    if(r.tab==='OPD')await screens('04-'+mode+'-dashboard');
   }
   await rd.getByRole('button',{name:'Close',exact:true}).click();
  }
  assert.deepEqual(errors,[]);console.log('PASS scenic original dark; glass light + opaque controls; '+n+' dashboard geometry checks across '+(n/10)+' registers and both modes.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
