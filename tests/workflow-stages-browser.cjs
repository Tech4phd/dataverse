// Real browser, synthetic API only. Tests UI permissions and operations;
// the backend state-machine suite is authoritative for server-side enforcement.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const inspect=require('./form-layout-geometry.cjs'),root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {fixture}=await import('./clinical-fixture.mjs'),{permissions}=fixture();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[],calls=[];
 const stages=['entry','assistant_mis','mis_officer','mis_manager','meal'];
 const stageUsers=['demo','demo-assistant','demo-officer','demo-manager','demo-meal'];
 const reasons=['ready','dqa-reviewed','reconciled','report-reviewed','release-approved','missing-data','validation-issues','source-changed','correction-needed','other-review-needed','assignment-changed'].map(value=>({value,label:value.replace(/-/g,' ')}));
 const scope={site:'register-wide',tab:'OPD'},id='WF-SYNTHETIC-0001';
 const assignments=stages.map((stage,i)=>({...scope,stage,userId:stageUsers[i],enabled:true}));
 const catalogs={stages:stages.map(value=>({value,label:value})),sites:[{value:'register-wide',label:'Camp 21 pilot · register-wide (facility not coded)'}],registers:[{value:'OPD',label:'Outpatient Department',sites:['register-wide']}],reasons};
 const status={version:3,clinicalEntry:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,campHierarchy:true,separatedClinicalLocations:true};
 let user='demo',attestations=[],item=null,slowList=false;
 const session=()=>({role:user==='demo'?'admin':'custom-workflow',managedRole:user!=='demo',userId:user,loginId:user,token:'t'.repeat(43),expires:Date.now()+1000000,permissions,canManageRecords:user==='demo',canReviewEdits:false,tools:[]});
 const ownStage=()=>assignments.find(a=>a.userId===user&&a.enabled)?.stage;
 const stamp=()=>new Date().toISOString();
 const view=()=>{
  if(!item)return null;
  const record=JSON.parse(JSON.stringify(item));
  record.attestationStatus=attestations.some(a=>a.verified)?'confirmed':'unconfirmed';
  record.actions=ownStage()!==record.stage||record.attestationStatus!=='confirmed'?[]:record.stage==='entry'?['verify','submit']:record.status==='report_ready'?['verify']:['verify','approve','return'];
  return record;
 };
 function workflow(op,payload){
  calls.push({op,payload,user});
  if(op==='catalog')return {...catalogs,admin:user==='demo',accounts:user==='demo'?stageUsers.map(userId=>({userId,displayName:userId,role:'synthetic fixture'})):[],assignments:assignments.filter(a=>user==='demo'||a.userId===user),attestations};
  if(op==='list')return {items:item?[view()]:[]};
  if(op==='attest'){assert.equal(user,'demo');const a={...payload,at:stamp(),userId:user};attestations=[a];return {attestation:a};}
  if(op==='assign'){assert.equal(user,'demo');const a=assignments.find(a=>a.userId===payload.userId&&a.stage===payload.stage);assert.ok(a);a.enabled=payload.enabled;return {assignment:a};}
  if(op==='create'){assert.ok(attestations.some(a=>a.verified));assert.equal(ownStage(),'entry');item={...scope,id,month:payload.month,status:'draft',stage:'entry',revision:1,updatedAt:stamp(),counts:{rows:12,flagged:0,unverifiedDates:0,unverifiedSites:0,invalidReceipts:0,duplicateReceipts:0},evidenceStatus:'unchecked',history:[{at:stamp(),userId:user,action:'create',stage:'entry'}]};return {item:view()};}
  if(op==='transition'){
   assert.equal(payload.id,id);assert.equal(payload.revision,item.revision);assert.equal(ownStage(),item.stage);
   const previous=item.stage;item.revision++;item.updatedAt=stamp();item.history.push({at:stamp(),userId:user,action:payload.action,reason:payload.reason,stage:previous});
   if(payload.action==='verify')item.evidenceStatus='verified';
   if(payload.action==='submit'){assert.equal(payload.reason,'ready');item.stage='assistant_mis';item.status='pending';}
   if(payload.action==='approve'){assert.equal(payload.reason,['ready','dqa-reviewed','reconciled','report-reviewed','release-approved'][stages.indexOf(previous)]);if(previous==='meal')item.status='report_ready';else item.stage=stages[stages.indexOf(previous)+1];}
   if(payload.action==='return'){assert.equal(payload.reason,'missing-data');item.stage='entry';item.status='returned';item.evidenceStatus='unchecked';}
   return {item:view()};
  }
  throw Error('Unexpected operation '+op);
 }
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.route('**/*',async route=>{
  const url=route.request().url();
  if(url.startsWith(base)){const rel=new URL(url).pathname.slice('/dataverse/'.length),f=path.resolve(root,rel+(rel===''||rel.endsWith('/')?'index.html':''));return fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f}):route.abort();}
  if(!url.startsWith('https://script.google.com/'))return route.abort();
  const {action,args}=route.request().postDataJSON()||{};let data={status,login:session(),logout:true,myProfile:{userId:user,fullName:'Synthetic fixture'}}[action];
  if(action==='workflowStages'){if(slowList&&args[1]==='list')await new Promise(r=>setTimeout(r,900));data=workflow(args[1],args[2]);}
  return route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 const get=i=>p.locator('#'+i),form=(id,name)=>get(id).locator('[name="'+name+'"]');
 const message=fragment=>p.waitForFunction(fragment=>document.getElementById('wf-message').textContent.includes(fragment),fragment);
 async function login(id){
  user=id;await p.waitForFunction(()=>typeof signInReady!=='undefined'&&signInReady);await get('user-id').fill(id);await get('password').fill('synthetic-password');await get('password').press('Enter');await get('registers').waitFor();await get('open-data-workflow').click();await message('Current assigned queue loaded');
 }
 async function logout(){
  if(await get('workflow-stages-dialog').isVisible())await get('workflow-stages-dialog').getByRole('button',{name:'Close',exact:true}).click();
  await get('workflow-stages-dialog').waitFor({state:'hidden'});assert.equal(await get('wf-items').textContent(),'');assert.equal(await get('wf-assignment-list').textContent(),'');
  await get('logout').click();await get('login-form').waitFor();
 }
 async function selectItem(){await get('wf-items').getByRole('button',{name:'Review package'}).first().click();await get('wf-detail').getByText(id,{exact:true}).waitFor();}
 async function action(action,reason){
  const select=get('wf-detail').getByLabel('Workflow action');await select.selectOption(action);
  if(reason)await get('wf-detail').getByLabel('Operational reason').selectOption(reason);
  if(action==='approve'||action==='submit')assert.ok(await get('wf-detail').getByLabel('Operational reason').inputValue(),'Approval reason is stage-specific');
  await get('wf-detail').locator('form button[type=submit]').click();await message('saved.');
 }
 try{
  await p.goto(base,{waitUntil:'domcontentloaded'});await login('demo');
  assert.equal(await get('wf-assignment-list').isVisible(),true);
  assert.match(await get('wf-create-scope-note').textContent(),/No assigned source has a confirmed/);
  assert.ok(await get('wf-create-form').locator('button[type=submit]').isDisabled(),'No create before attestation');
  await form('wf-attest-form','tab').selectOption('OPD');await form('wf-attest-form','verified').selectOption('true');await form('wf-attest-form','confirm').check();
  await get('wf-attest-form').getByRole('button',{name:'Save source attestation'}).click();await message('attestation saved');
  await form('wf-assign-form','tab').selectOption('OPD');await form('wf-assign-form','stage').selectOption('assistant_mis');await form('wf-assign-form','userId').selectOption('demo-assistant');await form('wf-assign-form','enabled').selectOption('true');await get('wf-assign-form').getByRole('button',{name:'Save assignment'}).click();await message('assignment updated');
  await form('wf-create-form','tab').selectOption('OPD');assert.equal(await form('wf-create-form','site').inputValue(),'register-wide');
  await get('wf-create-form').getByRole('button',{name:'Create package'}).click();await message('Package created');await selectItem();
  for(const mode of ['dark','light']){
   await p.evaluate(mode=>{if(document.documentElement.dataset.dvTheme!==mode)document.querySelector('[data-dv-theme-toggle]').click();},mode);
   for(const width of [320,375,768,1024,1440]){
    await p.setViewportSize({width,height:900});
    const issues=await p.evaluate(inspect,'#workflow-stages-dialog');assert.deepEqual(issues,[],mode+' '+width+'px workflow geometry');
   }
  }
  await action('verify');await action('submit');assert.equal(await get('wf-detail').getByLabel('Workflow action').count(),0,'Entry actor cannot advance assistant stage');
  await logout();await login('demo-assistant');assert.equal(await get('wf-assign-section').isVisible(),false);assert.equal(await get('wf-create-section').isVisible(),false);await selectItem();await action('return','missing-data');
  await logout();await login('demo');await selectItem();await action('verify');await action('submit');
  for(const reviewer of ['demo-assistant','demo-officer','demo-manager','demo-meal']){
   await logout();await login(reviewer);assert.equal(await get('wf-assign-section').isVisible(),false);await selectItem();await action('approve');
  }
  assert.match(await get('wf-detail').textContent(),/Report Ready/i);
  // A late list response after close must not repopulate the sensitive metadata DOM.
  slowList=true;await get('wf-refresh').click();await get('workflow-stages-dialog').getByRole('button',{name:'Close',exact:true}).click();await p.waitForTimeout(1100);
  assert.equal(await get('wf-items').textContent(),'');assert.equal(await get('wf-assignment-list').textContent(),'');assert.equal(await get('wf-attestation-list').textContent(),'');
  assert.deepEqual(errors,[]);
  assert.ok(calls.some(c=>c.op==='attest'&&c.payload.verified===true));assert.ok(calls.some(c=>c.op==='transition'&&c.payload.reason==='release-approved'));
  console.log('PASS Camp 21 source attestation and scoped assignment; package creation, verification, return, five-stage approval, revision payloads, non-admin controls hidden, light/dark five widths, late-response cleanup; no production data.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
