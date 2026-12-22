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

const unlocks=[
 ['MP7M2','UMP-45','HEAL GRENADELAUNCHER','LR300','ACIDGUN'],
 ['EmpireSword','DeadlyChainsaw','BloodScythe','ThunderHammer','DragonSlayer Sword'],
 ['RPK16','PKP Pecheneg','SCAR19','M134Minigun','KORD'],
 ['VSS','CHEYTAC','AW50','M82','V94'],
 ['AFS','Remington870','Protecta','KS-23','Binacchi'],
 ['M16m203 + FireAxe','HeavyFlamer','M202','Incinerator Cannon','РПО'],
 ['M72 + SmallPipeBomb + BanHammer','RCIED + GLA87','ATmine + RPG7','Stinger','Javelin'],
 ['Executioners','GoldJudges','M29S','Jacal&Cassul','RSH-12'],
 ['Atomizer + G. Container + AlienPipeBomb + Frezzer Gun','Gauss Sabot','Plasma Coil','Rail Cannon','Dark Matter Gun']
];

const weaponIcons=[[[37],[38],[39],[40],[41]],[[0],[1],[2],[3],[4]],[[5],[6],[7],[8],[9]],[[42],[43],[44],[45],[46]],[[47],[48],[49],[50],[51]],[[27,null],[28],[29],[30],[31]],[[10,11,12],[13,14],[15,16],[17],[18]],[[32],[33],[34],[35],[36]],[[21,22,19,20],[23],[24],[25],[26]]];
let selectedPerk=0;try{selectedPerk=Math.min(8,Math.max(0,Math.floor(Number(localStorage.kfperk)||0)))}catch{}
function selectPerk(i){
 selectedPerk=i;try{localStorage.kfperk=i}catch{}
 for(const [j,card] of Array.from($('cards').children).entries()){const active=j===i;card.open=active;card.classList.toggle('selected-perk',active);if(active)card.querySelector('summary').setAttribute('aria-current','true');else card.querySelector('summary').removeAttribute('aria-current')}
 progress();
}
function progress(){
 $('selectedPerkName').textContent=perks[selectedPerk][Number(en)];
 const n=+level.value,next=[11,12,13,14,15].find(x=>x>n);
 const color=n<=5?'#f0443e':n<=10?'#f0ce39':({11:'#4bd46a',12:'#ff952c',13:'#31d9d0',14:'#b57bff',15:'#ffffff'}[n]||'#f0443e');
 const section=$('perks');section.style.setProperty('--perk-color',color);
 section.style.setProperty('--perk-fill',((n-1)/14*100)+'%');
 $('num').textContent=n+' / 15';
 $('next').textContent=next?(en?'Next unlock at level ':'Следующее открытие на уровне ')+next:(en?'Max level':'Максимальный уровень');
 const list=$('weaponUnlocks');list.replaceChildren();
 unlocks[selectedPerk].forEach((weapon,i)=>{const lvl=i+11,li=document.createElement('li');li.className=n>=lvl?'unlocked':'locked';if(n===lvl)li.classList.add('current');const label=document.createElement('b');label.textContent=lvl;const title=document.createElement('div');title.className='weapon-items';weapon.split(' + ').forEach((name,j)=>{const entry=document.createElement('div');entry.className='weapon-entry';const icon=document.createElement('span');icon.className='weapon-icon';icon.setAttribute('aria-hidden','true');const id=weaponIcons[selectedPerk][i][j];if(id==null){icon.classList.add('missing');icon.title=en?'Icon not available':'Нет иконки'}else{icon.style.backgroundPosition=(id%8/7*100)+'% '+(Math.floor(id/8)/6*100)+'%'}const text=document.createElement('span');text.className='weapon-name';text.textContent=name;entry.append(icon,text);title.append(entry)});const status=document.createElement('small');status.textContent=n>=lvl?(en?'Unlocked':'Открыто'):(en?'Locked':'Закрыто');li.append(label,title,status);list.append(li)});
 $('weaponAtLevel').textContent=n>=11?(en?'Unlocked at this level: ':'Открывается на этом уровне: ')+unlocks[selectedPerk][n-11]:(en?'Special weapons unlock from level 11.':'Спецоружие открывается с 11 уровня.');
 try{localStorage.kflvl=n}catch{}
}
level.oninput=progress;
function render(){
 const cards=$('cards');
 cards.innerHTML=perks.map((p,i)=>`<details${i===selectedPerk?' open':''}><summary><span aria-hidden="true" class="emblem ${[1,3,6,8].includes(p[4])?'deep':''}" style="background-position:-5px -${7+70*p[4]}px"></span>${p[+en]}</summary><div class="info"><p>${p[2+Number(en)]}</p><div class="special"><b>${en?'Specialisation':'Специализация'}</b>${p[5+Number(en)]}</div></div></details>`).join('');
 for(const [i,card] of Array.from(cards.children).entries())card.querySelector('summary').addEventListener('click',e=>{e.preventDefault();selectPerk(i)});
 selectPerk(selectedPerk);
}
render();

