import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {fixture,schema} from './clinical-fixture.mjs';
const {api}=fixture(),read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
vm.runInContext(read('src/master-trackers-model.js')+'\nconst masterColumnMap_='+read('src/master-columns.json')+';\n'+read('src/MasterTrackers.gs'),api);
assert.equal(api.masterPartTitle_('ALL','2027',1),'PHD Dataverse - 2027 - ALL - Grand Master Tracker - P001');
assert.equal(api.masterPartTitle_('ALL','2027',2),'PHD Dataverse - 2027 - ALL - Grand Master Tracker - P002');
assert.equal(api.masterPartMaxRow_({layout:api.masterLayout_('ALL')})-1,25640);
const map=(key,date)=>new Map([['@key',key],['@form','CR-001'],['@service','OPD'],['@kind','Register record'],['@date',date]]);
assert.equal(api.masterYear_(map('a','2026-12-31')),'2026');assert.equal(api.masterYear_(map('b','2027-01-01')),'2027');
assert.equal(api.masterYear_(map('bad','2027-02-30')),'Unallocated');
assert.equal(api.masterYear_(api.masterAggregateRow_('CR-040','MHPSS','2026-12','contacts',12)),'2026');
// Mock only external Sheets/Drive storage. Exercise the actual partition
// planning/upsert/move/recovery, including over-capacity and stale copies.
const parts=new Map();
api.masterFolder_=()=>({});
api.masterPartList_=(target,cache)=>{const ck='mocklist:'+target;if(!cache.has(ck))cache.set(ck,[...parts.values()].filter(p=>p.target===target).map(({target,year,part,id})=>({target,year,part,id})).sort((a,b)=>a.year.localeCompare(b.year)||a.part-b.part));return cache.get(ck);};
api.masterPart_=(target,year,part,cache,create=false)=>{
 const id=target+'|'+year+'|'+part;
 if(!parts.has(id)){
  assert(create,'read missing partition');const list=api.masterPartList_(target,cache),rows=[api.masterLayout_(target).headers];
  const sheet={getLastRow:()=>{let i=rows.length;while(i>1&&!rows[i-1]?.[0])i--;return i;},
    getRange(r,c,n=1,w=1){return {getDisplayValues:()=>Array.from({length:n},(_,i)=>Array.from({length:w},(_,j)=>String(rows[r-1+i]?.[c-1+j]??''))),getDisplayValue:()=>String(rows[r-1]?.[c-1]??''),clearContent(){for(let i=0;i<n;i++)rows[r-1+i]=[];}}}};
  const p={id,target,year,part,rows,sheet,layout:api.masterLayout_(target)};parts.set(id,p);list.push({id,target,year,part});list.sort((a,b)=>a.year.localeCompare(b.year)||a.part-b.part);
 }
 return parts.get(id);
};
api.masterPartMaxRow_=()=>4; // 3 data rows per partition in this test.
let fail=false;
api.masterPartWrite_=(p,start,rows)=>{if(fail&&p.year==='2028')throw Error('simulated destination failure');assert(start+rows.length-1<=4);rows.forEach((r,i)=>p.rows[start+i-1]=Array.from(r));};
const active=target=>[...parts.values()].filter(p=>p.target===target).flatMap(p=>p.rows.slice(1).filter(r=>r[0]).map(r=>({key:r[0],year:p.year,part:p.part,cellYear:r[p.layout.positions.get('@year')]})));
let first=[...Array.from({length:7},(_,i)=>map('A'+i,'2027-05-01')),map('B','2026-12-31'),map('C','')];
api.masterUpsert_('ALL',first,true);
assert.deepEqual(active('ALL').filter(x=>x.year==='2027').map(x=>x.part),[1,1,1,2,2,2,3]);
assert.equal(active('ALL').length,9);
assert(active('ALL').every(x=>x.year===x.cellYear));
api.masterUpsert_('ALL',first,false);assert.equal(active('ALL').length,9,'reconciliation idempotent');
api.masterUpsert_('ALL',[map('B','2027-01-01')],false);
assert.equal(active('ALL').filter(x=>x.key==='B').length,1);assert.equal(active('ALL').find(x=>x.key==='B').year,'2027');
fail=true;assert.throws(()=>api.masterUpsert_('ALL',[map('C','2028-01-01')],false));assert.equal(active('ALL').find(x=>x.key==='C').year,'Unallocated');
fail=false;api.masterUpsert_('ALL',[map('C','2028-01-01')],false);assert.equal(active('ALL').find(x=>x.key==='C').year,'2028');
assert.equal(active('ALL').length,9);
// Simulate a stale copy left by an interruption after the new append.
const c=parts.get('ALL|2028|1').rows[1];
const old=parts.get('ALL|Unallocated|1');old.rows[1]=[...c];assert.equal(active('ALL').filter(x=>x.key==='C').length,2);
api.masterUpsert_('ALL',[map('C','2028-01-01')],false);assert.equal(active('ALL').filter(x=>x.key==='C').length,1);
api.masterUpsert_('T1',first,true);assert.equal(active('T1').length,9);
api.DriveApp={Access:{PRIVATE:'private'}};
const u=email=>({getEmail:()=>email});
const safe={isTrashed:()=>false,getSharingAccess:()=> 'private',getOwner:()=>u('owner@example.org'),getEditors:()=>[u('admin@example.org')],getViewers:()=>[]};
api.masterAssertRestricted_(safe,new Set(['owner@example.org','admin@example.org']));
assert.throws(()=>api.masterAssertRestricted_({...safe,getSharingAccess:()=> 'anyone'},new Set(['owner@example.org','admin@example.org'])));
assert.throws(()=>api.masterAssertRestricted_({...safe,getViewers:()=>[u('unapproved@example.org')]},new Set(['owner@example.org','admin@example.org'])));
console.log('PASS year routing, invalid dates to Unallocated, 50k capacity via same-year parts, dual tracker layouts, receipt idempotence, correction across years, retry, stale duplicate repair and sharing restriction.');
api.masterAllowedPrincipals_=()=>new Set(['owner@example.org','admin@example.org']);
api.Session={getActiveUser:()=>u(''),getEffectiveUser:()=>u('owner@example.org')};
for(const f of ['initializeMasterTrackers','listMasterTrackerPartitions','reconcileMasterTrackers','refreshConfidentialMaster','masterTrackerStatus','reconcileConfidentialMasters','runMasterTrackerMaintenance','verifyMasterTrackerCoverage','installMasterTrackerMaintenance'])assert.throws(()=>api[f](),/Restricted master maintenance/);
api.Session.getActiveUser=()=>u('admin@example.org');assert.throws(()=>api.masterRequireOwner_(),/Restricted/);
api.Session.getActiveUser=()=>u('owner@example.org');assert.equal(api.masterRequireOwner_(),'owner@example.org');
console.log('PASS owner-only public Apps Script maintenance entry points reject anonymous and mismatched active identities.');
