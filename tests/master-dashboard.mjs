import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {fixture,schema} from './clinical-fixture.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const {api,ops}=fixture();
for(const file of ['master-trackers-model.js','register-dashboard-model.js','master-dashboard-model.js','MasterDashboard.gs'])vm.runInContext(read('src/'+file),api,{filename:file});
const q={from:'2026-01-01',to:'2026-12-31'},all=Array.from(api.masterDashboardServices_('ALL')).map(x=>x.code);
assert.equal(all.length,48);
const demo=api.masterDashboardDemo('ALL',q,'2027-01-01');
assert.equal(demo.summary.records,46*15);assert.ok(demo.summary.uniquePatients<demo.byService.reduce((n,s)=>n+s.uniquePatients,0));
assert.equal(demo.byGroup.reduce((n,g)=>n+g.records,0),demo.summary.records);
assert.equal(demo.byFacility.reduce((n,s)=>n+s.records,0),demo.summary.records);
assert.equal(demo.byMonth.length,12);assert.equal(demo.byMonth.reduce((n,s)=>n+s.records,0),demo.summary.records);
assert.equal(demo.byFacility.find(x=>x.facility==='@unallocated').records,46);
assert.equal(demo.confidential.state,'demo');assert.ok(demo.confidential.rows.some(r=>r.count===null));
assert.ok(!/PHD-DEMO|00000000-0000-4000|Example flag/.test(JSON.stringify(demo)));
const limited=api.masterDashboardDemo('T1',q,'2027-01-01',['CR-001','CR-002']);
assert.equal(limited.summary.records,30);assert.equal(limited.scope.registers.length,2);assert.equal(limited.scope.partial,true);
assert.throws(()=>api.masterDashboardDemo('T1',{...q,services:['CR-016']},'2027-01-01'),/valid master/);
assert.throws(()=>api.masterDashboardDemo('ALL',{...q,facilities:['Refugee address']},'2027-01-01'),/valid master/);
assert.throws(()=>api.masterDashboardDemo('ALL',{from:'2020-01-01',to:'2026-12-31'},'2027-01-01'),/valid master/);
assert.equal(api.masterDashboardDemo('T5',{from:'2026-12-02',to:'2026-12-30'},'2027-01-01').confidential.state,'no-full-months');
assert.equal(api.masterDashboardDemo('T5',{...q,facilities:['Camp 21']},'2027-01-01').confidential.state,'filtered');
// Create synthetic native-source rows in fixture only.
const opd=schema.registers.find(r=>r.formNumber==='CR-001'),ncd=schema.registers.find(r=>r.formNumber==='CR-002');
const book=api.clinicalBooks_({spreadsheetId:'general'},opd).general;
for(const register of [opd,ncd]){
 const sheet=book.insertSheet(register.tab);sheet.rows.push(JSON.parse(JSON.stringify(api.headers_(register))));
 const p=api.mdProjection_(register);
 for(let i=0;i<4;i++){
  const v={patientId:i===3?'':i===2?'PHD-TEST000002':'PHD-TEST000001',serviceFacility:i===3?'RAW EXACT ADDRESS':'Camp 21',dobSource:'',dob:''};
  v[p.date]='2026-05-01';v[p.age.id]='32 years';v[p.sex.id]=i===0?'Male':i===3?'Private note':'Female';v[p.community]='RC';
  sheet.rows.push(['00000000-0000-4000-8000-'+String(i+1).padStart(12,'0'),'2026-05-01',i%2?'bob':'alice',i===3?'Sensitive private note':'','serial',...api.sheetFields_(register).map(f=>v[f.id]||'')]);
 }
}
let revoked=false;
api.operator_=(token,tab,action)=>{
 if(token==='denied')throw Error('Sign in again.');
 const own=token==='own'||revoked,permissions={OPD:{read:own?'own':'all'},NCD:{read:own?'own':'all'}};
 if(action==='profile')return {userId:token==='own'?'alice':'admin',role:'custom',spreadsheetId:'general',permissions,admin:false,editScope:''};
 if(action==='read'&&permissions[tab])return {userId:token==='own'?'alice':'admin',spreadsheetId:'general',readScope:permissions[tab].read};
 throw Error('Access denied for this register.');
};
const live=api.masterTrackerDashboard('all','T1',q);
assert.equal(live.summary.records,8);assert.equal(live.summary.uniquePatients,2);assert.equal(live.summary.unverifiedRecords,2);assert.equal(live.summary.flaggedRecords,2);
assert.equal(live.summary.facilities,1);assert.equal(live.byGroup[0].uniquePatients,2);
assert.equal(live.byService.reduce((n,s)=>n+s.uniquePatients,0),4); // precisely why scope-wide distinct is necessary
assert.equal(live.byFacility.find(x=>x.facility==='@unallocated').records,2);assert.equal(live.scope.partial,true);
assert.ok(!/PHD-TEST|RAW EXACT ADDRESS|Sensitive private note|Private note|00000000-0000-4000/.test(JSON.stringify(live)));
const own=api.masterTrackerDashboard('own','T1',q);assert.equal(own.summary.records,4);assert.equal(own.summary.uniquePatients,2);assert.equal(own.summary.unverifiedRecords,0);
const filtered=api.masterTrackerDashboard('all','T1',{...q,services:['CR-002'],facilities:['Camp 21'],sexes:['Female']});assert.equal(filtered.summary.records,2);assert.equal(filtered.summary.uniquePatients,2);assert.equal(filtered.facets.services.find(s=>s.value==='CR-001').count,null);
assert.throws(()=>api.masterTrackerDashboard('all','T1',{...q,services:['CR-003']}),/valid master/);
assert.throws(()=>api.masterTrackerDashboard('own','T5',q),/Access denied/);
assert.throws(()=>api.masterTrackerDashboard('denied','ALL',q),/Sign in again/);
const old=api.operator_;let pro=0;api.operator_=(...args)=>{if(args[2]==='profile'&&++pro===2)revoked=true;return old(...args);};
assert.throws(()=>api.masterTrackerDashboard('all','T1',q),/Access denied/);
assert.equal(ops.writes,0);
console.log('PASS 48 grouped services; 690 synthetic ordinary rows; cross-register distinct IDs, independent groups and facets; no private row data; all/own scope, denied filters and revocation; location non-inference; confidential monthly/no-slicing guards.');
// Protected live monthly aggregate read: validate routing, keys, threshold,
// and no PHI even when a malformed sheet contains a low count.
const y='2026',privQ=api.masterDashboardQuery_('T5',q,['CR-016','CR-040']),layout=api.masterLayout_?api.masterLayout_('T5'):null;
const keys=['@key','@form','@kind','@period','@metric','@count','@suppression','@patient'];
const pos=new Map(keys.map((k,i)=>[k,i])),rows=[
 ['CR-016|2026-05|Saved confidential service records','CR-016','Confidential monthly aggregate','2026-05','Saved confidential service records','2','Released aggregate','Private person name'],
 ['CR-040|2026-05|Delivered individual contacts','CR-040','Confidential monthly aggregate','2026-05','Delivered individual contacts','7','Released aggregate','Private person name'],
 ['CR-040|2026-05|UNREVIEWED','CR-040','Confidential monthly aggregate','2026-05','UNREVIEWED','99','Released aggregate','Private person name'],
 ['INVALID','CR-040','Confidential monthly aggregate','2026-05','Delivered group sessions','12','Released aggregate','Private person name']
];
let dirty=false;api.masterConfigured_=()=>true;api.masterProperties_=()=>({getProperty:k=>k==='MASTER_TRACKER_DIRTY_T5'?(dirty?'dirty':''):k==='MASTER_YEAR_FOLDER_ID_'+y?'year-folder':''});
api.masterFolder_=()=>({id:'root',approved:new Set()});api.masterPartList_=()=>[{year:y,part:1,id:'verified'}];
api.masterAssertRestricted_=()=>{};api.masterHasParent_=()=>true;api.masterValidateFile_=()=>{};
api.masterPartTitle_=()=> 'expected title';api.DriveApp={getFolderById:()=>({getName:()=>y}),getFileById:()=>({getName:()=> 'expected title'})};
api.SpreadsheetApp.openById=()=>({});
api.masterHeaderSheet_=(_b,_t,init)=>{assert.equal(init,false);return {layout:{positions:pos,headers:keys},sheet:{getLastRow:()=>rows.length+1,getRange:()=>({getDisplayValues:()=>rows})}}};
const confidential=api.masterDashboardConfidential_(privQ,{admin:true},{rows:0,started:Date.now()});assert.equal(confidential.state,'available');assert.equal(confidential.rows.length,2);assert.equal(confidential.rows.find(x=>x.code==='CR-016').count,null);assert.equal(confidential.rows.find(x=>x.code==='CR-040').count,7);assert.ok(!JSON.stringify(confidential).includes('Private person'));
dirty=true;assert.equal(api.masterDashboardConfidential_(privQ,{admin:true},{rows:0,started:Date.now()}).state,'pending');
dirty=false;rows.push(rows[1]);assert.equal(api.masterDashboardConfidential_(privQ,{admin:true},{rows:0,started:Date.now()}).state,'unavailable');
assert.equal(api.masterDashboardConfidential_(privQ,{admin:false},{rows:0,started:Date.now()}).state,'restricted');
console.log('PASS live protected aggregates: monthly whitelist, invalid/duplicate key handling, read-only file open, threshold suppression, dirty-state guard and no PHI.');
