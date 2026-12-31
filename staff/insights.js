'use strict';
// Local, read-only aggregate explorer. Existing server authorization and
// dashboard filter state remain authoritative; no new requests or data copies.
const siTabs=['programme','matrix','compare','quality'];
const siState={tab:'programme',row:0,col:0,bound:false};
const siLabel=(k,v)=>v||'Unspecified';
const siPct=(n,d)=>d?staffPercent.format(n/d):'—';
const siDims=()=>['location','designation','award',...(employmentFields?['status']:[])];
const siBtn=(text,fn,cls='')=>{const b=node('button',text);b.type='button';b.className=cls;b.onclick=fn;return b;};
function siOptions(select,options,preferred){
 const prior=select.value;
 select.replaceChildren(...options.map(([value,label])=>new Option(label,value)));
 select.value=options.some(([v])=>v===prior)?prior:options.some(([v])=>v===preferred)?preferred:options[0]?.[0]??'';
}
function siOpenRecords(entries){
 for(const [k,v] of entries){if(!columns().includes(k))return;filterValues.set(k,new Set([v]));}
 pivotRecordIds=undefined;updateFilteredStaff();
 $('staff-records-panel').open=true;const panel=$('staff-records-panel');
 panel.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 panel.querySelector('summary').focus({preventScroll:true});
}
function siTop(key){
 const group=staffGroups(visible,key).filter(([v])=>v).sort((a,b)=>b[1]-a[1]||collate.compare(a[0],b[0]));
 if(!group.length)return null;
 const [value,count]=group[0];return {value,count,ties:group.filter(x=>x[1]===count).length};
}
const siCore=['id','name','designation','location','award'];
const siComplete=()=>visible.filter(r=>siCore.every(k=>fieldValue(r,k))).length;
function siBrief(){
 const target=$('staff-brief-items');target.replaceChildren();
 for(const [key,label] of [['location','Largest posting'],['award','Largest programme'],['designation','Most common designation']]){
  const top=siTop(key),box=node('div');box.className='si-brief-item';const cap=node('span',label);cap.className='si-brief-label';
  const title=node('strong',top?(top.ties>1?'Joint top · '+top.value:top.value):'Not recorded');
  const note=node('small',top?number.format(top.count)+' records · '+siPct(top.count,visible.length):'No classified records');
  const progress=node('span');progress.className='si-progress';const fill=node('i');fill.style.width=(top&&visible.length?100*top.count/visible.length:0)+'%';progress.append(fill);
  if(top){const trigger=siBtn('',()=>siOpenRecords([[key,top.value]]),'si-brief-link');trigger.append(title,note,progress);trigger.setAttribute('aria-label',label+': '+top.value+', '+top.count+' records. View matching staff records.');box.append(cap,trigger);}
  else box.append(cap,title,note,progress);
  target.append(box);
 }
 const box=node('div');box.className='si-brief-item';const cap=node('span','Core completeness');cap.className='si-brief-label';const n=siComplete(),title=node('strong',siPct(n,visible.length)),note=node('small',number.format(n)+' of '+number.format(visible.length)+' records complete');
 const trigger=siBtn('',()=>{siSelectTab('quality');$('staff-explorer').scrollIntoView({block:'start'});$('si-tab-quality').focus({preventScroll:true});},'si-brief-link');
 const progress=node('span');progress.className='si-progress';const fill=node('i');fill.style.width=(visible.length?100*n/visible.length:0)+'%';progress.append(fill);trigger.append(title,note,progress);box.append(cap,trigger);target.append(box);
}
function siMatrixModel(){
 const rowKey=$('si-rows').value,colKey=$('si-cols').value,sort=$('si-sort').value;
 const rows=staffGroups(visible,rowKey),cols=staffGroups(visible,colKey);
 const order=(a,b)=>sort==='high'?b[1]-a[1]||collate.compare(a[0],b[0]):sort==='low'?a[1]-b[1]||collate.compare(a[0],b[0]):0;
 if(sort!=='source'){rows.sort(order);cols.sort(order);}
 const matrix=new Map();
 for(const person of visible){
  const a=fieldValue(person,rowKey),b=fieldValue(person,colKey);
  if(!matrix.has(a))matrix.set(a,new Map());const r=matrix.get(a);r.set(b,(r.get(b)||0)+1);
 }
 return {rowKey,colKey,rows,cols,matrix,total:visible.length,measure:$('si-measure').value};
}
function siValue(n,r,c,m){return m.measure==='row'?siPct(n,r):m.measure==='column'?siPct(n,c):m.measure==='total'?siPct(n,m.total):number.format(n);}
function siMatrix(){
 const m=siMatrixModel(),table=$('si-matrix');
 const term=filterText($('si-search').value),matching=m.rows.filter(([v])=>filterText(siLabel(m.rowKey,v)).includes(term));
 const rowSize=12,colSize=7;siState.row=Math.min(siState.row,Math.max(0,Math.ceil(matching.length/rowSize)-1));siState.col=Math.min(siState.col,Math.max(0,Math.ceil(m.cols.length/colSize)-1));
 const rs=matching.slice(siState.row*rowSize,(siState.row+1)*rowSize),cs=m.cols.slice(siState.col*colSize,(siState.col+1)*colSize);
 const header=node('tr'),first=node('th',fields[m.rowKey]+' / '+fields[m.colKey]);first.scope='col';header.append(first);
 for(const [col,n] of cs){const th=node('th',siLabel(m.colKey,col));th.scope='col';th.title=number.format(n)+' records';header.append(th);}
 const totalTh=node('th','Row total');totalTh.scope='col';header.append(totalTh);table.tHead.replaceChildren(header);
 let peak=1;for(const counts of m.matrix.values())for(const n of counts.values())peak=Math.max(peak,n);
 const body=rs.map(([row,rn])=>{
  const tr=node('tr'),th=node('th',siLabel(m.rowKey,row));th.scope='row';tr.append(th);
  for(const [col,cn] of cs){
   const n=m.matrix.get(row)?.get(col)||0,td=node('td');
   const caption=siValue(n,rn,cn,m);
   if(n){const ratio=m.measure==='row'?n/rn:m.measure==='column'?n/cn:m.measure==='total'?n/m.total:n/peak;
    const b=siBtn(caption,()=>siOpenRecords([[m.rowKey,row],[m.colKey,col]]),'si-heat');
    td.className='si-heat-cell';td.style.setProperty('--heat',String(Math.max(0,Math.min(1,ratio))));b.title=number.format(n)+' records · '+siPct(n,rn)+' of row · '+siPct(n,cn)+' of column';
    b.setAttribute('aria-label',siLabel(m.rowKey,row)+' / '+siLabel(m.colKey,col)+': '+b.title+'. Open records.');td.append(b);
   }else{const span=node('span',caption);span.className='si-zero';td.append(span);}
   tr.append(td);
  }
  const total=node('td',number.format(rn));total.className='si-total';tr.append(total);return tr;
 });
 table.tBodies[0].replaceChildren(...body);
 const foot=node('tr'),ft=node('th','Column total');ft.scope='row';foot.append(ft,...cs.map(([,n])=>node('td',number.format(n))),node('td',number.format(m.total)));
 table.tFoot.replaceChildren(foot);
 $('si-matrix-context').textContent=(matching.length?number.format(m.total)+' matching records. Margins and export use the full filtered selection; select a cell to inspect records.':'No matching groups. Change the dashboard filters or row search.');
 function pageLabel(id,p,total,size){$(id+'-range').textContent=total?((p*size+1)+'–'+Math.min(total,(p+1)*size)+' of '+total):'0';$(id+'-prev').disabled=p<=0;$(id+'-next').disabled=(p+1)*size>=total;}
 pageLabel('si-row',siState.row,matching.length,rowSize);pageLabel('si-col',siState.col,m.cols.length,colSize);
 $('si-matrix-export').disabled=!m.total;
}
function siMatrixExport(){
 const m=siMatrixModel();if(!m.total)return;
 const headers=[fields[m.rowKey]+' / '+fields[m.colKey],...m.cols.map(([c])=>siLabel(m.colKey,c)),'Row total (count)'];
 const raw=(n,r,c)=>m.measure==='count'?n:siValue(n,r,c,m);
 const rows=m.rows.map(([r,rn])=>[siLabel(m.rowKey,r),...m.cols.map(([c,cn])=>raw(m.matrix.get(r)?.get(c)||0,rn,cn)),rn]);
 rows.push(['Column total (count)',...m.cols.map(([,n])=>n),m.total]);
 downloadSimpleWorkbook(headers,rows,'Workforce matrix','PHD - Workforce matrix - '+m.measure+'.xlsx');
}
function siCompareModel(){
 const a=$('si-site-a').value,b=$('si-site-b').value,key=$('si-compare-dim').value;
 const aRows=visible.filter(r=>fieldValue(r,'location')===a),bRows=visible.filter(r=>fieldValue(r,'location')===b);
 const am=new Map(staffGroups(aRows,key)),bm=new Map(staffGroups(bRows,key));
 const labels=[...new Set([...am.keys(),...bm.keys()])];
 const groups=labels.map(v=>[v,am.get(v)||0,bm.get(v)||0]).sort((x,y)=>y[1]+y[2]-x[1]-x[2]||collate.compare(x[0],y[0]));
 return {a,b,key,an:aRows.length,bn:bRows.length,groups};
}
function siCompare(){
 const m=siCompareModel(),summary=$('si-compare-summary'),rows=$('si-compare-rows');summary.replaceChildren();rows.replaceChildren();
 const same=m.a===m.b;
 $('si-compare-export').disabled=same||!m.groups.length;
 if(same){rows.append(node('p','Choose two different posting locations.'));return;}
 for(const [site,count,cls] of [[m.a,m.an,'a'],[m.b,m.bn,'b']]){
  const card=node('div');card.className='si-compare-stat '+cls;card.append(node('span',siLabel('location',site)),node('strong',number.format(count)),node('small','Matching staff records'));summary.append(card);
 }
 const headings=node('div');headings.className='si-compare-row si-compare-header';
 for(const label of [fields[m.key],siLabel('location',m.a),siLabel('location',m.b),'A − B'])headings.append(node('span',label));rows.append(headings);
 const max=m.groups.reduce((peak,g)=>Math.max(peak,g[1],g[2]),1);
 for(const [value,a,b] of m.groups){
  const row=node('div');row.className='si-compare-row';const title=node('span',siLabel(m.key,value));title.className='si-compare-label';row.append(title);
  for(const [site,n,cls] of [[m.a,a,'a'],[m.b,b,'b']]){
   const mark=siBtn(''+number.format(n),()=>siOpenRecords([['location',site],[m.key,value]]),'si-compare-bar '+cls);
   mark.style.setProperty('--portion',String(n/max));mark.disabled=n===0;
   mark.setAttribute('aria-label',siLabel('location',site)+', '+siLabel(m.key,value)+': '+n+' records. View matching records.');row.append(mark);
  }
  const delta=node('span',(a-b>0?'+':'')+number.format(a-b));delta.className='si-delta';delta.title='A minus B';row.append(delta);rows.append(row);
 }
 if(!m.groups.length)rows.append(node('p','No matching records for these locations.'));
}
function siCompareExport(){
 const m=siCompareModel();if(m.a===m.b||!m.groups.length)return;
 downloadSimpleWorkbook([fields[m.key],siLabel('location',m.a),siLabel('location',m.b),'A minus B'],m.groups.map(([v,a,b])=>[siLabel(m.key,v),a,b,a-b]),'Facility comparison','PHD - Facility comparison.xlsx');
}
function siQualityModel(){
 const gaps=siCore.map(k=>[k,visible.reduce((n,r)=>n+(!fieldValue(r,k)?1:0),0)]);
 const statuses=employmentFields?staffGroups(visible,'status'):[];
 const years=new Map();let unknown=0;
 if(canEdit){for(const r of visible){const d=fieldValue(r,'joining'),date=/^\d{4}-\d{2}-\d{2}$/.test(d)?new Date(d+'T00:00:00Z'):null;
  if(!date||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==d){unknown++;continue;}const yr=d.slice(0,4);years.set(yr,(years.get(yr)||0)+1);}}
 return {gaps,statuses,years:[...years].sort((a,b)=>b[0].localeCompare(a[0])),unknown};
}
function siProfileRow(target,label,n,d,action=null,color='normal'){
 const row=node('div');row.className='si-profile-row';const main=node('span',label),value=node('strong',number.format(n)+' · '+siPct(n,d));
 const track=node('span');track.className='si-profile-track '+color;const fill=node('i');fill.style.width=(d?100*n/d:0)+'%';track.append(fill);
 if(action){const b=siBtn('',action,'si-profile-action');b.append(main,value,track);row.append(b);}else row.append(main,value,track);
 target.append(row);
}
function siQuality(){
 const m=siQualityModel(),q=$('si-quality-rows'),s=$('si-status-rows'),j=$('si-joining-rows');q.replaceChildren();s.replaceChildren();j.replaceChildren();
 for(const [k,n] of m.gaps)siProfileRow(q,fields[k]+' missing',n,visible.length,n?()=>siOpenRecords([[k,'']]):null,n?'warn':'normal');
 if(employmentFields)for(const [v,n] of m.statuses)siProfileRow(s,siLabel('status',v),n,visible.length,n?()=>siOpenRecords([['status',v]]):null);
 else s.append(node('p','Employment status is not available to this account.'));
 if(canEdit){for(const [year,n] of m.years)siProfileRow(j,year,n,visible.length);siProfileRow(j,'Missing / invalid joining date',m.unknown,visible.length,null,m.unknown?'warn':'normal');}
 else j.append(node('p','Joining dates are not available to this account.'));
 $('si-quality-export').disabled=!visible.length;
}
function siQualityExport(){
 const m=siQualityModel(),rows=[...m.gaps.map(([k,n])=>['Core completeness',fields[k]+' missing',n,siPct(n,visible.length)]),...m.statuses.map(([v,n])=>['Recorded status',siLabel('status',v),n,siPct(n,visible.length)]),...m.years.map(([v,n])=>['Joining cohort',v,n,siPct(n,visible.length)])];
 if(canEdit)rows.push(['Joining cohort','Missing / invalid date',m.unknown,siPct(m.unknown,visible.length)]);
 downloadSimpleWorkbook(['Metric','Category','Records','Share of selection'],rows,'Workforce profile','PHD - Workforce profile.xlsx');
}
function siSelectTab(tab){
 siState.tab=tab;
 for(const value of siTabs){const active=value===tab;const b=$('si-tab-'+value);b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;$('si-panel-'+value).hidden=!active;}
 if(tab==='programme')piRender();else if(tab==='matrix')siMatrix();else if(tab==='compare')siCompare();else siQuality();
}
function renderStaffInsights(){
 if(!siState.bound){siBind();siState.bound=true;}
 siBrief();$('si-scope').textContent=number.format(visible.length)+' of '+number.format(records.length)+' records';
 const dims=siDims().map(k=>[k,fields[k]]);siOptions($('si-rows'),dims,'location');siOptions($('si-cols'),dims.filter(([k])=>k!==$('si-rows').value),'designation');
 const sites=staffGroups(visible,'location').map(([v])=>[v,siLabel('location',v)]);
 siOptions($('si-site-a'),sites,sites[0]?.[0]);siOptions($('si-site-b'),sites,sites.find(([v])=>v!==$('si-site-a').value)?.[0]);
 if($('si-site-a').value===$('si-site-b').value&&sites.length>1)$('si-site-b').value=sites.find(([v])=>v!==$('si-site-a').value)[0];
 siOptions($('si-compare-dim'),dims.filter(([k])=>k!=='location'),'designation');
 piSync();siSelectTab(siState.tab);
}
function siBind(){
 document.querySelector('.staff-brief-head a').addEventListener('click',e=>{e.preventDefault();$('staff-explorer').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});$('si-tab-'+siState.tab).focus({preventScroll:true});});
piBind();
for(const [i,tab] of siTabs.entries()){
 const b=$('si-tab-'+tab);b.onclick=()=>siSelectTab(tab);b.onkeydown=e=>{const tabs=siTabs;let next=e.key==='ArrowRight'?tabs[(i+1)%tabs.length]:e.key==='ArrowLeft'?tabs[(i+tabs.length-1)%tabs.length]:e.key==='Home'?tabs[0]:e.key==='End'?tabs[tabs.length-1]:null;if(next){e.preventDefault();siSelectTab(next);$('si-tab-'+next).focus();}};
}
$('si-rows').onchange=()=>{siOptions($('si-cols'),siDims().filter(k=>k!==$('si-rows').value).map(k=>[k,fields[k]]),'designation');siState.row=siState.col=0;siMatrix();};
$('si-cols').onchange=$('si-sort').onchange=()=>{siState.row=siState.col=0;siMatrix();};
$('si-measure').onchange=siMatrix;
$('si-search').oninput=()=>{siState.row=0;siMatrix();};
$('si-swap').onclick=()=>{const a=$('si-rows').value,b=$('si-cols').value;$('si-rows').value=b;siOptions($('si-cols'),siDims().filter(k=>k!==b).map(k=>[k,fields[k]]),a);$('si-cols').value=a;siState.row=siState.col=0;siMatrix();};
for(const [axis,property] of [['row','row'],['col','col']])for(const [suffix,delta] of [['prev',-1],['next',1]])$('si-'+axis+'-'+suffix).onclick=()=>{siState[property]=Math.max(0,siState[property]+delta);siMatrix();};
for(const id of ['si-site-a','si-site-b','si-compare-dim'])$(id).onchange=siCompare;
$('si-matrix-export').onclick=siMatrixExport;$('si-compare-export').onclick=siCompareExport;$('si-quality-export').onclick=siQualityExport;

}
