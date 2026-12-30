'use strict';
const el=id=>document.getElementById(id);
const formParams=new URLSearchParams(location.search);
const formsFrame=window.parent!==window&&formParams.get('workspace')==='admin';
const formsParentOrigin=formsFrame&&document.referrer?new URL(document.referrer).origin:location.origin;
const formsRequests=new Map();
const publicFormsActions=['customForm','submitCustomForm','suggestCustomStaff'];
let publicFormsEndpoint;

function component(tag,text,cls){
 const node=document.createElement(tag);
 if(text!=null)node.textContent=text;
 if(cls)node.className=cls;
 return node;
}

function notify(text,error=false){
 const message=el('message');
 message.hidden=!text;message.textContent=text;message.classList.toggle('error',error);
}

async function run(control,action){
 if(control.disabled)return;
 control.disabled=true;notify('');
 try{await action();}catch(error){notify(error.message||String(error),true);}finally{control.disabled=false;}
}

function show(id){
 updateFormAppearance(id==='customResponse');
 for(const section of ['formsAccess','formCreator','customResponse'])el(section).hidden=section!==id;
}

window.addEventListener('message',event=>{
 if(!formsFrame||event.source!==window.parent||event.origin!==formsParentOrigin||event.data?.channel!=='phd-forms-response')return;
 const pending=formsRequests.get(event.data.id);
 if(!pending)return;
 formsRequests.delete(event.data.id);
 clearTimeout(pending.timer);
 const result=event.data.result;
 if(result?.ok===true)pending.resolve(result.data);
 else pending.reject(Object.assign(Error(result?.error||'Dataverse Forms did not respond.'),{retryable:result?.retryable===true}));
});

async function api(action,...args){
 if(!publicFormsActions.includes(action)){
  if(!formsFrame)throw Error('Open Form Creator from Dataverse Administration.');
  return new Promise((resolve,reject)=>{
   const id=crypto.randomUUID();
   const timer=setTimeout(()=>{
    formsRequests.delete(id);
    reject(Object.assign(Error('Dataverse Forms did not respond. Try again.'),{retryable:true}));
   },32000);
   formsRequests.set(id,{resolve,reject,timer});
   window.parent.postMessage({channel:'phd-forms-request',id,action,args},formsParentOrigin);
  });
 }
 publicFormsEndpoint ||= fetch('../deployment.json',{cache:'no-store'}).then(async response=>{
  if(!response.ok)throw Error('Dataverse Forms is unavailable.');
  const {appsScriptUrl}=await response.json();
  if(!/^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?macros\/s\/[\w-]+\/exec$/.test(appsScriptUrl||''))throw Error('Dataverse Forms is not configured.');
  return appsScriptUrl;
 }).catch(error=>{publicFormsEndpoint=null;throw error;});
 const response=await fetch(await publicFormsEndpoint,{
  method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},credentials:'omit',
  referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(25000),
  body:JSON.stringify({action,args})
 });
 if(!response.ok)throw Error('Dataverse Forms is temporarily unavailable.');
 let result;
 try{result=await response.json();}catch{throw Error('Dataverse Forms could not read the server response.');}
 if(!result.ok)throw Error(result.error||'Dataverse Forms could not complete the request.');
 return result.data;
}

document.addEventListener('DOMContentLoaded',async()=>{
 try{
  const token=new URLSearchParams(location.hash.slice(1)).get('form');
  if(token){await openCustomResponse(token);return;}
  if(!formsFrame){show('formsAccess');return;}
  show('formCreator');
  addCustomQuestion();
  await refreshCustomCatalog();
 }catch(error){
  updateFormAppearance(false);
  el('customResponse').hidden=true;
  notify(error.message,true);
 }
});
