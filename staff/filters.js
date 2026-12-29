'use strict';

const filterValues=new Map();
const filterText=value=>String(value).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const isCoxCity=value=>['coxsbazar','coxbazar','coxsbazartown','coxsbazarcity','ককসবজর'].includes(filterText(value));
const filterLabel=value=>value||'(Blank)';

function filterButton(key){
 const button=node('button');
 button.type='button';button.className='facet-button';button.dataset.facet=key;
 button.setAttribute('aria-haspopup','dialog');
 button.setAttribute('popovertarget','staff-filter');
 button.onclick=()=>{
  const panel=$('staff-filter');
  if(panel.matches(':popover-open')&&panel.anchorButton===button)return;
  if(panel.matches(':popover-open'))panel.hidePopover();
  openStaffFilter(key,button);
 };
 return button;
}

function mountFilters(){
 const keys=columns();
 const mount=(container,list)=>container.replaceChildren(...list.map(filterButton));
 mount($('main-facets'),keys.filter(key=>['designation','location','award','joining'].includes(key)));
 mount($('extra-facets'),keys.filter(key=>!['designation','location','award','joining'].includes(key)));
 mount($('chart-facets'),[$('category').value]);
 document.querySelectorAll('[data-chart-filter]').forEach(el=>mount(el,el.dataset.chartFilter.split(' ').filter(key=>keys.includes(key))));
 mountPivotFilters();
}

function mountPivotFilters(){
 const keys=[$('pivot-rows').value,$('pivot-columns').value].filter(Boolean);
 $('pivot-facets').replaceChildren(...[...new Set(keys)].map(filterButton));
 refreshFilterLabels();
}

function refreshFilterLabels(){
 for(const button of document.querySelectorAll('[data-facet]')){
  const key=button.dataset.facet,count=filterValues.get(key)?.size;
  button.textContent=fields[key]+(count===undefined?'':count?' · '+count:' · None');
 }
 const chips=$('active-filters');
 chips.replaceChildren(...[...filterValues].map(([key,values])=>{
  const list=[...values];
  const button=node('button',(fields[key]||'Joining month')+': '+(list.length>2?list.length+' selected':list.map(filterLabel).join(', ')||'None')+' ×');
  button.type='button';
  button.title='Clear this filter';
  button.onclick=()=>{filterValues.delete(key);updateFilteredStaff();};
  return button;
 }));
 chips.hidden=!chips.childElementCount;
}

function updateFilteredStaff(){page=1;render();}

function clearStaffFilters(){
 filterValues.clear();
 filters.elements.search.value='';
}

function selectStaffFilters(entries){
 for(const [key,value] of entries){
  const existing=filterValues.get(key);
  if(entries.length===1&&existing?.size===1&&existing.has(value))filterValues.delete(key);
  else filterValues.set(key,new Set([value]));
 }
 updateFilteredStaff();
}

function openStaffFilter(key,trigger){
 const dialog=$('staff-filter'),list=$('facet-options'),search=$('facet-search'),selectAll=$('facet-all');
 const values=[...new Set(records.map(row=>fieldValue(row,key)))].sort(collate.compare);
 const selection=new Set(filterValues.get(key)||values);
 const expanded=new Set();
 const monthGroups=new Map();
 const dated=key==='joining';
 for(const value of values){
  if(!dated||!/^\d{4}-\d{2}-\d{2}$/.test(value))continue;
  const month=value.slice(0,7);
  if(!monthGroups.has(month))monthGroups.set(month,[]);
  monthGroups.get(month).push(value);
 }
 const monthName=month=>joiningMonthLabel.format(new Date(month+'-01T00:00:00Z'));
 const checks=[];
 const sync=()=>{
  for(const {box,items} of checks){
   const checked=items.filter(value=>selection.has(value)).length;
   box.checked=items.length>0&&checked===items.length;
   box.indeterminate=checked>0&&checked<items.length;
  }
 };
 const checkbox=(box,items)=>{
  checks.push({box,items});
  box.onchange=()=>{
   for(const value of items){if(box.checked)selection.add(value);else selection.delete(value);}
   sync();
  };
 };
 const appendCheck=(parent,text,items)=>{
  const label=node('label'),box=node('input');
  box.type='checkbox';label.append(box,node('span',text));parent.append(label);checkbox(box,items);
 };
 const paint=()=>{
  const term=filterText(search.value);
  const match=value=>filterText(filterLabel(value)).includes(term);
  list.replaceChildren();checks.length=0;
  const matched=new Set();
  for(const [month,days] of [...monthGroups].reverse()){
   const matching=match(monthName(month))?days:days.filter(match);
   if(!matching.length)continue;
   matching.forEach(value=>matched.add(value));
   const group=node('details'),heading=node('summary'),content=node('div');
   group.open=!!term||expanded.has(month);
   group.ontoggle=()=>{if(!term){if(group.open)expanded.add(month);else expanded.delete(month);}};
   appendCheck(heading,monthName(month),matching);
   heading.querySelector('label').onclick=event=>event.stopPropagation();
   for(const day of matching)appendCheck(content,day,[day]);
   group.append(heading,content);list.append(group);
  }
  for(const value of values){
   if(dated&&/^\d{4}-\d{2}-\d{2}$/.test(value)||!match(value))continue;
   matched.add(value);appendCheck(list,filterLabel(value),[value]);
  }
  checkbox(selectAll,[...matched]);selectAll.disabled=!matched.size;
  $('facet-all-label').textContent=term?'Select all matches':'Select all';
  if(!matched.size)list.append(node('p','No matching options.'));
  sync();
 };
 $('facet-title').textContent=fields[key];
 search.value='';search.oninput=paint;
 $('facet-form').onsubmit=event=>{
  event.preventDefault();
  if(selection.size===values.length)filterValues.delete(key);
  else filterValues.set(key,selection);
  if(key==='joining')filterValues.delete('joiningMonth');
  dialog.hidePopover();
  updateFilteredStaff();
 };
 $('facet-cancel').onclick=()=>{dialog.hidePopover();trigger.focus({preventScroll:true});};
 dialog.anchorButton=trigger;
 const rect=trigger.getBoundingClientRect();
 const panelWidth=Math.min(innerWidth-16,360);
 const below=innerHeight-rect.bottom;
 dialog.style.left=Math.max(8,Math.min(rect.left,innerWidth-panelWidth-8))+'px';
 dialog.style.top=(below>=250||rect.top<below?Math.min(rect.bottom+4,innerHeight-180):Math.max(8,rect.top-320))+'px';
 paint();
 requestAnimationFrame(()=>{if(dialog.matches(':popover-open'))search.focus({preventScroll:true});});
}
