const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
const camps=['Camp 21','Camp 4','Camp 5','Camp 12',"Cox's Bazar"],awards=['Primary health care','Maternal and child health','Humanitarian health response','Community outreach'];
const roles=['Medical Officer','Senior Medical Officer','Nurse','Midwife','Assistant Officer MIS','Laboratory Technologist','Community Health Worker Supervisor','Assistant Officer (Administration & Logistics)','Clinical Psychologist','Senior Officer Rehabilitation','Pharmacist','Medical Assistant','Assistant Officer – Immunization'];
const people=Array.from({length:112},(_,i)=>({id:'DEMO-'+i,name:'Synthetic staff '+(i+1),designation:roles[i%roles.length],location:camps[Math.floor(i/3)%camps.length],award:awards[i%awards.length],status:i%11?'Current':'Passed',joining:'2026-01-01',email:'',mobile:''}));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>sessionStorage.setItem('phd.dataverse.staff-session',JSON.stringify({token:'synthetic-credential',expires:Date.now()+600000})));
 await p.route('**/*',r=>{
  const u=r.request().url();if(u.startsWith(base)){
   const pathname=new URL(u).pathname.slice('/dataverse/'.length),f=path.resolve(root,pathname+(pathname.endsWith('/')?'index.html':''));
   return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort();}
  if(!u.startsWith('https://script.google.com/'))return r.abort();
  const {action,args}=r.request().postDataJSON()||{};
  if(action==='staffDirectory'&&args[1]==='list')return r.fulfill({json:{ok:true,data:{rows:people,canEdit:true,employmentFields:true,canRemove:true}},headers:{'Access-Control-Allow-Origin':'*'}});
  return r.fulfill({json:{ok:true,data:{}},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 try{
 await p.goto(base+'staff/');await p.locator('#workspace').waitFor();
 await p.waitForFunction(()=>document.querySelector('#camp-roster-select').options.length>2);
 assert.equal(await p.locator('#staff-metrics .staff-metric').count(),5);
 assert.equal(await p.locator('#location-programme-legend li').count(),4);
 assert.equal(await p.locator('#programme-share-ring strong').innerText(),'112');
 assert.equal(await p.locator('#staff-metrics strong').first().innerText(),'112');
 assert.equal(await p.locator('#staff-scope-summary').innerText(),'112 of 112 available records shown');
 const results=[];
 for(const theme of ['dark','light']){
  if(await p.evaluate(()=>document.documentElement.dataset.dvTheme)!==theme)await p.locator('[data-dv-theme-toggle]').click();
  for(const width of [320,390,768,1024,1440]){
   await p.setViewportSize({width,height:1000});
   const findings=await p.evaluate(()=>{
    const q=document.querySelector('.overview .visual-row'),s=getComputedStyle(q),metric=getComputedStyle(document.querySelector('.staff-metrics button')),r=[];
    if(document.documentElement.scrollWidth>innerWidth+1)r.push('page overflow '+document.documentElement.scrollWidth);
    if(s.backgroundColor!=='rgba(0, 0, 0, 0)'||s.boxShadow!=='none'||s.borderTopWidth!=='0px')r.push('chart is styled as a raised button '+s.backgroundColor);
    if(metric.boxShadow!=='none'||metric.backgroundColor!=='rgba(0, 0, 0, 0)')r.push('metric raised');
    for(const el of document.querySelectorAll('.staff-metric,.overview-grid>section,.staff-map,.staff-chart-head,.map-breakdown,.visual-row,.staff-chart-row')){
     if(el.getClientRects().length&&el.scrollWidth>el.clientWidth+3)r.push('horizontal layout overflow '+el.className+' '+el.scrollWidth+'/'+el.clientWidth);
    }
    return r;
   });assert.deepEqual(findings,[],theme+' '+width);results.push([theme,width]);
   if(process.env.SHOTS&&[390,1440].includes(width))await p.screenshot({path:path.join(process.env.SHOTS,theme+'-'+width+'.png'),fullPage:true});
  }
 }
 // Chart selection, KPI drilldown, reset, map and pivot kept functional.
 await p.locator('#programmes button').first().click();assert.ok((await p.locator('#staff-scope-summary').innerText())!=='112 of 112 available records shown');
 await p.locator('#filters button[type=reset]').click();assert.equal(await p.locator('#staff-scope-summary').innerText(),'112 of 112 available records shown');
 await p.locator('[data-metric=location]').click();await p.locator('#overview-detail').waitFor();await p.locator('#overview-detail button').last().click();
 await p.locator('#camp-roster-select').selectOption('Camp 21');await p.locator('#camp-staff-dialog').waitFor();assert.ok(await p.locator('#camp-staff-list tr').count()>0);
 await p.locator('#camp-staff-dialog').getByRole('button',{name:'Close',exact:true}).click();
 await p.locator('#city-staff-open').click();await p.locator('#city-staff-dialog').waitFor();assert.ok(await p.locator('#city-staff-list tr').count()>0);await p.locator('#city-staff-dialog button[type=submit]').click();
 await p.locator('#pivot-panel>summary').click();assert.ok(await p.locator('#pivot-table tbody tr').count()>0);
 assert.deepEqual(errors,[]);console.log('PASS workforce dashboard: 10 responsive theme checks, chart filter/reset, KPI drilldown, camp/city rosters, pivot, no JavaScript errors; synthetic fixture only.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
