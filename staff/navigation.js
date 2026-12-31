'use strict';

const staffHistoryKey='phd.dataverse.staff-navigation';
let staffTrail,staffPosition=0,staffHistoryTimer,restoringStaffView=false;
const historyControls=['category','size','pivot-measure','pivot-aggregate','pivot-display','pivot-sort','pivot-limit',
 'pivot-value-operator','pivot-value','pivot-chart-type'];
const dataPanels=['pivot-panel','pivot-chart-panel','staff-records-panel'];
const restoredPanelToggles=new Map();
function staffEnteredFromHome(){try{const home=new URL('../',location.href),r=new URL(document.referrer);return r.origin===home.origin&&[home.pathname,home.pathname+'index.html'].includes(r.pathname);}catch{return false;}}

function captureStaffView(){
 return {
  search:filters.elements.search.value,filters:[...filterValues].map(([key,values])=>[key,[...values]]),
  page,detail:pivotRecordIds?[...pivotRecordIds]:null,
  settings:readPivotSettings(),pivotFilters:[...pivotFilters].map(([key,values])=>[key,[...values]]),
  filterFields:[...pivotFilterFields],slicers:[...pivotSlicerFields],slicerMulti:[...pivotSlicerMulti],
  controls:historyControls.map(id=>$(id).value),panels:dataPanels.map(id=>$(id).open),
  chartPage:pivotChartPage,series:$('pivot-chart-series').value
 };
}

function persistStaffNavigation(){
 try{sessionStorage.setItem(staffHistoryKey,JSON.stringify(staffTrail));}catch{}
}

function updateStaffNavigation(){
 $('staff-back').disabled=staffPosition===0&&!staffTrail?.fromHome;
 $('staff-forward').disabled=!staffTrail||staffPosition>=staffTrail.views.length-1;
}

function startStaffNavigation(){
 if(staffTrail)return false;
 const entry=history.state?.staff;
 try{
  const cached=JSON.parse(sessionStorage.getItem(staffHistoryKey)||'null');
  if(entry&&cached?.id===entry.id&&cached.expires===account.expires&&cached.views[entry.position]){
   staffTrail=cached;staffPosition=entry.position;
   const view=cached.views[staffPosition];
   applyStaffView(view);
   persistStaffNavigation();
   updateStaffNavigation();return true;
  }
 }catch{}
 staffPosition=0;
 const home=new URL('../',location.href);
 const referrer=document.referrer?new URL(document.referrer):null;
 staffTrail={id:crypto.randomUUID(),expires:account.expires,views:[captureStaffView()],
  fromHome:referrer?.origin===home.origin&&[home.pathname,home.pathname+'index.html'].includes(referrer.pathname)};
 history.replaceState({...history.state,staff:{id:staffTrail.id,position:0}},'');
 persistStaffNavigation();updateStaffNavigation();return false;
}

function rememberStaffView(delay=0){
 if(!staffTrail||restoringStaffView)return;
 clearTimeout(staffHistoryTimer);
 staffHistoryTimer=setTimeout(commitStaffView,delay);
}

function commitStaffView(){
 clearTimeout(staffHistoryTimer);
 if(!staffTrail||restoringStaffView||$('workspace').hidden)return;
 const view=captureStaffView();
 if(JSON.stringify(view)===JSON.stringify(staffTrail.views[staffPosition]))return;
 staffPosition++;
 staffTrail.views.splice(staffPosition,Infinity,view);
 history.pushState({staff:{id:staffTrail.id,position:staffPosition}},'');
 persistStaffNavigation();updateStaffNavigation();
}

function applyStaffView(view){
 restoringStaffView=true;
 try{
  const allowed=new Set(columns()),settings=view.settings;
  const restoreFilters=(target,entries,allow)=>{target.clear();for(const [key,values] of entries)if(allow(key))target.set(key,new Set(values));};
  restoreFilters(filterValues,view.filters,key=>allowed.has(key));
  restoreFilters(pivotFilters,view.pivotFilters,key=>allowed.has(key));
  for(const [target,values] of [[pivotFilterFields,view.filterFields],[pivotSlicerFields,view.slicers],[pivotSlicerMulti,view.slicerMulti]]){
   target.clear();for(const key of values)if(allowed.has(key))target.add(key);
  }
  filters.elements.search.value=view.search;
  historyControls.forEach((id,i)=>{
   const value=view.controls[i];
   $(id).value=id==='pivot-measure'&&!allowed.has(value)?'id':value;
  });
  for(const [axis,keys] of [['row',settings.rows],['column',settings.columns]]){
   const [primary='',...additional]=keys.filter(key=>allowed.has(key));
   pivotAxisSelect(axis).value=primary;pivotAxes[axis]=additional;
  }
  $('pivot-value-input').hidden=!$('pivot-value-operator').value;
  dataPanels.forEach((id,i)=>{if($(id).open!==view.panels[i])restoredPanelToggles.set(id,view.panels[i]);$(id).open=view.panels[i];});
  pivotRecordIds=undefined;page=view.page;
  mountFilters();render();
  if(view.detail){
   pivotRecordIds=new Set(view.detail);page=view.page;renderRecords();syncDownload();
  }
  pivotChartPage=view.chartPage;
  if([...$('pivot-chart-series').options].some(option=>option.value===view.series))$('pivot-chart-series').value=view.series;
  if($('pivot-chart-panel').open)renderPivotChart();
 }finally{restoringStaffView=false;}
}

addEventListener('popstate',event=>{
 clearTimeout(staffHistoryTimer);
 const entry=event.state?.staff;
 if(!staffTrail||entry?.id!==staffTrail.id||!staffTrail.views[entry.position]||$('workspace').hidden)return;
 staffPosition=entry.position;
 applyStaffView(staffTrail.views[staffPosition]);updateStaffNavigation();
});

document.addEventListener('DOMContentLoaded',()=>{
 // Closing Staff Database returns to the originating workspace rather
 // than creating a new duplicate home history entry.
 for(const link of document.querySelectorAll('header a[href="../"]'))link.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!(staffTrail?.fromHome??staffEnteredFromHome()))return;
  event.preventDefault();clearTimeout(staffHistoryTimer);history.go(-1-staffPosition);
 });
 $('staff-back').onclick=()=>{clearTimeout(staffHistoryTimer);history.back();};
 $('staff-forward').onclick=()=>{clearTimeout(staffHistoryTimer);history.forward();};
 for(const id of dataPanels)$(id).addEventListener('toggle',()=>{const expected=restoredPanelToggles.get(id);restoredPanelToggles.delete(id);if(expected===$(id).open)return;rememberStaffView();});
});

addEventListener('pageshow',event=>{
 if(!event.persisted||!staffTrail)return;
 let session;
 try{session=credentials();}catch{}
 if(session?.token===account.token&&session.expires>Date.now())return;
 clearTimeout(staffHistoryTimer);
 $('workspace').hidden=true;
 $('connection-panel').hidden=true;
 $('status').textContent='Your session ended. Sign in through Dataverse again.';
});
