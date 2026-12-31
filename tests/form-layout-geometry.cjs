module.exports=(scope,strict=true)=>{
  const root=document.querySelector(scope);
  if(!root)return ['missing '+scope];
  const bounds=new Map(), styles=new Map(), clips=new Map();
  const box=e=>{if(!bounds.has(e))bounds.set(e,e.getBoundingClientRect());return bounds.get(e);};
  const styleOf=e=>{if(!styles.has(e))styles.set(e,getComputedStyle(e));return styles.get(e);};
  // Scroll regions deliberately clip off-screen rows. Compare only their
  // actually exposed geometry; do not confuse clipped rows with overlap.
  const clipped=e=>{
    if(clips.has(e))return clips.get(e);
    const r=box(e), b={left:r.left,right:r.right,top:r.top,bottom:r.bottom};
    for(let a=e.parentElement;a&&a!==document.body&&a!==document.documentElement;a=a.parentElement){
      const style=styleOf(a);
      const x=/auto|scroll|hidden|clip/.test(style.overflowX), y=/auto|scroll|hidden|clip/.test(style.overflowY);
      if(!x&&!y)continue;
      const ar=box(a);
      if(x){b.left=Math.max(b.left,ar.left+a.clientLeft);b.right=Math.min(b.right,ar.left+a.clientLeft+a.clientWidth);}
      if(y){b.top=Math.max(b.top,ar.top+a.clientTop);b.bottom=Math.min(b.bottom,ar.top+a.clientTop+a.clientHeight);}
    }
    clips.set(e,b);return b;
  };
  const visible=e=>{
    const closed=e.closest('details:not([open])');
    if(closed&&!closed.querySelector(':scope > summary')?.contains(e))return false;
    const r=clipped(e);return e.getClientRects().length&&r.right>r.left&&r.bottom>r.top&&styleOf(e).visibility!=='hidden';
  };
  const items=[...root.querySelectorAll('.field, label, button, input:not([type=hidden]), select, textarea, .writing-assist, legend, .whz-score, .clinical-location-heading,#form-title')].filter(visible);
  const issues=[], id=e=>e.id||e.getAttribute('for')||e.getAttribute('name')||e.className||e.tagName+(e.matches('label,legend,button')?' '+e.textContent.trim().slice(0,45):'');
  // Check field wrappers against each other; compare interactive controls & labels.
  // A wrapper containing a control is deliberate, as is the spelling underline overlay.
  const tolerance=1;
  const fieldRects=items.filter(e=>e.matches('.field')).map(e=>[e,clipped(e)]);
  const controlRects=items.filter(e=>e.matches('label,button,input,select,textarea,legend,.whz-score,#form-title')).map(e=>[e,clipped(e)]);
  const intersects=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>tolerance&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>tolerance;
  const testPairs=list=>{
    for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
      const [a,ar]=list[i],[b,br]=list[j];
      if(a.contains(b)||b.contains(a)||!intersects(ar,br))continue;
      issues.push('overlap '+id(a)+' | '+id(b));
    }
  };
  testPairs(fieldRects);testPairs(controlRects);
  const right=document.documentElement.clientWidth;
  if(document.documentElement.scrollWidth>right+tolerance)issues.push('page overflow '+document.documentElement.scrollWidth+' vs '+right);
  for(const el of items){
    const r=box(el), inScroll=el.closest('.entry-scroll,.tableWrap,.option-results,.camp-matches,.writing-grammar,.registration-table,.scroll,.role-registers,#bulk-fields');
    if(!inScroll&&(r.left< -tolerance||r.right>right+tolerance))issues.push('outside viewport '+id(el)+' '+Math.round(r.left)+'..'+Math.round(r.right)+' of '+right);
    if(el.matches('label,legend,button,.clinical-location-heading,#form-title')&&el.scrollWidth>el.clientWidth+tolerance&&!inScroll)issues.push('clipped text '+id(el)+' '+el.scrollWidth+' vs '+el.clientWidth);
    const field=el.closest('.field');
    if(field&&field!==el&&!inScroll){const f=box(field);if(r.left<f.left-tolerance||r.right>f.right+tolerance)issues.push('outside own field '+id(el));}
  }
  return [...new Set(issues)];
};
