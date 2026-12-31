// Pure and streamed server tests, synthetic records only. No production data.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {fixture,schema} from './clinical-fixture.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const {api,ops}=fixture(),host=JSON.parse(read('src/host-locations.json'));
api.CAMP_UPAZILAS=JSON.parse(read('photo-apps-script/Server.gs').match(/^const CAMP_UPAZILAS = (.+);$/m)[1]);
api.registerDashboardHostAreas_=Object.fromEntries(Object.entries(host).map(([upazila,unions])=>[upazila,unions.map(([name,aliases])=>[name,aliases])]));
for(const file of ['register-dashboard-model.js','RegisterDashboard.gs'])vm.runInContext(read('src/'+file),api,{filename:file});
const today='2026-12-31',base={from:'2026-12-01',to:today,interval:'month'};
const normalized=x=>JSON.parse(JSON.stringify(x));
let count=0;
for(const r of schema.registers){
 const report=api.registerDashboardDemo_(r,base,today);
 assert.equal(report.totals.rows,15,r.tab);
 assert.equal(report.demo,true);
 const source=api.registerDashboardDemoRows_(r,today);
 for(const record of source)for(const f of r.groups.flatMap(g=>g.fields)){
  if(!api.rdFieldActive_(r,f,record.values))assert.equal(record.values[f.id],undefined,r.tab+' inactive '+f.id);
 }
 assert.ok(report.unitLabel&&report.unitLabel!=='Saved register rows','unit label: '+r.tab);
 const text=JSON.stringify(report);
 assert.ok(!/PHD-DEMO|00000000-0000-4000|Synthetic quality warning/.test(text),r.tab+' no raw IDs, receipts or notes');
 if(!r.sensitive){
  assert.equal(report.totals.unique,11,r.tab);
  assert.equal(report.totals.unlinkedRows,1);
  assert.equal(report.trend.reduce((a,b)=>a+b.count,0),15);
  assert.ok(report.facets.length>=3);
  if(r.clinicalLocation)assert.equal(report.locations.reduce((a,b)=>a+b.count,0),15);
  for(const f of report.facets){
   const expected=f.multi?undefined:15;
   if(expected!==undefined)assert.equal(f.options.reduce((a,b)=>a+b.count,0),expected,r.tab+' '+f.key);
  }
  const selected=report.facets.find(f=>f.key==='recordLink');
  const filtered=api.registerDashboardDemo_(r,{...base,filters:{recordLink:[selected.options.find(o=>o.value==='linked').value]}},today);
  assert.equal(filtered.totals.rows,14);
  // Self-excluding facet still shows missing ID option after filtering.
  assert.equal(filtered.facets.find(f=>f.key==='recordLink').options.find(o=>o.value==='unlinked').count,1);
 }
 count++;
}
assert.equal(count,47);
const opd=schema.registers.find(r=>r.tab==='OPD'),geo=api.rdLocationOptions_(),dims=api.registerDashboardDimensions_(opd,geo);
const q=api.rdQuery_(opd,{...base,groupBy:'c5',splitBy:'location'},dims);
const rows=api.registerDashboardDemoRows_(opd,today);
const live=api.registerDashboardAggregation_(opd,rows,q,dims);
const demo=api.registerDashboardDemo_(opd,{...base,groupBy:'c5',splitBy:'location'},today);
assert.deepEqual(normalized(live.table),normalized(demo.table));
assert.deepEqual(normalized(live.totals),normalized(demo.totals));
assert.ok(live.locations.some(r=>r.value.startsWith('camp:')));
assert.ok(live.locations.some(r=>r.value.startsWith('host:')));
assert.ok(live.locations.some(r=>r.value==='refugee-unverified'));
assert.throws(()=>api.rdQuery_(opd,{...base,filters:{c3:['patient name']}},dims),/valid dashboard/);
assert.throws(()=>api.rdQuery_(opd,{...base,filters:{location:['invented village / exact address']}},dims),/valid dashboard/);
assert.throws(()=>api.rdQuery_(opd,{...base,filters:{c5:['raw unrestricted text']}},dims),/valid dashboard/);
assert.throws(()=>api.rdQuery_(opd,{from:'2024-01-01',to:today,interval:'day'},dims),/weekly or monthly/);
const bad={...rows[0],values:{...rows[0].values,c12:'Sensitive exact address',c5:'Sensitive raw value',c20:'Private clinical note'}};
const noRaw=JSON.stringify(api.registerDashboardAggregation_(opd,[bad],q,dims));
assert.ok(!/Sensitive exact address|Sensitive raw value|Private clinical note/.test(noRaw));
const badCamp={...rows[1],values:{...rows[1].values,c12:'Camp 21',refugeeUpazila:'Ukhiya'}};
assert.equal(api.rdLocationValue_(opd,badCamp.values,geo),'refugee-unverified');
const gbv=schema.registers.find(r=>r.sensitive);
assert.throws(()=>api.rdQuery_(gbv,{...base,from:'2026-12-02'},new Map()),/whole-month/);
assert.throws(()=>api.rdQuery_(gbv,{...base,filters:{location:['camp:Camp 21']}},new Map()),/whole-month/);
const privateRows=api.registerDashboardDemoRows_(gbv,today).slice(0,3);
const privateResult=api.registerDashboardAggregation_(gbv,privateRows,api.rdQuery_(gbv,base,new Map()),new Map());
assert.equal(privateResult.totals.rows,null);assert.equal(privateResult.suppressed,true);assert.equal(privateResult.locations,undefined);
const epi=schema.registers.find(r=>r.department==='epi'),delivery=schema.registers.find(r=>r.tab==='SRH Normal Delivery'),chw=schema.registers.find(r=>r.department==='chw');
const epiDemo=api.registerDashboardDemo_(epi,base,today);
assert.equal(epiDemo.specific.currentServiceRecords+epiDemo.specific.historyRecords,15);
assert.equal(epiDemo.specific.recordedCurrentDoses,epiDemo.specific.currentServiceRecords);
const deliveryDemo=api.registerDashboardDemo_(delivery,base,today);
assert.equal(deliveryDemo.specific.recordedLiveBirths,16);assert.equal(deliveryDemo.specific.recordedStillBirths,1);
const chwDemo=api.registerDashboardDemo_(chw,base,today);
assert.ok(chwDemo.specific.referralEvents>0&&chwDemo.specific.serviceTargets>=chwDemo.specific.referralEvents);
assert.ok(chwDemo.specific.uniqueNeedsIdentified<=chwDemo.totals.unique);

// Write only the in-memory test sheet, then exercise the real endpoint.
// Authorization must run before/after the targeted read and filter own rows.
let changed=false;
api.operator_=(token,tab,action)=>{
 if(tab!=='OPD'||action!=='read'||token==='denied')throw Error('Access denied');
 return {readScope:token==='own'||changed?'own':'all',userId:token==='own'?'alice':'admin',spreadsheetId:'general'};
};
const book=api.clinicalBooks_({spreadsheetId:'general'},opd).general,sheet=book.insertSheet('OPD');
sheet.rows.push(normalized(api.headers_(opd)));
const sheetFields=api.sheetFields_(opd);
for(let i=0;i<rows.length;i++){
 const r=rows[i];sheet.rows.push([r.receipt,'2026-12-31',i%2?'bob':'alice',r.flags,'serial',...sheetFields.map(f=>r.values[f.id]||'')]);
}
const liveReport=api.registerDashboard('all','OPD',base);
assert.equal(liveReport.totals.rows,15);
assert.equal(api.registerDashboard('own','OPD',base).totals.rows,8);
assert.throws(()=>api.registerDashboard('denied','OPD',base),/Access denied/);
const original=api.operator_;let calls=0;
api.operator_=(...args)=>{if(++calls===2)changed=true;return original(...args);};
assert.throws(()=>api.registerDashboard('all','OPD',base),/Access denied/);
assert.equal(ops.writes,0);
console.log('PASS 47 register demos, same-model aggregate totals, verified ID and location coverage, filters and cross-tabulation, sensitive monthly suppression, service-specific counts, authorized streamed endpoint and no raw PHI.');

// Test separate MHPSS demo through the same existing protected mhAggregate.
const m=vm.createContext({Date,Map,Set});
vm.runInContext(read('src/mhpss-catalog.js')+'\n'+read('src/mhpss-model.js'),m);
const mh=read('src/mhpss-client.js'),start=mh.indexOf('function mhpssDemoAggregate_('),end=mh.indexOf('function mhpssRenderReport(){',start);
vm.runInContext(mh.slice(start,end),m);
const synthetic=m.mhpssDemoAggregate_('2026-12-01',today,'',today);
assert.equal(synthetic.totals.registered,8);assert.equal(synthetic.totals.individualContacts,12);
assert.equal(synthetic.totals.sessions,2);assert.equal(synthetic.totals.staffActivities,1);
assert.equal(synthetic.totals.anonymousAttendance,4);assert.equal(synthetic.totals.knownUniqueParticipants,8);
assert.ok(synthetic.donors.every(r=>r.state.startsWith('Awaiting')));
assert.ok(!/MH-DEMO|synthetic-14/.test(JSON.stringify(synthetic)));
console.log('PASS 15 synthetic MHPSS events, separate anonymous attendance, known unique people and no donor approval or participant data.');
