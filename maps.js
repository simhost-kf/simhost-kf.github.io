/* SimHost server map catalogue */
(()=>{
'use strict';
const footer=document.querySelector('footer'),mount=document.getElementById('mapsMount');
if(!footer||document.getElementById('serverMaps'))return;
const endpoint='https://nihron19.pythonanywhere.com/api/maps';
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const t=(ru,en)=>document.documentElement.lang==='en'?en:ru;
const style=el('style');
style.textContent=`
#serverMaps{box-sizing:border-box;width:100%;padding:40px clamp(16px,4vw,70px) 44px;background:#101112;color:#f1e8df;border-top:2px solid #a92d25;font-family:Arial,sans-serif;color-scheme:dark}
#serverMaps *{box-sizing:border-box}
#serverMaps .maps-inner{max-width:1380px;margin:0 auto}
#serverMaps .maps-head{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:20px;flex-wrap:wrap}
#serverMaps .maps-title{font-size:clamp(24px,3vw,35px);line-height:1.2;margin:0;color:#f1e8df;letter-spacing:.02em}
#serverMaps .maps-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:16px}
#serverMaps .map-card{background:#191b1d;border:1px solid #3b3836;min-width:0;overflow:hidden;transition:border-color .2s,transform .2s}
#serverMaps .map-card:hover{border-color:#b54739;transform:translateY(-2px)}
#serverMaps .map-image{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:#252729}
#serverMaps .map-name{padding:12px 14px;text-align:center;font-size:15px;font-weight:700;overflow-wrap:anywhere;color:#f1e8df}
#serverMaps .map-actions{padding:0 10px 10px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
#serverMaps .map-button{appearance:none;border:1px solid #6a5149;background:#282527;color:#f7e6de;font:700 13px/1.3 Arial,sans-serif;padding:9px 12px;border-radius:2px;cursor:pointer;margin:0;min-height:34px}
#serverMaps .map-button:hover{background:#382b29;border-color:#df7964}
#serverMaps .map-primary{background:#a72b24;border-color:#d95040;color:#fff}
#serverMaps .map-primary:hover{background:#c4372c;color:#fff}
#serverMaps .map-button:disabled{opacity:.5;cursor:wait}
#serverMaps .maps-status{color:#bcb2aa;margin:12px 0;line-height:1.5}
#serverMaps .maps-error{color:#ff9c87}
#serverMaps dialog{position:fixed;inset:0;width:min(460px,calc(100vw - 32px));max-height:90vh;overflow:auto;padding:24px;background:#1d1f21;color:#f1e8df;border:1px solid #825044;box-shadow:0 20px 80px #0009;margin:auto;z-index:10001}
#serverMaps dialog::backdrop{background:#000b}
#serverMaps .maps-form{display:grid;gap:14px}
#serverMaps .maps-form h3{font-size:23px;margin:0;color:#f1e8df}
#serverMaps .maps-form label{display:grid;gap:7px;color:#ddd0c7;font-size:14px}
#serverMaps .maps-form input{width:100%;min-width:0;border:1px solid #65534e;background:#101112;color:#f1e8df;padding:11px;font:inherit}
#serverMaps .maps-form input:focus-visible,#serverMaps button:focus-visible{outline:2px solid #ff9c87;outline-offset:2px}
#serverMaps .maps-form input[type=file]{padding:7px;font-size:13px}
#serverMaps .maps-form input::file-selector-button{background:#352c29;color:#f1e8df;border:1px solid #75584f;padding:8px;margin-right:8px;cursor:pointer}
#serverMaps .maps-form .map-image{max-height:170px;object-fit:contain}
#serverMaps .maps-form-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
@media(prefers-reduced-motion:reduce){#serverMaps .map-card{transition:none}}
`;
document.head.append(style);
const root=el('div');root.id='serverMaps';
const inner=el('div','maps-inner'),head=el('div','maps-head'),title=el('h2','maps-title'),grid=el('div','maps-grid'),status=el('div','maps-status');
root.append(inner);inner.append(head,grid,status);if(!mount)head.append(title);else head.hidden=true;
status.setAttribute('role','status');
if(mount)mount.append(root);else (document.getElementById('sitePresence')||footer).before(root);
let maps=[],canManage=false,last='',busy=false,loadSeq=0,loaded=false;
function button(txt,fn,primary=false){const b=el('button','map-button'+(primary?' map-primary':''),txt);b.type='button';b.addEventListener('click',fn);return b}
const add=button('',()=>edit(null),true);head.append(add);add.hidden=true;
const imageURL=m=>endpoint+'?image='+encodeURIComponent(m.id)+'&v='+encodeURIComponent(m.updated);
function message(txt,error=false){status.textContent=txt;status.classList.toggle('maps-error',error)}
function render(){
 title.textContent=t('Карты сервера','Server maps');add.textContent=t('+ Добавить карту','+ Add map');add.hidden=!canManage;add.style.display=canManage?'':'none';if(mount)head.hidden=!canManage;
 grid.replaceChildren();
 for(const m of maps){
  const card=el('article','map-card'),img=el('img','map-image');img.alt=m.name;img.loading='lazy';img.decoding='async';img.src=imageURL(m);
  card.append(img,el('div','map-name',m.name));
  if(canManage){const a=el('div','map-actions');a.append(button(t('Редактировать','Edit'),()=>edit(m)),button(t('Удалить','Delete'),()=>remove(m)));card.append(a)}
  grid.append(card);
 }
 if(!loaded)message(t('Загрузка карт…','Loading maps…'));
 else message(maps.length?'':t('Карты ещё не добавлены.','No maps added yet.'));
}
async function request(body){
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),30000);
 try{
  const r=await fetch(endpoint,{credentials:'include',cache:'no-store',redirect:'error',signal:c.signal,...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
  const data=await r.json();
  if(!r.ok){const e=new Error(data.error||String(r.status));e.status=r.status;throw e}return data;
 }finally{clearTimeout(timer)}
}
function errorText(e){return e.message==='duplicate'?t('Карта с таким названием уже есть.','This map name already exists.'):e.message==='limit'?t('Достигнут лимит карт.','Map limit reached.'):e.status===401||e.status===403?t('Войдите в аккаунт администратора.','Sign in as an administrator.'):t('Не удалось выполнить действие. Попробуйте ещё раз.','Could not complete the action. Try again.')}
async function load(){
 if(busy)return;
 const seq=++loadSeq;
 try{
  const data=await request();if(seq!==loadSeq||busy)return;
  if(!Array.isArray(data.maps))throw Error('response');
  const snapshot=JSON.stringify(data),changed=last!==snapshot||!loaded;
  maps=data.maps;canManage=data.canManage===true;loaded=true;last=snapshot;
  if(changed)render();else message(maps.length?'':t('Карты ещё не добавлены.','No maps added yet.'));
 }catch{if(seq!==loadSeq)return;canManage=false;last='';render();message(t('Каталог карт временно недоступен.','Map catalogue is temporarily unavailable.'),true)}
}
async function compress(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error('file');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();if(!img.naturalWidth||!img.naturalHeight)throw Error('file');
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  for(const max of [960,800,640,480]){
   const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   ctx.fillStyle='#151515';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   for(const q of [.88,.76,.64,.50]){const encoded=canvas.toDataURL('image/jpeg',q).split(',')[1];if(encoded&&encoded.length<=240000)return encoded}
  }throw Error('file');
 }finally{URL.revokeObjectURL(url)}
}
function edit(m){
 if(!canManage||busy||root.querySelector('dialog'))return;
 const dialog=el('dialog'),form=el('form','maps-form'),title=el('h3','',m?t('Редактировать карту','Edit map'):t('Добавить карту','Add map'));
 const nameLabel=el('label','',t('Название карты','Map name')),name=el('input');name.required=true;name.maxLength=100;name.value=m?.name||'';name.placeholder='KF-...';nameLabel.append(name);
 const fileLabel=el('label','',t('Изображение (JPG, PNG, WebP, до 12 МБ)','Image (JPG, PNG, WebP, up to 12 MB)')),file=el('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';file.required=!m;fileLabel.append(file);
 const preview=el('img','map-image');preview.alt='';preview.hidden=!m;preview.style.display=m?'':'none';if(m)preview.src=imageURL(m);
 const err=el('div','maps-error');err.setAttribute('role','alert');
 const controls=el('div','maps-form-actions'),save=button(t('Сохранить','Save'),()=>{},true),cancel=button(t('Отмена','Cancel'),()=>dialog.close());save.type='submit';controls.append(save,cancel);
 form.append(title,nameLabel,fileLabel,preview,err,controls);dialog.append(form);root.append(dialog);
 let purl='';
 file.addEventListener('change',()=>{if(purl)URL.revokeObjectURL(purl);purl='';if(file.files[0]){purl=URL.createObjectURL(file.files[0]);preview.src=purl;preview.style.display=''}else if(m){preview.src=imageURL(m)}else preview.style.display='none';err.textContent=''});
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});dialog.addEventListener('close',()=>{if(purl)URL.revokeObjectURL(purl);dialog.remove()});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;const n=name.value.trim();if(!n)return;busy=true;save.disabled=cancel.disabled=true;err.textContent='';
  try{
   const body={action:m?'edit':'add',name:n};if(m)body.id=m.id;
   if(file.files[0]){try{body.image=await compress(file.files[0])}catch{err.textContent=t('Выберите корректное изображение до 12 МБ.','Choose a valid image up to 12 MB.');return}}
   await request(body);dialog.close();
  }catch(e){err.textContent=errorText(e)}
  finally{busy=false;save.disabled=cancel.disabled=false;load()}
 });
 dialog.showModal();name.focus();
}
async function remove(m){
 if(!canManage||busy||!confirm(t('Удалить карту ','Delete map ')+m.name+'?'))return;
 busy=true;try{await request({action:'delete',id:m.id});busy=false;await load()}catch(e){message(errorText(e),true)}finally{busy=false}
}
render();load();
setInterval(()=>{if(!document.hidden&&!root.querySelector('dialog'))load()},20000);
window.addEventListener('focus',()=>load());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
