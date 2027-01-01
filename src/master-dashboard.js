// Institutional aggregate dashboard. Never store or display raw patient rows.
// Implements the same data-first staff analytics layout and camp map geometry.
let masterDashboardTarget='ALL',masterDashboardEpoch=0,masterDashboardPopup=null;
const masterDashboardPreferences=new Map();
const mdColors_=['#78C8ED','#67D1BA','#E4BD75','#B3AEF1','#EEA8A5','#B5DB92','#D8B1E6'];
const mdFormat_=v=>v===null||v===undefined?'—':new Intl.NumberFormat('en-US').format(v);
const mdPercent_=v=>new Intl.NumberFormat('en-US',{style:'percent',maximumFractionDigits:1}).format(v);
const mdFilterLabels_={services:'Service / Register',facilities:'Service facility',sexes:'Sex',ageBands:'Age group',communities:'Community'};
const mdKnownFacilities_=['Camp 21','Camp 4','Camp 5','Camp 12'];
const mdServiceLabel_=r=>r.code&&!(r.label||'').startsWith(r.code)?r.code+' · '+(r.label||''):r.label||r.code;
function mdButton_(text,action,cls='md-quiet'){const b=node('button',text,cls);b.type='button';b.onclick=action;return b;}
function mdSelect_(choices,value){const select=node('select');for(const [v,l] of choices)select.add(new Option(l,v));select.value=value;return select;}
function mdField_(label,control){const wrap=node('label','','md-field');wrap.append(node('span',label),control);return wrap;}
function mdAuthorizedServices_(target,session=operator){
 if(!session||session.role==='hr'||!masterTrackerNames[target]||target==='T5'&&!session.canManageRecords)return [];
 const list=schema.registers.filter(r=>(target==='ALL'||masterTrackerFor(r.formNumber)===target)&&(!r.sensitive||session.canManageRecords)&&['own','all'].includes(session.permissions?.[r.tab]?.read)).map(r=>({value:r.formNumber,label:dataverseRegisterTitle(r),tracker:masterTrackerFor(r.formNumber)}));
 if((target==='T5'||target==='ALL')&&session.canManageRecords)list.push({value:'CR-040',label:'CR-040 · Mental Health and Psychosocial Support',tracker:'T5'});
 return list;
}
function canOpenMasterDashboard(target,session=operator){return mdAuthorizedServices_(target,session).length>0;}
let dvDisconnect_;
function clearMasterDashboard(){
 dvDisconnect_?.();dvDisconnect_=null;
 masterDashboardEpoch++;
 if(typeof closeMasterRecordFilter_==='function')closeMasterRecordFilter_();
 if(masterDashboardPopup?.open)masterDashboardPopup.close();
 masterDashboardPopup?.remove();masterDashboardPopup=null;
 byId('master-dashboard-content')?.replaceChildren();
}
function mdOpenRegister_(code,session){
 if(operator!==session||saving)return;
 if(code==='CR-040'){if(mhpssAvailable(session))openMhpssWorkspace();return;}
 const r=schema.registers.find(x=>x.formNumber===code),p=r&&session.permissions?.[r.tab];
 if(!r||!p||!p.write&&!['all','own'].includes(p.read))return;
 (async()=>{try{if(!centralClinical&&iycfTabs.has(r.tab))await getIycfSession(session);if(operator===session)await renderRegister(r);}catch(error){if(!handleExpired(error))goToRegisters();}})();
}
function mdUiOptions_(raw){
 return (Array.isArray(raw)?raw:[]).map(o=>typeof o==='string'?{value:o,label:o}:o&&typeof o.value==='string'?{value:o.value,label:o.label||o.value,count:o.count}:null).filter(Boolean);
}
function mdCard_(title,caption){const p=node('section','','md-card');p.append(node('h3',title));if(caption)p.append(node('p',caption,'md-caption'));return p;}
function mdStat_(label,value,note){const c=node('div','','md-stat');c.append(node('span',label,'md-metric-label'),node('strong',mdFormat_(value)),node('small',note));return c;}
function mdBars_(rows,click,total,share=true){
 const b=node('div','','md-bars');if(!rows.length){b.append(node('p','No matching recorded categories.','md-caption'));return b;}
 const max=Math.max(1,...rows.map(x=>Number(x.records)||0));
 rows.forEach((r,i)=>{const bar=mdButton_('',()=>click?.(r),'md-bar');bar.disabled=!click;bar.append(node('span',r.label||r.value||r.facility),node('strong',mdFormat_(r.records)+(share&&total&&typeof r.records==='number'?' · '+mdPercent_(r.records/total):'')));const track=node('span','','md-bar-track'),fill=node('i');fill.style.width=(r.records||0)/max*100+'%';fill.style.background=mdColors_[i%mdColors_.length];track.append(fill);bar.append(track);b.append(bar);});
 return b;
}
function mdRing_(rows,total){
 const ring=node('div','','md-ring');ring.setAttribute('aria-hidden','true');if(total>0&&rows.length){let offset=0;const seg=[];
 rows.forEach((r,i)=>{const start=offset;offset+=(r.records||0)/total*100;seg.push(mdColors_[i%mdColors_.length]+' '+start+'% '+offset+'%');});
 if(offset<99.99)seg.push('var(--md-track) '+offset+'% 100%');ring.style.background='conic-gradient('+seg.join(',')+')';}
 ring.append(node('div',mdFormat_(total),'md-ring-center'));return ring;
}
// Original Staff Database camp polygons, projection and collision-managed
// labels. Map shows service facility, not a patient residence or address.
function mdMap_(data,onFacility,filterFacility){
 const panel=mdCard_('Services by camp','Verified facility boundaries · click or choose a camp for an aggregate popup.');
 const toolbar=node('div','','md-map-tools'),picker=mdSelect_([['','Camp details'],...mdKnownFacilities_.map(x=>[x,x])],'');
 picker.setAttribute('aria-label','Open camp aggregate details');picker.onchange=()=>{onFacility(picker.value);picker.value='';};
 const plus=mdButton_('+',()=>zoom(1.4)),minus=mdButton_('−',()=>zoom(1/1.4)),reset=mdButton_('Reset',()=>zoom(0));
 plus.setAttribute('aria-label','Zoom in camp map');minus.setAttribute('aria-label','Zoom out camp map');reset.setAttribute('aria-label','Reset camp map');
 toolbar.append(picker,plus,minus,reset);panel.append(toolbar);
 const body=node('div','','md-map-layout'),canvas=node('canvas');canvas.width=660;canvas.height=470;canvas.className='md-camp-map';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Map of recorded clinical encounters by service camp. Use camp details selector for keyboard access.');
 const byFacility=new Map((data.byFacility||[]).map(r=>[r.facility,r])),key=v=>String(v).toLowerCase().replace(/[^a-z0-9]/g,'');
 const posting=new Map(mdKnownFacilities_.map((v,i)=>[key(v),{name:v,count:byFacility.get(v)?.records||0,color:mdColors_[i]}]));
 const features=registerDashboardMapData.features||[],polygons=f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
 const available=features.filter(f=>posting.has(key(f.properties.name))),activeFeatures=available.filter(f=>posting.get(key(f.properties.name)).count>0);
 const extent=(activeFeatures.length?activeFeatures:available.length?available:features).flatMap(f=>polygons(f).flat(2));
 const [west,south,east,north]=extent.reduce(([w,s,e,n],[x,y])=>[Math.min(w,x),Math.min(s,y),Math.max(e,x),Math.max(n,y)],[Infinity,Infinity,-Infinity,-Infinity]);
 const longitudeScale=Math.cos((south+north)/2*Math.PI/180),view={zoom:1,x:0,y:0,drag:null,skip:false};const context=canvas.getContext('2d');let paths=[],placed=[];
 function draw(){
  if(!context||!extent.length)return;
  const scale=view.zoom*Math.min((canvas.width-90)/(Math.max(east-west,.025)*longitudeScale),(canvas.height-60)/Math.max(north-south,.035));
  canvas.classList.toggle('zoomed',view.zoom>1);plus.disabled=view.zoom>=12;minus.disabled=view.zoom<=1;
  const project=([x,y])=>[canvas.width*(.5+view.x)+(x-(east+west)/2)*longitudeScale*scale,canvas.height*(.5+view.y)-(y-(north+south)/2)*scale];
  context.clearRect(0,0,canvas.width,canvas.height);const labels=[];paths=[];placed=[];
  for(const f of features){const name=f.properties.name,postingRow=posting.get(key(name)),path=new Path2D();
   for(const p of polygons(f))for(const ring of p){ring.forEach((point,i)=>{const [x,y]=project(point);if(i)path.lineTo(x,y);else path.moveTo(x,y);});path.closePath();}
   context.fillStyle=postingRow?.count?postingRow.color:'#24435a';context.fill(path,'evenodd');context.lineWidth=1;context.strokeStyle='#809ab4';context.stroke(path);
   if(!postingRow)continue;paths.push({path,name:postingRow.name});
   const outline=polygons(f)[0][0].map(project),[x,y]=outline.reduce(([sx,sy],[px,py])=>[sx+px/outline.length,sy+py/outline.length],[0,0]);
   if(x>0&&x<canvas.width&&y>0&&y<canvas.height)labels.push({text:name+' · '+mdFormat_(postingRow.count),x,y,name:postingRow.name});
  }
  context.font='bold 15px system-ui';context.textAlign='center';
  for(const l of labels){l.width=context.measureText(l.text).width;const half=l.width/2+4,clamp=(v,min,max)=>Math.max(min,Math.min(max,v));const candidates=[[0,0],[0,-19],[0,19],[-32,-19],[32,19],[0,-38],[0,38],[-55,0],[55,0],[-55,-38],[55,38]];
   const pos=candidates.map(([dx,dy])=>({x:clamp(l.x+dx,half,canvas.width-half),y:clamp(l.y+dy,18,canvas.height-6)})).find(pos=>placed.every(o=>Math.abs(o.x-pos.x)>(o.width+l.width)/2+7||Math.abs(o.y-pos.y)>20));
   if(pos)placed.push({...l,anchorX:l.x,anchorY:l.y,...pos});
  }
  for(const l of placed){if(Math.hypot(l.x-l.anchorX,l.y-l.anchorY)>12){context.lineWidth=1.2;context.strokeStyle='#b8d5e6';context.beginPath();context.moveTo(l.anchorX,l.anchorY);context.lineTo(l.x,l.y-7);context.stroke();}context.lineWidth=4;context.strokeStyle='#0e2336';context.strokeText(l.text,l.x,l.y);context.fillStyle='#fff';context.fillText(l.text,l.x,l.y);}
 }
 function zoom(factor){view.zoom=factor?Math.max(1,Math.min(12,view.zoom*factor)):1;if(view.zoom===1)view.x=view.y=0;draw();}
 canvas.onclick=e=>{if(view.skip)return;const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*canvas.width/b.width,y=(e.clientY-b.top)*canvas.height/b.height;
  const hit=placed.find(l=>Math.abs(x-l.x)<=l.width/2+3&&y>=l.y-15&&y<=l.y+3)||paths.find(({path})=>context.isPointInPath(path,x,y,'evenodd'));if(hit)onFacility(hit.name);};
 canvas.onpointerdown=e=>{if(view.zoom<=1||e.button!==0)return;view.drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);};
 canvas.onpointermove=e=>{const drag=view.drag;if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<4)return;
  const lim=view.zoom*.5,clamp=v=>Math.max(-lim,Math.min(lim,v));view.x=clamp(view.x+dx/Math.max(1,canvas.clientWidth));view.y=clamp(view.y+dy/Math.max(1,canvas.clientHeight));Object.assign(drag,{x:e.clientX,y:e.clientY,moved:true});draw();};
 canvas.onpointerup=canvas.onpointercancel=()=>{if(view.drag?.moved){view.skip=true;setTimeout(()=>{view.skip=false;},0);}view.drag=null;};
 const counts=[...(data.byFacility||[])].sort((a,b)=>b.records-a.records).map(r=>({...r,label:r.label||r.facility}));
 const side=node('div');side.append(node('h4','Service facility share'),mdRing_(counts,data.summary.records),mdBars_(counts,r=>filterFacility(r.facility),data.summary.records));
 body.append(canvas,side);panel.append(body,node('small','Source: '+(registerDashboardMapData.metadata?.source||'Staff Database camp boundaries')+' · unallocated facilities are listed, never placed on the map.','md-caption'));
 draw();return panel;
}
function openMasterDashboard(target='ALL'){
 const session=operator,authorized=mdAuthorizedServices_(target,session);if(!authorized.length||saving)return;
 clearMasterDashboard();const ticket=masterDashboardEpoch;masterDashboardTarget=target;const host=byId('master-dashboard-content');
 const today=clinicalToday(),year=today.slice(0,4),yearChoices=Array.from({length:Math.max(3,Number(year)-2026+2)},(_,i)=>String(Number(year)+1-i)).filter(x=>Number(x)>=2026);
 if(!yearChoices.includes('2026'))yearChoices.push('2026');
 const pref=masterDashboardPreferences.get(target);const filters=new Map((pref?.filters||[]).map(([k,v])=>[k,new Set(v)]));let payload=null,request=0,sort='records',direction=-1,page=1,pageSize=20,filterEl=null;
 const top=node('div','','md-heading'),head=node('div');const kicker=node('p','Clinical information · analytical workspace','md-kicker'),title=node('h2',(target==='ALL'?'Grand Master Tracker':target+' · '+masterTrackerNames[target])+' Dashboard');title.id='master-dashboard-title';title.tabIndex=-1;
 head.append(kicker,title,node('p','Operational statistics across your authorized services, by recorded service date.','md-caption'));
 const topActions=node('div','','md-actions');topActions.append(mdButton_('← Architecture',()=>backToPrevious(openMasterArchitecture),'button'),mdButton_('All registers',goToRegisters,'button'));
 top.append(head,topActions);host.append(top);
 const toolbar=node('form','','md-toolbar'),period=mdSelect_([...yearChoices.map(y=>[y,y]),['custom','Custom'] ],year),mode=mdSelect_([['live','Live · source registers'],['demo','Demo · synthetic']],'live');
 const from=rdDate_(year+'-01-01'),to=rdDate_(today),refresh=node('button','Refresh','button primary');refresh.type='submit';
 const targets=mdSelect_(Object.keys(masterTrackerNames).filter(k=>canOpenMasterDashboard(k,session)).map(k=>[k,k==='ALL'?'Grand Master':k+' · '+masterTrackerNames[k]]),target);targets.onchange=()=>openMasterDashboard(targets.value);
 if(target==='T5'&&!pref){const prior=new Date(Date.UTC(Number(year),Number(today.slice(5,7))-1,0)).toISOString().slice(0,10);from.value=prior.slice(0,7)+'-01';to.value=prior;period.value='custom';}
 if(pref){period.value=pref.period;mode.value=pref.mode;from.value=pref.from;to.value=pref.to;}
 toolbar.append(mdField_('Tracker',targets),mdField_('Data source',mode),mdField_('Reporting year',period),mdField_('From',from),mdField_('To',to),refresh);host.append(toolbar);
 const filterbar=node('div','','md-filterbar'),chips=node('div','','md-chips'),chooser=node('div','','md-picker');chooser.hidden=true;
 const status=node('p','','md-status');status.setAttribute('role','status');const banner=node('p','','md-demo');banner.hidden=true;
 const recordsHost=node('div','','md-record-host'),results=node('div','','md-results');host.append(filterbar,chips,chooser,banner,status,recordsHost,results);
 dvDisconnect_=dvLocalize_(host,topActions,session);
 show('master-dashboard');title.focus({preventScroll:true});
 function current(){return session===operator&&ticket===masterDashboardEpoch&&currentSection==='master-dashboard';}
 let rule=pref?.rule||null;
 function query(){
  if(rule&&JSON.stringify(rule.keys)!==JSON.stringify(dvLogicKeys_(filters.keys())))rule=null;
  const input={...(rule?{rule}:{}),from:from.value,to:to.value};
  for(const key of Object.keys(mdFilterLabels_))input[key]=filters.has(key)?[...filters.get(key)]:[];
  // Demo must never expose extra restricted register labels.
  if(mode.value==='demo'){const permitted=new Set(authorized.map(s=>s.value));input.services=(input.services.length?input.services:authorized.map(s=>s.value)).filter(x=>permitted.has(x));}
  return input;
 }
 function activeOptions(key){if(key==='services')return (payload?.facets?.services?.length?mdUiOptions_(payload.facets.services):authorized).map(o=>({...o,label:o.label.startsWith(o.value)?o.label:o.value+' · '+o.label}));return mdUiOptions_(payload?.facets?.[key]);}
 function label(key,value){return activeOptions(key).find(o=>o.value===value)?.label||value;}
 function apply(key,values){if(values.length)filters.set(key,new Set(values));else filters.delete(key);load();}
 function groupSelect(group){const codes=payload?.scope?.registers?.length?payload.scope.registers.map(r=>({value:r.code,tracker:r.tracker})):authorized;const values=codes.filter(r=>r.tracker===group).map(r=>r.value);if(values.length)apply('services',values);}
 function filterDialog(key){
  const opts=activeOptions(key);if(opts.length)dashboardPicker_(chooser,mdFilterLabels_[key],opts,filters.get(key),values=>apply(key,values));
 }
 function filterButtons(){
  filterbar.replaceChildren(node('strong','Filter by'));chips.replaceChildren();
  for(const [key,name] of Object.entries(mdFilterLabels_)){if(target==='T5'&&key!=='services'||!activeOptions(key).length)continue;const b=mdButton_(name+(filters.has(key)?' · '+filters.get(key).size:''),()=>filterDialog(key));b.dataset.filterKey=key;b.setAttribute('aria-pressed',String(filters.has(key)));filterbar.append(b);}
  for(const [key,set] of filters){const values=[...set],text=values.length>2?values.length+' selected':values.map(v=>label(key,v)).join(', ');chips.append(mdButton_(mdFilterLabels_[key]+': '+text+' ×',()=>apply(key,[]),'md-chip'));}
  dvRuleEditor_(chips,filters,rule,key=>mdFilterLabels_[key],next=>{rule=next;load();});
  if(filters.size)chips.append(mdButton_('Clear all filters',()=>{filters.clear();load();}));
 }
 function periodChanged(){if(period.value==='custom')return;from.value=period.value+'-01-01';to.value=period.value===year?today:period.value+'-12-31';load();}
 period.onchange=periodChanged;mode.onchange=()=>{rule=null;filters.clear();if(mode.value==='demo'&&Date.parse(to.value)-Date.parse(from.value)<30*86400000&&Number(year)>2026){const prior=String(Number(year)-1);period.value=prior;from.value=prior+'-01-01';to.value=prior+'-12-31';}load();};from.onchange=to.onchange=()=>{period.value='custom';if(validDate(from.value)&&validDate(to.value)&&from.value<=to.value)load();};
 toolbar.onsubmit=e=>{e.preventDefault();load();};
 async function load(){
  if(!current())return;const rev=++request;payload=null;page=1;results.replaceChildren();recordsHost.replaceChildren();if(typeof closeMasterRecordFilter_==='function')closeMasterRecordFilter_();chooser.hidden=true;chooser.replaceChildren();refresh.disabled=true;filterButtons();
  banner.hidden=mode.value!=='demo';banner.textContent='DEMO · entirely synthetic fixtures; never submitted, never included in donor reports.';
  status.textContent=mode.value==='demo'?'Calculating synthetic examples…':'Calculating authorized service aggregates…';
  try{
   if(!validDate(from.value)||!validDate(to.value)||from.value>to.value)throw Error('Choose a valid reporting date range.');
   const input=query();masterDashboardPreferences.set(target,{rule,period:period.value,mode:mode.value,from:from.value,to:to.value,filters:[...filters].map(([k,v])=>[k,[...v]])});if(typeof masterRecordWorkspace_==='function')recordsHost.replaceChildren(masterRecordWorkspace_(target,input,session,()=>current()&&rev===request,mode.value,authorized));const raw=mode.value==='demo'?masterDashboardDemo(target,input,today,authorized.map(x=>x.value)):await callBackend('masterTrackerDashboard',session.token,target,input);
   if(!current()||rev!==request)return;
   if(!raw||raw.target!==target||!raw.summary)throw Error('Update the Main Dataverse Apps Script to enable live Master Tracker dashboards.');
   payload=raw;status.textContent=(mode.value==='demo'?'Synthetic demonstration':raw.scope?.registers?.some(r=>r.permission==='own')?'Authorized scope · includes own-submission-only registers':raw.scope?.partial?'Authorized records only · partial scope':'Authorized clinical source aggregates')+' · '+raw.from+' to '+raw.to;
   filterButtons();render();
  }catch(e){if(current()&&rev===request&&!handleExpired(e))status.textContent=(String(e.message||'').includes('Invalid request')?'Update the Main Dataverse Apps Script or verify the selected dates and filters.':e.message||'Master dashboard unavailable.');}
  finally{if(current()&&rev===request)refresh.disabled=false;}
 }
 function facilityPopup(facility){
  if(!facility||!payload)return;const row=(payload.byFacility||[]).find(x=>x.facility===facility)||{records:0,uniquePatients:0,flaggedRecords:0,services:[]};
  if(masterDashboardPopup?.open)masterDashboardPopup.close();masterDashboardPopup?.remove();
  const dialog=node('dialog','','panel md-popup'),h=node('div','','records-dialog-header');masterDashboardPopup=dialog;h.append(node('h2',(facility==='@unallocated'?'Service facility unallocated / unverified':facility)+' · Service overview'),mdButton_('Close',()=>dialog.close(),'button'));
  const stats=node('div','','md-kpis');stats.append(mdStat_('Register records',row.records,'Selected scope'),mdStat_('Distinct recorded IDs',row.uniquePatients,'Within this camp'),mdStat_('Quality-flagged rows',row.flaggedRecords,'Review required'));
  const applyFacility=mdButton_('Filter dashboard to '+facility,()=>{dialog.close();apply('facilities',[facility]);},'button primary');
  dialog.append(h,stats,node('p','Aggregated by actual service facility. No names, addresses, patient IDs or confidential location details.','md-caption'),mdBars_((row.services||[]).map(r=>({...r,label:mdServiceLabel_(r)})),r=>{dialog.close();filters.set('facilities',new Set([facility]));apply('services',[r.code]);},row.records),applyFacility);
  dialog.addEventListener('close',()=>{dialog.remove();if(masterDashboardPopup===dialog)masterDashboardPopup=null;},{once:true});document.body.append(dialog);dialog.showModal();
 }
 function aggregateTable(){
  const card=mdCard_('Service × facility · Aggregate table','Column titles open multi-select filters. Click a service or facility to drill down; distinct IDs are not additive.');
  const rowHost=node('tbody'),table=node('table','','md-table'),head=table.createTHead().insertRow(),scroll=node('div','','md-table-scroll');scroll.tabIndex=0;scroll.append(table);table.append(rowHost);
  const heads=[['Group','tracker',()=>{filterDialog('services');}],['Service','label',()=>filterDialog('services')],['Facility','facility',()=>filterDialog('facilities')],['Register records','records'],['Distinct recorded IDs','uniquePatients'],['Quality-flagged','flaggedRecords']];
  const pageStatus=node('span','','md-caption'),prev=mdButton_('Previous',()=>{page--;paint();}),next=mdButton_('Next',()=>{page++;paint();}),size=mdSelect_([['20','20'],['50','50'],['100','100']],String(pageSize));
  size.onchange=()=>{pageSize=Number(size.value);page=1;paint();};
  heads.forEach(([name,key,filter])=>{const th=node('th');th.append(mdButton_(name+(filter?' ▾':' ↕'),filter||(()=>{direction=sort===key?-direction:-1;sort=key;page=1;paint();})));head.append(th);});
  const rows=()=>[...(payload.pivot||[])].sort((a,b)=>direction*(typeof a[sort]==='number'?(a[sort]??0)-(b[sort]??0):String(a[sort]??'').localeCompare(String(b[sort]??''))));
  function paint(){const all=rows();page=Math.max(1,Math.min(page,Math.max(1,Math.ceil(all.length/pageSize))));rowHost.replaceChildren();
   for(const r of all.slice((page-1)*pageSize,page*pageSize)){const tr=rowHost.insertRow();tr.insertCell().append(mdButton_(r.tracker,()=>groupSelect(r.tracker)));tr.insertCell().append(mdButton_(mdServiceLabel_(r),()=>apply('services',[r.code])));tr.insertCell().append(mdButton_(label('facilities',r.facility),()=>facilityPopup(r.facility)));for(const k of ['records','uniquePatients','flaggedRecords'])tr.insertCell().textContent=mdFormat_(r[k]);}
   if(!all.length){const tr=rowHost.insertRow(),td=tr.insertCell();td.colSpan=6;td.textContent='No matching ordinary service records.';}
   pageStatus.textContent=all.length?'Showing '+((page-1)*pageSize+1)+'–'+Math.min(page*pageSize,all.length)+' of '+all.length:'0 groups';prev.disabled=page===1;next.disabled=page*pageSize>=all.length;
  }
  const actions=node('div','','md-table-actions');actions.append(pageStatus,mdField_('Rows per page',size),prev,next);
  if(mode.value==='live'&&(payload.pivot||[]).length)actions.append(mdButton_('Export aggregate Excel',()=>{const dataset=dashboardMasterAggregateData_(payload);dashboardExportDownload_('xlsx',dataset.columns,dataset.rows,target+'-aggregate-'+payload.from+'-'+payload.to,dataset.metadata);}));
  card.append(scroll,actions);paint();return card;
 }
 function matrix(){
  const card=mdCard_('Coverage matrix','Explore service distribution across locations. Click a cell to apply both filters.');
  const rowChoice=mdSelect_([['service','Service'],['group','Master category']],target==='ALL'?'group':'service'),display=mdSelect_([['count','Record count'],['row','Row %'],['column','Column %'],['total','Selection %']],'count'),matrixHost=node('div','','md-table-scroll');
  const bar=node('div','','md-actions');bar.append(mdField_('Rows',rowChoice),mdField_('Show values as',display));card.append(bar,matrixHost);
  function paint(){matrixHost.replaceChildren();const map=new Map(),sites=[...new Set((payload.pivot||[]).map(r=>r.facility))],rows=payload.pivot||[];
   for(const r of rows){const key=rowChoice.value==='service'?r.code:r.tracker,label=rowChoice.value==='service'?mdServiceLabel_(r):masterTrackerNames[r.tracker]||r.tracker,entry=map.get(key)||{key,label,counts:new Map()};entry.counts.set(r.facility,(entry.counts.get(r.facility)||0)+r.records);map.set(key,entry);}
   const table=node('table','','md-table md-matrix'),tr=table.createTHead().insertRow();tr.append(node('th',rowChoice.value==='service'?'Service':'Master category'));for(const site of sites){const th=node('th');th.append(mdButton_(label('facilities',site),()=>apply('facilities',[site])));tr.append(th);}const tb=table.createTBody(),max=Math.max(1,...[...map.values()].flatMap(r=>[...r.counts.values()])),tot=payload.summary.records||1;
   const colTotals=new Map(sites.map(site=>[site,rows.filter(r=>r.facility===site).reduce((n,r)=>n+r.records,0)]));
   for(const entry of [...map.values()].sort((a,b)=>a.label.localeCompare(b.label))){const tr=tb.insertRow();tr.insertCell().textContent=entry.label;const rt=[...entry.counts.values()].reduce((n,x)=>n+x,0);for(const site of sites){const c=entry.counts.get(site)||0,td=tr.insertCell(),base=display.value==='row'?rt:display.value==='column'?colTotals.get(site):tot;
    const txt=display.value==='count'?mdFormat_(c):base?mdPercent_(c/base):'—';const b=mdButton_(txt,()=>{filters.set('facilities',new Set([site]));if(rowChoice.value==='service')apply('services',[entry.key]);else groupSelect(entry.key);},'md-heat');b.style.setProperty('--strength',(c/max*0.48).toFixed(3));td.append(b);}}
   if(!map.size)matrixHost.append(node('p','No matching records.','md-caption'));else matrixHost.append(table);
  }rowChoice.onchange=display.onchange=paint;paint();return card;
 }
 function compareFacilities(){
  const card=mdCard_('Facility comparison','Compare clinical service composition. Counts and distinct IDs are scoped to each location.');
  const choice=mdKnownFacilities_.map(x=>[x,x]),a=mdSelect_(choice,'Camp 21'),b=mdSelect_(choice,'Camp 4'),wrap=node('div','','md-compare');
  const controls=node('div','','md-actions');controls.append(mdField_('Facility A',a),mdField_('Facility B',b));card.append(controls,wrap);
  function paint(){wrap.replaceChildren();for(const site of [a.value,b.value]){const r=(payload.byFacility||[]).find(x=>x.facility===site)||{records:0,uniquePatients:0,services:[]},p=node('div','','md-compare-card');p.append(node('h4',site),mdStat_('Register records',r.records,'Filtered service count'),mdStat_('Distinct recorded IDs',r.uniquePatients,'Do not sum across facilities'),mdBars_((r.services||[]).map(s=>({...s,label:mdServiceLabel_(s)})),s=>{filters.set('facilities',new Set([site]));apply('services',[s.code]);},r.records));wrap.append(p);}}
  a.onchange=b.onchange=paint;paint();return card;
 }
 function renderConfidential(){
  const report=payload.confidential;if(!report||(!report.rows?.length&&target!=='T5'&&target!=='ALL'))return;
  const card=mdCard_('Confidential service reporting','MHPSS and GBV operational counts are separate, threshold-suppressed and never added to ordinary service totals. No patient/location identifiers.');
  const messages={restricted:'Protected master reporting is restricted to full-access administrators.',filtered:'Clear facility and demographic filters to view whole-month protected aggregates.',pending:'Protected master synchronization is pending; counts are withheld.', 'not-configured':'Initialize and deploy the annual master trackers to view protected counts.','no-full-months':'Select one or more complete calendar months to view protected counts.',unavailable:'Protected aggregate storage is unavailable.',available:'Approved threshold-suppressed whole-month operational measures.',demo:'Synthetic protected measures only.', 'not-applicable':'Not applicable to this group.'};
  card.append(node('p',messages[report.state]||'Protected monthly aggregate','md-status'));
  if(report.rows?.length){const wrap=node('div','','md-table-scroll'),table=node('table','','md-table'),tr=table.createTHead().insertRow();['Service','Reporting month','Measure','Count','Disclosure status'].forEach(v=>tr.append(node('th',v)));const body=table.createTBody();for(const r of report.rows){const row=body.insertRow();for(const v of [mdServiceLabel_(r),r.month,r.metric,mdFormat_(r.count),r.disclosure||''])row.insertCell().textContent=v;}wrap.append(table);card.append(wrap);const vis=node('div','','md-grid');for(const metric of [...new Set(report.rows.map(r=>r.metric))]){const box=mdCard_(metric,'Released monthly values only; suppressed values are not plotted.');const vals=report.rows.filter(r=>r.metric===metric&&typeof r.count==='number').map(r=>({label:r.month,records:r.count}));box.append(mdBars_(vals,null,0,false));vis.append(box);}card.append(vis);}
  results.append(card);
 }
 function render(){
  results.replaceChildren();const s=payload.summary;
  if(target==='T5'){const a=payload.confidential?.rows||[],metrics=node('div','','md-kpis');metrics.append(mdStat_('Reporting months',new Set(a.map(x=>x.month)).size,'Returned protected summaries'),mdStat_('Released measure rows',a.filter(x=>typeof x.count==='number').length,'Above disclosure threshold'),mdStat_('Suppressed measure rows',a.filter(x=>x.count===null).length,'Threshold protected'),mdStat_('Protected services',new Set(a.map(x=>x.code)).size,'No patient-level reporting'));results.append(metrics);renderConfidential();if(payload.warnings?.length)results.append(node('p',payload.warnings.join(' '),'md-caption'));return;}
  const metrics=node('div','','md-kpis');metrics.append(mdStat_('Register records',s.records,'Authorized ordinary records'),mdStat_('Distinct recorded Patient IDs',s.uniquePatients,'Deduplicated across selected registers'),mdStat_('Service types',s.activeServices,'Matching clinical registers'),mdStat_('Facilities',s.facilities,'Verified service locations'),mdStat_('Rows with quality flags',s.flaggedRecords,'Saved flags'));results.append(metrics);
  const activeRequest=request;
  results.append(dashboardTools_({session,key:target,input:query(),report:payload,current:()=>current()&&activeRequest===request,live:mode.value==='live',
   compare:q=>callBackend('masterTrackerDashboard',session.token,target,q),
   restore:q=>{rule=q.rule||null;period.value='custom';from.value=q.from;to.value=q.to;filters.clear();for(const k of Object.keys(mdFilterLabels_))if(q[k]?.length)filters.set(k,new Set(q[k]));load();},
   drill:month=>{period.value='custom';from.value=month+'-01';const [y,m]=month.split('-').map(Number);to.value=new Date(Date.UTC(y,m,0)).toISOString().slice(0,10);load();}
  }));
  results.append(dashboardQualityPanel_([
   {label:'Recorded ID linkage',good:s.records-s.unverifiedRecords,total:s.records,note:'Valid recorded ID rows / ordinary filtered rows'},
   {label:'No saved quality flags',good:s.records-s.flaggedRecords,total:s.records,note:'Not evidence of verified clinical accuracy'},
   {label:'Valid receipt format',good:s.records-s.unverifiedReceipts,total:s.records,note:'Valid submission receipt format'},
   {label:'No repeated receipts',good:s.records-s.duplicateReceipts,total:s.records,note:'Duplicate receipt count within form'}
  ]));
  if(mode.value==='live'){
   const report=payload,input=query(),rev=request;
   results.append(dashboardAggregateExport_(target+'-aggregate-'+report.from+'-'+report.to,()=>dashboardMasterAggregateData_(report),()=>current()&&request===rev,async()=>{
    const raw=await callBackend('masterTrackerDashboard',session.token,target,{from:input.from,to:input.to});return dashboardMasterAggregateData_(raw);
   },[{id:'coarse',label:'Period ranges · omit counts below 10',getData:()=>dvCoarseTrend_(report)},{id:'charts',label:'Filtered chart data',getData:()=>dashboardMasterAggregateData_(report,true)}]));
  }
  const brief=node('div','','md-brief');brief.append(node('strong','At a glance'));
  const topService=[...(payload.byService||[])].filter(x=>x.records>0).sort((a,b)=>b.records-a.records)[0],topFacility=[...(payload.byFacility||[])].filter(x=>x.records>0&&mdKnownFacilities_.includes(x.facility)).sort((a,b)=>b.records-a.records)[0];
  const items=node('div','','md-brief-items');items.append(node('div',topService?'Highest recorded service volume: '+(topService.label||topService.code)+' · '+mdFormat_(topService.records):'No matching ordinary service records.'),node('div',topFacility?'Highest facility volume: '+topFacility.facility+' · '+mdFormat_(topFacility.records):'No matching verified facility counts.'),node('div','Missing or invalid ID rows: '+mdFormat_(s.unverifiedRecords)+' · undated excluded: '+mdFormat_(s.undatedRecords)+' · repeat receipts: '+mdFormat_(s.duplicateReceipts)),node('div','Master synchronization: '+(payload.storage?.state||'Unavailable')+' · this report uses authorized source records.'));brief.append(items);results.append(brief);
  if(target!=='T5'){
   const layout=node('div','','md-grid'),groupRows=payload.byGroup||[],services=(payload.byService||[]).map(r=>({...r,label:mdServiceLabel_(r)}));
   const distribution=mdCard_(target==='ALL'?'Master category distribution':'Service distribution','Share of ordinary register records, click to filter.');
   const dist=target==='ALL'&&groupRows.length?groupRows.map(r=>({...r,label:r.label||masterTrackerNames[r.tracker]})):services;
   distribution.append(mdRing_(dist,s.records),mdBars_(dist,r=>target==='ALL'&&r.tracker&&groupRows.length?groupSelect(r.tracker):apply('services',[r.code]),s.records));
   const stack=mdCard_('Services by location','Recorded service mix by facility. Click a segment for its category or service and facility intersection.');
   const stackDimension=mdSelect_([['group','Master category'],['service','Individual service']],target==='ALL'?'group':'service'),stackBody=node('div'),legend=node('div','','md-legend');
   if(target==='ALL')stack.append(mdField_('Composition',stackDimension));stack.append(stackBody,legend);
   function paintStack(){
    stackBody.replaceChildren();legend.replaceChildren();const byGroup=stackDimension.value==='group',catalogue=byGroup?groupRows.map(r=>({key:r.tracker,label:masterTrackerNames[r.tracker]||r.tracker})):services.map(r=>({key:r.code,label:r.label}));
    const colors=new Map(catalogue.map((r,i)=>[r.key,mdColors_[i%mdColors_.length]])),used=new Set();
    for(const facility of payload.byFacility||[]){const p=node('div','','md-stack-row');p.append(node('span',facility.label||facility.facility),node('strong',mdFormat_(facility.records)));const track=node('div','','md-stack-track'),groups=new Map();
     for(const r of facility.services||[]){if(!r.records)continue;const key=byGroup?r.tracker:r.code,prior=groups.get(key)||{key,label:byGroup?masterTrackerNames[r.tracker]:mdServiceLabel_(r),records:0};prior.records+=r.records;groups.set(key,prior);}
     for(const r of groups.values()){used.add(r.key);const b=mdButton_(facility.records&&r.records/facility.records>=.09?mdFormat_(r.records):'',()=>{filters.set('facilities',new Set([facility.facility]));if(byGroup)groupSelect(r.key);else apply('services',[r.key]);},'md-stack-part');b.style.flexGrow=String(r.records);b.style.background=colors.get(r.key)||mdColors_[0];b.title=r.label+' · '+r.records;b.setAttribute('aria-label',b.title);track.append(b);}p.append(track);stackBody.append(p);}
    for(const r of catalogue.filter(r=>used.has(r.key))){const l=node('span',r.label);l.style.setProperty('--swatch',colors.get(r.key));legend.append(l);}
   }stackDimension.onchange=paintStack;paintStack();
   const cat=mdCard_('Records by category','Change the analytical dimension, then select a bar to filter.');const category=mdSelect_([['sexes','Sex'],['ageBands','Age group'],['communities','Community'],['services','Service']], 'sexes'),plot=node('div');cat.append(mdField_('Category',category),plot);
   function categoryPaint(){const k=category.value,a=({sexes:payload.bySex,ageBands:payload.byAge,communities:payload.byCommunity,services})[k]||[];plot.replaceChildren(mdBars_(a.map(r=>({...r,label:r.label||r.value})),r=>apply(k,[r.value||r.code]),s.records));}category.onchange=categoryPaint;categoryPaint();
   const trend=mdCard_('Monthly service trend','Click a month to constrain the service-date range.');trend.append(mdBars_((payload.byMonth||[]).map(r=>({...r,label:r.month})),r=>{period.value='custom';from.value=r.month+'-01';const [y,m]=r.month.split('-').map(Number);to.value=new Date(Date.UTC(y,m,0)).toISOString().slice(0,10);load();},s.records,false));
   layout.append(distribution,stack,cat,trend,mdMap_(payload,facilityPopup,v=>apply('facilities',[v])));results.append(layout,matrix(),compareFacilities(),aggregateTable());
  }
  renderConfidential();
  if(payload.warnings?.length){const warnings=node('div','','md-warnings');warnings.append(node('h3','Data and access notes'));const ul=node('ul');for(const w of payload.warnings)ul.append(node('li',String(w)));warnings.append(ul);results.append(warnings);}
 }
 load();
}

