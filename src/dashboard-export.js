// Shared dashboard export formats. No additional dependency: use the existing
// workbook and fflate ZIP writers. Clinical content stays in memory only.
const dashboardFormats_=[['parquet','Parquet (.parquet)'],['rds','R data frame (.rds)'],['xlsx','Excel (.xlsx)'],['csv','CSV (.csv)'],['json','JSON (.json)'],['python','Python package (.zip + .py)'],['r','R package (.zip + .R)'],['zip','Research package (.zip)']];
const dashboardExportLimits_=Object.freeze({cells:450000,bytes:12000000,pages:100});
function dashboardCsv_(headers,rows){
 const cell=v=>'"'+String(v??'').replace(/^\s*[=+\-@]/,"'$&").replaceAll('"','""')+'"';
 return '\ufeff'+[headers,...rows].map(row=>row.map(cell).join(',')).join('\r\n');
}
function dashboardFileName_(name){return String(name||'dashboard').replace(/[^a-zA-Z0-9_.-]+/g,'-').slice(0,120);}
function dashboardDownloadBlob_(data,name,type){
 const link=node('a'),url=URL.createObjectURL(new Blob([data],{type}));link.href=url;link.download=name;link.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function dashboardPackage_(columns,rows,metadata,format){
 const dataset=JSON.stringify({columns,rows});
 const python="import json\nfrom pathlib import Path\nimport pandas as pd\n\npath = Path(__file__).parent / 'dataset.json'\nwith path.open(encoding='utf-8') as f:\n    source = json.load(f)\ndf = pd.DataFrame(source['rows'], columns=[c['id'] for c in source['columns']])\nprint(df.shape)\n# Optional conversion, requires pyarrow.\nif __name__ == '__main__' and '--parquet' in __import__('sys').argv:\n    df.astype('string').to_parquet(path.with_suffix('.parquet'), index=False)\n# Preserve recorded ID values and inspect the dictionary before analysis.\n";
 const r="library(jsonlite)\n# Run from the extracted package directory.\nsource <- fromJSON('dataset.json', simplifyVector=FALSE)\nids <- vapply(source$columns, function(x) x$id, character(1))\nvalues <- lapply(seq_along(ids), function(i) vapply(source$rows, function(x) if (is.null(x[[i]])) NA_character_ else as.character(x[[i]]), character(1)))\ndf <- as.data.frame(setNames(values, ids), check.names=FALSE, stringsAsFactors=FALSE)\nprint(dim(df))\nsaveRDS(df, 'dataset.rds')\n# Convert only documented numeric/date columns explicitly.\n";
 const files={'dataset.json':dataset,'data_dictionary.csv':dashboardCsv_(['Field ID','Field label'],columns.map(c=>[c.id,c.label])),'export_metadata.json':JSON.stringify(metadata,null,2),'README.txt':'Authorized Dataverse export. Extract all files before running analysis. Dataset rows align with column IDs, original text is preserved. Do not infer unique people from service rows. Treat identifiable health information as restricted and do not redistribute. Python requires pandas. Run python analysis.py --parquet with pyarrow to write a text-preserving Parquet file. R requires jsonlite and writes dataset.rds. Metadata records scope, part, filters and time. This is not an approved donor report.\n'};
 if(format==='python'||format==='zip')files['analysis.py']=python;
 if(format==='r'||format==='zip')files['analysis.R']=r;
 return files;
}
function dashboardExportDownload_(format,columns,rows,name,metadata={}){
 dvEncode_(format,columns,rows,name,metadata,dashboardDownloadBlob_);
}
function dvEncode_(format,columns,rows,name,metadata,emit){
 const safe=dashboardFileName_(name),headers=columns.map(c=>c.label),meta={...metadata,exportedAt:new Date().toISOString(),rowCount:rows.length};
 if(['parquet','rds'].includes(format)){emit(dvBinary_(columns,rows,format),safe+'.'+format,'application/octet-stream');return;}
 if(format==='xlsx'){
  if(rows.some(row=>row.some(v=>typeof v==='string'&&v.length>32767)))throw Error('A cell exceeds the Excel text limit. Choose JSON, CSV or a research package.');
  const file=dvWorkbook_(headers,rows,'Data',columns.findIndex(c=>c.id==='@form'));emit(file,safe+'.xlsx',file.type);return;
 }
 if(format==='csv'){emit(dashboardCsv_(headers,rows),safe+'.csv','text/csv;charset=utf-8');return;}
 if(format==='json'){emit(JSON.stringify({metadata:meta,columns,rows}),safe+'.json','application/json;charset=utf-8');return;}
 if(!['python','r','zip'].includes(format))throw Error('Unsupported export format.');
 const files=dashboardPackage_(columns,rows,meta,format);
 emit(fflate.zipSync(Object.fromEntries(Object.entries(files).map(([path,data])=>[path,fflate.strToU8(data)])),{level:3}),safe+'-'+format+'.zip','application/zip');
}
function dashboardExportSelect_(){return mdSelect_(dashboardFormats_,'xlsx');}
function dashboardAggregateExport_(name,getData,isCurrent,fullData,extraScopes=[]){
 const card=mdCard_('Export aggregate data','Export operational statistics, not patient-level records. Confidential measures are excluded.');
 const select=dashboardExportSelect_(),scope=mdSelect_([['filtered','Current filtered report'],...(fullData?[['period','Clear category filters in this period']]:[]),...extraScopes.map(s=>[s.id,s.label])],'filtered');
 const status=node('p','','md-caption');status.setAttribute('role','status');
 const tools=node('div','','md-actions'),button=mdButton_('Download',async()=>{
  if(!isCurrent())return;button.disabled=true;status.textContent='Preparing export…';
  try{
   const extra=extraScopes.find(s=>s.id===scope.value);
   const dataset=extra?await extra.getData():scope.value==='period'?await fullData():getData();
   if(!isCurrent())return;
   await dvJob_(isCurrent,button,null,select.value,dataset.columns,dataset.rows,name+'-'+scope.value,{...dataset.metadata,scope:scope.value,kind:'aggregate'});
   if(!isCurrent())return;status.textContent='Export prepared · '+dataset.rows.length+' rows.';
  }catch(e){if(isCurrent()&&!handleExpired(e))status.textContent=e.message||'Export unavailable.';}finally{button.disabled=false;}
 },'button primary');
 tools.append(mdField_('Format',select),mdField_('Dataset',scope),button);card.append(tools,status);return card;
}
function dashboardQualityPanel_(counts){
 const card=mdCard_('Data quality & indicator definitions','Operational checks on the currently filtered rows. They do not establish source accuracy or programme target attainment.');
 const grid=node('div','','dashboard-quality-grid');
 for(const item of counts){
  const block=node('div','','md-stat'),v=item.total?Math.max(0,Math.min(1,item.good/item.total)):null;
  block.append(node('span',item.label,'md-metric-label'),node('strong',v===null?'—':(v*100).toFixed(1)+'%'),node('small',item.note));
  if(v!==null){const track=node('div','','dashboard-quality-track'),fill=node('span');fill.style.width=v*100+'%';track.append(fill);block.append(track);}grid.append(block);
 }
 card.append(grid);return card;
}
// Consume bounded pages lazily. No repeated concatenation of whole datasets;
// large downloads continue explicitly in numbered parts. The source cursor
// advances only after the page is included in a successfully prepared part.
async function dashboardCollectExport_(load,initialCursor,columns,indices,options={}){
 let cursor=initialCursor,records=[],bytes=0,scans=0,more=null;
 const wanted=options.selected?new Set(options.selected):null,found=new Set();
 do{
  if(options.current&&!options.current())throw Error('The dashboard changed; restart the export.');
  const page=await load(cursor);
  if(options.current&&!options.current())throw Error('The dashboard changed; restart the export.');
  if(page.scope?.unavailable?.length||!Array.isArray(page.columns)||page.columns.length!==columns.length||page.columns.some((c,i)=>c.id!==columns[i].id))throw Error('Source or schema changed. Reload the record table and retry.');
  const rows=[],keys=[];let pageBytes=0;
  for(const record of page.records){
   const key=record.code+'|'+record.receipt;if(wanted&&!wanted.has(key))continue;
   const row=indices.map(i=>record.values[i]);rows.push(row);keys.push(key);pageBytes+=JSON.stringify(row).length*3;
  }
  const tooBig=(records.length+rows.length)*indices.length>dashboardExportLimits_.cells||bytes+pageBytes>dashboardExportLimits_.bytes;
  if(tooBig&&records.length){more=cursor;break;}
  if(tooBig)throw Error('One source page exceeds the export budget. Choose fewer columns.');
  for(const row of rows)records.push(row);
  if(wanted)for(const key of keys)found.add(key);
  bytes+=pageBytes;scans++;more=page.next;
  if(options.single)break;
  if(more&&JSON.stringify(more)===JSON.stringify(cursor))throw Error('Export cursor stalled. Reload and retry.');
  cursor=more;
  if(scans>=dashboardExportLimits_.pages)break;
 }while(more);
 if(wanted&&(found.size!==wanted.size||records.length!==wanted.size))throw Error('Selected records changed. Reload the page and select them again.');
 return {rows:records,next:options.single?null:more,scans};
}

// Normalized aggregate rows cover KPI, trend, chart breakdown and cross-tab
// without copying every service into a new client implementation.
function dashboardMasterAggregateData_(report,chartOnly=false){
 const columns=[['section','Section'],['service','Service / category'],['facility','Service facility'],['period','Period'],['records','Register records / metric value'],['unique','Distinct recorded IDs'],['flags','Quality-flagged rows'],['unverified','Missing / invalid recorded IDs']].map(([id,label])=>({id,label}));
 const rows=[],add=(section,category,facility,period,r)=>rows.push([section,category,facility,period,r.records??null,r.uniquePatients??null,r.flaggedRecords??null,r.unverifiedRecords??null]);
 if(!chartOnly)add('Overall',report.label,'','',report.summary);
 if(!chartOnly&&report.summary.excludedRows!=null)add('Report exclusions',report.label,'','',{records:report.summary.excludedRows});
 for(const [section,items] of [['Service',report.byService],['Master group',report.byGroup],['Facility',report.byFacility],['Monthly trend',report.byMonth],['Sex',report.bySex],['Age group',report.byAge],['Community',report.byCommunity],['Service × facility',report.pivot]]){
  for(const r of items||[])add(section,r.label||r.code||r.value||r.tracker||'',r.facility||'',r.month||'',r);
 }
 return {columns,rows,metadata:{from:report.from,to:report.to,target:report.target,scope:report.scope,storage:report.storage,warnings:report.warnings,notes:'Ordinary operational counts; distinct IDs are not additive. Protected confidential counts excluded.'}};
}
function dashboardRegisterAggregateData_(report,chartOnly=false){
 const columns=[['section','Section'],['category','Category / metric'],['split','Split category'],['records','Register rows / metric value'],['unique','Distinct valid IDs'],['linked','Linked rows'],['unlinked','Unlinked rows']].map(([id,label])=>({id,label}));
 const rows=[];
 if(!chartOnly){
  for(const [key,value] of Object.entries(report.totals||{}))rows.push(['KPI',key,'',value,null,null,null]);
  for(const [key,value] of Object.entries(report.specific||{}))rows.push(['Service-specific KPI',rdSpecificLabels_[key]||key,'',value,null,null,null]);
 }
 for(const r of report.trend||[])rows.push(['Trend',r.value,'',r.count,null,null,null]);
 for(const r of report.locations||[])rows.push(['Verified coarse location',r.label,'',r.count,null,null,null]);
 for(const b of report.breakdowns||[])for(const r of b.rows)rows.push([b.label,r.label,'',r.count,null,null,null]);
 for(const r of report.table||[])rows.push(['Cross-tab',r.labels[0],r.labels[1]||'',r.rows,r.unique,r.linkedRows,r.unlinkedRows]);
 return {columns,rows,metadata:{register:report.register,from:report.from,to:report.to,scope:report.scope,unit:report.unitLabel,groupBy:report.groupBy,splitBy:report.splitBy,notes:'Operational counts, not approved donor actuals; categories may overlap.'}};
}

// Only regular periods and coarse count buckets. No identifiers, locations,
// free text, source labels, query metadata or complementary totals.
function dvCoarseTrend_(report){
 const rows=[];
 for(const r of report.byMonth||report.trend||[]){
  const period=r.month||r.value,n=r.records??r.count;
  if(!/^\d{4}-\d{2}(-\d{2})?$/.test(period)||!Number.isSafeInteger(n)||n<10)continue;
  const low=Math.floor(n/10)*10;
  rows.push([period,low,low+9]);
 }
 if(!rows.length)throw Error('No period has at least ten matching records.');
 return {columns:[{id:'period',label:'Period start'},{id:'min',label:'Minimum rows'},{id:'max',label:'Maximum rows'}],rows,metadata:{notes:'Filtered counts in bands of ten. Small periods omitted. Review before sharing.'}};
}

// Build worker code exclusively from the same static functions as quick exports.
// User data crosses the structured clone boundary only. No session token or disk.
async function dvJob_(current,button,authorize,...args){
 if(!current())throw Error('The request changed.');
 if(typeof Worker==='undefined'){
  if(authorize&&!(await authorize()))throw Error('Export permission changed.');
  if(current())dashboardExportDownload_(...args);
  return;
 }
 const functions=[dvInstallZip_,dvWorkbook_,dashboardCsv_,dashboardFileName_,dashboardPackage_,dvBinary_,dvEncode_];
 const script=functions.map(fn=>fn.toString()).join('\n')+
  '\ndvInstallZip_();self.onmessage=e=>{try{dvEncode_(...e.data,(data,name,type)=>self.postMessage({file:new Blob([data],{type}),name,type}));}catch(err){self.postMessage({error:err.message});}};';
 const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));
 let worker;
 try{worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
 return new Promise((resolve,reject)=>{
  let ended=false;
  const stop=mdButton_('Cancel export',()=>finish('Export cancelled.'));
  button.after(stop);
  const timer=setInterval(()=>{if(!current())finish('The request changed.');},250);
  function finish(error){
   if(ended)return;ended=true;clearInterval(timer);worker.terminate();stop.remove();
   if(error)reject(Error(error));else resolve();
  }
  worker.onerror=()=>finish('Export worker unavailable. Retry in a supported browser.');
  worker.onmessage=async({data})=>{
   if(data.error||!current())return finish(data.error||'The request changed.');
   try{
    if(authorize&&!(await authorize()))throw Error('Export permission changed.');
    if(ended||!current())return finish('The request changed.');
    dashboardDownloadBlob_(data.file,data.name,data.type);finish();
   }catch(e){finish(e.message);}
  };
  try{worker.postMessage(args);}catch(e){finish(e.message);}
 });
}

// Exact column values and free-text searches can identify people even if
// the corresponding source fields are omitted from a projected export.
function dvExportMetadata_(q){
 const {search,columnFilters,cursor,pageSize,...filters}=q;
 return {...filters,searchApplied:Boolean(search),exactFilterFields:Object.keys(columnFilters||{})};
}
