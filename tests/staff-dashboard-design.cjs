const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';
const camps=['Camp 21','Camp 4','Camp 5','Camp 12',"Cox's Bazar"],awards=['Primary health care','Maternal and child health','Humanitarian health response','Community outreach'];
const roles=['Medical Officer','Senior Medical Officer','Nurse','Midwife','Assistant Officer MIS','Laboratory Technologist','Community Health Worker Supervisor','Assistant Officer (Administration & Logistics)','Clinical Psychologist','Senior Officer Rehabilitation','Pharmacist','Medical Assistant','Assistant Officer – Immunization'];
const people=Array.from({length:112},(_,i)=>({id:'DEMO-'+i,name:'Synthetic staff '+(i+1),designation:roles[i%roles.length],location:camps[Math.floor(i/3)%camps.length],award:awards[i%awards.length],status:i%11?'Current':'Passed',joining:'2026-01-01',email:'',mobile:''}));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce',acceptDownloads:true}),errors=[];let authorized=true;
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>sessionStorage.setItem('phd.dataverse.staff-session',JSON.stringify({token:'synthetic-credential',expires:Date.now()+600000})));
 await p.route('**/*',r=>{
  const u=r.request().url();if(u.startsWith(base)){
   const pathname=new URL(u).pathname.slice('/dataverse/'.length),f=path.resolve(root,pathname+(pathname.endsWith('/')?'index.html':''));
   return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort();}
  if(!u.startsWith('https://script.google.com/'))return r.abort();
  const {action,args}=r.request().postDataJSON()||{};
  if(action==='staffDirectory'&&args[1]==='list')return r.fulfill({json:{ok:true,data:{rows:authorized?people:people.map(({status,joining,mobile,email,...r})=>r),canEdit:authorized,employmentFields:authorized,canRemove:authorized}},headers:{'Access-Control-Allow-Origin':'*'}});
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
 assert.equal(await p.locator('#staff-brief-items .si-brief-item').count(),4);
 assert.equal(await p.locator('#si-tab-programme').getAttribute('aria-selected'),'true');
 const totals=await p.evaluate(()=>{const m=piReadModel();return [m.total,m.scope,m.locations,m.designations,m.portfolio.reduce((n,[,g])=>n+g.n,0),m.postings.reduce((n,[,g])=>n+g.n,0),m.roles.reduce((n,[,g])=>n+g.n,0)];});
 assert.deepEqual(totals,[112,112,5,13,112,112,112]);
 const edge=await p.evaluate(()=>{const m=piModel([{award:'A',location:'X',designation:'D'},{award:'A',location:'X',designation:'D'},{award:'A',location:'Y',designation:'D'},{award:'B',location:'X',designation:'D'},{award:'A',location:'',designation:''}], 'A',1);return {total:m.total,scope:m.scope,missing:m.missing,unclassified:m.unclassified,loc:m.locations,roles:m.designations,observed:m.observed,denom:m.postingBase.get('X')};});
 assert.deepEqual(edge,{total:4,scope:5,missing:1,unclassified:1,loc:2,roles:1,observed:[{location:'Y',designation:'D',n:1}],denom:3});
 await p.locator('#pi-portfolio .pi-link').first().click();
 assert.equal(await p.evaluate(()=>piReadModel().total),28);
 assert.match(await p.locator('#pi-brief').innerText(),/28 staff records/);
 assert.equal(await p.locator('#staff-scope-summary').innerText(),'112 of 112 available records shown');
 await p.locator('#pi-programme').selectOption('all');
 const underlying=await p.evaluate(()=>piReadModel().observed.length);
 await p.locator('#pi-threshold').selectOption('3');assert.ok(await p.evaluate(()=>piReadModel().observed.length)>=underlying);
 await p.locator('#pi-search').fill('no-such-combination');assert.match(await p.locator('#pi-review-count').innerText(),/^0 of/);await p.locator('#pi-search').fill('');
 const dp=p.waitForEvent('download');await p.locator('#pi-export').click();assert.match((await dp).suggestedFilename(),/Programme workforce briefing/);
 await p.evaluate(()=>{window.print=()=>{window.printSnapshot=document.querySelector('#pi-print-sheet').textContent;window.dispatchEvent(new Event('afterprint'));};});
 await p.locator('#pi-print').click();assert.ok(await p.evaluate(()=>window.printSnapshot.includes('Programme workforce briefing')&&!window.printSnapshot.includes('Synthetic staff')&&!window.printSnapshot.includes('DEMO-')&&!document.body.classList.contains('pi-printing')));
 if(process.env.SHOTS){
  await p.locator('#staff-explorer').screenshot({path:path.join(process.env.SHOTS,'programme.png')});
  await p.evaluate(()=>{window.print=()=>{};});await p.locator('#pi-print').click();
  await p.pdf({path:path.join(process.env.SHOTS,'programme-brief.pdf'),preferCSSPageSize:true,printBackground:true});
  await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 }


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
    for(const el of document.querySelectorAll('.staff-metric,.overview-grid>section,.staff-map,.staff-chart-head,.map-breakdown,.visual-row,.staff-chart-row,.staff-brief,.si-brief-item,.staff-explorer,.si-toolbar,.pi-brief,.pi-metric,.pi-section,.pi-toolbar')){
     if(el.getClientRects().length&&el.scrollWidth>el.clientWidth+3)r.push('horizontal layout overflow '+el.className+' '+el.scrollWidth+'/'+el.clientWidth);
    }
    return r;
   });assert.deepEqual(findings,[],theme+' '+width);results.push([theme,width]);
   if(process.env.SHOTS&&[390,1440].includes(width))await p.screenshot({path:path.join(process.env.SHOTS,theme+'-'+width+'.png'),fullPage:true});
  }
 }
 await p.locator('#pi-locations .pi-link').first().click();assert.notEqual(await p.locator('#staff-scope-summary').innerText(),'112 of 112 available records shown');await p.locator('#filters button[type=reset]').click();
 await p.locator('#si-tab-matrix').click();assert.equal(await p.locator('#si-matrix tfoot td').last().innerText(),'112');
 // Verify the underlying aggregate math, all display modes, pagination, and
 // exactly scoped drill-down, plus local aggregate export and role gating.
 assert.equal(await p.evaluate(()=>siMatrixModel().rows.reduce((sum,[,n])=>sum+n,0)),112);
 await p.locator('#si-measure').selectOption('row');assert.match(await p.locator('#si-matrix .si-heat').first().innerText(),/%/);
 await p.locator('#si-swap').click();assert.equal(await p.locator('#si-rows').inputValue(),'designation');assert.equal(await p.locator('#si-cols').inputValue(),'location');
 await p.locator('#si-row-next').click();assert.match(await p.locator('#si-row-range').innerText(),/13/);
 await p.locator('#si-search').fill('Nurse');assert.ok(await p.locator('#si-matrix tbody tr').count()>0);await p.locator('#si-search').fill('');
 const d1=p.waitForEvent('download');await p.locator('#si-matrix-export').click();assert.match((await d1).suggestedFilename(),/matrix/);
 const expected=await p.evaluate(()=>{const cell=document.querySelector('#si-matrix .si-heat');return cell.getAttribute('aria-label').match(/: (\d+) records/)[1];});
 await p.locator('#si-matrix .si-heat').first().click();assert.match(await p.locator('#staff-scope-summary').innerText(),new RegExp('^'+expected+' of'));
 await p.locator('#filters button[type=reset]').click();
 await p.locator('#si-tab-compare').click();await p.locator('#si-site-a').selectOption('Camp 21');await p.locator('#si-site-b').selectOption('Camp 4');
 assert.deepEqual(await p.evaluate(()=>{const m=siCompareModel();return [m.an,m.bn,m.groups.reduce((sum,g)=>sum+g[1],0),m.groups.reduce((sum,g)=>sum+g[2],0)];}),[24,24,24,24]);
 if(process.env.SHOTS)await p.locator('#staff-explorer').screenshot({path:path.join(process.env.SHOTS,'compare.png')});
 for(const width of [320,390,768,1024,1440]){await p.setViewportSize({width,height:1000});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'compare '+width);}
 const d2=p.waitForEvent('download');await p.locator('#si-compare-export').click();assert.match((await d2).suggestedFilename(),/comparison/);
 await p.locator('#si-tab-quality').click();assert.equal(await p.locator('#si-status-rows .si-profile-row').count(),2);assert.ok(await p.locator('#si-joining-rows').innerText().then(s=>s.includes('2026')));
 const d3=p.waitForEvent('download');await p.locator('#si-quality-export').click();assert.match((await d3).suggestedFilename(),/profile/);
 if(process.env.SHOTS)await p.locator('#staff-explorer').screenshot({path:path.join(process.env.SHOTS,'quality.png')});
 for(const width of [320,390,768,1024,1440]){await p.setViewportSize({width,height:1000});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'profile '+width);}
 await p.locator('#si-tab-matrix').click();if(process.env.SHOTS)await p.locator('#staff-explorer').screenshot({path:path.join(process.env.SHOTS,'matrix.png')});
  // Chart selection, KPI drilldown, reset, map and pivot kept functional.
 await p.locator('#programmes button').first().click();assert.ok((await p.locator('#staff-scope-summary').innerText())!=='112 of 112 available records shown');
 await p.locator('#filters button[type=reset]').click();assert.equal(await p.locator('#staff-scope-summary').innerText(),'112 of 112 available records shown');
 await p.locator('[data-metric=location]').click();await p.locator('#overview-detail').waitFor();await p.locator('#overview-detail button').last().click();
 await p.locator('#camp-roster-select').selectOption('Camp 21');await p.locator('#camp-staff-dialog').waitFor();assert.ok(await p.locator('#camp-staff-list tr').count()>0);
 await p.locator('#camp-staff-dialog').getByRole('button',{name:'Close',exact:true}).click();
 await p.locator('#city-staff-open').click();await p.locator('#city-staff-dialog').waitFor();assert.ok(await p.locator('#city-staff-list tr').count()>0);await p.locator('#city-staff-dialog button[type=submit]').click();
 await p.locator('#pivot-panel>summary').click();assert.ok(await p.locator('#pivot-table tbody tr').count()>0);
 authorized=false;await p.reload();await p.locator('#workspace').waitFor();await p.locator('#si-tab-quality').click();assert.match(await p.locator('#si-status-rows').innerText(),/not available/);assert.match(await p.locator('#si-joining-rows').innerText(),/not available/);assert.equal(await p.locator('#si-rows option[value=status]').count(),0);
 assert.deepEqual(errors,[]);console.log('PASS programme intelligence, aggregate-only briefing print/export, programme lens, threshold, missing classification, workforce explorer, permissions, XLSX, matrix drilldown, comparison math, profile; dashboard: 10 responsive theme checks, chart filter/reset, KPI drilldown, camp/city rosters, pivot, no JavaScript errors; synthetic fixture only.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
