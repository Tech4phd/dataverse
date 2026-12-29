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

function staffDrill(entries){
 for(const [key,value] of entries){
  if(known.includes(key))filters.elements[key].value='';
  if(columnFilters.get(key)===value&&entries.length===1)columnFilters.delete(key);
  else columnFilters.set(key,value);
 }
 page=1;
 render();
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
  button.setAttribute('aria-pressed',String(columnFilters.get(key)===value));
  button.append(node('span',label),node('strong',number.format(count)+(showShare&&base?' · '+staffPercent.format(count/base):'')));
  const track=node('span'),fill=node('i');
  track.className='visual-track';track.setAttribute('aria-hidden','true');
  fill.style.width=count/max*100+'%';fill.style.background=palette[index%palette.length];
  track.append(fill);button.append(track);
  button.onclick=()=>{
   if($('overview-detail').open)$('overview-detail').close();
   staffDrill([[key,value]]);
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
   part.onclick=()=>staffDrill([['location',location],['award',programme]]);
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
 const isCity=value=>staffCampKey(value)==='coxsbazar';
 const cityRow=visible.find(row=>isCity(row.location))||records.find(row=>isCity(row.location));
 const location=cityRow?.location;
 const count=location?visible.filter(row=>row.location===location).length:0;
 const pin=$('cox-bazar-pin');
 pin.disabled=!location;
 pin.setAttribute('aria-pressed',String(!!location&&columnFilters.get('location')===location));
 $('cox-bazar-count').textContent=number.format(count)+' matching staff';
 pin.onclick=()=>{
  staffDrill([['location',location]]);
  const table=$('records');
  table.closest('details').open=true;
  table.parentElement.focus();
 };
 return location;
}

function renderStaffCampMap(cityLocation){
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
 const extent=features.flatMap(feature=>polygons(feature).flat(2));
 const [west,south,east,north]=extent.reduce(([w,s,e,n],[x,y])=>[Math.min(w,x),Math.min(s,y),Math.max(e,x),Math.max(n,y)],[Infinity,Infinity,-Infinity,-Infinity]);
 const longitudeScale=Math.cos((south+north)/2*Math.PI/180);
 const scale=Math.min((canvas.width-56)/((east-west)*longitudeScale),(canvas.height-56)/(north-south));
 const project=([x,y])=>[canvas.width/2+(x-(east+west)/2)*longitudeScale*scale,canvas.height/2-(y-(north+south)/2)*scale];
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
  if(!posting)continue;
  matched.add(key);
  if(posting.labels.length===1)staffCampPaths.push({path,value:posting.labels[0]});
  const outline=polygons(feature)[0][0].map(project);
  const [x,y]=outline.reduce(([sumX,sumY],[px,py])=>[sumX+px/outline.length,sumY+py/outline.length],[0,0]);
  labels.push([name+' · '+number.format(posting.count),x,y]);
 }
 context.font='bold 15px system-ui';context.textAlign='center';context.lineWidth=4;
 for(const [text,x,y] of labels){
  context.strokeStyle='#0e2336';context.strokeText(text,x,y);context.fillStyle='#fff';context.fillText(text,x,y);
 }
 canvas.onclick=event=>{
  const box=canvas.getBoundingClientRect();
  const x=(event.clientX-box.left)*canvas.width/box.width,y=(event.clientY-box.top)*canvas.height/box.height;
  const hit=staffCampPaths.find(({path})=>context.isPointInPath(path,x,y,'evenodd'));
  if(hit)staffDrill([['location',hit.value]]);
 };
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
