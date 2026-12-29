function staffPivotMeasureMatches(aggregate,value){
 return aggregate==='records'||(aggregate==='blank'?value==='':value!=='');
}

// Used by the Staff Database and its Apps Script Google Sheets export.
function buildStaffPivot(records, settings, fields, valueOf) {
 const {rows: rowKeys, columns: columnKeys, measure, aggregate, display, sort, limit, valueFilter}=settings;
 const compare=new Intl.Collator('en',{numeric:true,sensitivity:'base'}).compare;
 const id=values=>JSON.stringify(values);
 const byLabels=(a,b)=>{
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
 sorted.sort((a,b)=>(sort==='high'?b.total-a.total:sort==='low'?a.total-b.total:0)||
  (sort==='za'?-1:1)*byLabels(a.labels,b.labels));
 const eligible=valueFilter?sorted.filter(({total})=>valueFilter.operator==='gte'?total>=valueFilter.value:
  valueFilter.operator==='lte'?total<=valueFilter.value:total===valueFilter.value):sorted;
 const rows=limit?eligible.slice(0,limit):eligible;
 const included=rows.flatMap(row=>row.records);
 const includedColumns=new Set(rows.flatMap(row=>[...row.cells.keys()]));
 const cols=columnKeys.length?[...columns].filter(([key])=>includedColumns.has(key))
  .sort((a,b)=>byLabels(a[1],b[1])).map(([key,labels])=>({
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
