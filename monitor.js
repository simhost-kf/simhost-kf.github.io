(()=>{
 const $=id=>document.getElementById(id),live=$('trackerLive'),fallback=$('trackerFallback'),banner=$('trackerBanner');
 if(!live||!fallback||!banner)return;
 let last=null,busy=false,retryTimer=0,failures=0;
 const endpoints=['https://nihron19.pythonanywhere.com/api/tracker','https://simhostkf.com/api/tracker','https://simhost-kf.graciousdrake8.chatgpt.site/api/tracker'];
 const cacheKey='simhostTrackerV1',valid=d=>d&&Number.isInteger(d.count)&&Number.isInteger(d.max)&&d.count>=0&&d.max>0&&typeof d.map==='string'&&Number.isFinite(d.fetchedAt);
 const recent=d=>valid(d)&&Date.now()-d.fetchedAt>=-60000&&Date.now()-d.fetchedAt<1800000;
 const en=()=>document.documentElement.lang==='en',tr=(ru,eng)=>en()?eng:ru;
 const bannerUrl=banner.src;
 const showBanner=()=>{banner.hidden=false;$('trackerError').hidden=true};
 const hideBanner=()=>{banner.hidden=true;$('trackerError').hidden=false};
 banner.addEventListener('load',showBanner);banner.addEventListener('error',hideBanner);
 if(banner.complete){banner.naturalWidth?showBanner():hideBanner()}
 const mapImage=$('trackerMapImage'),graph=$('trackerGraph');
 mapImage.addEventListener('load',()=>{mapImage.hidden=false;$('trackerNoImage').hidden=true});
 mapImage.addEventListener('error',()=>{mapImage.hidden=true;$('trackerNoImage').hidden=false});
 graph.addEventListener('error',()=>{$('trackerHistory').hidden=true});
 function paint(d){
  live.hidden=false;fallback.hidden=true;
  $('trackerCount').textContent=d.count+' / '+d.max;
  const status=$('trackerStatus');status.dataset.status=d.status;
  status.textContent=d.status==='online'?tr('В сети','Online'):d.status==='offline'?tr('Не в сети','Offline'):tr('Неизвестно','Unknown');
  $('trackerRank').textContent=d.rank?'#'+d.rank:'—';
  $('trackerMap').textContent=d.map;
  if(d.mapImage){if(mapImage.getAttribute('src')!==d.mapImage){mapImage.hidden=true;$('trackerNoImage').hidden=false;mapImage.src=d.mapImage}}
  else{mapImage.removeAttribute('src');mapImage.hidden=true;$('trackerNoImage').hidden=false}
  $('trackerNicks').replaceChildren(...(Array.isArray(d.nicks)?d.nicks.map(n=>{const li=document.createElement('li');li.textContent=n;return li}):[]));
  $('trackerEmpty').textContent=d.status==='offline'?tr('Сервер не в сети.','Server offline.'):d.count===0?tr('Сейчас на сервере нет игроков.','No players online.'):d.nicks?.length?d.nicks.length<d.count?tr('GameTracker показывает не всех игроков.','GameTracker does not list all players.'):'':tr('Ники пока недоступны в GameTracker.','Player names are currently unavailable.');
  if(d.graph){$('trackerHistory').hidden=false;if(graph.getAttribute('src')!==d.graph)graph.src=d.graph}else $('trackerHistory').hidden=true;
  const time=new Date(d.fetchedAt).toLocaleTimeString(en()?'en-GB':'ru-RU',{hour:'2-digit',minute:'2-digit'});
  $('trackerTime').textContent=(d.stale?tr('Последние доступные данные, ','Last available data, '):tr('Получено из GameTracker в ','Received from GameTracker at '))+time+' · '+tr('обновление каждые 2 мин.','refresh every 2 min.');
 }
 function unavailable(){if(recent(last)){paint({...last,stale:true});return}last=null;live.hidden=true;fallback.hidden=false;$('trackerFallbackText').textContent=tr('Подробные данные временно недоступны. Баннер GameTracker.','Detailed data temporarily unavailable. GameTracker banner.');banner.src=bannerUrl+'?refresh='+Math.floor(Date.now()/120000)}

 const retry=document.createElement('button');retry.type='button';retry.className='mini';retry.style.cssText='margin-top:8px;font-size:12px;padding:5px 10px';
 retry.onclick=()=>{clearTimeout(retryTimer);refresh()};$('trackerFallbackText').after(retry);
 function retryLabel(){retry.textContent=busy?tr('Обновление…','Refreshing…'):tr('Обновить данные','Refresh data');retry.disabled=busy}
 async function request(url){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),url.includes("pythonanywhere.com")?18000:9000);
  try{const r=await fetch(url,{cache:'no-store',credentials:'omit',signal:ctrl.signal});if(!r.ok)throw Error('tracker');const d=await r.json();if(!recent(d))throw Error('invalid tracker data');return d}finally{clearTimeout(timer)}
 }
 async function refresh(){
  if(document.hidden||busy)return;
  clearTimeout(retryTimer);busy=true;retryLabel();
  let stale=null;
  try{
   const freshness=d=>d.stale||Date.now()-d.fetchedAt>180000;
   const withNames=d=>d.count===0||Array.isArray(d.nicks)&&d.nicks.length>=d.count;
   const requests=endpoints.map(request);
   let fast=null;try{fast=await Promise.any(requests.map(p=>p.then(d=>{if(freshness(d)||!withNames(d))throw Error('incomplete data');return d}))) }catch{}
   const results=fast?[{status:'fulfilled',value:fast}]:await Promise.allSettled(requests);
   const available=results.filter(r=>r.status==='fulfilled').map(r=>r.value);
   available.sort((a,b)=>Number(freshness(a))-Number(freshness(b))||Number(withNames(b))-Number(withNames(a))||(b.nicks?.length||0)-(a.nicks?.length||0)||b.fetchedAt-a.fetchedAt);
   const d=available[0];
   if(d&&!freshness(d)){last=d;paint(d);try{localStorage.setItem(cacheKey,JSON.stringify(d))}catch{}failures=0;if(!withNames(d))retryTimer=setTimeout(refresh,30000);return}
   if(d)stale=d;
   if(stale&&(!last||stale.fetchedAt>=last.fetchedAt))last=stale;
   unavailable();failures++;retryTimer=setTimeout(refresh,failures===1?10000:30000);
  }finally{busy=false;retryLabel()}
 }
 try{const d=JSON.parse(localStorage.getItem(cacheKey));if(recent(d)){last={...d,stale:true};paint(last)}}catch{}
 document.getElementById('lang')?.addEventListener('click',()=>{retryLabel();if(last)paint({...last,stale:last.stale||Date.now()-last.fetchedAt>180000});else if(!busy)unavailable()});
 window.addEventListener('online',refresh);setInterval(refresh,120000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});retryLabel();refresh();

})();
