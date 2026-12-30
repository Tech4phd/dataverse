function formEntrance(gate,button,onEnter,{escapeToEnter=true}={}) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  function dismiss(){
    clearTimeout(timer);
    gate.classList.remove('opening');
    if(gate.open)gate.close();
  }
  function accept(){
    if(button.disabled||gate.classList.contains('opening'))return;
    gate.classList.add('opening');
    const finish=()=>{dismiss();onEnter(reduced);};
    if(reduced.matches)finish();
    else timer=setTimeout(finish,1220);
  }
  button.addEventListener('click',accept);
  gate.addEventListener('cancel',event=>{
    event.preventDefault();
    if(escapeToEnter)accept();else dismiss();
  });
  return {show(title){
    dismiss();
    button.textContent=title;
    gate.setAttribute('aria-label',title+' entrance');
    if(typeof gate.showModal==='function')gate.showModal();
    else onEnter(reduced);
  },dismiss};
}

async function typeFormDescription(lines, reduced, signal) {
  if(reduced.matches||signal?.aborted)return;
  const descriptions=lines.map(node=>({node,text:node.textContent}));
  const restore=()=>{
    for(const {node,text} of descriptions){
      node.textContent=text;
      node.classList.remove('type-cursor');
    }
  };
  for(const {node} of descriptions)node.textContent='';
  signal?.addEventListener('abort',restore,{once:true});
  for(const [index,{node,text}] of descriptions.entries()){
    if(reduced.matches||signal?.aborted)break;
    const letters=Array.from(text);
    const delay=Math.min(index===0?32:27,2400/Math.max(letters.length,1));
    node.classList.add('type-cursor');
    await new Promise(resolve=>{
      let start;
      function tick(time){
        if(signal?.aborted||reduced.matches){resolve();return;}
        start??=time;
        const length=Math.min(letters.length,Math.floor((time-start)/delay)+1);
        node.textContent=letters.slice(0,length).join('');
        if(length===letters.length)resolve();
        else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    node.classList.remove('type-cursor');
  }
  signal?.removeEventListener('abort',restore);
  if(!signal?.aborted)restore();
}
