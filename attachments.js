(()=>{
const en=()=>document.documentElement.lang==='en';
const t=(ru,eng)=>en()?eng:ru;
function make(form){
 const root=document.createElement('div');root.className='attachment-control';
 const picker=document.createElement('input');picker.type='file';picker.accept='image/jpeg,image/png,image/webp';picker.hidden=true;
 const choose=document.createElement('button');choose.type='button';choose.className='attachment-button';
 const remove=document.createElement('button');remove.type='button';remove.className='attachment-remove';remove.hidden=true;
 const preview=document.createElement('img');preview.alt='';preview.hidden=true;
 const hint=document.createElement('small');hint.className='attachment-hint';
 const status=document.createElement('small');status.className='attachment-status';status.setAttribute('role','status');
 const textarea=form.querySelector('textarea');root.append(picker,choose,remove,preview,hint,status);textarea.after(root);
 let data=null,busy=false,allowed=true,seq=0;
 function labels(){choose.textContent=t('＋ Картинка','＋ Image');remove.textContent=t('Убрать','Remove');choose.title=allowed?t('Прикрепить изображение','Attach image'):t('Войдите, чтобы добавить картинку','Sign in to attach an image');choose.disabled=!allowed||busy;hint.textContent=allowed?t('Или вставьте скриншот: Ctrl+V','Or paste a screenshot: Ctrl+V'):'';hint.hidden=!allowed}
 function clear(){seq++;data=null;busy=false;picker.value='';preview.hidden=remove.hidden=true;preview.removeAttribute('src');status.textContent='';labels()}
 choose.onclick=()=>picker.click();remove.onclick=clear;
 async function prepare(file){if(!file||!allowed)return;clear();
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024){status.textContent=t('JPEG, PNG или WebP до 12 МБ.','JPEG, PNG or WebP up to 12 MB.');return}
 const id=++seq;busy=true;labels();status.textContent=t('Подготовка картинки…','Preparing image…');const url=URL.createObjectURL(file);
 try{const img=new Image();img.src=url;await img.decode();if(id!==seq)return;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');let side=1600,result='';
 for(let attempt=0;attempt<7;attempt++){const ratio=Math.min(1,side/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
 for(const q of [.86,.72,.58,.43]){result=canvas.toDataURL('image/jpeg',q);if(result.split(',')[1]?.length<=480000)break}if(result.split(',')[1]?.length<=480000)break;side=Math.round(side*.75)}
 if(!result.startsWith('data:image/jpeg,')&&!result.startsWith('data:image/jpeg;base64,'))throw Error();
 data=result.split(',')[1];if(!data||data.length>480000)throw Error();preview.src=result;preview.hidden=remove.hidden=false;status.textContent=t('Картинка готова к отправке','Image ready to send');
 }catch{if(id===seq){data=null;status.textContent=t('Не удалось подготовить изображение.','Could not prepare image.')}}finally{URL.revokeObjectURL(url);if(id===seq){busy=false;labels()}}
 }
 picker.onchange=()=>prepare(picker.files[0]);
 textarea.addEventListener('paste',event=>{const clipboard=event.clipboardData;if(!clipboard)return;const item=Array.from(clipboard.items||[]).find(x=>x.kind==='file'&&x.type.startsWith('image/'));const file=item?.getAsFile()||Array.from(clipboard.files||[]).find(x=>x.type.startsWith('image/'));if(!file)return;event.preventDefault();if(!allowed){status.textContent=t('Войдите для отправки картинок.','Sign in to send images.');return}prepare(file)});
 labels();document.getElementById('lang')?.addEventListener('click',()=>setTimeout(labels,0));
 return {get image(){return data},get busy(){return busy},clear,allow(value){if(allowed&&!value)clear();allowed=value;labels();if(!allowed)status.textContent=t('Войдите для отправки картинок.','Sign in to send images.');else if(!data&&!busy)status.textContent=''}};
}
function show(parent,kind,id){if(!Number.isSafeInteger(id)||id<=0)return;const link=document.createElement('a');link.className='message-image';link.href='https://simhostkf.com/api/attachment?kind='+kind+'&id='+id;link.target='_blank';link.rel='noopener';link.title=t('Открыть изображение','Open image');const img=document.createElement('img');img.src=link.href;img.alt=t('Прикреплённое изображение','Attached image');img.loading='lazy';img.decoding='async';link.append(img);parent.append(link)}
window.SimImage={make,show};
})();
