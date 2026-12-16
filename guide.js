const menu=document.querySelector('.hamb'),nav=document.querySelector('nav');
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'));
nav.onclick=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')};
const perks=[
['Медик','Field Medic','Лечение и поддержка отряда. Следи за состоянием союзников.','Keep teammates healthy and cover their retreat.',0],
['Берсерк','Berserker','Ближний бой и защита передней линии.','Close combat and frontline defence.',4],
['Коммандо','Commando','Обнаружение невидимых противников и контроль мелких зедов.','Spot hidden enemies and keep smaller zeds under control.',3],
['Снайпер','Sharpshooter','Точность и высокий урон по одиночным целям.','Precision and high single-target damage.',2],
['Техник','Support Specialist','Поддержка команды и укрепление дверей.','Squad support and door reinforcement.',1],
['Поджигатель','Firebug','Огненный урон по группам противников.','Fire damage against groups of zeds.',5],
['Подрывник','Demolitionist','Урон по площади и сдерживание больших групп.','Area damage and crowd control.',6],
['Ганлишер','Gunlisher','Дополнительный перк SimHost. Бонусы по уровням смотри в игре.','SimHost custom perk. Check the in-game menu for level bonuses.',7],
['Инженер','Engineer','Серверный перк для тех, кто хочет попробовать новый класс. Умения указаны в игре.','A custom class for SimHost. See the in-game perk menu for abilities.',8]];
let mode=0,stars=new Set();
const $=id=>document.getElementById(id),level=$('level');
try{stars=new Set(JSON.parse(localStorage.kffav||'[]'));level.value=Math.min(15,Math.max(1,Number(localStorage.kflvl)||1))}catch{}
function progress(){
 const n=+level.value,next=[11,12,13,15].find(x=>x>n);
 $('num').textContent=n+' / 15';
 $('next').textContent=next?(en?'Next unlock at level ':'Следующее открытие на уровне ')+next:(en?'Max level':'Максимальный уровень');
 try{localStorage.kflvl=n}catch{}
}
level.oninput=progress;
function render(){
 progress();
 const labels=en?['All','Classic','SimHost','★ Favourites']:['Все','Классика','SimHost','★ Избранное'];
 $('filters').innerHTML=labels.map((l,i)=>'<button aria-pressed="'+(mode===i)+'">'+l+'</button>').join('');
 Array.from($('filters').children).forEach((b,i)=>b.onclick=()=>{mode=i;render()});
 $('cards').innerHTML=perks.map((p,i)=>mode===1&&i>6||mode===2&&i<7||mode===3&&!stars.has(i)?'':`<article><div class="cardtop"><span aria-hidden="true" class="emblem ${[1,3,6,8].includes(p[4])?'deep':''}" style="background-position:-5px -${7+70*p[4]}px"></span><div><h3>${p[+en]}</h3><small>${labels[i>6?2:1]}</small></div><button class="star" data-i="${i}" aria-label="${labels[3]} · ${p[+en]}" aria-pressed="${stars.has(i)}">${stars.has(i)?'★':'☆'}</button></div><p>${p[2+Number(en)]}</p></article>`).join('')||'<p>'+(en?'Select ☆ on a perk to save it here.':'Нажми ☆ на карточке перка, чтобы добавить его сюда.')+'</p>';
 document.querySelectorAll('.star').forEach(b=>b.onclick=()=>{let i=+b.dataset.i;if(!stars.delete(i))stars.add(i);try{localStorage.kffav=JSON.stringify([...stars])}catch{}render()})
}
render();
