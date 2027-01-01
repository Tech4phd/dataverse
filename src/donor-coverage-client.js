// Read-only indicator coverage audit. Source definitions are delivered by the
// private deployment; this is NOT a donor results submission or report.
let donorCoverageDialog=null,donorCoverageSequence=0;
function openDonorReportingCoverage(tab=''){
  const session=operator;
  if(!session)return;
  if(typeof tab!=='string')tab='';
  if(!tab&&!session.canManageRecords){
    tab=active?.tab||'';
    if(!tab){byId('quality-message').textContent='Select a register to review its relevant indicator coverage.';return;}
  }
  if(donorCoverageDialog?.open)donorCoverageDialog.close();
  donorCoverageDialog?.remove();
  const dialog=node('dialog','','panel records-dialog');donorCoverageDialog=dialog;
  dialog.setAttribute('aria-label','Donor reporting coverage');
  const header=node('div','','records-dialog-header'),heading=node('div');
  heading.append(node('p','Multi-donor reporting · coverage audit','eyebrow'),node('h2','Donor reporting coverage'));
  const close=node('button','Close','button');close.type='button';close.onclick=()=>dialog.close();
  header.append(heading,close);
  const guidance=node('p','This is an indicator-to-register coverage review, not actual donor performance. Only approved indicator definitions, eligible services, locations and dates may generate donor actuals. Missing/unapproved rules are not zero.','muted');
  const status=node('p','Loading indicator definitions…');status.setAttribute('role','status');
  const body=node('div');
  dialog.append(header,guidance,status,body);document.body.append(dialog);
  const seq=++donorCoverageSequence;
  dialog.addEventListener('close',()=>{dialog.remove();if(donorCoverageDialog===dialog){donorCoverageDialog=null;donorCoverageSequence++;}});
  dialog.showModal();
  callBackend('donorCoverageList',session.token,tab).then(data=>{
    if(session!==operator||seq!==donorCoverageSequence||!dialog.open)return;
    if(!data.configured){status.textContent='Deploy the private combined Code.gs to enable the indicator catalogue.';return;}
    const columns=[['donor','Donor'],['id','Indicator'],['name','Definition'],['unit','Counting unit'],['status','Coverage'],['forms','Linked registers'],['count','Numerator / counting rule'],['denominator','Denominator'],['disaggregation','Disaggregation'],['gap','Evidence / approval needed']];
    const items=data.entries.map(row=>({...row,forms:row.forms.map(tab=>dataverseRegisterDisplay(tab)).join(' | ')}));
    const filters=new Map();
    let query='';
    const tools=node('div','','actions'),search=node('input');
    search.type='search';search.placeholder='Search indicators or registers';search.setAttribute('aria-label','Search indicators');
    const reset=node('button','Clear filters','button');reset.type='button';
    const facets=node('div','','panel');facets.hidden=true;
    const tableWrap=node('div','','entry-scroll');tableWrap.tabIndex=0;
    const table=node('table');tableWrap.append(table);tools.append(search,reset);
    body.append(tools,facets,tableWrap);
    const matches=(row,except)=>columns.every(([k])=>k===except||!filters.has(k)||filters.get(k).has(String(row[k]||'')))&&
      (!query||columns.some(([k])=>String(row[k]||'').toLowerCase().includes(query)));
    const showFacet=(key,label)=>{
      facets.replaceChildren();facets.hidden=false;
      const title=node('h3','Filter '+label),input=node('input');input.type='search';input.placeholder='Find values';input.setAttribute('aria-label','Find filter values');
      const list=node('div','','account-dashboard-facet-options');
      const values=[...new Set(items.filter(row=>matches(row,key)).map(row=>String(row[key]||'')))].sort();
      const selected=new Set(filters.get(key)||values);
      const allLabel=node('label',' Select all matching values','role-check'),all=node('input');all.type='checkbox';allLabel.prepend(all);
      let shown=[];
      const render=()=>{
        shown=values.filter(v=>v.toLowerCase().includes(input.value.trim().toLowerCase()));
        list.replaceChildren();
        for(const v of shown){const check=node('input');check.type='checkbox';check.checked=selected.has(v);
          const label=node('label','','role-check');label.append(check,v||'(Blank)');
          check.onchange=()=>{check.checked?selected.add(v):selected.delete(v);all.checked=shown.every(x=>selected.has(x));all.indeterminate=shown.some(x=>selected.has(x))&&!all.checked;};list.append(label);}
        all.checked=shown.length>0&&shown.every(x=>selected.has(x));all.indeterminate=shown.some(x=>selected.has(x))&&!all.checked;
      };
      input.oninput=render;all.onchange=()=>{for(const v of shown)all.checked?selected.add(v):selected.delete(v);render();};
      const apply=node('button','Apply filter','button primary'),clear=node('button','Clear this filter','button'),cancel=node('button','Cancel','button');
      const actions=node('div','','actions');actions.append(apply,clear,cancel);
      apply.onclick=()=>{filters.set(key,selected);facets.hidden=true;draw();};
      clear.onclick=()=>{filters.delete(key);facets.hidden=true;draw();};
      cancel.onclick=()=>facets.hidden=true;
      facets.append(title,input,allLabel,list,actions);render();input.focus();
    };
    function draw(){
      const rows=items.filter(row=>matches(row));
      table.replaceChildren();const head=table.createTHead().insertRow();
      for(const [key,label] of columns){const th=node('th'),button=node('button',label+(filters.has(key)?' ✓':' ▾'),'button');button.type='button';button.onclick=()=>showFacet(key,label);th.append(button);head.append(th);}
      const tbody=table.createTBody();
      for(const item of rows){const tr=tbody.insertRow();for(const [key] of columns)tr.insertCell().textContent=String(item[key]||'—');}
      status.textContent=rows.length+' of '+items.length+' indicator definitions · No unapproved donor actuals shown.';
    }
    search.oninput=()=>{query=search.value.trim().toLowerCase();draw();};
    reset.onclick=()=>{filters.clear();query='';search.value='';facets.hidden=true;draw();};draw();
  }).catch(error=>{
    if(session===operator&&seq===donorCoverageSequence&&!handleExpired(error))status.textContent='Indicator coverage unavailable. Confirm that the newest Apps Script is deployed and that you have reporting access.';
  });
}
const donorQualityButton=node('button','Donor reporting coverage','button');
donorQualityButton.type='button';
donorQualityButton.onclick=()=>openDonorReportingCoverage(byId('report-tab').value);
byId('quality-filters')?.append(donorQualityButton);
