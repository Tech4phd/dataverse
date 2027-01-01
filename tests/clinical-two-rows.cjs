// Synthetic data only. Verify the actual login/clinical workspace in both themes.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {fixture,schema}=await import('./clinical-fixture.mjs'),{permissions}=fixture();
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'}),errors=[];
 const status={version:3,clinicalEntry:true,multiFacility:true,cvdChart2019:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true};
 const session={role:'admin',userId:'synthetic-user',loginId:'IT-admin-phd-space',token:'t'.repeat(43),expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions};
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.route('**/*',r=>{const url=r.request().url();if(url.startsWith(base)){
  const rel=new URL(url).pathname.slice('/dataverse/'.length),f=path.resolve(root,rel+(rel===''||rel.endsWith('/')?'index.html':''));
  return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort();}
  if(!url.startsWith('https://script.google.com/'))return r.abort();
  const {action}=r.request().postDataJSON()||{};
  return r.fulfill({json:{ok:true,data:{status,login:session,myProfile:{userId:'synthetic-user',fullName:'Synthetic admin'},listRecords:{records:[],next:null}}[action]},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 const inspect=()=>{const results=[],present=e=>e&&e.getClientRects().length&&e.getBoundingClientRect().width>0,rect=e=>e.getBoundingClientRect(),items=[...document.querySelectorAll('#workspace .workspace-head button,#workspace #form-title,#workspace #mode,#workspace #form-description,#workspace #entry-tools button,#workspace #entry-tools a,#workspace #lookup-title,#workspace #patient-lookup-form label,#workspace #lookup-submit,#workspace label[for=serviceFacility],#workspace #serviceFacility,#workspace #hint-serviceFacility,#workspace #error-serviceFacility')].filter(present);
  for(const e of items){const r=rect(e);if(r.left<-1||r.right>innerWidth+1)results.push('viewport: '+(e.id||e.textContent.slice(0,25)));if(e.scrollWidth>e.clientWidth+3)results.push('clipped: '+(e.id||e.textContent.slice(0,25))+' '+e.scrollWidth+'/'+e.clientWidth);}
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const a=items[i],b=items[j],x=rect(a),y=rect(b);if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>2&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>2)results.push('overlap: '+(a.id||a.textContent.slice(0,20))+' / '+(b.id||b.textContent.slice(0,20)));}
  const el=id=>document.getElementById(id),first=rect(el('back')),head=rect(el('workspace-history-slot')),tools=rect(el('entry-tools')),lookup=rect(el('patient-lookup'));
  const row1=first.top<head.bottom&&head.top<first.bottom;
  const row2=!present(el('patient-lookup'))||!present(el('entry-tools'))||tools.top<lookup.bottom&&lookup.top<tools.bottom;
  return {results,row1,row2,lookup:!!present(el('patient-lookup')),height:Math.round(rect(document.querySelector('#workspace .workspace-control-row')).bottom-rect(document.querySelector('#workspace .workspace-head')).top),pageOverflow:document.documentElement.scrollWidth>innerWidth+1};
 };
 try{
 await p.goto(base);await p.waitForFunction(()=>typeof signInReady!=='undefined'&&signInReady);
 await p.locator('#user-id').fill('synthetic-user');await p.locator('#password').fill('synthetic-password');await p.locator('#password').press('Enter');await p.locator('#register-collection').waitFor();
 let checks=0;
 for(const theme of ['dark','light']){
  if(await p.evaluate(()=>document.documentElement.dataset.dvTheme)!==theme)await p.locator('[data-dv-theme-toggle]').click();
  for(const r of schema.registers){
   await p.evaluate(tab=>renderRegister(schema.registers.find(r=>r.tab===tab),false),r.tab);
   for(const width of [320,375,768,1024,1280,1440]){
    await p.setViewportSize({width,height:900});const found=await p.evaluate(inspect);
    assert.deepEqual(found.results,[],theme+' '+width+' '+r.tab);
    assert.equal(found.pageOverflow,false,theme+' '+width+' '+r.tab);
    if(width>=1280){assert.ok(found.row1&&found.row2,theme+' '+width+' '+r.tab+' '+JSON.stringify(found));}
    checks++;
   }
  }
 }
 await p.evaluate(()=>renderRegister(schema.registers.find(r=>r.tab==='OPD'),false));await p.setViewportSize({width:1280,height:900});
 const desktop=await p.evaluate(inspect);if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'two-rows-desktop.png')});
 await p.evaluate(()=>{document.getElementById('lookup-status').textContent='Synthetic lookup status';const li=document.createElement('li');li.textContent='Synthetic matching result, not a real patient';document.getElementById('lookup-results').append(li);});
 assert.ok(await p.locator('#lookup-results').isVisible());assert.deepEqual((await p.evaluate(inspect)).results,[]);
 await p.locator('#bulk-tab').click();assert.ok(await p.locator('#bulk-panel').isVisible());assert.ok(await p.locator('#patient-lookup').isHidden());
 await p.locator('#single-tab').click();assert.ok(await p.locator('#patient-lookup').isVisible());
 await p.evaluate(()=>renderRegister(schema.registers.find(r=>r.sensitive),false));assert.ok(await p.locator('#patient-lookup').isHidden());
 await p.locator('#bulk-tab').click();await p.locator('#single-tab').click();assert.ok(await p.locator('#patient-lookup').isHidden());
 await p.locator('#register-link').click();await p.locator('#landing').waitFor({state:'visible'});assert.equal(await p.locator('#workspace-navigation').evaluate(e=>e.parentElement.tagName),'MAIN');
 assert.deepEqual(errors,[]);console.log('PASS',checks,'register/width/theme checks; two aligned rows at 1280/1440; result, bulk/single, protected lookup, back; desktop height',desktop.height);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
