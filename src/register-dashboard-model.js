// Aggregate clinical reporting. Read only the register authorized by the
// existing operator_ scope. Never return patient identifiers, free text,
// receipts, submitters, addresses, exact age or individual clinical rows.
const registerDashboardErrors_=['Choose a valid dashboard period and filters.','Use a weekly or monthly interval for periods longer than one year.','This restricted register supports whole-month aggregate reporting only.','Register report exceeds the safe scan budget. Ask MIS to prepare an authorized reporting snapshot.'];
const rdReceiptValid_=v=>typeof v==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
const rdBlank_='@blank',rdOther_='@unverified',rdNa_='@not-applicable';
const rdUnits_={
 'OPD':'Consultation entries','NCD':'Assessment and follow-up entries','Referred In':'Incoming referral entries','Referred Out':'Outgoing referral entries',
 'PWD':'Disability consultation entries','Circumcision':'Procedure and follow-up entries','Hep-C':'Treatment and milestone records',
 'IYCF - Pregnant Women':'Pregnancy assessment and counselling entries','IYCF - CIMAMI 0-6 Months':'Infant assessment and counselling entries',
 'IYCF - Growth Monitoring 24-59':'Growth-monitoring entries','IYCF - Child 6-23 Months':'Child assessment and counselling entries','IYCF - Referral Out':'Nutrition referral entries',
 'Emergency Day Shift':'Emergency encounter entries','Emergency Night Shift':'Emergency encounter entries',
 'IPD Register':'Admission entries','IPD Referral In':'Incoming referral entries','IPD Referral Out':'Outgoing referral entries',
 'IPD Observation':'Observation entries','ECG':'ECG procedure entries','SRH ANC':'ANC consultation entries','SRH PNC':'PNC consultation entries',
 'SRH FP':'Family planning entries','SRH Maternity Admission':'Maternity admission entries','SRH Normal Delivery':'Delivery entries',
 'SRH Referral In':'Incoming referral entries','SRH Referral Out':'Outgoing referral entries','SRH Ultrasound':'Ultrasound entries',
 'SRH PAC':'Post-abortion care entries','SRH ASRH Session':'Participant/session entries','SRH High Risk':'High-risk assessment entries',
 'SRH Maternity Observation':'Maternity observation entries','SRH OT':'Operation records','SRH Pre-Operative':'Pre-operative entries','SRH Post-Operative':'Post-operative entries',
 'SRH GBV Confidential':'Coded service entries','EPI Immunization':'Immunization service and history entries',
 'Lab Blood Transfusion Issue':'Blood-unit issue entries','SCANU Admission':'Neonatal admission entries','SCANU Referral Out':'Neonatal referral entries',
 'Rehabilitation Consultation':'Rehabilitation consultation entries','CHW Outreach and Referral':'Outreach contact entries',
 'Lab General Tests':'Test/panel entries','Lab HepC Pre Assessment':'Pre-assessment specimen entries','Lab HepC Post Assessment':'Post-assessment specimen entries',
 'Lab Cholera RDT Positive':'Documented positive RDT sample entries','Lab AMR Sample':'Antimicrobial-resistance specimen entries','Lab Measles Sample':'Measles sample entries'
};
const rdKey_=value=>String(value??'').normalize('NFKC').trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'');
const rdOption_=(value,label)=>({value,label});
const rdSpecialOptions_=[rdOption_(rdBlank_,'Not recorded'),rdOption_(rdOther_,'Unverified legacy value')];
const rdNotApplicableOption_=rdOption_(rdNa_,'Not applicable (conditional field inactive)');
const rdAgeOptions_=['0–4','5–17','18–59','60+'].map(x=>rdOption_(x,x+' years'));
const rdIdentityOptions_=[rdOption_('linked','Valid recorded Patient ID'),rdOption_('unlinked','Missing / invalid Patient ID')];

function rdLocationOptions_(){
 const rows=[],campByKey=new Map(),hostByKey=new Map();
 for(const [upazila,camps] of Object.entries(CAMP_UPAZILAS))for(const camp of camps){
  const option=rdOption_('camp:'+camp,camp+' · '+upazila);
  rows.push(option);campByKey.set(rdKey_(camp),{option,upazila});
 }
 const areas=typeof registerDashboardHostAreas_==='undefined'?hostLocations:registerDashboardHostAreas_;
 for(const [upazila,unions] of Object.entries(areas)){
  const areaKey=rdKey_(upazila),unionByKey=new Map();
  const unknown=rdOption_('host-unknown:'+upazila,upazila+' · union not verified (host)');
  rows.push(unknown);
  const area={upazila,unionByKey,unknown};hostByKey.set(areaKey,area);
  if(areaKey==='ukhiya')hostByKey.set('ukhia',area);
  for(const [union,aliases] of unions){
   const option=rdOption_('host:'+upazila+':'+union,union+' · '+upazila+' (host)');
   rows.push(option);for(const label of [union,...aliases])unionByKey.set(rdKey_(label),option);
  }
 }
 rows.push(rdOption_('refugee-unverified','Rohingya · camp not verified'),rdOption_('host-unverified','Host · location not verified'),
  rdOption_('community-unverified','Community / location not verified'));
 const keySet=new Set(rows.map(o=>o.value));
 return {rows,campByKey,hostByKey,keySet};
}
function rdLocationValue_(register,values,geo){
 const config=register.clinicalLocation;
 if(!config)return 'community-unverified';
 const community=values[config.community];
 if(community==='RC'){
  const camp=geo.campByKey.get(rdKey_(values[config.refugee.camp]));
  const stated=rdKey_(values[config.refugee.upazila]);
  if(!camp||stated&&stated!==rdKey_(camp.upazila)&&!(stated==='ukhia'&&camp.upazila==='Ukhiya'))return 'refugee-unverified';
  return camp.option.value;
 }
 if(community==='HC'){
  const area=geo.hostByKey.get(rdKey_(values[config.host.upazila]));
  return area?(area.unionByKey.get(rdKey_(values[config.host.union]))||area.unknown).value:'host-unverified';
 }
 return 'community-unverified';
}
function rdAgeValue_(field,values,date){
 if(!field)return rdBlank_;
 let years=null;
 const raw=String(values[field.id]??'').trim();
 const match=/^(\d+)(?:\s+(years?|months?|days?))?$/i.exec(raw);
 // A bare numeric age without an explicit source unit is not guessed.
 if(match){
  const amount=Number(match[1]),unit=(match[2]||field.ageUnit||'').toLowerCase();
  if(unit.startsWith('year'))years=amount;
  else if(unit.startsWith('month'))years=Math.floor(amount/12);
  else if(unit.startsWith('day')&&validDate(date)&&amount<=125*366)
   years=Number(ageFromBirth(birthFromAge(amount,date,'days'),date,'years'));
 }
 if(values.dobSource==='Reported'&&validDate(values.dob)&&values.dob<=date&&validDate(date)){
  const reported=Number(ageFromBirth(values.dob,date,'years'));
  if(Number.isFinite(reported)&&reported>=0&&reported<=125)years=reported;
 }
 if(years===null||!Number.isInteger(years)||years<0||years>125)return raw?rdOther_:rdBlank_;
 return years<5?'0–4':years<18?'5–17':years<60?'18–59':'60+';
}

function rdFieldActive_(register,field,values){
 if(!srhActiveField(register,field,values)||!recordConditionActive(register,field,values))return false;
 if(['OPD','NCD'].includes(register.tab)&&field.id==='c14'&&values.c13!=='Yes')return false;
 const location=register.clinicalLocation,community=location&&values[location.community];
 if(location&&['RC','HC'].includes(community)){
  const inactive=community==='RC'?[location.host,location.refugee]:[location.refugee,location.host];
  if(Object.values(inactive[0]).includes(field.id)&&!Object.values(inactive[1]).includes(field.id))return false;
 }
 if(register.department==='epi'){
  if(epiChildDoseIds.includes(field.id)&&values.epiBeneficiary!=='Child Immunization')return false;
  if(epiAdultDoseIds.includes(field.id)&&values.epiBeneficiary!=='Adolescents PLW 15–49 Years')return false;
 }
 return true;
}

function registerDashboardDimensions_(register,geo){
 const fields=fieldsFor(register),dimensions=new Map();
 const add=(key,label,options,get,multi=false)=>{
  const choices=new Map(options.map(o=>[o.value,o.label]));
  dimensions.set(key,{key,label,multi,choices,get});
 };
 add('servicePeriod','Service-date period',[],(_v,_date,period)=>[period]);
 const age=fields.find(f=>f.id===register.ageField)||fields.find(f=>f.type==='age');
 if(age)add('ageBand','Age group',[...rdAgeOptions_,...rdSpecialOptions_],(v,date)=>[rdAgeValue_(age,v,date)]);
 add('recordLink','Patient ID linkage',rdIdentityOptions_,v=>[patientIdValid(v.patientId)?'linked':'unlinked']);
 if(register.clinicalLocation)add('location','Patient residence (verified coarse location)',geo.rows,v=>[rdLocationValue_(register,v,geo)]);
 const excluded=new Set(['clinician','registrar','hostIdentification','refugeeUpazilas','chwHouseholdType']);
 for(const field of fields){
  const label=field.displayLabel||field.label;
  // Names, identifiers, every free-text entry, notes and exact measurements
  // must never become facet values. Only schema-defined choices are valid.
  if(field.type==='select'&&!excluded.has(field.options)&&Array.isArray(schema.options[field.options])){
   const options=schema.options[field.options].map(o=>rdOption_(String(o.value),String(o.label||o.value)));
   const allowed=new Set(options.map(o=>o.value));
   add(field.id,label,[...options,...rdSpecialOptions_,rdNotApplicableOption_],v=>{
    if(!rdFieldActive_(register,field,v))return [rdNa_];
    const value=String(v[field.id]??'');
    return [value?(allowed.has(value)?value:rdOther_):rdBlank_];
   });
  }else if(Array.isArray(field.multiChoices)){
   const options=field.multiChoices.map(o=>rdOption_(String(o),String(o))),allowed=new Set(options.map(o=>o.value));
   add(field.id,label,[...options,...rdSpecialOptions_,rdNotApplicableOption_],v=>{
    if(!rdFieldActive_(register,field,v))return [rdNa_];
    const values=[...new Set(String(v[field.id]||'').split(';').map(o=>o.trim()).filter(Boolean))];
    return values.length?[...new Set(values.map(o=>allowed.has(o)?o:rdOther_))]:[rdBlank_];
   },true);
  }
 }
 return dimensions;
}

function rdPeriod_(date,interval){
 if(interval==='month')return date.slice(0,7);
 if(interval==='day')return date;
 const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10);
}
function rdPeriodValid_(value,from,to,interval){
 if(interval==='month')return /^\d{4}-\d{2}$/.test(value)&&value>=from.slice(0,7)&&value<=to.slice(0,7);
 return validDate(value)&&value>=rdPeriod_(from,interval)&&value<=to&&rdPeriod_(value,interval)===value;
}
// Prioritize the actual controlled clinical categories of each register;
// never use notes, names or arbitrary free-text as analytical dimensions.
function rdPreferredDimensions_(register,dimensions){
 const labels=[/diagnos|morbidity|condition|disease/i,/outcome|discharge|test result|result status/i,/referral reason|reason for referral|referral status/i,/service type|procedure|consultation type|visit type|test type/i,/admission reason|birth outcome|vaccine|immunization|feeding|nutritional|assessment/i];
 const score=d=>{const i=labels.findIndex(re=>re.test(d.label));return i<0?99:i;};
 const controlled=[...dimensions.values()].filter(d=>!['servicePeriod','recordLink','location','ageBand'].includes(d.key)&&score(d)!==99).sort((a,b)=>score(a)-score(b));
 return [...new Set([...controlled.map(d=>d.key),'ageBand',...dimensions.keys()])].filter(k=>dimensions.has(k)&&!['servicePeriod','recordLink','location'].includes(k));
}
function rdQuery_(register,input,dimensions){
 const {from,to,interval='month',filters={},groupBy='',splitBy=''}=input||{};
 if(!validDate(from)||!validDate(to)||from>to||!['day','week','month'].includes(interval)||!filters||typeof filters!=='object'||Array.isArray(filters)||
    typeof groupBy!=='string'||typeof splitBy!=='string')throw Error(registerDashboardErrors_[0]);
 if(register.sensitive){
  const [year,month]=from.split('-').map(Number),last=new Date(Date.UTC(year,month,0)).toISOString().slice(0,10);
  if(input.rule!=null||interval!=='month'||from.slice(-2)!=='01'||to!==last||Object.keys(filters).length||groupBy||splitBy)throw Error(registerDashboardErrors_[2]);
  return {from,to,interval,selected:new Map(),groupBy:'',splitBy:''};
 }
 if(interval==='day'&&(Date.parse(to)-Date.parse(from))/86400000>366)throw Error(registerDashboardErrors_[1]);
 const selected=new Map();
 for(const [key,values] of Object.entries(filters)){
  const dimension=dimensions.get(key);
  if(!dimension||!Array.isArray(values)||values.length>400||values.some(v=>typeof v!=='string'||(key==='servicePeriod'?!rdPeriodValid_(v,from,to,interval):!dimension.choices.has(v))))throw Error(registerDashboardErrors_[0]);
  selected.set(key,new Set(values));
 }
 if(groupBy&&!dimensions.has(groupBy)||splitBy&&(!groupBy||!dimensions.has(splitBy)||groupBy===splitBy))throw Error(registerDashboardErrors_[0]);
 return {from,to,interval,selected,logic:dvLogic_(input.rule,dvLogicKeys_(selected.keys())),groupBy:groupBy||rdPreferredDimensions_(register,dimensions)[0]||'servicePeriod',splitBy};
}
function rdSpecificTotals_(register){
 if(register.tab==='EPI Immunization')return {currentServiceRecords:0,historyRecords:0,recordedCurrentDoses:0};
 if(register.tab==='SRH Normal Delivery')return {recordedLiveBirths:0,recordedStillBirths:0,unknownBirthOutcome:0};
 if(register.department==='chw')return {referralEvents:0,serviceTargets:0,uniqueNeedsIdentified:0};
 return {};
}
function rdSpecific_(register,values,patient,receipt,summary,sets){
 // Additional service-count metrics require a verified submission receipt,
 // and count once per receipt, not once per repeated spreadsheet row.

 if(register.tab==='EPI Immunization'){
  if(values.epiScope==='Verified cumulative vaccination history')summary.historyRecords++;
  if(values.epiScope==='Current service only'){
   summary.currentServiceRecords++;
   const ids=values.epiBeneficiary==='Child Immunization'?epiChildDoseIds:
    values.epiBeneficiary==='Adolescents PLW 15–49 Years'?epiAdultDoseIds:[];
   summary.recordedCurrentDoses+=ids.filter(id=>String(values[id])==='1').length;
  }
 }else if(register.tab==='SRH Normal Delivery'){
  const count=srhBirthCounts(values.srhBirthOutcome);
  if(count){summary.recordedLiveBirths+=count[0];summary.recordedStillBirths+=count[1];}
  else summary.unknownBirthOutcome++;
 }else if(register.department==='chw'){
  if(values.chwReferralIssued==='Yes'){
   summary.referralEvents++;
   const allowed=sets.allowed;
   summary.serviceTargets+=new Set(String(values.chwServices||'').split(';').map(v=>v.trim()).filter(v=>allowed.has(v))).size;
  }
  if(patient&&values.chwAction==='Household / individual outreach'&&['Household visit','Community contact'].includes(values.chwContactMode)&&values.chwSpecificNeed==='Yes'){
   sets.needs.add(patient);summary.uniqueNeedsIdentified=sets.needs.size;
  }
 }
}

function rdSelectedFailures_(values,date,query,dimensions,rowValues){
 const failed=[];
 for(const [key,selected] of query.selected){
  const vals=rowValues?rowValues.get(key):dimensions.get(key).get(values,date,rdPeriod_(date,query.interval));
  if(!vals.some(v=>selected.has(v)))failed.push(key);
 }
 return dvFailures_(query,failed);
}
function registerDashboardAggregation_(register,rows,query,dimensions){
 const totals={rows:0,excludedRows:0,linkedRows:0,unlinkedRows:0,flaggedRows:0,duplicateReceipts:0,unverifiedReceipts:0,undatedRows:0,unique:0};
 const unique=new Set(),receipts=new Set(),specific=rdSpecificTotals_(register),specificSets={needs:new Set(),allowed:new Set(register.department==='chw'?fieldsFor(register).find(f=>f.id==='chwServices')?.multiChoices||[]:[])};
 const quality={required:0,present:0,checked:0,valid:0,timed:0,onTime:0};
 const checks=register.sensitive?[]:fieldsFor(register).filter(f=>!f.fixed&&f.type!=='calculated'&&(f.required||f.type==='number'||f.type==='date'||dimensions.has(f.id)));
 const hasSpecific=Object.keys(specific).length>0;
 const facetCounts=new Map([...dimensions.keys()].map(k=>[k,new Map()]));
 const groups=new Map(),periods=new Map(),locations=new Map();
 const breakdownKeys=[...new Set([...rdPreferredDimensions_(register,dimensions).slice(0,3),'ageBand','serviceFacility',...[...dimensions.values()].filter(d=>/^(sex|gender)(\b|$)/i.test(d.label)).map(d=>d.key)])].filter(k=>dimensions.has(k));
 const breakdowns=new Map(breakdownKeys.map(k=>[k,new Map()]));
 const addCount=(map,k,n=1)=>map.set(k,(map.get(k)||0)+n);
 function addGroup(map,key,categories,patient){
  let bucket=map.get(key);
  if(!bucket){bucket={categories,rows:0,linkedRows:0,unlinkedRows:0,unique:new Set()};map.set(key,bucket);}
  bucket.rows++;if(patient){bucket.linkedRows++;bucket.unique.add(patient);}else bucket.unlinkedRows++;
 }
 const dateField=register.serviceDateField;
 for(const row of rows){
  const values=row.values,date=values[dateField];
  if(!validDate(date)){if(!row.excluded)totals.undatedRows++;continue;}
  if(date<query.from||date>query.to)continue;
  if(register.sensitive){totals.rows++;continue;}
  const period=rdPeriod_(date,query.interval),rowValues=new Map();
  for(const [key,dimension] of dimensions)rowValues.set(key,dimension.get(values,date,period));
  const failed=rdSelectedFailures_(values,date,query,dimensions,rowValues);
  if(row.excluded){if(!failed.length)totals.excludedRows++;continue;}
  // Excel-style self-excluding facets: show options still possible when their
  // own current filter is removed, without returning any individual values.
  if(failed.length<=1)for(const [key,vals] of rowValues)
   if(!failed.length||failed[0]===key)for(const value of vals)addCount(facetCounts.get(key),value);
  if(failed.length)continue;
  const patient=patientIdValid(values.patientId)?values.patientId:'';
  totals.rows++;if(patient){totals.linkedRows++;unique.add(patient);}else totals.unlinkedRows++;
  if(row.flags)totals.flaggedRows++;
  if(validDate(row.submitted)){
   quality.timed++;const lag=Date.parse(row.submitted)-Date.parse(date);if(lag>=0&&lag<=2*86400000)quality.onTime++;
  }
  for(const f of checks){
   if(!rdFieldActive_(register,f,values))continue;
   const v=String(values[f.id]??'').trim();
   if(f.required){quality.required++;if(v)quality.present++;}
   if(!v)continue;
   const categories=rowValues.get(f.id);
   if(f.type!=='number'&&f.type!=='date'&&!categories)continue;
   quality.checked++;
   if(f.type==='number'?Number.isFinite(Number(v))&&Number(v)>=(f.min??-Infinity)&&Number(v)<=(f.max??Infinity):f.type==='date'?validDate(v):!categories.includes(rdOther_))quality.valid++;
  }
  if(!rdReceiptValid_(row.receipt))totals.unverifiedReceipts++;
  else if(receipts.has(row.receipt))totals.duplicateReceipts++;
  else {receipts.add(row.receipt);if(hasSpecific)rdSpecific_(register,values,patient,row.receipt,specific,specificSets);}
  addCount(periods,period);
  for(const [key,map] of breakdowns)for(const value of rowValues.get(key))addCount(map,value);
  if(rowValues.has('location'))addCount(locations,rowValues.get('location')[0]);
  const first=rowValues.get(query.groupBy),second=query.splitBy?rowValues.get(query.splitBy):[''];
  for(const one of first)for(const two of second)addGroup(groups,JSON.stringify([one,two]),query.splitBy?[one,two]:[one],patient);
 }
 if(register.sensitive){
  const count=totals.rows;
  // One calendar month only: no individual, location, date breakdown,
  // filter, cross-tabulation, unique-person claim or small positive count.
  return {sensitive:true,totals:{rows:count>0&&count<5?null:count},suppressed:count>0&&count<5,threshold:5};
 }
 totals.unique=unique.size;
 const label=(key,value)=>key==='servicePeriod'?value:dimensions.get(key).choices.get(value)||'Unverified category';
 const facets=[...dimensions].map(([key,dimension])=>{
  const counts=facetCounts.get(key),values=new Set([...counts.keys(),...(query.selected.get(key)||[])]);
  const options=[...values].map(value=>({value,label:label(key,value),count:counts.get(value)||0})).sort((a,b)=>a.label.localeCompare(b.label));
  return {key,label:dimension.label,multi:dimension.multi,options};
 });
 const labels=[query.groupBy,...(query.splitBy?[query.splitBy]:[])];
 const table=[...groups.values()].map(({categories,unique,...g})=>({...g,values:categories,labels:categories.map((v,i)=>label(labels[i],v)),unique:unique.size}))
   .sort((a,b)=>b.rows-a.rows||a.labels.join(' ').localeCompare(b.labels.join(' ')));
 return {sensitive:false,totals,quality,specific,facets,table,groupBy:query.groupBy,splitBy:query.splitBy,
  breakdowns:[...breakdowns].map(([key,map])=>({key,label:dimensions.get(key).label,multi:dimensions.get(key).multi,rows:[...map].map(([value,count])=>({value,label:label(key,value),count})).sort((a,b)=>b.count-a.count)})),
  trend:[...periods].sort(([a],[b])=>a.localeCompare(b)).map(([value,count])=>({value,count})),
  locations:[...locations].map(([value,count])=>({value,label:label('location',value),count})).sort((a,b)=>b.count-a.count)};
}


// Deterministic synthetic examples. They are never submitted or stored, use
// the same aggregation as live data, and contain no names or real identifiers.
function registerDashboardDemoRows_(register,today){
 if(!validDate(today))throw Error(registerDashboardErrors_[0]);
 const fields=fieldsFor(register),age=fields.find(f=>f.id===register.ageField)||fields.find(f=>f.type==='age');
 const day=Number(today.slice(8,10)),month=today.slice(0,7),camps=['Camp 21','Camp 16','Camp 19','Camp 24','Camp 27','Camp 8E'];
 const rows=[];
 for(let i=0;i<15;i++){
  const date=month+'-'+String(1+Math.floor(i*Math.max(day-1,0)/14)).padStart(2,'0');
  const values={[register.serviceDateField]:date,patientId:i===14?'':'PHD-DEMO'+String(i%11+1).padStart(6,'0')};
  for(const field of fields){
   if(field.type==='select'&&Array.isArray(schema.options[field.options])){
    const opts=schema.options[field.options];
    if(opts.length)values[field.id]=String(opts[(i+field.id.length)%opts.length].value);
   }else if(Array.isArray(field.multiChoices)&&field.multiChoices.length){
    values[field.id]=field.multiChoices[(i+field.id.length)%field.multiChoices.length];
   }
  }
  if(age){
   const unit=age.ageUnit||'years';
   const max=Number.isFinite(age.max)?age.max:125;
   const min=Number.isFinite(age.min)?age.min:0;
   let n;
   if(unit==='days')n=1+i*2;else if(unit==='months')n=min+i%Math.max(1,Math.min(40,max-min+1));
   else n=[2,8,15,23,36,48,64,74,1,11,18,29,42,54,68][i];
   if(register.tab==='EPI Immunization')n=i%3===0?22+i%20:i%5;
   if(register.srh&&!register.sensitive)n=18+i%28;
   if(register.department==='scanu')n=unit==='days'?1+i*2:0;
   values[age.id]=Math.max(min,Math.min(max,n))+' '+unit;
  }
  const location=register.clinicalLocation;
  if(location){
   if(i%4===0){
    values[location.community]='HC';values[location.host.upazila]=i%8===0?'Teknaf':'Ukhiya';
    values[location.host.union]=i%8===0?'Baharchhara':'Palong Khali';
   }else if(i===14){
    values[location.community]='RC';values[location.refugee.camp]='';
   }else{
    const camp=camps[i%camps.length],upazila=Object.entries(CAMP_UPAZILAS).find(([,v])=>v.includes(camp))?.[0]||'';
    values[location.community]='RC';values[location.refugee.camp]=camp;values[location.refugee.upazila]=upazila;
   }
  }
  if('c5' in values){
   const ageText=age&&values[age.id]||'';
   const adult=/years$/.test(ageText)&&parseInt(ageText,10)>=19;
   values.c5=register.srh&&!register.sensitive?'Female':i===12?'GDP':adult?(i%2?'Male':'Female'):(i%2?'Boy':'Girl');
   if(register.department==='scanu')values.c5=i%2?'Boy':'Girl';
  }
  if(fields.some(f=>f.options==='consultation')){
   const f=fields.find(f=>f.options==='consultation');
   values[f.id]=i%3===0?'FC':'NC';
  }
  if(register.department==='chw'){
   values.chwAction='Household / individual outreach';
   values.chwContactMode=i%3?'Household visit':'Community contact';
   values.chwSpecificNeed=i%3?'Yes':'No';
   values.chwReferralIssued=i%2?'Yes':'No';
   values.chwServices=i%2?(i%3?'OPD consultation':'OPD consultation; Rehabilitation'):'';
   values.chwPermission='Documented consent';
  }
  if(register.tab==='EPI Immunization'){
   values.epiBeneficiary=i%3===0?'Adolescents PLW 15–49 Years':'Child Immunization';
   values.epiScope=i%4===0?'Verified cumulative vaccination history':'Current service only';
   for(const id of [...epiChildDoseIds,...epiAdultDoseIds])values[id]='';
   const relevant=values.epiBeneficiary==='Child Immunization'?epiChildDoseIds:epiAdultDoseIds;
   values[relevant[i%relevant.length]]='1';
   if(values.epiScope==='Verified cumulative vaccination history')for(const id of relevant.slice(0,3))values[id]='1';
   if(values.epiBeneficiary!=='Child Immunization')values.c5='Female';
  }
  if(register.tab==='SRH Normal Delivery')values.srhBirthOutcome=i===7?'Mixed twin outcome':i===10?'Livebirth (twins)':'Livebirth (single)';
  for(const field of fields)if(!rdFieldActive_(register,field,values))delete values[field.id];
  rows.push({values,receipt:'00000000-0000-4000-8000-'+String(i+1).padStart(12,'0'),flags:i%7===0?'Synthetic quality warning':''});
 }
 return rows;
}
function registerDashboardDemo_(register,input,today){
 const geo=rdLocationOptions_(),dimensions=register.sensitive?new Map():registerDashboardDimensions_(register,geo);
 const query=rdQuery_(register,input,dimensions);
 const data=registerDashboardAggregation_(register,registerDashboardDemoRows_(register,today),query,dimensions);
 return {...data,demo:true,register:register.tab,unitLabel:rdUnits_[register.tab]||'Saved register rows',from:query.from,to:query.to,scope:'demo'};
}


// Compile a bounded expression over selected controlled dimensions once.
// Values and service permissions never become executable source.
function dvLogic_(rule,keys){
 if(rule===undefined||rule===null)return null;
 const bad=()=>{throw Error('Invalid request.');};
 if(!keys.length||typeof rule!=='object'||typeof rule.text!=='string'||rule.text.length>256||
    JSON.stringify(rule.keys)!==JSON.stringify(keys))bad();
 const tokens=rule.text.toUpperCase().match(/\d+|[A-Z]+|[^\s]/g)||[],used=new Set();
 if(tokens.length>80)bad();
 let pos=0;
 function atom(depth){
  if(depth>10)bad();
  const t=tokens[pos++];
  if(t==='NOT'){const child=atom(depth+1);return failed=>!child(failed);}
  if(t==='('){const inner=or(depth+1);if(tokens[pos++]!==')')bad();return inner;}
  if(!/^[1-9]\d?$/.test(t)||Number(t)>keys.length)bad();
  const key=keys[Number(t)-1];used.add(key);return failed=>!failed.has(key);
 }
 function and(depth){
  const items=[atom(depth)];
  while(tokens[pos]==='AND'){pos++;items.push(atom(depth));}
  return items.length===1?items[0]:failed=>items.every(fn=>fn(failed));
 }
 function or(depth){
  const items=[and(depth)];
  while(tokens[pos]==='OR'){pos++;items.push(and(depth));}
  return items.length===1?items[0]:failed=>items.some(fn=>fn(failed));
 }
 const run=or(0);
 if(pos!==tokens.length||used.size!==keys.length)bad();
 return failed=>run(new Set(failed))?[]:['#expression'];
}
function dvLogicKeys_(keys){return [...keys].filter(k=>k!=='services'&&k!=='servicePeriod').sort();}
function dvFailures_(query,failed){
 if(!query.logic)return failed;
 return failed.includes('services')||failed.includes('servicePeriod')?['#scope']:query.logic(failed);
}
