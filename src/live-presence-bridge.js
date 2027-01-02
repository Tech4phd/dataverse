// Same-origin staff directory / authenticated central Photo Archive presence.
// Public invitations and independent Photo Archive logins are never renewed.
(()=>{
 const path=location.pathname,area=/\/staff\/(?:index\.html)?$/.test(path)?'staff':/\/photo-archive\/(?:index\.html)?$/.test(path)?'photo':'';
 if(!area||window.parent!==window)return;
 const key='phd.dataverse.staff-session',prefix='phd.dv.idle.',idle=900000,gap=45000;
 let last=Date.now(),busy=false,lastSent=0,endpoint='',renewBusy=false,renewSent=0,renewTimer=null,managed=null,idleTimer=null,leaving=false,channel=null;
 try{channel=new BroadcastChannel('phd-dataverse-idle-v1');}catch{}
 function read(){
  let s;try{s=JSON.parse(sessionStorage.getItem(key)||'null');}catch{return null;}
  if(!s||!/^[-\w]{43}$/.test(s.token||'')||!s.userId)return null;
  try{if(s.idleId){const v=JSON.parse(localStorage.getItem(prefix+s.idleId)||'null');if(v?.closed)return null;if(v?.policy===1&&Number.isFinite(v.expires)&&v.expires<=Date.now()+idle+5000)s.expires=Math.max(s.expires,v.expires);if(Number.isFinite(v?.at)&&v.at<=Date.now()+5000)s.lastActivity=Math.max(s.lastActivity||0,v.at);sessionStorage.setItem(key,JSON.stringify(s));}}catch{}
  return s;
 }
 function bound(s){
  if(!s||!document.getElementById('workspace')||document.getElementById('workspace').hidden)return false;
  if(area==='staff')return typeof account!=='undefined'&&account?.token===s.token;
  return typeof session!=='undefined'&&session?.role==='admin'&&session.user===s.userId;
 }
 function authenticated(){const s=read();return s&&s.expires>Date.now()&&bound(s)?s:null;}
 async function url(){
  if(endpoint)return endpoint;
  const config=await fetch('../deployment.json',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():null);
  if(!/^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?(?:macros\/)?s\/[\w-]+\/exec$/.test(config?.appsScriptUrl||''))throw Error('Session service unavailable');
  return endpoint=config.appsScriptUrl;
 }
 async function rpc(action,args,keepalive=false){
  const response=await fetch(await url(),{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000),keepalive,body:JSON.stringify({action,args})});
  const result=await response.json();if(!response.ok||result.ok!==true)throw Error(result.error||'Session service unavailable');return result.data;
 }
 function persist(s,shared=true){
  try{sessionStorage.setItem(key,JSON.stringify(s));if(shared&&s.idleId)localStorage.setItem(prefix+s.idleId,JSON.stringify({at:s.lastActivity,expires:s.expires,policy:s.idlePolicy}));}catch{}
  if(shared&&s.idleId)try{channel?.postMessage({id:s.idleId,at:s.lastActivity,expires:s.expires});}catch{}
 }
 function expire(s){
  if(leaving)return;leaving=true;clearTimeout(idleTimer);clearTimeout(renewTimer);
  if(s?.idleId){try{localStorage.setItem(prefix+s.idleId,JSON.stringify({closed:true,at:Date.now()}));}catch{}try{channel?.postMessage({id:s.idleId,closed:true,at:Date.now()});}catch{}}
  try{for(const k of [key,'phd.dataverse.draft-unlock-v1','phd.dataverse.navigation','phd.dataverse.navigation-session','phd.dataverse.staff-navigation','phd.photo-session-handoff','phd.photo-active-session','phd.photo-navigation'])sessionStorage.removeItem(k);}catch{}
  if(s?.token){rpc('logout',[s.token],true).catch(()=>{});}
  document.getElementById('workspace')?.setAttribute('hidden','');
  location.replace('../');
 }
 function check(){
  if(leaving)return null;
  let s=read();if(!managed&&s&&bound(s)&&(s.idlePolicy===1||s.idleId)){managed=s;s.draftBindingExpires=Number(s.draftBindingExpires||s.expires);s.idleId=s.idleId||crypto.randomUUID();s.lastActivity=Number.isFinite(s.lastActivity)?s.lastActivity:Math.min(Date.now(),s.expires-idle);persist(s);}
  if(!managed)return null;
  if(!s||s.token!==managed.token){expire(managed);return null;}
  if(Date.now()>=Math.min(s.expires,(Number(s.lastActivity)||0)+idle)){expire(s);return null;}
  managed=s;persist(s,false);clearTimeout(idleTimer);idleTimer=setTimeout(check,Math.max(10,Math.min(s.expires,s.lastActivity+idle)-Date.now()));return s;
 }
 function schedule(){if(!renewTimer&&!renewBusy&&!leaving)renewTimer=setTimeout(()=>{renewTimer=null;renew();},Math.max(0,gap-(Date.now()-renewSent)));}
 async function renew(){
  const s=check();if(!s||renewBusy||document.hidden)return;
  const at=s.lastActivity,lag=Date.now()-at;if(lag<0||lag>60000)return;
  renewBusy=true;renewSent=Date.now();let retry=false;
  try{const r=await rpc('sessionActivity',[s.token,Math.floor(lag)]),fresh=read();if(!fresh||fresh.token!==s.token||leaving)return;if(!r||r.idlePolicy!==1||!Number.isFinite(r.expires))throw Error('Sign in again.');fresh.expires=r.expires;fresh.idlePolicy=1;persist(fresh);check();}
  catch(e){if(String(e.message).includes('Sign in again.'))expire(s);else if(Date.now()-at<60000){retry=true;renewSent=Date.now()-gap+5000;}}
  finally{renewBusy=false;const fresh=read();if(fresh?.token===s.token&&(fresh.lastActivity>at||retry))schedule();}
 }
 function touch(event){
  if(!event.isTrusted||document.hidden||leaving)return;last=Date.now();
  const s=check();if(!s||!bound(s))return;if(event.type==='pointermove'&&last-(s.lastActivity||0)<1000)return;
  s.lastActivity=last;persist(s);check();schedule();
 }
 for(const e of ['pointerdown','pointermove','keydown','wheel','touchstart','input'])document.addEventListener(e,touch,{capture:true,passive:true});
 async function pulse(){
  check();const auth=authenticated(),now=Date.now();if(!auth||busy||document.hidden||now-lastSent<12000)return;
  busy=true;lastSent=now;try{await rpc('livePresence',[auth.token,{area,activity:now-last<30000?'working':'idle'}]);}catch(e){if(managed&&String(e.message).includes('Sign in again.'))expire(managed);}finally{busy=false;}
 }
 setInterval(pulse,15000);setTimeout(pulse,3000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){check();pulse();}});
 window.addEventListener('pageshow',check);
 window.addEventListener('storage',e=>{if(managed&&e.key===prefix+managed.idleId)check();});
 if(channel)channel.onmessage=e=>{if(managed&&e.data?.id===managed.idleId)check();};
})();
