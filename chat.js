(()=>{
const el=id=>document.getElementById(id),form=el('compose'),auth=el('authBox'),nick=auth.elements.nick,pass=auth.elements.password,body=form.elements.body,talk=el('talk'),reply=el('reply'),notice=el('notice'),send=form.querySelector('.action'),tr=(ru,eng)=>en?eng:ru;
const guest=el('guestNick');
let guestKey=crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
try{guestKey=localStorage.simChatKey||guestKey;localStorage.simChatKey=guestKey;guest.value=localStorage.simNick||''}catch{}
let register=false;
function controls(){
 const me=data?.me||'';
 el('session').hidden=!me;el('loginPanel').hidden=guest.hidden=!!me;
 if(me)el('loginPanel').open=false;
 guest.placeholder=tr('Ник гостя (необязательно)','Guest nickname (optional)');guest.setAttribute('aria-label',guest.placeholder);
 el('who').textContent=me;
 pass.placeholder=tr('Пароль','Password');pass.setAttribute('aria-label',pass.placeholder);
 pass.autocomplete=register?'new-password':'current-password';
 el('sign').textContent=register?tr('Регистрация','Register'):tr('Войти','Sign in');
 el('switchMode').textContent=register?tr('Уже есть аккаунт? Войти','Already registered? Sign in'):tr('Создать аккаунт','Create account')
}
el('switchMode').onclick=()=>{register=!register;pass.value='';notice.textContent='';controls()};
async function access(action){
 if(el('sign').disabled)return;
 el('sign').disabled=el('out').disabled=true;
 notice.textContent='';
 try{
 const r=await api(action==='logout'?{action}:{action,nick:nick.value.trim(),password:pass.value});
 pass.value='';body.value='';body.oninput();register=false;answer(null);
 data=null;draw();await load(0,true)
 }catch(e){notice.textContent=e===409?tr('Ник уже занят','Nickname taken'):e===401?tr('Неверный ник или пароль','Incorrect nickname or password'):e===429?tr('Слишком много попыток. Повтори через 5 минут.','Too many attempts. Retry in 5 minutes.'):e===400?tr('Проверь ник и пароль. Допустимы буквы, цифры, точка, дефис и подчёркивание в нике.','Check password and nickname. Use letters, numbers, dot, dash or underscore for the nickname.'):tr('Нет связи с сервером','Server unavailable')}
 finally{el('sign').disabled=el('out').disabled=false}
}
auth.onsubmit=e=>{e.preventDefault();access(register?'register':'login')};
el('out').onclick=()=>access('logout');
let data=null,parent=null,before=0,serial=0,visible=false,offline=false;
function node(tag,text,root){const n=document.createElement(tag);n.textContent=text;root.append(n);return n}
function answer(m){parent=m;reply.hidden=!m;if(m){reply.firstElementChild.textContent=tr('Ответ для ','Reply to ')+m.nick+' · '+m.body.slice(0,60);body.focus()}}
el('cancelReply').onclick=()=>answer(null);
function draw(){controls();
 nick.placeholder=tr('Твой ник','Your nickname');body.placeholder=tr('Например, интересно ли играть одному?','Is the game fun solo?');nick.setAttribute('aria-label',nick.placeholder);body.setAttribute('aria-label',tr('Сообщение','Message'));
 if(parent)answer(parent);
 const bottom=talk.scrollHeight-talk.scrollTop-talk.clientHeight<45,old=talk.scrollTop;
 talk.replaceChildren();
 el('older').hidden=!data?.more;
 if(!data){node('p',offline?tr('Нет связи. Попробуй обновить чат.','Offline. Try refreshing chat.'):tr('Загрузка…','Loading…'),talk);return}
 if(!data.rows.length)node('p',tr('Начни разговор — напиши первым!','Start the conversation!'),talk);
 for(const m of data.rows){
 const a=node('article','',talk);node('strong',m.nick+(m.guest?tr(' · гость',' · guest'):''),a);node('time',new Date(m.created).toLocaleString(en?'en-GB':'ru-RU',{dateStyle:'short',timeStyle:'short'}),a);
 if(m.author)node('blockquote',m.author+(m.guestQuote?tr(' · гость',' · guest'):'')+' · '+m.quote,a);
 node('div',m.body,a).className='body';
 node('button',tr('Ответить','Reply'),a).onclick=()=>answer(m);
 if(m.mine)node('button',tr('Удалить','Delete'),a).onclick=()=>{if(confirm(tr('Удалить сообщение?','Delete this message?')))post({remove:m.id})}
 }
 talk.scrollTop=bottom?talk.scrollHeight:old;
}
async function api(payload,cursor){
 const r=await fetch('/api/chat?before='+(cursor||0),{cache:'no-store',headers:{'X-Chat-Key':guestKey,'Content-Type':'application/json'},method:payload?'POST':'GET',body:payload?JSON.stringify(payload):undefined});
 if(!r.ok)throw r.status;return r.json()
}
async function load(cursor=before,force=false){
 const id=++serial;
 try{const d=await api(null,cursor);if(id!==serial)return;
 if(offline){offline=false;notice.textContent=''}
 if(force||JSON.stringify(data)!==JSON.stringify(d)){data=d;before=cursor;draw();if(force)talk.scrollTop=talk.scrollHeight}
 }catch{if(id!==serial)return;offline=true;notice.textContent=tr('Чат временно недоступен','Chat unavailable');if(!data)draw()}
}
async function post(payload){
 if(send.disabled)return;
 send.disabled=true;notice.textContent='';
 try{await api({...payload,asAccount:!!data?.me,nick:guest.value.trim()});if(!data?.me){try{localStorage.simNick=guest.value.trim()}catch{}}if(!payload.remove){body.value='';body.oninput();answer(null)}await load(0,true)}
 catch(e){if(e===401){await load(0,true);notice.textContent=tr('Войди снова','Sign in again');return}notice.textContent=e===423?tr('Ник занят. Войди или выбери другой.','Nickname reserved. Sign in or change it.'):e===422?tr('Ник — 2–24 символа без пробелов или оставь поле пустым.','Use 2–24 characters without spaces or leave it blank.'):e===429?tr('Подожди 3 секунды и повтори.','Wait 3 seconds and retry.'):e===409?tr('Сообщение удалено. Отмени ответ.','Message deleted. Cancel your reply.'):tr('Не удалось выполнить действие. Повтори попытку.','Could not complete the action. Please retry.')}
 finally{send.disabled=false}
}
form.onsubmit=e=>{e.preventDefault();if(!body.value.trim()){notice.textContent=tr('Введи сообщение','Enter a message');return}post({body:body.value.trim(),parent:parent?.id})};
body.oninput=()=>el('count').textContent=body.value.length+' / 500';
body.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}};
el('live').onclick=()=>load(0,true);el('older').onclick=()=>load(data.rows[0].id,true);
el('lang').addEventListener('click',draw);draw();
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)load()}).observe(el('room'));
setInterval(()=>{if(visible&&!document.hidden&&!before)load()},6000)
})();
