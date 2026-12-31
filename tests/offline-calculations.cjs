const {chromium}=require('playwright');const assert=require('node:assert/strict');const fs=require('node:fs');const os=require('node:os');const path=require('node:path');const {pathToFileURL}=require('node:url');const fflate=require('../media/vendor/fflate.js');
(async()=>{
  const {schema,sample,fixture}=await import('./clinical-fixture.mjs');const {api}=fixture();
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offline-calcs-'));
  const ctx=await chromium.launchPersistentContext(path.join(dir,'profile'),{executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox'],acceptDownloads:true});
  const page=ctx.pages()[0]||await ctx.newPage(), errors=[],network=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});page.on('dialog',d=>d.accept());
  const el=id=>page.locator('#field-'+id), fill=(id,value)=>el(id).fill(String(value));
  const expect=async(id,value)=>assert.equal(await el(id).inputValue(),String(value),id);
  const pass='Synthetic-calculation-test-123', service='2025-05-01', later='2025-06-01';
  async function setup(r){
    await page.goto(pathToFileURL(path.join(__dirname,'..',r.offlineTemplate)).href);
    await page.getByLabel('Passphrase',{exact:true}).fill(pass);await page.getByLabel('Repeat passphrase').fill(pass);await page.getByRole('button',{name:'Set passphrase & open'}).click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('ready'));
  }
  try{
    for(const r of schema.registers){
      await setup(r);
      if(r.sensitive){
        assert.equal(await el('dob').count(),0);assert.equal(await el('c7').count(),0);
        const coded=sample(r,1234);await page.evaluate(raw=>{for(const [id,value] of Object.entries(raw)){const e=document.getElementById('field-'+id);if(e)e.value=value;}document.querySelector('#fields input').dispatchEvent(new Event('input',{bubbles:true}));},coded);
        await fill('c2','2025-05-04');await fill('srhGConsultTime','10:00');await fill('srhGIncidentDate','2025-05-01');await fill('srhGIncidentTime','10:00');await fill('srhGRape','Yes');await fill('srhGSexual','Yes');
        await expect('srhGHours','72');await expect('srhGTimeBand','Within 72 hours');await expect('srhGRape72Code','72');
        await fill('c3','01234567890');await page.locator('#save').click();assert.match(await page.locator('#status').textContent(),/non-identifying client code/);
        await fill('c3','GBV-SYNTH-1234');await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Record saved locally successfully'));
        console.log('PASS coded GBV privacy and elapsed hour calculation');continue;
      }

      const fields=r.groups.flatMap(g=>g.fields), age=fields.find(x=>x.id===r.ageField), unit=age.ageUnit||'years', n=unit==='months'?Math.max(age.min,1):30, date=api.birthFromAge(String(n),service,unit);
      // Date of service not yet entered: age uses the current Bangladesh date.
      const current=await page.evaluate(()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Dhaka'}).format(new Date()));
      await fill(age.id,n);await expect('dob',api.birthFromAge(String(n),current,unit));assert.match(await page.locator('#dob-hint').textContent(),/Estimated from age/);
      await fill(r.serviceDateField,service);await expect('dob',date);
      const reported=unit==='years'?'1995-04-15':date;
      await fill('dob',reported);await expect(age.id,api.ageFromBirth(reported,service,unit));assert.equal(await el(age.id).getAttribute('readonly'),'');assert.match(await page.locator('#dob-hint').textContent(),/Reported date/);
      await fill(r.serviceDateField,later);await expect(age.id,api.ageFromBirth(reported,later,unit));
      await fill(r.serviceDateField,service);
      if(!age.ageUnit){
        await el(age.id+'unit').selectOption('months');await expect(age.id,api.ageFromBirth(reported,service,'months'));
        await el(age.id+'unit').selectOption('years');await expect(age.id,n);
      }
      if(fields.some(f=>f.id==='ageInMonthsAndDays')){await expect('ageInMonthsAndDays',n+' months 0 days');}
      if(fields.some(f=>f.id==='reportingMonth'))await expect('reportingMonth','2025-05');
      if(fields.some(f=>f.id==='beneficiaryAgeCategory')){
        await expect('beneficiaryAgeCategory','20-50Y');await expect('c5','Female');
        await fill('pregnancyWeeks',20);assert.match(await page.locator('#pregnancy-timing-note').textContent(),/2025-09-12 to 2025-09-18/);await expect('expectedDelivery','');
        await fill('expectedDelivery','2025-09-16');await expect('pregnancyWeeks',20);assert.match(await page.locator('#pregnancy-timing-note').textContent(),/20 weeks 2 days/);assert.equal(await el('pregnancyWeeks').getAttribute('readonly'),'');
        await fill(r.serviceDateField,'2025-05-08');await expect('pregnancyWeeks',21);await expect('reportingMonth','2025-05');
        await fill('expectedDelivery','');await expect('pregnancyWeeks','');assert.equal(await el('pregnancyWeeks').getAttribute('readonly'),null);
        await fill(r.serviceDateField,service);
      }
      if(r.department==='emergency')await expect('emergencyAgeBand','20–50 years');
      if(r.tab==='NCD'){await fill('c43',72);await fill('c44',180);await expect('c45','22.2');await fill('c44',0);await expect('c45','');}
      if(fields.some(f=>f.id==='caregiverAgeCategory')){await fill('caregiverAge',25);await expect('caregiverAgeCategory','20-50Y');await expect('caregiverGender','Female');}
      if(fields.some(f=>f.id==='childMuacStatus')){await fill('childMuac',11);await expect('childMuacStatus','Severe Acute Malnutrition (SAM)');await fill('childMuac',12);await expect('childMuacStatus','Moderate Acute Malnutrition (MAM)');}
      if(fields.some(f=>f.id==='maternalNutrition'&&f.calculation==='maternalMuac')){await fill('maternalMuac',20);await expect('maternalNutrition','Severe Acute Malnutrition (SAM)');await fill('maternalMuac',24);await expect('maternalNutrition','Normal Nutritional Status');}
      if(fields.some(f=>f.id==='childWhz')){
        const measure=n<24?{kg:n<=6?5:8,cm:n<=6?58:70,position:'length'}:{kg:12,cm:85,position:'height'};
        await fill('c5','Girl');await fill('childHeight',measure.cm);await fill('childWeight',measure.kg);await fill('oedema','No');await el('measurementPosition').selectOption(measure.position);
        const score=api.childWhz(measure.kg,measure.cm,'Girl',n,measure.position);assert(score!==null&&Math.abs(score)<=5);
        await expect('childWhz',api.childWhzStatus(score));assert.match(await page.locator('#child-whz-note').textContent(),new RegExp('Z '+score.toFixed(2)));assert.equal(await el('childWhz').getAttribute('readonly'),'');
        await fill('oedema','+');await expect('childWhz','');assert.match(await page.locator('#child-whz-note').textContent(),/unavailable/);assert.equal(await el('childWhz').getAttribute('readonly'),null);
      }
      await page.locator('#use-age').click();assert.equal(await el(age.id).getAttribute('readonly'),null);await expect('dob',date);assert.match(await page.locator('#dob-hint').textContent(),/Estimated from age/);
      if(fields.some(f=>f.id==='ageInMonthsAndDays'))await expect('ageInMonthsAndDays','');
      await page.locator('#clear').click();await expect(age.id,'');await expect('dob','');
      // Existing persisted and export schema remains unchanged; new source is not falsely reported.
      if(r.tab==='OPD'){
        const synthetic=sample(r,1234);await page.evaluate(raw=>{for(const [id,value] of Object.entries(raw)){const e=document.getElementById('field-'+id);if(e)e.value=value;}document.querySelector('#field-'+Object.keys(raw)[0]).dispatchEvent(new Event('input',{bubbles:true}));},synthetic);
        await expect('dob','1995-05-01');await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Record saved locally successfully'));
        await page.getByRole('button',{name:'Edit',exact:true}).click();await expect('dob','1995-05-01');assert.match(await page.locator('#dob-hint').textContent(),/Estimated from age/);
        const dlPromise=page.waitForEvent('download');await page.locator('#download').click();const dl=await dlPromise, out=path.join(dir,'estimated.xlsx');await dl.saveAs(out);
        const xml=fflate.strFromU8(fflate.unzipSync(fs.readFileSync(out))['xl/worksheets/sheet1.xml']);const cols=api.entryColumns(r);const idx=cols.findIndex(f=>f.id==='dob');const letter=i=>(i>=26?letter(Math.floor(i/26)-1):'')+String.fromCharCode(65+i%26);assert(!xml.match(new RegExp('<c r="'+letter(idx)+'2"')),'Estimated DOB must not be exported as reported');
        await fill('dob','1995-04-15');await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Record saved locally successfully'));
        await page.getByRole('button',{name:'Edit',exact:true}).click();await expect('dob','1995-04-15');assert.match(await page.locator('#dob-hint').textContent(),/Reported date/);
        const actualPromise=page.waitForEvent('download');await page.locator('#download').click();const actual=await actualPromise, out2=path.join(dir,'actual.xlsx');await actual.saveAs(out2);const xml2=fflate.strFromU8(fflate.unzipSync(fs.readFileSync(out2))['xl/worksheets/sheet1.xml']);assert(xml2.match(new RegExp('<c r="'+letter(idx)+'2"')),'Reported DOB should export');
      }
      if(['OPD','NCD','Hep-C','Emergency Day Shift','Emergency Night Shift'].includes(r.tab)){
        await page.locator('#clear').click();await fill(r.serviceDateField,service);if(!age.ageUnit)await el(age.id+'unit').selectOption('years');await fill(age.id,60);await fill('c5','Male');
        const bp=r.tab==='Hep-C'?'c13':'c15';
        await fill(bp,'160/90');
        const mode=r.tab==='NCD'?'WHO South Asia 2019 both':'WHO South Asia 2019 non-lab';
        await fill('cvdMethod',mode);await fill('cvdEstablished','No');await fill('cvdSmoking','Yes');
        await fill(r.tab==='NCD'?'c43':'cvdWeightKg','81');await fill(r.tab==='NCD'?'c44':'cvdHeightCm','180');
        const output=r.tab==='OPD'?'c29':r.tab==='NCD'?'c28':r.tab==='Hep-C'?'c20':'emergencyCvdRisk';
        if(r.tab==='NCD'){await fill('cvdDiabetes','Yes');await fill('cvdCholesterol','6');await expect('c27','35');}
        await expect(output,'21');assert.equal(await el(output).getAttribute('readonly'),'');assert.match(await page.locator('#cvd-chart-note').textContent(),/21%/);
        await fill('cvdEstablished','Yes');await expect(output,'');assert.match(await page.locator('#cvd-chart-note').textContent(),/established CVD/);
        await fill('cvdMethod','Not assessed');await expect(output,'');
      }
      if(r.department==='ipd'){
        await page.locator('#clear').click();
        const synthetic=sample(r,4321);
        await page.evaluate(raw=>{for(const [id,value] of Object.entries(raw)){const e=document.getElementById('field-'+id);if(e)e.value=value;}document.querySelector('#field-'+Object.keys(raw)[0]).dispatchEvent(new Event('input',{bubbles:true}));},synthetic);
        if(r.ipdKind==='admission'){
          await expect('ipdAgeCategory','20-50Y');await expect('ipdAge18Plus','1');await expect('ipdNewFlag','1');
          await fill('ipdMuacValue','12.5');await fill('ipdMuacUnit','cm');await expect('ipdMuacMm','125');
          await fill('ipdExitRecorded','Yes');await fill('ipdExitDate','2025-05-03');await fill('ipdExitReason','Discharged');await expect('ipdLengthStay','2');
          await fill('ipdExitRecorded','No');await expect('ipdLengthStay','');
          await fill('ipdExitRecorded','Yes');await fill('ipdExitDate','2025-05-03');await fill('ipdExitReason','Discharged');await expect('ipdLengthStay','2');
          await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Record saved locally successfully'));
          const dlPromise=page.waitForEvent('download');await page.locator('#download').click();const dl=await dlPromise,out=path.join(dir,'ipd-admission.xlsx');await dl.saveAs(out);
          const w=fflate.unzipSync(fs.readFileSync(out));assert(fflate.strFromU8(w['xl/worksheets/sheet1.xml']).includes('DEMO-0004321'));
        }else if(r.ipdKind==='observation'){
          await fill('ipdObservationInTime','23:30');await fill('ipdObservationComplete','Yes');await fill('ipdObservationOutDate','2025-05-02');await fill('ipdObservationOutTime','01:00');await expect('ipdObservationMinutes','90');
          await fill('ipdObservationOutDate','2025-05-01');await expect('ipdObservationMinutes','');await page.locator('#save').click();assert.match(await page.locator('#status').textContent(),/Observation end must be on or after/);
        }else if(r.ipdKind==='referral-out'){
          await fill('ipdSourceDepartment','IPD');await page.locator('#save').click();assert.match(await page.locator('#status').textContent(),/Link the existing IPD admission serial/);
        }else if(r.ipdKind==='ecg'){
          await fill('ipdEcgDepartment','IPD');await page.locator('#save').click();assert.match(await page.locator('#status').textContent(),/Link the existing IPD admission serial/);
        }else if(r.ipdKind==='referral-in'){
          await fill('ipdFormAvailable','Yes');await page.locator('#save').click();assert.match(await page.locator('#status').textContent(),/Referral form number/);
        }
      }
      if(r.srh){
        await page.locator('#clear').click();const synthetic=sample(r,9876);
        await page.evaluate(raw=>{for(const [id,value] of Object.entries(raw)){const e=document.getElementById('field-'+id);if(e)e.value=value;}document.querySelector('#fields input').dispatchEvent(new Event('input',{bubbles:true}));},synthetic);
        if(r.srhKind==='anc'){
          await fill('srhDateMethod','Recorded LMP');await fill('srhLmp','2025-01-01');await expect('srhGestationWeeks','17');await expect('srhEddEstimate','2025-10-08');assert.equal(await el('srhGestationWeeks').getAttribute('readonly'),'');
          await fill('srhDateMethod','Reported completed weeks');await expect('srhGestationWeeks','');await fill('srhGestationWeeks','20');assert.match(await el('srhEddRange').inputValue(),/2025-09/);
        }else if(r.srhKind==='pnc'){
          await fill('c2','2025-05-04');await fill('srhDeliveryKnown','Yes');await fill('srhDeliveryDate','2025-05-01');await expect('srhPostpartumDays','3');
        }else if(r.srhKind==='delivery'){
          await fill('srhBirthOutcome','Livebirth (twins)');await expect('srhLiveBirths','2');assert.equal(await el('srhBaby2Weight').isVisible(),true);
          await fill('srhBirthOutcome','Livebirth (single)');await expect('srhLiveBirths','1');assert.equal(await el('srhBaby2Weight').isVisible(),false);
        }else if(r.srhKind==='post-op'){
          await fill('srhOtStartDate','2025-05-01');await fill('srhOtStartTime','23:30');await fill('srhOtEndDate','2025-05-02');await fill('srhOtEndTime','01:00');await expect('srhOtMinutes','90');
        }
      }
      if(r.tab==='Lab Blood Transfusion Issue'){
        await page.locator('#clear').click();const synthetic={...sample(r,8100),dob:'1995-04-21',c5:'Female'};
        await page.evaluate(raw=>{for(const [id,value] of Object.entries(raw)){const e=document.getElementById('field-'+id);if(e)e.value=value;}document.querySelector('#fields input').dispatchEvent(new Event('input',{bubbles:true}));},synthetic);
        // DOB mode is only set by direct input; make the reported DOB explicit.
        await fill('dob','1995-04-21');await expect('labExactAge','360 months 10 days');await expect('reportingMonth','2025-05');await expect('labMonthlySerial','');
        await fill('labComponent','Other');assert.ok(await el('labOtherComponent').isVisible());await fill('labComponent','Whole blood');assert.equal(await el('labOtherComponent').isVisible(),false);
        await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Record saved locally successfully'));
        await page.evaluate(raw=>{for(const [id,value] of Object.entries(raw)){const e=document.getElementById('field-'+id);if(e)e.value=value;}document.querySelector('#fields input').dispatchEvent(new Event('input',{bubbles:true}));},{...synthetic,c2:'2025-05-02'});
        await page.locator('#save').click();assert.match(await page.locator('#status').textContent(),/already has an issue/);
      }
      if(r.department==='epi'){
        await page.locator('#clear').click();await fill('c2','2025-05-01');await fill('epiBeneficiary','Child Immunization');await fill('dob','2024-04-28');
        await fill('epiScope','Current service only');await fill('epiMode','Mark received doses only (unselected = not received)');await fill('epiBcg','1');await expect('epiChildAge','12 months 3 days');await expect('epiReceived','1');await expect('epiNotReceived','14');assert.equal(await el('epiTd1').isVisible(),false);
        await fill('epiBeneficiary','Adolescents PLW 15–49 Years');assert.equal(await el('epiBcg').isVisible(),false);assert.equal(await el('epiTd1').isVisible(),true);
      }
      console.log('PASS',r.tab);
    }
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);console.log('PASS',schema.registers.length,'registers with routine and coded GBV DOB/age, dependent calculations, measured WHZ, source preservation and zero network');
  }finally{await ctx.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
