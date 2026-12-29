'use strict';

const pivotAxes={row:[],column:[]};
const pivotFilters=new Map(),pivotFilterFields=new Set(),pivotSlicerFields=new Set();
const pivotSlicerSearch=new Map(),pivotSlicerMulti=new Set();
const pivotScope={state:pivotFilters,records:()=>visible,update:()=>renderPivot()};
const pivotFieldOptions=(excluded=[])=>columns().filter(key=>!excluded.includes(key)).map(key=>new Option(fields[key],key));
const pivotAxisSelect=axis=>$(axis==='row'?'pivot-rows':'pivot-columns');

function updatePivotOptions(){
 for(const axis of ['row','column']){
  const select=pivotAxisSelect(axis);
  const previous=select.options.length?select.value:axis==='row'?'designation':'location';
  select.replaceChildren(new Option('None',''),...pivotFieldOptions());
  select.value=columns().includes(previous)?previous:'';
  pivotAxes[axis]=pivotAxes[axis].filter(key=>columns().includes(key)&&key!==select.value);
 }
 for(const collection of [pivotFilters,pivotFilterFields,pivotSlicerFields]){
  for(const key of collection.keys())if(!columns().includes(key))collection.delete(key);
 }
 const measure=$('pivot-measure'),previous=measure.value;
 measure.replaceChildren(...pivotFieldOptions());
 measure.value=columns().includes(previous)?previous:'id';
 mountPivotFilters();
}

function mountPivotFilters(){
 for(const axis of ['row','column']){
  const select=pivotAxisSelect(axis),extra=$('pivot-'+axis+'-fields');
  extra.replaceChildren(...pivotAxes[axis].map((key,index)=>{
   const chip=node('div');chip.className='pivot-axis-chip';chip.append(node('span',fields[key]));
   for(const [symbol,offset,label] of [['↑',-1,'Move up'],['↓',1,'Move down'],['×',0,'Remove']]){
    const button=node('button',symbol);button.type='button';button.setAttribute('aria-label',label+' '+fields[key]);
    button.disabled=offset===1&&index===pivotAxes[axis].length-1;
    button.onclick=()=>{
     if(!offset)pivotAxes[axis].splice(index,1);
     else if(index===0){
      const old=select.value;select.value=key;
      pivotAxes[axis].splice(0,1,...(old?[old]:[]));
     }else{
      const target=index+offset;
      [pivotAxes[axis][index],pivotAxes[axis][target]]=[pivotAxes[axis][target],pivotAxes[axis][index]];
     }
     refreshPivotLayout();
    };
    chip.append(button);
   }
   return chip;
  }));
  $('pivot-'+axis+'-add').replaceChildren(new Option('Add field…',''),...pivotFieldOptions([select.value,...pivotAxes[axis]]));
 }
 $('pivot-filter-add').replaceChildren(new Option('Add filter…',''),...pivotFieldOptions([...pivotFilterFields]));
 $('pivot-slicer-add').replaceChildren(new Option('Add slicer…',''),...pivotFieldOptions([...pivotSlicerFields]));
}

function readPivotSettings(){
 const operator=$('pivot-value-operator').value,value=$('pivot-value').valueAsNumber;
 return {
  rows:[$('pivot-rows').value,...pivotAxes.row].filter(Boolean),
  columns:[$('pivot-columns').value,...pivotAxes.column].filter(Boolean),
  measure:$('pivot-measure').value,aggregate:$('pivot-aggregate').value,display:$('pivot-display').value,
  sort:$('pivot-sort').value,limit:Number($('pivot-limit').value),
  valueFilter:operator&&Number.isInteger(value)&&value>=0?{operator,value}:null
 };
}

function pivotRecords(){
 return visible.filter(record=>[...pivotFilters].every(([key,values])=>values.has(fieldValue(record,key))));
}

function refreshPivotLayout(){mountPivotFilters();renderPivot();}

function pivotDrill(labels,columnLabels=[]){
 const {rows,columns,measure,aggregate}=readPivotSettings();
 const where=[...labels.map((value,i)=>[rows[i],value]),...columnLabels.map((value,i)=>[columns[i],value])];
 const matches=pivotRecords().filter(record=>where.every(([key,value])=>fieldValue(record,key)===value)&&
  staffPivotMeasureMatches(aggregate,fieldValue(record,measure)));
 pivotRecordIds=new Set(matches.map(record=>record.id));
 page=1;renderRecords();syncDownload();
 const table=$('records');table.closest('details').open=true;table.parentElement.focus();
}

function renderPivotFilters(){
 const config=readPivotSettings();
 const keys=new Set([...config.rows,...config.columns,...pivotFilterFields,...pivotFilters.keys()]);
 $('pivot-facets').replaceChildren(...[...keys].map(key=>{
  const group=node('span');group.className='pivot-filter-group';
  const button=filterButton(key,pivotScope);button.dataset.pivot='true';
  const size=pivotFilters.get(key)?.size;
  button.textContent=fields[key]+(size===undefined?'':' · '+size);
  group.append(button);
  if(pivotFilterFields.has(key)){
   const remove=node('button','×');remove.type='button';remove.setAttribute('aria-label','Remove filter '+fields[key]);
   remove.onclick=()=>{pivotFilterFields.delete(key);if(!pivotSlicerFields.has(key))pivotFilters.delete(key);refreshPivotLayout();};
   group.append(remove);
  }
  return group;
 }));
}

function renderSlicers(){
 const panel=$('pivot-slicers'),focused=document.activeElement?.dataset.slicerItem;
 panel.replaceChildren(...[...pivotSlicerFields].map(key=>{
  const card=node('section');card.className='pivot-slicer';
  const tools=node('div'),title=node('h4',fields[key]),clear=node('button','All'),remove=node('button','×');
  tools.className='pivot-slicer-tools';clear.type=remove.type='button';
  remove.setAttribute('aria-label','Remove slicer '+fields[key]);
  clear.setAttribute('aria-label','Clear '+fields[key]+' slicer');
  clear.onclick=()=>{pivotFilters.delete(key);renderPivot();};
  remove.onclick=()=>{
   pivotSlicerFields.delete(key);pivotSlicerSearch.delete(key);pivotSlicerMulti.delete(key);
   if(!pivotFilterFields.has(key))pivotFilters.delete(key);
   refreshPivotLayout();
  };
  tools.append(title,clear,remove);
  const search=node('input');search.type='search';search.placeholder='Search';search.value=pivotSlicerSearch.get(key)||'';
  search.setAttribute('aria-label','Search '+fields[key]+' slicer');
  const multiLabel=node('label'),multi=node('input');multi.type='checkbox';multi.checked=pivotSlicerMulti.has(key);
  multi.onchange=()=>{if(multi.checked)pivotSlicerMulti.add(key);else pivotSlicerMulti.delete(key);};
  multiLabel.append(multi,node('span','Multi-select'));
  const list=node('div');list.className='pivot-slicer-items';
  const options=[...new Set(visible.map(row=>fieldValue(row,key)))].sort(collate.compare);
  const active=pivotFilters.get(key);
  const draw=()=>{
   const matches=options.filter(value=>filterText(filterLabel(value)).includes(filterText(search.value)));
   list.replaceChildren(...matches.map(value=>{
    const item=node('button',filterLabel(value));item.type='button';
    item.dataset.slicerItem=JSON.stringify([key,value]);
    item.setAttribute('aria-pressed',String(!active||active.has(value)));
    item.onclick=()=>{
     const chosen=new Set(multi.checked&&active?[...active]:[]);
     if(multi.checked&&chosen.has(value))chosen.delete(value);else chosen.add(value);
     pivotFilters.set(key,chosen);renderPivot();
    };
    return item;
   }));
   if(!matches.length)list.append(node('p','No matching options.'));
  };
  search.oninput=()=>{pivotSlicerSearch.set(key,search.value);draw();};
  draw();card.append(tools,search,multiLabel,list);return card;
 }));
 if(focused)[...panel.querySelectorAll('[data-slicer-item]')].find(el=>el.dataset.slicerItem===focused)?.focus({preventScroll:true});
}

function renderPivot(){
 if(pivotRecordIds){pivotRecordIds=undefined;page=1;renderRecords();}
 pivotChartPage=1;
 const settings=readPivotSettings(), model=buildStaffPivot(pivotRecords(),settings,fields,fieldValue);
 pivotData=model;
 renderPivotFilters();renderSlicers();
 const table=$('pivot-table'),header=node('tr');
 for(const label of model.headers){const th=node('th',label);th.scope='col';header.append(th);}
 table.tHead.replaceChildren(header);
 const peak=model.groups.reduce((max,row)=>row.cells.reduce((high,value)=>Math.max(high,value),max),1);
 const display=value=>number.format(value)+(model.percentage?'%':'');
 table.tBodies[0].replaceChildren(...model.groups.map(group=>{
  const tr=node('tr');
  for(const [i,label] of group.labels.entries()){
   const th=node('th',filterLabel(label));th.scope='row';
   if(i===0)th.className='pivot-primary';tr.append(th);
  }
  for(const [i,value] of [...group.cells,group.total].entries()){
   const cell=node('td'),column=model.cols[i];
   if(column&&value)cell.style.backgroundColor='hsl(174 62% '+(96-16*value/peak)+'%)';
   const hasRecords=column?group.counts[i]>0:group.count>0;
   if(hasRecords){
    const button=node('button',display(value));button.type='button';
    button.setAttribute('aria-label','Show records: '+[...group.labels,...(column?.labels||[])].map(filterLabel).join(' / ')+' · '+display(value));
    button.onclick=()=>pivotDrill(group.keys,column?.labels);cell.append(button);
   }else cell.textContent=display(value);
   tr.append(cell);
  }
  return tr;
 }));
 const footer=node('tr');
 model.footer.forEach((value,index)=>{
  const cell=node(index<model.rowWidth?'th':'td',index<model.rowWidth?value:display(value));
  if(index===0)cell.scope='row';footer.append(cell);
 });
 table.tFoot.replaceChildren(footer);
 $('pivot-count').textContent=number.format(model.matched)+' matching records'+
  (model.included!==model.matched?' · '+number.format(model.included)+' included in displayed rows':'')+
  ' · Select a cell to view its records.';
 const old=$('pivot-chart-series').value;
 $('pivot-chart-series').replaceChildren(new Option('Row totals',''),...model.cols.map(col=>new Option(col.labels.map(filterLabel).join(' / '),col.key)));
 $('pivot-chart-series').value=model.cols.some(col=>col.key===old)?old:'';
 if($('pivot-chart-panel').open)renderPivotChart();
 syncDownload();rememberStaffView();
}

let pivotChartPage=1;
const pivotChartPageSize=16;

function renderPivotChart(){
 const model=pivotData;
 if(!model)return;
 const canvas=$('pivot-chart'),ctx=canvas.getContext('2d'),type=$('pivot-chart-type').value;
 const series=$('pivot-chart-series').value;
 const selected=type==='stacked'?-1:model.cols.findIndex(col=>col.key===series);
 const pages=Math.max(1,Math.ceil(model.groups.length/pivotChartPageSize));
 pivotChartPage=Math.min(pivotChartPage,pages);
 const start=(pivotChartPage-1)*pivotChartPageSize;
 const groups=model.groups.slice(start,start+pivotChartPageSize);
 $('pivot-chart-pages').hidden=pages===1;
 $('pivot-chart-prev').disabled=pivotChartPage===1;
 $('pivot-chart-next').disabled=pivotChartPage===pages;
 $('pivot-chart-range').textContent=groups.length?`${start+1}–${start+groups.length} of ${model.groups.length}`:'';

 const colors=['#087b75','#465ad1','#b04972','#a64d16','#226ca5','#6b429d','#517300'];
 const labels=groups.map(group=>group.labels.map(filterLabel).join(' / '));
 const values=groups.map(group=>selected<0?group.total:group.cells[selected]);
 const columnParts=model.cols.length?model.cols.map(col=>col.labels.map(filterLabel).join(' / ')):[];
 const stacked=type==='stacked'&&columnParts.length>0;
 const seriesControl=$('pivot-chart-series');
 seriesControl.disabled=type==='stacked';
 canvas.width=960;canvas.height=type==='bar'?Math.max(155,55+groups.length*30):370;
 const w=canvas.width,h=canvas.height;
 ctx.fillStyle='#f5fafc';ctx.fillRect(0,0,w,h);
 ctx.font='15px system-ui';ctx.fillStyle='#17354d';
 const picks=[];
 const addButton=(group,index)=>{
  const button=node('button',labels[index]+' · '+number.format(values[index])+(model.percentage?'%':''));
  button.type='button';
  button.disabled=!(selected<0?group.count:group.counts[selected]);
  button.onclick=()=>pivotDrill(group.keys,selected<0||type==='stacked'?[]:model.cols[selected].labels);
  return button;
 };
 $('pivot-chart-legend').replaceChildren(...groups.map(addButton));
 const note=$('pivot-chart-note');
 note.textContent=pages>1&&type==='donut'?'Slices show the relative values of the categories on this page.':'';
 if(!groups.length){
  ctx.fillText('No matching records',26,42);
 }else if(type==='donut'){
  const total=values.reduce((sum,value)=>sum+value,0);
  if(!total)ctx.fillText('No positive values to plot',26,42);
  let start=-Math.PI/2;
  for(const [index,value] of values.entries()){
   if(!value)continue;
   const item=$('pivot-chart-legend').children[index];
   item.classList.add('pivot-series-key');item.style.setProperty('--series-color',colors[index%colors.length]);
   const end=start+2*Math.PI*value/total;
   const path=new Path2D();
   path.arc(w/2,h/2,145,start,end);
   path.arc(w/2,h/2,78,end,start,true);path.closePath();
   ctx.fillStyle=colors[index%colors.length];ctx.fill(path);picks.push({path,index});start=end;
  }
 }else if(type==='bar'){
  const max=model.groups.reduce((peak,group)=>Math.max(peak,selected<0?group.total:group.cells[selected]),1);
  for(const [index,value] of values.entries()){
   const y=22+index*30,x=315,length=value/max*535;
   ctx.fillStyle='#17354d';ctx.fillText(labels[index],22,y+16,273);
   ctx.fillStyle=colors[index%colors.length];ctx.fillRect(x,y,length,21);
   const path=new Path2D();path.rect(x,y,Math.max(10,length),21);picks.push({path,index});
   ctx.fillStyle='#17354d';ctx.fillText(number.format(value)+(model.percentage?'%':''),x+length+7,y+16);
  }
 }else{
  const max=model.groups.reduce((peak,group)=>Math.max(peak,stacked?group.cells.reduce((sum,value)=>sum+value,0):
   selected<0?group.total:group.cells[selected]),1);
  const origin=h-66,height=h-97,step=(w-95)/groups.length;
  const points=[];
  ctx.strokeStyle='#c7dae3';
  for(let tick=0;tick<=4;tick++){
   const y=origin-tick*height/4;ctx.beginPath();ctx.moveTo(65,y);ctx.lineTo(w-20,y);ctx.stroke();
   ctx.fillText(number.format(max*tick/4)+(model.percentage?'%':''),8,y+5,52);
  }
  for(const [index,group] of groups.entries()){
   const x=69+step*(index+.5),value=values[index],parts=stacked?group.cells:[value];
   let base=origin;
   ctx.fillStyle='#17354d';ctx.fillText(String(index+1),x-5,origin+20);
   if(type==='line'){points.push([x,origin-height*value/max]);continue;}
   for(const [i,part] of parts.entries()){
    const size=height*part/max,width=Math.min(72,step*.68),left=x-width/2;
    if(size>0){
     ctx.fillStyle=colors[i%colors.length];ctx.fillRect(left,base-size,width,size);
     const path=new Path2D();path.rect(left,base-size,width,size);picks.push({path,index,col:stacked?i:undefined});
    }
    base-=size;
   }
  }
  if(type==='line'){
   ctx.strokeStyle=colors[0];ctx.lineWidth=3;ctx.beginPath();
   points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
   points.forEach(([x,y],index)=>{
    const path=new Path2D();path.arc(x,y,6,0,Math.PI*2);ctx.fillStyle=colors[0];ctx.fill(path);picks.push({path,index});
   });
  }
  [...$('pivot-chart-legend').children].forEach((button,i)=>button.prepend((i+1)+'. '));
  if(stacked)note.append((note.textContent?' ':'')+'Stacked series: ',...columnParts.map((label,i)=>{
   const item=node('span',label);item.className='pivot-series-key';item.style.setProperty('--series-color',colors[i%colors.length]);return item;
  }));
 }
 canvas.onclick=event=>{
  const box=canvas.getBoundingClientRect();
  const x=(event.clientX-box.left)*w/box.width,y=(event.clientY-box.top)*h/box.height;
  const hit=picks.find(({path})=>ctx.isPointInPath(path,x,y));
  if(hit)pivotDrill(groups[hit.index].keys,hit.col!==undefined?model.cols[hit.col].labels:selected<0||stacked?[]:model.cols[selected].labels);
 };
 $('pivot-chart-download').disabled=!groups.length;
 rememberStaffView();
}

document.addEventListener('DOMContentLoaded',()=>{
 for(const axis of ['row','column']){
  const select=pivotAxisSelect(axis);
  select.onchange=()=>{
   pivotAxes[axis]=pivotAxes[axis].filter(key=>key!==select.value);
   refreshPivotLayout();
  };
  $('pivot-'+axis+'-add').onchange=event=>{
   const key=event.target.value;if(!key)return;
   if(!select.value)select.value=key;else pivotAxes[axis].push(key);
   refreshPivotLayout();
  };
 }
 for(const [id,set] of [['pivot-filter-add',pivotFilterFields],['pivot-slicer-add',pivotSlicerFields]]){
  $(id).onchange=event=>{if(event.target.value)set.add(event.target.value);refreshPivotLayout();};
 }
 $('pivot-clear').onclick=()=>{
  pivotFilters.clear();$('pivot-value-operator').value='';$('pivot-value-input').hidden=true;renderPivot();
 };
 $('pivot-value-operator').onchange=()=>{
  $('pivot-value-input').hidden=!$('pivot-value-operator').value;
  renderPivot();
 };
 $('pivot-value').oninput=renderPivot;
 for(const id of ['pivot-measure','pivot-aggregate','pivot-display','pivot-sort','pivot-limit'])$(id).onchange=()=>{
  if(id==='pivot-measure'&&$('pivot-aggregate').value==='records')$('pivot-aggregate').value='filled';
  renderPivot();
 };
 $('pivot-chart-panel').ontoggle=()=>{if($('pivot-chart-panel').open)renderPivotChart();};
 $('pivot-chart-prev').onclick=()=>{pivotChartPage--;renderPivotChart();};
 $('pivot-chart-next').onclick=()=>{pivotChartPage++;renderPivotChart();};
 $('pivot-chart-type').onchange=$('pivot-chart-series').onchange=renderPivotChart;
 $('pivot-chart-download').onclick=()=>{
  const filename='PHD Staff Pivot Chart'+($('pivot-chart-pages').hidden?'':' - Page '+pivotChartPage)+'.png';
  $('pivot-chart').toBlob(blob=>{if(blob)download(blob,filename);});
 };
});
