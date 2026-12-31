'use strict';

const trainingTableFilters = (() => {
 const selections=new Map(), sources=new Map();
 const get=id=>document.getElementById(id);
 const create=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
 const collator=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});
 const normalize=text=>text.normalize('NFKD').replace(/(\p{Script=Latin})\p{M}+/gu,'$1').normalize('NFC').toLowerCase();
 const label=value=>value||'(Blank)';
 const values=(row,read)=>[].concat(read(row)??'').map(String);
 const tables={
  records:[
   ['Form number',r=>r.form],['Training',r=>r.topic],
   ['Participant',r=>r.name+' · '+r.type],['Verification',r=>r.verification],['Attendance',r=>r.attendance]
  ],
  historyRows:[
   ['Participant',r=>r.person.name],['Designation',r=>r.person.role],
   ['Trainings attended',r=>r.trainings.size],['Training titles',r=>[...r.trainings.values()]]
  ]
 };
 function open(table,index,trigger,update){
  const panel=get('training-column-filter'),search=get('training-facet-search'),list=get('training-facet-options');
  if(panel.matches(':popover-open')){
   if(panel.trigger===trigger){panel.hidePopover();return;}
   panel.hidePopover();
  }
  panel.trigger=trigger;
  const [heading,read]=tables[table][index],key=table+index;
  const previous=selections.get(key);
  const options=[...new Set([...(sources.get(table)||[]).flatMap(row=>values(row,read)),...(previous||[])])].sort(collator.compare);
  const selected=new Set(previous||options), all=get('training-facet-all');
  const paint=()=>{
   const term=normalize(search.value.trim());
   const matches=options.filter(value=>normalize(label(value)).includes(term));
   const boxes=[];
   const sync=()=>{
    const count=matches.filter(value=>selected.has(value)).length;
    all.checked=matches.length>0&&count===matches.length;
    all.indeterminate=count>0&&count<matches.length;
    for(const [value,box] of boxes)box.checked=selected.has(value);
   };
   list.replaceChildren(...matches.map(value=>{
    const item=create('label',''),box=create('input','');
    box.type='checkbox';boxes.push([value,box]);
    box.onchange=()=>{if(box.checked)selected.add(value);else selected.delete(value);sync();};
    item.append(box,create('span',label(value)));return item;
   }));
   if(!matches.length)list.append(create('p','No matching options.'));
   all.disabled=!matches.length;
   get('training-facet-all-label').textContent=term?'Select all matches':'Select all';
   all.onchange=()=>{
    for(const value of matches){if(all.checked)selected.add(value);else selected.delete(value);}
    sync();
   };
   sync();
  };
  get('training-facet-title').textContent=heading;
  search.value='';search.oninput=paint;
  get('training-facet-form').onsubmit=event=>{
   event.preventDefault();
   if(options.every(value=>selected.has(value)))selections.delete(key);
   else selections.set(key,selected);
   panel.hidePopover();
   update();
   trigger.focus({preventScroll:true});
  };
  get('training-facet-cancel').onclick=()=>{panel.hidePopover();trigger.focus({preventScroll:true});};
  paint();
  const rect=trigger.getBoundingClientRect(), width=Math.min(innerWidth-16,360);
  panel.style.left=Math.max(8,Math.min(rect.left,innerWidth-width-8))+'px';
  panel.showPopover();
  const height=panel.offsetHeight;
  panel.style.top=Math.max(8,Math.min(rect.bottom+4,innerHeight-height-8))+'px';
  if(rect.top>=height+12&&rect.bottom+height>innerHeight)panel.style.top=(rect.top-height-4)+'px';
  search.focus({preventScroll:true});
 }
 function mount(update){
  for(const [table,columns] of Object.entries(tables)){
   const headers=get(table).closest('table').tHead.rows[0].cells;
   columns.forEach(([heading],index)=>{
    const trigger=create('button',heading);
    trigger.type='button';trigger.className='training-facet-button';
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.onclick=()=>open(table,index,trigger,update);
    headers[index].scope='col';
    headers[index].replaceChildren(trigger);
   });
  }
 }
 function apply(table,rows){
  sources.set(table,rows);
  const headers=get(table).closest('table').tHead.rows[0].cells;
  const active=tables[table].flatMap(([heading,read],index)=>{
   const selection=selections.get(table+index),button=headers[index].firstElementChild;
   button.textContent=heading+(selection?' · '+(selection.size||'None'):'');
   button.classList.toggle('is-filtered',Boolean(selection));
   return selection?[[read,selection]]:[];
  });
  return rows.filter(row=>active.every(([read,selection])=>values(row,read).some(value=>selection.has(value))));
 }
 return {mount,apply,clear:()=>selections.clear()};
})();
