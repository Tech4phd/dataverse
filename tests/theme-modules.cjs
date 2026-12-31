// Real Chromium geometry checks with synthetic authorized UI fixtures.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const inspect=require('./form-layout-geometry.cjs');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {fixture,schema}=await import('./clinical-fixture.mjs'),{permissions}=fixture();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const issues=[],errors=[],widths=[320,375,768,1024,1440];
 const capabilities={version:3,clinicalEntry:true,multiFacility:true,cvdChart2019:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true};
 const session={role:'admin',userId:'demo',token:'t'.repeat(43),expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions,tools:['staff','staffEdit','forms','training','photo']};
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.route('**/*',async r=>{
  const url=r.request().url();
  if(url.startsWith(base)){const relative=new URL(url).pathname.slice('/dataverse/'.length),file=path.resolve(root,relative+(relative===''||relative.endsWith('/')?'index.html':''));
   return fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort();}
  if(!url.startsWith('https://script.google.com/'))return r.abort();
  const {action}=r.request().postDataJSON()||{};
  let data={status:capabilities,login:session,myProfile:{userId:'demo',fullName:'Demo'},accountCreatorRoles:{profiles:true,roles:[{label:'Clinical data entry officer',value:'synthetic'}]},roleCreator:{roles:[],tools:{staff:'Staff Database',forms:'Form Creator',photo:'Photo Archive',training:'Training Tracker'},registers:schema.registers.map(r=>({tab:r.tab,title:r.displayTitle||r.title||r.tab})),includesStandardRoles:true},staffDirectory:{rows:[{id:'DEMO-1',name:'Synthetic A',designation:'Nurse',location:'Camp 21',award:'Programme A',status:'Current'},{id:'DEMO-2',name:'Synthetic B',designation:'Medical Officer',location:'Camp 21',award:'Programme B',status:'Current'}],canEdit:true,employmentFields:true},
   formsAdmin:[],trainingGateway:{ok:true,data:{role:'organizer',trainings:[],records:[]}},photoAdminTicket:'synthetic-ticket',
   exchangeAdminTicket:{token:'a'.repeat(43),role:'admin',user:'Synthetic admin'},listPhotos:{photos:[],matches:0,total:0},photoStatus:{participantConsent:true}}[action];
  return r.fulfill({json:{ok:true,data},contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'}});
 });
 const get=id=>p.locator('#'+id);
 async function audit(label,selector,frame=p){
  for(const mode of ['light','dark']){
   const current=await frame.evaluate(()=>document.documentElement.dataset.dvTheme);
   if(current!==mode)await frame.evaluate(()=>document.querySelector('[data-dv-theme-toggle]').click());
   assert.equal(await frame.evaluate(()=>document.documentElement.dataset.dvTheme),mode,label);
   for(const width of widths){
    await p.setViewportSize({width,height:900});
    const findings=await frame.evaluate(inspect,selector);
    if(findings.length)issues.push({label:label+' '+mode,width,findings});
   }
   const colors=await frame.evaluate(selector=>{
     const root=document.querySelector(selector),parse=s=>s.match(/rgba?\(([^)]+)\)/)?.[1].split(',').map(Number);
     const lum=a=>a.slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
     const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);const issues=[];let count=0;
     for(const e of root.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea,button')){
      if(!e.getClientRects().length||e.disabled||e.closest('[hidden]')||e.tagName==='BUTTON'&&!e.textContent.trim())continue;
      const st=getComputedStyle(e),a=parse(st.color),b=parse(st.backgroundColor);if(!a||!b||b.length===4&&b[3]<1||st.backgroundImage!=='none')continue;
      count++;if(ratio(a,b)<4.5)issues.push({id:e.id||e.name||e.textContent.trim().slice(0,40),fg:st.color,bg:st.backgroundColor,ratio:ratio(a,b)});
     }
     return {count,issues};
   },selector);
   if(colors.issues.length)issues.push({label:label+' '+mode,contrast:colors.issues});
   console.log(label,mode,'5 width checks',colors.count,'control contrasts');
  }
  await p.setViewportSize({width:1440,height:900});
 }

 const home=()=>p.waitForFunction(()=>location.pathname==='/dataverse/'&&typeof operator!=='undefined'&&operator?.userId==='demo'&&!document.getElementById('registers').hidden&&!document.getElementById('training-dialog').open);
 try{
  await p.goto(base);await p.waitForFunction(()=>typeof signInReady!=='undefined'&&signInReady);
  await get('user-id').fill('demo');await get('password').fill('synthetic-password');await get('password').press('Enter');await home();
  await get('open-account-creator').click();await get('account-creator').waitFor();await audit('Account Creator','#account-creator');await get('account-creator').getByRole('button',{name:'Close'}).click();
  await get('open-role-creator').click();await get('role-creator').waitFor();await p.waitForFunction(()=>document.querySelectorAll('#role-registers > div').length>0);await audit('Role Creator','#role-creator');await get('role-creator').getByRole('button',{name:'Close'}).click();
  await get('staff-database').locator('>summary').click();await p.locator('.staff-database-links a').first().click();await p.waitForURL('**/staff/');await p.locator('#workspace').waitFor();
  await audit('Staff Database dashboard','#workspace');await get('enrol').click();await get('staff-form-enter').click();await get('detail').waitFor();
  await audit('Staff Database enrollment','#detail');await get('cancel').click();await p.locator('.staff-close').click();await home();
  await get('training-database-link').click();const frame=()=>p.frames().find(f=>f.url().includes('/training-tracker/'));
  await p.frameLocator('#training-frame').locator('#home').waitFor();
  await frame().evaluate(()=>show('dashboard'));await audit('Training dashboard','#dashboard',frame());await frame().evaluate(()=>show('setup'));await audit('Training batch setup','#setup',frame());
  await frame().evaluate(()=>show('invitations'));await audit('Training invitation','#invitations',frame());
  // Fixture displays participant entry without creating registrations.
  await frame().evaluate(()=>{show('participant');document.getElementById('entry').hidden=false;document.getElementById('findTraining').hidden=false;});
  await audit('Training participant form','#participant',frame());
  await get('training-dialog').getByRole('button',{name:'Close'}).click();await home();await get('open-form-creator').click();
  await p.frameLocator('#training-frame').locator('#formCreator').waitFor();
  const creator=p.frames().find(f=>f.url().includes('/forms/'));
  await creator.locator('#newCustomForm').click();await audit('Custom form builder','#formCreator',creator);
  await get('training-dialog').getByRole('button',{name:'Close'}).click();await home();
  await get('photo-admin').click();await p.waitForURL('**/photo-archive/');await get('workspace').waitFor();
  await get('show-form').click();await get('upload').waitFor();await get('add-person').click();
  await audit('Photo submission','#upload');
  await p.goto(base+'mch-staff/?from=dataverse');await get('enter-form').click();await p.waitForFunction(()=>!document.getElementById('entry-gate').open);
  await get('designation').selectOption('__other__');await audit('Staff Contact Form','#contact-form');
 }finally{await browser.close();}
 if(issues.length)console.log(JSON.stringify(issues,null,2));
 if(!process.env.REPORT_ONLY){assert.deepEqual(errors,[]);assert.deepEqual(issues,[]);}
 console.log('Additional theme module audit complete', {issues:issues.length,errors});
})().catch(e=>{console.error(e);process.exitCode=1});
