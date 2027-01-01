// Master tracker reporting derives only controlled categorical values from
// authoritative source registers. It never returns row contents or identifiers.
const masterDashboardError_='Choose a valid master dashboard period and filters.';
const masterDashboardLimitError_='Master report exceeds the safe scan budget. Narrow the service selection and try again.';
const mdMissing_='@blank',mdUnknown_='@unverified',mdUnallocated_='@unallocated';
const mdOptions_=Object.freeze({
 facilities:[{value:'Camp 21',label:'Camp 21'},{value:'Camp 4',label:'Camp 4'},{value:'Camp 5',label:'Camp 5'},{value:'Camp 12',label:'Camp 12'},{value:mdUnallocated_,label:'Service facility unallocated / unverified'}],
 sexes:[{value:'Male',label:'Male / boy'},{value:'Female',label:'Female / girl'},{value:'GDP',label:'Gender Diverse Population'},{value:'Other',label:'Other (as recorded)'},{value:mdMissing_,label:'Not recorded'},{value:mdUnknown_,label:'Unverified legacy value'}],
 ageBands:['0–4','5–17','18–59','60+'].map(value=>({value,label:value+' years'})).concat([{value:mdMissing_,label:'Not recorded'},{value:mdUnknown_,label:'Unverified legacy value'}]),
 communities:[{value:'RC',label:'Rohingya Community'},{value:'HC',label:'Host Community'},{value:mdMissing_,label:'Not recorded'},{value:mdUnknown_,label:'Unverified legacy value'}]
});
function masterDashboardServices_(target){
 if(!Object.prototype.hasOwnProperty.call(masterTrackerNames,target))throw Error(masterDashboardError_);
 const services=schema.registers.map(r=>({code:r.formNumber,label:r.displayTitle||r.title||r.tab,tab:r.tab,tracker:masterTrackerFor(r.formNumber),confidential:Boolean(r.sensitive),unitLabel:rdUnits_[r.tab]||'Saved register rows'}));
 services.push({code:'CR-040',label:'Mental Health and Psychosocial Support (MHPSS)',tab:'MHPSS',tracker:'T5',confidential:true,unitLabel:'Protected monthly measures'});
 return services.filter(s=>target==='ALL'||s.tracker===target).sort((a,b)=>a.code.localeCompare(b.code));
}
function masterDashboardQuery_(target,input,allowedCodes){
 const services=masterDashboardServices_(target).filter(s=>allowedCodes.includes(s.code)),options={services:services.map(s=>({value:s.code,label:s.label,tracker:s.tracker,confidential:s.confidential})),...mdOptions_};
 const q=input||{};
 if(!q||typeof q!=='object'||Array.isArray(q)||!validDate(q.from)||!validDate(q.to)||q.from>q.to||
   (Date.parse(q.to)-Date.parse(q.from))/86400000>1096||Object.keys(q).some(k=>!['from','to','rule',...Object.keys(options)].includes(k)))throw Error(masterDashboardError_);
 const filters={};for(const [key,list] of Object.entries(options)){
  const values=q[key]===undefined?[]:q[key],valid=new Set(list.map(o=>o.value));
  if(!Array.isArray(values)||values.length>list.length||values.some(v=>typeof v!=='string'||!valid.has(v)))throw Error(masterDashboardError_);
  filters[key]=new Set(values);
 }
 if(target==='T5'&&q.rule!=null)throw Error(masterDashboardError_);
 const logic=dvLogic_(q.rule,dvLogicKeys_(Object.keys(filters).filter(k=>filters[k].size)));
 return {target,from:q.from,to:q.to,services,options,filters,logic};
}
function mdDateMonths_(from,to,wholeOnly=false){
 const list=[];let date=new Date(from.slice(0,7)+'-01T00:00:00Z');
 while(date.toISOString().slice(0,10)<=to){
  const start=date.toISOString().slice(0,10),month=start.slice(0,7),next=new Date(date.getTime());next.setUTCMonth(next.getUTCMonth()+1);
  const end=new Date(next.getTime()-86400000).toISOString().slice(0,10);
  if(!wholeOnly||start>=from&&end<=to)list.push(month);date=next;
 }
 return list;
}
function mdProjection_(register){
 const fields=fieldsFor(register),age=fields.find(f=>f.id===register.ageField)||fields.find(f=>f.type==='age'),
  sex=fields.find(f=>f.options==='sex'||f.options==='scanuSex'),community=register.clinicalLocation?.community;
 return {code:register.formNumber,age,sex,community,date:register.serviceDateField};
}
function mdCategoricalRow_(projection,row){
 const values=row.values||{},date=values[projection.date],rawSex=String(projection.sex?values[projection.sex.id]??'':''),rawCommunity=String(projection.community?values[projection.community]??'':''),
 rawSite=String(values.serviceFacility??'');
 const sex=['Boy','Male'].includes(rawSex)?'Male':['Girl','Female'].includes(rawSex)?'Female':rawSex==='GDP'?'GDP':rawSex==='Other'&&projection.sex?.options==='scanuSex'?'Other':rawSex?mdUnknown_:mdMissing_;
 const facility=mdOptions_.facilities.some(o=>o.value===rawSite&&rawSite!==mdUnallocated_)?rawSite:mdUnallocated_;
 return {date,services:projection.code,facilities:facility,sexes:sex,ageBands:rdAgeValue_(projection.age,values,date),communities:['RC','HC'].includes(rawCommunity)?rawCommunity:rawCommunity?mdUnknown_:mdMissing_};
}
function masterDashboardAggregate_(query,source,meta={}){
 // Intern valid recorded IDs as numbers. A distinct ID is counted independently
 // in each bucket and in the whole report; never add distinct subtotals.
 const patients=new Map(),receiptKeys=new Set(),summary={records:0,excludedRows:0,uniquePatients:0,unverifiedRecords:0,flaggedRecords:0,duplicateReceipts:0,unverifiedReceipts:0,undatedRecords:0,facilities:0,activeServices:0};
 const dimensionKeys=['services','facilities','sexes','ageBands','communities'];
 const buckets={service:new Map(),group:new Map(),facility:new Map(),month:new Map(),sex:new Map(),age:new Map(),community:new Map(),pivot:new Map()};
 const facetCounts=Object.fromEntries(dimensionKeys.map(k=>[k,new Map()]));
 const match=(key,value)=>!query.filters[key].size||query.filters[key].has(value);
 const available=new Map(query.services.filter(s=>!s.confidential).map(s=>[s.code,s]));
 const registeredGroups=new Set(query.services.filter(s=>!s.confidential&&match('services',s.code)).map(s=>s.tracker));
 const bucket=(map,key,attrs)=>{let b=map.get(key);if(!b){b={...attrs,records:0,flaggedRecords:0,unverifiedRecords:0,ids:new Set()};map.set(key,b);}return b;};
 const add=(map,key,attrs,id,flagged)=>{const b=bucket(map,key,attrs);b.records++;if(flagged)b.flaggedRecords++;if(id)b.ids.add(id);else b.unverifiedRecords++;};
 const describe=s=>({code:s.code,label:s.label,tracker:s.tracker,unitLabel:s.unitLabel});
 // Preseed zero buckets only for available/selected service rows, and keep
 // unreadable sources distinguishable from true zero by availability state.
 for(const s of available.values())if(match('services',s.code))bucket(buckets.service,s.code,describe(s));
 for(const tracker of registeredGroups)bucket(buckets.group,tracker,{tracker,label:masterTrackerNames[tracker]});
 for(const o of query.options.facilities)bucket(buckets.facility,o.value,{facility:o.value,value:o.value,label:o.label});
 for(const month of mdDateMonths_(query.from,query.to))bucket(buckets.month,month,{month});
 for(const [dimension,key] of [['sexes','sex'],['ageBands','age'],['communities','community']])for(const o of query.options[dimension])bucket(buckets[key],o.value,{value:o.value,label:o.label});
 for(const item of source){
  const s=available.get(item.projection.code);if(!s)continue;
  const r=mdCategoricalRow_(item.projection,item.row),date=r.date;
  if(!validDate(date)){if(!item.row.excluded&&match('services',s.code))summary.undatedRecords++;continue;}
  if(date<query.from||date>query.to)continue;
  const misses=dvFailures_(query,dimensionKeys.filter(k=>!match(k,r[k])));
  if(item.row.excluded){if(!misses.length)summary.excludedRows++;continue;}
  // Facets are self excluding, as in the staff and form reports.
  if(misses.length<=1)for(const key of dimensionKeys)if(!misses.length||misses[0]===key){
   const counts=facetCounts[key];counts.set(r[key],(counts.get(r[key])||0)+1);
  }
  if(misses.length)continue;
  const rawId=item.row.values?.patientId,idValid=patientIdValid(rawId);
  let id=0;if(idValid){if(!patients.has(rawId))patients.set(rawId,patients.size+1);id=patients.get(rawId);}
  else summary.unverifiedRecords++;
  const flagged=Boolean(item.row.flags),month=date.slice(0,7);
  summary.records++;if(flagged)summary.flaggedRecords++;
  if(!rdReceiptValid_(item.row.receipt))summary.unverifiedReceipts++;
  else {const rk=s.code+'|'+item.row.receipt.toLowerCase();if(receiptKeys.has(rk))summary.duplicateReceipts++;else receiptKeys.add(rk);}
  add(buckets.service,s.code,describe(s),id,flagged);
  add(buckets.group,s.tracker,{tracker:s.tracker,label:masterTrackerNames[s.tracker]},id,flagged);
  add(buckets.facility,r.facilities,{facility:r.facilities},id,flagged);
  add(buckets.month,month,{month},id,flagged);
  add(buckets.sex,r.sexes,{value:r.sexes},id,flagged);
  add(buckets.age,r.ageBands,{value:r.ageBands},id,flagged);
  add(buckets.community,r.communities,{value:r.communities},id,flagged);
  add(buckets.pivot,JSON.stringify([s.code,r.facilities]),{...describe(s),facility:r.facilities},id,flagged);
 }
 const aggregate=map=>[...map.values()].map(({ids,...b})=>({...b,uniquePatients:ids.size}));
 const byService=aggregate(buckets.service),byGroup=aggregate(buckets.group),pivot=aggregate(buckets.pivot);
 const byFacility=aggregate(buckets.facility).map(b=>({...b,services:pivot.filter(x=>x.facility===b.facility).map(({code,label,tracker,records,uniquePatients})=>({code,label,tracker,records,uniquePatients})).sort((a,b)=>b.records-a.records||a.code.localeCompare(b.code))}));
 summary.uniquePatients=patients.size;summary.facilities=byFacility.filter(b=>b.facility!==mdUnallocated_&&b.records>0).length;summary.activeServices=byService.filter(b=>b.records>0).length;
 const unavailable=new Set(meta.unavailable||[]);
 byService.forEach(s=>{if(unavailable.has(s.code)){s.records=null;s.uniquePatients=null;s.flaggedRecords=null;s.unverifiedRecords=null;s.unavailable=true;}});
 byGroup.forEach(g=>{if(byService.some(s=>s.tracker===g.tracker&&s.unavailable))g.partial=true;});
 const facets=Object.fromEntries(dimensionKeys.map(k=>[k,query.options[k].map(o=>({...o,count:o.confidential||k==='services'&&unavailable.has(o.value)?null:facetCounts[k].get(o.value)||0}))]));
 return {target:query.target,label:masterTrackerNames[query.target],from:query.from,to:query.to,
  scope:{registers:query.services.map(s=>({code:s.code,service:s.label,label:s.label,tracker:s.tracker,permission:meta.permissions?.[s.code]||'all',confidential:s.confidential})),partial:Boolean(meta.partial||unavailable.size),unavailable:[...unavailable]},
  summary,facets,byService,byGroup,byFacility,byMonth:aggregate(buckets.month).sort((a,b)=>a.month.localeCompare(b.month)),
  bySex:aggregate(buckets.sex),byAge:aggregate(buckets.age),byCommunity:aggregate(buckets.community),pivot,
  confidential:meta.confidential||{state:'not-applicable',rows:[]},storage:meta.storage||{state:'not-configured'},warnings:meta.warnings||[],demo:meta.demo===true};
}
function masterDashboardConfidentialPlan_(query){
 const selected=query.services.filter(s=>s.confidential&&(!query.filters.services.size||query.filters.services.has(s.code)));
 const applicable=query.target==='T5'||query.target==='ALL';
 if(!applicable)return {state:'not-applicable',selected:[],months:[]};
 if(!selected.length)return {state:query.services.some(s=>s.confidential)?'filtered':'restricted',selected:[],months:[]};
 if(['facilities','sexes','ageBands','communities'].some(k=>query.filters[k].size))return {state:'filtered',selected:[],months:[]};
 const months=mdDateMonths_(query.from,query.to,true);
 return {state:months.length?'available':'no-full-months',selected,months};
}
// Deterministic synthetic dataset, deliberately independent from live storage.
// Optional allowlist is supplied by the UI for role-specific example services.
function masterDashboardDemo(target,input,today,allowedCodes){
 if(!validDate(today))throw Error(masterDashboardError_);
 const all=masterDashboardServices_(target),allowed=Array.isArray(allowedCodes)?allowedCodes:all.map(s=>s.code),query=masterDashboardQuery_(target,input,allowed);
 function* examples(){
  const end=query.to<today?query.to:today;if(query.from>end)return;
  const start=Date.parse(query.from+'T00:00:00Z'),days=Math.floor((Date.parse(end+'T00:00:00Z')-start)/86400000),sites=mdOptions_.facilities.map(o=>o.value);
  for(const s of query.services){
   if(s.confidential)continue;const register=schema.registers.find(r=>r.formNumber===s.code),p=mdProjection_(register);
   for(let i=0;i<15;i++){
    const values={patientId:i===14?'':'PHD-'+('DEMO'+String((Number(s.code.slice(3))*7+i)%41).padStart(6,'0')),serviceFacility:i===14?'':sites[(i+Number(s.code.slice(3)))%4]};
    values[p.date]=new Date(start+Math.floor(i*days/14)*86400000).toISOString().slice(0,10);
    if(p.sex)values[p.sex.id]=register.srh?'Female':register.department==='scanu'?i%3?'Boy':'Girl':i===12?'GDP':i%2?'Male':'Female';
    if(p.age)values[p.age.id]=p.age.ageUnit==='days'?(1+i)+' days':p.age.ageUnit==='months'?(i+2)+' months':([1,3,8,11,15,18,20,29,36,47,58,62,69,74,82][i])+' years';
    if(p.community)values[p.community]=i%4===0?'HC':'RC';
    yield {projection:p,row:{values,receipt:'00000000-0000-4000-8000-'+String(i+1).padStart(12,'0'),flags:i%7===0?'Example flag':''}};
   }
  }
 }
 const plan=masterDashboardConfidentialPlan_(query),rows=[];
 const latestMonth=plan.months.filter(m=>m<=today.slice(0,7)).slice(-1)[0];
 if(plan.state==='available'&&latestMonth)for(const s of plan.selected){
  const measures=s.code==='CR-016'?[['Saved confidential service records',7]]:[['Delivered individual contacts',12],['Delivered group sessions',null],['Delivered staff activities',null]];
  for(const [metric,count] of measures)rows.push({code:s.code,label:s.label,month:latestMonth,metric,count,disclosure:count===null?'Suppressed (fewer than 5)':'Released aggregate'});
 }
 const confidential={state:plan.state==='available'?'demo':plan.state,rows};
 return masterDashboardAggregate_(query,examples(),{demo:true,confidential,storage:{state:'demo'},permissions:Object.fromEntries(query.services.map(s=>[s.code,'demo'])),partial:query.services.length<all.length,warnings:['Synthetic examples only — not saved, not donor reporting, never mixed with live data.']});
}

