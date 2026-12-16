
const menu=document.querySelector('.hamb'),nav=document.querySelector('nav');
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'));
nav.onclick=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')};

const perks=[
['Медик','Field Medic','Танк с лучшей выживаемостью в отряде. Лечит и усиливает союзников, воскрешает павших и ослабляет зедов.','The toughest tank in the squad. Heals and buffs teammates, revives fallen allies and weakens zeds.','Пистолеты-пулемёты и различные инъекции','Submachine guns and a range of injections',0],

['Берсерк','Berserker','Ловкий боец, который отвлекает на себя толпу и водит босса за собой. Сражается врукопашную и уклоняется от ударов.','An agile fighter who draws the horde away from teammates and kites the boss. Fights up close and dodges incoming blows.','Оружие ближнего боя','Melee weapons',4],

['Коммандо','Commando','Наносит самый высокий урон по одной цели и отлично справляется с мелкими зедами вблизи. Плата за такой урон — низкая выживаемость.','Deals the highest single-target damage and clears small zeds at close range. The trade-off is low survivability.','Автоматы и пулемёты','Assault rifles and machine guns',3],

['Снайпер','Sharpshooter','Наносит огромный урон крупным зедам попаданиями в голову. Лучше всех оглушает босса на любой дистанции.','Deals massive headshot damage to large zeds. Excels at stunning the boss at any range.','Снайперские винтовки','Sniper rifles',2],

['Техник','Support Specialist','В упор эффективен почти против любого зеда. Снабжает отряд боеприпасами и бронежилетами, а двери заваривает лучше всех.','Excels at point-blank range against nearly any zed. Supplies the squad with ammo and body armour and is the best door welder on the team.','Дробовики','Shotguns',1],

['Поджигатель','Firebug','Быстрее всех сжигает толпы мелких зедов и заметно ослабляет остальных противников.','Burns through crowds of small zeds faster than any other perk and significantly weakens the rest.','Огнемёты','Flamethrowers',5],

['Подрывник','Demolitionist','Подрывает целые толпы зедов. Справляется даже с крупными монстрами.','Blasts through entire hordes of zeds, including the biggest specimens.','Гранатомёты и мины','Grenade launchers and mines',6],

['Ганлишер','Gunlisher','Ловкий и живучий боец. Постоянно перемещается, ведёт перестрелки в упор и уверенно справляется почти со всеми зедами.','Quick and resilient, the Gunlisher stays on the move and can take on almost any zed at point-blank range.','Пистолеты и револьверы','Pistols and revolvers',7],

['Инженер','Engineer','Универсальный экспериментальный перк. Замедляет и ослабляет врагов, воскрешает союзников и улучшает их оружие.','A versatile experimental perk. Slows and weakens enemies, revives teammates and upgrades their weapons.','Научное и фантастическое оружие','Experimental and sci-fi weapons',8]
];

const $=id=>document.getElementById(id),level=$('level');

try{
level.value=Math.min(15,Math.max(1,Number(localStorage.kflvl)||1));
}catch{}

function progress(){
const n=+level.value,next=[11,12,13,15].find(x=>x>n);
$('num').textContent=n+' / 15';
$('next').textContent=next?(en?'Next unlock at level ':'Следующее открытие на уровне ')+next:(en?'Max level':'Максимальный уровень');
try{localStorage.kflvl=n}catch{}
}

level.oninput=progress;

const perkStyles=document.createElement('style');

perkStyles.textContent=`
#perks #filters{display:none}
#perks #cards{
display:block;
margin-top:26px;
border-bottom:1px solid #403d3a;
}
#perks #cards details{
padding:0;
border-top:1px solid #413937;
}
#perks #cards summary{
display:flex;
align-items:center;
gap:18px;
padding:12px 16px;
font-size:18px;
text-transform:none;
letter-spacing:0;
cursor:pointer;
list-style:none;
}
#perks #cards summary::-webkit-details-marker{
display:none;
}
#perks #cards summary::after{
content:"+";
margin-left:auto;
color:#ff604d;
font-size:22px;
}
#perks #cards details[open] summary::after{
content:"−";
}
#perks #cards summary:hover,
#perks #cards details[open]{
background:#1b1a1b;
}
#perks #cards details[open]{
box-shadow:inset 3px 0 #db291d;
}
#perks #cards summary:focus-visible{
outline:2px solid #ff7865;
outline-offset:-2px;
}
#perks #cards .info{
padding:0 32px 24px 90px;
}
#perks #cards p{
margin:0 0 16px;
max-width:720px;
color:#e2ddd8;
}
#perks #cards .special{
max-width:720px;
border-top:1px solid #423a37;
padding-top:13px;
font-size:15px;
}
#perks #cards .special b{
display:block;
color:#ff7865;
text-transform:uppercase;
letter-spacing:1.4px;
font-size:14px;
margin-bottom:4px;
}
@media(max-width:640px){
#perks #cards summary{
padding:10px;
gap:12px;
font-size:16px;
}
#perks #cards .info{
padding:4px 16px 20px;
}
}
`;

document.head.appendChild(perkStyles);

const prestige=document.querySelector('#perks > p span[data-en]');

if(prestige){
prestige.dataset.ru='На SimHost можно прокачать каждый из 9 перков до 15-го уровня. Для опытных игроков есть система престижей.';
prestige.dataset.en='Level up each of the 9 perks to level 15. Experienced players can take on the prestige system.';
}

function render(){
progress();

if(prestige){
prestige.textContent=en?prestige.dataset.en:prestige.dataset.ru;
}

const open=new Set(Array.from($('cards').querySelectorAll('details[open]'),d=>d.dataset.perk));

$('cards').innerHTML=perks.map((p,i)=>`
<details data-perk="${i}"${open.has(String(i))?' open':''}>
<summary>
<span aria-hidden="true" class="emblem ${[1,3,6,8].includes(p[6])?'deep':''}" style="background-position:-5px -${7+70*p[6]}px"></span>
${p[Number(en)]}
</summary>
<div class="info">
<p>${p[2+Number(en)]}</p>
<div class="special">
<b>${en?'Specialisation':'Специализация'}</b>
${p[4+Number(en)]}
</div>
</div>
</details>
`).join('');
}

render();
