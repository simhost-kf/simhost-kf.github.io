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

const extraWeaponIcons={33:'data:image/webp;base64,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',52:'data:image/webp;base64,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'};
const weaponIcons=[[[37],[38],[39],[40],[41]],[[0],[1],[2],[3],[4]],[[5],[6],[7],[8],[9]],[[42],[43],[44],[45],[46]],[[47],[48],[49],[50],[51]],[[27,52],[28],[29],[30],[31]],[[10,11,12],[13,14],[15,16],[17],[18]],[[32],[33],[34],[35],[36]],[[21,22,19,20],[23],[24],[25],[26]]];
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
 unlocks[selectedPerk].forEach((weapon,i)=>{const lvl=i+11,li=document.createElement('li');li.className=n>=lvl?'unlocked':'locked';if(n===lvl)li.classList.add('current');const label=document.createElement('b');label.textContent=lvl;const title=document.createElement('div');title.className='weapon-items';weapon.split(' + ').forEach((name,j)=>{const entry=document.createElement('div');entry.className='weapon-entry';const icon=document.createElement('span');icon.className='weapon-icon';icon.setAttribute('aria-hidden','true');const id=weaponIcons[selectedPerk][i][j];if(id==null){icon.classList.add('missing');icon.title=en?'Icon not available':'Нет иконки'}else if(extraWeaponIcons[id]){icon.style.backgroundImage='url('+extraWeaponIcons[id]+')';icon.style.backgroundSize='contain';icon.style.backgroundPosition='center'}else{icon.style.backgroundPosition=(id%8/7*100)+'% '+(Math.floor(id/8)/6*100)+'%'}const text=document.createElement('span');text.className='weapon-name';text.textContent=name;entry.append(icon,text);title.append(entry)});const status=document.createElement('small');status.textContent=n>=lvl?(en?'Unlocked':'Открыто'):(en?'Locked':'Закрыто');li.append(label,title,status);list.append(li)});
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

