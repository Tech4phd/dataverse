'use strict';

function connectChoiceSearch({search,select,status,results,options,consumeEnter=false}){
 function refresh(){
  const terms=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches=terms.length?options.filter(option=>terms.every(term=>option.label.toLowerCase().includes(term))):[];
  results.replaceChildren(...matches.map(option=>{
   const button=document.createElement('button');
   button.textContent=option.label;
   button.type='button';
   button.onclick=()=>{
    select.value=option.value;
    search.value='';
    refresh();
    select.dispatchEvent(new Event('input',{bubbles:true}));
    select.focus();
   };
   return button;
  }));
  results.hidden=!matches.length;
  status.textContent=terms.length?(matches.length?matches.length+' matches':'No matches.'):'';
  status.hidden=!terms.length;
 }
 search.addEventListener('input',refresh);
 search.addEventListener('keydown',event=>{
  if(event.isComposing)return;
  if(event.key==='Enter'&&consumeEnter)event.preventDefault();
  if(results.hidden)return;
  if(event.key==='ArrowDown'||event.key==='Enter'){
   event.preventDefault();
   results.firstElementChild?.focus();
  }
  if(event.key==='Escape'){
   event.stopPropagation();
   results.hidden=true;
   status.hidden=true;
  }
 });
 results.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
   event.stopPropagation();
   results.hidden=true;
   status.hidden=true;
   search.focus();
  }else if(event.key==='ArrowDown'||event.key==='ArrowUp'){
   event.preventDefault();
   const next=event.key==='ArrowDown'?event.target.nextElementSibling||select:event.target.previousElementSibling||search;
   next.focus();
  }
 });
 select.addEventListener('change',()=>{search.value='';refresh();});
 refresh();
}
