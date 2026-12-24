"use strict";
(function(N){
const G=N.game={};
const W=N.weapons;
const PI=Math.PI,T=PI*2;
const C=N.clamp,D=N.distance,A=N.random;
const R=()=>N.run;
const P=()=>N.run.p;
const S=()=>N.S;
const pick=N.pick;

G.joy={id:null,x:0,y:0,dx:0,dy:0};
G.shake=0;
G.saveClock=0;
G.last=0;
G.musicClock=0;
G.note=0;

// UPGRADE DATABASE

N.perks=[];
const pow=t=>N.rarityPower[t];

function perk(name,classes,desc,apply,available=null){
N.perks.push({name,classes,desc,apply,available});
}

function stat(name,classes,key,base,label,max=Infinity,percent=false){
perk(name,classes,
t=>label+" +"+Number((base*pow(t)*(percent?100:1)).toFixed(2))+(percent?"%":""),
(p,t)=>{p[key]=Math.min(max,(p[key]||0)+base*pow(t))},
p=>(p[key]||0)<max);
}

function count(name,classes,key,label,max){
perk(name,classes,
t=>label+" +"+(t>=4?2:1),
(p,t)=>{p[key]=Math.min(max,p[key]+(t>=4?2:1))},
p=>p[key]<max);
}

stat("Разрушитель щитов",null,"shieldBreak",.25,"Урон по щитам",2,true);
stat("Вампиризм",null,"leech",.4,"Лечение за попадание",3);
perk("Спутник-отражатель",null,t=>"+1 спутник: сбивает пули",(p,t)=>p.sat++,p=>p.sat<6);
perk("Форсаж",null,t=>"Скорость полёта +"+Math.round(7*pow(t))+"%",(p,t)=>p.speed*=1+.07*pow(t),p=>p.speed<420);

perk("Энергетическое ядро",null,
t=>"Урон оружия +"+Math.round(16*pow(t))+"%",
(p,t)=>p.damage*=1+.16*pow(t));

perk("Усиленный корпус",null,
t=>"Здоровье +"+Math.round(22*pow(t)),
(p,t)=>{
let n=Math.round(22*pow(t));
p.max+=n;p.hp+=n;
});

stat("Регенерация",null,"regen",.35,"Здоровье в секунду",18);
stat("Вампиризм",null,"vamp",.35,"Лечение за убийство",15);
stat("Бронепластины",null,"armor",.05,"Защита",.75,true);
stat("Критический удар",null,"crit",.07,"Шанс критического удара",.95,true);
stat("Разрушительная сила",null,"critDamage",.25,"Множитель критического урона",8);
stat("Сверхмагнит",null,"magnet",32,"Радиус сбора",650);
stat("Удача",null,"luck",.018,"Удача",.30,true);
stat("Ускорение атак",null,"attackSpeed",.12,"Скорость атак",4,true);
stat("Обучение",null,"xpBonus",.11,"Получаемый опыт",4,true);
stat("Золотой накопитель",null,"goldBonus",.10,"Заработок осколков",4,true);
stat("Двойной удар",null,"doubleHit",.045,"Шанс двойного урона",.6,true);
stat("Казнь",null,"execute",.025,"Порог добивания",.30,true);
stat("Шипы",null,"thorns",.14,"Отражение контактного урона",3,true);
stat("Манёвренность",null,"speed",12,"Скорость движения",355);
stat("Энергетический импульс",null,"blast",1,"Сила ударной волны",25);

perk("Энергетический щит",null,
t=>"Прочность щита +"+Math.round(18*pow(t)),
(p,t)=>{
p.shieldMax+=Math.round(18*pow(t));
p.shield=Math.max(p.shield,p.shieldMax);
});

perk("Мгновенный ремонт",null,
t=>"Восстановление "+Math.min(100,Math.round(30*pow(t)))+"% здоровья",
(p,t)=>p.hp=Math.min(p.max,p.hp+p.max*.3*pow(t)),
p=>p.hp<p.max*.7);

count("Спутник",null,"sat","Защитные спутники",8);

perk("Быстрый рывок",null,
t=>"Перезарядка быстрее на "+Math.round(8*pow(t))+"%",
(p,t)=>p.dashCD=Math.max(.65,p.dashCD*(1-.08*pow(t))),
p=>p.dashCD>.65);

perk("Запасной реактор",null,
t=>"Заряд ульты быстрее на "+Math.round(7*pow(t))+"%",
(p,t)=>p.ultNeed=Math.max(4,p.ultNeed/(1+.07*pow(t))),
p=>p.ultNeed>4);

// GUN

count("Дополнительный ствол",["gun","ice"],"multi","Количество стволов",9);
count("Бронебойные снаряды",["gun","ice"],"pierce","Пробитие",12);
stat("Самонаведение",["gun","ice"],"homing",2,"Сила наведения",15);
stat("Ядовитая плазма",["gun"],"poison",1.5,"Длительность яда",12);

// BLADES

count("Дополнительный меч",["blade"],"blades","Количество мечей",8);
stat("Длинные клинки",["blade"],"bladeLength",13,"Длина мечей",175);
stat("Танец смерти",["blade"],"bladeSpeed",.85,"Скорость вращения",13);
stat("Пылающие клинки",["blade"],"bladeFire",1.3,"Поджигание в секундах",10);
stat("Ледяные клинки",["blade"],"bladeIce",.65,"Замедление в секундах",6);
stat("Кровавые клинки",["blade"],"bladeVamp",.18,"Лечение за попадание",2.5);
stat("Взрывной разрез",["blade"],"bladeWave",1,"Мощность разреза",5);
stat("Отражение",["blade"],"reflect",.13,"Шанс отразить снаряд",.95,true);
stat("Торнадо",["blade"],"bladePull",1,"Притяжение к мечам",8);

// LIGHTNING

count("Цепная реакция",["lightning"],"chain","Количество целей",15);
stat("Громовой радиус",["lightning"],"range",35,"Дальность молний",650);
stat("Передача энергии",["lightning"],"chainRange",22,"Дальность перескока",380);
stat("Электрошок",["lightning"],"stun",.18,"Оглушение в секундах",2.5);
count("Раздвоение молнии",["lightning"],"chainCount","Независимые цепи",4);
stat("Электрический взрыв",["lightning"],"electricExplosion",1,"Сила взрыва",12);
stat("Гроза",["lightning"],"storm",1,"Сила ударов с неба",10);

// FIRE

stat("Длинное пламя",["fire"],"range",23,"Дальность огнемёта",340);
stat("Огненный конус",["fire"],"fireWidth",.10,"Ширина огнемёта",1.55);
stat("Вечное горение",["fire"],"burn",1.25,"Длительность огня",15);

perk("Взрывной огонь",["fire"],
t=>"Горящие враги взрываются после уничтожения.",
p=>p.fireExplosion=1,p=>!p.fireExplosion);

// ICE

stat("Ледяная тюрьма",["ice"],"iceChance",.10,"Шанс заморозки",.90,true);
stat("Вечная мерзлота",["ice"],"freeze",.65,"Время заморозки",8);

// LASER

stat("Широкий луч",["laser"],"beamWidth",3,"Ширина лазера",55);
stat("Дальнобойный луч",["laser"],"range",45,"Дальность лазера",900);
count("Лазерная призма",["laser"],"beamCount","Количество лазеров",5);

// ROCKET

count("Ракетная установка",["rocket"],"rockets","Ракеты в залпе",8);
stat("Ядерная боеголовка",["rocket"],"explosion",13,"Радиус взрыва",170);
stat("Умная ракета",["rocket"],"homing",1.4,"Сила наведения",18);

perk("Напалм",["rocket"],
t=>"Ракеты оставляют горящие зоны.",
p=>p.rocketFire=1,p=>!p.rocketFire);

// SUMMON

count("Боевой дрон",["summon"],"drones","Количество дронов",10);
stat("Система связи",["summon"],"droneRange",40,"Дальность дронов",800);
stat("Перепрограммирование",["summon"],"convert",.07,"Получение союзника",.6,true);

// VOID

stat("Горизонт событий",["void"],"holeRadius",17,"Размер чёрных дыр",240);
stat("Сила гравитации",["void"],"holePower",30,"Притяжение",390);
stat("Стабильный разлом",["void"],"holeLife",.65,"Время существования",10);

// PULSE

stat("Расширение волны",["pulse"],"radius",20,"Радиус волны",390);
stat("Силовой толчок",["pulse"],"pulsePush",7,"Отталкивание",85);
stat("Убийца титанов",["pulse"],"bossDamage",.14,"Урон боссам и элите",2,true);

// LEVEL SYSTEM

G.rarity=function(){
let n=Math.random(),l=C(P().luck,0,.3);
if(n<.003+l*.035)return 5;
if(n<.020+l*.13)return 4;
if(n<.070+l*.31)return 3;
if(n<.210+l*.60)return 2;
if(n<.510+l)return 1;
return 0;
};

G.roll=function(){
let r=R(),p=P(),ids=[];
N.perks.forEach((a,i)=>{
if(a.classes&&!a.classes.includes(p.activeKind))return;
if(a.available&&!a.available(p))return;
ids.push(i);
});
let choices=[];
for(let i=0;i<3&&ids.length;i++){
let special=ids.filter(id=>N.perks[id].classes);
let pool=i===0&&special.length?special:ids;
let id=pick(pool);
ids.splice(ids.indexOf(id),1);
let rarity=G.rarity();
if(i===0&&r.guaranteed>0){
rarity=Math.max(2,rarity);
r.guaranteed--;
}
choices.push({id,rarity});
}
r.choices=choices;
};

G.showChoices=function(){
let r=R(),p=P();
N.mode="choice";
G.release();
N.$("hud").classList.add("hide");
let h=`
<div class="tag cyan">УЛУЧШЕНИЕ</div>
<h2 style="margin-top:12px">Уровень ${r.level}</h2>
<p>Выбери одну способность.</p>`;
r.choices.forEach((a,i)=>{
let k=N.perks[a.id],c=N.rarityColors[a.rarity];
h+=`
<button class="choice" style="--col:${c}"
onclick="NV.game.take(${i})">
<span class="rarity" style="color:${c}">
${N.rarityNames[a.rarity]}
</span>
<b>${k.name}</b>
<small>${k.desc(a.rarity)}</small>
${k.classes?'<small class="cyan">✦ Классовая способность</small>':""}
</button>`;
});
if(r.reroll>0){
h+=UI.button("Сменить варианты · "+r.reroll,"NV.game.reroll()");
}
if(!p.evolved){
h+=`<p class="purple">Эволюция оружия ${p.weaponLevel}/6</p>
<div class="progress"><div style="width:${p.weaponLevel/6*100}%"></div></div>`;
}else h+=`<p class="gold">✦ ${N.evolutions[p.kind].name}</p>`;
UI.panel(h);
N.save();
};

G.reroll=function(){
if(N.mode!=="choice"||R().reroll<=0)return;
R().reroll--;
G.roll();
G.showChoices();
};

G.take=function(i){
if(N.mode!=="choice"||!R().choices)return;
let r=R(),p=P(),a=r.choices[i];
if(!a)return;
let k=N.perks[a.id];
k.apply(p,a.rarity);
r.picks.push({id:a.id,rarity:a.rarity});
if(a.rarity===3)S().legendary++;
if(a.rarity===4)S().mythic++;
if(a.rarity===5)S().divine++;
if(k.classes)p.weaponLevel++;
r.choices=null;
p.inv=Math.max(1,p.inv);
N.tone(450,.5,.05,1100);
W.ring(p.x,p.y,110,N.rarityColors[a.rarity]);
if(p.weaponLevel>=6&&!p.evolved){
p.evolved=true;
p.damage*=1.35;
let evo=N.evolutions[p.kind];
N.mode="evolution";
UI.panel(`
<div class="tag gold">ЭВОЛЮЦИЯ</div>
<h2 style="color:${evo.color};margin-top:16px">${evo.name}</h2>
<p>${evo.desc}</p>
<p class="gold">Дополнительно +35% к урону!</p>
${UI.button("ПРОДОЛЖИТЬ","NV.game.resumeChoice()","primary")}
`);
N.tone(160,1.5,.07,950);
N.save();
return;
}
G.resumeChoice();
};

G.resumeChoice=function(){
N.mode="game";
UI.close();
N.$("hud").classList.remove("hide");
N.save();
};

G.levelUp=function(){
let r=R();
r.xp-=r.need;
r.level++;
r.need=Math.floor(12+r.level*4+Math.pow(r.level,1.16));
S().bestLevel=Math.max(S().bestLevel,r.level);
G.roll();
G.showChoices();
N.tone(340,.65,.045,920);
};

// CONTROLS

G.release=function(){
G.joy.id=null;
G.joy.dx=0;
G.joy.dy=0;
};

G.controls=function(){
const c=N.canvas;
c.addEventListener("pointerdown",e=>{
if(N.mode!=="game"||G.joy.id!==null||e.clientX>innerWidth*.55)return;
N.audioOn();
G.joy={
id:e.pointerId,
x:e.clientX*N.W/innerWidth,
y:e.clientY*N.H/innerHeight,
dx:0,dy:0
};
try{c.setPointerCapture(e.pointerId)}catch{}
N.$("hint").classList.add("hide");
});
c.addEventListener("pointermove",e=>{
let j=G.joy;
if(j.id!==e.pointerId)return;
let dx=e.clientX*N.W/innerWidth-j.x;
let dy=e.clientY*N.H/innerHeight-j.y;
let m=Math.max(48,Math.hypot(dx,dy));
j.dx=dx/m;j.dy=dy/m;
});
for(let event of ["pointerup","pointercancel","lostpointercapture"]){
c.addEventListener(event,e=>{
if(e.pointerId===G.joy.id)G.release();
});
}
};

G.dash=function(){
if(N.mode!=="game"||!R())return;
let p=P(),j=G.joy;
if(p.dash>0)return;
let x=j.dx,y=j.dy;
let m=Math.hypot(x,y);
if(m<.1){
x=Math.cos(p.dir);
y=Math.sin(p.dir);
m=1;
}
p.dashX=x/m;p.dashY=y/m;
p.dash=p.dashCD;
p.inv=Math.max(p.inv,.45);
W.onDash();
W.ring(p.x,p.y,65,"#83efff");
if(p.teleport){
p.x=C(p.x+p.dashX*150,16,N.W-16);
p.y=C(p.y+p.dashY*150,100,N.H-28);
W.burst(p.x,p.y,"#9988ff",18);
}else p.dashTime=.22;
S().totalDash++;
N.progressDaily(3,1);
N.tone(220,.25,.04,800);
};

// SAVES

G.validRun=function(r){
if(!r||!r.p)return false;
let num=x=>Number.isFinite(x);
let integer=x=>Number.isSafeInteger(x)&&x>=0;
if(!["wave","level","gold","kills","bosses","need","event","remaining","nextId"].every(k=>integer(r[k])))return false;
if(r.wave<1||r.need<1||r.event>=N.events.length)return false;
if(!["intro","battle","clear"].includes(r.phase))return false;
if(!["elapsed","xp","timer","spawn","arenaH"].every(k=>num(r[k])))return false;
if(r.arenaH<=0)return false;
let p=r.p;
if(!["x","y","hp","max","speed","damage","ult","dash","inv","attackSpeed","baseRate"].every(k=>num(p[k])))return false;
if(p.max<=0||p.attackSpeed<=0)return false;
if(!Object.hasOwn(N.classes,p.kind)||!Object.hasOwn(N.classes,p.activeKind))return false;
if(!p.attackTimers||typeof p.attackTimers!=="object")return false;
for(let k of ["blades","drones","chain","rockets","multi","sat","beamCount","chainCount"]){
if(!integer(p[k])||p[k]>40)return false;
}
for(let key of ["enemies","hostile","shots","drops","hazards","holes","zones","allies","delayed"]){
if(!Array.isArray(r[key])||r[key].length>500)return false;
if(!r[key].every(a=>a&&num(a.x)&&num(a.y)))return false;
}
if(!r.shots.every(a=>Array.isArray(a.hit)))return false;
if(!r.enemies.every(e=>num(e.hp)&&num(e.max)&&num(e.r)&&num(e.speed)&&
(e.boss?integer(e.bossIndex)&&e.bossIndex<N.bosses.length:
integer(e.type)&&e.type<N.enemyTypes.length)))return false;
let validChoices=a=>Array.isArray(a)&&a.every(v=>
v&&integer(v.id)&&v.id<N.perks.length&&integer(v.rarity)&&v.rarity<6);
if(!validChoices(r.picks))return false;
if(r.choices!==null&&(!validChoices(r.choices)||r.choices.length!==3))return false;
return true;
};

G.resize=function(){
let r=R();
if(!r||innerWidth>innerHeight||!r.arenaH)return;
let k=N.H/r.arenaH;
r.p.y=C(r.p.y*k,100,N.H-25);
for(let key of ["enemies","hostile","shots","drops","hazards","holes","zones","allies","delayed"]){
for(let a of r[key])a.y*=k;
}
r.arenaH=N.H;
};

// START

G.launch=function(){
G.release();
G.shake=0;
G.saveClock=0;
W.reset();
if(S().run){
N.run=JSON.parse(JSON.stringify(S().run));
G.resize();
P().inv=Math.max(P().inv,1);
}else{
S().runs++;
N.run={
p:W.createPlayer(),
wave:0,level:1,
xp:0,need:12,
gold:0,kills:0,bosses:0,
enemies:[],hostile:[],hazards:[],drops:[],
phase:"intro",timer:0,spawn:0,
remaining:0,event:0,eventTimer:1,
elapsed:0,nextId:1,arenaH:N.H
};
W.initRun(R());
G.nextWave();
}
N.mode="game";
N.save();
N.tone(130,.85,.04,510);
if(R().choices)G.showChoices();
};

G.nextWave=function(){
let r=R(),p=P();
r.wave++;
let d=N.difficulty(r.wave);
r.phase="intro";
r.timer=2.2;
r.spawn=.15;
r.remaining=d.count;
r.event=0;
r.eventTimer=.7;
if(r.wave%5===0){
r.remaining=1;
}else if(r.wave>=3&&Math.random()<.54){
r.event=1+Math.floor(Math.random()*(N.events.length-1));
}
if(r.event===5)r.remaining+=10;
p.hp=Math.min(p.max,p.hp+p.max*.08);
p.shield=Math.max(p.shield,p.shieldMax);
S().best=Math.max(S().best,r.wave);
N.progressDaily(1,r.wave);
N.tone(240,.5,.04,490);
N.save();
};

// ENEMIES

G.spawnEnemy=function(type=null,origin=null,forceElite=false){
let r=R();
if(r.enemies.length>=N.config.maxEnemies)return;
let d=N.difficulty(r.wave);
if(type===null){
let pool=N.enemyTypes.map((a,i)=>({...a,i}))
.filter(a=>a.from<=r.wave);
let total=pool.reduce((n,a)=>n+a.weight,0);
let roll=Math.random()*total;
type=0;
for(let a of pool){
roll-=a.weight;
if(roll<=0){type=a.i;break}
}
}
let t=N.enemyTypes[type];
let side=Math.floor(A(0,4));
let x=side===0?-25:side===1?N.W+25:A(18,N.W-18);
let y=side===2?-25:side===3?N.H+25:A(110,N.H-50);
if(origin){
x=origin.x+A(-22,22);
y=origin.y+A(-22,22);
}
let elite=forceElite||Math.random()<d.elite+(r.event===7?.23:0);
let variant=elite?Math.floor(A(0,N.elites.length)):-1;
let v=elite?N.elites[variant]:null;
let hp=t.hp*d.hp*(v?v.hp:1)*(1+Math.min(1,r.wave*.03))*(r.wave>=3?1.5:1);
const sh=r.wave>5&&Math.random()<Math.min(.45,.18+(r.wave-5)*.015);
const melee=r.wave>=3&&!["shooter","barrage","heal","spawn"].includes(t.behavior)&&Math.random()<.35;
r.enemies.push({
shieldType:sh?(Math.random()<.5?"magic":"phys"):null,
shieldHp:sh?hp*Math.min(2,.5+(r.wave-5)*.05):0,
absorb:Math.min(.9,.6+(r.wave-5)*.015),
melee,swing:0,
id:r.nextId++,type,x,y,
hp,max:hp,
r:t.radius*(elite?1.16:1),
speed:t.speed*d.speed*(v?v.speed:1),
damage:t.damage*d.damage*(v?v.damage:1),
armor:(t.armor||0)+(v?v.armor:0),
elite,variant,boss:false,
color:v?v.color:t.color,
behavior:t.behavior,
age:0,cool:A(.8,2.4),
flash:0,angle:A(0,T),
charge:0,chargeX:0,chargeY:0,
frozen:0,slow:0,stun:0,
spawned:!!origin
});
};

G.spawnBoss=function(){
let r=R(),d=N.difficulty(r.wave);
let b=N.getBoss(r.wave);
let count=b.pattern==="twins"?2:1;
for(let i=0;i<count;i++){
let hp=b.hp*d.boss*(1+b.cycle*.45)*4;
r.enemies.push({
id:r.nextId++,type:-1,
boss:true,bossIndex:b.index,
x:count===2?N.W*(i?.72:.28):N.W/2,
y:155,
hp,max:hp,r:b.radius,
speed:b.speed*Math.min(1.8,d.speed),
damage:b.damage*d.bossDamage*1.5,
color:i?b.secondary:b.color,
armor:b.pattern==="titan"?.30:0,
pattern:b.pattern,phase:1,twin:i,
age:0,cool:1.5,other:3,
flash:0,angle:0,attack:0,
frozen:0,slow:0,stun:0,
charge:0,trail:[]
});
}
N.tone(100,1,.065,42,"triangle");
};

G.enemyShot=function(e,a,speed=125,mult=.58,color=null){
let r=R();
if(r.hostile.length>=200)return;
r.hostile.push({
x:e.x,y:e.y,
vx:Math.cos(a)*speed,
vy:Math.sin(a)*speed,
damage:e.damage*mult,
life:8,r:e.boss?5:4,
color:color||e.color||"#ff6388"
});
};

G.radial=function(e,count,speed,offset=0){
for(let i=0;i<count;i++){
G.enemyShot(e,i*T/count+offset,speed);
}
};

G.hazard=function(x,y,r,delay,damage,color="#ff7959",kind="mine"){
if(R().hazards.length>=45)return;
R().hazards.push({
x,y,r,time:delay,maxTime:delay,
damage,color,kind
});
};

G.hurt=function(amount,source=null){
let p=P();
if(p.inv>0||p.dashTime>0)return;
let armor=p.armor;
if(N.S.ship===21&&p.ultTime>0)armor+=.25;
let damage=amount*(1-C(armor,0,.80));
let blocked=Math.min(p.shield,damage);
p.shield-=blocked;
damage-=blocked;
p.hp-=damage;
p.inv=.75;
p.shieldTime=5;
if(source&&p.thorns>0)W.hit(source,amount*p.thorns);
G.shake=5;
W.burst(p.x,p.y,"#ff7794",15);
W.float(p.x,p.y-20,"−"+Math.ceil(damage),"#ff7794");
N.tone(150,.28,.045,45,"triangle");
};

// TITAN BEHAVIOR

G.bossAI=function(e,dt,a,d){
let r=R(),p=P();
let b=N.bosses[e.bossIndex];
let twins=r.enemies.filter(t=>t.boss&&t.hp>0).length;
let phase2=e.hp<=e.max*.5||
(e.pattern==="twins"&&twins===1);
if(phase2&&e.phase===1){
e.phase=2;
e.speed*=1.23;
if(e.pattern==="titan")e.armor=0;
W.ring(e.x,e.y,145,e.color);
UI.toast("⚠ Вторая фаза: "+b.name);
N.tone(105,.65,.06,48);
}
let hard=e.phase===2;
let sp=e.speed;
let dir=a+Math.sin(e.age*.9)*.65;
if(d<145)sp*=.25;
e.other-=dt;
e.cool-=dt*.6;
if(e.other<=0){
const kinds={spider:[1,1],queen:[0,4],emperor:[7,11]}[e.pattern]||[0,1];
if(r.enemies.length<30)for(let i=0;i<(hard?4:2);i++)G.spawnEnemy(kinds[i%2],e,hard&&i===0);
e.other=hard?6:9;
}
e.angle+=dt*(hard?1.5:.85);

if(e.pattern==="serpent"){
sp=e.speed;
dir=a+Math.sin(e.age*3)*.9;
if(!e.trail)e.trail=[];
e.trailClock=(e.trailClock||0)-dt;
if(e.trailClock<=0){
e.trail.unshift({x:e.x,y:e.y});
if(e.trail.length>20)e.trail.pop();
e.trailClock=.12;
}
for(let t of e.trail.slice(4)){
if(D(t,p)<15)G.hurt(e.damage*.45);
}
}

if(e.pattern==="devourer"&&hard&&d<270){
p.x+=Math.cos(a+PI)*dt*37;
p.y+=Math.sin(a+PI)*dt*37;
}

if(e.pattern==="time"&&d<180){
p.slowTime=.3;
}

if(e.cool<=0){
e.attack++;
let n=hard?14:9;
let speed=hard?137:105;

switch(e.pattern){

case "guardian":
if(e.attack%2===0){
G.radial(e,n,speed,e.age*.35);
}else{
for(let i=-2;i<=2;i++)G.enemyShot(e,a+i*.23,145);
}
e.cool=hard?1.05:1.65;
break;

case "devourer":
G.radial(e,n,95,e.age);
G.hazard(p.x,p.y,65,1.6,e.damage,"#bf80ff","gravity");
e.cool=hard?1.5:2.3;
break;

case "spider":
for(let i=0;i<(hard?5:3);i++){
G.hazard(A(30,N.W-30),A(130,N.H-45),
42,1.7,e.damage*.85,"#ff9d67");
}
if(hard&&e.attack%2===0){
G.spawnEnemy(1,e);
G.spawnEnemy(1,e);
}
e.cool=hard?1.6:2.25;
break;

case "twins":
if(e.twin===0){
for(let i=-2;i<=2;i++)G.enemyShot(e,a+i*.19,165);
}else G.radial(e,hard?15:10,110,e.age);
e.cool=hard?.8:1.6;
break;

case "queen":
for(let i=0;i<(hard?5:3);i++){
G.spawnEnemy(pick([0,1,4]),e,hard&&i===0);
}
G.radial(e,9,105);
e.cool=hard?2.8:3.8;
break;

case "serpent":
G.radial(e,8,125,e.age);
if(hard){
G.hazard(e.x,e.y,56,.9,e.damage*.75,"#ff9856","fire");
}
e.cool=hard?.9:1.6;
break;

case "time":
G.radial(e,n,hard?145:82,e.angle);
if(hard&&e.attack%2===0){
W.burst(e.x,e.y,e.color,12);
e.x=A(45,N.W-45);
e.y=A(145,N.H*.65);
}
e.cool=hard?1.3:2;
break;

case "sun":
for(let i=0;i<(hard?5:3);i++){
let angle=e.angle+i*T/(hard?5:3);
let x2=e.x+Math.cos(angle)*420;
let y2=e.y+Math.sin(angle)*420;
W.line(e.x,e.y,x2,y2,"#ffb64f",8,"beam",.5);
if(W.segmentDistance(p.x,p.y,e.x,e.y,x2,y2)<17){
G.hurt(e.damage*.72);
}
}
if(hard)G.radial(e,16,112,e.angle);
e.cool=hard?1.2:1.85;
break;

case "titan":
G.hazard(e.x,e.y,hard?155:115,1.1,e.damage*1.15,"#ff6699","shock");
G.radial(e,n,hard?160:115);
e.cool=hard?1.5:2.5;
break;

case "emperor":
G.radial(e,hard?18:12,120,e.angle);
for(let i=-2;i<=2;i++)G.enemyShot(e,a+i*.21,176);
G.hazard(p.x,p.y,70,1.4,e.damage,"#b77aff");
if(hard&&e.attack%3===0){
G.spawnEnemy(7,e,true);
G.spawnEnemy(11,e,true);
}
e.cool=hard?1.3:2.1;
break;
}
}
return {sp,dir};
};

// NORMAL ENEMY AI

G.enemyAI=function(e,dt){
let p=P(),r=R();
if(e.hp<=0)return;
e.flash=Math.max(0,(e.flash||0)-dt);
if(e.frozen>0||e.stun>0)return;
if(r.timeStop>0&&!e.boss)return;

let d=D(p,e);
let a=Math.atan2(p.y-e.y,p.x-e.x);
let factor=e.slow>0?.45:1;
if(p.timeAura&&d<p.timeAura)factor*=.65;
if(r.timeStop>0&&e.boss)factor*=.15;

let step=dt*factor;
e.age+=step;
e.cool-=step;

let sp=e.speed,dir=a;

if(e.boss){
let result=G.bossAI(e,step,a,d);
sp=result.sp;dir=result.dir;
}else{

switch(e.behavior){

case "zigzag":
dir+=Math.sin(e.age*5+e.angle)*.55;
break;

case "hunter":
dir+=Math.sin(e.age*2.5)*.95;
break;

case "shooter":
if(d<170)sp*=d<110?-.5:.05;
if(e.cool<=0){
G.enemyShot(e,a,165,1.25);
e.cool=2.2;
}
break;

case "shield":
if(e.cool<=0){
e.armor=e.armor>.25?.1:.35;
e.cool=3;
}
break;

case "charge":
if(e.charge>0){
e.charge-=step;
sp=265;
dir=Math.atan2(e.chargeY,e.chargeX);
}else if(e.cool<=0){
e.charge=.45;
e.chargeX=Math.cos(a);
e.chargeY=Math.sin(a);
e.cool=3;
W.ring(e.x,e.y,38,e.color);
}
break;

case "spawn":
if(d<185)sp*=.12;
if(e.cool<=0){
G.spawnEnemy(1,e);
G.spawnEnemy(0,e);
e.cool=4;
}
break;

case "blink":
if(e.cool<=0){
W.burst(e.x,e.y,e.color,8);
let angle=A(0,T);
e.x=C(p.x+Math.cos(angle)*140,15,N.W-15);
e.y=C(p.y+Math.sin(angle)*140,110,N.H-25);
e.cool=3.8;
}
break;

case "heal":
if(d<200)sp*=.35;
if(e.cool<=0){
for(let other of r.enemies){
if(other!==e&&other.hp>0&&!other.boss&&D(e,other)<115){
other.hp=Math.min(other.max,other.hp+other.max*.13);
W.line(e.x,e.y,other.x,other.y,"#76ffad",2);
}
}
e.cool=2.6;
}
break;

case "barrage":
if(d<150)sp*=.4;
if(e.cool<=0){
for(let i=-1;i<=1;i++)G.enemyShot(e,a+i*.2,170,.9);
e.cool=1.8;
}
break;
}
}

e.x+=Math.cos(dir)*sp*step;
e.y+=Math.sin(dir)*sp*step;
e.x=C(e.x,-40,N.W+40);
e.y=C(e.y,-40,N.H+40);

if(e.boss){
e.x=C(e.x,e.r,N.W-e.r);
e.y=C(e.y,110,N.H-e.r);
}

if(e.melee){
e.swing=Math.max(0,e.swing-step);
if(e.swing<=0&&d<e.r+38){G.hurt(e.damage*1.3,e);e.swing=1.1;}
}

if(D(e,p)<e.r+10){
G.hurt(e.damage,e);
if(p.dashTime>0&&!e.dashHit){
W.hit(e,p.damage*2.4);
e.dashHit=true;
}
}
if(p.dashTime<=0)e.dashHit=false;
};

// REWARDS

G.addGold=function(amount){
let r=R(),p=P();
let n=Math.max(0,Math.floor(amount*p.goldBonus));
r.gold+=n;
N.progressDaily(5,n);
};

G.kill=function(e){
let r=R(),p=P(),s=S();
let d=N.difficulty(r.wave);
r.kills++;
s.kills++;
s.shipKills[s.ship]++;
s.bestKills=Math.max(s.bestKills,r.kills);
N.progressDaily(0,1);
W.onKill(e);
let coins,xp;

if(e.boss){
let b=N.bosses[e.bossIndex];
coins=Math.round(b.reward*d.bossReward);
xp=42+Math.floor(r.wave*1.5);
s.bosses++;r.bosses++;
r.guaranteed++;r.reroll++;
N.progressDaily(2,1);
G.shake=8;
W.ring(e.x,e.y,195,e.color);
W.burst(e.x,e.y,"#ffdf85",45);
N.tone(98,.95,.08,35,"triangle");
UI.toast("Титан уничтожен! ◆ "+Math.floor(coins*p.goldBonus));
}else{
let t=N.enemyTypes[e.type];
let mult=e.elite?N.elites[e.variant].reward:1;
coins=Math.max(1,Math.floor(t.gold*d.gold*mult));
xp=Math.max(1,Math.round(t.xp*d.xp*(e.elite?2:1)));
if(e.spawned){
coins=Math.max(1,Math.floor(coins*.45));
xp=Math.max(1,Math.floor(xp*.5));
}
if(e.behavior==="mine")G.radial(e,8,100);
W.burst(e.x,e.y,e.color,e.elite?20:8);
}

if(r.event===1)coins*=2;
if(r.event===6)xp*=2;
G.addGold(coins);

let x=C(e.x,12,N.W-12);
let y=C(e.y,95,N.H-25);

r.drops.push({x,y,type:0,value:xp});

if(Math.random()<.055||e.boss){
r.drops.push({x:x+8,y:y-6,type:1,value:e.boss?45:18});
}
if(Math.random()<.035){
r.drops.push({x:x-7,y:y+5,type:2,value:18+r.wave});
}
while(r.drops.length>N.config.maxDrops){
let a=r.drops.shift();
if(a.type===0)r.xp+=a.value*p.xpBonus;
if(a.type===2)G.addGold(a.value);
}
};

G.updateDrops=function(dt){
let r=R(),p=P();
r.drops=r.drops.filter(a=>{
let d=D(a,p);
if(d<p.magnet||r.phase==="clear"||r.event===4){
let k=Math.min(1,dt*(r.phase==="clear"?9:6));
a.x+=(p.x-a.x)*k;
a.y+=(p.y-a.y)*k;
}
if(d>20)return true;
if(a.type===0){
r.xp+=a.value*p.xpBonus;
N.tone(720,.08,.009,1050);
}
if(a.type===1){
p.hp=Math.min(p.max,p.hp+a.value);
W.float(p.x,p.y-18,"+"+a.value,"#83ffad");
}
if(a.type===2){
G.addGold(a.value);
W.float(p.x,p.y-15,"◆ +"+a.value,"#ffdc73");
}
return false;
});
};

// WAVE LOGIC

G.waves=function(dt){
let r=R();
r.timer-=dt;
r.eventTimer-=dt;

if(r.phase==="intro"&&r.timer<=0){
r.phase="battle";
}

if(r.phase==="battle"){
r.spawn-=dt;
if(r.remaining>0&&r.spawn<=0&&r.enemies.length<N.config.maxEnemies){
if(r.wave%5===0)G.spawnBoss();
else G.spawnEnemy();
r.remaining--;
r.spawn=N.difficulty(r.wave).spawn;
}

if(r.event===2&&r.eventTimer<=0){
G.hazard(A(30,N.W-30),A(120,N.H-50),
45,1.4,18*N.difficulty(r.wave).damage,"#ff8659","meteor");
r.eventTimer=1.8;
}

if(r.remaining===0&&r.enemies.length===0){
r.phase="clear";
r.timer=2;
r.hostile=[];
r.hazards=[];
G.addGold(8+r.wave*3);
N.tone(410,.45,.04,850);
N.save();
}
}

if(r.phase==="clear"&&r.timer<=0){
G.nextWave();
}
};

// PLAYER

G.player=function(dt){
let r=R(),p=P(),j=G.joy;
p.inv=Math.max(0,p.inv-dt);
p.dash=Math.max(0,p.dash-dt);
p.dashTime=Math.max(0,p.dashTime-dt);
p.shieldTime-=dt;
p.slowTime=Math.max(0,p.slowTime-dt);

p.hp=Math.min(p.max,p.hp+(p.regen+(r.event===9?3:0))*dt);

if(p.shieldTime<=0&&p.shield<p.shieldMax){
p.shield=Math.min(p.shieldMax,p.shield+dt*8);
}

let speed=p.speed;
if(r.event===8)speed*=1.35;
if(p.slowTime>0)speed*=.55;
if(S().ship===1&&p.ultTime>0)speed*=1.5;

let dx=j.id===null?0:j.dx;
let dy=j.id===null?0:j.dy;

p.vx+=(dx*speed-p.vx)*Math.min(1,dt*12);
p.vy+=(dy*speed-p.vy)*Math.min(1,dt*12);

if(p.dashTime>0){
p.x+=p.dashX*510*dt;
p.y+=p.dashY*510*dt;
W.burst(p.x,p.y,N.ships[S().ship].color,2);
}else{
p.x+=p.vx*dt;
p.y+=p.vy*dt;
}

if(Math.hypot(dx,dy)>.15)p.face=Math.atan2(dy,dx);

if(Math.hypot(dx,dy)>.15&&
["blade","pulse","summon","void"].includes(p.activeKind)){
p.dir=Math.atan2(dy,dx);
}

p.x=C(p.x,15,N.W-15);
p.y=C(p.y,100,N.H-28);
};

// ENEMY PROJECTILES

G.projectiles=function(dt){
let r=R(),p=P();

for(let a of r.hostile){
if(a.life<=0)continue;
if(r.timeStop<=0){
a.x+=a.vx*dt;
a.y+=a.vy*dt;
a.life-=dt;
}
if(D(a,p)<a.r+10){
G.hurt(a.damage);
a.life=0;
}
}

r.hostile=r.hostile.filter(a=>
a.life>0&&a.x>-35&&a.x<N.W+35&&
a.y>-35&&a.y<N.H+35);

for(let h of r.hazards){
if(r.timeStop>0)continue;
h.time-=dt;
if(h.kind==="gravity"&&D(h,p)<h.r*1.7){
p.x+=(h.x-p.x)*dt*.55;
p.y+=(h.y-p.y)*dt*.55;
}
if(h.time<=0){
if(D(h,p)<h.r+8)G.hurt(h.damage);
W.burst(h.x,h.y,h.color,23);
W.ring(h.x,h.y,h.r,h.color);
}
}

r.hazards=r.hazards.filter(h=>h.time>0);
};

G.update=function(dt){
if(N.mode!=="game"||!R())return;
let r=R(),p=P();
r.elapsed+=dt;
S().totalTime+=dt;
G.shake=Math.max(0,G.shake-dt*20);

G.player(dt);
G.waves(dt);
W.update(dt);

let enemies=r.enemies.slice();
for(let e of enemies){
G.enemyAI(e,dt);
}

G.projectiles(dt);

for(let e of r.enemies){
if(e.hp<=0&&!e.dead){
e.dead=true;
G.kill(e);
}
}
r.enemies=r.enemies.filter(e=>!e.dead);

G.updateDrops(dt);

if(p.hp<=0){
if(!W.tryRevive()){
G.finish(false);
return;
}
}

if(r.xp>=r.need&&r.phase==="clear"){
G.levelUp();
return;
}

UI.updateSkills();

G.saveClock+=dt;
if(G.saveClock>=2.5){
G.saveClock=0;
N.save();
}
};

// RESULTS

G.finish=function(retired=false){
if(!R())return;
let r=R(),s=S();
let earned=Math.floor(r.gold);
let time=Math.floor(r.elapsed);

N.reward(earned);
s.best=Math.max(s.best,r.wave);
s.bestKills=Math.max(s.bestKills,r.kills);
s.bestLevel=Math.max(s.bestLevel,r.level);

let record=r.wave>=s.best;

N.run=null;
s.run=null;
N.mode="result";

G.release();
N.$("hud").classList.add("hide");
N.save();
UI.refresh();

N.tone(225,.9,.06,45,"triangle");

let rows=[
["Волна",r.wave],
["Уровень",r.level],
["Противников уничтожено",r.kills],
["Титанов побеждено",r.bosses],
["Получено способностей",r.picks.length],
["Время",Math.floor(time/60)+" мин "+time%60+" сек"]
];

let h=`
<div class="tag purple">ЭКСПЕДИЦИЯ ЗАВЕРШЕНА</div>
<h2 style="margin-top:14px">
${retired?"Возвращение на базу":"Сигнал потерян"}
</h2>
${record?'<p class="gold">🏆 Лучшая достигнутая волна!</p>':""}
<p>${retired?
"Корабль благополучно вернулся на станцию.":
"Спасательный модуль сохранил собранные осколки."}</p>`;

for(let a of rows){
h+=`<div class="line">
<span>${a[0]}</span><b>${a[1]}</b>
</div>`;
}

h+=`
<div class="line">
<b>Получено</b>
<b class="gold">◆ ${N.fmt(earned)}</b>
</div>
<div class="line">
<b>Баланс</b>
<b class="gold">◆ ${N.fmt(s.money)}</b>
</div>
${UI.button("Ещё одна экспедиция","UI.launch()","primary")}
${UI.button("Ангар","UI.home();UI.hangar()")}
${UI.button("Лаборатория","UI.home();UI.lab()")}
${UI.button("Главное меню","UI.home()")}
`;

UI.panel(h);
};

// MUSIC

G.music=function(dt){
if(!S().music||!N.audio||N.mode==="pause")return;
G.musicClock-=dt;
if(G.musicClock>0)return;
let notes=[
130.81,196,261.63,293.66,
196,164.81,246.94,196,
110,164.81,220,329.63,
261.63,196,146.83,196
];
let n=notes[G.note%notes.length];
let boss=R()&&R().wave%5===0;
if(boss)n*=.84;
N.tone(n,1.35,.011,n*1.002,"sine",true);
if(G.note%4===0){
N.tone(n/2,2,.015,n/2,"triangle",true);
}
if(N.mode==="game"&&G.note%2===0){
N.tone(84,.22,.02,34,"sine",true);
}
G.note++;
G.musicClock=N.mode==="game"?(boss?.24:.33):.65;
};

// MAIN LOOP

G.frame=function(now){
let dt=Math.min(.04,Math.max(0,(now-G.last)/1000||0));
G.last=now;

requestAnimationFrame(G.frame);
try{
if(!document.hidden){
if(!["pause","choice","evolution"].includes(N.mode)){
N.time+=dt;
}

G.music(dt);

if(N.mode==="game"){
G.update(dt);
}

if(N.graphics&&N.graphics.draw){
N.graphics.draw(dt);
}
}
}catch(err){
console.error(err);
for(let k=0;k<30;k++)N.ctx.restore();
if(!G.errorShown){
G.errorShown=true;
const box=document.createElement("div");
box.textContent="Ошибка: "+err.message+" "+String(err.stack||"").split("\n").slice(0,2).join(" ");
box.style.cssText="position:fixed;left:8px;right:8px;top:40%;z-index:99;background:#300c;color:#fff;font:12px monospace;padding:8px;pointer-events:none";
document.body.appendChild(box);
setTimeout(()=>{box.remove();G.errorShown=false},6000);
}
}
};

G.init=function(){
if(G.started)return;
G.started=true;
G.controls();
requestAnimationFrame(G.frame);
};

G.ready=true;
})(window.NV);
