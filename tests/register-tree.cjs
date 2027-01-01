// Real browser geometry regression for the clinical register navigation tree.
// All account responses are synthetic; no production backend or patient data.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {existsSync,statSync}=require('node:fs');
const {resolve}=require('node:path');
const root=resolve(__dirname,'..');
const base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {fixture}=await import('./clinical-fixture.mjs');const {permissions}=fixture();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1350,height:900},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const session={role:'admin',userId:'demo',token:'admin',expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions};
 const status={version:3,clinicalEntry:true,multiFacility:true,cvdChart2019:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true};
 await page.route('**/*',async route=>{
   const url=route.request().url();
   if(url.startsWith(base)){
     const path=new URL(url).pathname.slice('/dataverse/'.length),file=resolve(root,path+(path===''||path.endsWith('/')?'index.html':''));
     return existsSync(file)&&statSync(file).isFile()?route.fulfill({path:file}):route.abort();
   }
   if(!url.startsWith('https://script.google.com/'))return route.abort();
   const {action}=route.request().postDataJSON()||{};
   const data={status,login:session,myProfile:{userId:'demo',fullName:'Demo'},listRecords:{records:[],next:null}}[action];
   return route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 async function geometry(desktop){
   await page.waitForFunction(()=>document.querySelectorAll('.register-tree-edges path').length>0);
   await page.waitForTimeout(100);
   const result=await page.evaluate(desktop=>{
     const tree=document.getElementById('register-collection'),origin=tree.getBoundingClientRect();
     const paths=Array.from(tree.querySelectorAll('.register-tree-edges path')).map(p=>({d:p.getAttribute('d'),end:p.getPointAtLength(p.getTotalLength())}));
     let edges=0,curves=0;const gaps=[],missing=[];
     for(const parent of [tree,...tree.querySelectorAll('details[open]')]){
       const kids=parent.querySelector(':scope > :is(.register-sections,.register-subsections,.cards)');
       if(!parent.open||!kids?.getClientRects().length||parent.parentElement.closest('details:not([open])'))continue;
       const source=parent.querySelector(':scope > summary').getBoundingClientRect();
       for(const node of kids.children){
         const child=node.matches('details')?node.querySelector(':scope > summary'):node;
         const rect=child.getBoundingClientRect();if(!rect.height)continue;
         edges++;const x=rect.left-origin.left,y=rect.top+rect.height/2-origin.top;
         const matched=paths.find(p=>Math.abs(p.end.x-x)<1&&Math.abs(p.end.y-y)<1);
         if(!matched)missing.push(child.textContent);
         else if(matched.d.includes(' Q '))curves++;
         if(desktop)gaps.push(rect.left-source.right);
         else gaps.push(rect.left-source.left);
       }
     }
     return {edges,curves,minGap:Math.min(...gaps),missing,overflow:document.documentElement.scrollWidth>innerWidth};
   },desktop);
   assert.deepEqual(result.missing,[],JSON.stringify(result));
   assert.ok(result.edges>=15&&result.curves>=result.edges-5,JSON.stringify(result));
   assert.ok(result.minGap>=(desktop?40:20),JSON.stringify(result));
   assert.ok(!result.overflow,JSON.stringify(result));
   return result;
 }
 async function staffGeometry(desktop,expected){
   const staff=page.locator('#staff-database');
   await page.waitForFunction(expected=>document.querySelectorAll('#staff-database .register-tree-edges path').length===expected+1,expected);
   const result=await staff.evaluate((tree,{desktop,expected})=>{
     const origin=tree.getBoundingClientRect(),source=tree.querySelector('summary').getBoundingClientRect();
     const links=Array.from(tree.querySelectorAll('.staff-database-links a')).filter(a=>a.getClientRects().length);
     const paths=Array.from(tree.querySelectorAll('.register-tree-edges path')).map(p=>({d:p.getAttribute('d'),end:p.getPointAtLength(p.getTotalLength())}));
     const anchors=links.map(a=>{
       const rect=a.getBoundingClientRect(),x=rect.left-origin.left,y=rect.top+rect.height/2-origin.top;
       return {gap:desktop?rect.left-source.right:rect.left-source.left,matched:paths.some(p=>Math.abs(p.end.x-x)<1&&Math.abs(p.end.y-y)<1),href:a.href};
     });
     return {links:links.length,anchors,curves:paths.filter(p=>p.d.includes(' Q ')).length,overflow:document.documentElement.scrollWidth>innerWidth};
   },{desktop,expected});
   assert.equal(result.links,expected);
   assert.ok(result.anchors.every(a=>a.matched&&a.gap>=(desktop?40:20)),JSON.stringify(result));
   assert.ok(!result.overflow,JSON.stringify(result));
   if(expected===2)assert.ok(result.curves>=2,JSON.stringify(result));
   assert.equal(result.anchors[0].href,base+'staff/');
   if(expected===2)assert.equal(result.anchors[1].href,base+'staff/?view=enrol');
   return result;
 }
 try{
   await page.goto(base,{waitUntil:'domcontentloaded'});
   await page.waitForSelector('#login-form');
   await page.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');
   await page.locator('#user-id').fill('demo');await page.locator('#password').fill('synthetic');
   await page.locator('#password').press('Enter');
   await page.locator('#staff-database > summary').click();
   const staffDesktop=await staffGeometry(true,2);
   if(process.env.SHOTS)await page.locator('#staff-database').screenshot({path:resolve(process.env.SHOTS,'staff-desktop.png')});
   await page.setViewportSize({width:390,height:842});
   await page.waitForTimeout(100);
   const staffMobile=await staffGeometry(false,2);
   if(process.env.SHOTS)await page.locator('#staff-database').screenshot({path:resolve(process.env.SHOTS,'staff-mobile.png')});
   await page.setViewportSize({width:1350,height:900});
   // Real role activation must not draw a phantom link for a hidden enrolment action.
   await page.evaluate(()=>activateStaffSession({...operator,tools:['staff'],canManageRecords:false,role:'program-team'}));
   await staffGeometry(true,1);
   assert.equal(await page.locator('#staff-enrol-link').isVisible(),false);
   await page.evaluate(()=>activateStaffSession({...operator,tools:[],canManageRecords:false,role:'custom-read',managedRole:true}));
   assert.equal(await page.locator('#staff-tree').isVisible(),false);
   await page.evaluate(s=>activateStaffSession(s),session);
   if(await page.locator('#staff-database').evaluate(el=>el.open))await page.locator('#staff-database > summary').click();
   await page.waitForFunction(()=>document.querySelectorAll('#staff-database .register-tree-edges path').length===0);
   console.log('PASS Staff Database curved desktop and mobile links, enrolment permissions and collapse',staffDesktop,staffMobile);
   await page.locator('#register-collection > summary').click();
   await page.locator('#cards').getByText('OPD (Outpatient Department)',{exact:true}).click();
   await page.locator('#cards').getByText('General OPD (Outpatient Department)',{exact:true}).click();
   await page.getByText('Emergency Unit',{exact:true}).click();
   const desktop=await geometry(true);
   assert.ok(await page.getByRole('button',{name:/CR-001 · Outpatient department/}).isVisible());
   assert.ok(await page.getByRole('button',{name:/CR-029 · Emergency Day Shift/}).isVisible());
   if(process.env.SHOTS)await page.locator('#register-collection').screenshot({path:resolve(process.env.SHOTS,'curved-desktop.png')});
   await page.setViewportSize({width:390,height:842});
   const mobile=await geometry(false);
   assert.ok(await page.getByRole('button',{name:/CR-001 · Outpatient department/}).isVisible());
   if(process.env.SHOTS)await page.locator('#register-collection').screenshot({path:resolve(process.env.SHOTS,'curved-mobile.png')});
   await page.locator('#cards').getByText('General OPD (Outpatient Department)',{exact:true}).click();
   await page.waitForTimeout(100);
   assert.equal(await page.getByRole('button',{name:/Outpatient department/}).isVisible(),false);
   await page.locator('#cards').getByText('General OPD (Outpatient Department)',{exact:true}).click();
   assert.ok(await page.getByRole('button',{name:/Outpatient department/}).isVisible());
   await page.getByRole('button',{name:/Emergency Day Shift/}).click();
   await page.locator('#form-title').getByText('CR-029 · Emergency Day Shift',{exact:true}).waitFor();
   assert.deepEqual(errors,[]);
   console.log('PASS all visible parent-child anchors, curved shared spines, mobile overflow and navigation',desktop,mobile);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
