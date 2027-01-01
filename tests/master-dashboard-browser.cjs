// Synthetic sessions/fixtures only. Verify real page navigation, master charts,
// map popup, records, column filters and administrator source edit handoff.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {fixture,schema,sample}=await import('./clinical-fixture.mjs'),{api,permissions}=fixture();
 const read=p=>fs.readFileSync(path.join(root,p),'utf8');
 vm.runInContext(read('src/master-trackers-model.js')+'\n'+read('src/register-dashboard-model.js')+'\n'+read('src/master-dashboard-model.js')+'\nconst masterColumnMap_='+read('src/master-columns.json')+';\n'+read('src/MasterTrackers.gs'),api);
 const reg=schema.registers.find(r=>r.formNumber==='CR-001'),receipt='00000000-0000-4000-8000-000000000001';
 const payload=(target,q,allowed)=>JSON.parse(JSON.stringify(api.masterDashboardDemo(target,q,'2027-01-01',allowed)));
 const recordPage=(target,q,session)=>{
  const l=api.masterLayout_(target),cols=l.keys.map((id,i)=>({id,label:l.headers[i]}));const v=l.keys.map(k=>({'@key':'CR-001|'+receipt,'@form':'CR-001','@service':'OPD','@facility':'Camp 21','@year':'2026','@date':'2026-05-01','@patient':'PHD-DEMO000001','@receipt':receipt}[k]||'Not applicable'));
  return {target,columns:cols,records:[{tab:'OPD',code:'CR-001',receipt,editable:session.canManageRecords===true,values:v}],next:q.cursor?null:{index:1,row:2,query:'fixture'},scanned:1,scope:{partial:false,unavailable:[]},warnings:[]};
 };
 let session={role:'admin',userId:'demo',loginId:'synthetic-admin',token:'admin',expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions};
 const status={version:3,centralClinical:true,clinicalEntry:true,multiFacility:true,masterDashboard:true,masterRecords:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true};
 const calls=[],errors=[],browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce',acceptDownloads:true});
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',async route=>{const url=route.request().url();if(url.startsWith(base)){const rel=new URL(url).pathname.slice('/dataverse/'.length),f=path.resolve(root,rel+(rel===''||rel.endsWith('/')?'index.html':''));return fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f}):route.abort();}
  if(!url.startsWith('https://script.google.com/'))return route.abort();
  const {action,args}=route.request().postDataJSON()||{};calls.push({action,args});
  let d={status,login:session,myProfile:{userId:session.userId,fullName:'Synthetic'},listRecords:{records:[],next:null}}[action];
  if(action==='masterTrackerDashboard'){const q=args[2],allowed=session.canManageRecords?undefined:['CR-001'];d=payload(args[1],q,allowed);d.storage.state='configured';d.demo=false;}
  if(action==='masterTrackerRecords')d=recordPage(args[1],args[2],session);
  if(action==='openAdminEdit')d={tab:'OPD',id:'00000000-0000-4000-8000-000000000099',receipt:args[2],direct:true,revision:'',values:{...sample(reg,7),patientId:'PHD-DEMO000001',c1:1},approvedFields:[]};
  return route.fulfill({json:{ok:true,data:d},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 const get=id=>p.locator('#'+id),dash=get('master-dashboard');
 // Catch full-width native controls even when the panel stays within the viewport.
 async function checkFilterGeometry(panel){
  const faults=await panel.evaluate(el=>[...el.querySelectorAll('.md-check')].flatMap(label=>{
   const input=label.querySelector('input'),span=label.querySelector('span'),a=input.getBoundingClientRect(),b=span.getBoundingClientRect(),l=label.getBoundingClientRect(),style=getComputedStyle(span);
   return a.width>22||a.height>22||a.width<12||a.height<12||a.right>b.left+1||b.width<15||b.right>l.right+1||span.scrollWidth>span.clientWidth+2||style.wordBreak==='break-all'?[{label:span.textContent,checkbox:[a.width,a.height],textWidth:b.width,labelWidth:l.width}]:[];
  }));
  assert.deepEqual(faults,[],'compact checkboxes and readable labels');
 }
 const login=async()=>{await get('user-id').fill('demo');await get('password').fill('synthetic');await get('password').press('Enter');await get('registers').waitFor();};
 try{
  await p.goto(base);await p.waitForFunction(()=>typeof signInReady!=='undefined'&&signInReady);await login();
  await get('master-tracker-architecture').click();await get('master-architecture').waitFor();
  assert.equal(await get('master-architecture-catalog').locator('[data-ma-catalog-code]').count(),48);
  const catalogue=get('master-architecture-catalog'),find=get('master-architecture-search');
  await find.fill('CR-001');
  assert.equal(await catalogue.locator('[data-ma-catalog-code]:visible').count(),1);
  assert.equal(await catalogue.locator('.ma-catalog-card:visible').count(),1);
  await find.fill('');
  assert.equal(await catalogue.locator('[data-ma-catalog-code]:visible').count(),48);
  await p.setViewportSize({width:390,height:844});
  const geometry=await get('master-architecture-viewport').evaluate(el=>[el.scrollWidth>el.clientWidth,el.scrollHeight>el.clientHeight]);
  assert.deepEqual(geometry,[true,true]);
  assert.equal(await catalogue.locator('.ma-compact:visible').evaluateAll(els=>els.filter(e=>e.scrollWidth>e.clientWidth+2).length),0);
  await p.setViewportSize({width:1440,height:1000});
  await get('master-architecture-graph').locator('[data-target="ALL"]').click();await dash.waitFor();
  await dash.locator('.md-kpis').first().waitFor();assert.match(await get('master-dashboard-title').innerText(),/Grand Master/);
  assert.equal(await dash.locator('.md-kpis').first().locator('.md-stat').count(),5);
  assert.ok(calls.some(c=>c.action==='masterTrackerDashboard'&&c.args[1]==='ALL'));
  await require('./dashboard-accessibility.cjs')(p,'#master-dashboard-content');
  // Select 2026 and filter by multiple services.
  await dash.locator('.md-toolbar').getByLabel('Reporting year').selectOption('2026');
  await p.waitForFunction(()=>document.querySelector('#master-dashboard .md-status')?.textContent.includes('2026-01-01'));
  await dash.locator('[data-filter-key="services"]').click();await checkFilterGeometry(dash.locator('.md-picker'));
  await dash.locator('.md-picker input[type=checkbox]').first().click(); // clear matching all
  const checks=dash.locator('.md-picker .md-options input[type=checkbox]');await checks.nth(0).check();await checks.nth(1).check();await dash.locator('.md-picker').getByText('Apply',{exact:true}).click();
  await dash.locator('.md-kpis').first().waitFor();assert.ok(calls.some(c=>c.action==='masterTrackerDashboard'&&c.args[2].services?.length===2));
  // Actual map polygon click (not just the accessible selector).
  const mapPos=await p.evaluate(()=>{
   const c=document.querySelector('.md-camp-map'),key=x=>String(x).toLowerCase().replace(/[^a-z0-9]/g,''),sites=new Set(['camp21','camp4','camp5','camp12']),polys=f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
   const active=registerDashboardMapData.features.filter(f=>sites.has(key(f.properties.name))),extent=active.flatMap(f=>polys(f).flat(2));
   const [w,s,e,n]=extent.reduce(([a,b,d,g],[x,y])=>[Math.min(a,x),Math.min(b,y),Math.max(d,x),Math.max(g,y)],[Infinity,Infinity,-Infinity,-Infinity]);
   const lng=Math.cos((s+n)/2*Math.PI/180),scale=Math.min((c.width-90)/(Math.max(e-w,.025)*lng),(c.height-60)/Math.max(n-s,.035));
   const f=active.find(x=>key(x.properties.name)==='camp21'),project=([x,y])=>[c.width/2+(x-(e+w)/2)*lng*scale,c.height/2-(y-(n+s)/2)*scale];
   const ring=polys(f)[0][0].map(project),center=ring.reduce(([x,y],[a,b])=>[x+a/ring.length,y+b/ring.length],[0,0]);
   return {x:center[0]*c.clientWidth/c.width,y:center[1]*c.clientHeight/c.height};});
  await dash.locator('.md-camp-map').click({position:mapPos});
  await p.locator('.md-popup[open]').waitFor();assert.match(await p.locator('.md-popup[open] h2').innerText(),/Camp 21/);await p.locator('.md-popup[open]').getByText('Close',{exact:true}).click();
  // Accessible facility picker provides the same popup and filter behavior.
  await dash.locator('.md-map-tools select').selectOption('Camp 21');
  await p.locator('.md-popup[open]').waitFor();assert.match(await p.locator('.md-popup[open] h2').innerText(),/Camp 21/);
  await p.locator('.md-popup[open]').getByText('Filter dashboard to Camp 21').click();await dash.locator('.md-kpis').first().waitFor();
  assert.ok(calls.some(c=>c.action==='masterTrackerDashboard'&&c.args[2].facilities?.includes('Camp 21')));
  const dl=p.waitForEvent('download');await dash.getByText('Export aggregate Excel',{exact:true}).click();assert.match((await dl).suggestedFilename(),/\.xlsx$/);
  // All 780 fields, server-side column filter, pagination and admin edit.
  await dash.getByText('Load record table',{exact:true}).click();
  const recordTable=dash.locator('.md-record-table');await recordTable.waitFor();assert.equal(await recordTable.locator('thead th').count(),781);
  await require('./dashboard-accessibility.cjs').recordGeometry(p,dash);
  const fields=dash.getByLabel('Fields per view'),choose=recordTable.getByRole('checkbox',{name:'Select all records on this page'});
  await fields.selectOption('12');
  assert.equal(await recordTable.locator('thead th').count(),13);
  await choose.check();
  await dash.getByRole('button',{name:'Next fields',exact:true}).click();
  assert.ok(await choose.isChecked());
  await choose.uncheck();
  await fields.selectOption('0');
  assert.equal(await recordTable.locator('thead th').count(),781);
  const search=dash.getByPlaceholder('Search across authorized record fields');
  await search.fill('unapplied');
  assert.equal(await dash.locator('.md-record-scroll[inert]').count(),1);
  await search.fill('');
  assert.equal(await dash.locator('.md-record-scroll[inert]').count(),0);
  await recordTable.locator('thead th').filter({hasText:'Form ID'}).first().locator('button').click();await p.locator('.md-column-filter[open]').waitFor();
  for(const width of [320,768,1440,1920]){
   await p.setViewportSize({width,height:900});await checkFilterGeometry(p.locator('.md-column-filter[open]'));
  }
  await p.setViewportSize({width:1440,height:1000});
  await p.locator('.md-column-filter[open] .md-options input[type=checkbox]').first().check();
  await p.locator('.md-column-filter[open]').getByText('Apply to all records').click();await recordTable.waitFor();
  assert.ok(calls.some(c=>c.action==='masterTrackerRecords'&&c.args[2].columnFilters?.['@form']?.includes('CR-001')));
  await dash.locator('.md-record-card').getByRole('button',{name:'Next',exact:true}).click();await recordTable.waitFor();assert.ok(calls.some(c=>c.action==='masterTrackerRecords'&&c.args[2].cursor?.query==='fixture'));
  await p.setViewportSize({width:390,height:844});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'record table confined to internal mobile scroller');assert.ok(await dash.locator('.md-record-scroll').evaluate(e=>e.scrollWidth>e.clientWidth));await p.setViewportSize({width:1440,height:1000});
  await recordTable.getByRole('button',{name:'Edit',exact:true}).first().click();await get('workspace').waitFor();assert.ok(calls.some(c=>c.action==='openAdminEdit'&&c.args[2]===receipt));assert.match(await get('mode').innerText(),/Administrator edit/i);
  await get('history-back').click();await dash.waitFor();await dash.locator('.md-kpis').first().waitFor();
  // Demo mode never calls master API or record API and has no export.
  const n=calls.filter(c=>c.action==='masterTrackerDashboard'||c.action==='masterTrackerRecords').length;
  await dash.locator('.md-toolbar').getByLabel('Data source').selectOption('demo');await dash.locator('.md-demo').waitFor();
  await dash.locator('.md-kpis').first().waitFor();assert.equal(calls.filter(c=>c.action==='masterTrackerDashboard'||c.action==='masterTrackerRecords').length,n);assert.ok(await dash.getByText('Demo dashboard counts are synthetic.',{exact:false}).isVisible());
  await p.screenshot({path:'/tmp/master-dashboard-desktop.png',fullPage:true});
  await p.locator('[data-dv-theme-toggle]').click();await p.screenshot({path:'/tmp/master-dashboard-light.png',fullPage:true});
  await p.setViewportSize({width:390,height:844});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no page-level mobile overflow');await p.screenshot({path:'/tmp/master-dashboard-mobile.png',fullPage:true});
  // Reproduce the reported T1 / 2026 / Demo / Camp 5 panel in both themes.
  await p.setViewportSize({width:1440,height:900});
  await dash.locator('.md-toolbar').locator('select').first().selectOption('T1');
  await dash.locator('.md-toolbar').getByLabel('Data source').selectOption('demo');
  await dash.locator('.md-toolbar').getByLabel('Reporting year').selectOption('2026');
  await dash.locator('.md-demo').waitFor();await dash.locator('.md-kpis').first().waitFor();
  await dash.locator('[data-filter-key="facilities"]').click();
  await dash.locator('.md-picker').getByRole('checkbox',{name:'Select all matching'}).uncheck();
  await dash.locator('.md-picker').getByRole('checkbox',{name:'Camp 5',exact:true}).check();
  await dash.locator('.md-picker').getByText('Apply',{exact:true}).click();
  await dash.locator('.md-kpis').first().waitFor();
  assert.match(await dash.locator('.md-chips').innerText(),/Camp 5/);
  for(const mode of ['light','dark']){
   if(await p.evaluate(()=>document.documentElement.dataset.dvTheme)!==mode)await p.locator('[data-dv-theme-toggle]').click();
   for(const width of [320,390,768,1024,1440,1920]){
    await p.setViewportSize({width,height:900});
    for(const key of ['services','facilities','sexes','ageBands','communities']){
     const button=dash.locator('[data-filter-key="'+key+'"]');if(!await button.count()) continue;
     await button.click();const panel=dash.locator('.md-picker:not([hidden])');await panel.waitFor();await checkFilterGeometry(panel);
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no viewport overflow with filter open');
     if(key==='facilities'){
      assert.ok(await panel.getByRole('checkbox',{name:'Camp 5',exact:true}).isChecked());
      assert.ok(await panel.getByRole('checkbox',{name:'Select all matching'}).evaluate(x=>x.indeterminate));
     }
     await panel.evaluate(e=>e.scrollIntoView({block:'start'}));
     assert.equal(await get('workspace-navigation').evaluate(e=>getComputedStyle(e).position),'static');
     if(key==='facilities'&&width===1920&&mode==='light')await p.screenshot({path:'/tmp/master-filter-fixed.png'});
     await panel.getByText('Cancel',{exact:true}).click();
    }
   }
  }
  await p.setViewportSize({width:1440,height:1000});await get('logout').click();await get('login-form').waitFor();assert.equal(await get('master-dashboard-content').locator('*').count(),0);
  session={role:'custom-limited',managedRole:true,userId:'limited',loginId:'limited',token:'limited',expires:Date.now()+1000000,canManageRecords:false,permissions:{OPD:{read:'own',write:false}}};
  await login();await get('master-tracker-architecture').click();await get('master-architecture-graph').locator('[data-target="ALL"]').click();await dash.locator('.md-kpis').first().waitFor();
  await dash.getByText('Load record table',{exact:true}).click();await recordTable.waitFor();assert.equal(await recordTable.getByRole('button',{name:'Edit',exact:true}).count(),0);
  assert.deepEqual(errors,[]);console.log('PASS Master dashboard live mock, 48-register catalog, multi-service/facility filters, map popup, 780-field table, server column filter/pagination, audited edit handoff, demo isolation, themes, mobile overflow, limited-role read only and logout cleanup.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
