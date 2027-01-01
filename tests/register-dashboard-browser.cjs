// Browser regression without live Sheets or real accounts.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {readFileSync,existsSync,statSync}=require('node:fs');
const {resolve}=require('node:path');
const root=resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {fixture,schema}=await import('./clinical-fixture.mjs');
 const {api,permissions}=fixture();
 const host=JSON.parse(readFileSync(resolve(root,'src/host-locations.json'),'utf8'));
 api.CAMP_UPAZILAS=JSON.parse(readFileSync(resolve(root,'photo-apps-script/Server.gs'),'utf8').match(/^const CAMP_UPAZILAS = (.+);$/m)[1]);
 api.registerDashboardHostAreas_=host;
 for(const file of ['register-dashboard-model.js','RegisterDashboard.gs'])vm.runInContext(readFileSync(resolve(root,'src',file),'utf8'),api);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1350,height:900}});
 const calls=[],errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const status={version:3,centralClinical:true,clinicalEntry:true,multiFacility:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,communityIdentifiers:true,hostHoldingNumber:true};
 const session={role:'admin',userId:'demo',token:'admin',expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions};
 await page.route('**/*',async route=>{
  const url=route.request().url();
  if(url.startsWith(base)){
   const path=new URL(url).pathname.slice('/dataverse/'.length),file=resolve(root,path+(path===''||path.endsWith('/')?'index.html':''));
   return existsSync(file)&&statSync(file).isFile()?route.fulfill({path:file}):route.abort();
  }
  if(!url.startsWith('https://script.google.com/'))return route.abort();
  const {action,args}=route.request().postDataJSON()||{};calls.push([action,args?.[1]]);
  let data={status,login:session,myProfile:{userId:'demo',fullName:'Synthetic'},listRecords:{records:[],next:null}}[action];
  try{
   if(action==='dashboardSettings')data={version:1,chart:'bar'};
   if(action==='dashboardExportConfirm')data=true;
   if(action==='registerDashboardRecords'||action==='dashboardExportRecords'){
    const columns=['@receipt','serviceFacility','lastEditRequest',...Array.from({length:23},(_,i)=>'demo'+i)].map(id=>({id,label:id}));
    const records=[1,2].map(i=>{const receipt='00000000-0000-4000-8000-00000000000'+i;
     return {tab:'OPD',code:'CR-001',editable:true,receipt,values:[receipt,'Camp 4','',...Array(23).fill('sample')]};});
    data={exportScope:'mock',target:'OPD',columns,records,next:null,scope:{partial:false}};
   }
   if(action==='registerDashboard'){
    const register=schema.registers.find(r=>r.tab===args[1]),geo=api.rdLocationOptions_(),dims=register.sensitive?new Map():api.registerDashboardDimensions_(register,geo),q=api.rdQuery_(register,args[2],dims);
    data={...api.registerDashboardAggregation_(register,[],q,dims),register:register.tab,settings:{editable:true},unitLabel:'Saved live records',from:q.from,to:q.to,scope:'all'};
   }
   if(action==='mhpssWorkspace'&&args[1]==='access')data={clinical:true,review:true,report:true,bulk:true,allFacilities:true,facilities:['Camp 21']};
   if(action==='mhpssWorkspace'&&args[1]==='report')data={totals:{registered:0,knownUniqueParticipants:0},donors:[],uniqueBreakdown:{},tally:[],facilities:['Camp 21']};
  }catch(e){errors.push(e.message);return route.fulfill({json:{ok:false,error:e.message},headers:{'Access-Control-Allow-Origin':'*'}});}
  return route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 try{
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');
  await page.locator('#user-id').fill('demo');await page.locator('#password').fill('synthetic');await page.locator('#password').press('Enter');
  await page.locator('#register-collection').waitFor();
  const rd=page.locator('.register-dashboard'),dashCalls=()=>calls.filter(c=>c[0]==='registerDashboard').length;
  async function open(tab){
   await page.evaluate(async tab=>renderRegister(schema.registers.find(r=>r.tab===tab),false),tab);
   await page.locator('#open-register-dashboard').click();
   await rd.getByText('Read your permitted register',{exact:false}).count();
   await rd.locator('.rd-stat').first().waitFor();
  }
  await open('OPD');assert.equal(await rd.locator('.rd-stat strong').first().textContent(),'0');
  await rd.getByRole('button',{name:'বাংলা',exact:true}).click();
  assert.equal(await rd.getByLabel('ডাটার উৎস').inputValue(),'live');
  await rd.getByRole('button',{name:'English',exact:true}).click();
  await require('./dashboard-accessibility.cjs')(page,'.register-dashboard');
  const centre=rd.locator('section.md-card').filter({hasText:'Export aggregate data'}).first();
  for(const format of ['xlsx','rds','parquet','json','csv','python','r','zip']){
   await centre.locator('select').first().selectOption(format);
   const download=page.waitForEvent('download',{timeout:8000});
   await centre.getByRole('button',{name:'Download',exact:true}).click();
   const file=await download;
   assert.ok(file.suggestedFilename().endsWith('.'+(['python','r'].includes(format)?'zip':format)));
   assert.ok(statSync(await file.path()).size>0);
  }
  let before=dashCalls();
  await rd.getByLabel('Data source').selectOption('demo');
  await rd.getByText('DEMO MODE',{exact:false}).first().waitFor();
  assert.equal(await rd.locator('.rd-stat strong').first().textContent(),'15');
  await rd.getByRole('button',{name:'Presentation view'}).click();
  const projection=page.locator('dialog.dv-projection[open]');
  await projection.waitFor();
  assert.equal(await projection.locator('table,input,select').count(),0);
  assert.doesNotMatch(await projection.innerText(),/PHD-DEMO|00000000-|Camp 21|Patient ID/);
  await projection.getByRole('button',{name:'Close'}).click();
  assert.equal(dashCalls(),before);
  assert.equal(await rd.getByRole('button',{name:'Download aggregate CSV'}).count(),0);
  assert.ok(await rd.locator('svg.rd-map path').count()>20);
  await rd.locator('button[data-facet="recordLink"]').click();
  await rd.getByRole('checkbox',{name:/Missing \/ invalid Patient ID/}).uncheck();
  await rd.getByRole('button',{name:'Apply filter',exact:true}).click();
  assert.equal(await rd.locator('.rd-stat strong').first().textContent(),'14');
  await rd.getByText('Advanced filters',{exact:true}).click();
  await rd.getByLabel('Expression',{exact:true}).fill('NOT 1');
  await rd.getByRole('button',{name:'Apply expression'}).click();
  assert.equal(await rd.locator('.rd-stat strong').first().textContent(),'1');
  await rd.getByRole('button',{name:'Clear all field filters'}).click();
  assert.equal(await rd.locator('.rd-stat strong').first().textContent(),'15');
  await rd.locator('path[data-location="camp:Camp 21"]').focus();
  await page.keyboard.press('Enter');
  assert.ok(Number(await rd.locator('.rd-stat strong').first().textContent())<15);
  assert.equal(dashCalls(),before);
  await page.setViewportSize({width:390,height:844});
  assert.ok(await rd.evaluate(el=>el.scrollWidth<=el.clientWidth+2),'mobile dashboard content scrolls within its dialog');
  await rd.getByLabel('Data source').selectOption('live');
  await rd.getByRole('button',{name:'Download aggregate CSV'}).waitFor();
  assert.equal(await rd.locator('.rd-stat strong').first().textContent(),'0');assert.ok(dashCalls()>before);
  await rd.getByRole('button',{name:'Load record table'}).click();
  const table=rd.locator('.md-record-table');
  await table.waitFor();
  assert.equal(await table.locator('thead th').count(),13);
  await table.getByLabel('Select all records on this page').check();
  await rd.getByText('Dashboard settings',{exact:true}).first().click();
  await rd.getByRole('button',{name:'Save settings',exact:true}).waitFor();
  const consent=rd.getByLabel(/I am authorized/),download=rd.getByRole('button',{name:'Download records',exact:true});
  assert(await download.isDisabled());
  await require('./dashboard-accessibility.cjs').recordGeometry(page,rd);
  await consent.focus();await page.keyboard.press('Space');assert(await download.isEnabled());
  await rd.locator('.md-record-card').locator('select:has(option[value=selected])').selectOption('selected');
  const saved=page.waitForEvent('download');await download.click();assert.ok(statSync(await (await saved).path()).size>0);
  assert(calls.some(c=>c[0]==='dashboardExportConfirm'));
  await consent.uncheck();assert(await download.isDisabled());
  await rd.locator('summary').filter({hasText:'Administrator review'}).click();
  const reason=rd.getByPlaceholder('Reason without patient details');
  await reason.fill('Synthetic correction');
  const preview=rd.getByRole('button',{name:'Preview correction'}),apply=rd.getByRole('button',{name:'Apply previewed changes'});
  await preview.click();
  await table.locator('tbody input[type=checkbox]').first().uncheck();
  await apply.click();
  await rd.getByText('Selection or reason changed.',{exact:false}).waitFor();
  await preview.click();await reason.fill('Different reason');await apply.click();
  assert.equal(await apply.count(),0);
  assert.equal(calls.filter(c=>c[0]==='dashboardCorrect').length,0);
  await rd.getByRole('button',{name:'Next fields',exact:true}).click();
  assert.equal(await table.locator('tbody input:checked').count(),1);
  await rd.getByRole('button',{name:'View',exact:true}).first().click();
  assert.equal(await page.locator('.dashboard-record-details dd').count(),26);
  await page.locator('.md-column-filter[open]').getByRole('button',{name:'Close'}).click();
  await rd.getByRole('button',{name:'Close',exact:true}).click();
  for(const tab of ['EPI Immunization','SRH Normal Delivery','CHW Outreach and Referral','SRH GBV Confidential']){
   await open(tab);before=dashCalls();await rd.getByLabel('Data source').selectOption('demo');
   assert.equal(await rd.locator('.rd-stat strong').first().textContent(),'15',tab);
   assert.equal(dashCalls(),before);
   if(tab==='SRH GBV Confidential'){
    assert.equal(await rd.locator('.rd-map').count(),0);assert.equal(await rd.locator('[data-facet]').count(),0);
   }
   await rd.getByRole('button',{name:'Close',exact:true}).click();
  }
  await page.evaluate(()=>openMhpssWorkspace());
  await page.getByRole('button',{name:'Indicator reports'}).click();
  const mh=page.locator('#mhpss-content');
  await mh.getByLabel('Report data source').selectOption('demo');
  const reportCalls=calls.filter(c=>c[0]==='mhpssWorkspace'&&c[1]==='report').length;
  await mh.getByRole('button',{name:'Generate report'}).click();
  await mh.getByText('Anonymous attendance',{exact:true}).waitFor();
  assert.equal(calls.filter(c=>c[0]==='mhpssWorkspace'&&c[1]==='report').length,reportCalls);
  assert.equal(await mh.getByRole('button',{name:'Download aggregate CSV'}).count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS browser live/demo transition, field multiselect, accessible camp map filter, compact mobile modal, EPI/delivery/CHW/GBV dashboards and isolated MHPSS demo; no demo report network requests.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
