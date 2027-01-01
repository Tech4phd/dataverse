// Private reporting replicas. Existing per-service registers remain the
// authoritative record/permission/validation layer. No web RPC returns master
// rows or changes sharing. Run setup/sweep only from the owning script editor.
const masterNA_ = 'Not applicable';
const masterBase_ = [
 ['@key','Record key'],['@form','Form ID'],['@service','Service'],['@tracker','Master group'],
 ['@kind','Record type'],['@receipt','Source submission ID'],['@serial','Source SL'],
 ['@date','Event date'],['@year','Reporting year'],['@facility','Service facility'],['@patient','Patient ID'],
 ['@submitted','Submitted at'],['@by','Submitted by'],['@flags','DQA flags'],
 ['@serialkey','Serial key'],['@dobsource','Date of birth source'],['@edit','Last edit request ID'],
 ['@fingerprint','Entry fingerprint'],['@period','Reporting month'],['@metric','Count type'],
 ['@count','Count'],['@suppression','Disclosure status']
];
function masterLayout_(target){
 if(!masterTrackerNames[target])throw Error('Unknown tracker.');
 const ids=new Set();
 if(target!=='T5')for(const r of schema.registers){
  if(r.sensitive||target!=='ALL'&&masterTrackerFor(r.formNumber)!==target)continue;
  const fields=masterColumnMap_.forms[r.formNumber];
  if(!fields||Object.keys(fields).length!==fieldsFor(r).length||fieldsFor(r).some(f=>!fields[String(f.id)]))throw Error('Unmapped master schema: '+r.formNumber);
  Object.values(fields).forEach(v=>ids.add(v));
 }
 const cols=[...masterBase_,...masterColumnMap_.columns.filter(c=>ids.has(c.id)).map(c=>[c.id,c.label+' ['+c.id+']'])];
 return {headers:cols.map(c=>c[1]),keys:cols.map(c=>c[0]),positions:new Map(cols.map((c,i)=>[c[0],i]))};
}
function masterOrdinary_(register,row,fields=sheetFields_(register)){
 if(register.sensitive||masterTrackerFor(register.formNumber)==='T5')throw Error('Confidential row excluded.');
 const m=masterColumnMap_.forms[register.formNumber];
 if(!m||!row[0])throw Error('Missing source receipt or field map.');
 const map=new Map([['@key',register.formNumber+'|'+String(row[0])],['@form',register.formNumber],['@service',register.tab],['@tracker',masterTrackerFor(register.formNumber)],['@kind','Register record'],['@receipt',row[0]],['@submitted',row[1]],['@by',row[2]],['@flags',row[3]],['@serialkey',row[4]]]);
 const system={dobSource:'@dobsource',lastEditRequest:'@edit',entrySignature:'@fingerprint'};
 for(let i=0;i<fields.length;i++){
  const f=fields[i],key=m[String(f.id)]||system[String(f.id)];
  if(!key||map.has(key))throw Error('Ambiguous master field: '+register.formNumber);
  let value=row[i+5]??'';
  // Existing Sheet values are often stored as text. Keep IDs exact; only
  // explicitly numeric source types become numbers for analytics.
  if(value instanceof Date)value=Utilities.formatDate(value,'Asia/Dhaka',f.type==='time'?'HH:mm':'yyyy-MM-dd');
  if(['number','serial'].includes(f.type)&&typeof value==='string'&&/^-?\d+(?:\.\d+)?$/.test(value)&&Number.isFinite(Number(value)))value=Number(value);
  map.set(key,value);
 }
 if(map.get('@submitted') instanceof Date)map.set('@submitted',map.get('@submitted').toISOString());
 map.set('@year',masterYear_(map));return map;
}
function masterAggregateRow_(code,service,month,metric,count){
 return new Map([['@key',code+'|'+month+'|'+metric],['@form',code],['@service',service],['@tracker','T5'],['@kind','Confidential monthly aggregate'],['@period',month],['@year',month.slice(0,4)],['@metric',metric],['@count',count>=5?count:''],['@suppression',count>=5?'Released aggregate':'Suppressed (fewer than 5)']]);
}
function masterAlign_(layout,map){
 return layout.keys.map(key=>map.has(key)?(map.get(key)??''):masterNA_);
}
// Folder/bootstrap is private in the delivered Code.gs; public build is blank.
const masterFolderBootstrapId_='';
const masterSeedPartitions_={};
const masterSeedYearFolders_={};
const masterApprovedPrincipals_=[];
const masterPartitionTitles_={T1:'General Clinical Emergency Inpatient',T2:'Sexual Reproductive Maternal Newborn',T3:'Nutrition Immunization Community',T4:'Laboratory Blood Services',T5:'Confidential Service Reporting',ALL:'Grand Master Tracker'};
function masterProperties_(){return PropertiesService.getScriptProperties();}
function masterFolderId_(){return masterFolderBootstrapId_||masterProperties_().getProperty('MASTER_TRACKER_FOLDER_ID')||'';}
function masterConfigured_(){const p=masterProperties_(),id=masterFolderId_();return Boolean(id)&&p.getProperty('MASTER_YEAR_PARTITION_VERSION')==='2'&&p.getProperty('MASTER_YEAR_FOLDER_LAYOUT')==='3'&&p.getProperty('MASTER_ACTIVE_FOLDER_ID')===id;}
function masterDirty_(target){masterProperties_().setProperty('MASTER_TRACKER_DIRTY_'+target,Utilities.getUuid());}
function masterBeforeWrite_(register){
 if(!masterConfigured_())return null;
 const keys=[masterTrackerFor(register.formNumber),'ALL'],p=masterProperties_();
 const prior=keys.map(k=>[k,p.getProperty('MASTER_TRACKER_DIRTY_'+k)||'']);
 keys.forEach(masterDirty_);return prior;
}
function masterAfterWrite_(prior,result){if(prior&&result==='synced')for(const [k,v] of prior)masterProperties_().setProperty('MASTER_TRACKER_DIRTY_'+k,v||'');}
function masterYear_(map){
 const date=String(map.get('@date')||''),month=String(map.get('@period')||'');
 if(map.get('@kind')==='Confidential monthly aggregate')return /^\d{4}-(0[1-9]|1[0-2])$/.test(month)?month.slice(0,4):'Unallocated';
 return validDate(date)?date.slice(0,4):'Unallocated';
}
function masterPartKey_(target,year,part){
 if(!masterTrackerNames[target]||!/^\d{4}$|^Unallocated$/.test(year)||!Number.isSafeInteger(part)||part<1)throw Error('Invalid master partition.');
 return 'MASTER_PART_V2_'+target+'_'+year+'_'+part;
}
function masterPartTitle_(target,year,part){
 masterPartKey_(target,year,part);
 return 'PHD Dataverse - '+year+' - '+target+' - '+masterPartitionTitles_[target]+' - P'+String(part).padStart(3,'0');
}
function masterAllowedPrincipals_(){
 const raw=masterProperties_().getProperty('MASTER_APPROVED_PRINCIPALS');
 const values=raw?JSON.parse(raw):masterApprovedPrincipals_;
 if(!Array.isArray(values)||!values.length||values.some(x=>typeof x!=='string'||!/^\S+@\S+\.\S+$/.test(x)))throw Error('Set the approved admin email allowlist before enabling master sync.');
 return new Set(values.map(x=>x.toLowerCase()));
}
// Verify only the designated folder and tracker file; no other Drive files are
// searched or shared. Direct/public/domain sharing and unfamiliar principals
// fail closed. Verify again per write/reconciliation invocation.
function masterAssertRestricted_(item,approved){
 if(item.isTrashed()||item.getSharingAccess()!==DriveApp.Access.PRIVATE)throw Error('Master folder or file sharing must be restricted.');
 const people=[item.getOwner(),...item.getEditors(),...item.getViewers()];
 if(people.some(u=>!u||!approved.has(String(u.getEmail()||'').toLowerCase())))throw Error('Master folder or file has an unapproved sharing principal.');
}
function masterFolder_(cache){
 if(cache?.has('@folder'))return cache.get('@folder');
 const id=masterFolderId_();if(!/^[\w-]{20,}$/.test(id))throw Error('Master folder is not configured.');
 const approved=masterAllowedPrincipals_(),folder=DriveApp.getFolderById(id);masterAssertRestricted_(folder,approved);
 const value={folder,approved,id};if(cache)cache.set('@folder',value);return value;
}
// Exactly one direct, restricted child folder per reporting year. Folder
// identity is pinned in private properties, and the verified 2026/2027 folders
// are prebound in the private delivery. Unallocated remains distinct.
function masterHasParent_(item,id){
 const parents=item.getParents();let count=0,found=false;
 while(parents.hasNext()){count++;if(parents.next().getId()===id)found=true;}
 return count===1&&found;
}
function masterYearFolder_(year,cache,allowCreate=true){
 if(!/^(\d{4}|Unallocated)$/.test(String(year)))throw Error('Invalid master reporting year.');
 const ck='@yearFolder:'+year;if(cache?.has(ck))return cache.get(ck);
 const root=masterFolder_(cache),p=masterProperties_(),prop='MASTER_YEAR_FOLDER_ID_'+year;
 const saved=p.getProperty(prop),seed=masterSeedYearFolders_[year];
 if(saved&&seed&&saved!==seed)throw Error('Conflicting master year folder IDs. Review before continuing.');
 let folder,id=saved||seed;
 if(id){folder=DriveApp.getFolderById(id);}
 else{
  const matches=root.folder.getFoldersByName(year);
  if(matches.hasNext()){folder=matches.next();if(matches.hasNext())throw Error('Duplicate reporting year folders.');}
  else{if(!allowCreate)throw Error('Master reporting year folder is missing.');folder=root.folder.createFolder(year);}
  id=folder.getId();
 }
 masterAssertRestricted_(folder,root.approved);
 if(folder.getName()!==year||!masterHasParent_(folder,root.id))throw Error('Master year folder is outside the approved root or has an unexpected name.');
 if(!saved)p.setProperty(prop,id);
 const ctx={folder,id,year,approved:root.approved,root};if(cache)cache.set(ck,ctx);return ctx;
}
function masterFindFile_(folder,name){
 const matches=folder.getFilesByName(name);if(!matches.hasNext())return null;
 const f=matches.next();if(matches.hasNext())throw Error('Duplicate master partition title.');return f;
}
function masterValidateFile_(file,ctx){
 masterAssertRestricted_(file,ctx.approved);
 if(file.getMimeType()!==MimeType.GOOGLE_SHEETS)throw Error('Not a Google Sheets partition.');
 if(!masterHasParent_(file,ctx.id))throw Error('Master partition is outside the approved reporting year folder.');
}
function masterPartList_(target,cache){
 const key='@list:'+target;if(cache?.has(key))return cache.get(key);
 const prefix='MASTER_PART_V2_'+target+'_',all=masterProperties_().getProperties(),list=[];
 for(const [k,id] of Object.entries(all)){
  if(!k.startsWith(prefix))continue;
  const m=k.slice(prefix.length).match(/^(\d{4}|Unallocated)_(\d+)$/);
  if(!m||!id||!Number.isSafeInteger(Number(m[2]))||Number(m[2])<1)throw Error('Invalid master partition registry.');
  list.push({target,year:m[1],part:Number(m[2]),id});
 }
 if(new Set(list.map(x=>x.id)).size!==list.length)throw Error('Master partition registry contains duplicate file IDs.');
 list.sort((a,b)=>a.year.localeCompare(b.year)||a.part-b.part);if(cache)cache.set(key,list);return list;
}
function masterHeaderSheet_(book,target,initialize){
 const layout=masterLayout_(target),name=target==='ALL'?'Grand Master':'Master Tracker',sheets=book.getSheets();
 if(sheets.length!==1)throw Error('Master partition must contain exactly one sheet.');
 const sheet=sheets[0];
 if(initialize&&!sheet.getLastRow()){
  if(sheet.getMaxRows()>2)sheet.deleteRows(3,sheet.getMaxRows()-2);
  const cols=sheet.getMaxColumns();if(cols<layout.headers.length)sheet.insertColumnsAfter(cols,layout.headers.length-cols);
  else if(cols>layout.headers.length)sheet.deleteColumns(layout.headers.length+1,cols-layout.headers.length);
  sheet.setName(name);sheet.getRange(1,1,1,layout.headers.length).setValues([layout.headers]).setFontWeight('bold').setBackground('#0b625a').setFontColor('#ffffff').setWrap(true).setVerticalAlignment('middle');
  sheet.setFrozenRows(1);sheet.setFrozenColumns(3);sheet.setRowHeight(1,68);sheet.setColumnWidths(1,layout.headers.length,170);
  sheet.setColumnWidth(1,220);sheet.setColumnWidth(3,250);SpreadsheetApp.flush();
 }
 if(sheet.getName()!==name||sheet.getMaxColumns()!==layout.headers.length||sheet.getLastColumn()!==layout.headers.length||
    JSON.stringify(sheet.getRange(1,1,1,layout.headers.length).getDisplayValues()[0])!==JSON.stringify(layout.headers))throw Error('Master partition headers or grid changed; stop and reconcile.');
 return {sheet,layout,book};
}
function masterPart_(target,year,part,cache,allowCreate=false){
 const key=masterPartKey_(target,year,part);if(cache.has(key))return cache.get(key);
 const root=masterFolder_(cache),p=masterProperties_(),list=masterPartList_(target,cache);
 const saved=p.getProperty(key),seed=masterSeedPartitions_[target+'|'+year+'|'+part];
 const ctx=masterYearFolder_(year,cache,allowCreate||Boolean(saved||seed));
 if(saved&&seed&&saved!==seed)throw Error('Conflicting registered and prebound master partition IDs. Review before continuing.');
 let id=saved||seed,file,created=false;
 const name=masterPartTitle_(target,year,part);
 if(id){
  file=DriveApp.getFileById(id);
  if(!masterHasParent_(file,ctx.id)){
   // Backward compatibility only for a registered/prebound file still directly
   // in the old approved root. Its ID and clinical data remain unchanged.
   masterValidateFile_(file,root);if(file.getName()!==name||masterFindFile_(ctx.folder,name))throw Error('Cannot safely relocate duplicate or renamed master partition.');
   file.moveTo(ctx.folder);
  }
 }else{
  if(!allowCreate)throw Error('Missing registered master partition.');
  const same=masterFindFile_(ctx.folder,name),legacy=masterFindFile_(root.folder,name);
  if(legacy)throw Error('Unregistered master file remains in old root. Review before creating another partition.');
  if(same){file=same;id=file.getId();}
  else{
   // Create empty, move to the approved folder BEFORE any clinical data write.
   const layout=masterLayout_(target),book=SpreadsheetApp.create(name,2,layout.headers.length);
   id=book.getId();file=DriveApp.getFileById(id);file.moveTo(ctx.folder);created=true;
  }
 }
 masterValidateFile_(file,ctx);
 if(file.getName()!==name)throw Error('Unexpected master partition title.');
 const book=SpreadsheetApp.openById(id);
 if(!saved&&!seed&&!created&&book.getSheets().some(sh=>sh.getLastRow()>1))throw Error('Unexpected populated file with a partition name. Review before adopting.');
 const data=masterHeaderSheet_(book,target,!saved||created);
 if(!saved){p.setProperty(key,id);list.push({target,year,part,id});list.sort((a,b)=>a.year.localeCompare(b.year)||a.part-b.part);}
 const value={...data,target,year,part,id};cache.set(key,value);return value;
}
function masterPartMaxRow_(part){return Math.floor(20000000/part.layout.headers.length);}
function masterPartWrite_(part,start,rows){
 if(!rows.length)return;
 const {book,sheet,layout}=part,end=start+rows.length-1;
 if(end>masterPartMaxRow_(part))throw Error('Partition capacity exceeded.');
 assertWorkbookCapacity_(book,sheet,end,layout.headers.length);
 if(end>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),end-sheet.getMaxRows());
 sheet.getRange(start,1,rows.length,layout.headers.length).setValues(rows.map(r=>r.map(sheetText_)));
}
function masterPartAppend_(target,year,maps,cache,index){
 let cursor=0;
 const list=masterPartList_(target,cache);
 while(cursor<maps.length){
  const parts=list.filter(x=>x.year===year);
  let p=masterPart_(target,year,(parts.length?parts[parts.length-1].part:1),cache,true);
  let start=Math.max(p.sheet.getLastRow(),1)+1,room=masterPartMaxRow_(p)-start+1;
  if(room<=0){p=masterPart_(target,year,p.part+1,cache,true);start=Math.max(p.sheet.getLastRow(),1)+1;room=masterPartMaxRow_(p)-start+1;}
  if(room<=0)throw Error('Next partition has no capacity.');
  const batch=maps.slice(cursor,cursor+room);masterPartWrite_(p,start,batch.map(m=>masterAlign_(p.layout,m)));SpreadsheetApp.flush();
  if(index)batch.forEach((m,i)=>{const key=String(m.get('@key')),arr=index.get(key)||[];arr.push({part:p,row:start+i});index.set(key,arr);});
  cursor+=batch.length;
 }
}
function masterPartIndex_(target,cache){
 const key='@index:'+target;if(cache.has(key))return cache.get(key);
 const index=new Map();
 for(const desc of masterPartList_(target,cache)){
  const part=masterPart_(target,desc.year,desc.part,cache),last=part.sheet.getLastRow();
  for(let start=2;start<=last;start+=5000){
   part.sheet.getRange(start,1,Math.min(5000,last-start+1),1).getDisplayValues().forEach(([k],i)=>{
    if(!k)return;const arr=index.get(k)||[];arr.push({part,row:start+i});index.set(k,arr);
   });
  }
 }
 cache.set(key,index);return index;
}
// The source receipt is immutable. On a date correction, create/verify the new
// year copy before clearing only the stale reporting replica, never the source.
// A retry heals both a partial year move and a partially mirrored batch.
function masterUpsert_(target,maps,knownNew=false,cache=null){
 if(!maps.length)return;
 cache=cache||new Map();masterFolder_(cache);
 const index=knownNew?null:masterPartIndex_(target,cache),seen=new Set(),patches=new Map(),byYear=new Map(),stale=[];
 for(const m of maps){
  const key=String(m.get('@key')||''),year=masterYear_(m);
  if(!key||seen.has(key))throw Error('Duplicate or missing source key.');seen.add(key);m.set('@year',year);
  const previous=index?.get(key)||[],correct=previous.find(x=>x.part.year===year);
  if(correct){const group=patches.get(correct.part)||[];group.push({row:correct.row,map:m});patches.set(correct.part,group);}
  else {const group=byYear.get(year)||[];group.push(m);byYear.set(year,group);}
  previous.filter(x=>x!==correct).forEach(x=>stale.push({key,...x}));
 }
 for(const [part,records] of patches){
  records.sort((a,b)=>a.row-b.row);let start=0,block=[];
  for(const item of records){if(block.length&&item.row!==start+block.length){masterPartWrite_(part,start,block);block=[];}if(!block.length)start=item.row;block.push(masterAlign_(part.layout,item.map));}
  if(block.length)masterPartWrite_(part,start,block);
 }
 for(const [year,rows] of byYear)masterPartAppend_(target,year,rows,cache,index);
 SpreadsheetApp.flush();
 for(const item of stale){
  const {part,row,key}=item;
  if(String(part.sheet.getRange(row,1).getDisplayValue())!==key)throw Error('Stale replica changed while reconciling.');
  part.sheet.getRange(row,1,1,part.layout.headers.length).clearContent();
  index.set(key,index.get(key).filter(x=>x.part.id!==part.id||x.row!==row));
 }
 SpreadsheetApp.flush();
}
// This editor-only setup never renames or migrates old unpartitioned replica
// files. Current-year seeds are verified by ID, then future years are lazy.
function initializeMasterTrackers_(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(10000))throw Error('Master tracker busy.');
 try{
  if(!centralClinicalEnabled_())throw Error('Enable central clinical routing before initializing master trackers.');
  const props=masterProperties_(),cache=new Map(),ctx=masterFolder_(cache),year=Utilities.formatDate(new Date(),'Asia/Dhaka','yyyy'),result=[];
  if(props.getProperty('MASTER_ACTIVE_FOLDER_ID')&&props.getProperty('MASTER_ACTIVE_FOLDER_ID')!==ctx.id)throw Error('A different master folder is already configured. Review before changing.');
  const first=props.getProperty('MASTER_YEAR_PARTITION_VERSION')!=='2'||props.getProperty('MASTER_YEAR_FOLDER_LAYOUT')!=='3';
  const years=[...new Set([year,...Object.keys(masterSeedYearFolders_)])].sort();
  for(const y of years){masterYearFolder_(y,cache,true);for(const k of Object.keys(masterTrackerNames)){
   // Historical prebound years are already provisioned; current year may be new.
   if(y!==year&&!masterSeedPartitions_[k+'|'+y+'|1']&&!props.getProperty(masterPartKey_(k,y,1)))continue;
   const part=masterPart_(k,y,1,cache,true);
   if(masterFindFile_(ctx.folder,masterPartTitle_(k,y,1)))throw Error('Duplicate first partition remains at the root. Review before activating.');
   if(first)masterDirty_(k);
   result.push({tracker:k,year:y,part:1,columns:part.layout.headers.length,url:part.book.getUrl(),maximumRows:masterPartMaxRow_(part)-1});
  }}
  if(first){props.setProperty('MASTER_TRACKER_SWEEP','{"index":0,"row":2}');props.setProperty('MASTER_CONFIDENTIAL_SWEEP','null');}
  props.setProperty('MASTER_ACTIVE_FOLDER_ID',ctx.id);props.setProperty('MASTER_YEAR_PARTITION_VERSION','2');props.setProperty('MASTER_YEAR_FOLDER_LAYOUT','3');
  console.info(JSON.stringify(result));return result;
 }finally{lock.releaseLock();}
}
function listMasterTrackerPartitions_(){
 const cache=new Map();masterFolder_(cache);const out=[];
 for(const k of Object.keys(masterTrackerNames))for(const desc of masterPartList_(k,cache)){
  const p=masterPart_(k,desc.year,desc.part,cache);out.push({tracker:k,year:p.year,part:p.part,url:p.book.getUrl(),usedRows:Math.max(0,p.sheet.getLastRow()-1),maximumRows:masterPartMaxRow_(p)-1});
 }
 console.info(JSON.stringify(out));return out;
}
// The source receipt is committed first. A failure does not falsely reject a
// saved clinical record; the owner can resume reconciliation from the source.
function masterMirror_(register,rows,knownNew,cache=null){
 if(!masterConfigured_())return 'not-configured';
 const group=masterTrackerFor(register.formNumber);
 if(group==='T5'){masterDirty_('T5');masterDirty_('ALL');return 'aggregate-pending';}
 try{
  const maps=rows.map(r=>masterOrdinary_(register,r));cache=cache||new Map();
  masterUpsert_(group,maps,knownNew,cache);masterUpsert_('ALL',maps,knownNew,cache);
  return 'synced';
 }catch(e){masterDirty_(group);masterDirty_('ALL');console.warn('Master tracker synchronization pending for '+register.formNumber);return 'pending';}
}
function masterMarkConfidential_(){if(masterConfigured_()){masterDirty_('T5');masterDirty_('ALL');}}
function masterMirrorCommitted_(register,sheet,start,count,width,knownNew,prior){
 if(!masterConfigured_())return 'not-configured';
 let status;try{status=register.sensitive?masterMirror_(register,[],knownNew):masterMirror_(register,sheet.getRange(start,1,count,width).getValues(),knownNew);}
 catch(e){masterDirty_(masterTrackerFor(register.formNumber));masterDirty_('ALL');status='pending';}
 masterAfterWrite_(prior,status);return status;
}
// Shared aggregate-only import checks. No invented dates or identifiers.
function dvGapCounters_(){return {receiptless:0,unallocatedYear:0,unallocatedFacility:0,unavailableSources:0};}
function dvSourceProbe_(register){
 const fields=sheetFields_(register),dateCol=fields.findIndex(f=>f.id===register.serviceDateField)+5,siteCol=fields.findIndex(f=>f.id==='serviceFacility')+5;
 if(dateCol<5)throw Error('Missing service date column.');
 const sites=new Set(schema.options.serviceFacilities.map(o=>o.value));
 return (row,counts,scopeYear='')=>{
  if(!row.some(v=>v!=null&&v!==''))return null;
  const raw=row[dateCol],date=raw instanceof Date?Utilities.formatDate(raw,'Asia/Dhaka','yyyy-MM-dd'):String(raw??'');
  const year=validDate(date)?date.slice(0,4):'Unallocated';
  if(scopeYear&&year!==scopeYear)return null;
  if(year==='Unallocated')counts.unallocatedYear++;
  if(siteCol<5||!sites.has(String(row[siteCol]??'')))counts.unallocatedFacility++;
  if(!row[0]||!String(row[0]).trim()){counts.receiptless++;return null;}
  return year;
 };
}
function masterSourceActor_(){return {spreadsheetId:masterProperties_().getProperty('SPREADSHEET_ID'),stagedIycf:false};}
// One bounded chunk per editor run, with a durable cursor. No source cells or
// source permissions are changed. Retrying a chunk upserts the same keys.
function reconcileMasterTrackers_(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(15000))throw Error('Master tracker busy.');
 try{
  if(!masterConfigured_()||!centralClinicalEnabled_())throw Error('Initialize master trackers and central routing first.');
  const props=masterProperties_(),ordinary=schema.registers.filter(r=>!r.sensitive).sort((a,b)=>a.formNumber.localeCompare(b.formNumber));
  const state=JSON.parse(props.getProperty('MASTER_TRACKER_SWEEP')||'{"index":0,"row":2}');
  if(!state.gaps){
   state.gaps=dvGapCounters_();
   if(state.index||state.row>2)state.gaps.incompletePriorSweep=1;
  }
  if(!state.epochs)state.epochs=Object.fromEntries(['T1','T2','T3','T4','ALL'].map(k=>[k,props.getProperty('MASTER_TRACKER_DIRTY_'+k)||'']));
  const started=Date.now(),cache=new Map();let checked=0;
  while(state.index<ordinary.length&&Date.now()-started<170000){
   const r=ordinary[state.index],sheet=requiredRegisterBook_(clinicalBooks_(masterSourceActor_(),r),r).getSheetByName(r.tab);
   if(!sheet||!sheet.getLastRow())state.gaps.unavailableSources++;
   if(!sheet||sheet.getLastRow()<state.row){state.index++;state.row=2;props.setProperty('MASTER_TRACKER_SWEEP',JSON.stringify(state));continue;}
   const heads=headers_(r);verifyHeaders_(sheet,heads,r);
   const count=Math.min(100,sheet.getLastRow()-state.row+1),width=Math.min(sheet.getLastColumn(),heads.length);
   const probe=dvSourceProbe_(r);
   const rows=sheet.getRange(state.row,1,count,width).getValues().filter(row=>probe(row,state.gaps));
   const result=masterMirror_(r,rows,false,cache);if(result!=='synced')throw Error('Master sync pending: '+r.formNumber+'. Check sheet access or capacity, then retry.');
   checked+=rows.length;state.row+=count;props.setProperty('MASTER_TRACKER_SWEEP',JSON.stringify(state));
  }
  const done=state.index===ordinary.length;
  if(done){props.setProperty('MASTER_TRACKER_SWEEP','{"index":0,"row":2}');props.setProperty('MASTER_TRACKER_LAST_SWEEP',new Date().toISOString());
   props.setProperty('MASTER_TRACKER_LAST_GAPS',JSON.stringify(state.gaps));
   if(!Object.values(state.gaps).some(Boolean))
   for(const k of ['T1','T2','T3','T4','ALL'])if((props.getProperty('MASTER_TRACKER_DIRTY_'+k)||'')===state.epochs[k]&&(k!=='ALL'||!props.getProperty('MASTER_TRACKER_DIRTY_T5')))props.setProperty('MASTER_TRACKER_DIRTY_'+k,'');
  }
  const result={checked,done,gaps:state.gaps,provisional:!done||Object.values(state.gaps).some(Boolean),next:done?'Complete ordinary source sweep':ordinary[state.index].formNumber,nextRow:state.row,warning:'Sources remain authoritative. Review out-of-band changes and confidential aggregates separately.'};
  console.info(JSON.stringify(result));return result;
 }finally{lock.releaseLock();}
}
// Monthly totals only, no identity, facility, free text, exact individual date,
// receipt, participant ID or demographic cells. Suppress small counts. These
// are operational event counts, not approved donor indicators or unique reach.
function refreshConfidentialMasterMonth_(month){
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(month)))throw Error('Enter a YYYY-MM month.');
 const lock=LockService.getScriptLock();if(!lock.tryLock(15000))throw Error('Master tracker busy.');
 try{
  if(!masterConfigured_())throw Error('Initialize master trackers first.');
  const first=month+'-01',last=new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(5)),0)).toISOString().slice(0,10);
  const actor=masterSourceActor_(),gbv=schema.registers.find(r=>r.formNumber==='CR-016');
  const sh=requiredRegisterBook_(clinicalBooks_(actor,gbv),gbv).getSheetByName(gbv.tab);
  let count=0;
  if(sh&&sh.getLastRow()>1){verifyHeaders_(sh,headers_(gbv),gbv);const col=sheetFields_(gbv).findIndex(f=>String(f.id)===gbv.serviceDateField)+6;
   if(col<6)throw Error('Missing confidential service date.');
   for(let i=2;i<=sh.getLastRow();i+=1000){const data=sh.getRange(i,col,Math.min(1000,sh.getLastRow()-i+1),1).getValues();
    count+=data.filter(([v])=>{const d=v instanceof Date?Utilities.formatDate(v,'Asia/Dhaka','yyyy-MM-dd'):String(v);return validDate(d)&&d>=first&&d<=last;}).length;}
  }
  const report=mhpssReport_(mhpssBook_(actor),{report:true,facilities:[]},{from:first,to:last,facility:''});
  // A single non-overlapping monthly service measure per subtype. Suppress
  // each independently; do not include a recoverable complementary total.
  const rows=[masterAggregateRow_('CR-016',gbv.tab,month,'Saved confidential service records',count),
    masterAggregateRow_('CR-040','MHPSS',month,'Delivered individual contacts',report.totals.individualContacts),
    masterAggregateRow_('CR-040','MHPSS',month,'Delivered group sessions',report.totals.sessions),
    masterAggregateRow_('CR-040','MHPSS',month,'Delivered staff activities',report.totals.staffActivities)];
  const cache=new Map();masterUpsert_('T5',rows,false,cache);masterUpsert_('ALL',rows,false,cache);
  propsMasterMonth_(month);
  console.info('Confidential monthly summary refreshed: '+month);
  return {month,rows:rows.length};
 }finally{lock.releaseLock();}
}
// Run current month conveniently from the editor dropdown. For past periods,
// set MASTER_REPORT_MONTH in Script Properties before running this function.
function propsMasterMonth_(month){masterProperties_().setProperty('MASTER_CONFIDENTIAL_LAST_MONTH',month);}
function refreshConfidentialMaster_(){
 return refreshConfidentialMasterMonth_(masterProperties_().getProperty('MASTER_REPORT_MONTH')||Utilities.formatDate(new Date(),'Asia/Dhaka','yyyy-MM'));
}
function masterTrackerStatus_(){
 const p=masterProperties_(),gaps=JSON.parse(p.getProperty('MASTER_TRACKER_LAST_GAPS')||'{}');return Object.keys(masterTrackerNames).map(k=>({tracker:k,configured:masterConfigured_(),partitions:masterPartList_(k,new Map()).length,ordinarySweepGaps:gaps,requiresReconciliation:Boolean(p.getProperty('MASTER_TRACKER_DIRTY_'+k))||(k!=='T5'&&Object.values(gaps).some(Boolean)),lastOrdinarySweep:p.getProperty('MASTER_TRACKER_LAST_SWEEP')||''}));
}

function masterConfidentialMonths_(){
 const actor=masterSourceActor_(),gbv=schema.registers.find(r=>r.formNumber==='CR-016');
 const months=new Set([Utilities.formatDate(new Date(),'Asia/Dhaka','yyyy-MM')]);
 function collect(sheet,col){
  if(!sheet||sheet.getLastRow()<2)return;
  const last=sheet.getLastRow();for(let i=2;i<=last;i+=2000){
   for(const [v] of sheet.getRange(i,col,Math.min(2000,last-i+1),1).getValues()){
    const date=v instanceof Date?Utilities.formatDate(v,'Asia/Dhaka','yyyy-MM-dd'):String(v);
    if(validDate(date))months.add(date.slice(0,7));
   }
  }
 }
 const gbvSheet=requiredRegisterBook_(clinicalBooks_(actor,gbv),gbv).getSheetByName(gbv.tab);
 if(gbvSheet&&gbvSheet.getLastRow()>1){verifyHeaders_(gbvSheet,headers_(gbv),gbv);collect(gbvSheet,sheetFields_(gbv).findIndex(f=>String(f.id)===gbv.serviceDateField)+6);}
 const book=mhpssBook_(actor);
 for(const tab of Object.values(mhpssTables))collect(mhpssSheet_(book,tab),7);
 return [...months].sort();
}
function reconcileConfidentialMasters_(){
 if(!masterConfigured_())throw Error('Initialize master trackers first.');
 const p=masterProperties_();let state=JSON.parse(p.getProperty('MASTER_CONFIDENTIAL_SWEEP')||'null');
 if(!state){state={months:masterConfidentialMonths_(),index:0,epoch:p.getProperty('MASTER_TRACKER_DIRTY_T5')||'',allEpoch:p.getProperty('MASTER_TRACKER_DIRTY_ALL')||''};}
 const month=state.months[state.index];if(!month)throw Error('Confidential reconciliation state invalid.');
 refreshConfidentialMasterMonth_(month);
 state.index++;
 const done=state.index===state.months.length;
 if(done){
  p.setProperty('MASTER_CONFIDENTIAL_SWEEP','null');
  if((p.getProperty('MASTER_TRACKER_DIRTY_T5')||'')===state.epoch)p.setProperty('MASTER_TRACKER_DIRTY_T5','');
  if(['T1','T2','T3','T4','T5'].every(k=>!p.getProperty('MASTER_TRACKER_DIRTY_'+k))&&(p.getProperty('MASTER_TRACKER_DIRTY_ALL')||'')===state.allEpoch)p.setProperty('MASTER_TRACKER_DIRTY_ALL','');
 }else p.setProperty('MASTER_CONFIDENTIAL_SWEEP',JSON.stringify(state));
 const result={month,done,remaining:state.months.length-state.index};console.info(JSON.stringify(result));return result;
}
// Optional time-driven Apps Script trigger (set by the owner). At most one
// bounded ordinary sweep or one confidential month per invocation.
function runMasterTrackerMaintenance_(){
 if(!masterConfigured_())return {configured:false};
 // At the first maintenance wake of a new calendar year, make that folder
 // even if there has not yet been a clinical submission. The same lock
 // serializes creation against a simultaneous save.
 const yearLock=LockService.getScriptLock();if(!yearLock.tryLock(1500))return {configured:true,busy:true};
 let lane=null;
 try{
  masterYearFolder_(Utilities.formatDate(new Date(),'Asia/Dhaka','yyyy'),new Map(),true);
  const p=masterProperties_(),sweep=JSON.parse(p.getProperty('MASTER_TRACKER_SWEEP')||'{"index":0,"row":2}');
  const ordinary=['T1','T2','T3','T4','ALL'].some(k=>p.getProperty('MASTER_TRACKER_DIRTY_'+k))||sweep.row>2||sweep.index>0;
  const confidential=!!p.getProperty('MASTER_TRACKER_DIRTY_T5')||!!JSON.parse(p.getProperty('MASTER_CONFIDENTIAL_SWEEP')||'null');
  // Reserve the next turn under the lock before executing work. Even repeated
  // failures cannot monopolize maintenance. Both sweep cursors stay independent.
  if(confidential&&(!ordinary||p.getProperty('MASTER_MAINTENANCE_NEXT')!=='ordinary')){
   p.setProperty('MASTER_MAINTENANCE_NEXT','ordinary');lane='confidential';
  }else if(ordinary){p.setProperty('MASTER_MAINTENANCE_NEXT','confidential');lane='ordinary';}
 }finally{yearLock.releaseLock();}
 if(lane==='confidential')return reconcileConfidentialMasters_();
 if(lane==='ordinary')return reconcileMasterTrackers_();

 return {configured:true,pending:false};
}

// Owner-only reconciliation check: source receipt keys are compared against
// both tracker copies. No source values, keys or workbook IDs are logged.
// Any duplicate, extra or missing key means reporting must remain provisional.
function verifyMasterTrackerCoverage_(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(15000))throw Error('Master tracker busy.');
 try{
  if(!masterConfigured_())throw Error('Initialize master trackers first.');
  const expected={T1:new Map(),T2:new Map(),T3:new Map(),T4:new Map(),ALL:new Map()},duplicate={T1:0,T2:0,T3:0,T4:0,ALL:0},cache=new Map();
  const gaps=Object.fromEntries(Object.keys(expected).map(k=>[k,dvGapCounters_()]));
  for(const r of schema.registers.filter(r=>!r.sensitive&&masterTrackerFor(r.formNumber)!=='T5')){
   const k=masterTrackerFor(r.formNumber),sh=requiredRegisterBook_(clinicalBooks_(masterSourceActor_(),r),r).getSheetByName(r.tab);
   if(!sh||!sh.getLastRow()){gaps[k].unavailableSources++;continue;}
   const heads=headers_(r),probe=dvSourceProbe_(r);verifyHeaders_(sh,heads,r);
   const width=Math.min(heads.length,sh.getLastColumn()),step=Math.max(1,Math.floor(40000/width));
   for(let i=2,last=sh.getLastRow();i<=last;i+=step){
    for(const row of sh.getRange(i,1,Math.min(step,last-i+1),width).getValues()){
     const year=probe(row,gaps[k]);if(!year)continue;
     const key=r.formNumber+'|'+row[0];
     for(const group of [k,'ALL']){if(expected[group].has(key))duplicate[group]++;expected[group].set(key,year);}
    }
   }
  }
  for(const key of Object.keys(gaps.ALL))for(const k of ['T1','T2','T3','T4'])gaps.ALL[key]+=gaps[k][key];
  const result=[];
  for(const k of Object.keys(expected)){
   const actual=new Map();let duplicates=0,wrongYear=0;
   for(const desc of masterPartList_(k,cache)){
    const p=masterPart_(k,desc.year,desc.part,cache),sh=p.sheet,yearCol=p.layout.positions.get('@year')+1;
    for(let i=2;i<=sh.getLastRow();i+=5000){
     const n=Math.min(5000,sh.getLastRow()-i+1),keys=sh.getRange(i,1,n,1).getDisplayValues(),years=sh.getRange(i,yearCol,n,1).getDisplayValues();
     keys.forEach(([key],j)=>{if(!key||k==='ALL'&&(/^CR-(016|040)\|/.test(key)))return;if(actual.has(key))duplicates++;actual.set(key,desc.year);
      if(years[j][0]!==desc.year||expected[k].has(key)&&expected[k].get(key)!==desc.year)wrongYear++;
     });
    }
   }
   const missing=[...expected[k].keys()].filter(x=>!actual.has(x)).length,extra=[...actual.keys()].filter(x=>!expected[k].has(x)).length;
   const correct=!missing&&!extra&&!duplicates&&!duplicate[k]&&!wrongYear;if(!correct)masterDirty_(k);
   const provisional=Object.values(gaps[k]).some(Boolean);
   result.push({tracker:k,gaps:gaps[k],provisional,sourceCount:expected[k].size,masterCount:actual.size,missing,extra,wrongYear,duplicateSourceKeys:duplicate[k],duplicateMasterKeys:duplicates,keysMatch:correct,correct:correct&&!provisional});
  }
  console.info(JSON.stringify(result));return result;
 }finally{lock.releaseLock();}
}

// Apps Script HTMLService exposes public global functions to google.script.run.
// Never interpret a web-app effective identity alone as owner authorization.
// The active, effective identities must both be known and equal for any
// public maintenance entry point. Anonymous and different-account calls fail.
function masterRequireOwner_(){
 const active=String(Session.getActiveUser().getEmail()||'').toLowerCase();
 const effective=String(Session.getEffectiveUser().getEmail()||'').toLowerCase();
 if(!active||active!==effective||!masterAllowedPrincipals_().has(active))throw Error('Restricted master maintenance. Run as an approved owner in the Apps Script editor.');
 return active;
}
function initializeMasterTrackers(){masterRequireOwner_();return initializeMasterTrackers_();}
function listMasterTrackerPartitions(){masterRequireOwner_();return listMasterTrackerPartitions_();}
function reconcileMasterTrackers(){masterRequireOwner_();return reconcileMasterTrackers_();}
function refreshConfidentialMasterMonth(month){masterRequireOwner_();return refreshConfidentialMasterMonth_(month);}
function refreshConfidentialMaster(){masterRequireOwner_();return refreshConfidentialMaster_();}
function masterTrackerStatus(){masterRequireOwner_();return masterTrackerStatus_();}
function reconcileConfidentialMasters(){masterRequireOwner_();return reconcileConfidentialMasters_();}
function runMasterTrackerMaintenance(){masterRequireOwner_();return runMasterTrackerMaintenance_();}
function verifyMasterTrackerCoverage(){masterRequireOwner_();return verifyMasterTrackerCoverage_();}
// Installs a private handler (not callable by google.script.run). Retains the
// established owner and trigger identity; replaces only superseded triggers
// for this exact maintenance job, never unrelated triggers.
function installMasterTrackerMaintenance(){
 const owner=masterRequireOwner_();if(!masterConfigured_())throw Error('Initialize master trackers first.');
 const p=masterProperties_(),old=ScriptApp.getProjectTriggers().filter(t=>['masterMaintenanceTrigger_','runMasterTrackerMaintenance'].includes(t.getHandlerFunction()));
 const existing=old.find(t=>t.getHandlerFunction()==='masterMaintenanceTrigger_');
 const trigger=existing||ScriptApp.newTrigger('masterMaintenanceTrigger_').timeBased().everyHours(1).create();
 p.setProperty('MASTER_TRIGGER_OWNER',owner);p.setProperty('MASTER_TRIGGER_ID',trigger.getUniqueId());
 for(const t of old)if(t.getUniqueId()!==trigger.getUniqueId())ScriptApp.deleteTrigger(t);
 console.info('Hourly restricted master maintenance configured.');return {configured:true};
}
function masterMaintenanceTrigger_(event){
 const p=masterProperties_(),owner=String(Session.getEffectiveUser().getEmail()||'').toLowerCase();
 if(!owner||owner!==p.getProperty('MASTER_TRIGGER_OWNER')||!masterAllowedPrincipals_().has(owner)||String(event?.triggerUid||'')!==p.getProperty('MASTER_TRIGGER_ID'))throw Error('Restricted master maintenance trigger.');
 // Do not return record values or URLs to an external caller.
 runMasterTrackerMaintenance_();
}

