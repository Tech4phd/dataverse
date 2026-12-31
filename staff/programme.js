'use strict';
// Programme planning uses only the authorized visible staff directory rows.
// No personally identifying fields are included in the aggregate briefing.
const piState={programme:null,options:[]};
function piIncrement(map,key){map.set(key,(map.get(key)||0)+1);}
function piGroup(map,key){if(!map.has(key))map.set(key,{n:0,locations:new Set(),roles:new Set()});return map.get(key);}
function piAccumulate(group,location,role){group.n++;if(location)group.locations.add(location);if(role)group.roles.add(role);}
function piSorted(map){return [...map].sort((a,b)=>b[1].n-a[1].n||collate.compare(a[0],b[0]));}
function piModel(rows,programme,threshold){
 const portfolio=new Map(),postingBase=new Map(),postings=new Map(),roles=new Map(),pairs=new Map(),locations=new Set(),designations=new Set();
 let total=0,missing=0,unclassified=0;
 for(const r of rows){
  const a=fieldValue(r,'award'),l=fieldValue(r,'location'),d=fieldValue(r,'designation');
  piAccumulate(piGroup(portfolio,a),l,d);piIncrement(postingBase,l);
  if(programme!==null&&a!==programme)continue;
  total++;if(!a||!l||!d)missing++;
  if(!l||!d)unclassified++;
  if(l)locations.add(l);if(d)designations.add(d);
  piAccumulate(piGroup(postings,l),l,d);piAccumulate(piGroup(roles,d),l,d);
  if(l&&d){if(!pairs.has(l))pairs.set(l,new Map());piIncrement(pairs.get(l),d);}
 }
 const singlePostingRoles=[...roles].filter(([d,g])=>d&&g.locations.size===1).length;
 const observed=[];for(const [l,roleCounts] of pairs)for(const [d,n] of roleCounts)if(n<=threshold)observed.push({location:l,designation:d,n});
 observed.sort((a,b)=>a.n-b.n||collate.compare(a.location,b.location)||collate.compare(a.designation,b.designation));
 return {total,scope:rows.length,portfolio:piSorted(portfolio),postings:piSorted(postings),roles:piSorted(roles),postingBase,locations:locations.size,designations:designations.size,missing,unclassified,singlePostingRoles,observed,threshold,programme};
}
function piSync(){
 const options=staffGroups(visible,'award').map(([v])=>v);
 if(piState.programme!==null&&!options.includes(piState.programme))piState.programme=null;
 piState.options=options;
 $('pi-programme').replaceChildren(new Option('All matching programmes','all'),...options.map((v,i)=>new Option(v||'Unspecified award','p'+i)));
 $('pi-programme').value=piState.programme===null?'all':'p'+options.indexOf(piState.programme);
}
const piName=v=>v||'Unspecified';
function piReadModel(){return piModel(visible,piState.programme,Number($('pi-threshold').value));}
function piScopeLabel(m){return m.programme===null?'All matching programmes':piName(m.programme);}
function piDrill(m,filtersToApply){
 siOpenRecords([...(m.programme===null?[]:[['award',m.programme]]),...filtersToApply]);
}
function piCell(value){return node('td',String(value));}
function piLabelCell(label,action,aria){const th=node('th');th.scope='row';if(action){const b=siBtn(label,action,'pi-link');if(aria)b.setAttribute('aria-label',aria);th.append(b);}else th.textContent=label;return th;}
function piShare(n,d){
 const cell=node('td'),span=node('span',siPct(n,d));span.className='pi-share-value';
 const track=node('span');track.className='pi-track';track.setAttribute('aria-hidden','true');const fill=node('i');fill.style.width=(d?100*n/d:0)+'%';track.append(fill);cell.append(span,track);return cell;
}
function piTable(id,rows,empty){
 const body=$(id).tBodies[0];if(!rows.length){const tr=node('tr'),td=node('td',empty);td.colSpan=$(id).tHead.rows[0].cells.length;td.className='pi-empty';tr.append(td);rows=[tr];}body.replaceChildren(...rows);
}
function piReview(m){
 const term=filterText($('pi-search').value),matches=m.observed.filter(r=>filterText(r.location+' '+r.designation).includes(term));
 piTable('pi-review-table',matches.map(r=>{
  const tr=node('tr'),count=piCell('');const b=siBtn(number.format(r.n),()=>piDrill(m,[['location',r.location],['designation',r.designation]]),'pi-link pi-count');
  b.setAttribute('aria-label',r.location+', '+r.designation+': '+r.n+' records. View matching records.');count.append(b);
  tr.append(piLabelCell(r.location),piCell(r.designation),count);return tr;
 }),m.total?'No recorded combinations match.':'No matching staff records.');
 $('pi-review-note').textContent='Observed posting × designation combinations with '+m.threshold+' or fewer staff records; absent combinations are not assumed to be vacancies.';
 $('pi-review-count').textContent=number.format(matches.length)+' of '+number.format(m.observed.length)+' observed combinations shown. '+number.format(m.unclassified)+' lens records lack posting or designation and are excluded from this check.';
}
function piRender(){
 const m=piReadModel(),target=$('pi-metrics'),brief=$('pi-brief');target.replaceChildren();brief.replaceChildren();
 const title=node('div');title.className='pi-brief-title';title.append(node('span','Decision brief'),node('h3',piScopeLabel(m)));
 const top=m.postings.find(([v])=>v),ties=top?m.postings.filter(([v,g])=>v&&g.n===top[1].n):[];
 const summary=m.total?number.format(m.total)+' staff records across '+number.format(m.locations)+' named posting locations and '+number.format(m.designations)+' recorded designations.':'No records match the current dashboard filters.';
 const insight=top? (ties.length>1?'Joint highest postings: ':'Largest posting: ')+ties.slice(0,3).map(([v])=>piName(v)).join(', ')+(ties.length>3?' + '+(ties.length-3)+' more':'')+' ('+siPct(top[1].n,m.total)+(ties.length>1?' each':'')+' of lens).':'No posting classification recorded.';
 const review=m.total?number.format(m.observed.length)+' observed low-count role/posting combinations for continuity review; '+number.format(m.missing)+' records with incomplete programme, posting or designation.':'Change the dashboard filters to explore programme staffing.';
 title.append(node('p',summary));const narrative=node('div');narrative.className='pi-narrative';narrative.append(node('p',insight));if(m.total)narrative.append(node('p',number.format(m.singlePostingRoles)+' designations recorded in just one named posting; verify cross-site cover where relevant.'));narrative.append(node('p',review));brief.append(title,narrative);
 for(const [label,value,detail] of [['Staff records',number.format(m.total),siPct(m.total,m.scope)+' of filtered scope'],['Posting footprint',number.format(m.locations),'Named posting locations'],['Professional breadth',number.format(m.designations),'Recorded designations'],['Continuity review',number.format(m.observed.length),'Observed combinations ≤ '+m.threshold]]){
  const el=node('div');el.className='pi-metric';el.append(node('span',label),node('strong',value),node('small',detail));target.append(el);
 }
 $('pi-context').textContent=number.format(m.scope)+' authorized records match dashboard filters. The programme lens is local to this analysis; selecting a detail opens matching staff records.';
 piTable('pi-portfolio',m.portfolio.map(([v,g])=>{
  const tr=node('tr');if(m.programme===v)tr.className='pi-selected';
  const cell=piLabelCell(piName(v),()=>{piState.programme=v;piSync();piRender();$('pi-programme').focus({preventScroll:true});},'Explore programme '+piName(v));
  tr.append(cell,piCell(number.format(g.n)),piShare(g.n,m.scope),piCell(g.locations.size),piCell(g.roles.size));return tr;
 }),'No programme records.');
 piTable('pi-locations',m.postings.map(([v,g])=>{
  const tr=node('tr');tr.append(piLabelCell(piName(v),()=>piDrill(m,[['location',v]]),'View '+g.n+' records at '+piName(v)),piCell(number.format(g.n)),piShare(g.n,m.total),piShare(g.n,m.postingBase.get(v)),piCell(g.roles.size));return tr;
 }),'No posting records.');
 piTable('pi-roles',m.roles.map(([v,g])=>{
  const tr=node('tr');tr.append(piLabelCell(piName(v),()=>piDrill(m,[['designation',v]]),'View '+g.n+' records for '+piName(v)),piCell(number.format(g.n)),piShare(g.n,m.total),piCell(g.locations.size));return tr;
 }),'No designation records.');
 piReview(m);$('pi-export').disabled=$('pi-print').disabled=!m.total;
}
function piExportRows(m){
 const lens=piScopeLabel(m), rows=[
 ['Summary',lens,'Matching staff records',m.total,siPct(m.total,m.scope),'Scope: '+m.scope+' records'],
 ['Summary',lens,'Named posting locations',m.locations,'',''],
 ['Summary',lens,'Recorded designations',m.designations,'',''],
 ['Summary',lens,'Designations with one named posting',m.singlePostingRoles,'','Observed distribution, not verified cross-site cover'],
 ['Summary',lens,'Incomplete award / posting / role',m.missing,siPct(m.missing,m.total),''],
 ['Summary',lens,'Observed role/posting combinations at or below threshold',m.observed.length,'','Threshold: '+m.threshold],
 ...m.portfolio.map(([v,g])=>['Portfolio',piName(v),'Staff records',g.n,siPct(g.n,m.scope),g.locations.size+' postings; '+g.roles.size+' designations']),
 ...m.postings.map(([v,g])=>['Posting',piName(v),'Staff records',g.n,siPct(g.n,m.total),'Share of posting: '+siPct(g.n,m.postingBase.get(v))+'; '+g.roles.size+' roles']),
 ...m.roles.map(([v,g])=>['Designation',piName(v),'Staff records',g.n,siPct(g.n,m.total),g.locations.size+' postings']),
 ...m.observed.map(r=>['Continuity review',r.location,r.designation,r.n,'','Observed combination; threshold '+m.threshold]),
 ['Method',lens,'Record counts, not verified FTE, shift coverage, vacancies or staffing needs','','','Internal planning only. Confirm actual duty roster before decisions.']
 ];return rows;
}
function piPrint(){
 const m=piReadModel();if(!m.total)return;
 // Create a dedicated aggregate-only print surface instead of printing the staff directory.
 const article=node('article');article.id='pi-print-sheet';article.append(node('p','PHD DATAVERSE · PEOPLE & OPERATIONS'),node('h1','Programme workforce briefing'),node('h2',piScopeLabel(m)),node('p',new Date().toLocaleString()+' · '+number.format(m.scope)+' records match the authorized dashboard scope.'),node('p',$('pi-brief').innerText));
 const table=node('table'),head=node('thead'),hr=node('tr');for(const h of ['Section','Group','Metric','Records / count','Share','Context'])hr.append(node('th',h));head.append(hr);table.append(head);
 const body=node('tbody');for(const row of piExportRows(m)){const tr=node('tr');tr.append(...row.map(piCell));body.append(tr);}table.append(body);article.append(table,node('p',$('si-panel-programme').querySelector('.pi-method').textContent));
 document.getElementById(article.id)?.remove();document.body.append(article);document.body.classList.add('pi-printing');
 const cleanup=()=>{article.remove();document.body.classList.remove('pi-printing');};
 window.addEventListener('afterprint',cleanup,{once:true});try{window.print();}catch(e){cleanup();throw e;}
}
function piBind(){
 $('pi-programme').onchange=()=>{const v=$('pi-programme').value;piState.programme=v==='all'?null:piState.options[Number(v.slice(1))]??null;piRender();};
 $('pi-threshold').onchange=piRender;
 $('pi-search').oninput=()=>piReview(piReadModel());
 $('pi-export').onclick=()=>{const m=piReadModel();if(m.total)downloadSimpleWorkbook(['Section','Group','Metric','Records / count','Share','Context'],piExportRows(m),'Programme briefing','PHD - Programme workforce briefing.xlsx');};
 $('pi-print').onclick=piPrint;
}
