// Executed only in the standalone offline HTML. The embedded app contains no
// access token, patient records, destination workbook ID, external resources.
const mhpssOfflineMode=true;
const byId=id=>document.getElementById(id);
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
let operator=null,saving=false,currentSection='mhpss-workspace';
function show(section){currentSection=section;byId('mhpss-workspace').hidden=false;}
function goToRegisters(){lockVault();}
function backToPrevious(){lockVault();}
function handleExpired(){return false;}
const vaultName='PHD-MHPSS-offline-v1',encode=v=>new TextEncoder().encode(v),decode=v=>new TextDecoder().decode(v);
let vaultDb=null,vaultKey=null,vaultRecords=[],vaultMeta=null,vaultBusy=false,lastActivity=Date.now();
const req=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||Error('Local storage failed.'));});
const complete=tx=>new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||Error('Local transaction failed.'));tx.onabort=()=>reject(tx.error||Error('Local transaction aborted or another tab changed the dataset.'));});
function openDb(){return new Promise((resolve,reject)=>{const r=indexedDB.open(vaultName,1);r.onupgradeneeded=()=>{r.result.createObjectStore('meta',{keyPath:'id'});r.result.createObjectStore('records',{keyPath:'receipt'});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Close other app copies and reopen.'));});}
async function getMeta(){const t=vaultDb.transaction('meta','readonly'),end=complete(t),m=await req(t.objectStore('meta').get('config'));await end;return m;}
async function allEncrypted(){const t=vaultDb.transaction('records','readonly'),end=complete(t),r=await req(t.objectStore('records').getAll());await end;return r;}
async function derive(pass,salt){const base=await crypto.subtle.importKey('raw',encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function encrypt(data,aad,key=vaultKey){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encode(aad)},key,encode(JSON.stringify(data)));return {iv,ct};}
async function decrypt(box,aad,key=vaultKey){return JSON.parse(decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:box.iv,additionalData:encode(aad)},key,box.ct)));}
function vaultStatus(message,state=''){byId('vault-status').textContent=message;byId('vault-status').dataset.state=state;}
function renderVault(){byId('local-count').textContent=vaultRecords.length.toLocaleString()+' encrypted local records';byId('offline-download').disabled=!vaultKey||!vaultRecords.length;byId('offline-copy').disabled=!vaultKey||!vaultRecords.length;byId('offline-lock').disabled=!vaultKey;byId('offline-backup').disabled=!vaultKey;byId('vault-login').hidden=Boolean(vaultKey);byId('vault-tools').hidden=!vaultKey;}
async function unlockVault(){
 if(vaultBusy)return;vaultBusy=true;byId('unlock').disabled=true;vaultStatus('Opening secure storage…');const pass=byId('password').value;
 try{
  if(!crypto?.subtle||!indexedDB)throw Error('Secure browser storage unavailable. Use current Chrome or Edge on an approved device.');
  if(!vaultDb)vaultDb=await openDb();let meta=await getMeta(),key,profile;
  if(!meta){const station=byId('offline-facility').value.trim();if(!station||station.length>80)throw Error('Enter your assigned facility exactly as shown in Dataverse.');if(pass.length<12||pass!==byId('repeat-password').value)throw Error('Choose and repeat a passphrase of at least 12 characters.');
   const salt=crypto.getRandomValues(new Uint8Array(16));key=await derive(pass,salt);profile={marker:'MHPSS encrypted local dataset',facility:station};
   const check=await encrypt(profile,vaultName+'|check',key);meta={id:'config',salt,check,revision:0};
   const t=vaultDb.transaction('meta','readwrite'),end=complete(t),store=t.objectStore('meta'),existing=await req(store.get('config'));if(existing){t.abort();await end.catch(()=>{});throw Error('Another tab initialized this dataset. Unlock it instead.');}store.add(meta);await end;
  }else{key=await derive(pass,meta.salt);profile=await decrypt(meta.check,vaultName+'|check',key);if(profile.marker!=='MHPSS encrypted local dataset'||!profile.facility)throw Error('Incorrect passphrase or invalid dataset.');}
  const encrypted=(await allEncrypted()).sort((a,b)=>a.order-b.order);const records=[];
  for(let i=0;i<encrypted.length;i+=100){const batch=encrypted.slice(i,i+100);records.push(...await Promise.all(batch.map(async r=>{const data=await decrypt(r,vaultName+'|'+r.receipt+'|'+r.order,key);if(data.receipt!==r.receipt||data.order!==r.order)throw Error('Dataset integrity check failed.');return data;})));}
  const current=await getMeta();if(current.revision!==meta.revision)throw Error('Another tab changed this dataset. Close it and unlock again.');
  vaultKey=key;vaultMeta=meta;vaultRecords=records;operator={userId:'Local clinical psychologist',tools:['mhpssClinical'],token:'offline',facility:profile.facility};lastActivity=Date.now();
  byId('setup-fields').hidden=true;byId('restore-backup').hidden=true;byId('unlock').textContent='Unlock offline app';byId('password').value='';byId('repeat-password').value='';renderVault();vaultStatus('Unlocked on this device. No network connection; server validation is still required.');await openMhpssWorkspace();
 }catch(e){vaultKey=null;vaultRecords=[];operator=null;renderVault();vaultStatus(e.message||'Passphrase incorrect or secure storage unavailable. Existing data has not been cleared.','error');}finally{vaultBusy=false;byId('unlock').disabled=false;}
}
async function saveVault(record){
 const order=vaultMeta.revision+1,raw={...record,order},box=await encrypt(raw,vaultName+'|'+record.receipt+'|'+order);
 const t=vaultDb.transaction(['meta','records'],'readwrite'),end=complete(t),ms=t.objectStore('meta'),rs=t.objectStore('records');
 const current=await req(ms.get('config'));if(!current||current.revision!==vaultMeta.revision){t.abort();await end.catch(()=>{});throw Error('Another tab changed the dataset. Lock and reopen before saving.');}
 rs.add({receipt:record.receipt,order,...box});const next={...current,revision:order};ms.put(next);await end;vaultMeta=next;vaultRecords.push(raw);renderVault();
}
function lookupLocal(id){
 const q=String(id||'').trim().toUpperCase();const match=vaultRecords.find(r=>r.input.action==='new'&&(r.input.offlineParticipantId===q||r.input.paperId?.toUpperCase()===q));
 if(!match){if(!mhId(q))return null;return {participantId:q,name:'Existing participant (unverified locally)',unverified:true,facility:operator.facility,history:[],status:'Unknown'};}
 const p=match.input,history=vaultRecords.filter(r=>r.input.offlineParticipantId===p.offlineParticipantId||r.input.participantId===p.offlineParticipantId);
 const last=history[history.length-1].input;
 return {participantId:p.offlineParticipantId,name:p.name,facility:p.facility,community:p.community,gender:p.gender,disability:p.disability,lastDate:last.date,status:mhGroup(last.primary)==='11'?'Closed':'Open',history:history.slice(-20).reverse().map(r=>({date:r.input.date,service:mhCodeLabel(r.input.primary),eventStatus:r.input.status,additional:(r.input.extra||[]).map(mhCodeLabel),screening:(r.input.screening||[]).map(mhCodeLabel),note:r.input.note||'',medication:r.input.medication||'',followOutcome:r.input.followOutcome||'',destination:r.input.destination||'',referralStatus:r.input.referralStatus||'',instrument:r.input.instrument||'',preScore:r.input.preScore||'',postScore:r.input.postScore||'',feedback:r.input.feedback||''}))};
}
async function callBackend(action,token,method,input,receipt){
 if(action!=='mhpssWorkspace'||!vaultKey||!operator)throw Error('Offline vault locked.');
 if(method==='access')return {clinical:true,report:false,review:false,bulk:false,facilities:[operator.facility]};
 if(method==='lookup')return lookupLocal(input);
 if(method!=='save')throw Error('This action requires online Dataverse.');
 const checked=mhValidate(input,mhpssToday(),[operator.facility]);if(!checked.ok)return {ok:false,errors:checked.errors};
 const raw=structuredClone(input),old=vaultRecords.find(r=>r.receipt===receipt);
 if(old){const previous={...old.input};delete previous.offlineParticipantId;if(JSON.stringify(previous)!==JSON.stringify(raw))return {ok:false,errors:{receipt:'Receipt already belongs to different local content.'}};return {ok:true,receipt,participantId:old.input.offlineParticipantId||old.input.participantId||'',replay:true};}
 if(raw.action==='new'){
  if(raw.paperId&&vaultRecords.some(r=>r.input.action==='new'&&r.input.paperId&&r.input.paperId.toUpperCase()===raw.paperId.toUpperCase()))return {ok:false,errors:{paperId:'Already registered in this offline dataset. Use Returning Participant.'}};
  if(raw.dob&&vaultRecords.some(r=>r.input.action==='new'&&r.input.name.trim().toLowerCase()===raw.name.trim().toLowerCase()&&r.input.dob===raw.dob&&r.input.community===raw.community))return {ok:false,errors:{participant:'Possible duplicate in local dataset.'}};
  raw.offlineParticipantId='MH-'+receipt.replace(/-/g,'').slice(0,16).toUpperCase();
 }
 if(raw.action==='returning'){const found=lookupLocal(raw.participantId);if(found&&!found.unverified){if(raw.date<found.lastDate)return {ok:false,errors:{date:'Date precedes the latest locally saved encounter.'}};if(found.status==='Closed'&&raw.episodeAction==='Existing episode'||found.status==='Open'&&raw.episodeAction==='Relapse / new episode')return {ok:false,errors:{episodeAction:'Choose the correct episode state based on the local history.'}};}}
 try{await saveVault({receipt,input:raw});vaultStatus('Encrypted locally. Export Excel, then paste into the authorized online MHPSS Bulk Entry.');return {ok:true,receipt,participantId:raw.offlineParticipantId||raw.participantId||''};}
 catch(e){vaultStatus('Local save not confirmed. '+e.message+' Keep your workbook backup; lock and reopen to check saved receipts.','error');throw e;}
}
function lockVault(){
 if(saving||vaultBusy)return;vaultKey=null;vaultMeta=null;vaultRecords=[];operator=null;clearMhpssWorkspace();byId('mhpss-workspace').hidden=true;byId('clipboard-fallback').hidden=true;byId('clipboard-fallback').value='';byId('password').value='';renderVault();vaultStatus('Locked. Enter your passphrase to reopen.');
}
function downloadBytes(bytes,name,mime){const url=URL.createObjectURL(new Blob([bytes],{type:mime})),a=node('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
byId('unlock').onclick=unlockVault;
byId('offline-lock').onclick=lockVault;
byId('offline-download').onclick=()=>{if(!vaultKey||saving||vaultBusy)return;if(!confirm('This Excel file contains identifiable clinical information and is readable. Save only to approved encrypted storage. Continue?'))return;downloadBytes(mhXlsx(vaultRecords),'CR-040-MHPSS-bulk-entry-'+mhpssToday()+'.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');vaultStatus('Excel exported. Keep it securely until all online receipts are confirmed.');};
byId('offline-copy').onclick=async()=>{if(!vaultKey||saving||vaultBusy)return;if(!confirm('Copy identifiable clinical data to the clipboard on this approved device? Paste directly into the authorized MHPSS Bulk Entry, then clear the clipboard.'))return;const text=mhTsv(mhBulkRows(vaultRecords));try{await navigator.clipboard.writeText(text);vaultStatus('Copied. Paste directly into MHPSS Bulk Entry.');}catch{const area=byId('clipboard-fallback');area.hidden=false;area.value=text;area.select();vaultStatus('Clipboard unavailable; copy the selected text manually, then lock the app.');}};
byId('offline-backup').onclick=async()=>{if(!vaultKey||vaultBusy||saving)return;vaultBusy=true;try{const raw=await allEncrypted(),current=await getMeta();if(current.revision!==vaultMeta.revision)throw Error('Another tab changed the dataset. Lock and reopen first.');const b64=b=>Array.from(new Uint8Array(b));const data={type:'PHD-MHPSS-encrypted-backup-v1',meta:{salt:b64(current.salt),revision:current.revision,check:{iv:b64(current.check.iv),ct:b64(current.check.ct)}},rows:raw.map(r=>({receipt:r.receipt,order:r.order,iv:b64(r.iv),ct:b64(r.ct)}))};downloadBytes(JSON.stringify(data),'MHPSS-encrypted-backup-'+mhpssToday()+'.json','application/json');vaultStatus('Encrypted backup exported; keep your passphrase separate.');}catch(e){vaultStatus(e.message,'error');}finally{vaultBusy=false;}};
for(const e of ['pointerdown','keydown','input'])document.addEventListener(e,()=>{lastActivity=Date.now();},true);
setInterval(()=>{if(vaultKey&&Date.now()-lastActivity>15*60*1000)lockVault();},30000);
(async()=>{try{if(!crypto?.subtle||!indexedDB)throw Error('Secure browser storage unavailable. Use current Chrome or Edge.');vaultDb=await openDb();const meta=await getMeta();byId('setup-fields').hidden=Boolean(meta);byId('restore-backup').hidden=Boolean(meta);byId('unlock').textContent=meta?'Unlock offline app':'Set passphrase & open';renderVault();vaultStatus(meta?'Enter your passphrase.':'Set up encrypted local storage on your approved device.');}catch(e){byId('unlock').disabled=true;vaultStatus(e.message,'error');}})();

byId('restore-backup').onclick=()=>{if(vaultBusy||vaultKey)return;if(byId('password').value.length<12){vaultStatus('Enter the backup passphrase first.','error');return;}byId('restore-file').click();};
byId('restore-file').onchange=async()=>{const file=byId('restore-file').files[0];byId('restore-file').value='';if(!file||vaultBusy||vaultKey)return;vaultBusy=true;byId('unlock').disabled=true;vaultStatus('Verifying encrypted backup…');
 try{
  if(await getMeta())throw Error('This browser already contains a vault; use a separate browser profile to restore a backup.');
  const source=JSON.parse(await file.text()),validBytes=x=>Array.isArray(x)&&x.every(v=>Number.isInteger(v)&&v>=0&&v<=255);
  if(source.type!=='PHD-MHPSS-encrypted-backup-v1'||!source.meta||!validBytes(source.meta.salt)||source.meta.salt.length!==16||!Number.isSafeInteger(source.meta.revision)||source.meta.revision<0||!Array.isArray(source.rows))throw Error('Invalid encrypted backup.');
  const box=x=>{if(!x||!validBytes(x.iv)||x.iv.length!==12||!validBytes(x.ct)||x.ct.length<16)throw Error('Invalid encrypted record.');return {iv:new Uint8Array(x.iv),ct:new Uint8Array(x.ct).buffer};};
  const salt=new Uint8Array(source.meta.salt),check=box(source.meta.check),key=await derive(byId('password').value,salt),profile=await decrypt(check,vaultName+'|check',key);
  if(profile.marker!=='MHPSS encrypted local dataset'||typeof profile.facility!=='string')throw Error('Invalid backup or passphrase.');
  const seen=new Set(),orders=new Set(),encrypted=[];for(const r of source.rows){if(!mhUUID(r.receipt)||seen.has(r.receipt)||!Number.isSafeInteger(r.order)||r.order<=0||r.order>source.meta.revision||orders.has(r.order))throw Error('Invalid or duplicate backup record.');seen.add(r.receipt);orders.add(r.order);const data=box(r),plain=await decrypt(data,vaultName+'|'+r.receipt+'|'+r.order,key);if(plain.receipt!==r.receipt||plain.order!==r.order||typeof plain.input!=='object')throw Error('Backup integrity mismatch.');encrypted.push({receipt:r.receipt,order:r.order,...data});}
  const t=vaultDb.transaction(['meta','records'],'readwrite'),end=complete(t),ms=t.objectStore('meta');if(await req(ms.get('config'))){t.abort();await end.catch(()=>{});throw Error('Another tab created a vault; restore cancelled.');}
  for(const r of encrypted)t.objectStore('records').add(r);ms.add({id:'config',salt,check,revision:source.meta.revision});await end;
  byId('setup-fields').hidden=true;byId('restore-backup').hidden=true;byId('unlock').textContent='Unlock offline app';vaultStatus('Encrypted backup restored. Unlock with your existing passphrase.');
 }catch(e){vaultStatus('Backup not restored: '+(e.message||'verify passphrase and file'),'error');}finally{vaultBusy=false;byId('unlock').disabled=false;}
};
