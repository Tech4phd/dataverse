// Exercise the real rendered controls. All documents and API responses are local fixtures.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const inspect=require('./form-layout-geometry.cjs');
const root=path.resolve(__dirname,'..'),base='https://tech4phd.github.io/dataverse/';

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:320,height:680},reducedMotion:'reduce'});
 const errors=[],saved=[],responses=[];
 const long='Community health services and programme monitoring in the southern region';
 const definition={title:'Synthetic survey',description:'',fields:[
   {id:'q1',label:'Programme',type:'select',required:true,options:[long,'Outreach']},
   {id:'q2',label:'Explain the selection',type:'text',required:true,rule:{source:'q1',value:long,operator:'is'}}
 ]};
 const person={id:'PHD-S-0001',name:'Example',status:'Current',designation:'Nurse',location:'Camp 21',award:long};
 const el=id=>page.locator('#'+id);
 page.on('pageerror',err=>errors.push(err.message));
 await page.route('**/*',route=>{
   const url=route.request().url();
   if(url.startsWith(base)){
     const rel=new URL(url).pathname.slice('/dataverse/'.length);
     const file=path.join(root,rel+(rel.endsWith('/')?'index.html':''));
     return fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.abort();
   }
   if(!url.startsWith('https://script.google.com/'))return route.abort();
   const {action,args}=route.request().postDataJSON();
   let data;
   if(action==='customForm')data={definition};
   if(action==='submitCustomForm'){responses.push(args[2]);data={id:'TEST-RECEIPT'};}
   if(action==='staffDirectory'&&args[1]==='list')data={canEdit:true,employmentFields:true,rows:[person]};
   if(action==='staffDirectory'&&args[1]==='save'){
     saved.push(args[2].changes);
     data={record:{...args[2].changes,id:'PHD-S-0002'}};
   }
   return route.fulfill({json:{ok:true,data},headers:{'Access-Control-Allow-Origin':'*'}});
 });
 try{
   await page.goto(base+'forms/#form='+'12345678-1234-1234-1234-123456789012'.repeat(2));
   await el('enterParticipantForm').click();
   const questions=el('customResponseQuestions'),search=questions.locator('input[type=search]');
   const choice=questions.locator('select'),extra=questions.locator('[name=q2]');
   assert.ok(await extra.isHidden());
   await search.fill('health south');
   await search.press('ArrowDown');await page.keyboard.press('Enter');
   assert.equal(await choice.inputValue(),long);
   assert.ok(await extra.isVisible());
   assert.deepEqual(await page.evaluate(inspect,'#customResponse'),[]);
   if(await page.evaluate(()=>CSS.supports('appearance:base-select'))){
     const height=await choice.evaluate(s=>s.clientHeight);
     await choice.selectOption('Outreach');
     assert.ok(height>await choice.evaluate(s=>s.clientHeight),'Long selection wraps within the field');
     await choice.selectOption(long);
   }
   await extra.fill('Hidden value must stay private');
   await choice.selectOption('Outreach');
   assert.ok(await extra.isDisabled());
   await search.fill('no matching answer');await search.press('Enter');
   assert.equal(responses.length,0);
   await el('customResponseForm').locator('button[type=submit]').click();
   await el('customReceipt').waitFor();
   assert.deepEqual(responses,[{q1:'Outreach'}]);
   console.log('PASS public form entrance, long answer, conditional requirement and submission');

   await page.evaluate(()=>sessionStorage.setItem('phd.dataverse.staff-session',JSON.stringify({token:'test',expires:Date.now()+600000})));
   await page.goto(base+'staff/');
   assert.ok(await page.evaluate(()=>filterText('মিনা')!==filterText('মনা')&&isCoxCity('কক্সবাজার')&&filterText('José')===filterText('Jose')));
   await el('enrol').click();await el('staff-form-enter').click();
   const fields=el('fields'),pickers=fields.locator('.staff-choice-field');
   await fields.locator('[name=name]').fill('Synthetic user');
   await pickers.nth(0).locator('input[type=search]').fill('nu');
   await pickers.nth(0).locator('.search-matches button').first().press('Escape');
   assert.ok(await el('detail').isVisible());
   await pickers.nth(0).locator('input[type=search]').fill('nu');
   await pickers.nth(0).locator('.search-matches button').first().click();
   await pickers.nth(1).locator('select').selectOption('other');
   await pickers.nth(1).locator('input[type=text]').fill('Project office');
   await pickers.nth(2).locator('input[type=search]').fill('sou');
   await pickers.nth(2).locator('.search-matches button').first().click();
   assert.deepEqual(await page.evaluate(inspect,'#detail'),[]);
   await el('save').click();await el('detail').waitFor({state:'hidden'});
   assert.equal(saved.length,1);
   assert.equal(saved[0].designation,'Nurse');assert.equal(saved[0].location,'Project office');assert.equal(saved[0].award,long);
   console.log('PASS staff keyboard, Other, long programme choice and save');

   await page.goto(base+'training-tracker/?demo=1');
   await el('openDashboard').click();
   await el('dashboard').waitFor();
   await page.evaluate(()=>{state.records[0].name='মিনা';state.records[1].name='মনা';dashboard();});
   await el('trainingRecords').locator('summary').click();
   await el('trainingRecords').locator('.training-facet-button').nth(2).click();
   await el('training-facet-search').fill('মিনা');
   assert.deepEqual(await el('training-facet-options').locator('label').allTextContents(),['মিনা · Staff']);
   await el('training-facet-cancel').click();
   console.log('PASS staff and training filters preserve Bengali vowel signs');
   await page.goto(base+'training-tracker/?demo=1');
   await el('openInvitations').click();
   await el('invitationBatchSearch').fill('2026-01');
   await el('invitationBatchMatches').locator('button').first().click();
   assert.equal(await el('invitationBatch').inputValue(),'batch-01');
   await el('generateInvitationSubmit').click();await el('inviteResult').waitFor();
   const link=await el('inviteLink').inputValue();
   await el('invitationBatch').selectOption('batch-02');
   assert.ok(await el('inviteResult').isHidden());
   assert.equal(await el('inviteLink').inputValue(),'');
   assert.equal(await el('downloadQr').getAttribute('href'),null);
   await page.goto(link);await el('enterParticipantForm').click();
   await el('kind').selectOption('Staff');
   await el('nameSearch').fill('Demo');
   await el('nameMatches').locator('button').first().click();
   assert.equal(await el('camp').inputValue(),'Camp 21');
   assert.equal(await el('roleSearch').inputValue(),'Health Officer');
   await el('confirm').check();
   await el('nameSearch').fill('New person');
   assert.equal(await el('roleSearch').inputValue(),'');
   assert.equal(await el('camp').inputValue(),'');
   assert.ok(!await el('confirm').isChecked());
   await el('camp').selectOption('Camp 4');
   await el('nameSearch').fill('Demo');
   await el('nameMatches').locator('button').first().click();
   assert.equal(await el('camp').inputValue(),'Camp 4');
   await el('participantEmail').fill('demo@example.invalid');
   await el('confirm').check();await el('submit').click();await el('submissionDialog').waitFor();
   console.log('PASS batch search, QR reset, participant changes, camp override and training submission');
   assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
