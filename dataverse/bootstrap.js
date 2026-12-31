'use strict';

(async script => {
  const status = document.getElementById('dataverse-loading');
  try {
    // Fetch deployment configuration and public capabilities in parallel with
    // the HTML views and the preloaded application. No credentials are sent.
    window.dataverseBootConfig=fetch('deployment.json',{cache:'no-store',signal:AbortSignal.timeout(5000)})
      .then(r=>r.ok?r.json():null).catch(()=>null);
    window.dataverseBootStatus=window.dataverseBootConfig.then(async config=>{
      const url=config?.appsScriptUrl;
      if(typeof url!=='string'||!/^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?(?:macros\/)?s\/[\w-]+\/exec$/.test(url))return null;
      try{
        const r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',body:JSON.stringify({action:'status',args:[]}),signal:AbortSignal.timeout(30000)});
        if(!r.ok)throw Error('Dataverse is unavailable.');const response=await r.json();
        if(response.ok!==true)throw Error(response.error||'Dataverse is unavailable.');
        return {url,data:response.data};
      }catch(e){return {url,error:e.message||'Dataverse is unavailable.'};}
    });
    const slots = Array.from(document.querySelectorAll('template[data-view]'));
    const views = await Promise.all(slots.map(async slot => {
      const response = await fetch(slot.dataset.view, {
        mode: 'same-origin', redirect: 'error', signal: AbortSignal.timeout(15000)
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
        throw new Error('Dataverse view unavailable.');
      }
      const view = document.createElement('template');
      view.innerHTML = await response.text();
      return view.content;
    }));
    slots.forEach((slot, index) => slot.replaceWith(views[index]));
    try {
      const cached=JSON.parse(sessionStorage.getItem('phd.dataverse.staff-session')||'null');
      if(cached?.token&&cached.expires>Date.now()){
        document.getElementById('landing').setAttribute('data-restoring','');
        document.getElementById('login-status').textContent='Restoring your workspace…';
      }
    } catch {}
    await new Promise((resolve, reject) => {
      const application = document.createElement('script');
      application.src = script.dataset.application;
      const finish = error => {
        window.removeEventListener('error', onExecutionError);
        clearTimeout(timeout);
        application.onload = null;
        application.onerror = null;
        if (error) reject(error);
        else resolve();
      };
      const onExecutionError = event => {
        if (event.filename === application.src) finish(new Error('Dataverse initialization failed.'));
      };
      const timeout = setTimeout(() => {
        application.remove();
        finish(new Error('Dataverse application timed out.'));
      }, 15000);
      window.addEventListener('error', onExecutionError);
      application.onload = () => finish();
      application.onerror = () => finish(new Error('Dataverse application unavailable.'));
      document.body.append(application);
    });
    document.getElementById('dataverse-shell').inert = false;
    status.remove();
  } catch {
    status.textContent = 'Dataverse could not load. Reload this page to try again.';
    status.setAttribute('role', 'alert');
  }
})(document.currentScript);
