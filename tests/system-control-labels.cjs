const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const geometry=require('./control-label-geometry.cjs'),root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {fixture,schema}=await import('./clinical-fixture.mjs'),{api,permissions}=fixture();
 const read=p=>fs.readFileSync(path.join(root,p),'utf8');
 vm.runInContext(read('src/master-trackers-model.js')+'\n'+read('src/register-dashboard-model.js')+'\n'+read('src/master-dashboard-model.js')+'\nconst masterColumnMap_='+read('src/master-columns.json')+';\n'+read('src/MasterTrackers.gs'),api);
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[],issues=new Map(),widths=[320,390,768,1024,1440];let checks=0;
 const status={version:3,centralClinical:true,clinicalEntry:true,multiFacility:true,masterDashboard:true,masterRecords:true,masterTrackers:false,cvdChart2019:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true,accountManagement:true,accessRemoval:true,liveAudit:true};
 const session={role:'admin',userId:'demo',loginId:'SYNTHETIC-ADMIN',token:'t'.repeat(43),expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions,tools:['staff','staffEdit','forms','training','photo','mhpssClinical','mhpssReport']};
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.route('**/*',async route=>{
  const url=route.request().url();if(url.startsWith(base)){const rel=new URL(url).pathname.slice('/dataverse/'.length),f=path.resolve(root,rel+(rel===''||rel.endsWith('/')?'index.html':''));return fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f}):route.abort();}
  if(!url.startsWith('https://script.google.com/'))return route.abort();
  const {action,args}=route.request().postDataJSON()||{};
  let data={status,login:session,myProfile:{userId:'demo',fullName:'Synthetic Demo'},listRecords:{records:[],next:null},accountCreatorRoles:{profiles:true,roles:[{label:'Clinical data entry officer',value:'synthetic'}]},roleCreator:{roles:[],tools:{staff:'Staff Database',forms:'Form Creator',photo:'Photo Archive',training:'Training Tracker'},registers:schema.registers.map(r=>({tab:r.tab,title:r.displayTitle||r.title||r.tab})),includesStandardRoles:true},staffDirectory:{rows:[],canEdit:true,employmentFields:true},formsAdmin:[],trainingGateway:{ok:true,data:{role:'organizer',trainings:[],records:[]}},photoAdminTicket:'synthetic-ticket',exchangeAdminTicket:{token:'a'.repeat(43),role:'admin',user:'Synthetic admin'},listPhotos:{photos:[],matches:0,total:0},photoStatus:{participantConsent:true},mhpssWorkspace:{clinical:true,report:true,review:true,bulk:true,allFacilities:true,facilities:['Camp 21']},accountManagementList:{accounts:[],roles:[]}}[action];
  if(action==='masterTrackerDashboard')data=JSON.parse(JSON.stringify(api.masterDashboardDemo(args[1],args[2],'2027-01-01')));
  if(action==='masterTrackerRecords'){
    const cols=api.masterLayout_(args[1]),v=cols.keys.map(k=>({'@key':'CR-001|synthetic','@form':'CR-001','@service':'OPD','@facility':'Camp 21','@year':'2026','@date':'2026-01-01'}[k]||'Not applicable'));
    data={target:args[1],columns:cols.keys.map((id,i)=>({id,label:cols.headers[i]})),records:[{tab:'OPD',code:'CR-001',receipt:'synthetic',editable:true,values:v}],next:null,scope:{partial:false},warnings:[]};
  }
  return route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 const get=id=>p.locator('#'+id);
 async function audit(label,scope='body',frame=p,ws=widths){
  for(const width of ws){await p.setViewportSize({width,height:900});const found=await frame.evaluate(geometry,scope);checks++;for(const f of found){const k=label+' '+width+' '+f.text+' '+f.id;if(!issues.has(k))issues.set(k,{label,viewportWidth:width,...f});}}
  await p.setViewportSize({width:1440,height:900});
 }
 const home=()=>p.waitForFunction(()=>location.pathname==='/dataverse/'&&typeof operator!=='undefined'&&operator?.userId==='demo'&&!document.getElementById('registers').hidden&&!document.getElementById('training-dialog').open);
 try{
  await p.goto(base);await p.waitForFunction(()=>typeof signInReady!=='undefined'&&signInReady);await audit('Login','#landing');
  await get('user-id').fill('demo');await get('password').fill('synthetic-password');await get('password').press('Enter');await home();await get('master-setup-notice').waitFor();
  for(const mode of ['dark','light']){
   if(await p.evaluate(()=>document.documentElement.dataset.dvTheme)!==mode)await p.locator('[data-dv-theme-toggle]').click();
   await audit('Landing '+mode,'body');
   for(const r of schema.registers){await p.evaluate(tab=>renderRegister(schema.registers.find(r=>r.tab===tab),false),r.tab);await audit('Form '+r.formNumber+' '+mode,'body',p,[320,768,1440]);}
   await p.evaluate(()=>renderRegister(schema.registers.find(r=>r.tab==='OPD'),false));await get('bulk-tab').click();await audit('Bulk '+mode,'#workspace');await get('single-tab').click();await get('register-link').click();
   await get('master-tracker-architecture').click();await audit('Architecture '+mode,'#master-architecture');await p.evaluate(()=>openMasterDashboard('ALL'));await p.locator('#master-dashboard .md-kpis').first().waitFor();await audit('Grand Master '+mode,'#master-dashboard');
   await p.locator('#master-dashboard').getByText('Load record table',{exact:true}).click();await p.locator('.md-record-table').waitFor();await audit('Full record table '+mode,'#master-dashboard',p,[320,768,1440]);
   await p.evaluate(()=>openMasterDashboard('T5'));await p.locator('#master-dashboard .md-kpis').first().waitFor();await audit('Protected Master '+mode,'#master-dashboard');await get('register-link').click();
  }
  await get('open-account-creator').click();await get('account-creator').waitFor();await audit('Account Creator','#account-creator');await get('account-creator').getByRole('button',{name:'Close'}).click();
  await get('open-role-creator').click();await get('role-creator').waitFor();await p.waitForFunction(()=>document.querySelectorAll('#role-registers > div').length>0);await audit('Role Creator','#role-creator');await get('role-creator').getByRole('button',{name:'Close'}).click();
  await get('staff-database').locator('>summary').click();await p.locator('.staff-database-links a').first().click();await p.waitForURL('**/staff/');await p.locator('#workspace').waitFor();await audit('Staff dashboard','body');await get('enrol').click();await get('staff-form-enter').click();await get('detail').waitFor();await audit('Staff enrollment','#detail');await get('cancel').click();await p.locator('.staff-close').click();await home();
  await get('training-database-link').click();const frame=()=>p.frames().find(f=>f.url().includes('/training-tracker/'));
  await p.frameLocator('#training-frame').locator('#home').waitFor();await frame().waitForFunction(()=>typeof show==='function');await frame().evaluate(()=>show('dashboard'));await audit('Training dashboard','#dashboard',frame());await frame().evaluate(()=>show('setup'));await audit('Training setup','#setup',frame());await frame().evaluate(()=>show('invitations'));await audit('Training invitations','#invitations',frame());
  await frame().evaluate(()=>{show('participant');document.getElementById('entry').hidden=false;document.getElementById('findTraining').hidden=false});await audit('Training participant','#participant',frame());
  await get('training-dialog').getByRole('button',{name:'Close'}).click();await home();await get('open-form-creator').click();await p.frameLocator('#training-frame').locator('#formCreator').waitFor();const creator=p.frames().find(f=>f.url().includes('/forms/'));await creator.locator('#newCustomForm').click();await audit('Custom Form Builder','#formCreator',creator);await get('training-dialog').getByRole('button',{name:'Close'}).click();await home();
  await get('photo-admin').click();await p.waitForURL('**/photo-archive/');await get('workspace').waitFor();await get('show-form').click();await get('upload').waitFor();await get('add-person').click();await audit('Photo submission','#upload');
  await p.goto(base+'mch-staff/?from=dataverse');await get('enter-form').click();await p.waitForFunction(()=>!document.getElementById('entry-gate').open);await get('designation').selectOption('__other__');await audit('Staff Contact Form','#contact-form');
 }finally{await b.close();const data=[...issues.values()];const output=process.env.LABEL_REPORT||path.join(require('node:os').tmpdir(),'dataverse-label-results.json');fs.writeFileSync(output,JSON.stringify({checks,errors,issues:data},null,2));console.log('Label checks',checks,'issues',data.length,'JS errors',errors);if(!process.env.REPORT_ONLY){assert.deepEqual(errors,[]);assert.deepEqual(data,[]);}}
})().catch(e=>{console.error(e);process.exitCode=1});
