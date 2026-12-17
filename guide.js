const menu=document.querySelector('.hamb'),nav=document.querySelector('nav');
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'));
nav.onclick=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')};
const perks=[
 [
  "Медик",
  "Field Medic",
  "Танк с лучшей выживаемостью в отряде. Лечит и усиливает союзников, воскрешает павших и ослабляет зедов.",
  "The toughest tank in the squad. Heals and buffs teammates, revives fallen allies and weakens zeds.",
  0,
  "Пистолеты-пулемёты и различные инъекции",
  "Submachine guns and a range of injections"
 ],
 [
  "Берсерк",
  "Berserker",
  "Ловкий боец, который отвлекает на себя толпу и водит босса за собой. Сражается врукопашную и уклоняется от ударов.",
  "An agile fighter who draws the horde away from teammates and kites the boss. Fights up close and dodges incoming blows.",
  4,
  "Оружие ближнего боя",
  "Melee weapons"
 ],
 [
  "Коммандо",
  "Commando",
  "Наносит самый высокий урон по одной цели и отлично справляется с мелкими зедами вблизи. Плата за такой урон — низкая выживаемость.",
  "Deals the highest single-target damage and clears small zeds at close range. The trade-off is low survivability.",
  3,
  "Автоматы и пулемёты",
  "Assault rifles and machine guns"
 ],
 [
  "Снайпер",
  "Sharpshooter",
  "Наносит огромный урон крупным зедам попаданиями в голову. Лучше всех оглушает босса на любой дистанции.",
  "Deals massive headshot damage to large zeds. Excels at stunning the boss at any range.",
  2,
  "Снайперские винтовки",
  "Sniper rifles"
 ],
 [
  "Техник",
  "Support Specialist",
  "В упор эффективен почти против любого зеда. Снабжает отряд боеприпасами и бронежилетами, а двери заваривает лучше всех.",
  "Excels at point-blank range against nearly any zed. Supplies the squad with ammo and body armour and is the best door welder on the team.",
  1,
  "Дробовики",
  "Shotguns"
 ],
 [
  "Поджигатель",
  "Firebug",
  "Быстрее всех сжигает толпы мелких зедов и заметно ослабляет остальных противников.",
  "Burns through crowds of small zeds faster than any other perk and significantly weakens the rest.",
  5,
  "Огнемёты",
  "Flamethrowers"
 ],
 [
  "Подрывник",
  "Demolitionist",
  "Подрывает целые толпы зедов. Справляется даже с крупными монстрами.",
  "Blasts through entire hordes of zeds, including the biggest specimens.",
  6,
  "Гранатомёты и мины",
  "Grenade launchers and mines"
 ],
 [
  "Ганлишер",
  "Gunlisher",
  "Ловкий и живучий боец. Постоянно перемещается, ведёт перестрелки в упор и уверенно справляется почти со всеми зедами.",
  "Quick and resilient, the Gunlisher stays on the move and can take on almost any zed at point-blank range.",
  7,
  "Пистолеты и револьверы",
  "Pistols and revolvers"
 ],
 [
  "Инженер",
  "Engineer",
  "Универсальный экспериментальный перк. Замедляет и ослабляет врагов, воскрешает союзников и улучшает их оружие.",
  "A versatile experimental perk. Slows and weakens enemies, revives teammates and upgrades their weapons.",
  8,
  "Научное и фантастическое оружие",
  "Experimental and sci-fi weapons"
 ]
];

const $=id=>document.getElementById(id),level=$('level');
try{level.value=Math.min(15,Math.max(1,Number(localStorage.kflvl)||1))}catch{}
function progress(){
 const n=+level.value,next=[11,12,13,14,15].find(x=>x>n);
 $('num').textContent=n+' / 15';
 $('next').textContent=next?(en?'Next unlock at level ':'Следующее открытие на уровне ')+next:(en?'Max level':'Максимальный уровень');
 try{localStorage.kflvl=n}catch{}
}
level.oninput=progress;
function render(){
 progress();
 const cards=$('cards');
 const open=Array.from(cards.children,d=>d.open);
 cards.innerHTML=perks.map((p,i)=>`<details${open[i]?' open':''}><summary><span aria-hidden="true" class="emblem ${[1,3,6,8].includes(p[4])?'deep':''}" style="background-position:-5px -${7+70*p[4]}px"></span>${p[+en]}</summary><div class="info"><p>${p[2+Number(en)]}</p><div class="special"><b>${en?'Specialisation':'Специализация'}</b>${p[5+Number(en)]}</div></div></details>`).join('');
}
render();
