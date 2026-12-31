// Shared pure checks; source vocabulary is versioned with the application.
const mhpssTables = {
 new:'MHPSS Participants', returning:'MHPSS Encounters', group:'MHPSS Sessions', staff:'MHPSS Staff Activities'
};
const mhpssHeaders=['Receipt','Request hash','Submitted at','Submitted by','Action','Facility','Event date','Participant ID','Paper client ID','Participant name or alias','Community','Reported DOB','Estimated DOB','Age value','Age unit','Gender','Disability status','Location (restricted)','Respondent','Guardian or caregiver (restricted)','Episode ID','Episode status','Referral source','Primary service code','Additional service codes','Screening codes','Clinical note (restricted)','Rating instrument','Pre-service rating','Post-service rating','Feedback score','Referral destination','Referral slip','Referral status','Follow-up outcome','Closure reason','Group ID','Session mode','Session phase','Coded attendance IDs','Anonymous attendance breakdown','Staff activity code','Provider role','Event status','Session sequence','Assessment date','Medication update (restricted)','Next contact date'];
const mhpssCorrectionHeaders=['Correction ID','Receipt','Facility','Requested by','Requested at','Reason','Original hash','Requested changes (restricted)','Status','Reviewed by','Reviewed at','Review reason'];
const mhpssCorrectionFields={note:2000,medication:500,instrument:100,preScore:40,postScore:40,feedback:40,followOutcome:300,nextContact:10,referralStatus:40};
const mhpssRuleHeaders=['Donor','Indicator ID','Facility','Start date','End date','Service code','Unit','Approved by','Approved on'];
const mhpssCommunity=['Rohingya','Host','Other','Unknown'];
const mhpssGender=['Male','Female','Gender diverse','Not disclosed','Unknown'];
const mhpssDisability=['With disability','Without disability','Not assessed','Not disclosed'];
const mhpssAgeUnits=['Years','Months','Days'];
const mhpssModes=['Individual','Group'];
const mhpssProviders=['Clinical psychologist','Clinical service provider (CSP)','Psychosocial support officer (PSSO)','Community mental health worker (CMHW)','Community health worker (CHW)','Trained worker','Other authorized provider'];
function mhDate(s){if(typeof s!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s;}
function mhYears(dob,date){if(!mhDate(dob)||!mhDate(date)||dob>date)return null;let y=+date.slice(0,4)-+dob.slice(0,4);if(date.slice(5)<dob.slice(5))y--;return y;}
function mhEstimate(date,age,unit){const d=new Date(date+'T00:00:00Z');if(unit==='Days'){d.setUTCDate(d.getUTCDate()-age);return d.toISOString().slice(0,10);}const months=unit==='Years'?age*12:age;const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-months);const max=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,max));return d.toISOString().slice(0,10);}
function mhGroup(code){return typeof code==='string'?code.split(':')[0]:'';}
function mhValidCode(code,groups){return groups.includes(mhGroup(code))&&Boolean(mhpssCatalog[mhGroup(code)]?.options.some(o=>o.id===code));}
function mhCodeLabel(code){return mhpssCatalog[mhGroup(code)]?.options.find(o=>o.id===code)?.label||code;}
function mhAgeBand(dob,date){const n=mhYears(dob,date);return n===null?'Unknown':n<18?'0–17':'18+';}
function mhText(v,max=240){return typeof v==='string'?v.trim().slice(0,max):'';}
function mhId(s){return typeof s==='string'&&/^MH-[A-Z0-9]{16}$/.test(s);}
function mhUUID(s){return typeof s==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s);}
function mhCodeList(v,groups){return Array.isArray(v)&&v.length<=25&&v.every(x=>mhValidCode(x,groups))&&new Set(v).size===v.length;}
function mhFacilityName(value){return typeof value==='string'&&value===value.trim()&&value.length>0&&value.length<=80&&!/[\x00-\x1f\x7f]/.test(value);}
function mhAllowedFacilities(access,input){return access.allFacilities&&mhFacilityName(input?.facility)?[input.facility]:access.facilities;}
function mhValidate(input,today,facilities){
 const e={},v={};
 if(!input||typeof input!=='object'||Array.isArray(input))return {ok:false,errors:{form:'Invalid form.'}};
 const mode=input.action;
 const required=(k,values)=>{if(!values.includes(input[k]))e[k]='Select a valid option.';else v[k]=input[k];};
 const text=(k,max,req=false)=>{const s=typeof input[k]==='string'?input[k].trim():'';if(s.length>max||req&&!s)e[k]=req?'Required; check length.':'Check length.';else v[k]=s;};
 const date=(k,req=false,future=false)=>{const x=input[k]||'';if(x&&(!mhDate(x)||!future&&x>today)||req&&!x)e[k]='Enter a valid date.';else v[k]=x;};
 if(!Object.prototype.hasOwnProperty.call(mhpssTables,mode))return {ok:false,errors:{action:'Choose an action.'}};
 v.action=mode;required('facility',facilities);date('date',true);required('provider',mhpssProviders);
 if(mode==='new'){
  text('name',160,true);text('paperId',40);if(v.paperId&&!/^[A-Z0-9-]{3,40}$/i.test(v.paperId))e.paperId='Use the original assigned code, not a name or national ID.';
  required('community',mhpssCommunity);required('gender',mhpssGender);required('disability',mhpssDisability);
  date('dob');text('location',200);text('respondent',80);text('guardian',160);
  const rawAge=input.age;
  if(v.dob){ if(v.dob>v.date||mhYears(v.dob,v.date)>120)e.dob='DOB must be on or before service date; check age.';v.age=mhYears(v.dob,v.date);v.ageUnit='Years';v.estimatedDob='';}
  else if(rawAge!==''&&rawAge!==undefined&&rawAge!==null&&mhpssAgeUnits.includes(input.ageUnit)&&Number.isInteger(Number(rawAge))&&Number(rawAge)>=0&&Number(rawAge)<={Years:120,Months:1440,Days:43830}[input.ageUnit]&&v.date){v.age=Number(rawAge);v.ageUnit=input.ageUnit;v.estimatedDob=mhEstimate(v.date,v.age,v.ageUnit);}
  else {e.age='Provide DOB or a valid reported age and unit.';}
  if(!mhValidCode(input.referralSource,['1']))e.referralSource='Select original referral source.';else v.referralSource=input.referralSource;
 }
 if(mode==='returning'){if(!mhId(input.participantId))e.participantId='Look up an existing MHPSS participant.';else v.participantId=input.participantId;required('episodeAction',['Existing episode','Relapse / new episode']);}
 if(mode==='new'||mode==='returning'){
  const allowed=['2','3','4','5','6','8','9','10','11','12'];
  const code=input.primary||'';
  if((mode==='returning'&&!code)||code&&!mhValidCode(code,allowed))e.primary='Choose a valid activity.';else v.primary=code;
  if(!mhCodeList(input.extra||[],['2','3','4','5','6','8','9','10','12']))e.extra='Invalid additional activity.';else v.extra=(input.extra||[]).filter(x=>x!==code);
  if(!mhCodeList(input.screening||[],['3','12']))e.screening='Invalid screening code.';else v.screening=input.screening||[];
  text('note',2000);text('instrument',100);text('preScore',40);text('postScore',40);text('feedback',40);
  if((v.preScore||v.postScore||v.feedback)&&!v.instrument)e.instrument='Record the approved scale or instrument name.';
  const all=[code,...(v.extra||[]),...(v.screening||[])];
  if(all.some(x=>['5','9'].includes(mhGroup(x)))){text('destination',160,true);text('slip',60);required('referralStatus',['Issued','Accepted','Completed','Not completed','Unknown']);}
  if(all.some(x=>mhGroup(x)==='10'))text('followOutcome',300,true);
  if(mhGroup(code)==='11'){v.closure=code;if(mode==='new')e.primary='Close an existing episode, not a new registration.';if(input.episodeAction==='Relapse / new episode')e.primary='Open a relapse episode before closing it.';}
  date('assessmentDate');if(v.assessmentDate>v.date)e.assessmentDate='Assessment cannot follow the event date.';
  text('medication',500);date('nextContact',false,true);if(v.nextContact&&v.nextContact<v.date)e.nextContact='Next contact cannot precede this event.';
  required('status',['Delivered / completed','Recorded only','Scheduled / not delivered']);
  if(mode==='returning'&&mhGroup(code)==='11'&&v.status!=='Delivered / completed')e.status='Record only an actual completed closure.';
  if(mode==='returning'&&input.episodeAction==='Relapse / new episode'&&v.status==='Scheduled / not delivered')e.status='A relapse episode needs an actual recorded event.';
 }
 if(mode==='group'){
  if(!mhValidCode(input.primary,['7.1','13.1','14.1']))e.primary='Select session topic/type.';else v.primary=input.primary;
  text('groupId',100,mhGroup(v.primary)!=='13.1');required('sessionMode',mhpssModes);required('phase',['New','Follow-up']);required('status',['Delivered / completed','Scheduled / not delivered']);
  if(!Array.isArray(input.attendance)||input.attendance.length>1000||new Set(input.attendance).size!==input.attendance.length||!input.attendance.every(mhId))e.attendance='Use distinct existing MHPSS IDs.';else v.attendance=input.attendance;
  const rows=input.anonymous||[];
  if(!Array.isArray(rows)||rows.length>100||!rows.every(r=>r&&['0–17','18+','Unknown'].includes(r.ageBand)&&mhpssCommunity.includes(r.community)&&mhpssGender.includes(r.gender)&&mhpssDisability.includes(r.disability)&&Number.isSafeInteger(Number(r.count))&&Number(r.count)>0&&Number(r.count)<=100000))e.anonymous='Check anonymous attendance counts and categories.';else v.anonymous=rows.map(r=>({ageBand:r.ageBand,community:r.community,gender:r.gender,disability:r.disability,count:Number(r.count)}));
  if(v.status==='Delivered / completed'&&!v.attendance?.length&&!v.anonymous?.length)e.attendance='Record actual participant attendance or anonymous attendance totals.';
  if(v.status!=='Delivered / completed'&&(v.attendance?.length||v.anonymous?.length))e.attendance='Do not enter attendance until delivered.';
  if(v.sessionMode==='Individual'&&(v.attendance?.length||0)+(v.anonymous||[]).reduce((a,r)=>a+r.count,0)>1)e.sessionMode='Individual session permits one participant.';
 }
 if(mode==='staff'){if(!mhValidCode(input.primary,['15']))e.primary='Select staff activity.';else v.primary=input.primary;required('status',['Delivered / completed','Scheduled / not delivered']);text('note',300);}
 return {ok:!Object.keys(e).length,errors:e,values:v};
}
function mhDemographic(p,date){const dob=p.dob||p.estimatedDob;return {ageBand:mhAgeBand(dob,date),community:p.community||'Unknown',gender:p.gender||'Unknown',disability:p.disability||'Not assessed'};}
function mhBucket(d){return [d.community,d.ageBand,d.gender,d.disability].join(' | ');}
function mhAggregate(events,participants,rules,from,to,facility){
 const tally={}, totals={registered:0,individualContacts:0,sessions:0,attendance:0,staffActivities:0,referrals:0,closures:0,anonymousAttendance:0};
 const people=new Map(),clinicalPeople=new Map(),candidateDonors={};
 const donorKeys=[['DFAT AHP V','OP1.4','Contact'],['UNOCHA','1.1.3 / HEA/C-CA13/H.9','Unique person'],['UNOCHA','1.1.1 / HEA/C-CA1/H.8','Consultation'],['UNOCHA','1.1.1 / HEA/C-CA1/H.8','Unique person'],['Total Reach','MHPSS contribution','Unique person']];
 const activeRules=rules.filter(r=>(!facility||r[2]===facility||r[2]==='All')&&r[3]<=to&&r[4]>=from);
 const report={};for(const [donor,id,unit] of donorKeys){const key=[donor,id,unit].join('|');report[key]={donor,id,unit,state:activeRules.some(r=>r[0]===donor&&r[1]===id&&r[6]===unit)?'Approved rules present':'Awaiting approved definition',total:0,breakdown:{},anonymousNotDeduplicated:0,coverageWarning:false,keys:new Set()};}
 function addTally(code,d,n=1){if(!code)return;const t=tally[code]||(tally[code]={code,label:mhCodeLabel(code),component:mhpssCatalog[mhGroup(code)]?.title||'',total:0,breakdown:{}});t.total+=n;if(d){let k=mhBucket(d);t.breakdown[k]=(t.breakdown[k]||0)+n;}}
 function remember(map,id,d){if(id&&!map.has(id))map.set(id,d);}
 function countForRules(e,codes,person,d,n,unitKey,unitType){
  for(const result of Object.values(report)){
   const eligible=activeRules.some(r=>r[0]===result.donor&&r[1]===result.id&&r[6]===result.unit&&(r[2]==='All'||r[2]===e.facility)&&r[3]<=e.date&&e.date<=r[4]&&codes.includes(r[5]));
   if(!eligible)continue;
   if(result.unit==='Consultation'&&unitType!=='clinical')continue;
   if(result.unit==='Session'&&unitType!=='session')continue;
   if(result.unit!=='Session'&&unitType==='session')continue;
   if(result.unit==='Unique person'&&!person){result.anonymousNotDeduplicated+=n;continue;}
   const key=result.unit==='Unique person'?person:unitKey;if(result.keys.has(key))continue;result.keys.add(key);result.total+=n;
   if(d){const b=mhBucket(d);result.breakdown[b]=(result.breakdown[b]||0)+n;}
  }
 }
 const delivered=e=>e.eventStatus==='Delivered / completed';
 const serviceGroups=['2','4','6','8','10'];
 const seenMembership=new Set();
 const groupOptions=(g)=>mhpssCatalog[g]?.options||[];
 const joinCode=(e,prior)=>{const g=mhGroup(e.primary),i=groupOptions(g).findIndex(o=>o.id===e.primary);if(g==='7.1'){if(i===0||i===1)return groupOptions('7.2')[prior?1:0]?.id;if(i===2||i===3)return groupOptions('7.2')[prior?3:2]?.id;return groupOptions('7.2')[4]?.id;}return groupOptions(g==='13.1'?'13.2':'14.2')[i]?.id;};
 const sorted=events.filter(e=>mhDate(e.date)&&e.date<=to).sort((a,b)=>a.date.localeCompare(b.date)||String(a.submitted).localeCompare(String(b.submitted)));
 for(const e of sorted){
  const inScope=e.date>=from&&(!facility||e.facility===facility);
  if(e.action==='group'&&delivered(e)){
   const memberRows=[];
   for(const id of e.attendance||[]){const p=participants.get(id);if(!p)continue;const key=[e.facility,e.groupId,id].join('|'),prior=seenMembership.has(key);seenMembership.add(key);memberRows.push({id,d:mhDemographic(p,e.date),code:joinCode(e,prior)});}
   if(!inScope)continue;
   totals.sessions++;addTally(e.primary,null);
   for(const m of memberRows){totals.attendance++;remember(people,m.id,m.d);addTally(m.code,m.d);countForRules(e,[e.primary,m.code],m.id,m.d,1,e.receipt+'|'+m.id,'attendance');}
   (e.anonymous||[]).forEach((d,i)=>{totals.attendance+=d.count;totals.anonymousAttendance+=d.count;const g=mhGroup(e.primary);const code=g==='7.1'?null:joinCode(e,false);if(code)addTally(code,d,d.count);else addTally('7.2:unclassified',d,d.count);countForRules(e,[e.primary,code],null,d,d.count,e.receipt+'|anonymous|'+i,'attendance');});
   countForRules(e,[e.primary],null,null,1,e.receipt,'session');
   continue;
  }
  if(!inScope)continue;
  if(e.action==='staff'){if(delivered(e)){totals.staffActivities++;addTally(e.primary,null);}continue;}
  if(!['new','returning'].includes(e.action))continue;
  const p=participants.get(e.participantId);if(!p)continue;const d=mhDemographic(p,e.date);
  if(e.action==='new'){totals.registered++;addTally(e.referralSource,d);}
  if(e.eventStatus==='Scheduled / not delivered')continue;
  const codes=[...new Set([e.primary,...(e.extra||[]),...(e.screening||[])].filter(Boolean))];
  for(const code of codes){const g=mhGroup(code);
   if(delivered(e)||['3','12'].includes(g)||['5','9'].includes(g)&&e.referralStatus){addTally(code,d);}
   if(['5','9'].includes(g)&&e.referralStatus)totals.referrals++;
   if(g==='11'&&delivered(e))totals.closures++;
  }
  if(delivered(e)&&codes.some(c=>serviceGroups.includes(mhGroup(c)))){totals.individualContacts++;remember(people,e.participantId,d);
   const clinical=codes.some(c=>mhGroup(c)==='6');if(clinical)remember(clinicalPeople,e.participantId,d);
   countForRules(e,codes,e.participantId,d,1,e.receipt,clinical?'clinical':'individual');
  }
 }
 const breakdown=map=>{const out={};for(const d of map.values()){let k=mhBucket(d);out[k]=(out[k]||0)+1;}return out;};
 const validDonor=Object.values(report).map(({keys,...r})=>r);
 return {totals:{...totals,knownUniqueParticipants:people.size,clinicalUnique:clinicalPeople.size},uniqueBreakdown:breakdown(people),clinicalBreakdown:breakdown(clinicalPeople),tally:Object.values(tally).sort((a,b)=>a.code.localeCompare(b.code)),donors:validDonor};
}
// Derive paired new/returning service codes from recorded delivered history.
// The agreed definition can be revised without changing the raw participant ID.
// MH-specific donor eligibility remains an approved rule, never this heuristic.
function mhServiceClassification(code,history){
 const g=mhGroup(code),opts=mhpssCatalog[g]?.options||[],i=opts.findIndex(o=>o.id===code);
 const pairs=g==='2'?[[0,1],[2,3]]:g==='4'?[[0,1]]:g==='6'?[[0,1],[2,3]]:[];
 const pair=pairs.find(p=>p.includes(i));if(!pair)return code;
 const related=new Set(pair.map(j=>opts[j].id));
 const previous=history.some(e=>e.eventStatus==='Delivered / completed'&&[e.primary,...(e.extra||[])].some(c=>related.has(c)));
 return opts[pair[previous?1:0]].id;
}

// Excel interchange is a versioned exact-header format. Arrays are JSON cells
// so multiple clinical codes and anonymous categories survive Excel copying.
const mhBulkColumns=[
 ['receipt','Submission receipt'],['action','Action'],['facility','Facility / Camp'],['date','Event date (YYYY-MM-DD)'],['provider','Provider role'],['status','Actual service status'],
 ['offlineParticipantId','New provisional MHPSS ID'],['participantId','Existing MHPSS ID'],['paperId','Paper client ID'],['name','Name or alias'],['community','Community'],['dob','Reported DOB (YYYY-MM-DD)'],['age','Reported age'],['ageUnit','Age unit'],['gender','Gender'],['disability','Disability status'],['location','Living address'],['respondent','Direct respondent'],['guardian','Guardian / caregiver'],['referralSource','Referral source code'],['episodeAction','Episode action'],['primary','Primary service code'],['extra','Additional service codes (JSON array)'],['screening','Screening codes (JSON array)'],['note','Restricted clinical note'],['instrument','Rating instrument'],['preScore','Pre-service rating'],['postScore','Post-service rating'],['feedback','Feedback score'],['destination','Referral destination'],['slip','Referral slip'],['referralStatus','Referral status'],['followOutcome','Follow-up findings'],['assessmentDate','Assessment date (YYYY-MM-DD)'],['medication','Medication update'],['nextContact','Next contact date (YYYY-MM-DD)'],['groupId','Group code'],['sessionMode','Session format'],['phase','Session phase'],['attendance','Coded attendance IDs (JSON array)'],['anonymous','Anonymous attendance (JSON array)']
];
const mhBulkArrays=new Set(['extra','screening','attendance','anonymous']);
function mhBulkCell(input,k){const v=input[k];return mhBulkArrays.has(k)?(Array.isArray(v)&&v.length?JSON.stringify(v):''):String(v??'');}
function mhBulkRows(records){return [mhBulkColumns.map(c=>c[1]),...records.map(r=>mhBulkColumns.map(([key])=>mhBulkCell({...r.input,receipt:r.receipt},key)))];}
function mhParseExcel(text){
 const width=mhBulkColumns.length,rows=[];let row=[],value='',quoted=false,closed=false,line=1;
 function add(){if(line===1){if(row.length!==width||row.some((x,i)=>x.trim()!==mhBulkColumns[i][1]))throw Error('Header mismatch. Copy the entire MHPSS Entry header and data from A1.');}
  else if(row.some(x=>x.trim())){const input={},errors={};if(row.length>width)throw Error('Unexpected extra column in Excel row '+line+'.');while(row.length<width)row.push('');
   for(let j=0;j<width;j++){const k=mhBulkColumns[j][0],v=row[j].trim();if(!v)continue;if(mhBulkArrays.has(k)){try{const arr=JSON.parse(v);if(!Array.isArray(arr))throw Error();input[k]=arr;}catch{errors[k]='Invalid JSON array cell.';}}else input[k]=v;}
   const receipt=input.receipt||'';delete input.receipt;if(receipt&&!mhUUID(receipt))errors.receipt='Invalid receipt UUID.';
   // Source template uses ISO text dates. Recognize unambiguous Excel serials
   // copied from date-formatted cells; never guess regional slash formats.
   for(const k of ['date','dob','assessmentDate','nextContact'])if(/^\d{4,5}$/.test(input[k]||'')){const n=Number(input[k]);if(n>=61&&n<=90000)input[k]=new Date(Date.UTC(1899,11,30)+n*86400000).toISOString().slice(0,10);}
   rows.push({number:line,receipt,input,errors});}line++;row=[];
 }
 text=String(text).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
 if(!text.trim())throw Error('Paste the MHPSS Excel Entry sheet with the header.');
 for(let i=0;i<=text.length;i++){const c=text[i];if(quoted){if(c==='"'&&text[i+1]==='"'){value+='"';i++;}else if(c==='"'){quoted=false;closed=true;}else if(c===undefined)throw Error('Incomplete quoted Excel cell.');else value+=c;}
  else if(c==='"'&&!value&&!closed)quoted=true;else if(c==='\t'||c==='\n'||c===undefined){row.push(value);value='';closed=false;if(row.length>width)throw Error('Unexpected column at Excel row '+line+'.');if(c!=='\t')add();}
  else if(closed)throw Error('Invalid quoted Excel cell in row '+line+'.');else value+=c;}
 if(!rows.length)throw Error('Include at least one data row.');return rows;
}
function mhTsv(rows){return rows.map(r=>r.map(v=>{const x=String(v??'');return /["\t\n\r]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x;}).join('\t')).join('\n');}
