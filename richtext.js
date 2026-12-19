(()=>{'use strict';
const urlPattern=/https?:\/\/[^\s<>"']+/gi;
const trim=s=>s.replace(/[.,;!?]+$/,'').replace(/\)+$/,m=>(s.split('(').length<s.split(')').length)?'':m);
function video(u){
 const h=u.hostname.toLowerCase(),p=u.pathname.split('/').filter(Boolean);
 if(['youtu.be','www.youtu.be'].includes(h)||['youtube.com','www.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'].includes(h)){
  const id=h.endsWith('youtu.be')?p[0]:u.searchParams.get('v')||(['shorts','embed','live'].includes(p[0])?p[1]:'');
  if(/^[A-Za-z0-9_-]{11}$/.test(id||''))return {name:'YouTube',src:'https://www.youtube-nocookie.com/embed/'+id};
 }
 if(['twitch.tv','www.twitch.tv','m.twitch.tv','clips.twitch.tv'].includes(h)){
  const parent=encodeURIComponent(location.hostname),slug=h==='clips.twitch.tv'?p[0]:p[1]==='clip'?p[2]:'';
  if(slug&&/^[A-Za-z0-9_-]{1,120}$/.test(slug))return {name:'Twitch',src:'https://clips.twitch.tv/embed?clip='+slug+'&parent='+parent+'&autoplay=false'};
  if(p[0]==='videos'&&/^\d+$/.test(p[1]||''))return {name:'Twitch',src:'https://player.twitch.tv/?video=v'+p[1]+'&parent='+parent+'&autoplay=false'};
  if(p.length===1&&/^[A-Za-z0-9_]{2,25}$/.test(p[0]))return {name:'Twitch',src:'https://player.twitch.tv/?channel='+p[0]+'&parent='+parent+'&autoplay=false'};
 }
 if(['vimeo.com','www.vimeo.com','player.vimeo.com'].includes(h)&&/^\d+$/.test(p[p.length-1]||''))return {name:'Vimeo',src:'https://player.vimeo.com/video/'+p[p.length-1]};
 return null;
}
function render(root,text,players=false){
 root.replaceChildren();let offset=0,embeds=new Map();
 for(const m of String(text).matchAll(urlPattern)){const raw=m[0],clean=trim(raw);root.append(document.createTextNode(text.slice(offset,m.index)));try{
  const u=new URL(clean);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error();
  const a=document.createElement('a');a.href=u.href;a.textContent=clean;a.target='_blank';a.rel='noopener noreferrer ugc';a.className='user-link';root.append(a,document.createTextNode(raw.slice(clean.length)));
  if(players&&embeds.size<3){const v=video(u);if(v)embeds.set(v.src,v)}
 }catch{root.append(document.createTextNode(raw))}offset=m.index+raw.length}
 root.append(document.createTextNode(text.slice(offset)));
 const en=document.documentElement.lang==='en';
 for(const v of embeds.values()){
  const box=document.createElement('div');box.className='video-embed';const b=document.createElement('button');b.type='button';b.className='secondary video-play';b.textContent='▶ '+(en?'Play on ':'Воспроизвести · ')+v.name;
  b.onclick=()=>{const frame=document.createElement('iframe');frame.src=v.src;frame.title=v.name+' video';frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.loading='lazy';box.replaceChildren(frame)};box.append(b);root.append(box)
 }
}
window.SimText=Object.freeze({render});
})();
