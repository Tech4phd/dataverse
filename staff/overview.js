'use strict';

const staffPalette=['#32e6c5','#a59bff','#ffbf71','#67caff','#ff91b2','#afe47b','#d9a0ff'];
const staffPercent=new Intl.NumberFormat(undefined,{style:'percent',maximumFractionDigits:1});
const joiningMonthLabel=new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',timeZone:'UTC'});
let staffCampFeatures, staffCampLoading=false, staffCampPaths=[];

function staffGroups(rows,key){
 const groups=new Map();
 for(const row of rows){
  const value=fieldValue(row,key);
  groups.set(value,(groups.get(value)||0)+1);
 }
 return [...groups].sort((a,b)=>b[1]-a[1]||collate.compare(a[0],b[0]));
}

function staffBreakdown(target,groups,key,base,{months=false,showShare=false,palette=staffPalette}={}){
 target.replaceChildren();
 if(!groups.length){target.append(node('p','No matching staff records.'));return;}
 const max=groups.reduce((peak,[,count])=>Math.max(peak,count),1);
 for(const [index,[value,count]] of groups.entries()){
  const label=months&&value?joiningMonthLabel.format(new Date(value+'-01T00:00:00Z')):value||'Unspecified';
  const button=node('button');
  button.type='button';
  button.className='visual-row';
  button.style.setProperty('--motion-order',Math.min(index,10));
  button.setAttribute('aria-pressed',String(filterValues.get(key)?.has(value)===true));
  button.append(node('span',label),node('strong',number.format(count)+(showShare&&base?' · '+staffPercent.format(count/base):'')));
  const track=node('span'),fill=node('i');
  track.className='visual-track';track.setAttribute('aria-hidden','true');
  fill.style.width=count/max*100+'%';fill.style.background=palette[index%palette.length];
  track.append(fill);button.append(track);
  button.onclick=()=>{
   if($('overview-detail').open)$('overview-detail').close();
   selectStaffFilters([[key,value]]);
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
 const months=canEdit?staffGroups(records,'joiningMonth').filter(([value])=>value).sort((a,b)=>b[0].localeCompare(a[0])):[];
 const [latestMonth,latestCount]=months[0]||[];
 const cards=[
  ['Total records',records.length,'All available staff'],
  ['Matching filters',visible.length,records.length?staffPercent.format(visible.length/records.length)+' of all records':'No records'],
  ['Total locations',locationGroups.length,'View locations','location',locationGroups],
  ['Total programmes',programmeGroups.length,'View programmes','award',programmeGroups,{showShare:true}],
  ['Total designations',designations.length,'View designations','designation',designations]
 ];
 if(canEdit)cards.push(['Monthly joining',latestCount||0,latestMonth?joiningMonthLabel.format(new Date(latestMonth+'-01T00:00:00Z'))+' · View all months':'No dated records','joiningMonth',months,{months:true}]);
 const metrics=$('staff-metrics');
 const focused=document.activeElement?.dataset.metric;
 metrics.replaceChildren(...cards.map(([title,count,sub,key,groups,options],index)=>{
  const card=node(key?'button':'div');card.className='staff-metric';
  card.style.setProperty('--accent',staffPalette[index]);
  card.style.setProperty('--motion-order',index);
  card.append(node('span',title),node('strong',number.format(count)),node('small',sub));
  if(key){
   card.type='button';card.dataset.metric=key;
   card.onclick=()=>showStaffBreakdown(title,key,groups,options);
  }
  return card;
 }));
 if(focused)metrics.querySelector('[data-metric="'+focused+'"]')?.focus({preventScroll:true});
 $('programme-base').textContent=number.format(visible.length)+' matching records';
 staffBreakdown($('programmes'),staffGroups(visible,'award'),'award',visible.length,{showShare:true});
 const locationShares=staffGroups(visible,'location');
 staffBreakdown($('locations'),locationShares,'location',visible.length,{showShare:true});
 if(visible.length){
  let position=0;
  const segments=locationShares.map(([,count],index)=>{
   const start=position;position+=count/visible.length*100;
   return staffPalette[index%staffPalette.length]+' '+start+'% '+position+'%';
  });
  const ring=node('div');ring.className='location-ring';
  ring.setAttribute('aria-hidden','true');ring.style.background='conic-gradient('+segments.join(',')+')';
  $('locations').prepend(ring);
 }
 $('joining-chart').hidden=!canEdit;
 if(canEdit)staffBreakdown($('joining-trend'),staffGroups(visible,'joiningMonth').sort((a,b)=>b[0].localeCompare(a[0])),'joiningMonth',visible.length,{months:true});
 renderStaffStacks();
 const cityLocation=renderStaffCityInset();
 renderStaffCampMap(cityLocation);
}

function renderStaffStacks(){
 const target=$('location-programmes'), locations=staffGroups(visible,'location');
 const programmes=staffGroups(visible,'award');
 target.replaceChildren();
 if(!locations.length){target.append(node('p','No matching staff records.'));return;}
 for(const [location,count] of locations){
  const block=node('div'),track=node('div');
  track.className='staff-stack';
  block.append(node('span',(location||'Unspecified')+' · '+number.format(count)),track);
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
 target.append(legend);
}

const staffCampKey=value=>String(value).toLowerCase().replace(/[^a-z0-9]/g,'');
function renderStaffCityInset(){
 const location="Cox's Bazar";
 const available=records.filter(row=>isCoxCity(row.location)).length;
 const count=visible.filter(row=>isCoxCity(row.location)).length;
 const pin=$('cox-bazar-pin');
 pin.disabled=!available;
 pin.setAttribute('aria-pressed',String(filterValues.get('location')?.has(location)===true));
 $('cox-bazar-count').textContent=number.format(count)+' matching staff'+(count!==available?' · '+number.format(available)+' total':'');
 pin.onclick=()=>{
  const alreadyOnlyCity=filterValues.size===1&&filterValues.get('location')?.size===1&&filterValues.get('location').has(location)&&!filters.elements.search.value;
  clearStaffFilters();
  if(!alreadyOnlyCity)filterValues.set('location',new Set([location]));
  updateFilteredStaff();
  const table=$('records');
  table.closest('details').open=true;
  table.parentElement.focus();
 };
 return location;
}

function renderStaffCampMap(cityLocation,mapOnly=false){
 const canvas=$('camp-map'),note=$('camp-source'),legend=$('camp-legend');
 if(!staffCampFeatures){
  if(staffCampLoading)return;
  staffCampLoading=true;
  note.textContent='Loading Map Studio boundaries…';
  fetch('camp-boundaries.geojson').then(response=>{
   if(!response.ok)throw Error('Map unavailable');
   return response.json();
  }).then(data=>{staffCampFeatures=data;renderStaffCampMap(renderStaffCityInset());}).catch(()=>{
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
 const matched=new Set(),labels=[];
 staffCampPaths=[];
 context.clearRect(0,0,canvas.width,canvas.height);
 for(const feature of features){
  const name=feature.properties.name,key=staffCampKey(name),posting=postings.get(key),path=new Path2D();
  for(const polygon of polygons(feature))for(const ring of polygon){
   ring.forEach((point,i)=>{const [x,y]=project(point);if(i)path.lineTo(x,y);else path.moveTo(x,y);});
   path.closePath();
  }
  context.fillStyle=posting?.color||'#24435a';context.fill(path,'evenodd');
  context.strokeStyle='#809ab4';context.stroke(path);
   if(!posting&&campViewport.zoom<2)continue;
  if(posting)matched.add(key);
  if(posting?.labels.length===1)staffCampPaths.push({path,value:posting.labels[0]});
  const outline=polygons(feature)[0][0].map(project);
  const [x,y]=outline.reduce(([sumX,sumY],[px,py])=>[sumX+px/outline.length,sumY+py/outline.length],[0,0]);
  if(x>0&&x<canvas.width&&y>0&&y<canvas.height)labels.push([posting?name+' · '+number.format(posting.count):name,x,y]);
 }
 context.font='bold 15px system-ui';context.textAlign='center';context.lineWidth=4;
 for(const [text,x,y] of labels){
  context.strokeStyle='#0e2336';context.strokeText(text,x,y);context.fillStyle='#fff';context.fillText(text,x,y);
 }
 canvas.onclick=event=>{
  if(campViewport.skipClick)return;
  const box=canvas.getBoundingClientRect();
  const x=(event.clientX-box.left)*canvas.width/box.width,y=(event.clientY-box.top)*canvas.height/box.height;
  const hit=staffCampPaths.find(({path})=>context.isPointInPath(path,x,y,'evenodd'));
  if(hit)selectStaffFilters([['location',hit.value]]);
 };
 if(mapOnly)return;
 const mapped=counts.filter(([value])=>matched.has(staffCampKey(value)));
 const other=counts.filter(([value])=>value!==cityLocation&&!matched.has(staffCampKey(value)));
 const mappedList=node('div'),otherList=node('div');
 legend.replaceChildren(node('h4','Mapped postings'),mappedList);
 staffBreakdown(mappedList,mapped,'location',visible.length,{palette:mapped.map(([value])=>postings.get(staffCampKey(value)).color)});
 if(other.length){
  legend.append(node('h4','Other postings'),otherList);
  staffBreakdown(otherList,other,'location',visible.length);
 }
 note.textContent='Map Studio · '+metadata.source;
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
  renderStaffCampMap(renderStaffCityInset());return;
 }
 let first;
 const frame=time=>{
  first??=time;
  const progress=Math.min(1,(time-first)/320),eased=chartEase(progress);
  campViewport.zoom=start+(target-start)*eased;
  if(target===1){campViewport.x=x*(1-eased);campViewport.y=y*(1-eased);}
  renderStaffCampMap(undefined,true);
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
  renderStaffCampMap(undefined,true);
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
