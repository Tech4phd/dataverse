'use strict';

function connectChoiceSearch({search,select,status,results,options}){
 function refresh(){
  const terms=search.value.normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches=terms.length?options.filter(option=>terms.every(term=>option.label.normalize('NFKC').toLowerCase().includes(term))):[];
  results.replaceChildren(...matches.map(option=>{
   const button=document.createElement('button');
   button.textContent=option.label;
   button.type='button';
   button.onclick=()=>{
    select.value=option.value;
    search.value='';
    refresh();
    select.dispatchEvent(new Event('input',{bubbles:true}));
    select.dispatchEvent(new Event('change',{bubbles:true}));
    select.focus();
   };
   return button;
  }));
  results.hidden=!matches.length;
  status.textContent=terms.length?(matches.length?matches.length+(matches.length===1?' match':' matches'):'No matches.'):'';
  status.hidden=!terms.length;
 }
 function clearSearch(){
  search.value='';
  refresh();
 }
 search.addEventListener('input',refresh);
 search.addEventListener('keydown',event=>{
  if(event.isComposing)return;
  if(event.key==='ArrowDown'||event.key==='Enter'){
   event.preventDefault();
   (results.firstElementChild||select).focus();
  }
  if(event.key==='Escape'&&search.value){
   event.preventDefault();
   event.stopPropagation();
   clearSearch();
  }
 });
 results.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
   event.preventDefault();
   event.stopPropagation();
   clearSearch();
   search.focus();
  }else if(event.key==='ArrowDown'||event.key==='ArrowUp'){
   event.preventDefault();
   const next=event.key==='ArrowDown'?event.target.nextElementSibling||select:event.target.previousElementSibling||search;
   next.focus();
  }
 });
 select.addEventListener('change',clearSearch);
 refresh();
}
