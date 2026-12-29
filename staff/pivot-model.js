const staffDesignationCollator=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
function normalizeStaffDesignation(value){
 return String(value??'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}

// Camp 21 MCH organogram, 23 December 2026. Groups follow the SmartArt reporting
// connections. Aliases cover the shorter labels used in the staff directory.
const staffOrganogramLevels=[
 [10,'Hospital Lead'],
 [20,'Senior Officer Pharmacy','Sr Officer Pharmacy','Consultant Clinical Lead','Technical Specialist IPC and WASH',
  'Technical Manager Laboratory','Admin and Logistics Manager','MIS Manager','MIS Managerr'],
 [30,'Officer Medical Warehouse','Pharmacist','Dispenser (Pharmacist)','Officer Pharmacy','Consultant Anaesthesiology',
  'Conslutant Anaesthesiology','Consultant Neonatology','Consulant Neonatology','Consultant Obs & Gynae','Quality Incharge',
  'Lab Technologist Lead','Laboratory Technologist Lead','Officer ICT','Officer Admin and Logistics','Officer (Admin & Logistics)',
  'Admin & Log Officer','Officer Procurement and Supply Chain','Officer Procurement & Supply Chain','Vendor Guard Lead','WASH Officer','MIS/SO Officer','MIS Officer'],
 [40,'Assistant Pharmacy Officer','Assistant Officer Pharmacy','Junior Consultant Anaesthesia','Senior Staff Nurse','OT Incharge',
  'Senior Medical Officer','Senior Medical Officer Neonatology','Junior Consultant Obs & Gynae','Senior Medical Officer Obs & Gynae',
  'BEmONC Lead','Ultrasonologist','Sr Medical Officer Emergency','Senior Medical Officer Emergency','Senior Medical Officer IPD',
  'Senior Medical Officer OPD','Lab Technologist','Laboratory Technologist','Phlebotomist','Phlebotomis t','Volunteer',
  'Admin and Logistic Assistant','Admin and Logistic Assitant','Assistant Officer (Admin & Logistics)','Kitchen Assistant',
  'Assistant Officer Electrician','Vendor Guard','Assistant Officer MIS'],
 [50,'Post Operative Nurse','OT Nurse','SCANU Incharge Nurse','Medical Officer','Medical Officer Maternity','Midwife Lead',
  'Medical Officer Emergency','Medical Assistant Lead','Medical Officer IPD','Senior Staff Nurse IPD','Medical Officer OPD',
  'CHW Supervisor','Clinical Psychologist','Sr Officer Rehabilitation','Senior Officer Rehabilitation'],
 [60,'SCANU Nurse','Midwife','Medical Assistant','Nurse IPD','Nurse','CHW Lead','Assistant CHW Supervisor','Assistant Officer MHPSS'],
 [70,'CHW','Community Health Worker']
];
const staffOrganogramRanks=new Map(staffOrganogramLevels.flatMap(([rank,...titles])=>
 titles.map(title=>[normalizeStaffDesignation(title),rank])));
const staffProjectLevels=[
 [0,/^project coordinator\b/],
 [15,/\bcoordinator\b/],
 [20,/\bmanager\b/],
 [29,/^(?:senior|sr) (?:[a-z]+ )*officer\b/],
 [41,/^(?:assistant|asst) (?:[a-z]+ )*officer\b/],
 [35,/\bofficer\b/],
 [46,/\blead\b/],
 [61,/^(?:assistant|asst) .*\bsupervisor\b/],
 [51,/\bsupervisor\b/],
 [48,/^(?:senior|sr)\b/],
 [75,/^(?:kitchen|office|general) assistant\b/]
];

function compareStaffDesignations(left,right){
 const rank=text=>text?(staffOrganogramRanks.get(text)??staffProjectLevels.find(([,pattern])=>pattern.test(text))?.[0]??65):80;
 const a=normalizeStaffDesignation(left),b=normalizeStaffDesignation(right);
 const lead=/ lead$/;
 const sameRole=a.replace(lead,'')===b.replace(lead,'');
 return rank(a)-rank(b)||(sameRole?Number(lead.test(b))-Number(lead.test(a)):0)||
  staffDesignationCollator.compare(left??'',right??'');
}

function compareStaffRecords(left,right){
 return compareStaffDesignations(left.designation,right.designation)||
  staffDesignationCollator.compare(left.name,right.name)||staffDesignationCollator.compare(left.id,right.id);
}

function compareStaffGroups(key,left,right){
 return key==='designation'?compareStaffDesignations(left[0],right[0]):
  right[1]-left[1]||staffDesignationCollator.compare(left[0],right[0]);
}

function staffPivotMeasureMatches(aggregate,value){
 return aggregate==='records'||(aggregate==='blank'?value==='':value!=='');
}

// Used by the Staff Database and its Apps Script Google Sheets export.
function buildStaffPivot(records, settings, fields, valueOf) {
 const {rows: rowKeys, columns: columnKeys, measure, aggregate, display, sort, limit, valueFilter}=settings;
 const compare=new Intl.Collator('en',{numeric:true,sensitivity:'base'}).compare;
 const id=values=>JSON.stringify(values);
 const byLabels=(a,b,keys)=>{
  const designation=keys.indexOf('designation');
  if(designation>=0){
   const rank=compareStaffDesignations(a[designation],b[designation]);if(rank)return rank;
  }
  for(let i=0;i<a.length;i++){const result=compare(a[i],b[i])||a[i].localeCompare(b[i],'en');if(result)return result;}
  return 0;
 };
 const bucket=()=>({count:0,distinct:new Set()});
 const tally=(group,value)=>{
  if(staffPivotMeasureMatches(aggregate,value))group.count++;
  if(aggregate==='distinct'&&value!=='')group.distinct.add(value);
 };
 const count=group=>group?(aggregate==='distinct'?group.distinct.size:group.count):0;
 const grouped=new Map(), columns=new Map();
 for(const record of records){
  const r=rowKeys.map(key=>valueOf(record,key)),c=columnKeys.map(key=>valueOf(record,key));
  const rowId=id(r),columnId=id(c);
  if(!grouped.has(rowId))grouped.set(rowId,{labels:r,cells:new Map(),records:[],id:rowId});
  if(!columns.has(columnId))columns.set(columnId,c);
  const row=grouped.get(rowId);
  if(!row.cells.has(columnId))row.cells.set(columnId,{bucket:bucket(),records:[]});
  const cell=row.cells.get(columnId);
  tally(cell.bucket,valueOf(record,measure));cell.records.push(record);row.records.push(record);
 }
 const subtotal=source=>{
  const total=bucket();for(const record of source)tally(total,valueOf(record,measure));
  return count(total);
 };
 const sorted=[...grouped.values()].map(row=>({...row,total:subtotal(row.records)}));
 const rowSort=rowKeys.includes('designation')?'az':sort;
 sorted.sort((a,b)=>(rowSort==='high'?b.total-a.total:rowSort==='low'?a.total-b.total:0)||
  (rowSort==='za'?-1:1)*byLabels(a.labels,b.labels,rowKeys));
 const eligible=valueFilter?sorted.filter(({total})=>valueFilter.operator==='gte'?total>=valueFilter.value:
  valueFilter.operator==='lte'?total<=valueFilter.value:total===valueFilter.value):sorted;
 const rows=limit?eligible.slice(0,limit):eligible;
 const included=rows.flatMap(row=>row.records);
 const includedColumns=new Set(rows.flatMap(row=>[...row.cells.keys()]));
 const cols=columnKeys.length?[...columns].filter(([key])=>includedColumns.has(key))
  .sort((a,b)=>byLabels(a[1],b[1],columnKeys)).map(([key,labels])=>({
   key,labels,total:subtotal(rows.flatMap(row=>row.cells.get(key)?.records||[]))
  })):[];
 const grand=subtotal(included);
 const percentage=display!=='count';
 const asValue=(value,rowTotal,colTotal)=>{
  if(!percentage)return value;
  const base=display==='row'?rowTotal:display==='column'?colTotal:grand;
  return base?Math.round(value/base*10000)/100:0;
 };
 const metric=(aggregate==='records'?'Count of records':
  ({filled:'Count of ',distinct:'Distinct count of ',blank:'Blank count of '})[aggregate]+fields[measure])+(percentage?' (%)':'');
 const rowWidth=Math.max(1,rowKeys.length);
 const headers=[...(rowKeys.length?rowKeys.map(key=>fields[key]):['Rows']),
  ...cols.map(col=>col.labels.map((label,i)=>fields[columnKeys[i]]+': '+(label||'(Blank)')).join(' / ')),metric];
 const groups=rows.map(row=>({
  labels:row.labels.length?row.labels:['All records'],keys:row.labels,
  counts:cols.map(col=>count(row.cells.get(col.key)?.bucket)),
  count:row.total,
  cells:cols.map(col=>asValue(count(row.cells.get(col.key)?.bucket),row.total,col.total)),
  total:asValue(row.total,row.total,grand)
 }));
 const footer=['Grand total',...Array(rowWidth-1).fill(''),...cols.map(col=>asValue(col.total,grand,col.total)),asValue(grand,grand,grand)];
 return {headers,rows:[...groups.map(group=>[...group.labels,...group.cells,group.total]),footer],groups,cols,
  footer,rowWidth,percentage,metric,matched:records.length,included:included.length,eligible:eligible.length};
}
