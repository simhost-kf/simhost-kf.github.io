(()=>{
 const tips=[
 ['Нажмите Е, чтобы купить броню у призрака за 300.','Press E to buy armour from the ghost for 300.'],
 ['Заходите поиграть и получайте ×3 бонус на выходных и праздниках!','Join the game and get a ×3 bonus on weekends and holidays!'],
 ['Зовите друзей и получайте супербонус к прокачке!','Invite your friends and get a huge progression bonus!'],
 ['Заходите в Discord и спрашивайте по всем вопросам.','Join our Discord and ask us anything.'],
 ['Есть вопросы? Спросите в чатике на сайте!','Have questions? Ask in the website chat!'],
 ['В SimHost нет доната. Все бонусы можно получить играя!','SimHost has no paid perks. Earn bonuses by playing!'],
 ['Выбирайте карту посложнее, если хотите быстрее прокачаться.','Choose a harder map if you want to level up faster.'],
 ['Попробуй все девять перков — найди своего любимчика!','Try all nine perks and find your favourite!'],
 ['Заглядывайте в Discord: там выходят новости обновлений.','Check Discord for update news!'],
 ['Держитесь вместе: отряд сильнее одиночки!','Stick together — a squad is stronger than a lone player!'],
 ['Не забывай лечиться и помогать своим союзникам.','Remember to heal yourself and your teammates.'],
 ['Выбирай перк под состав команды и сложность карты.','Choose your perk to suit the squad and map difficulty.'],
 ['Проверяй боеприпасы перед началом новой волны.','Check your ammo before the next wave starts.'],
 ['На 11–15 уровнях открываются новые спец-пушки.','New special weapons unlock at levels 11–15.'],
 ['Достиг 15-го уровня? Попробуй престиж!','Reached level 15? Try prestige!'],
 ['Не наступай на мины подрывника и не стой на линии огня.','Stay clear of mines and your teammates’ line of fire.'],
 ['Голосуйте за сложность вместе — никто не обязан играть в одиночку.','Vote on difficulty together — nobody has to play alone.'],
 ['Сложные карты дают дополнительную прокачку команде.','Harder maps grant the team extra progression.'],
 ['Если падает FPS, попробуй отключить мешающие эффекты в ESC-меню.','If FPS drops, try disabling distracting effects in the ESC menu.'],
 ['Ищи отряд в чате или в нашем Discord.','Find a squad in chat or on our Discord.'],
 ['Чем лучше команда работает вместе, тем легче пережить волны.','The better your teamwork, the easier it is to survive each wave.'],
 ['Я призрак SimHost. Не пугайся, я на вашей стороне!','I am the SimHost ghost. Do not worry, I am on your side!']
 ];
 const output=document.getElementById('ghostTip'),ghost=document.getElementById('ghostToggle'),next=document.getElementById('ghostNext');
 if(!output||!ghost||!next)return;
 const mascot=document.getElementById('mascot'),dock=document.getElementById('ghostDock');
 let current=-1;
 let minimized=false;
 try{minimized=localStorage.getItem('simhostGhostMinimized')==='1'}catch{}
 const language=()=>document.documentElement.lang==='en'?1:0;
 function applyDock(){
  mascot?.classList.toggle('minimized',minimized);if(!dock)return;
  dock.textContent=minimized?'+':'−';
  const label=language()?(minimized?'Expand ghost':'Minimize ghost'):(minimized?'Развернуть призрака':'Свернуть призрака');dock.setAttribute('aria-label',label);dock.title=label;
 }
 function toggleDock(){minimized=!minimized;try{localStorage.setItem('simhostGhostMinimized',minimized?'1':'0')}catch{}applyDock()}
 dock?.addEventListener('click',toggleDock);
 applyDock();
 function show(random=true){
  applyDock();
  if(random){let n=Math.floor(Math.random()*(tips.length-(current>=0?1:0)));if(n>=current&&current>=0)n++;current=n}
  if(current<0)current=0;
  output.textContent=tips[current][language()];
  ghost.setAttribute('aria-label',language()?'Show another ghost tip':'Следующий совет призрака');
 }
 ghost.addEventListener('click',()=>{if(minimized)toggleDock();show()});
 next.addEventListener('click',()=>show());
 document.getElementById('lang')?.addEventListener('click',()=>show(false));
 show();
 setInterval(()=>{if(!document.hidden)show()},18000);
})();
