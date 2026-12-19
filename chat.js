(()=>{
const el=id=>document.getElementById(id),form=el('compose'),auth=el('authBox'),nick=auth.elements.nick,pass=auth.elements.password,body=form.elements.body,talk=el('talk'),reply=el('reply'),notice=el('notice'),send=form.querySelector('.action'),tr=(ru,eng)=>en?eng:ru;
const guest=el('guestNick'),email=auth.elements.email,adminCode=auth.elements.adminCode,editDialog=el('editDialog'),editForm=el('editForm'),editBody=el('editBody');
let editing=null,banTarget=null;
const attachment=SimImage.make(form);
const staff=()=>['owner','admin','moderator'].includes(data?.role);
const roleLabel=r=>r==='owner'?tr('Главный администратор','Owner'):r==='admin'?tr('Администратор','Administrator'):r==='moderator'?tr('Модератор','Moderator'):'';
const when=t=>new Date(t).toLocaleString(en?'en-GB':'ru-RU',{dateStyle:'short',timeStyle:'short'});
let guestKey=crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
try{if(/^[a-f0-9]{64}$/.test(localStorage.simChatKey||''))guestKey=localStorage.simChatKey;localStorage.simChatKey=guestKey;guest.value=localStorage.simNick||''}catch{}
let register=false;
function controls(){
 const me=data?.me||'';attachment.allow(!!me&&!data?.blocked);
 el('session').hidden=!me;el('loginPanel').hidden=guest.hidden=!!me;
 if(me)el('loginPanel').open=false;
 guest.placeholder=tr('Ник гостя (необязательно)','Guest nickname (optional)');guest.setAttribute('aria-label',guest.placeholder);
 el('who').textContent=me+(roleLabel(data?.role)?' · '+roleLabel(data.role):'');el('who').className='name-'+(data?.role||'player');
 el('moderation').hidden=!['owner','admin'].includes(data?.role);
 el('chatAdmin').hidden=!staff();
 el('moderatorList').textContent=tr('Команда: ','Team: ')+(data?.mods?.map(m=>m.nick+' ('+roleLabel(m.role)+')').join(', ')||tr('Нет','None'));
 el('chatOnline').textContent=tr('Онлайн: ','Online: ')+(data?.online??'—');
 const blocked=el('blockedNotice');blocked.hidden=!data?.blocked;
 if(data?.blocked)blocked.textContent=tr('Вы заблокированы в чате','You are blocked from chat')+(data.blocked.expires?' · '+tr('до ','until ')+when(data.blocked.expires):' · '+tr('навсегда','permanently'))+(data.blocked.reason?' · '+data.blocked.reason:'');
 email.hidden=!register;email.required=register;
 const ownerRegistration=register&&nick.value.trim().normalize('NFKC').toLowerCase()==='nihron20';
 adminCode.hidden=!ownerRegistration;adminCode.required=ownerRegistration;
 adminCode.placeholder=tr('Код регистрации администратора','Admin registration code');adminCode.setAttribute('aria-label',adminCode.placeholder);
 email.placeholder=tr('Электронная почта','Email address');email.setAttribute('aria-label',email.placeholder);
 pass.placeholder=tr('Пароль','Password');pass.setAttribute('aria-label',pass.placeholder);
 pass.autocomplete=register?'new-password':'current-password';
 el('sign').textContent=register?tr('Регистрация','Register'):tr('Войти','Sign in');
 el('switchMode').textContent=register?tr('Уже есть аккаунт? Войти','Already registered? Sign in'):tr('Создать аккаунт','Create account')
}
nick.addEventListener('input',controls);
el('switchMode').onclick=()=>{register=!register;pass.value='';adminCode.value='';notice.textContent='';controls()};
async function access(action){
 if(el('sign').disabled)return;
 el('sign').disabled=el('out').disabled=true;
 notice.textContent='';
 try{
 const r=await api(action==='logout'?{action}:{action,nick:nick.value.trim(),password:pass.value,...(action==='register'?{email:email.value.trim(),adminCode:adminCode.value.trim()}:{})});
 pass.value='';email.value='';adminCode.value='';body.value='';attachment.clear();body.oninput();register=false;answer(null);
 data=null;draw();await load(0,true);if(action!=='logout'&&!data?.me)notice.textContent=tr('Вход не сохранён браузером. Разрешите файлы cookie для сайта и войдите снова.','Sign-in was not saved. Allow cookies for this site and sign in again.')
 }catch(e){notice.textContent=e===403?tr('Неверный код регистрации администратора.','Invalid admin registration code.'):e===409?tr('Ник уже занят','Nickname taken'):e===401?tr('Неверный ник или пароль','Incorrect nickname or password'):e===429?tr('Слишком много попыток. Повтори через 5 минут.','Too many attempts. Retry in 5 minutes.'):e===400?tr('Проверь ник и пароль. Допустимы буквы, цифры, точка, дефис и подчёркивание в нике.','Check password and nickname. Use letters, numbers, dot, dash or underscore for the nickname.'):tr('Нет связи с сервером. Обновите страницу и попробуйте снова.','Server unavailable. Reload and try again.')}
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
 const bottom=talk.scrollHeight-talk.scrollTop-talk.clientHeight<45||!talk.querySelector('article'),old=talk.scrollTop;
 talk.replaceChildren();
 el('older').hidden=!data?.more;
 if(!data){node('p',offline?tr('Нет связи. Обновите страницу и попробуйте снова.','Offline. Reload and try again.'):tr('Загрузка…','Loading…'),talk);return}
 const pin=el('pinnedMessage');pin.replaceChildren();pin.hidden=!data.pinned;
 if(data.pinned){node('strong',tr('Закреплено','Pinned')+' · '+data.pinned.nick,pin);SimText.render(node('p','',pin),data.pinned.body);if(data.pinned.hasImage)SimImage.show(pin,'chat',data.pinned.id);if(staff())node('button',tr('Открепить','Unpin'),pin).onclick=()=>adminAction({action:'unpin'})}
 drawAdmin();
 if(!data.rows.length)node('p',tr('Начни разговор — напиши первым!','Start the conversation!'),talk);
 for(const m of data.rows){
 const a=node('article','',talk);let author=a;
 if(!m.guest){author=node('a','',a);author.className='chat-author';author.href='/profile.html?nick='+encodeURIComponent(m.nick);if(m.avatarVersion){const img=node('img','',author);img.alt='';img.loading='lazy';img.src=SimApi.url('/api/avatar?nick='+encodeURIComponent(m.nick)+'&v='+m.avatarVersion)}}
 node('strong',m.nick+(m.guest?tr(' · гость',' · guest'):m.displayName?' · '+m.displayName:''),author).className='name-'+(m.role||'player');node('time',when(m.created),a);
 if(roleLabel(m.role))node('span',roleLabel(m.role),a).className='role-mark';
 if(m.author)node('blockquote',m.author+(m.guestQuote?tr(' · гость',' · guest'):'')+' · '+m.quote,a);
 if(m.body){const content=node('div','',a);content.className='body';SimText.render(content,m.body)}if(m.hasImage)SimImage.show(a,'chat',m.id);
 if(m.edited)node('span',tr('Изменено','Edited')+' · '+(m.editedBy||''),a).className='edited-mark';
 node('button',tr('Ответить','Reply'),a).onclick=()=>answer(m);
 if(m.canEdit??(staff()&&!data?.blocked&&(m.mine||m.role!=='owner')))node('button',tr('Редактировать','Edit'),a).onclick=()=>{editing=m;el('editAuthor').textContent=m.nick;editBody.required=!m.hasImage;editBody.value=m.body;el('editStatus').textContent='';editDialog.showModal();editBody.focus()};
 if(staff()){
 node('button',data.pinned?.id===m.id?tr('Открепить','Unpin'):tr('Закрепить','Pin'),a).onclick=()=>adminAction({action:data.pinned?.id===m.id?'unpin':'pin',messageId:m.id});
 if(!m.mine&&m.role!=='owner')node('button',tr('Блокировка','Block'),a).onclick=()=>openBan({messageId:m.id,nick:m.nick});
 }
 if(m.mine||staff())node('button',tr('Удалить','Delete'),a).onclick=()=>{if(confirm(tr('Удалить сообщение?','Delete this message?')))post({remove:m.id})}
 }
 talk.scrollTop=bottom?talk.scrollHeight:old;
 if(bottom){requestAnimationFrame(()=>{talk.scrollTop=talk.scrollHeight});for(const img of talk.querySelectorAll('img'))if(!img.complete)img.addEventListener('load',()=>{if(talk.scrollHeight-talk.scrollTop-talk.clientHeight<350)talk.scrollTop=talk.scrollHeight},{once:true})}
}
async function api(payload,cursor){
 const r=await SimApi.request('/api/chat?before='+(cursor||0),{cache:'no-store',credentials:'include',headers:{'X-Chat-Key':guestKey,'Content-Type':'application/json'},method:payload?'POST':'GET',body:payload?JSON.stringify(payload):undefined});
 if(!r.ok){const d=await r.json().catch(()=>({}));throw d.error==='blocked'?'blocked':r.status}return r.json()
}
function errorText(err){return err===403?tr('Недостаточно прав','Permission denied'):err===404?tr('Игрок или сообщение не найдены','Player or message not found'):tr('Не удалось выполнить действие','Could not complete action')}
async function adminAction(payload){
 try{await api(payload);await load(before,true);el('adminStatus').textContent=tr('Готово','Done')}
 catch(err){el('adminStatus').textContent=errorText(err);notice.textContent=errorText(err)}
}
function drawAdmin(){
 const bans=el('banList'),logs=el('logList');bans.replaceChildren();logs.replaceChildren();
 if(!staff())return;
 if(!data.bans?.length)node('p',tr('Нет блокировок','No active blocks'),bans);
 for(const b of data.bans||[]){const row=node('article','',bans);node('strong',b.nick,row);node('div',(b.expires?tr('До ','Until ')+when(b.expires):tr('Навсегда','Permanent'))+(b.reason?' · '+b.reason:''),row);node('button',tr('Разблокировать','Unblock'),row).onclick=()=>adminAction({action:'unban',banId:b.id})}
 const labels={grantAdminFailed:tr('Админ не назначен: аккаунт не найден','Admin not granted: account not found'),grantModerator:tr('Назначен модератор','Granted moderator'),grantAdmin:tr('Назначен админ','Granted admin'),revokeModerator:tr('Права сняты','Access revoked'),ban:tr('Блокировка','Blocked'),unban:tr('Разблокирован','Unblocked'),pin:tr('Закреплено','Pinned'),unpin:tr('Откреплено','Unpinned'),delete:tr('Удалено','Deleted'),edit:tr('Исправлено','Edited')};
 if(!data.history?.length)node('p',tr('Нет действий','No actions'),logs);
 for(const h of data.history||[]){const row=node('article','',logs);node('strong',(labels[h.action]||h.action)+(h.target?' · '+h.target:''),row);node('small',h.actor+' · '+when(h.created)+(h.detail?' · '+h.detail:''),row)}
}
const banDialog=el('banDialog');
function openBan(target){banTarget=target;el('banTarget').textContent=target.nick;el('banDuration').value='60';el('banReason').value='';el('banStatus').textContent='';banDialog.showModal()}
el('banForm').onsubmit=e=>{e.preventDefault();const v=el('banNick').value.trim();if(v)openBan({target:v,nick:v})};
el('cancelBan').onclick=()=>banDialog.close();
banDialog.addEventListener('close',()=>banTarget=null);
el('banDialogForm').onsubmit=async e=>{
 e.preventDefault();if(!banTarget)return;const button=e.submitter;if(button)button.disabled=true;
 try{await api({action:'ban',messageId:banTarget.messageId,target:banTarget.target,minutes:Number(el('banDuration').value),reason:el('banReason').value.trim()});banDialog.close();await load(before,true)}
 catch(err){el('banStatus').textContent=errorText(err)}finally{if(button)button.disabled=false}
};
el('cancelEdit').onclick=()=>editDialog.close();
 editDialog.addEventListener('close',()=>{editing=null;el('editStatus').textContent=''});
 editForm.onsubmit=async e=>{
 e.preventDefault();
 if(!editing||(!editBody.value.trim()&&!editing.hasImage))return;
 const submit=editForm.querySelector('[type=submit]');submit.disabled=true;
 try{await api({edit:editing.id,body:editBody.value.trim(),asAccount:!!data?.me});editDialog.close();await load(before,true)}
 catch(err){el('editStatus').textContent=err==='blocked'?tr('Вы заблокированы в чате','You are blocked from chat'):err===403?tr('Нет прав на редактирование','Permission denied'):err===404?tr('Сообщение удалено','Message deleted'):tr('Не удалось сохранить','Could not save')}
 finally{submit.disabled=false}
 };
 el('moderatorForm').onsubmit=async e=>{
 e.preventDefault();const button=e.submitter;
 if(!button)return;
 button.disabled=true;
 try{await api({action:button.value,target:el('moderatorNick').value.trim()});el('moderatorNick').value='';await load(before,true);el('moderatorStatus').textContent=tr('Права обновлены','Permissions updated')}
 catch(err){el('moderatorStatus').textContent=err===404?tr('Игрок не найден. Он должен зарегистрироваться.','Player not found. Registration required.'):tr('Не удалось обновить права','Could not update permissions')}
 finally{button.disabled=false}
 };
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
 try{await api({...payload,asAccount:!!data?.me,nick:guest.value.trim()});if(!data?.me){try{localStorage.simNick=guest.value.trim()}catch{}}if(!payload.remove){body.value='';attachment.clear();body.oninput();answer(null)}await load(0,true)}
 catch(e){if(e===401){await load(0,true);notice.textContent=tr('Войди снова','Sign in again');return}notice.textContent=e===423?tr('Ник занят. Войди или выбери другой.','Nickname reserved. Sign in or change it.'):e===422?tr('Ник — 2–24 символа без пробелов или оставь поле пустым.','Use 2–24 characters without spaces or leave it blank.'):e==='blocked'?tr('Отправка сообщений заблокирована.','You are blocked from posting.'):e===429?tr('Антиспам: подожди перед отправкой; не повторяй сообщения.','Anti-spam: wait and avoid duplicate messages.'):e===409?tr('Сообщение удалено. Отмени ответ.','Message deleted. Cancel your reply.'):tr('Не удалось выполнить действие. Повтори попытку.','Could not complete the action. Please retry.')}
 finally{send.disabled=false}
}
form.onsubmit=e=>{e.preventDefault();if(data?.blocked){notice.textContent=tr('Отправка сообщений заблокирована.','You are blocked from posting.');return}if(attachment.busy){notice.textContent=tr('Подождите, картинка обрабатывается.','Wait for the image to finish.');return}if(!body.value.trim()&&!attachment.image){notice.textContent=tr('Введи сообщение или прикрепи картинку','Enter a message or attach an image');return}post({body:body.value.trim(),parent:parent?.id,...(attachment.image?{image:attachment.image}:{})})};
body.oninput=()=>el('count').textContent=body.value.length+' / 500';
body.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}};
el('live').onclick=()=>load(0,true);el('older').onclick=()=>load(data.rows[0].id,true);
el('lang').addEventListener('click',draw);draw();
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)load()}).observe(el('room'));
setInterval(()=>{if(visible&&!document.hidden)load(before)},6000)
})();
