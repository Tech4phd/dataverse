function dvQuality_(r){
 const q=r.quality,t=r.totals,items=[
  ['Required field completion',q.present,q.required],['Valid checked values',q.valid,q.checked],
  ['Submitted within 2 calendar days',q.onTime,q.timed],['Rows without flags',t.rows-t.flaggedRows,t.rows],
  ['Unique valid receipts',t.rows-t.unverifiedReceipts-t.duplicateReceipts,t.rows]
 ];
 const card=mdCard_('Quality checks','Calculated from filtered records. Missing denominators are excluded. Flags are a consistency proxy. Source accuracy requires review.');
 const available=items.filter(x=>x[2]>0);
 card.append(node('h4','Equal-weight operational score · '+(available.length?mdPercent_(available.reduce((s,[,a,b])=>s+a/b,0)/available.length):'—')));
 for(const [title,a,b] of items)card.append(node('p',title+' · '+a+' / '+b+' · '+(b?mdPercent_(a/b):'—'),'md-caption'));
 for(const k of r.indicators||[])card.append(node('h4',k.code+' · '+k.definition),node('p',k.metric+' · version '+k.version+' · '+k.actual+' / '+k.target+' · '+mdPercent_(k.actual/k.target)));
 return card;
}
function dvReview_(r,session,data,selection,current,reload){
 const host=node('details'),bar=node('div','','md-actions'),reason=node('input'),status=node('p'),out=node('div');
 host.append(node('summary','Administrator review / রেকর্ড সংশোধন'),bar,status,out);status.setAttribute('role','status');
 const cols=new Map(data.columns.map((c,i)=>[c.id,i])),fields=fieldsFor(r).filter(f=>f.type==='select'&&!f.fixed&&cols.has(f.id)&&schema.options[f.options]?.length);
 const field=mdSelect_(fields.map(f=>[f.id,f.displayLabel||f.label]),'serviceFacility'),value=node('select');
 function choices(){const f=fields.find(f=>f.id===field.value);value.replaceChildren(...(schema.options[f?.options]||[]).map(o=>new Option(o.label,o.value)));out.replaceChildren();}
 field.onchange=choices;choices();value.onchange=()=>out.replaceChildren();
 reason.maxLength=250;reason.placeholder='Reason without patient details';
 const rows=()=>data.records.filter(x=>selection.has(x.code+'|'+x.receipt));
 const invoke=(action,...args)=>callBackend(action,session.token,r.tab,...args);
 let busy=false;
 function action(label,run){return mdButton_(label,async()=>{
  if(busy||!current())return;busy=true;status.textContent='';
  try{await run();}catch(e){if(current()&&!handleExpired(e))status.textContent=e.message;}finally{busy=false;}
 },'button');}
 function rationale(){if(reason.value.trim().length<5)throw Error('Enter a reason of at least five characters.');return reason.value.trim();}
 async function scope(change,ids){
  const why=rationale();
  if(!ids.length||!confirm(change+' '+ids.length+' record(s) in dashboard reports? Clinical source history is retained.'))return;
  await invoke('dashboardReview',change,ids,why);if(current())reload();
 }
 bar.append(mdField_('Field',field),mdField_('New value',value),mdField_('Reason',reason),action('Preview correction',()=>{
  const selected=rows(),why=rationale(),id=field.value,v=value.value;
  if(!selected.length||selected.some(x=>!x.editable)||new Set(selected.map(x=>x.receipt)).size!==selected.length)throw Error('Select editable, distinct receipts.');
  out.replaceChildren();
  const changes=selected.map(x=>({receipt:x.receipt,revision:x.values[cols.get('lastEditRequest')],before:String(x.values[cols.get(id)]??''),field:id,value:v,reason:why})).filter(c=>c.before!==v);
  for(const c of changes)out.append(node('p',c.receipt+' · '+id+' · '+c.before+' → '+v));
  if(!changes.length)throw Error('No changes.');
  out.append(action('Apply previewed changes',async()=>{
   const latest=rows();
   if(latest.length!==selected.length||latest.some((x,i)=>x!==selected[i])||reason.value.trim()!==why||field.value!==id||value.value!==v){
    out.replaceChildren();throw Error('Selection or reason changed. Preview again before saving.');
   }
   if(!confirm('Save '+changes.length+' individual corrections? Earlier saves remain if a later row fails.'))return;
   let n=0;out.replaceChildren();
   for(const c of changes){
    if(!current())return;status.textContent=n+' saved. Processing '+c.receipt;
    const result=await invoke('dashboardCorrect',c);
    if(!result?.ok){status.textContent=n+' saved. Stopped at '+c.receipt+' · '+(result?.error||'Check this row in the register.');return;}n++;
   }
   if(current())reload();
  }));
 }),action('Exclude selected',()=>scope('exclude',rows().map(r=>r.receipt))),action('Review excluded',async()=>{
  const ids=await invoke('dashboardReview','list');if(!current())return;out.replaceChildren(node('p',ids.length+' excluded from reporting'));
  for(const id of ids)out.append(action('Restore '+id,()=>scope('restore',[id])));
 }),action('Edit history',async()=>{
  if(rows().length!==1)throw Error('Select one record.');
  const h=await invoke('editRecordHistory',rows()[0].receipt);if(!current())return;out.replaceChildren(node('p',h.fields.length+' changed fields'));
  for(const f of h.fields)for(const c of f.changes)out.append(node('p',[f.label,c.at,c.editor,c.before+' → '+c.after,c.reason].join(' · ')));
 }));
 return host;
}

// Sorting uses one collator per sort and stable row order for equal keys.
function dvOrder_(rows,keys,descending,get=x=>x){
 const collator=new Intl.Collator('en',{numeric:true});
 return rows.sort((a,b)=>{
  for(const i of keys){
   const cmp=collator.compare(String(get(a)[i]??''),String(get(b)[i]??''));
   if(cmp)return descending?-cmp:cmp;
  }
  return 0;
 });
}
function dvSortedView_(columns,rows){
 closeMasterRecordFilter_();
 const dialog=node('dialog','','panel md-popup'),body=node('div','','md-record-scroll'),info=node('p');
 masterRecordsDialog=dialog;let start=0;
 const prev=mdButton_('Previous',()=>{start-=20;draw();}),next=mdButton_('Next',()=>{start+=20;draw();});
 function draw(){
  const table=node('table','','md-record-table'),head=table.createTHead().insertRow();
  for(const c of columns)head.append(node('th',c.label));
  const group=table.createTBody();
  for(const row of rows.slice(start,start+20)){
   const tr=group.insertRow();for(const value of row)tr.insertCell().textContent=String(value??'');
  }
  prev.disabled=!start;next.disabled=start+20>=rows.length;
  info.textContent=rows.length?(start+1)+' – '+Math.min(start+20,rows.length)+' / '+rows.length:'No matches';
  body.replaceChildren(table);
 }
 dialog.append(node('h2','Sorted results · read only'),info,prev,next,mdButton_('Close',()=>dialog.close()),body);
 dialog.onclose=()=>{dialog.remove();if(masterRecordsDialog===dialog)masterRecordsDialog=null;};
 document.body.append(dialog);draw();dialog.showModal();
}

function dvRuleEditor_(host,filters,rule,label,commit){
 const keys=dvLogicKeys_(filters.keys());
 if(!keys.length)return;
 const details=node('details'),input=node('input'),msg=node('p','','md-caption');
 msg.setAttribute('role','status');
 input.maxLength=256;input.value=rule?.text||keys.map((_,i)=>i+1).join(' AND ');
 details.append(node('summary','Advanced filters'+(rule?' · '+rule.text:'')),node('p',keys.map((k,i)=>(i+1)+' = '+label(k)).join(' · ')),
  node('p','Use each number. Example: (1 OR 2) AND NOT 3. Service and period always apply. Adding or removing a field resets the expression.','md-caption'),
  mdField_('Expression',input),mdButton_('Apply expression',()=>{
   const next={keys,text:input.value.trim()};
   try{dvLogic_(next,keys);}catch{msg.textContent='Check numbers, operators and parentheses.';return;}
   commit(next);
  }),mdButton_('Reset expression',()=>commit(null)),msg);
 host.append(details);
}

const dvCharts_=[['line','Line'],['bars','Bars'],['area','Area']];
function dvSettingsPanel_(session,key,input,current,refresh){
 const host=node('details'),tools=node('div','','md-actions'),status=node('p','','md-caption');
 host.append(node('summary','Dashboard settings'),tools,status);status.setAttribute('role','status');
 const call=request=>callBackend('dashboardSettings',session.token,key,request);
 async function edit(){
  if(!current())return;
  tools.replaceChildren();status.textContent='Loading…';
  try{
   const c=await call(null);if(!current())return;
   const type=mdSelect_(dvCharts_,c.chart),start=rdDate_(c.target?.from||input.from),end=rdDate_(c.target?.to||input.to),rows=node('input');
   rows.type='number';rows.min='1';rows.step='1';rows.placeholder='Optional';rows.value=c.target?.rows??'';
   status.textContent='Version '+c.version+(c.at?' · '+c.by+' · '+c.at:'')+' · One shared target. Leave blank to clear it.';
   async function save(restore){
    if(!current())return;
    const target=rows.value?{from:start.value,to:end.value,rows:Number(rows.value)}:null;
    if(!restore&&(rows.validity.badInput||target&&(!start.value||!end.value||start.value>end.value||!rows.checkValidity()))){status.textContent='Check dates and target.';return;}
    if(!confirm(restore?'Restore previous settings?':'Save shared settings for '+key+'?'))return;
    tools.replaceChildren();status.textContent='Saving…';
    try{
     const result=await call(restore?{version:c.version,restore:true}:{version:c.version,chart:type.value,target});
     if(!current())return;
     if(result.ok){refresh();return;}
     status.textContent='Settings changed. Reload before editing.';
    }catch(e){if(current()&&!handleExpired(e))status.textContent=e.message;}
    if(current())tools.append(mdButton_('Reload settings',edit));
   }
   tools.append(mdField_('Default chart',type),mdField_('From',start),mdField_('To',end),mdField_('Row target',rows),mdButton_('Save settings',()=>save(false)));
   if(c.previous)tools.append(mdButton_('Restore previous settings',()=>save(true)));
  }catch(e){if(current()&&!handleExpired(e)){status.textContent=e.message;tools.append(mdButton_('Reload settings',edit));}}
 }
 host.ontoggle=()=>{if(host.open&&!tools.childElementCount)edit();};
 return host;
}

// Construct a new, disclosure-limited view. Do not clone any dashboard content.
function dvPresentation_(report,current,live){
 const panel=node('dialog','','dv-projection'),header=node('div','','md-actions');
 panel.setAttribute('aria-label','Service volume by period');
 const exit=mdButton_('Close',()=>panel.close());
 header.append(node('strong',live?'PHD  /  DATAVERSE':'DEMO  /  SYNTHETIC'),exit);
 panel.append(header,node('h2','Service volume by period'),node('p',report.from+' – '+report.to+' · Filtered service rows · Counts below 10 omitted'));
 try{
  const {rows}=dvCoarseTrend_(report);
  const peak=rows.reduce((m,x)=>Math.max(m,x[2]),0);
  for(const [date,lo,hi] of rows){
   const row=node('div','','dv-band'),meter=node('progress');
   meter.max=peak;meter.value=hi;meter.setAttribute('aria-hidden','true');
   row.append(node('span',date),meter,node('strong',lo+' – '+hi));panel.append(row);
  }
 }catch{panel.append(node('p','No period has at least ten matching records.'));}
 panel.append(node('p','These ranges count service records. A person may have several records. Review before sharing.'));
 document.body.append(panel);panel.showModal();exit.focus();
 const timer=setInterval(()=>{if(!current())panel.close();},300);
 panel.onclose=()=>{clearInterval(timer);panel.remove();};
}
