// Authorized interactive architecture. This view never reads patient records
// or opens a spreadsheet URL; master dashboards and forms retain their own
// server authorization and existing session/navigation handling.
let maSession=null,maZoom=1,maFrame=0,maObserver=null,maMatchIndex=-1,maMatches=[];
const maZoomLevels=[.6,.75,.9,1,1.15,1.3];
const maGroupOrder=['T1','T2','T3','T4','T5'];
const maGroupPurpose=Object.freeze({
  T1:'Unifies general clinical consultations, specialty and rehabilitation services, inpatient admissions and follow-up, emergency activity and referral workflows for service-volume and patient-care reporting.',
  T2:'Brings together reproductive and maternal health, family planning and newborn care, including maternity and surgical pathways, to support maternal and newborn service reporting across the continuum of care.',
  T3:'Consolidates immunization, nutrition and community health contacts to support preventive service monitoring, referral activity and service reach by facility and period.',
  T4:'Combines laboratory investigations, blood services and diagnostic reporting so authorized staff can monitor testing activity and workload without counting a laboratory row as a confirmed unique patient.',
  T5:'Provides protected confidential-service reporting. Only approved administrator aggregates enter the master dashboard; identifiable clinical records remain in their restricted source workspaces.'
});

function maReadAllowed(p){return Boolean(p&&['all','own'].includes(p.read));}
function maEntries(session){
  if(!session||session.role==='hr')return [];
  const rows=schema.registers.filter(r=>{const p=session.permissions?.[r.tab];return p&&(p.write||maReadAllowed(p));}).map(r=>{
    const p=session.permissions[r.tab],group=masterTrackerFor(r.formNumber);
    return {tab:r.tab,code:r.formNumber,title:r.displayTitle||r.title||r.tab,group,write:Boolean(p.write),read:maReadAllowed(p),mhpss:false};
  });
  if(mhpssAvailable(session)){
    const code=dataverseFormNumber('MHPSS');
    rows.push({tab:'MHPSS',code,title:'Mental Health and Psychosocial Support (MHPSS)',group:masterTrackerFor(code),
      write:Boolean(session.canManageRecords===true||session.tools?.includes('mhpssClinical')),
      read:Boolean(session.canManageRecords===true||session.tools?.includes('mhpssReport')),mhpss:true});
  }
  return rows.sort((a,b)=>a.code.localeCompare(b.code));
}
function canOpenMasterArchitecture(session){return maEntries(session).length>0;}

function maStatus(message){byId('master-architecture-status').textContent=message;}
function maButton(css,children,action){
  const b=node('button','',css);b.type='button';b.append(...children);if(action)b.onclick=action;return b;
}
function maDashboardRows(target,entries,session){
  return entries.filter(r=>(target==='ALL'||r.group===target)&&r.read&&(r.group!=='T5'||session?.canManageRecords===true));
}
function maOpenDashboard(target){
  if(operator!==maSession||saving||restoringDraft)return;
  if(!maDashboardRows(target,maEntries(operator),operator).length)return;
  if(typeof openMasterDashboard==='function')openMasterDashboard(target);
  else maStatus('The tracker dashboard is not available in this deployment.');
}
function maMasterButton(target,entries){
  const all=target==='ALL', reportRows=maDashboardRows(target,entries,maSession),readable=reportRows.length>0;
  const title=all?'Grand Master Tracker':masterTrackerNames[target];
  const type=all?'03 · Grand union':target+' · Group tracker';
  const info=all?new Set(reportRows.map(r=>r.group)).size+' reporting group(s) · '+reportRows.length+' readable service(s) · By year':
    entries.length+' service'+(entries.length===1?'':'s')+' · '+(target==='T5'?'Protected administrator aggregates':reportRows.length+' readable · By year');
  const b=maButton('ma-target'+(all?' ma-grand':''),[
    node('span',type,'ma-target-type'),node('strong',title,'ma-target-title'),
    node('span',info,'ma-target-info'),
    ...(all?[node('span','Stable service + form + receipt keys. Annual folders with capacity-based overflow.','ma-grand-foot')]:[]),
    node('span',readable?'Explore dashboard ↗':'Dashboard requires reporting access','ma-target-action')
  ],()=>maOpenDashboard(target));
  b.dataset.target=target;if(!all)b.dataset.maGroup=target;
  b.disabled=!readable;
  b.setAttribute('aria-label',title+(readable?' dashboard':' (reporting access required)'));
  return b;
}

async function maOpenRegister(entry,button){
  const session=operator;
  if(!session||session!==maSession||saving||restoringDraft)return;
  if(entry.mhpss){if(mhpssAvailable(session))await openMhpssWorkspace();return;}
  const register=registers.get(entry.tab),permission=session.permissions?.[entry.tab];
  if(!register||!permission||(!permission.write&&!maReadAllowed(permission)))return;
  button.disabled=true;
  try{
    if(!centralClinical&&iycfTabs.has(entry.tab)){
      maStatus('Opening IYCF-E…');await getIycfSession(session);
      if(session!==operator||currentSection!=='master-architecture')return;
    }
    if(session!==operator||currentSection!=='master-architecture')return;
    if(active!==register||activeEdit)await renderRegister(register);
    else{show('workspace');if(!permission.write)openRecords();}
    if(session===operator&&currentSection==='master-architecture')maStatus('Opening this register was interrupted. Try again.');
    else if(session===operator)maStatus('Scroll in both directions to explore the complete data flow.');
  }catch(error){
    if(session===operator&&!handleExpired(error))maStatus('The register could not open. Check your assigned access and try again.');
  }finally{button.disabled=false;}
}

function maRenderCatalog(groups){
  const catalog=byId('master-architecture-catalog');
  for(const {key,entries} of groups){
    const card=node('article','','ma-catalog-card');card.dataset.maGroup=key;
    const header=node('div','','ma-catalog-card-head');
    const titles=node('div');titles.append(node('span',key+' · GROUP TRACKER','ma-catalog-code'),node('h4',masterTrackerNames[key]));
    const readable=maDashboardRows(key,entries,maSession).length>0;
    const dashboard=maButton('button ma-compact',[document.createTextNode(readable?'Explore dashboard ↗':'Dashboard restricted')],()=>maOpenDashboard(key));
    dashboard.disabled=!readable;dashboard.dataset.maCatalogTarget=key;header.append(titles,dashboard);
    const purpose=node('p',maGroupPurpose[key],'ma-catalog-purpose');
    const details=node('details','','ma-catalog-details');details.open=true;
    details.append(node('summary',entries.length+' authorized register'+(entries.length===1?'':'s')));
    const list=node('ul','','ma-catalog-list');
    for(const entry of entries){
      const b=maButton('ma-catalog-register',[node('span',entry.code,'ma-catalog-code'),node('span',entry.title,'ma-catalog-register-title'),node('span','↗','ma-catalog-arrow')],()=>maOpenRegister(entry,b));
      b.dataset.maCatalogCode=entry.code;
      b.setAttribute('aria-label','Open '+entry.code+' '+entry.title);
      const li=node('li');li.append(b);
      if(entry.read&&!entry.mhpss){
       const view=maButton('button ma-compact',[document.createTextNode('Dashboard')],()=>{if(operator===maSession&&!saving&&!restoringDraft)openRegisterDashboard(registers.get(entry.tab));});
       view.setAttribute('aria-label',entry.code+' dashboard');li.append(view);
      }
      list.append(li);
    }
    details.append(list);card.append(header,purpose,details);catalog.append(card);
  }
}
function maRenderArchitecture(session){
  clearMasterArchitecture();maSession=session;
  const entries=maEntries(session),graph=byId('master-architecture-graph');
  const groups=maGroupOrder.flatMap(key=>{const group=entries.filter(r=>r.group===key);return group.length?[{key,entries:group}]:[];});
  maRenderCatalog(groups);
  const summary=byId('master-architecture-summary');
  for(const [value,label] of [[entries.length,'available services'],[groups.length,'groups'],[1,'logical master']]){
    const stat=node('span','','ma-stat');stat.append(node('strong',String(value)),document.createTextNode(' '+label));summary.append(stat);
  }
  const makeStage=(n,label,col)=>{const stage=node('div','','ma-stage');stage.append(node('span',n),document.createTextNode(label));stage.style.gridColumn=String(col);stage.style.gridRow='1';return stage;};
  graph.append(makeStage('01','Service registers',1),makeStage('02','Category union',3),makeStage('03','Grand union',5));
  groups.forEach(({key,entries:rows},index)=>{
    const section=node('div','','ma-domain');section.dataset.maGroup=key;section.dataset.maDomain=key;section.style.gridRow=String(index+2);
    const head=node('div','','ma-domain-head');head.append(node('span',key+' · SERVICE REGISTERS'),node('small',rows.length+' available'));
    const grid=node('div','','ma-services');
    rows.forEach((r,i)=>{
      const mode=r.write&&r.read?'Entry · Read':r.write?'Entry':'Read';
      const b=maButton('ma-service',[node('span',r.code,'ma-service-code'),node('strong',r.title,'ma-service-title'),node('span',mode,'ma-service-mode')],()=>maOpenRegister(r,b));
      b.dataset.registerCode=r.code;b.dataset.maColumn=String(i%2);b.dataset.tab=r.tab;
      b.setAttribute('aria-label',r.code+' '+r.title+' ('+mode+')');grid.append(b);
    });
    section.append(head,grid);
    const target=maMasterButton(key,rows);target.style.gridRow=String(index+2);
    graph.append(section,target);
  });
  const grand=maMasterButton('ALL',entries);grand.style.gridRow='2 / span '+Math.max(1,groups.length);graph.append(grand);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','ma-flow');svg.setAttribute('aria-hidden','true');graph.prepend(svg);
  if(typeof ResizeObserver==='function'){maObserver=new ResizeObserver(maScheduleLayout);maObserver.observe(graph);}
  maSetZoom(1,false);maScheduleLayout();
}

// Draw from each actual card's measured edge. Each group has two rounded
// collection spines in the column gutters, joining before the category card.
// All paths are behind clickable nodes and dynamically recalculated for fonts.
function maDrawConnections(graph){
  const svg=graph.querySelector('.ma-flow'),box=graph.getBoundingClientRect(),w=graph.offsetWidth,h=graph.offsetHeight;
  if(!svg||!w||!h||!box.width)return;
  const scale=box.width/w;
  function rect(e){const r=e.getBoundingClientRect();return {left:(r.left-box.left)/scale,right:(r.right-box.left)/scale,top:(r.top-box.top)/scale,bottom:(r.bottom-box.top)/scale,mid:(r.top+r.height/2-box.top)/scale};}
  function svgNode(tag,attrs,key){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));e.setAttribute('data-ma-group',key);svg.append(e);return e;}
  function path(d,key){svgNode('path',{d},key);}
  function dot(x,y,key){svgNode('circle',{cx:x,cy:y,r:3},key);}
  function arrow(x,y,key){svgNode('polygon',{points:(x-9)+','+(y-5)+' '+x+','+y+' '+(x-9)+','+(y+5)},key);}
  function curve(x1,y1,x2,y2,key){const d=(x2-x1)*.56;path('M '+x1+' '+y1+' C '+(x1+d)+' '+y1+' '+(x2-d)+' '+y2+' '+x2+' '+y2,key);}
  svg.replaceChildren();svg.setAttribute('viewBox','0 0 '+w+' '+h);
  const grand=graph.querySelector('.ma-grand');if(!grand)return;const g=rect(grand);
  const domains=[...graph.querySelectorAll('[data-ma-domain]')];
  domains.forEach((domain,idx)=>{
    const key=domain.dataset.maDomain,target=graph.querySelector('[data-target="'+key+'"]'),tr=rect(target);
    const cards=[...domain.querySelectorAll('.ma-service')],left=cards.filter(c=>c.dataset.maColumn==='0').map(rect),right=cards.filter(c=>c.dataset.maColumn==='1').map(rect);
    if(!left.length)return;
    const boxRect=rect(domain),leftBus=left[0].right+22,rightBus=right.length?right[0].right+12:boxRect.right-8;
    const bridgeY=left[0].top-9,mid=tr.mid;
    const leftLast=left[left.length-1].mid;
    path('M '+leftBus+' '+leftLast+' V '+(bridgeY+9)+' Q '+leftBus+' '+bridgeY+' '+(leftBus+9)+' '+bridgeY+' H '+(rightBus-9)+' Q '+rightBus+' '+bridgeY+' '+rightBus+' '+(bridgeY+9)+' V '+Math.max(mid,right.length?right[right.length-1].mid:mid),key);
    left.forEach(r=>{path('M '+r.right+' '+r.mid+' H '+leftBus,key);dot(leftBus,r.mid,key);});
    right.forEach(r=>{path('M '+r.right+' '+r.mid+' H '+rightBus,key);dot(rightBus,r.mid,key);});
    dot(rightBus,mid,key);curve(rightBus,mid,tr.left-4,tr.mid,key);arrow(tr.left-1,tr.mid,key);
    const startY=tr.mid,endY=g.top+24+(idx+.5)*Math.max(25,g.bottom-g.top-48)/domains.length;
    curve(tr.right,startY,g.left-5,endY,key);arrow(g.left-1,endY,key);
  });
}

function maLayout(){
  const graph=byId('master-architecture-graph'),area=byId('master-architecture-scrollarea');
  if(!graph||!graph.offsetWidth||!graph.offsetHeight)return;
  area.style.width=Math.ceil(graph.offsetWidth*maZoom)+'px';
  area.style.height=Math.ceil(graph.offsetHeight*maZoom)+'px';
  maDrawConnections(graph);
}
function maScheduleLayout(){if(maFrame)cancelAnimationFrame(maFrame);maFrame=requestAnimationFrame(()=>{maFrame=0;maLayout();});}
function maSetZoom(value,retain=true){
  const graph=byId('master-architecture-graph'),viewport=byId('master-architecture-viewport'),old=maZoom;
  if(!graph||!viewport)return;
  const x=(viewport.scrollLeft+viewport.clientWidth/2)/old,y=(viewport.scrollTop+viewport.clientHeight/2)/old;
  maZoom=value;graph.style.transform='scale('+value+')';
  byId('master-architecture-zoom-value').textContent=Math.round(value*100)+'%';
  byId('master-architecture-zoom-out').disabled=value===maZoomLevels[0];
  byId('master-architecture-zoom-in').disabled=value===maZoomLevels[maZoomLevels.length-1];
  maLayout();if(retain){viewport.scrollLeft=x*value-viewport.clientWidth/2;viewport.scrollTop=y*value-viewport.clientHeight/2;}
}
function maFind(reset=true){
  const graph=byId('master-architecture-graph'),search=byId('master-architecture-search'),value=search.value.trim().toLowerCase();
  if(reset){
    for(const e of graph.querySelectorAll('.ma-match'))e.classList.remove('ma-match','ma-match-current');
    maMatches=value?[...graph.querySelectorAll('.ma-service,.ma-target')].filter(e=>!e.disabled&&e.textContent.toLowerCase().includes(value)):[];
    maMatches.forEach(e=>e.classList.add('ma-match'));maMatchIndex=-1;
    for(const card of byId('master-architecture-catalog').querySelectorAll('.ma-catalog-card')){
      const groupMatch=card.querySelector('.ma-catalog-card-head').textContent.toLowerCase().includes(value);
      let found=0;
      for(const line of card.querySelectorAll('li')){
        line.hidden=Boolean(value&&!groupMatch&&!line.querySelector('.ma-catalog-register').getAttribute('aria-label').toLowerCase().includes(value));
        if(!line.hidden)found++;
      }
      const details=card.querySelector('details');
      if(value&&found)details.open=true;
      const total=card.querySelectorAll('li').length;
      details.querySelector('summary').textContent=(value?found+' / ':'')+total+' authorized register'+(total===1?'':'s');
      card.hidden=!found;
    }
  }
  byId('master-architecture-find').disabled=!maMatches.length;
  if(!value){maStatus('Scroll in both directions to explore the complete data flow.');return;}
  if(!maMatches.length){maStatus('No matching authorized register or dashboard.');return;}
  if(maMatchIndex>=0)maMatches[maMatchIndex].classList.remove('ma-match-current');
  maMatchIndex=(maMatchIndex+1)%maMatches.length;
  const item=maMatches[maMatchIndex];item.classList.add('ma-match-current');
  const viewport=byId('master-architecture-viewport'),v=viewport.getBoundingClientRect(),r=item.getBoundingClientRect();
  viewport.scrollTo({left:viewport.scrollLeft+r.left-v.left-(viewport.clientWidth-r.width)/2,top:viewport.scrollTop+r.top-v.top-(viewport.clientHeight-r.height)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  maStatus('Match '+(maMatchIndex+1)+' of '+maMatches.length+' · '+(item.getAttribute('aria-label')||item.textContent));
}
function clearMasterArchitecture(){
  if(maObserver){maObserver.disconnect();maObserver=null;}
  if(maFrame){cancelAnimationFrame(maFrame);maFrame=0;}
  maSession=null;maMatches=[];maMatchIndex=-1;maZoom=1;
  byId('master-architecture-graph')?.replaceChildren();byId('master-architecture-summary')?.replaceChildren();byId('master-architecture-catalog')?.replaceChildren();
  if(byId('master-architecture-search'))byId('master-architecture-search').value='';
  if(byId('master-architecture-find'))byId('master-architecture-find').disabled=true;
  if(byId('master-architecture-viewport')){byId('master-architecture-viewport').scrollTop=0;byId('master-architecture-viewport').scrollLeft=0;}
  if(byId('master-architecture-status'))maStatus('Scroll in both directions to explore the complete data flow.');
}
function openMasterArchitecture(){
  if(!canOpenMasterArchitecture(operator)||saving||restoringDraft)return;
  const firstOpen=maSession!==operator;
  show('master-architecture');
  if(firstOpen){maRenderArchitecture(operator);window.scrollTo({top:0,behavior:'auto'});}
  maScheduleLayout();byId('master-architecture-title').focus({preventScroll:true});
}

byId('master-tracker-architecture').onclick=event=>{event.preventDefault();openMasterArchitecture();};
byId('master-architecture-back').onclick=()=>backToPrevious(goToRegisters);
byId('master-architecture-zoom-out').onclick=()=>maSetZoom(maZoomLevels[Math.max(0,maZoomLevels.indexOf(maZoom)-1)]);
byId('master-architecture-zoom-in').onclick=()=>maSetZoom(maZoomLevels[Math.min(maZoomLevels.length-1,maZoomLevels.indexOf(maZoom)+1)]);
byId('master-architecture-reset').onclick=()=>{maSetZoom(1,false);const viewport=byId('master-architecture-viewport');viewport.scrollTop=viewport.scrollLeft=0;};
byId('master-architecture-search').addEventListener('input',()=>maFind(true));
byId('master-architecture-search').addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();maFind(false);}});
byId('master-architecture-find').onclick=()=>maFind(false);
window.addEventListener('resize',()=>{if(currentSection==='master-architecture')maScheduleLayout();});
