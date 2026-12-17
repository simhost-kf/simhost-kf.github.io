(()=>{
 const $=id=>document.getElementById(id),live=$('trackerLive'),fallback=$('trackerFallback'),banner=$('trackerBanner');
 if(!live||!fallback||!banner)return;
 let last=null,busy=false;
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
  $('trackerEmpty').textContent=d.count===0?tr('Сейчас на сервере нет игроков.','No players online.'):d.nicks?.length?d.nicks.length<d.count?tr('GameTracker показывает не всех игроков.','GameTracker does not list all players.'):'':tr('Ники пока недоступны в GameTracker.','Player names are currently unavailable.');
  if(d.graph){$('trackerHistory').hidden=false;if(graph.getAttribute('src')!==d.graph)graph.src=d.graph}else $('trackerHistory').hidden=true;
  const time=new Date(d.fetchedAt).toLocaleTimeString(en()?'en-GB':'ru-RU',{hour:'2-digit',minute:'2-digit'});
  $('trackerTime').textContent=(d.stale?tr('Последние доступные данные, ','Last available data, '):tr('Получено из GameTracker в ','Received from GameTracker at '))+time+' · '+tr('обновление каждые 2 мин.','refresh every 2 min.');
 }
 function unavailable(){if(last){paint({...last,stale:true});return}live.hidden=true;fallback.hidden=false;$('trackerFallbackText').textContent=tr('Подробные данные временно недоступны. Баннер GameTracker.','Detailed data temporarily unavailable. GameTracker banner.');banner.src=bannerUrl+'?refresh='+Math.floor(Date.now()/120000)}
 async function refresh(){if(document.hidden||busy)return;busy=true;try{const r=await fetch('https://simhostkf.com/api/tracker',{cache:'no-store'});if(!r.ok)throw Error('tracker');const d=await r.json();if(!Number.isInteger(d.count)||!Number.isInteger(d.max)||typeof d.map!=='string')throw Error('invalid');last=d;paint(d)}catch{unavailable()}finally{busy=false}}
 document.getElementById('lang')?.addEventListener('click',()=>{if(last)paint(last);else if(!busy)unavailable()});
 setInterval(refresh,120000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});refresh();
})();
