// Run after node build.mjs with Playwright and Chromium. Requests are intercepted locally.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {existsSync,statSync}=require('node:fs');
const {resolve}=require('node:path');
const root=resolve(__dirname,'..');
const base='https://tech4phd.github.io/dataverse/';
(async()=>{
 const {fixture,sample,schema}=await import('./clinical-fixture.mjs');
 const {api,permissions,sheets}=fixture();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1350,height:900}});
 const day='Emergency Day Shift';
 const register=schema.registers.find(r=>r.tab===day);
 const calls=[],errors=[];
 const status={version:3,clinicalEntry:true,multiFacility:true,cvdChart2019:true,centralClinical:true,patientWorkflow:true,adminWorkflow:true,scopedRecordEdits:true,recordEditHistory:true,
   communityIdentifiers:true,campHierarchy:true,separatedClinicalLocations:true,refugeeUpazila:true,hostHoldingNumber:true};
 const session={role:'admin',userId:'demo',token:'admin',expires:Date.now()+1000000,canManageRecords:true,canReviewEdits:true,permissions};
 let loseResponse=false, rejectSingle=false;
 const get=id=>page.locator('#'+id);
 const shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:resolve(process.env.SHOTS,name+'.png')});};
 page.setDefaultTimeout(8500);
 page.on('pageerror',error=>errors.push(error.message));
 page.on('dialog',d=>d.accept());
 await page.route('**/*',async route=>{
   const url=route.request().url();
   if (url.startsWith(base)) {
     const path=new URL(url).pathname.slice('/dataverse/'.length);
     const file=resolve(root,path+(path===''||path.endsWith('/')?'index.html':''));
     return existsSync(file)&&statSync(file).isFile()?route.fulfill({path:file}):route.abort();
   }
   if (!url.startsWith('https://script.google.com/')) return route.abort();
   const {action,args}=route.request().postDataJSON()||{};
   calls.push(action);
   let data={status,login:session,myProfile:{userId:'demo',fullName:'Demo'},listRecords:{records:[],next:null},
     iycfAccessTicket:'test',exchangeIycfTicket:{token:'iycf',expires:Date.now()+200000},
     trainingGateway:{ok:true,data:{role:'organizer',trainings:[],records:[]}}}[action];
   try {
     if (action==='saveRecord' && rejectSingle) {rejectSingle=false;return route.abort();}
     if (['clinicalBatch','saveRecord','clinicalQuality'].includes(action)) data=api[action](...args);
     if (action==='clinicalBatch' && args[3]==='submit' && loseResponse) {
       loseResponse=false;
       return route.abort();
     }
   } catch(e) {errors.push(e.stack);return route.abort();}
   await route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 try {
   await page.goto(base,{waitUntil:'domcontentloaded'});
   await page.waitForSelector('#login-form');
   await page.waitForFunction(()=>document.getElementById('login-status')?.textContent==='');
   await get('user-id').fill('demo');
   await get('password').fill('synthetic-password');
   await get('password').press('Enter');
   await get('register-collection').locator('> summary').click();
   await page.getByText('Emergency Unit',{exact:true}).click();
   await page.getByRole('button',{name:/Emergency Day Shift/}).click();
   await get('form-title').getByText(day).waitFor();
   assert.ok(!await get('save').isVisible());
   assert.ok(await get('save-next').isVisible());
   await get('bulk-tab').click();
   const cols=api.entryColumns(register);
   const tsv=rows=>[cols.map(f=>f.header).join('\t'),...rows.map(r=>cols.map(f=>r[f.id]||'').join('\t'))].join('\r\n');
   const valid=sample(register,1);
   await get('bulk-paste').fill(tsv([valid]).replace(day,'Emergency Night Shift'));
   await get('bulk-validate').click();
   assert.match(await get('bulk-message').innerText(),/Header mismatch/);
   const rows=[valid,{...valid,c8:'FC',c2:'2025-05-02'}, {...sample(register,2),c20:''},sample(register,3),sample(register,3),
     {...sample(register,4),c18:'98.6'},sample(register,5),{...sample(register,5),c3:'Mismatch'}];
   await get('bulk-paste').fill(tsv(rows));
   await get('bulk-validate').click();
   const waitReady=async()=>page.waitForFunction(()=>document.getElementById('bulk-submit').disabled===false);
   await waitReady();
   assert.match(await get('bulk-submit').innerText(),/2 ready/);
   await shot('preview');
   await page.setViewportSize({width:390,height:842});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await shot('mobile');
   await page.setViewportSize({width:1350,height:900});
   await page.locator('#bulk-filters .error').click();
   await get('bulk-preview').getByRole('button',{name:'Review row'}).click();
   await page.locator('#bulk-fields [name=c20]').fill('Checked');
   await page.getByRole('button',{name:'Apply & recheck'}).click();
   await waitReady();
   assert.match(await get('bulk-submit').innerText(),/3 ready/);
   await page.getByRole('button',{name:'Confirm values'}).click();
   await waitReady();
   assert.match(await get('bulk-submit').innerText(),/4 ready/);
   loseResponse=true;
   await get('bulk-submit').click();
   await page.waitForFunction(()=>document.getElementById('bulk-message').textContent.includes('Revalidate'));
   await get('bulk-validate').click();
   await page.waitForFunction(()=>document.getElementById('bulk-message').textContent.includes('4 of 8 saved'));
   assert.equal(sheets.get(day).rows.length,5);
   await get('single-tab').click();
   await get('serviceFacility').selectOption('Camp 4');
   await get('c2').fill('2025-03-05');
   await get('c3').fill('Demo test');
   await get('c4').fill('32');
   await get('c5').selectOption('Female');
   await get('c8').selectOption('NC');
   await get('c20').fill('Test entry');
   await get('c34').selectOption({index:1});
   const registrar=await get('c34').inputValue();
   await get('save-next').click();
   await get('next-receipt').waitFor();
   assert.match(await get('next-receipt').innerText(),/Record saved successfully/);
   assert.match(await get('next-receipt').innerText(),/Patient ID: PHD-.*Serial:.*Saved in/);
   assert.match(await get('next-receipt').innerText(),/Receipt ID: [0-9a-f-]{36}/);
   assert.equal(await get('next-receipt').getAttribute('role'),'status');
   await page.setViewportSize({width:390,height:842});
   assert.equal(await get('next-receipt').evaluate(el=>el.scrollWidth<=el.clientWidth),true);
   await get('next-receipt').scrollIntoViewIfNeeded();
   assert.ok(await get('next-receipt').evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}));
   await shot('save-next-confirmation-mobile');
   await page.setViewportSize({width:1350,height:900});
   assert.equal(await get('c3').inputValue(),'');
   assert.equal(await get('c34').inputValue(),registrar);
   assert.equal(await get('serviceFacility').inputValue(),'Camp 4');
   assert.equal(await get('c20').inputValue(),'');
   assert.equal(await get('patientId').inputValue(),'');
   await get('c2').fill('2025-03-06');
   await get('c3').fill('Unsaved synthetic visit');
   await get('c4').fill('32');
   await get('c5').selectOption('Female');
   await get('c8').selectOption('NC');
   await get('c20').fill('Synthetic entry');
   rejectSingle=true;
   await get('save-next').click();
   await page.waitForFunction(()=>document.getElementById('save-status').textContent.includes('Saving could not be confirmed'));
   assert.ok(!await get('next-receipt').isVisible());
   await get('save-error-banner').waitFor();
   assert.match(await get('save-error-banner').innerText(),/Save not confirmed/);
   assert.match(await get('save-error-banner').innerText(),/Retry this same form/);
   assert.equal(await get('save-error-banner').getAttribute('role'),'alert');
   assert.equal(await get('c3').inputValue(),'Unsaved synthetic visit');
   await page.setViewportSize({width:390,height:842});
   await get('save-error-banner').scrollIntoViewIfNeeded();
   assert.ok(await get('save-error-banner').evaluate(el=>el.scrollWidth<=el.clientWidth));
   await shot('save-not-confirmed-mobile');
   await page.setViewportSize({width:1350,height:900});
   await get('c3').fill('');
   await get('save-next').click();
   await get('save-error-banner').getByText('✕ Record not saved',{exact:true}).waitFor();
   await shot('record-not-saved');
   assert.equal(sheets.get(day).rows.length,6);
   await get('bulk-tab').click();
   await get('bulk-preview').waitFor();
   assert.equal(await page.evaluate(()=>Object.values(localStorage).some(s=>s.includes('Mismatch'))),false);
   await get('back').click();
   await get('open-quality').click();
   await get('report-from').fill('2025-01-01');
   await get('quality-filters').getByText('Refresh').click();
   await get('quality-report').locator('.visits strong').getByText('5').waitFor();
   assert.equal(await get('quality-report').locator('.unique strong').innerText(),'4');
   await shot('dashboard');
   await page.setViewportSize({width:375,height:760});
   await shot('dashboard-mobile');
   assert.ok(await get('clinical-dashboard').evaluate(el=>el.scrollWidth<=el.clientWidth));
   await page.keyboard.press('Escape');
   await page.setViewportSize({width:1200,height:850});
   await page.getByRole('button',{name:/Emergency Day Shift/}).click();
   await get('bulk-tab').click();
   await get('bulk-reset').click();
   await get('bulk-paste').waitFor();
   const input=Array.from({length:500},(_,i)=>sample(register,50+i));
   input[2].c20='"Line one\nLine two with ""quotes"" and a\ttab"';
   await get('bulk-paste').fill(tsv(input));
   await get('bulk-validate').click();
   await waitReady();
   assert.match(await get('bulk-submit').innerText(),/500 ready/);
   await get('bulk-submit').click();
   await page.waitForFunction(()=>document.getElementById('bulk-message').textContent.includes('500 of 500 saved'),{},{timeout:25000});
   assert.equal(sheets.get(day).rows.length,506);
   assert.ok(sheets.get(day).rows.some(r=>r.includes('Line one\nLine two with "quotes" and a\ttab')));
   assert.match(await get('entry-timing-summary').textContent(),/500 confirmed/);
   await get('bulk-reset').click();
   await get('bulk-paste').waitFor();
   const all=await page.evaluate(async()=>{
     const tests=[];
     for(const reg of schema.registers) {
       await renderRegister(reg,false);
       const nextOnly=document.getElementById('save').hidden&&!document.getElementById('save-next').hidden;
       document.getElementById('bulk-tab').click();
       tests.push({nextOnly,tab:reg.tab,count:entryColumns(reg).length,href:document.getElementById('entry-template').href,
        visible:!document.getElementById('bulk-panel').hidden});
     }
     return tests;
   });
   assert.equal(all.length,47);
   for(const test of all) assert.ok(test.nextOnly&&test.visible&&test.href.endsWith('.xlsx')&&test.count>10);
   // All clinical labels and dropdown choices use display expansions only.
   await page.evaluate(async()=>renderRegister(schema.registers.find(r=>r.tab==='NCD'),false));
   assert.ok(await page.locator('#form-fields label').filter({hasText:'CVD (Cardiovascular Disease)'}).count()>0);
   assert.ok(await page.locator('option').filter({hasText:'COPD (Chronic Obstructive Pulmonary Disease)'}).count()>0);
   // Lab actual online form: dependent fields and server-issued monthly serial.
   const lab=schema.registers.find(r=>r.department==='lab');
   await page.evaluate(async()=>renderRegister(schema.registers.find(r=>r.department==='lab'),false));
   await get('c2').fill('2025-05-01');await get('dob').fill('1995-04-21');
   assert.equal(await get('labExactAge').inputValue(),'360 months 10 days');
   assert.equal(await get('reportingMonth').inputValue(),'2025-05');
   assert.equal(await get('labMonthlySerial').inputValue(),'');assert.ok(await get('labMonthlySerial').evaluate(e=>e.readOnly));
   await get('labComponent').selectOption('Other');assert.ok(await get('labOtherComponent').isVisible());
   await get('labComponent').selectOption('Whole blood');assert.equal(await get('labOtherComponent').isVisible(),false);
   await get('labBagGroup').selectOption('O+ (O positive)');await get('labPatientGroup').selectOption('A+ (A positive)');
   assert.equal(await get('labCompatibility').inputValue(),'','No compatibility result inferred from groups');
   const labSample={...sample(lab,8100),dob:'1995-04-21',c5:'Female'};
   await page.evaluate(raw=>{for(const [id,value] of Object.entries(raw)){const c=form.elements.namedItem(id);if(c)c.value=value;}refresh();},labSample);
   await get('save-next').click();await page.waitForFunction(()=>document.getElementById('next-receipt').textContent.includes('Monthly serial: 1'));
   // EPI online branch, age, month and mutually exclusive status fields.
   await page.evaluate(async()=>renderRegister(schema.registers.find(r=>r.department==='epi'),false));
   await get('c2').fill('2025-05-01');await get('epiBeneficiary').selectOption('Child Immunization');
   await get('dob').fill('2024-04-28');await get('epiScope').selectOption('Current service only');
   await get('epiMode').selectOption('Mark received doses only (unselected = not received)');
   await get('epiBcg').selectOption('1');assert.equal(await get('epiReceived').inputValue(),'1');
   assert.equal(await get('epiNotReceived').inputValue(),'14');assert.equal(await get('epiChildAge').inputValue(),'12 months 3 days');
   assert.equal(await get('epiTd1').isVisible(),false);assert.equal(await get('reportingMonth').inputValue(),'2025-05');
   await get('epiBeneficiary').selectOption('Adolescents PLW 15–49 Years');assert.equal(await get('epiBcg').isVisible(),false);assert.equal(await get('epiTd1').isVisible(),true);
   // WHO risk calculations in the actual online NCD entry interface.
   await page.evaluate(async()=>renderRegister(schema.registers.find(r=>r.tab==='NCD'),false));
   await get('c2').fill('2025-05-01');await get('c4').fill('60');await get('c5').selectOption('Male');await get('c15').fill('160/90');
   await get('cvdMethod').selectOption('WHO South Asia 2019 both');
   await get('cvdEstablished').selectOption('No');await get('cvdSmoking').selectOption('Yes');
   await get('c43').fill('81');await get('c44').fill('180');await get('cvdDiabetes').selectOption('Yes');await get('cvdCholesterol').fill('6');
   assert.equal(await get('c27').inputValue(),'35');assert.equal(await get('c28').inputValue(),'21');assert.ok(await get('c27').evaluate(e=>e.readOnly));
   await get('cvdEstablished').selectOption('Yes');assert.equal(await get('c27').inputValue(),'');assert.equal(await get('c28').inputValue(),'');
   // Open the actual IPD branch and test conditional calculations in the online form.
   await page.evaluate(()=>goToRegisters());
   if(!await get('register-collection').evaluate(el=>el.open))await get('register-collection').locator('> summary').click();
   if(!await page.getByRole('button',{name:/IPD \(Inpatient Department\) Admission Register/}).isVisible())await page.locator('#cards').getByText('IPD (Inpatient Department)',{exact:true}).click();
   await page.getByRole('button',{name:/IPD \(Inpatient Department\) Admission Register/}).click();
   await get('form-title').getByText('CR-024 · IPD (Inpatient Department) Admission Register',{exact:true}).waitFor();
   await get('c2').fill('2025-05-01');await get('c4').fill('30');await get('c5').selectOption('Male');
   assert.equal(await get('ipdAgeCategory').inputValue(),'20-50Y');assert.equal(await get('ipdAge18Plus').inputValue(),'1');
   await get('ipdExitRecorded').selectOption('Yes');await get('ipdExitDate').fill('2025-05-03');await get('ipdExitReason').selectOption('Discharged');
   assert.equal(await get('ipdLengthStay').inputValue(),'2');assert.ok(await get('ipdLengthStay').evaluate(e=>e.readOnly));
   await get('ipdExitRecorded').selectOption('No');assert.equal(await get('ipdExitDate').isVisible(),false);
   assert.equal(await get('ipdLengthStay').inputValue(),'');
   // SRH maternity dating on actual online form and isolated GBV UI.
   await page.evaluate(async()=>renderRegister(schema.registers.find(r=>r.tab==='SRH ANC'),false));
   await get('c2').fill('2025-05-01');await get('srhDateMethod').selectOption('Recorded LMP');await get('srhLmp').fill('2025-01-01');
   assert.equal(await get('srhGestationWeeks').inputValue(),'17');assert.equal(await get('srhEddEstimate').inputValue(),'2025-10-08');assert.ok(await get('srhGestationWeeks').evaluate(e=>e.readOnly));
   await page.evaluate(async()=>renderRegister(schema.registers.find(r=>r.sensitive),false));
   assert.equal(await get('patient-lookup').isVisible(),false);assert.equal(await get('dob').count(),0);assert.equal(await get('c7').count(),0);assert.ok(await get('patient-search').isDisabled());
   // The existing edit flow retains its distinct Save changes control.
   await page.evaluate(async()=>renderRegister(schema.registers[0],false,{direct:true,values:{},id:'test-edit'}));
   assert.ok(await get('save').isVisible());
   assert.equal(await get('save').innerText(),'Save changes');
   assert.ok(!await get('save-next').isVisible());
   // Reopen a real IYCF register and exercise refresh with the central session.
   await page.evaluate(()=>goToRegisters());
   const iycf = schema.registers.find(r=>r.department==='iycf');
   if (!await get('register-collection').evaluate(el=>el.open)) await get('register-collection').locator('> summary').click();
   if (!await page.locator('#cards').getByText('IYCF-E (Infant and Young Child Feeding in Emergencies)',{exact:true}).isVisible()) await page.locator('#cards').getByText('OPD (Outpatient Department)',{exact:true}).click();
   if (!await page.getByRole('button').filter({has:page.getByText(iycf.formNumber+' · '+(iycf.displayTitle||iycf.title),{exact:true})}).isVisible()) await page.locator('#cards').getByText('IYCF-E (Infant and Young Child Feeding in Emergencies)',{exact:true}).click();
   await page.getByRole('button').filter({has:page.getByText(iycf.formNumber+' · '+(iycf.displayTitle||iycf.title),{exact:true})}).click();
   await get('form-title').getByText(iycf.formNumber+' · '+(iycf.displayTitle||iycf.title),{exact:true}).waitFor();
   if(iycf.tab==='IYCF - Pregnant Women'){
     await get('c2').fill('2025-05-01');
     assert.equal(await get('reportingMonth').inputValue(),'2025-05');
     assert.ok(await get('reportingMonth').evaluate(e=>e.readOnly));
     await get('pregnancyWeeks').fill('20');
     assert.match(await get('pregnancy-timing-note').textContent(),/2025-09-12 to 2025-09-18/);
     await get('expectedDelivery').fill('2025-09-16');
     assert.equal(await get('pregnancyWeeks').inputValue(),'20');
     assert.ok(await get('pregnancyWeeks').evaluate(e=>e.readOnly));
     assert.match(await get('pregnancy-timing-note').textContent(),/20 weeks 2 days/);
     await get('c2').fill('2025-05-08');assert.equal(await get('pregnancyWeeks').inputValue(),'21');
     await get('expectedDelivery').fill('');assert.equal(await get('pregnancyWeeks').inputValue(),'');
   }
   await page.reload({waitUntil:'domcontentloaded'});
   await get('form-title').getByText(iycf.formNumber+' · '+(iycf.displayTitle||iycf.title),{exact:true}).waitFor();
   assert.equal(await get('workspace').isVisible(),true);
   await get('open-records').click();
   await page.waitForFunction(()=>document.getElementById('records-status').textContent!=='Loading…');
   assert.ok(calls.includes('listRecords'));
   assert.ok(!calls.includes('iycfAccessTicket')&&!calls.includes('exchangeIycfTicket'));
   assert.deepEqual(errors,[]);
   console.log('PASS desktop/mobile paste, wrong register, correction, warning, lost response, encrypted draft, Save & Next and dashboard.',calls);
 } catch(e) {
   console.error(e,errors,calls,(await page.locator('body').innerText()).slice(0,1100));
   await shot('error');process.exitCode=1;
 } finally{await browser.close();}
})();
