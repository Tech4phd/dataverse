import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {fixture,schema} from './clinical-fixture.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const {api,sheets,ops}=fixture();
for(const f of ['master-trackers-model.js','register-dashboard-model.js','master-dashboard-model.js','MasterDashboard.gs'])vm.runInContext(read('src/'+f),api,{filename:f});
vm.runInContext('const masterColumnMap_='+read('src/master-columns.json')+';\n'+read('src/MasterTrackers.gs')+'\n'+read('src/MasterRecords.gs'),api);
const q={from:'2026-01-01',to:'2026-12-31',pageSize:2,cursor:null};
const opd=schema.registers.find(r=>r.formNumber==='CR-001'),ncd=schema.registers.find(r=>r.formNumber==='CR-002'),gbv=schema.registers.find(r=>r.formNumber==='CR-016');
const profilePermissions={OPD:{read:'all',write:true},NCD:{read:'all',write:true},[gbv.tab]:{read:'all',write:true}};
let revoked=false;
api.operator_=(token,tab,action)=>{
 if(token==='bad')throw Error('Sign in again.');
 const admin=token==='admin',permissions=token==='own'||revoked?{OPD:{read:'own'},NCD:{read:'own'}}:profilePermissions,userId=token==='own'?'alice':'admin';
 if(action==='profile')return {userId,role:'custom',admin,permissions,spreadsheetId:'general',editScope:''};
 if(action==='read'&&permissions[tab])return {userId,admin,spreadsheetId:'general',readScope:permissions[tab].read};
 throw Error('Access denied for this register.');
};
const book=api.clinicalBooks_({spreadsheetId:'general'},opd).general;
function source(register,workbook,marker){
 const sheet=workbook.insertSheet(register.tab),p=api.mdProjection_(register);sheet.rows.push(Array.from(api.headers_(register)));
 for(let i=0;i<4;i++){
  const values={patientId:'PHD-DEMO'+String(i).padStart(6,'0'),serviceFacility:i%2?'Camp 4':'Camp 21',c3:marker+' '+i,dobSource:'',dob:'',lastEditRequest:'',entrySignature:'demo signature'};
  values[p.date]='2026-05-01';values[p.age.id]='32 years';values[p.sex.id]=i%2?'Male':'Female';if(p.community)values[p.community]='RC';
  const receipt='00000000-0000-4000-8000-'+String(i+1).padStart(12,'0');
  sheet.rows.push([receipt,'2026-05-01',i%2?'bob':'alice',i===3?'Flagged':'','serial',...api.sheetFields_(register).map(f=>values[f.id]??'')]);
 }
 return sheet;
}
source(opd,book,'Synthetic OPD patient');source(ncd,book,'Synthetic NCD patient');
source(gbv,api.clinicalBooks_({spreadsheetId:'general'},gbv).srh,'EXCLUDE CONFIDENTIAL PERSON');
const first=api.masterTrackerRecords('admin','ALL',q);
assert.equal(first.columns.length,780);assert.equal(first.records.length,2);assert.ok(first.records.every(r=>r.editable&&r.tab==='OPD'&&r.values.length===780));
assert.equal(first.confidential.state,'excluded');assert.ok(first.next);
const formCol=first.columns.findIndex(c=>c.id==='@form'),keyCol=first.columns.findIndex(c=>c.id==='@key'),patientCol=first.columns.findIndex(c=>c.id==='@patient');
assert.ok(first.records.every(r=>r.values[formCol]===r.code&&r.values[keyCol]===r.code+'|'+r.receipt&&String(r.values[patientCol]).startsWith('PHD-DEMO')));
assert.ok(first.records[0].values.includes('Not applicable'));
const collected=[...first.records];let cursor=first.next,iterations=0;
while(cursor){assert.ok(++iterations<10);const page=api.masterTrackerRecords('admin','ALL',{...q,cursor});collected.push(...page.records);cursor=page.next;}
assert.equal(collected.length,8);assert.equal(new Set(collected.map(r=>r.code+'|'+r.receipt)).size,8);assert.ok(!JSON.stringify(collected).includes('EXCLUDE CONFIDENTIAL PERSON'));
const own=api.masterTrackerRecords('own','ALL',{...q,pageSize:50});assert.equal(own.records.length,4);assert.ok(own.records.every(r=>!r.editable&&r.values[first.columns.findIndex(c=>c.id==='@by')]==='alice'));assert.equal(own.scope.partial,true);
const filter=api.masterTrackerRecords('reader','ALL',{...q,pageSize:50,services:['CR-002'],facilities:['Camp 4'],sexes:['Male'],ageBands:['18–59'],communities:['RC'],columnFilters:{'@by':['bob'],'@form':['CR-002']},search:'synthetic ncd'});assert.equal(filter.records.length,2);assert.ok(filter.records.every(r=>!r.editable));
const disjoint=api.masterTrackerRecords('reader','T1',{...q,pageSize:50,columnFilters:{'@facility':['Camp 4','Camp 21'],'@by':['bob','alice']}});assert.equal(disjoint.records.length,8);
assert.throws(()=>api.masterTrackerRecords('reader','ALL',{...q,cursor:first.next}),/access changed/); // cursor bound to admin identity/permissions
assert.throws(()=>api.masterTrackerRecords('admin','ALL',{...q,search:'different',cursor:first.next}),/access changed/);
assert.throws(()=>api.masterTrackerRecords('admin','T1',{...q,pageSize:51}),/valid master record/);
assert.throws(()=>api.masterTrackerRecords('admin','T1',{...q,columnFilters:{'unsafe arbitrary key':['x']}}),/valid master record/);
assert.throws(()=>api.masterTrackerRecords('own','ALL',{...q,services:['CR-016']}),/valid master/);
assert.equal(api.masterTrackerRecords('admin','T5',{...q,pageSize:50}).records.length,0);
assert.equal(api.masterTrackerRecords('admin','ALL',{...q,services:['CR-016'],pageSize:50}).records.length,0);
assert.throws(()=>api.masterTrackerRecords('bad','ALL',q),/Sign in again/);
const old=api.operator_;let profileCalls=0;api.operator_=(...args)=>{if(args[2]==='profile'&&++profileCalls===2)revoked=true;return old(...args);};assert.throws(()=>api.masterTrackerRecords('admin','ALL',q),/Access denied/);
assert.equal(ops.writes,0);
console.log('PASS 780-column exact union, receipt/CR lineage, no structural N/A padding errors, cross-register stable pagination, exact multi-filter/search, all/own, admin edit gate, cursor binding, T5 exclusion and revocation; no writes.');
// A rare match beyond the safety scan chunk is not reported as absent: the
// bounded continuation eventually reaches it without skipping source rows.
revoked=false;api.operator_=old;
const bulk=sheets.get('OPD'),template=bulk.rows[1].slice(),column=api.sheetFields_(opd).findIndex(f=>f.id==='c3')+5;
bulk.rows[1][column]='Rare unique table needle';
for(let i=0;i<6100;i++){let r=template.slice();r[column]='Bulk synthetic record '+i;bulk.rows.push(r);}
let rare=api.masterTrackerRecords('admin','T1',{...q,services:['CR-001'],search:'Rare unique table needle',pageSize:50});assert.equal(rare.records.length,0);assert.equal(rare.scanLimited,true);assert.ok(rare.next);
let rarePages=0,found=[];while(rare.next){assert.ok(++rarePages<10);rare=api.masterTrackerRecords('admin','T1',{...q,services:['CR-001'],search:'Rare unique table needle',pageSize:50,cursor:rare.next});found.push(...rare.records);}
assert.equal(found.length,1);
console.log('PASS bounded empty scan returns continuation and next page finds rare match.');
