/* Chat, forum, profile and media have one authoritative database.
   Never fall back to the old independent database. */
(()=>{
'use strict';
const origin='https://nihron19.pythonanywhere.com';
function pathOnly(path){
 const u=new URL(path,origin);
 if(u.origin!==origin||!/^\/api\/(chat|forum|profile|avatar|attachment)$/.test(u.pathname))throw new Error('Invalid API URL');
 return u.pathname+u.search;
}
function url(path){return origin+pathOnly(path)}
async function request(path,init={}){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),pathOnly(path)==='/api/profile'&&init.method==='POST'?120000:20000);
 try{
  const r=await fetch(url(path),{...init,credentials:'include',cache:'no-store',redirect:'error',signal:ctrl.signal});
  if(!r.headers.get('content-type')?.includes('application/json'))throw new Error('Invalid API response');
  return r;
 }finally{clearTimeout(timer)}
}
window.SimApi=Object.freeze({request,url});
})();
