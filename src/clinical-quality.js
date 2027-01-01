const qualityDialog=byId('clinical-dashboard');
let qualitySequence=0;
let reportCsv=[];
const qualityColumns={
  visits:'Saved register rows',unique:'Distinct valid IDs',newVisits:'New',follow:'Follow-up',missing:'Missing',flags:'Flags',
  pending:'Pending',errors:'Errors',conflicts:'ID conflicts',duplicates:'Duplicates',review:'Review',checked:'Checked',firstErrors:'Initial errors',rate:'Initial error %'
};

function clearClinicalQuality() {
  qualitySequence++;
  qualityDialog.close();
  byId('open-quality').hidden=true;
  byId('quality-report').replaceChildren();
  byId('report-tab').replaceChildren();
  byId('quality-message').textContent='';
  reportCsv=[];
}

function qualityCells(row) {
  const rate=row.checked ? (100*row.firstErrors/row.checked).toFixed(1)+'%' : '—';
  return Object.keys(qualityColumns).map(k=>String(k==='rate'?rate:row[k]));
}

function qualityBreakdown(label,rows,open=false) {
  const detail=node('details');
  detail.open=open;
  detail.append(node('summary',label+' · '+rows.length));
  const wrap=node('div','','entry-scroll');
  wrap.tabIndex=0;
  const table=node('table');
  const head=table.createTHead().insertRow();
  const headers=[label,...Object.values(qualityColumns)];
  reportCsv.push(headers);
  for (const title of headers) head.append(node('th',title));
  const body=table.createTBody();
  for (const row of rows) {
    const tr=body.insertRow(), values=[label==='Register'?dataverseRegisterDisplay(row.name):row.name,...qualityCells(row)];
    reportCsv.push(values);
    for (const value of values) tr.insertCell().textContent=value;
  }
  reportCsv.push([]);
  wrap.append(table);
  detail.append(wrap);
  return detail;
}

async function loadQuality(rebuild=false) {
  const session=operator,sequence=++qualitySequence;
  const message=byId('quality-message'),report=byId('quality-report');
  const filters={tab:byId('report-tab').value,from:byId('report-from').value,to:byId('report-to').value,
    interval:byId('report-interval').value,rebuild};
  report.replaceChildren();
  reportCsv=[];
  byId('quality-export').disabled=true;
  if (!clinicalEntryReady) { message.textContent='Update the Dataverse Apps Script to enable clinical reporting.'; return; }
  if (!validDate(filters.from)||!validDate(filters.to)||filters.from>filters.to) {
    message.textContent='Choose a valid reporting period.'; return;
  }
  message.textContent='Checking the registers you can read…';
  try {
    const data=await callBackend('clinicalQuality',session.token,filters);
    if (operator!==session || sequence!==qualitySequence || !qualityDialog.open) return;
    const stats=node('div','','entry-stats');
    const details=node('div','','quality-counts');
    for (const [key,label] of Object.entries(qualityColumns)) {
      if (['checked','firstErrors','rate'].includes(key)) continue;
      const stat=node('div','','entry-stat '+key);
      stat.append(node('strong',String(data.totals[key])),node('span',label));
      if (['visits','unique','newVisits','follow','pending','flags'].includes(key)) stats.append(stat);
      else details.append(stat);
    }
    reportCsv.push(['From','To','Register'],[filters.from,filters.to,filters.tab?dataverseRegisterDisplay(filters.tab):'All permitted registers'],[],
      ['Summary',...Object.values(qualityColumns)],['Total',...qualityCells(data.totals)],[]);
    report.append(stats,details,qualityBreakdown('Register',data.registers,true),
      qualityBreakdown({day:'Day',week:'Week starting',month:'Month'}[filters.interval],data.periods),
      qualityBreakdown('Operator',data.operators));
    message.textContent=(data.totals.visits||data.totals.pending?'':'No saved register rows or pending checks in this period. ')+
      'Saved register rows by service date · Pending by last check date.'+
      (data.undated?' '+data.undated+' undated records excluded from this date range.':'');
    byId('quality-export').disabled=false;
  } catch(error) {
    if (operator===session && sequence===qualitySequence && !handleExpired(error)) message.textContent=error.message;
  }
}

byId('open-quality').onclick=()=>{
  const today=clinicalToday();
  byId('report-from').value=today.slice(0,8)+'01';
  byId('report-to').value=today;
  const select=byId('report-tab');
  select.replaceChildren(new Option('All registers',''));
  for (const r of [...schema.registers].sort((a,b)=>dataverseRegisterOrder(a.tab,b.tab))) if (['own','all'].includes(operator.permissions[r.tab]?.read)) select.add(new Option(dataverseRegisterTitle(r),r.tab));
  byId('quality-rebuild').hidden=!operator.canManageRecords;
  qualityDialog.showModal();
  loadQuality();
};
byId('quality-filters').onsubmit=event=>{event.preventDefault();loadQuality();};
byId('quality-filters').onchange=()=>{
  qualitySequence++;
  byId('quality-report').replaceChildren();
  byId('quality-export').disabled=true;
  byId('quality-message').textContent='Select Refresh to apply filters.';
};
byId('quality-rebuild').onclick=()=>loadQuality(true);
byId('quality-export').onclick=()=>{
  const csv=reportCsv.map(row=>row.map(value=>{
    const safe=String(value).replace(/^\s*[=+\-@]/,"'$&");
    return '"'+safe.replaceAll('"','""')+'"';
  }).join(',')).join('\r\n');
  const link=node('a');
  link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8;'}));
  link.download='Clinical-quality-'+clinicalToday()+'.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
