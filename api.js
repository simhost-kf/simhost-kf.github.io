/* Single API origin per page, shared across chat/forum/profile.
   Only the two published endpoints of the same SimHost backend are trusted. */
(()=>{
'use strict';
const origins=['https://simhostkf.com','https://simhost-kf.graciousdrake8.chatgpt.site'];
const storageKey='simhostApiOrigin.v1';
let selected=null,pending=null;
function preferred(){try{const value=localStorage.getItem(storageKey);if(origins.includes(value))return value}catch{}return origins[0]}
function remember(origin){try{localStorage.setItem(storageKey,origin)}catch{}}
async function probe(origin){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6000);
 try{
  const r=await fetch(origin+'/api/forum?q=__simhost_connection_check__',{cache:'no-store',credentials:'include',redirect:'error',headers:{'Content-Type':'application/json','X-Chat-Key':'connection-check'},signal:ctrl.signal});
  if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))return false;
  const d=await r.json();return Array.isArray(d.topics)&&typeof d.me==='string'&&typeof d.role==='string';
 }catch{return false}finally{clearTimeout(timer)}
}
async function choose(){
 if(selected)return selected;
 if(pending)return pending;
 const first=preferred();
 pending=(async()=>{
  for(const origin of [first,...origins.filter(x=>x!==first)]){
   if(await probe(origin)){selected=origin;remember(origin);return origin}
  }
  throw new Error('SimHost API unavailable');
 })();
 try{return await pending}finally{pending=null}
}
function pathOnly(path){
 const url=new URL(path,'https://simhostkf.com');
 if(!origins.includes(url.origin)||!/^\/api\/(chat|forum|profile|avatar|attachment)$/.test(url.pathname))throw new Error('Invalid API URL');
 return url.pathname+url.search
}
function url(path){return (selected||preferred())+pathOnly(path)}
async function request(path,init={}){
 const origin=await choose();
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),20000);
 try{
  const r=await fetch(origin+pathOnly(path),{...init,credentials:'include',redirect:'error',signal:ctrl.signal});
  // Do not replay writes (registration, messages, moderation) on any other origin.
  // Keep the origin fixed for the current page so a login cannot silently become a guest.
  if(!r.headers.get('content-type')?.includes('application/json'))throw new Error('Invalid API response');
  return r
 }catch(e){
  // A reload will re-check both origins; no POST is ever sent a second time.
  throw e
 }finally{clearTimeout(timer)}
}
window.SimApi=Object.freeze({request,url});
})();
