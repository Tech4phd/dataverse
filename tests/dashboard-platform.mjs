// Synthetic data only; tests shared filtering, paging, raw export controls,
// package formats, no source mutation, and fail-closed audit authorization.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {fixture,schema} from './clinical-fixture.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const {api,props,ops}=fixture();
api.CAMP_UPAZILAS=JSON.parse(read('photo-apps-script/Server.gs').match(/^const CAMP_UPAZILAS = (.+);$/m)[1]);
api.registerDashboardHostAreas_=Object.fromEntries(Object.entries(JSON.parse(read('src/host-locations.json'))).map(([k,v])=>[k,v.map(([name,aliases])=>[name,aliases])]));
for(const file of ['master-trackers-model.js','register-dashboard-model.js','master-dashboard-model.js','MasterDashboard.gs'])vm.runInContext(read('src/'+file),api,{filename:file});
vm.runInContext('const masterColumnMap_='+read('src/master-columns.json')+';\n'+read('src/MasterTrackers.gs')+'\n'+read('src/MasterRecords.gs')+'\n'+read('src/RegisterDashboard.gs')+'\n'+read('src/DashboardRecords.gs'),api);
const register=schema.registers.find(r=>r.tab==='OPD'),sensitive=schema.registers.find(r=>r.sensitive);
const permissions={OPD:{read:'all'},[sensitive.tab]:{read:'all'}};
api.operator_=(token,tab,action)=>{
 const admin=token==='admin'||token==='otherAdmin',userId=token==='own'?'alice':token,perms=token==='own'?{OPD:{read:'own'}}:permissions;
 if(action==='admin-edit'&&!admin||action==='read'&&!perms[tab])throw Error('Access denied');
 return {userId,admin,role:admin?'admin':'reader',permissions:perms,readScope:perms[tab]?.read,spreadsheetId:'general',editScope:''};
};
const audit=[];api.liveAuditRecord_=(...args)=>audit.push(args);
const sheet=api.clinicalBooks_({spreadsheetId:'general'},register).general.insertSheet(register.tab),fields=api.sheetFields_(register);
sheet.rows.push(Array.from(api.headers_(register)));
const synthetic=api.registerDashboardDemoRows_(register,'2026-12-31');
for(let i=0;i<synthetic.length;i++){
 const row=synthetic[i];sheet.rows.push([row.receipt,'2026-12-31',i%2?'bob':'alice',row.flags,'serial',...fields.map(f=>row.values[f.id]??'')]);
}
const legacy=sheet.rows[1].slice();legacy[0]='legacy-id';legacy[fields.findIndex(f=>f.id===register.serviceDateField)+5]='';sheet.rows.push(legacy);
const base={from:'2026-12-01',to:'2026-12-31',interval:'month',filters:{recordLink:['linked']},pageSize:4,cursor:null};
const aggregate=api.registerDashboard('admin','OPD',base);
let page=api.registerDashboardRecords('admin','OPD',base),all=[...page.records];
assert.ok(page.columns.length>20);assert.ok(page.records.every(r=>r.editable));
while(page.next){page=api.registerDashboardRecords('admin','OPD',{...base,cursor:page.next});all.push(...page.records);}
assert.equal(all.length,aggregate.totals.rows);assert.equal(all.length,14);
assert.ok(aggregate.breakdowns.length&&aggregate.breakdowns.every(b=>b.multi||b.rows.reduce((a,r)=>a+r.count,0)===aggregate.totals.rows));
const own=api.registerDashboardRecords('own','OPD',{...base,pageSize:50});assert.ok(own.records.every(r=>!r.editable&&r.values[2]==='alice'));
assert.throws(()=>api.registerDashboardRecords('admin',sensitive.tab,base),/Access denied/);
const p1=api.registerDashboardRecords('admin','OPD',base);
assert.throws(()=>api.registerDashboardRecords('admin','OPD',{...base,search:'different',cursor:p1.next}),/access changed/);
assert.throws(()=>api.registerDashboardRecords('admin','OPD',{...base,columnFilters:{unknown:['x']}}),/valid master record/);
assert.throws(()=>api.dashboardExportRecords('admin','register','OPD','full','csv',base),/explicit owner approval/);
props.set('DASHBOARD_RAW_EXPORT_USERS','["admin"]');
assert.throws(()=>api.dashboardExportRecords('otherAdmin','register','OPD','full','csv',base),/explicit owner approval/);
assert.throws(()=>api.dashboardExportRecords('reader','register','OPD','full','csv',base),/Access denied/);
assert.throws(()=>api.dashboardExportRecords('admin','register',sensitive.tab,'full','csv',base),/explicit owner approval/);
assert.throws(()=>api.dashboardExportRecords('admin','master','T5','full','csv',base),/explicit owner approval/);
const exported=api.dashboardExportRecords('admin','register','OPD','full','python',{cursor:null,pageSize:50});
assert.equal(exported.records.length,16);assert.ok(exported.records.some(r=>r.receipt==='legacy-id'));assert.equal(audit.length,1);assert.equal(audit[0][1],'dashboard export');assert.equal(audit[0][7],true);assert.deepEqual(Array.from(audit[0][4]),[]);
const filtered=api.dashboardExportRecords('admin','register','OPD','filtered','r',{...base,pageSize:50});assert.equal(filtered.records.length,14);
const grand=api.dashboardExportRecords('admin','master','ALL','full','xlsx',{cursor:null,pageSize:50});assert.equal(grand.records.length,16);assert.equal(grand.columns.length,780);assert.ok(grand.records.every(r=>r.tab==='OPD'));
api.liveAuditRecord_=()=>{throw Error('Audit store unavailable');};assert.throws(()=>api.dashboardExportRecords('admin','register','OPD','full','json',{pageSize:50}),/Audit store unavailable/);assert.equal(ops.writes,0);
const js=vm.createContext({console,Date});vm.runInContext(read('src/dashboard-export.js'),js);
const columns=[{id:'id',label:'ID'},{id:'note',label:'Note'}],rows=[['001','=SUM(A1)'],['002','a,"b"']];
const csv=js.dashboardCsv_(columns.map(c=>c.label),rows);assert.ok(csv.includes("'=SUM(A1)")&&csv.includes('a,""b""'));
const pkg=js.dashboardPackage_(columns,rows,{scope:'filtered'},'zip');assert.deepEqual(JSON.parse(pkg['dataset.json']).rows,rows);assert.ok(pkg['analysis.py'].includes('pandas'));assert.ok(pkg['analysis.R'].includes('jsonlite'));
let scans=0;const pages=[{columns,records:[{code:'CR-001',receipt:'a',values:rows[0]}],next:{index:0,row:2}},{columns,records:[{code:'CR-001',receipt:'b',values:rows[1]}],next:null}];
const collected=await js.dashboardCollectExport_(async()=>pages[scans++],null,columns,[0]);assert.deepEqual(JSON.parse(JSON.stringify(collected.rows)),[['001'],['002']]);assert.equal(collected.next,null);
console.log('PASS shared register/master source scan, contextual filtered charts, authorization, full history (including undated), filtered records, confidential exclusion, strict audit, CSV formula safety, Python/R packages and bounded export collector.');
api.dashboardCheckPeriod_(register,'2026-01-01');
props.set('DASHBOARD_CLOSED_THROUGH_CR-001','2026-12-31');
assert.throws(()=>api.dashboardCheckPeriod_(register,'2026-12-31','2027-01-02'),/closed/);
api.dashboardCheckPeriod_(register,'2027-01-01');
await assert.rejects(js.dashboardCollectExport_(async()=>pages[0],null,columns,[0],{single:true,selected:['CR-001|b']}),/changed/);
console.log('PASS period cutoff and changed selection checks.');
