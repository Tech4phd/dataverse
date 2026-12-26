function formEntrance(gate,button,onEnter) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  function dismiss(){
    clearTimeout(timer);
    gate.classList.remove('opening');
    if(gate.open)gate.close();
  }
  function accept(){
    if(gate.classList.contains('opening'))return;
    gate.classList.add('opening');
    const finish=()=>{dismiss();onEnter(reduced);};
    if(reduced.matches)finish();
    else timer=setTimeout(finish,1220);
  }
  button.addEventListener('click',accept);
  gate.addEventListener('cancel',event=>{event.preventDefault();accept();});
  return {show(title){
    dismiss();
    button.textContent=title;
    gate.setAttribute('aria-label',title+' entrance');
    if(typeof gate.showModal==='function')gate.showModal();
    else onEnter(reduced);
  },dismiss};
}

async function typeFormDescription(lines, reduced, signal) {
  const copies = lines.map(source => {
    const wrap = document.createElement('span');
    wrap.className = 'type-line';
    source.before(wrap);
    source.classList.add('type-source');
    const copy = document.createElement(source.tagName.toLowerCase());
    copy.setAttribute('aria-hidden', 'true');
    wrap.append(source, copy);
    return { wrap, source, copy };
  });
  const restore=()=>{
    for(const {wrap,source} of copies){
      source.classList.remove('type-source');
      if(wrap.contains(source))wrap.replaceWith(source);
    }
  };
  signal?.addEventListener('abort',restore,{once:true});
  for (const [index, { source, copy }] of copies.entries()) {
    if (reduced.matches||signal?.aborted) break;
    const content = source.textContent;
    copy.classList.add('type-cursor');
    await new Promise(resolve => {
      let start;
      function tick(time) {
        start ??= time;
        const length = reduced.matches||signal?.aborted ? content.length : Math.floor((time - start) / Math.min(index === 0 ? 32 : 27, 2400 / Math.max(content.length, 1))) + 1;
        copy.textContent = content.slice(0, length);
        if (length >= content.length) resolve();
        else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    copy.classList.remove('type-cursor');
  }
  signal?.removeEventListener('abort',restore);
  if(!signal?.aborted)restore();
}

