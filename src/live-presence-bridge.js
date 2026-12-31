// Same-origin staff directory / authenticated Photo Archive presence only.
// Public/participant invitations and independent photo logins are never tracked.
(()=>{
  const path=location.pathname;
  const area=/\/staff\/(?:index\.html)?$/.test(path)?'staff':/\/photo-archive\/(?:index\.html)?$/.test(path)?'photo':'';
  if(!area||window.parent!==window)return;
  let last=Date.now(),busy=false,lastSent=0,endpoint='';
  const touch=()=>{last=Date.now();};
  document.addEventListener('focusin',touch,true);
  document.addEventListener('input',touch,true);
  document.addEventListener('pointerdown',touch,true);
  function authenticated() {
    let main;
    try { main=JSON.parse(sessionStorage.getItem('phd.dataverse.staff-session')||'null'); }catch{return null;}
    if(!main||main.expires<=Date.now()||!/^[-\w]{43}$/.test(main.token||'')||!main.userId)return null;
    if(!document.getElementById('workspace')||document.getElementById('workspace').hidden)return null;
    if(area==='staff') {
      if(typeof account==='undefined'||account?.token!==main.token)return null;
    } else if(typeof session==='undefined'||session?.role!=='admin'||session.user!==main.userId) return null;
    return main;
  }
  async function pulse(){
    const auth=authenticated(), now=Date.now();
    if(!auth||busy||document.hidden||now-lastSent<12000)return;
    busy=true;lastSent=now;
    try {
      if(!endpoint) {
        const config=await fetch('../deployment.json',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():null);
        if(!/^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?(?:macros\/)?s\/[\w-]+\/exec$/.test(config?.appsScriptUrl||''))return;
        endpoint=config.appsScriptUrl;
      }
      if(authenticated()?.token!==auth.token)return;
      await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},credentials:'omit',cache:'no-store',
        referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000),
        body:JSON.stringify({action:'livePresence',args:[auth.token,{area,activity:now-last<30000?'working':'idle'}]})});
    }catch{}finally{busy=false;}
  }
  setInterval(pulse,15000);setTimeout(pulse,3000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){touch();pulse();}});
})();
