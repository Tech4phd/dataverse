import vm from 'node:vm';import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID,createHash} from 'node:crypto';
const read=x=>fs.readFileSync(new URL('../src/'+x,import.meta.url),'utf8');
const props=new Map([['MHPSS_SPREADSHEET_ID','private_mhpss_workbook_test'],['MHPSS_CLINICAL_ACCESS',JSON.stringify({authorizedAdmin:['Camp 21']})]]);
const accounts={
 clinician:{userId:'clinician',role:'custom-clinician',tools:['mhpssClinical'],profile:{station:'Camp 21',designation:'Clinical Psychologist'}},
 other:{userId:'other',role:'custom-clinician',tools:['mhpssClinical'],profile:{station:'Camp 5'}},
 meal:{userId:'meal',role:'custom-meal',tools:['mhpssReport']},
 admin:{userId:'admin',role:'admin',admin:true,tools:['mhpssClinical','mhpssReport'],profile:{station:'Camp 21'}},
 authorizedAdmin:{userId:'authorizedAdmin',role:'admin',admin:true,tools:['mhpssClinical','mhpssReport','mhpssReview']},
 ordinary:{userId:'ordinary',role:'officer-mis',tools:[]}
};
class Sheet{
 constructor(h){this.rows=[Array.from(h)];this.capacity=1000;}
 getLastRow(){return this.rows.length}getMaxRows(){return this.capacity}getMaxColumns(){return this.rows[0].length}
 getRange(r,c,h=1,w=1){const values=()=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>String(this.rows[r+i-1]?.[c+j-1]??'')));const out={getDisplayValues:values,createTextFinder:q=>{const f={matchEntireCell:()=>f,matchCase:()=>f,useRegularExpression:()=>f,findAll:()=>values().flatMap((x,i)=>x[0]===q?[{getRow:()=>r+i}]:[])};return f;},setNumberFormat:()=>out,setValues:data=>{data.forEach((x,i)=>{const row=this.rows[r+i-1]||(this.rows[r+i-1]=[]);x.forEach((v,j)=>row[c+j-1]=typeof v==='string'?v.replace(/^'/,''):v)});return out}};return out;}
 insertRowsAfter(n,m){this.capacity+=m;}
}
let opened=0;const tabs=new Map();const ctx=vm.createContext({Date,operator_:(token,tab,action)=>{assert.equal(action,'profile');if(!accounts[token])throw Error('Sign in again.');return {...accounts[token],spreadsheetId:'general_test_workbook'}},account_:id=>accounts[id],PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})},SpreadsheetApp:{openById:id=>{opened++;assert.equal(id,props.get('MHPSS_SPREADSHEET_ID'));return {getSheetByName:n=>tabs.get(n)}},flush(){}},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},Utilities:{getUuid:randomUUID,formatDate:()=> '2026-12-31'},digest_:s=>createHash('sha256').update(s).digest('hex'),sheetText_:v=>typeof v==='string'&&v!==''?"'"+v:v??'',assertWorkbookCapacity_:()=>{},iycfWorkbookId:'iycf',emergencyWorkbookId:'emergency'});
for(const f of ['mhpss-catalog.js','mhpss-model.js','Mhpss.gs'])vm.runInContext(read(f),ctx,{filename:f});
const m=vm.runInContext('({mhpssHeaders,mhpssTables,mhpssRuleHeaders,mhpssCorrectionHeaders,mhpssCatalog,mhValidate,mhAggregate,mhEstimate,mhYears})',ctx);
for(const n of Object.values(m.mhpssTables))tabs.set(n,new Sheet(m.mhpssHeaders));tabs.set('MHPSS Indicator Rules',new Sheet(m.mhpssRuleHeaders));tabs.set('MHPSS Corrections',new Sheet(m.mhpssCorrectionHeaders));
const call=(...a)=>ctx.mhpssWorkspace(...a);const code=(g,i=0)=>m.mhpssCatalog[g].options[i].id;const assertThrows=(f,p)=>assert.throws(f,p);
assert.equal(Object.keys(m.mhpssCatalog).length,18);assert.equal(Object.values(m.mhpssCatalog).reduce((a,g)=>a+g.options.length,0),121);
assert.equal(call('clinician','access').bulk,true);assert.equal(call('other','access').bulk,false);assert.equal(call('admin','access').bulk,true);assert.equal(call('admin','access').clinical,true);assert.equal(call('admin','access').allFacilities,true);assert.equal(call('admin','access').review,true);assert.equal(call('admin','access').report,true);assert.equal(call('authorizedAdmin','access').clinical,true);
const openedBefore=opened;assertThrows(()=>call('ordinary','lookup','MH-0000000000000000'),/not assigned/);assert.equal(opened,openedBefore);
const newRec={action:'new',facility:'Camp 21',date:'2026-12-01',provider:'Clinical psychologist',name:'Synthetic participant',paperId:'SYN-001',community:'Rohingya',gender:'Female',disability:'Not assessed',dob:'2009-12-02',referralSource:code('1'),primary:code('6'),status:'Delivered / completed',note:'SYNTHETIC-PRIVATE-NOTE'};
const id=randomUUID();
assert.equal(call('clinician','save',{...newRec,dob:'2027-01-01'},id).ok,false);
const first=call('clinician','save',newRec,id);assert.equal(first.ok,true);assert.match(first.participantId,/^MH-[A-Z0-9]{16}$/);
assert.equal(call('clinician','save',newRec,id).replay,true);assert.equal(tabs.get(m.mhpssTables.new).rows.length,2);
assertThrows(()=>call('clinician','save',{...newRec,name:'different'},id),/different content/);
assertThrows(()=>call('clinician','save',newRec,randomUUID()),/already registered/);
assert.equal(call('other','lookup',first.participantId),null);assertThrows(()=>call('meal','lookup',first.participantId),/not assigned/);
assert.equal(call('clinician','lookup','SYN-001').name,newRec.name);
const correction=call('clinician','requestCorrection',{receipt:id,reason:'Synthetic correction',changes:{note:'Updated private synthetic note'}});
assert.equal(correction.ok,true);
assert.equal(call('clinician','requestCorrection',{receipt:id,reason:'Synthetic correction',changes:{note:'Updated private synthetic note'}}).replay,true);
assertThrows(()=>call('clinician','reviewCorrection',{id:correction.id,decision:'Approved'}),/not assigned/);
assert.equal(call('authorizedAdmin','correctionDetail',correction.id).changes.note.old,'SYNTHETIC-PRIVATE-NOTE');
assert.equal(call('authorizedAdmin','reviewCorrection',{id:correction.id,decision:'Approved'}).ok,true);
assert.equal(call('clinician','lookup',first.participantId).history[0].note,'Updated private synthetic note');
assert.equal(tabs.get(m.mhpssTables.new).rows[1][26],'SYNTHETIC-PRIVATE-NOTE');
const follow={action:'returning',participantId:first.participantId,facility:'Camp 21',date:'2026-12-03',provider:'Clinical psychologist',episodeAction:'Existing episode',primary:code('6'),status:'Delivered / completed'};
assert.equal(call('clinician','save',follow,randomUUID()).sequence,2);
assert.equal(tabs.get(m.mhpssTables.returning).rows[1][23],code('6',1));
assertThrows(()=>call('other','save',{...follow,facility:'Camp 5'},randomUUID()),/not found/);
assertThrows(()=>call('clinician','save',{...follow,date:'2026-12-02'},randomUUID()),/precedes/);
assert.equal(call('clinician','save',{...follow,date:'2026-12-04',primary:code('11')},randomUUID()).ok,true);
assertThrows(()=>call('clinician','save',{...follow,date:'2026-12-05'},randomUUID()),/closed/);
assert.equal(call('clinician','save',{...follow,date:'2026-12-05',episodeAction:'Relapse / new episode'},randomUUID()).ok,true);
const group={action:'group',facility:'Camp 21',date:'2026-12-06',provider:'Clinical psychologist',primary:code('13.1'),status:'Delivered / completed',sessionMode:'Group',phase:'New',attendance:[first.participantId],anonymous:[{community:'Host',ageBand:'18+',gender:'Male',disability:'Without disability',count:3}]};
assert.equal(call('clinician','save',group,randomUUID()).ok,true);
assert.equal(call('clinician','save',{...group,sessionMode:'Individual'},randomUUID()).ok,false);
assert.equal(call('clinician','save',{...group,attendance:[first.participantId,first.participantId]},randomUUID()).ok,false);
const reportFilters={from:'2026-12-01',to:'2026-12-31',facility:'Camp 21'};
assertThrows(()=>call('clinician','report',reportFilters),/not assigned/);
let report=call('meal','report',reportFilters);
assert.equal(report.totals.knownUniqueParticipants,1);assert.equal(report.totals.individualContacts,3);assert.equal(report.totals.sessions,1);assert.equal(report.totals.attendance,4);assert.equal(report.totals.anonymousAttendance,3);
assert.equal(report.donors.every(r=>r.state.startsWith('Awaiting')),true);
assert.ok(!JSON.stringify(report).includes('SYNTHETIC-PRIVATE-NOTE')&&!JSON.stringify(report).includes(first.participantId)&&!JSON.stringify(report).includes(newRec.name));
const rules=tabs.get('MHPSS Indicator Rules');for(const c of [code('6'),code('6',1),code('13.1')]){rules.rows.push(['UNOCHA','1.1.3 / HEA/C-CA13/H.9','Camp 21','2026-12-01','2026-12-31',c,'Unique person','MEAL approved','2026-12-01']);rules.rows.push(['DFAT AHP V','OP1.4','Camp 21','2026-12-01','2026-12-31',c,'Contact','MEAL approved','2026-12-01']);}
report=call('meal','report',reportFilters);const unique=report.donors.find(x=>x.donor==='UNOCHA'&&x.id.startsWith('1.1.3'));assert.equal(unique.total,1);assert.equal(unique.anonymousNotDeduplicated,3);
assert.equal(report.donors.find(x=>x.donor==='DFAT AHP V').total,7);
assert.equal(m.mhYears('2008-12-31','2026-12-30'),17);assert.equal(m.mhYears('2008-12-31','2026-12-31'),18);assert.equal(m.mhEstimate('2024-02-29',1,'Years'),'2023-02-28');
const offlineId='MH-9999999999999999',bulkNew={...newRec,name:'Synthetic bulk',paperId:'SYN-BULK',offlineParticipantId:offlineId,dob:'2005-01-01'},bulkReceipt=randomUUID(),followReceipt=randomUUID();
assertThrows(()=>call('other','bulk',[{receipt:bulkReceipt,input:{...bulkNew,facility:'Camp 5'}}]),/not assigned/);
assert.equal(call('clinician','save',bulkNew,bulkReceipt).ok,false);
const entries=[{receipt:bulkReceipt,input:bulkNew},{receipt:followReceipt,input:{...follow,participantId:offlineId,date:'2026-12-03'}}];
const bulk=call('clinician','bulk',entries);assert.equal(bulk.results[0].participantId,offlineId);assert.equal(bulk.results[1].sequence,2);assert.equal(bulk.results.every(r=>r.ok),true);
const countBefore=tabs.get(m.mhpssTables.new).rows.length;
assert.equal(call('clinician','bulk',entries).results.every(r=>r.ok&&r.replay),true);assert.equal(tabs.get(m.mhpssTables.new).rows.length,countBefore);
const mismatch=call('clinician','bulk',[{...entries[0],input:{...bulkNew,facility:'Camp 5'}}]);assert.equal(mismatch.results[0].ok,false);
props.delete('MHPSS_CLINICAL_ACCESS');
const camp5Receipt=randomUUID(),camp5=call('other','save',{...newRec,facility:'Camp 5',paperId:'SYN-CAMP5',name:'Synthetic camp five'},camp5Receipt);assert.equal(camp5.ok,true);
assert.equal(call('clinician','lookup',camp5.participantId),null);
assert.equal(call('admin','lookup',camp5.participantId).name,'Synthetic camp five');
assert.ok(call('admin','access').facilities.includes('Camp 5'));
const adminList=call('admin','adminRecords',{table:'new',query:'Synthetic camp five'});assert.equal(adminList.rows.length,1);assert.equal(adminList.rows[0].facility,'Camp 5');assert.equal(adminList.rows[0].note,undefined);
const detail=call('admin','adminRecordDetail',{table:'new',receipt:camp5Receipt});assert.equal(detail.current.note,newRec.note);assert.equal(detail.current.hash,undefined);
const amended=call('admin','adminRecordDetail',{table:'new',receipt:id});assert.equal(amended.current.note,'Updated private synthetic note');assert.equal(amended.original.note,'SYNTHETIC-PRIVATE-NOTE');assert.equal(amended.amendments.length,1);
for(const role of ['clinician','other','meal','ordinary']){assertThrows(()=>call(role,'adminRecords',{table:'new'}),/not assigned/);assertThrows(()=>call(role,'adminRecordDetail',{table:'new',receipt:id}),/not assigned/);}
const adminOfflineId='MH-7777777777777777';const adminBulk=call('admin','bulk',[{receipt:randomUUID(),input:{...newRec,facility:'Camp 12',paperId:'SYN-CAMP12',name:'Synthetic new facility',offlineParticipantId:adminOfflineId}}]);assert.equal(adminBulk.results[0].ok,true);assert.equal(call('admin','lookup',adminOfflineId).facility,'Camp 12');assert.ok(call('admin','access').facilities.includes('Camp 12'));
const query=call('admin','adminRecords',{table:'new',facility:'Camp 12',query:adminOfflineId});assert.equal(query.rows.length,1);
const groupDetails=call('admin','adminRecords',{table:'group'});assert.equal(groupDetails.rows[0].attendance,4);
const refs=call('admin','adminReference','rules');assert.ok(refs.rows.length);
assertThrows(()=>call('meal','adminReference','rules'),/not assigned/);
const selfCorrection=call('admin','requestCorrection',{receipt:camp5Receipt,reason:'Synthetic',changes:{note:'Admin change'}});assertThrows(()=>call('admin','reviewCorrection',{id:selfCorrection.id,decision:'Approved'}),/validated/);assert.equal(call('authorizedAdmin','reviewCorrection',{id:selfCorrection.id,decision:'Approved'}).ok,true);
props.set('MHPSS_SPREADSHEET_ID','general_test_workbook');assertThrows(()=>call('meal','report',reportFilters),/not configured/);
console.log('PASS MHPSS 18 components / 121 choices, scope-access fail-closed, clinical/MEAL isolation, participant ID, replay, cross-facility denial, episodes, age at encounter, anonymous vs unique, approved donor rules, private report, admin all-facility records/notes/corrections/bulk, wrong destination denial.');
