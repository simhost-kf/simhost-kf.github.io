/* Chat, forum, profile and media have one authoritative database.
   Never fall back to the old independent database. */
(()=>{
'use strict';
const origin='https://nihron19.pythonanywhere.com';
function pathOnly(path){
 const u=new URL(path,origin);
 if(u.origin!==origin||!/^\/api\/(chat|forum|profile|avatar|attachment|presence)$/.test(u.pathname))throw new Error('Invalid API URL');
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

/* Shared community presence for all pages. */
(()=>{
'use strict';
const mount=()=>{
 const footer=document.querySelector('footer');if(!footer||document.getElementById('sitePresence'))return;
 const style=document.createElement('style');
 style.textContent='#sitePresence{box-sizing:border-box;width:100%;padding:20px clamp(16px,4vw,70px);border-top:1px solid #413632;background:#111315;color:#ddd4cb;font:14px/1.5 Arial,sans-serif}#sitePresence .presence-inner{max-width:1180px;margin:auto;display:grid;gap:8px}#sitePresence .presence-title{font-size:17px;font-weight:700;color:#f2e9de}#sitePresence .presence-count{color:#98d8ab;font-weight:700}#sitePresence .presence-names{display:flex;flex-wrap:wrap;gap:6px;align-items:center}#sitePresence .presence-user{display:inline-block;padding:3px 9px;background:#232527;border:1px solid #46413d;border-radius:3px;color:#e9d9cd;text-decoration:none;overflow-wrap:anywhere}#sitePresence .presence-user:hover{color:#ff9c87;border-color:#a75e51}#sitePresence .presence-latest{color:#b8afa7}#sitePresence .presence-latest a{color:#f3a28c;font-weight:bold}#sitePresence .presence-muted{color:#aaa39a}';
 document.head.append(style);
 const root=document.createElement('div');root.id='sitePresence';root.setAttribute('aria-label','Community online');
 const inner=document.createElement('div');inner.className='presence-inner';root.append(inner);footer.before(root);
 const title=document.createElement('div');title.className='presence-title';inner.append(title);
 const stats=document.createElement('div');stats.className='presence-count';inner.append(stats);
 const names=document.createElement('div');names.className='presence-names';inner.append(names);
 const latest=document.createElement('div');latest.className='presence-latest';inner.append(latest);
 let key=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
 try{const old=localStorage.getItem('simHostPresenceKey');if(/^[a-f0-9]{64}$/.test(old||''))key=old;localStorage.setItem('simHostPresenceKey',key)}catch{}
 let current=null,busy=false,failed=false;
 const t=(ru,en)=>document.documentElement.lang==='en'?en:ru;
 const link=(nick,cls='')=>{const x=document.createElement('a');x.href='/profile.html?nick='+encodeURIComponent(nick);x.textContent=nick;x.className=cls;return x};
 function render(){
 title.textContent=t('Сейчас на сайте и форуме','Website & forum online');
 stats.textContent=current&&!failed?t('Онлайн: '+current.online+' · Игроков: '+current.nicks.length+' · Гостей: '+current.guests,'Online: '+current.online+' · Members: '+current.nicks.length+' · Guests: '+current.guests):t(failed?'Статистика временно недоступна':'Загрузка…',failed?'Statistics temporarily unavailable':'Loading…');
 names.replaceChildren();if(current&&!failed){if(current.nicks.length)current.nicks.forEach(n=>names.append(link(n,'presence-user')));else{const s=document.createElement('span');s.className='presence-muted';s.textContent=t('Нет авторизованных игроков онлайн','No signed-in players online');names.append(s)}}
 latest.replaceChildren();if(current&&!failed){if(current.latest){latest.append(document.createTextNode(t('Последний кто зарегистрировался был – ','Latest registered player – ')),link(current.latest))}else latest.textContent=t('Пока нет зарегистрированных игроков','No registered players yet')}
 }
 async function refresh(){if(busy)return;busy=true;try{
 const r=await window.SimApi.request('/api/presence',{headers:{'X-Chat-Key':key}});if(!r.ok)throw Error();
 const d=await r.json();if(!Number.isSafeInteger(d.online)||!Number.isSafeInteger(d.guests)||!Array.isArray(d.nicks)||!d.nicks.every(n=>typeof n==='string'))throw Error();
 current=d;failed=false;
 }catch{failed=true}finally{busy=false;render()}}
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 window.addEventListener('focus',refresh);render();refresh();setInterval(refresh,45000);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
