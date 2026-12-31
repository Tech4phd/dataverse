'use strict';

// Restrained, distinguishable categorical palette; direct values remain visible.
const staffPalette=['#78C8ED','#67D1BA','#E4BD75','#B3AEF1','#EEA8A5','#B5DB92','#D8B1E6'];
const staffPercent=new Intl.NumberFormat(undefined,{style:'percent',maximumFractionDigits:1});
let staffCampFeatures, staffCampLoading=false;

function staffGroups(rows,key){
 const groups=new Map();
 for(const row of rows){
  const value=fieldValue(row,key);
  groups.set(value,(groups.get(value)||0)+1);
 }
 return [...groups].sort((a,b)=>compareStaffGroups(key,a,b));
}

function staffBreakdown(target,groups,key,base,{showShare=false,shareScale=false,palette=staffPalette,select}={}){
 target.replaceChildren();
 if(!groups.length){target.append(node('p','No matching staff records.'));return;}
 const max=groups.reduce((peak,[,count])=>Math.max(peak,count),1);
 for(const [index,[value,count]] of groups.entries()){
  const label=value||'Unspecified';
  const button=node('button');
  button.type='button';
  button.className='visual-row';
  button.style.setProperty('--motion-order',Math.min(index,10));
  button.setAttribute('aria-pressed',String(filterValues.get(key)?.has(value)===true));
  const name=node('span',label),stat=node('strong',number.format(count));
  name.className='visual-label';stat.className='visual-value';
  if(showShare&&base){const share=node('small',staffPercent.format(count/base));share.className='visual-share';stat.append(share);}
  button.append(name,stat);
  const track=node('span'),fill=node('i');
  track.className='visual-track';track.setAttribute('aria-hidden','true');
  fill.style.width=count/(shareScale&&base?base:max)*100+'%';fill.style.background=palette[index%palette.length];
  track.append(fill);button.append(track);
  button.onclick=()=>{
   if($('overview-detail').open)$('overview-detail').close();
   if(select)select(value);else selectStaffFilters([[key,value]]);
   $('records').closest('details').open=true;
   $('records').parentElement.focus({preventScroll:true});
  };
  target.append(button);
 }
}

function showStaffBreakdown(title,key,groups,options){
 $('overview-detail-title').textContent=title;
 staffBreakdown($('overview-detail-list'),groups,key,records.length,options);
 $('overview-detail').showModal();
}

function renderStaffOverview(){
 const locationGroups=staffGroups(records,'location').filter(([value])=>value);
 const programmeGroups=staffGroups(records,'award').filter(([value])=>value);
 const designations=staffGroups(records,'designation').filter(([value])=>value);
 const cards=[
  ['Total records',records.length,'All available records'],
  ['Matching filters',visible.length,records.length?staffPercent.format(visible.length/records.length)+' of all records':'No records'],
  ['Total locations',locationGroups.length,'Explore locations →','location',locationGroups],
  ['Total programmes',programmeGroups.length,'Explore programmes →','award',programmeGroups,{showShare:true}],
  ['Total designations',designations.length,'Explore designations →','designation',designations]
 ];
 const metrics=$('staff-metrics');
 const focused=document.activeElement?.dataset.metric;
 metrics.replaceChildren(...cards.map(([title,count,sub,key,groups,options],index)=>{
  const card=node(key?'button':'div');card.className='staff-metric';
  card.style.setProperty('--accent',staffPalette[index]);
  card.style.setProperty('--motion-order',index);
  const metricLabel=node('span',title);metricLabel.className='metric-label';
  card.append(metricLabel,node('strong',number.format(count)),node('small',sub));
  if(key){
   card.type='button';card.dataset.metric=key;
   card.onclick=()=>showStaffBreakdown(title,key,groups,options);
  }
  return card;
 }));
 if(focused)metrics.querySelector('[data-metric="'+focused+'"]')?.focus({preventScroll:true});
 $('staff-scope-summary').textContent=number.format(visible.length)+' of '+number.format(records.length)+' available records shown';
 $('programme-base').textContent=number.format(visible.length)+' matching records';
 const programmeShares=staffGroups(visible,'award');
 staffBreakdown($('programmes'),programmeShares,'award',visible.length,{showShare:true,shareScale:true});
 renderStaffShareRing($('programme-share-ring'),programmeShares,visible.length);
 const locationShares=staffGroups(visible,'location');
 staffBreakdown($('locations'),locationShares,'location',visible.length,{showShare:true,shareScale:true});
 renderStaffShareRing($('location-share-ring'),locationShares,visible.length);
 renderStaffStacks();
 renderStaffCityInset();
 renderStaffCampMap();
}

function renderStaffShareRing(ringHost,groups,total){
 ringHost.replaceChildren();
 if(total){
  let position=0;
  const segments=groups.map(([,count],index)=>{
   const start=position;position+=count/total*100;
   return staffPalette[index%staffPalette.length]+' '+start+'% '+position+'%';
  });
  const ring=node('div');ring.className='location-ring';
  ring.style.background='conic-gradient('+segments.join(',')+')';
  ringHost.append(ring,node('strong',number.format(total)));
  ringHost.setAttribute('aria-hidden','true');
 }
}

function renderStaffStacks(){
 const target=$('location-programmes'), locations=staffGroups(visible,'location');
 const programmes=staffGroups(visible,'award');
 target.replaceChildren();$('location-programme-legend').replaceChildren();
 if(!locations.length){target.append(node('p','No matching staff records.'));return;}
 for(const [location,count] of locations){
  const block=node('div'),track=node('div'),label=node('div');
  block.className='staff-stack-row';track.className='staff-stack';label.className='staff-stack-label';
  label.append(node('span',location||'Unspecified'),node('strong',number.format(count)));
  block.append(label,track);
  const shares=new Map(staffGroups(visible.filter(row=>fieldValue(row,'location')===location),'award'));
  for(const [i,[programme]] of programmes.entries()){
   const size=shares.get(programme);
   if(!size)continue;
   const part=node('button',number.format(size));
   part.type='button';part.style.flexGrow=size;part.style.background=staffPalette[i%staffPalette.length];
   part.title=(location||'Unspecified location')+' / '+(programme||'Unspecified programme')+' · '+size;
   part.setAttribute('aria-label',part.title);
   part.onclick=()=>selectStaffFilters([['location',location],['award',programme]]);
   track.append(part);
  }
  target.append(block);
 }
 const legend=node('ul');legend.className='staff-key';
 programmes.forEach(([name],i)=>{
  const item=node('li',name||'Unspecified');
  item.style.setProperty('--swatch',staffPalette[i%staffPalette.length]);legend.append(item);
 });
 $('location-programme-legend').append(legend);
}

const staffCampKey=value=>String(value).toLowerCase().replace(/[^a-z0-9]/g,'');
function renderStaffRoster(target,staff){
 target.replaceChildren(...[...staff].sort(compareStaffRecords).map((person,index)=>{
  const row=node('tr'),name=node('th',person.name),designation=node('td',person.designation||'—');
  const serial=node('td',number.format(index+1));serial.className='staff-serial';
  name.scope='row';row.append(serial,name,designation);return row;
 }));
}

function setStaffRosterDownload(kind,name,staff){
 const button=$(kind+'-staff-download');
 const note=$(kind+'-staff-download-note');
 button.disabled=!staff.length;
 note.hidden=canEdit||!staff.length;
 button.onclick=()=>{
  const rows=[...staff].sort(compareStaffRecords).map((person,index)=>[
   index+1,person.name,person.designation,canEdit?String(person.mobile??''):'',canEdit?String(person.email??''):''
  ]);
  downloadSimpleWorkbook(['Serial Number','Name','Designation','Mobile Number','Email'],rows,'Staff',name+' - Staff.xlsx');
 };
}

function openCampStaffRoster(name){
 const key=staffCampKey(name);
 const staff=records.filter(row=>staffCampKey(fieldValue(row,'location'))===key);
 const groups=staffGroups(staff,'designation');
 const dialog=$('camp-staff-dialog'),popover=$('staff-filter');
 const heading=$('camp-designation-heading'),clear=$('camp-designation-clear');
 const state=new Map(),status=$('camp-designation-status'),list=$('camp-staff-list'),chart=$('camp-staff-bars');
 const filter=filterButton('designation',{state,records:()=>staff,update:renderSelection});
 filter.disabled=!groups.length;
 heading.replaceChildren(filter);
 const max=groups.reduce((peak,[,count])=>Math.max(peak,count),1);
 $('camp-staff-title').textContent=name+' staff';
 $('camp-staff-count').textContent=number.format(staff.length);
 clear.onclick=()=>{
  state.delete('designation');renderSelection();filter.focus();
 };
 function toggle(designation){
  const selected=new Set(state.get('designation'));
  if(selected.has(designation))selected.delete(designation);else selected.add(designation);
  if(!selected.size||selected.size===groups.length)state.delete('designation');
  else state.set('designation',selected);
  renderSelection();
 }
 function renderSelection(){
  const selected=state.get('designation');
  const matching=selected?staff.filter(row=>selected.has(fieldValue(row,'designation'))):staff;
  filter.textContent=selected?'Designation · '+number.format(selected.size):'Designation';
  $('camp-filter-status').hidden=!selected;
  status.textContent=selected?number.format(matching.length)+' of '+number.format(staff.length)+' staff shown':'';
  const empty=$('camp-staff-empty');
  empty.hidden=matching.length>0;
  empty.textContent=staff.length?'No staff match the chosen designations.':'No staff are listed for this camp.';
  renderStaffRoster(list,matching);
  setStaffRosterDownload('camp',name,matching);
  chart.replaceChildren(...groups.flatMap(([designation,count],index)=>{
   if(selected&&!selected.has(designation))return [];
   const entry=node('li'),button=node('button'),track=node('span'),fill=node('i');
   button.className='visual-row';button.type='button';
   button.setAttribute('aria-pressed',String(!!selected?.has(designation)));
   track.className='visual-track';track.setAttribute('aria-hidden','true');
   fill.style.width=count/max*100+'%';
   fill.style.backgroundColor=staffPalette[index%staffPalette.length];
   track.append(fill);button.append(node('span',designation||'Unspecified'),node('strong',number.format(count)),track);
   button.onclick=()=>{
    toggle(designation);
    (Array.from(chart.querySelectorAll('button')).find(option=>option.firstChild.textContent===(designation||'Unspecified'))||
     filter).focus({preventScroll:true});
   };
   entry.append(button);return [entry];
  }));
 }
 renderSelection();
 if(popover.matches(':popover-open'))popover.hidePopover();
 dialog.append(popover);
 dialog.onclose=()=>{
  if(popover.matches(':popover-open'))popover.hidePopover();
  document.body.append(popover);
 };
 dialog.showModal();
}

function renderStaffCityInset(){
 const location="Cox's Bazar";
 const officeStaff=records.filter(row=>isCoxCity(row.location));
 const available=officeStaff.length;
 const cityStaff=visible.filter(row=>isCoxCity(row.location));
 const count=cityStaff.length;
 staffBreakdown($('city-designations'),staffGroups(cityStaff,'designation'),'designation',count,{
  showShare:true,shareScale:true,select:value=>selectStaffFilters([['location',location],['designation',value]])
 });
 const pin=$('cox-bazar-pin');
 pin.disabled=!available;
 pin.setAttribute('aria-pressed',String(filterValues.get('location')?.has(location)===true));
 $('cox-bazar-count').textContent=number.format(available);
 const staffCard=$('city-staff-open');
 staffCard.disabled=!available;
 staffCard.onclick=()=>{
  renderStaffRoster($('city-staff-list'),officeStaff);
  setStaffRosterDownload('city',location,officeStaff);
  $('city-staff-dialog').showModal();
 };
 pin.onclick=()=>{
  const alreadyOnlyCity=filterValues.size===1&&filterValues.get('location')?.size===1&&filterValues.get('location').has(location)&&!filters.elements.search.value;
  clearStaffFilters();
  if(!alreadyOnlyCity)filterValues.set('location',new Set([location]));
  updateFilteredStaff();
  const table=$('records');
  table.closest('details').open=true;
  table.parentElement.focus();
 };
}

function renderStaffCampMap(){
 const canvas=$('camp-map'),note=$('camp-source');
 if(!staffCampFeatures){
  if(staffCampLoading)return;
  staffCampLoading=true;
  note.textContent='Loading Map Studio boundaries…';
  fetch('camp-boundaries.geojson').then(response=>{
   if(!response.ok)throw Error('Map unavailable');
   return response.json();
  }).then(data=>{
   staffCampFeatures=data;
   const selector=$('camp-roster-select');
   const names=[...new Set(data.features.map(feature=>feature.properties.name))].sort(collate.compare);
   selector.append(...names.map(name=>new Option(name,name)));
   selector.disabled=!names.length;
   selector.onchange=()=>{
    const name=selector.value;
    selector.value='';
    if(name)openCampStaffRoster(name);
   };
   renderStaffCampMap();
  }).catch(()=>{
   canvas.hidden=true;note.textContent='Map boundaries could not be loaded.';
  });
  return;
 }
 const {features,metadata}=staffCampFeatures;
 const context=canvas.getContext('2d');
 const counts=staffGroups(visible,'location');
 const postings=new Map();
 for(const [index,[value,count]] of counts.entries()){
  const key=staffCampKey(value);
  const posting=postings.get(key)||{labels:[],count:0,color:staffPalette[index%staffPalette.length]};
  posting.labels.push(value);posting.count+=count;postings.set(key,posting);
 }
 const polygons=feature=>feature.geometry.type==='Polygon'?[feature.geometry.coordinates]:feature.geometry.coordinates;
 const activeFeatures=features.filter(feature=>postings.has(staffCampKey(feature.properties.name)));
 const extent=(activeFeatures.length?activeFeatures:features).flatMap(feature=>polygons(feature).flat(2));
 const [west,south,east,north]=extent.reduce(([w,s,e,n],[x,y])=>[Math.min(w,x),Math.min(s,y),Math.max(e,x),Math.max(n,y)],[Infinity,Infinity,-Infinity,-Infinity]);
 const longitudeScale=Math.cos((south+north)/2*Math.PI/180);
 const scale=campViewport.zoom*Math.min((canvas.width-90)/(Math.max(east-west,.025)*longitudeScale),(canvas.height-60)/Math.max(north-south,.035));
 canvas.classList.toggle('zoomed',campViewport.zoom>1);
 const project=([x,y])=>[canvas.width*(.5+campViewport.x)+(x-(east+west)/2)*longitudeScale*scale,canvas.height*(.5+campViewport.y)-(y-(north+south)/2)*scale];
 const labels=[],campPaths=[];
 context.clearRect(0,0,canvas.width,canvas.height);
 for(const feature of features){
  const name=feature.properties.name,key=staffCampKey(name),posting=postings.get(key),path=new Path2D();
  for(const polygon of polygons(feature))for(const ring of polygon){
   ring.forEach((point,i)=>{const [x,y]=project(point);if(i)path.lineTo(x,y);else path.moveTo(x,y);});
   path.closePath();
  }
  context.fillStyle=posting?.color||'#24435a';context.fill(path,'evenodd');
  context.strokeStyle='#809ab4';context.stroke(path);
  campPaths.push({path,name});
  if(!posting&&campViewport.zoom<2)continue;
  const outline=polygons(feature)[0][0].map(project);
  const [x,y]=outline.reduce(([sumX,sumY],[px,py])=>[sumX+px/outline.length,sumY+py/outline.length],[0,0]);
  if(x>0&&x<canvas.width&&y>0&&y<canvas.height)labels.push({text:posting?name+' · '+number.format(posting.count):name,x,y,name});
 }
 // Avoid collisions between nearby camp annotations. Keep the source
 // polygons untouched and draw short leader lines only when necessary.
 context.font='bold 15px system-ui';context.textAlign='center';const placed=[];
 for(const label of labels){
  const {text,x,y}=label;label.width=context.measureText(text).width;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),half=label.width/2+4;
  const candidates=[[0,0],[0,-19],[0,19],[-32,-19],[32,19],[0,-38],[0,38],[-55,0],[55,0],[-55,-38],[55,38]];
  const boxes=candidates.map(([dx,dy])=>({x:clamp(x+dx,half,canvas.width-half),y:clamp(y+dy,18,canvas.height-6)}));
  const free=pos=>placed.every(other=>Math.abs(other.x-pos.x)>(other.width+label.width)/2+7||Math.abs(other.y-pos.y)>20);
  const pos=boxes.find(free);
  if(!pos){label.hidden=true;continue;} // roster selector still exposes every camp
  label.anchorX=x;label.anchorY=y;label.x=pos.x;label.y=pos.y;placed.push(label);
 }
 for(const label of placed){
  const {text,x,y,anchorX,anchorY}=label;
  if(Math.hypot(x-anchorX,y-anchorY)>12){
   context.lineWidth=1.2;context.strokeStyle='#b8d5e6';context.beginPath();context.moveTo(anchorX,anchorY);context.lineTo(x,y-7);context.stroke();
  }
  context.lineWidth=4;context.strokeStyle='#0e2336';context.strokeText(text,x,y);context.fillStyle='#fff';context.fillText(text,x,y);
 }
 canvas.onclick=event=>{
  if(campViewport.skipClick)return;
  const box=canvas.getBoundingClientRect();
  const x=(event.clientX-box.left)*canvas.width/box.width,y=(event.clientY-box.top)*canvas.height/box.height;
  const hit=placed.find(label=>Math.abs(x-label.x)<=label.width/2+3&&y>=label.y-15&&y<=label.y+3)||
   campPaths.find(({path})=>context.isPointInPath(path,x,y,'evenodd'));
  if(hit){
   $('camp-roster-select').focus({preventScroll:true});
   openCampStaffRoster(hit.name);
  }
 };
 if(!note.dataset.sourceLoaded){
  note.textContent='Map Studio · '+metadata.source;
  note.dataset.sourceLoaded='true';
 }
}

const campViewport={zoom:1,x:0,y:0,drag:null,skipClick:false};
let cityZoom=1;

let campZoomFrame,campTargetZoom=1;

function changeCampZoom(factor){
 cancelAnimationFrame(campZoomFrame);
 campTargetZoom=factor?Math.min(12,Math.max(1,campTargetZoom*factor)):1;
 const start=campViewport.zoom,target=campTargetZoom,x=campViewport.x,y=campViewport.y;
 if(!staffCampFeatures||staffReducedMotion.matches){
  campViewport.zoom=target;
  if(target===1)campViewport.x=campViewport.y=0;
  renderStaffCampMap();return;
 }
 let first;
 const frame=time=>{
  first??=time;
  const progress=Math.min(1,(time-first)/320),eased=chartEase(progress);
  campViewport.zoom=start+(target-start)*eased;
  if(target===1){campViewport.x=x*(1-eased);campViewport.y=y*(1-eased);}
  renderStaffCampMap();
  if(progress<1)campZoomFrame=requestAnimationFrame(frame);
 };
 campZoomFrame=requestAnimationFrame(frame);
}
function changeCityZoom(factor){
 cityZoom=factor?Math.min(4,Math.max(1,cityZoom*factor)):1;
 document.querySelector('.city-map img').style.transform='scale('+cityZoom+')';
}
document.addEventListener('DOMContentLoaded',()=>{
 const canvas=$('camp-map');
 for(const [prefix,change] of [['camp',changeCampZoom],['city',changeCityZoom]]){
  for(const [action,factor] of [['in',1.4],['out',1/1.4],['reset',0]])$(prefix+'-'+action).onclick=()=>change(factor);
 }
 canvas.onpointerdown=event=>{
  if(campViewport.zoom===1||event.button!==0)return;
  cancelAnimationFrame(campZoomFrame);campTargetZoom=campViewport.zoom;
  campViewport.drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
  canvas.setPointerCapture(event.pointerId);
 };
 canvas.onpointermove=event=>{
  const drag=campViewport.drag;
  if(!drag||drag.id!==event.pointerId)return;
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<4)return;
  const limit=campViewport.zoom*.5;
  const clamp=value=>Math.max(-limit,Math.min(limit,value));
  campViewport.x=clamp(campViewport.x+dx/canvas.clientWidth);
  campViewport.y=clamp(campViewport.y+dy/canvas.clientHeight);
  Object.assign(drag,{x:event.clientX,y:event.clientY,moved:true});
  renderStaffCampMap();
 };
 const finish=()=>{
  if(campViewport.drag?.moved){
   campViewport.skipClick=true;
   setTimeout(()=>{campViewport.skipClick=false;},0);
  }
  campViewport.drag=null;
 };
 canvas.onpointerup=canvas.onpointercancel=finish;
});
