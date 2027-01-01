// Isolated Chromium UI fixture using synthetic data and no network.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox'],headless:true});
 const p=await browser.newPage({viewport:{width:1280,height:800}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',route=>route.abort());
 try {
   await p.setContent('<style>'+fs.readFileSync(path.join(root,'src/live-audit.css'),'utf8')+'</style><button id="open-live-audit">Audit</button><form id="record-form"><input id="note"></form><div id="bulk-panel" hidden></div>'+fs.readFileSync(path.join(root,'src/views/live-audit.html'),'utf8'));
   await p.evaluate(()=>{
     window.byId=id=>document.getElementById(id);
     window.node=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
     window.operator={token:'synthetic',expires:Date.now()+60000,canManageRecords:true,permissions:{TEST:{write:true}}};
     window.currentSection='workspace';window.active={tab:'TEST'};window.saving=false;window.fieldsFor=()=>[{id:'note'}];
     window.calls=[];
     const receipt='12345678-1234-1234-1234-123456789abc';
     window.callBackend=async (action,...args)=>{
       window.calls.push([action,...args]);
       if(action==='livePresenceList')return {asOf:new Date().toISOString(),rows:[{userId:'test-user',loginId:'current-login',name:'Synthetic User',role:'staff',area:'Clinical register',register:'Test register',field:'Notes',activity:'working',lastSeen:new Date().toISOString()}]};
       if(action==='liveAuditEvents')return {initialized:true,next:null,rows:[
         {at:new Date().toISOString(),userId:'test-user',action:'record edited',tab:'TEST',register:'Test register',count:1,receipts:[receipt],fields:['Notes'],restricted:false,target:''},
         {at:new Date().toISOString(),userId:'test-user',action:'record saved',tab:'GBV',register:'Restricted',count:1,receipts:[],fields:[],restricted:true,target:''}
       ]};
       if(action==='liveAuditRecordDetail')return {asOf:new Date().toISOString(),fields:[{label:'Notes',value:'Saved synthetic text'}],current:true};
       return {accepted:true};
     };
     window.callRegisterBackend=async ()=>({fields:[{label:'Notes',count:1,changes:[{editor:'test-user',at:new Date().toISOString(),before:'old synthetic',after:'new synthetic'}]}]});
   });
   await p.addScriptTag({content:fs.readFileSync(path.join(root,'src/abbreviations.js'),'utf8')});
   await p.addScriptTag({content:fs.readFileSync(path.join(root,'src/live-audit.js'),'utf8')});
   await p.locator('#note').fill('UNSAVED SECRET');
   await p.waitForFunction(()=>window.calls.some(c=>c[0]==='livePresence'),null,{timeout:5000});
   const first=await p.evaluate(()=>window.calls.find(c=>c[0]==='livePresence'));
   assert.equal(first[2].field,'note');assert(!JSON.stringify(first).includes('UNSAVED SECRET'));
   await p.locator('#open-live-audit').click();
   await p.getByRole('button',{name:'Synthetic User'}).click();
   await p.locator('#live-presence-detail-list').getByText('Notes',{exact:true}).waitFor();
   await p.locator('#live-event-rows').getByRole('button',{name:'Details'}).first().click();
   assert.equal(await p.evaluate(()=>window.calls.filter(c=>c[0]==='liveAuditRecordDetail').length),0);
   await p.getByRole('button',{name:'View current saved record'}).click();
   await p.getByText('Saved synthetic text',{exact:true}).waitFor();
   await p.locator('#live-event-rows').getByRole('button',{name:'Details'}).last().click();
   assert.equal(await p.getByRole('button',{name:'View current saved record'}).count(),0);
   await p.locator('#live-audit-dialog').getByRole('button',{name:'Close',exact:true}).click();
   assert.equal(await p.locator('#live-event-history').textContent(),'');
   assert.deepEqual(errors,[]);
   console.log('PASS live audit browser; metadata-only field heartbeat, click-to-open committed snapshot, confidential detail omitted, protected data cleared on close');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
