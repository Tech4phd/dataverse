'use strict';
const staffNameMatches = new Map();
const lookupText = value => String(value).normalize('NFC').toLowerCase()
 .replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
// Refine results already returned for this invitation without loading the roster.
const nameLookupText = value => String(value).toLowerCase()
 .replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
function cachedNameLookup(type,query,cache=staffNameMatches){
 const prefix=type+'|',text=nameLookupText(query);
 if(text.length<2||query.length>100)return null;
 const exact=cache.get(prefix+text);
 if(exact)return {items:exact,complete:true};
 const terms=text.split(' ');
 let preview=null;
 for(const [key,items] of cache){
  if(!key.startsWith(prefix)||!key.slice(prefix.length).split(' ')
      .every(previous=>terms.some(term=>term.includes(previous))))continue;
  const filtered=items.filter(item=>terms.every(term=>nameLookupText(item.name).includes(term)));
  // An empty narrowed result can still have matches in the fallback directory.
  if(filtered.length&&items.length<8)return {items:filtered,complete:true};
  if(filtered.length>(preview?.items.length||0))preview={items:filtered,complete:false};
 }
 return preview;
}

function searchableField(field,label,{input,choice,status,customLabel,custom,other,suggestions,
 lookup,canSearch,cacheLookup,onSelect=()=>{},onClear=()=>{},reportError=()=>{},isRequired=()=>true}){
 let timer,sequence=0,matches=[];
 const term=v=>typeof expandDataverseAbbreviations==='function'?expandDataverseAbbreviations(v):v;
 const optionLabel=item=>field==='name'?[item.name,term(item.role),term(item.posting)].filter(Boolean).join(' · '):field==='role'?term(item):item;
 function hideSuggestions(){
  suggestions.hidden=true;
  suggestions.replaceChildren();
 }
 function render(items,selected='',showMatches=false){
  matches=items;
  choice.replaceChildren(new Option('Select '+label,''),...items.map((item,i)=>new Option(optionLabel(item),String(i))),
   new Option('Other','other'));
  choice.value=selected;
  hideSuggestions();
  if(!showMatches||selected||!items.length)return;
  for(const [i,item] of items.entries()){
   const button=component('button',optionLabel(item));button.type='button';
   button.onclick=()=>{choose(String(i));choice.focus();};
   suggestions.append(button);
  }
  suggestions.hidden=false;
 }
 function setCustom(enabled){
  customLabel.hidden=!enabled;custom.required=enabled&&isRequired();
  if(!enabled)custom.value='';
 }
 function message(text,noMatches=false){
  status.textContent=text;status.hidden=!text;other.hidden=!noMatches;
 }
 const reset=()=>{
  ++sequence;clearTimeout(timer);input.value='';render([]);setCustom(false);message('');
 };
 choice.onchange=()=>{
  const selected=choice.value;
  if(selected){
   ++sequence;clearTimeout(timer);hideSuggestions();message('');
   if(selected!=='other')input.value=field==='name'?matches[Number(selected)].name:matches[Number(selected)];
  }
  setCustom(selected==='other');
  onSelect(selected&&selected!=='other'?matches[Number(selected)]:null);
  if(selected==='other')custom.focus();
 };
 function choose(value){
  choice.value=value;
  choice.dispatchEvent(new Event('change',{bubbles:true}));
 }
 other.onclick=()=>choose('other');
 input.oninput=()=>{
  onClear();
  const query=input.value.trim();
  const request=++sequence;
  clearTimeout(timer);render([]);setCustom(false);message('');
  if(!canSearch()||!query)return;
  if(query.length<2){message('Type at least two characters to search.');return;}
  function showMatches(items){
   render(items,'',true);
   message(items.length?items.length+' matches. Select a suggestion or use the dropdown.':'No matches. Choose Other to enter the exact '+label+'.',!items.length);
  }
  const cached=cacheLookup?.(query);
  if(cached?.complete){showMatches(cached.items);return;}
  if(cached)render(cached.items,'',true);
  message(cached?'Searching for more matches…':'Searching…');
  timer=setTimeout(async()=>{
   try{
    const items=await lookup(query);
    if(request!==sequence||!canSearch())return;
    showMatches(items);
   }catch(error){if(request===sequence){message('Search unavailable. You can choose Other.');reportError(error);}}
  },field==='role'?0:90);
 };
 function dismiss(e){
  e.preventDefault();
  e.stopPropagation();
  ++sequence;
  clearTimeout(timer);
  hideSuggestions();
  message('');
  input.focus();
 }
 input.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='ArrowDown'||e.key==='Enter'){e.preventDefault();(suggestions.querySelector('button')||choice).focus();}
  if(e.key==='Escape'&&(!suggestions.hidden||!status.hidden))dismiss(e);
 };
 suggestions.onkeydown=e=>{
  if(e.key==='Escape')dismiss(e);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();
   const target=e.key==='ArrowDown'?e.target.nextElementSibling||choice:e.target.previousElementSibling||input;
   target.focus();
  }
 };
 function selectDesignation(role){
  reset();
  if(role){input.value=role;render([role],'0');}
 }
 function value(){
  if(choice.value==='other')return custom.value.trim();
  if(!choice.value)return '';
  const item=matches[Number(choice.value)];
  return field==='name'?item?.name||'':item||'';
 }
 reset();
 return {reset,selectDesignation,value};
}

function renderQr(canvas,url){
 const qr=qrcode(0,'M');
 qr.addData(url);qr.make();
 const size=qr.getModuleCount(), scale=10, quiet=4;
 canvas.width=canvas.height=(size+2*quiet)*scale;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
 for(let row=0;row<size;row++)for(let col=0;col<size;col++)if(qr.isDark(row,col))ctx.fillRect((col+quiet)*scale,(row+quiet)*scale,scale,scale);
 return canvas.toDataURL('image/png');
}
