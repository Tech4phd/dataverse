// Session-only preferences. Never cache reports, patient data or credentials.
const dashboardPreferences_=new WeakMap();
function dashboardTools_({session,key,input,report,restore,compare,current,live,drill}){
 const totals=report.summary||report.totals,count=totals.records??totals.rows;
 const ns=key+'|'+(live?'live':'demo');
 if(!dashboardPreferences_.has(session))dashboardPreferences_.set(session,new Map());
 const cache=dashboardPreferences_.get(session);
 if(!cache.has(ns))cache.set(ns,{});
 const state=cache.get(ns),box=mdCard_('Reporting tools',key+' · '+report.from+' – '+report.to+' · Calculated '+new Date().toLocaleString('en-GB',{timeZone:'Asia/Dhaka'})+' Dhaka');
 const bar=node('div','','md-actions'),status=node('p','','md-caption');status.setAttribute('role','status');
 if(Number.isInteger(totals.excludedRows))box.append(node('p','Matching rows before exclusions: '+mdFormat_(count+totals.excludedRows)+' · Excluded: '+mdFormat_(totals.excludedRows)+' · Reported: '+mdFormat_(count)+'. Originals and Master copies are retained. Check donor rules separately.','md-caption'));
 if(!report.scope?.unavailable?.length)bar.append(mdButton_('Presentation view',()=>{if(current())dvPresentation_(report,current,live);}));
 if(live&&report.settings?.editable)box.append(dvSettingsPanel_(session,key,input,current,()=>restore(input)));
 if(live&&report.settings?.goal)box.append(node('h4','Shared row target · '+mdFormat_(count)+' / '+mdFormat_(report.settings.goal)+' · '+mdPercent_(count/report.settings.goal)));
 const recall=mdButton_('Restore filters',()=>restore(state.saved));recall.disabled=!state.saved;
 bar.append(mdButton_('Save filters',()=>{state.saved=structuredClone(input);recall.disabled=false;status.textContent='Saved for this session.';}),recall);
 const target=node('input');target.type='number';target.min='1';target.step='1';target.placeholder='Optional';target.value=state.goal?.query===JSON.stringify(input)?state.goal.value:'';
 const progress=node('output');
 function measure(){
  const v=Number(target.value);
  progress.textContent=Number.isSafeInteger(v)&&v>0?mdFormat_(count)+' / '+mdFormat_(v)+' · '+mdPercent_(count/v):'';
 }
 target.oninput=()=>{state.goal={query:JSON.stringify(input),value:target.value};measure();};measure();
 bar.append(mdField_('Working target · saved rows',target),progress);
 const dictionary=node('details');dictionary.append(node('summary','Indicator definitions and sources'));
 for(const line of [report.unitLabel||'Ordinary register rows from authorized sources', 'Reporting date = recorded service date. Invalid dates are excluded.','Distinct IDs = valid recorded patient IDs counted once within scope. Do not sum subgroup totals.','Quality flags = rows with a stored warning. Multiple selections within a field use OR. Different fields use AND.','Working target = session-only scenario for this exact filter set. It is not an approved donor target.',...(report.scope?.registers||[]).filter(r=>!r.confidential).map(r=>r.code+' · '+r.label+' · '+r.permission)])dictionary.append(node('p',line,'md-caption'));
 if(live){
  const workflow=byId('open-data-workflow');
  if(workflow&&!workflow.disabled&&!workflow.hidden)bar.append(mdButton_('Review packages',()=>{if(current())workflow.click();}));
  const back=mdButton_('Compare previous period',async()=>{
   const day=86400000,first=Date.parse(input.from),days=Date.parse(input.to)-first+day;
   const q={...input,from:new Date(first-days).toISOString().slice(0,10),to:new Date(first-day).toISOString().slice(0,10)};
   if(q.filters?.servicePeriod?.length){status.textContent='Clear the service-period filter to compare date ranges.';return;}
   back.disabled=true;status.textContent='Calculating previous period…';
   try{
    const prior=await compare(q);if(!current())return;
    if(report.scope?.unavailable?.length||prior.scope?.unavailable?.length)throw Error('Comparison unavailable while a source is missing.');
    const n=prior.summary?.records??prior.totals.rows;
    status.textContent=q.from+' – '+q.to+' · '+mdFormat_(n)+' rows. Change '+(count>n?'+':'')+mdFormat_(count-n)+(n?' ('+mdPercent_((count-n)/n)+')':'');
   }catch(e){if(current()&&!handleExpired(e))status.textContent=e.message;}finally{back.disabled=false;}
  });bar.append(back);
  bar.append(mdButton_('Print / PDF',()=>{
   const d=report.summary?dashboardMasterAggregateData_(report):dashboardRegisterAggregateData_(report);
   const w=window.open('','_blank');if(!w){status.textContent='Allow the print window and retry.';return;}
   w.opener=null;const doc=w.document;doc.title=key+' · Aggregate report';
   const style=node('style','@page{size:A4 landscape;margin:12mm}body{font:12px system-ui}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccd;padding:5px;text-align:left}tr{break-inside:avoid}');
   doc.head.append(style);doc.body.append(node('h1',doc.title),node('p',JSON.stringify(input)),node('p',(report.warnings||[]).join(' ')));
   const grid=node('table'),head=grid.createTHead().insertRow();for(const c of d.columns)head.append(node('th',c.label));
   const body=grid.createTBody();for(const row of d.rows){const tr=body.insertRow();for(const v of row)tr.insertCell().textContent=v??'—';}
   doc.body.append(grid);w.print();
  }));
 }
 const guide=node('details');guide.lang='bn';
 guide.append(node('summary','বাংলা ব্যবহার নির্দেশিকা'));
 for(const text of ['সময় ও সেবা বেছে নিন। একই ফিল্টারে একাধিক মান দিলে যেকোনো একটি মিললেই চলবে। আলাদা ফিল্টারের সব শর্ত একসঙ্গে মিলতে হবে।','আগের সমান সময়ের সঙ্গে তুলনা করতে Compare previous period চাপুন। একই ব্যক্তি একাধিক সেবা নিতে পারেন। তাই রেকর্ডের সংখ্যা ও ব্যক্তির সংখ্যা আলাদা।','টেবিলের সার্চ শুধু টেবিল ও তার ফিল্টার করা ডাউনলোডে প্রযোজ্য। Full বাছলে সময় ও অন্যান্য ফিল্টার বাদ যাবে। রিপোর্ট থেকে বাদ দেওয়া রেকর্ড এই ডাউনলোডেও আসবে না।','সবার সামনে উপস্থাপনের আগে Period ranges থেকে সারসংক্ষেপ নিয়ে অনুমোদন নিন। এতে দশটির কম রেকর্ডের সময়কাল দেখানো হয় না। রোগীর তথ্য প্রকাশ করবেন না।'])guide.append(node('p',text));
 box.append(bar,status,dictionary,guide);
 const series=report.byMonth||report.trend||[];
 if(series.length>1){
  const svg=(tag,attrs)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;};
  const graph=svg('svg',{viewBox:'0 0 680 155',width:'100%','aria-label':'Service date trend · '+key,role:'group',xmlns:'http://www.w3.org/2000/svg'});
  const peak=Math.max(...series.map(d=>d.records??d.count)),max=Math.max(1,peak),points=series.map((d,i)=>[32+610*i/(series.length-1),111-86*(d.records??d.count)/max]);
  const plot=svg('g',{'aria-hidden':'true'});
  graph.append(plot);
  const type=mdSelect_(dvCharts_,report.settings?.chart||'line');
  function redraw(){
   plot.replaceChildren();
   if(type.value==='bars'){
    const w=Math.max(.5,Math.min(45,490/points.length));
    for(const [x,y] of points)plot.append(svg('rect',{x:x-w/2,y,width:w,height:111-y,fill:'#168679'}));
   }else{
    if(type.value==='area')plot.append(svg('polygon',{points:'32,111 '+points.join(' ')+' 642,111',fill:'#168679','fill-opacity':.2}));
    plot.append(svg('polyline',{points:points.join(' '),fill:'none',stroke:'#168679','stroke-width':3}));
   }
  }
  type.onchange=redraw;redraw();bar.append(mdField_('Trend chart',type));
  series.forEach((d,i)=>{
   const [cx,cy]=points[i],label=d.month||d.value,tip=label+' · '+(d.records??d.count)+' rows';
   const dot=svg('circle',{cx,cy,r:4,fill:'#168679',tabindex:0,role:'button','aria-label':tip});
   const title=svg('title',{});title.textContent=tip;dot.append(title);dot.onclick=()=>drill(label);dot.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();dot.onclick();}};graph.append(dot);
   if(i%Math.ceil(series.length/6)===0){const t=svg('text',{x:cx,y:137,'text-anchor':'middle',fill:'#6b8195','font-size':12});t.textContent=label;graph.append(t);}
  });
  box.append(node('h4','Service trend · peak '+mdFormat_(peak)+' rows'),graph);
  if(live){
   const source=()=>new XMLSerializer().serializeToString(graph);
   bar.append(mdButton_('Trend SVG',()=>dashboardDownloadBlob_(source(),key+'-trend.svg','image/svg+xml')),mdButton_('Trend PNG',()=>{
    const img=new Image();img.onload=()=>{const canvas=node('canvas');canvas.width=1360;canvas.height=310;canvas.getContext('2d').drawImage(img,0,0,1360,310);canvas.toBlob(blob=>{if(blob&&current())dashboardDownloadBlob_(blob,key+'-trend.png','image/png');});};
    img.onerror=()=>status.textContent='Chart image unavailable.';img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source());
   }));
  }
 }
 return box;
}

// Same searchable, keyboard-accessible multi-select for master and register.
function dashboardPicker_(host,label,options,prior,commit,register=false){
 host.hidden=false;host.replaceChildren();
 const selected=new Set(prior||options.map(o=>o.value)),search=node('input'),all=node('input'),list=node('div','',register?'rd-facet-options':'md-options'),checkClass=register?'role-check':'md-check';
 search.type='search';search.autocomplete='off';search.placeholder='Search '+label;all.type='checkbox';
 const wrapper=node('label','',checkClass);wrapper.append(all,node('span','Select all matching options'));
 const err=node('p','','md-caption');err.setAttribute('role','status');
 let visible=[];
 function sync(){let n=0;for(const o of visible)if(selected.has(o.value))n++;all.checked=!!n&&n===visible.length;all.indeterminate=n>0&&n<visible.length;all.disabled=!visible.length;}
 function paint(){
  const term=search.value.trim().toLowerCase();visible=options.filter(o=>o.label.toLowerCase().includes(term));list.replaceChildren();
  for(const o of visible){
   const row=node('label','',checkClass),cb=node('input');cb.type='checkbox';cb.checked=selected.has(o.value);
   cb.onchange=()=>{if(cb.checked)selected.add(o.value);else selected.delete(o.value);sync();};
   row.append(cb,node('span',o.label+(register?' · '+rdFormat_(o.count):'')));list.append(row);
  }
  if(!visible.length)list.append(node('p','No matching categories.'));sync();
 }
 search.oninput=paint;all.onchange=()=>{for(const o of visible)if(all.checked)selected.add(o.value);else selected.delete(o.value);paint();};
 const actions=node('div','','md-actions');
 actions.append(mdButton_(register?'Apply filter':'Apply',()=>{if(!selected.size){err.textContent='Choose a category or clear this filter.';return;}commit(options.every(o=>selected.has(o.value))?[]:[...selected]);},'button primary'),mdButton_(register?'Clear this filter':'Clear filter',()=>commit([])),mdButton_('Cancel',()=>{host.hidden=true;host.replaceChildren();}));
 host.append(node('h3',label+' filter'),mdField_('Search categories',search),wrapper,list,err,actions);paint();search.focus({preventScroll:true});
}
