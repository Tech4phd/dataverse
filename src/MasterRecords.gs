// Authorized ordinary master-record browser. The union column schema is the
// same as the reporting replica, but all reads and edits point at the
// authoritative source register. Never return identifiable GBV/MHPSS rows.
const masterRecordsError_='Choose valid master record filters and a page.';
const masterRecordsPageError_='Master record filters or access changed; restart from the first page.';
const masterRecordsResponseError_='A master record is too large to display. Open its original register.';
function masterRecordsQuery_(target,input,profile){
 const scope=masterDashboardScope_(profile,target);
 if(!scope.allowed.length)throw Error('Access denied for this register.');
 const raw=input||{};
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||JSON.stringify(raw).length>120000||Object.keys(raw).some(k=>!['from','to','services','facilities','sexes','ageBands','communities','search','columnFilters','cursor','pageSize'].includes(k)))throw Error(masterRecordsError_);
 const base={};for(const key of ['from','to','services','facilities','sexes','ageBands','communities'])if(raw[key]!==undefined)base[key]=raw[key];
 const query=masterDashboardQuery_(target,base,scope.allowed),layout=masterLayout_(target);
 const search=raw.search===undefined?'':raw.search;
 const columnFilters=raw.columnFilters===undefined?{}:raw.columnFilters;
 const pageSize=raw.pageSize===undefined?20:raw.pageSize;
 if(typeof search!=='string'||search.length>200||!columnFilters||typeof columnFilters!=='object'||Array.isArray(columnFilters)||
    Object.keys(columnFilters).length>30||!Number.isSafeInteger(pageSize)||pageSize<1||pageSize>50)throw Error(masterRecordsError_);
 const filters=new Map(),ordered=[];
 for(const [key,values] of Object.entries(columnFilters).sort(([a],[b])=>a.localeCompare(b))){
  if(!layout.positions.has(key)||!Array.isArray(values)||values.length>100||values.some(v=>typeof v!=='string'&&typeof v!=='number'&&typeof v!=='boolean'||typeof v==='number'&&!Number.isFinite(v)||String(v).length>5000))throw Error(masterRecordsError_);
  const exact=[...new Set(values.map(String))].sort();
  if(exact.length){filters.set(key,new Set(exact));ordered.push([key,exact]);}
 }
 const services=query.services.filter(s=>!s.confidential&&(!query.filters.services.size||query.filters.services.has(s.code)));
 // A cursor cannot silently apply to a different query or authorization
 // scope. It contains no workbook identifier, user identifier or cell value.
 const binding=digest_(JSON.stringify([profile.userId,profile.role,profile.admin,profile.editScope,target,query.from,query.to,
  Object.entries(query.filters).map(([key,set])=>[key,[...set].sort()]),search,ordered,scope.permissions,services.map(s=>s.code)]));
 let index=0,row=null;
 if(raw.cursor!==null&&raw.cursor!==undefined){
  const cur=raw.cursor;
  if(!cur||typeof cur!=='object'||Array.isArray(cur)||cur.query!==binding||!Number.isSafeInteger(cur.index)||cur.index<0||cur.index>=services.length||
     cur.row!==null&&(!Number.isSafeInteger(cur.row)||cur.row<2))throw Error(masterRecordsPageError_);
  index=cur.index;row=cur.row;
 }
 return {scope,query,layout,services,search:search.trim().normalize('NFKC').toLocaleLowerCase(),filters,pageSize,binding,index,row};
}
function masterRecordDateValues_(register,raw,p){
 const values={},fields=sheetFields_(register),wanted=new Set([p.date,'patientId','serviceFacility',p.sex?.id,p.age?.id,p.community,'dob','dobSource'].filter(Boolean));
 for(let i=0;i<fields.length;i++){
  const id=fields[i].id;if(!wanted.has(id))continue;
  const v=raw[i+5];values[id]=(id===p.date||id==='dob')?mdSourceDate_(v):String(v??'');
 }
 return values;
}
function masterRecordMatches_(opts,categorical,map){
 if(!validDate(categorical.date)||categorical.date<opts.query.from||categorical.date>opts.query.to)return false;
 for(const key of ['services','facilities','sexes','ageBands','communities']){
  const set=opts.query.filters[key];if(set.size&&!set.has(categorical[key]))return false;
 }
 for(const [key,selected] of opts.filters){
  const value=map.has(key)?map.get(key)??'':masterNA_;
  if(!selected.has(String(value)))return false;
 }
 // Search saved values only, not structural N/A placeholders in the union.
 // The user can still request N/A through the exact column filter.
 if(opts.search&&![...map.values()].some(v=>String(v??'').normalize('NFKC').toLocaleLowerCase().includes(opts.search)))return false;
 return true;
}
function masterTrackerRecords(token,target,input){
 const profile=operator_(token,'','profile'),opts=masterRecordsQuery_(target,input,profile);
 const {scope,query,layout,services,binding,pageSize}=opts;
 const records=[],unavailable=[],warnings=[],booksByScope=new Map();
 const columns=layout.keys.map((id,i)=>({id,label:layout.headers[i]}));
 let index=opts.index,row=opts.row,scanned=0,physical=0,cells=0,bytes=0,scanLimited=false;
 const started=Date.now();
 const nextCursor=(i,r)=>i<services.length?{index:i,row:r,query:binding}:null;
 // Keep every response within a bounded page and approximate serialized size;
 // never truncate an individual clinical field to make a record fit.
 const maxPhysical=6000,maxCells=600000,maxMs=15000,maxResponse=1500000;
 let next=null;
 serviceLoop:for(;index<services.length;index++){
  if(Date.now()-started>maxMs){next=nextCursor(index,row);scanLimited=true;break;}
  const service=services[index],register=schema.registers.find(r=>r.formNumber===service.code);
  if(!register||register.sensitive||masterTrackerFor(register.formNumber)==='T5')throw Error('Access denied for this register.');
  const actor=operator_(token,register.tab,'read');
  if(actor.userId!==profile.userId||actor.readScope!==scope.permissions[service.code])throw Error('Access denied for this register.');
  const bookKey=register.srh?'srh':['iycf','emergency','ipd','epi','lab','scanu','rehab','chw'].includes(register.department)?register.department:'general';
  let sheet,heads,last,width;
  try{
   if(!booksByScope.has(bookKey))booksByScope.set(bookKey,clinicalBooks_(actor,register));
   sheet=requiredRegisterBook_(booksByScope.get(bookKey),register).getSheetByName(register.tab);
   if(!sheet||sheet.getLastRow()<2){row=null;continue;}
   heads=headers_(register);verifyHeaders_(sheet,heads,register);last=sheet.getLastRow();width=Math.min(heads.length,sheet.getLastColumn());
  }catch{unavailable.push(service.code);row=null;continue;}
  const p=mdProjection_(register);
  let end=Math.min(row===null?last:row,last);row=null;
  while(end>=2){
   if(physical>=maxPhysical||cells+width>maxCells||Date.now()-started>maxMs){next=nextCursor(index,end);scanLimited=true;break serviceLoop;}
   const length=Math.min(150,end-1,maxPhysical-physical,Math.max(1,Math.floor((maxCells-cells)/width))),begin=end-length+1;
   const rows=sheet.getRange(begin,1,length,width).getValues();
   physical+=length;cells+=length*width;
   for(let i=length-1;i>=0;i--){
    const raw=rows[i],number=begin+i;
    // Scope check occurs before mapping, search, column filtering or output.
    if(raw[0]===null||raw[0]===undefined||String(raw[0])===''||actor.readScope!=='all'&&String(raw[2])!==actor.userId)continue;
    scanned++;
    const categorical=mdCategoricalRow_(p,{values:masterRecordDateValues_(register,raw,p)});
    // Cheap date/demographic filters first, before building the full union.
    if(!validDate(categorical.date)||categorical.date<query.from||categorical.date>query.to||
       ['services','facilities','sexes','ageBands','communities'].some(k=>query.filters[k].size&&!query.filters[k].has(categorical[k])))continue;
    const map=masterOrdinary_(register,raw);
    if(!masterRecordMatches_(opts,categorical,map))continue;
    const receipt=String(raw[0]),record={tab:register.tab,code:register.formNumber,receipt,editable:profile.admin&&rdReceiptValid_(receipt),values:masterAlign_(layout,map)};
    // UTF-8 may require >1 byte per JS code unit; use a conservative factor.
    const size=JSON.stringify(record).length*3;
    if(size>maxResponse)throw Error(masterRecordsResponseError_);
    if(records.length&&bytes+size>maxResponse){
     next=nextCursor(index,number);break serviceLoop;
    }
    bytes+=size;records.push(record);
    if(records.length>=pageSize){
     next=number>2?nextCursor(index,number-1):nextCursor(index+1,null);
     break serviceLoop;
    }
   }
   end=begin-1;
  }
 }
 const after=operator_(token,'','profile'),now=masterDashboardScope_(after,target);
 if(after.userId!==profile.userId||after.admin!==profile.admin||after.role!==profile.role||after.editScope!==profile.editScope||
    JSON.stringify(now)!==JSON.stringify(scope))throw Error('Access denied for this register.');
 if(unavailable.length)warnings.push('Some assigned source registers were unavailable: '+unavailable.join(', ')+'.');
 if(scanLimited)warnings.push('Scan limit reached; continue to the next page to search remaining records.');
 warnings.push('Rows are read from authorized original registers. Edit actions open the original register record, not a reporting copy.');
 return {target,columns,records,next,scanned,scanLimited,scope:{partial:scope.allowed.length<masterDashboardServices_(target).length||Object.values(scope.permissions).includes('own')||unavailable.length>0,unavailable},
  confidential:{state:target==='ALL'||target==='T5'?(profile.admin?'excluded':'restricted'):'not-applicable'},warnings};
}
