(()=>{
 const $=id=>document.getElementById(id),auth=$('forumAuth'),topicForm=$('topicForm'),replyForm=$('replyForm');
 const topicAttachment=SimImage.make(topicForm),replyAttachment=SimImage.make(replyForm);
 const nodes=[...document.querySelectorAll('[data-en]')];nodes.forEach(n=>n.dataset.ru=n.textContent);
 let en=false;try{en=localStorage.simhostLang==='en'}catch{}
 const t=(ru,eng)=>en?eng:ru;
 const cats={general:['Общее обсуждение','General discussion'],help:['Помощь и вопросы','Help and questions'],ideas:['Предложения','Suggestions'],bugs:['Ошибки и проблемы','Bugs and issues'],team:['Поиск команды','Find a squad']};
 const category=c=>cats[c]?.[en?1:0]||c;
 let registering=false,identity={me:'',role:'guest',canDelete:false},state=null,topicId=0,page=1,sequence=0;
 const when=ms=>new Date(ms).toLocaleString(en?'en-GB':'ru-RU',{dateStyle:'short',timeStyle:'short'});
 const role=()=>identity.role==='owner'?t('Главный администратор','Owner'):identity.role==='admin'?t('Администратор','Administrator'):identity.role==='moderator'?t('Модератор','Moderator'):t('Участник','Member');
 const note=(msg='')=>$('forumNotice').textContent=msg;
 const node=(tag,cls,text,parent)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;if(parent)parent.append(e);return e};
 const button=(cls,txt,parent,callback)=>{const b=node('button',cls,txt,parent);b.type='button';b.onclick=callback;return b};
 function translate(){document.documentElement.lang=en?'en':'ru';$('lang').textContent=en?'RU':'EN';nodes.forEach(n=>n.textContent=en?n.dataset.en:n.dataset.ru);$('topicSearch').placeholder=t('Название или текст','Title or text');drawAuth();if(state)render()}
 translate();
 $('lang').onclick=()=>{en=!en;try{localStorage.simhostLang=en?'en':'ru'}catch{}translate()};
 function drawAuth(){
  $('authHeading').textContent=registering?t('Регистрация','Register'):t('Вход','Sign in');
  $('authSubmit').textContent=registering?t('Создать аккаунт','Create account'):t('Войти','Sign in');
  $('authSwitch').textContent=registering?t('Уже есть аккаунт? Войти','Already registered? Sign in'):t('Создать аккаунт','Create account');
  $('emailField').hidden=!registering;auth.elements.email.required=registering;
  auth.elements.password.autocomplete=registering?'new-password':'current-password';
  const reserved=registering&&auth.elements.nick.value.trim().normalize('NFKC').toLowerCase()==='nihron20';
  $('adminField').hidden=!reserved;auth.elements.adminCode.required=reserved;
 }
 function openAuth(){if(identity.me)return;$('authPanel').hidden=false;drawAuth();$('authPanel').scrollIntoView({behavior:'smooth',block:'center'});auth.elements.nick.focus({preventScroll:true})}
 $('forumSignIn').onclick=openAuth;$('replyLogin').onclick=openAuth;$('closeAuth').onclick=()=>$('authPanel').hidden=true;
 $('authSwitch').onclick=()=>{registering=!registering;auth.elements.password.value='';auth.elements.adminCode.value='';$('authNotice').textContent='';drawAuth()};
 auth.elements.nick.addEventListener('input',drawAuth);
 async function request(path,body){
  const r=await SimApi.request(path,{method:body?'POST':'GET',credentials:'include',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error('request'),{status:r.status,data:d});return d
 }
 function explain(e){return e.status===401?t('Войдите в аккаунт.','Sign in first.'):e.status===403?(e.data?.error==='forum_blocked'?t('Вам запрещено писать на форуме.','You are blocked from posting on the forum.'):t('Недостаточно прав.','Permission denied.')):e.status===404?t('Тема или сообщение не найдены.','Topic or reply not found.'):e.status===429?t('Подождите немного перед следующей публикацией.','Please wait before posting again.'):e.status===400?t('Проверьте заполненные поля.','Check the form.'):t('Форум временно недоступен. Обновите страницу и попробуйте снова.','Forum unavailable. Reload and try again.')}
 auth.onsubmit=async e=>{
  e.preventDefault();const b=$('authSubmit');if(b.disabled)return;b.disabled=true;$('authNotice').textContent='';
  try{await request('/api/chat',registering?{action:'register',nick:auth.elements.nick.value.trim(),password:auth.elements.password.value,email:auth.elements.email.value.trim(),adminCode:auth.elements.adminCode.value.trim()}:{action:'login',nick:auth.elements.nick.value.trim(),password:auth.elements.password.value});
   auth.reset();registering=false;$('authPanel').hidden=true;drawAuth();await load();note(identity.me?t('Вы вошли в аккаунт.','Signed in.'):t('Вход не сохранён браузером. Разрешите файлы cookie для сайта и войдите снова.','Sign-in was not saved. Allow cookies for this site and sign in again.'))
  }catch(err){$('authNotice').textContent=err.status===409?t('Этот ник уже занят.','Nickname already taken.'):err.status===401?t('Неверный ник или пароль.','Incorrect nickname or password.'):err.status===403?t('Неверный код регистрации администратора.','Invalid admin registration code.'):err.status===429?t('Слишком много попыток. Повторите через 5 минут.','Too many attempts. Try again in 5 minutes.'):explain(err)}
  finally{b.disabled=false}
 };
 $('forumOut').onclick=async()=>{try{await request('/api/chat',{action:'logout'});identity={me:'',role:'guest',canDelete:false};topicAttachment.clear();replyAttachment.clear();$('createPanel').hidden=true;await load();note(t('Вы вышли из аккаунта.','Signed out.'))}catch(e){note(explain(e))}};
 function renderIdentity(){
  $('forumIdentity').textContent=identity.me?identity.me+' · '+role():t('Вы не вошли в аккаунт','You are not signed in');
  $('forumSignIn').hidden=!!identity.me;$('forumOut').hidden=!identity.me;
  $('replyForm').hidden=!identity.me||!!identity.blocked;$('replySignIn').hidden=!!identity.me;
  if(identity.me)$('authPanel').hidden=true;renderModeration();
 }
 function renderPager(id,total,size,now){
  const host=$(id);host.replaceChildren();const pages=Math.max(1,Math.ceil(total/size));if(pages<=1)return;
  const prev=button('secondary',t('Назад','Previous'),host,()=>{page--;load()});prev.disabled=now<=1;
  node('span','',t('Страница ','Page ')+now+' / '+pages,host);
  const next=button('secondary',t('Далее','Next'),host,()=>{page++;load()});next.disabled=now>=pages;
 }
 function deleteControl(root,action,id){
  if(!identity.canDelete)return;
  button('delete',action==='deleteTopic'?t('Удалить тему','Delete topic'):t('Удалить ответ','Delete reply'),root,async()=>{
   if(!confirm(action==='deleteTopic'?t('Удалить тему и все её ответы?','Delete this topic and all its replies?'):t('Удалить этот ответ?','Delete this reply?')))return;
   try{await request('/api/forum',{action,id});if(action==='deleteTopic'){location.hash='';route()}else await load();note(t('Удалено.','Deleted.'))}catch(e){note(explain(e))}
  });
 }
 function renderAuthor(parent,p){const link=node('a','author-link',undefined,parent);link.href='/profile.html?nick='+encodeURIComponent(p.authorNick);if(p.avatarVersion){const img=node('img','',undefined,link);img.alt='';img.loading='lazy';img.src=SimApi.url('/api/avatar?nick='+encodeURIComponent(p.authorNick)+'&v='+p.avatarVersion)}node('span','author',p.authorNick+(p.displayName?' · '+p.displayName:''),link)}
 const emoji=[['like','👍','Нравится','Like'],['dislike','👎','Не нравится','Dislike'],['laugh','😂','Смешно','Laugh'],['fire','🔥','Огонь','Fire'],['heart','❤️','Сердце','Heart'],['wow','😮','Удивление','Wow']];
 async function mutate(payload,success){try{await request('/api/forum',payload);await load();if(success)note(success)}catch(e){note(explain(e))}}
 function reactionBar(root,p,kind){
  if(!(identity.features>=2))return;const box=node('div','reaction-bar',undefined,root);
  for(const [key,icon,ru,eng] of emoji){const b=button('reaction reaction-'+key,icon+' '+(p.reactions?.[key]||0),box,async()=>{if(!identity.me){openAuth();return}if(identity.blocked){note(t('Вам запрещено писать на форуме.','You are blocked from posting.'));return}b.disabled=true;try{await mutate({action:'react',kind,id:p.id,reaction:key});const next=Array.from(document.querySelectorAll('.reaction-'+key)).find(el=>el.dataset.target===kind+'-'+p.id);if(next){next.classList.add('react-pop');setTimeout(()=>next.classList.remove('react-pop'),600)}}finally{b.disabled=false}});b.title=t(ru,eng);b.setAttribute('aria-label',t(ru,eng)+' '+(p.reactions?.[key]||0));b.dataset.target=kind+'-'+p.id;b.setAttribute('aria-pressed',String(p.myReaction===key));}
 }
 function pinButton(root,p){button('secondary',p.pinned?t('Открепить','Unpin'):t('📌 Закрепить','📌 Pin'),root,()=>mutate({action:p.pinned?'unpinTopic':'pinTopic',id:p.id},t('Готово.','Done.')))}
 const dialog=node('dialog','forum-modal',undefined,document.body);
 function openModal(heading,fields,onSave,saveLabel=t('Сохранить','Save'),imageOptions=null){
  dialog.replaceChildren();node('h2','',heading,dialog);const form=node('form','form',undefined,dialog);const inputs={};
  for(const f of fields){
   const label=node('label','',undefined,form);node('span','',f.label,label);
   const input=node(f.options?'select':f.multiline?'textarea':'input','',undefined,label);
   if(f.options)for(const [value,title] of f.options){const o=node('option','',title,input);o.value=value}
   if(f.max)input.maxLength=f.max;if(f.multiline)input.rows=7;input.value=f.value??'';input.required=!!f.required;inputs[f.key]=input;
  }
  const attachment=imageOptions?SimImage.make(form):null;
  if(imageOptions?.hasImage)node('small','form-note',t('Существующая картинка сохранится, если не выбрать новую.','The existing image will be kept unless you choose a new one.'),form);
  const status=node('p','form-note','',form);const row=node('div','forum-actions',undefined,form);
  const save=node('button','action',saveLabel,row);save.type='submit';button('secondary',t('Отмена','Cancel'),row,()=>dialog.close());
  form.onsubmit=async e=>{e.preventDefault();status.textContent='';if(attachment?.busy){status.textContent=t('Дождитесь подготовки картинки.','Wait for the image to finish processing.');return}if(attachment&&!inputs.body.value.trim()&&!attachment.image&&!imageOptions.hasImage){status.textContent=t('Добавьте текст или картинку.','Enter text or add an image.');return}save.disabled=true;try{const values=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value]));if(attachment?.image)values.image=attachment.image;await onSave(values);dialog.close();await load();note(t('Готово.','Done.'))}catch(e){status.textContent=explain(e)}finally{save.disabled=false}};
  dialog.showModal();Object.values(inputs)[0]?.focus()
 }
 function editPost(p,original){
  const fields=[];if(original){fields.push({key:'title',label:t('Название','Title'),value:p.title,max:120,required:true},{key:'category',label:t('Категория','Category'),value:p.category,options:Object.keys(cats).map(k=>[k,category(k)])})}
  fields.push({key:'body',label:t('Текст','Text'),multiline:true,value:p.body,max:original?6000:4000,required:!(identity.features>=3)&&!p.hasImage});
  openModal(t('Редактировать','Edit'),fields,v=>request('/api/forum',{action:original?'editTopic':'editPost',id:p.id,...v}),t('Сохранить','Save'),identity.features>=3?{hasImage:!!p.hasImage}:null)
 }
 function banUser(nick=''){
  openModal(t('Блокировка на форуме','Forum ban'),[{key:'target',label:t('Ник игрока','Nickname'),value:nick,max:24,required:true},{key:'minutes',label:t('Срок','Duration'),value:'60',options:[['10',t('10 минут','10 minutes')],['60',t('1 час','1 hour')],['1440',t('1 день','1 day')],['10080',t('7 дней','7 days')],['0',t('Навсегда','Permanent')]]},{key:'reason',label:t('Причина','Reason'),max:160}],v=>request('/api/forum',{action:'banUser',...v,minutes:Number(v.minutes)}),t('Заблокировать','Ban'))
 }
 function postActions(root,p,original){
  if(!(identity.features>=2))return;
  if(original&&identity.canDelete)pinButton(root,p);
  if(p.canEdit&&!identity.blocked)button('secondary',t('Редактировать','Edit'),root,()=>editPost(p,original));
  if(p.canBan)button('secondary',t('Блокировать','Ban'),root,()=>banUser(p.authorNick));
  reactionBar(root,p,original?'topic':'reply')
 }
 function renderModeration(){
  const host=$('forumModeration'),blocked=$('forumBlocked');if(!host||!blocked)return;
  blocked.hidden=!identity.blocked;blocked.textContent=identity.blocked?t('Вы заблокированы на форуме','You are blocked on the forum')+(identity.blocked.expires?' · '+when(identity.blocked.expires):' · '+t('навсегда','permanently'))+(identity.blocked.reason?' · '+identity.blocked.reason:''):'';
  host.hidden=!(identity.canDelete&&identity.features>=2);host.replaceChildren();
  if(host.hidden)return;node('summary','',t('Управление блокировками форума','Manage forum bans'),host);
  const body=node('div','forum-ban-list',undefined,host);button('secondary',t('Заблокировать игрока','Ban player'),body,()=>banUser());
  for(const b of identity.bans){const line=node('div','forum-actions',undefined,body);node('span','',b.nick+' · '+(b.expires?when(b.expires):t('навсегда','permanent'))+(b.reason?' · '+b.reason:''),line);button('secondary',t('Разблокировать','Unban'),line,()=>mutate({action:'unbanUser',target:b.nick}))}
 }
 function renderPost(p,root,original=false){
  const a=node('article',original?'discussion':'reply',undefined,root);
  if(original){node('div','topic-category',(p.pinned?'📌 '+t('Закреплено','Pinned')+' · ':'')+category(p.category),a);node('h2','',p.title,a)}
  const meta=node('div','post-meta',undefined,a);renderAuthor(meta,p);node('time','',when(p.created),meta);
  if(p.body){const content=node('div','post-body',undefined,a);SimText.render(content,p.body,true)}if(p.hasImage)SimImage.show(a,original?'topic':'reply',p.id);if(p.edit)node('small','edited-info',t('Изменено: ','Edited: ')+p.edit.editedBy+' · '+when(p.edit.editedAt),a);const actions=node('div','forum-actions',undefined,a);postActions(actions,p,original);deleteControl(actions,original?'deleteTopic':'deletePost',p.id);return a
 }
 function render(){
  if(!state)return;
  identity={me:state.me,role:state.role,canDelete:state.canDelete,features:state.features,blocked:state.blocked,bans:state.bans||[]};renderIdentity();
  $('listView').hidden=!!topicId;$('topicView').hidden=!topicId;
  if(topicId){
   $('topicDetail').replaceChildren();renderPost(state.topic,$('topicDetail'),true);
   const root=$('replyList');root.replaceChildren();
   if(!state.posts.length)node('div','empty',t('Пока нет ответов. Начните обсуждение!','No replies yet. Start the discussion!'),root);
   state.posts.forEach(p=>renderPost(p,root));renderPager('replyPager',state.total,state.pageSize,state.page)
  }else{
   const root=$('topicList');root.replaceChildren();
   if(!state.topics.length)node('div','empty',$('topicSearch').value||$('categoryFilter').value?t('Темы не найдены.','No matching topics.'):t('Тем пока нет. Создайте первую!','No topics yet. Create the first one!'),root);
   for(const p of state.topics){
    const row=node('article','topic-row'+(p.pinned?' pinned-topic':''),undefined,root);const details=node('div','',undefined,row);node('div','topic-category',(p.pinned?'📌 '+t('Закреплено','Pinned')+' · ':'')+category(p.category),details);
    const link=node('a','topic-title',p.title,details);link.href='#topic/'+p.id;
    const meta=node('div','topic-meta',t('Автор: ','By '),details);renderAuthor(meta,p);node('span','', ' · '+when(p.created),meta);
    const stats=node('div','topic-stat',undefined,row);node('strong','',String(p.replies),stats);node('span','',t('Ответов','Replies'),stats);
    node('div','topic-date',t('Последняя активность: ','Last activity: ')+when(p.updated),row);if(identity.features>=2){const actions=node('div','topic-list-actions',undefined,details);if(identity.canDelete)pinButton(actions,p);reactionBar(actions,p,'topic')}
   }
   renderPager('listPager',state.total,state.pageSize,state.page)
  }
 }
 async function load(attempt=0){
  const id=++sequence,requestedTopic=topicId;
  const params=new URLSearchParams({page:String(page)});
  if(requestedTopic)params.set('topic',String(requestedTopic));else{params.set('category',$('categoryFilter').value);params.set('q',$('topicSearch').value.trim())}
  try{const next=await request('/api/forum?'+params);if(id!==sequence)return;
   if(page>1&&next.total<=(page-1)*next.pageSize){page=Math.max(1,Math.ceil(next.total/next.pageSize));return load()}
   state=next;render();if($('forumNotice').dataset.loadError==='1'){note();delete $('forumNotice').dataset.loadError}
  }catch(e){if(id!==sequence)return;if(e.status===404&&requestedTopic){history.replaceState(null,'',location.pathname);topicId=0;page=1;state=null;await load();return}const host=$('forumNotice');host.dataset.loadError='1';note(explain(e));if(!state){const root=$(requestedTopic?'topicDetail':'topicList');root.replaceChildren(node('div','empty',t('Не удалось загрузить данные.','Could not load data.')))}button('secondary',t('Повторить загрузку','Retry loading'),host,()=>load());if(attempt===0&&(!e.status||e.status>=500))setTimeout(()=>{if(id===sequence&&!document.hidden)load(1)},3500)}
 }
 function route(){
  const match=location.hash.match(/^#topic\/(\d+)$/);topicId=match?Number(match[1]):0;page=1;state=null;note();
  $('createPanel').hidden=true;$('listView').hidden=!!topicId;$('topicView').hidden=!topicId;
  if(topicId){$('topicDetail').replaceChildren(node('div','empty',t('Загрузка…','Loading…')));$('replyList').replaceChildren()}else $('topicList').replaceChildren(node('div','empty',t('Загрузка…','Loading…')));
  load()
 }
 window.addEventListener('hashchange',route);
 $('backTopics').onclick=()=>{location.hash='';};
 $('forumFilter').onsubmit=e=>{e.preventDefault();page=1;load()};
 $('categoryFilter').onchange=()=>{page=1;load()};
 $('newTopic').onclick=()=>{if(!identity.me){openAuth();note(t('Войдите, чтобы создать тему.','Sign in to create a topic.'));return}if(identity.blocked){note(t('Вам запрещено писать на форуме.','You are blocked from posting.'));return}$('createPanel').hidden=false;topicForm.elements.title.focus();$('createPanel').scrollIntoView({behavior:'smooth',block:'center'})};
 $('cancelTopic').onclick=()=>$('createPanel').hidden=true;
 topicForm.onsubmit=async e=>{
  e.preventDefault();const b=e.submitter;if(b.disabled)return;if(topicAttachment.busy||(!topicForm.elements.body.value.trim()&&!topicAttachment.image)){note(t('Добавьте текст или дождитесь подготовки картинки.','Enter text or wait for your image.'));return}b.disabled=true;note();
  try{const d=await request('/api/forum',{action:'createTopic',title:topicForm.elements.title.value,category:topicForm.elements.category.value,body:topicForm.elements.body.value,...(topicAttachment.image?{image:topicAttachment.image}:{})});topicForm.reset();topicAttachment.clear();$('createPanel').hidden=true;if(d.id)location.hash='topic/'+d.id;else await load()}
  catch(err){note(explain(err));if(err.status===401){identity.me='';openAuth()}}finally{b.disabled=false}
 };
 replyForm.onsubmit=async e=>{
  e.preventDefault();const b=e.submitter;if(b.disabled)return;if(replyAttachment.busy||(!replyForm.elements.body.value.trim()&&!replyAttachment.image)){note(t('Добавьте текст или дождитесь подготовки картинки.','Enter text or wait for your image.'));return}b.disabled=true;note();
  try{await request('/api/forum',{action:'reply',topicId,body:replyForm.elements.body.value,...(replyAttachment.image?{image:replyAttachment.image}:{})});replyForm.reset();replyAttachment.clear();page=Math.ceil(((state?.total||0)+1)/(state?.pageSize||20));await load();note(t('Ответ опубликован.','Reply published.'))}
  catch(err){note(explain(err));if(err.status===401){identity.me='';openAuth()}}finally{b.disabled=false}
 };
 route();
})();
