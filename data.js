"use strict";

(function(N){

// NOVA 5 — ERA OF TITANS
// GAME DATA 0.2

N.VERSION="0.2";

N.classes={
gun:"🔫 Стрелок",
blade:"⚔️ Мечник",
lightning:"⚡ Повелитель молний",
fire:"🔥 Пироман",
ice:"❄️ Криомант",
laser:"☀️ Лазерный корабль",
rocket:"🚀 Ракетчик",
summon:"🛸 Призыватель",
void:"🕳️ Повелитель пустоты",
pulse:"🌊 Разрушитель",
omega:"🌈 Абсолют"
};

N.rarityNames=[
"ОБЫЧНОЕ",
"РЕДКОЕ",
"ЭПИЧЕСКОЕ",
"ЛЕГЕНДАРНОЕ",
"МИФИЧЕСКОЕ",
"БОЖЕСТВЕННОЕ"
];

N.rarityColors=[
"#bccce7",
"#65bcff",
"#c48aff",
"#ffdb72",
"#ff587f",
"#72ffdd"
];

N.rarityPower=[
1,
1.5,
2.2,
3.2,
4.7,
7
];

N.rarityChance=[
.49,
.30,
.14,
.05,
.017,
.003
];

N.ships=[];

function ship(
name,
kind,
color,
cost,
hp,
speed,
damage,
rate,
desc,
ultName,
ultDesc,
extra={}
){

let id=N.ships.length;

N.ships.push({
id,
name,
kind,
className:N.classes[kind],
color,
cost,
hp,
speed,
damage,
rate,
desc,
ultName,
ultDesc,
extra
});

}

// 01 — ИСКРА

ship(
"ИСКРА",
"gun",
"#67f5df",
0,
115,
165,
16,
.34,
"Универсальный корабль. Стабильная автоматическая стрельба и хорошие характеристики.",
"Перегрузка",
"На 8 секунд увеличивает скорострельность в 3 раза и добавляет два ствола.",
{
multi:1,
ultDuration:8,
ultNeed:12
}
);

// 02 — ПРИЗРАК

ship(
"ПРИЗРАК",
"gun",
"#c58aff",
350,
90,
220,
15,
.24,
"Очень быстрый корабль. Рывок перезаряжается значительно быстрее.",
"Призрачная форма",
"На 6 секунд становится неуязвимым и получает дополнительную скорость.",
{
dashCD:1.9,
ultDuration:6,
ultNeed:14
}
);

// 03 — ТИТАН

ship(
"ТИТАН",
"gun",
"#ffb36c",
650,
210,
132,
30,
.47,
"Тяжёлый боевой корабль. Получает на 20% меньше урона.",
"Несокрушимый",
"Восстанавливает 35% здоровья и создаёт мощный защитный щит.",
{
armor:.20,
ultNeed:15
}
);

// 04 — БУРЯ

ship(
"БУРЯ",
"gun",
"#70bfff",
1100,
125,
175,
15,
.29,
"С самого начала стреляет двумя параллельными снарядами.",
"Пуля бесконечности",
"На 8 секунд включает круговую стрельбу во все стороны.",
{
multi:2,
ultDuration:8,
ultNeed:16
}
);

// 05 — ЗАТМЕНИЕ

ship(
"ЗАТМЕНИЕ",
"gun",
"#ff78b5",
1900,
145,
186,
21,
.30,
"Начинает с боевым спутником. Уничтожение врагов восстанавливает здоровье.",
"Ночь без звёзд",
"Призывает шесть дополнительных спутников на 10 секунд.",
{
sat:1,
vamp:.6,
ultDuration:10,
ultNeed:17
}
);

// 06 — ФЕНИКС

ship(
"ФЕНИКС",
"fire",
"#ff7854",
2500,
145,
173,
12,
.10,
"Атакует непрерывным потоком огня. Один раз за экспедицию возрождается с половиной здоровья.",
"Сердце феникса",
"Создаёт гигантский огненный взрыв и восстанавливает 40% здоровья.",
{
revive:1,
range:145,
burn:3,
ultNeed:18
}
);

// 07 — КОБРА

ship(
"КОБРА",
"gun",
"#8ef36c",
3200,
130,
199,
22,
.24,
"Снаряды отравляют противников. Яд наносит дополнительный продолжительный урон.",
"Токсичная буря",
"Отравляет всех противников на карте усиленным ядом на 8 секунд.",
{
poison:4,
pierce:1,
ultDuration:8,
ultNeed:18
}
);

// 08 — МОРОЗ

ship(
"МОРОЗ",
"ice",
"#83eaff",
4000,
160,
157,
33,
.42,
"Выпускает ледяные осколки. Замедляет противников и может полностью заморозить их.",
"Ледниковый период",
"Замораживает обычных врагов на 6 секунд и наносит им ледяной урон. Боссы получают замедление.",
{
freeze:1.5,
iceChance:.18,
ultDuration:6,
ultNeed:18
}
);

// 09 — ВУЛКАН

ship(
"ВУЛКАН",
"fire",
"#ff492f",
5000,
185,
151,
18,
.12,
"Усиленный огнемёт. Подожжённые противники взрываются после уничтожения.",
"Извержение",
"На 9 секунд увеличивает длину и ширину огнемёта, умножая урон в 2,5 раза.",
{
range:165,
burn:4,
fireExplosion:1,
ultDuration:9,
ultNeed:20
}
);

// 10 — САМУРАЙ

ship(
"САМУРАЙ",
"blade",
"#f4f8ff",
6500,
195,
194,
43,
.25,
"Не стреляет. Два энергетических меча вращаются вокруг корабля и разрезают противников.",
"Тысяча клинков",
"На 7 секунд создаёт вихрь из 12 быстро вращающихся мечей.",
{
blades:2,
bladeLength:68,
bladeSpeed:3.6,
armor:.12,
ultDuration:7,
ultNeed:18
}
);

// 11 — ЗЕВС

ship(
"ЗЕВС",
"lightning",
"#ffe477",
8000,
155,
170,
45,
1.5,
"Не стреляет пулями. Каждые 1,5 секунды выпускает цепную молнию, поражающую до трёх разных противников.",
"Гнев небес",
"Вызывает грозу над всей картой. В течение 7 секунд молнии непрерывно атакуют врагов.",
{
chain:3,
range:220,
chainRange:145,
stun:.20,
ultDuration:7,
ultNeed:16
}
);

// 12 — МИРАЖ

ship(
"МИРАЖ",
"blade",
"#ad90ff",
10000,
180,
219,
51,
.23,
"Один длинный энергетический клинок. При рывке оставляет временную боевую копию.",
"Армия иллюзий",
"Создаёт четыре копии корабля с вращающимися мечами на 9 секунд.",
{
blades:1,
bladeLength:94,
bladeSpeed:4.8,
mirror:1,
ultDuration:9,
ultNeed:19
}
);

// 13 — ЖНЕЦ

ship(
"ЖНЕЦ",
"blade",
"#ff426e",
13000,
220,
180,
59,
.25,
"Две кровавые косы. Восстанавливает здоровье за уничтожение врагов.",
"Кровавая луна",
"На 8 секунд увеличивает длину кос и восстанавливает здоровье при попаданиях.",
{
blades:2,
bladeLength:77,
bladeSpeed:3.8,
vamp:1.8,
armor:.10,
ultDuration:8,
ultNeed:21
}
);

// 14 — ОРИОН

ship(
"ОРИОН",
"rocket",
"#ffb565",
16000,
190,
171,
85,
.82,
"Выпускает самонаводящиеся ракеты с уроном по площади.",
"Звёздный залп",
"Запускает 24 самонаводящиеся ракеты по противникам.",
{
rockets:1,
explosion:51,
homing:6,
ultNeed:22
}
);

// 15 — ЛЕВИАФАН

ship(
"ЛЕВИАФАН",
"pulse",
"#5ae6cd",
20000,
330,
128,
79,
1.25,
"Испускает круговые энергетические волны. Получает на 30% меньше урона.",
"Океан энергии",
"Выпускает семь гигантских волн, отталкивающих противников.",
{
radius:137,
armor:.30,
pulsePush:22,
ultNeed:23
}
);

// 16 — КВАНТ

ship(
"КВАНТ",
"lightning",
"#7591ff",
25000,
185,
211,
62,
1.15,
"Цепная молния поражает одновременно до пяти противников. Вместо обычного рывка совершает телепортацию.",
"Квантовый скачок",
"На 8 секунд каждая молния разделяется на три независимые цепи.",
{
chain:5,
range:250,
chainRange:160,
teleport:1,
stun:.25,
ultDuration:8,
ultNeed:22
}
);

// 17 — НЕКРОМАНТ

ship(
"НЕКРОМАНТ",
"summon",
"#91ffac",
32000,
210,
160,
29,
.38,
"Сам не стреляет. Управляет двумя боевыми дронами. Может превращать уничтоженных врагов во временных союзников.",
"Восстание машин",
"Призывает восемь призрачных союзников на 12 секунд.",
{
drones:2,
convert:.18,
ultDuration:12,
ultNeed:24
}
);

// 18 — ГЕЛИОС

ship(
"ГЕЛИОС",
"laser",
"#fff294",
40000,
220,
172,
23,
.10,
"Непрерывный солнечный лазер пробивает противников, находящихся на одной линии.",
"Сверхмощный луч",
"На 8 секунд выпускает огромный лазер, наносящий тройной урон.",
{
beamWidth:8,
range:340,
beamCount:1,
ultDuration:8,
ultNeed:24
}
);

// 19 — ХРОНОС

ship(
"ХРОНОС",
"ice",
"#9fbaff",
50000,
230,
188,
47,
.34,
"Выпускает двойные ледяные осколки. Враги рядом с кораблём двигаются медленнее.",
"Остановка времени",
"Останавливает обычных врагов и вражеские снаряды на 5 секунд. Боссы сильно замедляются.",
{
multi:2,
freeze:2,
iceChance:.28,
timeAura:125,
ultDuration:5,
ultNeed:25
}
);

// 20 — СИНГУЛЯРНОСТЬ

ship(
"СИНГУЛЯРНОСТЬ",
"void",
"#ac72ff",
65000,
235,
166,
31,
1.65,
"Создаёт чёрные дыры, которые затягивают противников и наносят периодический урон.",
"Коллапс вселенной",
"Создаёт огромную сингулярность с последующим разрушительным взрывом.",
{
holeRadius:100,
holeLife:3.5,
holePower:115,
ultNeed:25
}
);

// 21 — АРМАГЕДДОН

ship(
"АРМАГЕДДОН",
"rocket",
"#ff8054",
80000,
265,
163,
102,
.78,
"Выпускает две тяжёлые ракеты одновременно. Взрывы оставляют горящие зоны.",
"Конец света",
"Вызывает ракетный дождь над всей ареной на 9 секунд.",
{
rockets:2,
explosion:63,
homing:8,
rocketFire:1,
ultDuration:9,
ultNeed:27
}
);

// 22 — СЕРАФИМ

ship(
"СЕРАФИМ",
"blade",
"#fff5d0",
100000,
280,
207,
76,
.20,
"Четыре световых клинка. Вращающиеся мечи могут отражать вражеские снаряды.",
"Крылья вечности",
"На 9 секунд создаёт восемь удлинённых клинков, защитное поле и усиленную регенерацию.",
{
blades:4,
bladeLength:82,
bladeSpeed:4.2,
reflect:.35,
armor:.15,
regen:1,
ultDuration:9,
ultNeed:28
}
);

// 23 — РАЗРУШИТЕЛЬ

ship(
"РАЗРУШИТЕЛЬ",
"pulse",
"#ff6990",
130000,
310,
170,
125,
1.05,
"Мощные энергетические волны наносят дополнительный урон элитным противникам и боссам.",
"Орбитальный удар",
"Вызывает серию из 18 орбитальных взрывов в местах скопления врагов.",
{
radius:174,
pulsePush:35,
bossDamage:.30,
armor:.18,
ultNeed:28
}
);

// 24 — ИМПЕРАТОР

ship(
"ИМПЕРАТОР",
"summon",
"#ffcc69",
175000,
325,
175,
35,
.32,
"Управляет четырьмя боевыми кораблями сопровождения. Самостоятельно не стреляет.",
"Императорский флот",
"Призывает ещё двенадцать боевых кораблей на 12 секунд.",
{
drones:4,
droneRange:290,
armor:.18,
ultDuration:12,
ultNeed:30
}
);

// 25 — ОМЕГА

ship(
"Ω БЕСКОНЕЧНОСТЬ",
"omega",
"#e6fbff",
250000,
370,
205,
65,
.32,
"Экспериментальный корабль. Каждые 15 секунд меняет боевую форму между мечами, молниями, лазером, ракетами и другими классами.",
"Абсолют",
"На 10 секунд объединяет мечи, цепные молнии, лазеры, боевых дронов и ракеты.",
{
forms:[
"gun",
"blade",
"lightning",
"fire",
"ice",
"laser",
"rocket",
"summon",
"void",
"pulse"
],
formTime:15,
blades:3,
bladeLength:85,
bladeSpeed:4,
chain:5,
range:260,
chainRange:155,
rockets:2,
explosion:55,
drones:3,
radius:155,
beamWidth:10,
burn:3,
freeze:1.5,
holeRadius:100,
holeLife:3,
holePower:115,
armor:.20,
regen:1.2,
ultDuration:10,
ultNeed:32
}
);

// LABORATORY

N.research=[

{
icon:"❤️",
name:"Усиление корпуса",
desc:"+10 максимального здоровья.",
base:65,
growth:1.22
},

{
icon:"💥",
name:"Энергетическое ядро",
desc:"+5% к урону любого оружия.",
base:85,
growth:1.24
},

{
icon:"🚀",
name:"Ускоритель",
desc:"+3% к скорости движения.",
base:60,
growth:1.21
},

{
icon:"🧲",
name:"Магнитное поле",
desc:"+12 к радиусу сбора кристаллов.",
base:55,
growth:1.20
},

{
icon:"💎",
name:"Экстрактор",
desc:"+8% к заработку осколков.",
base:100,
growth:1.24
},

{
icon:"⚡",
name:"Боевая система",
desc:"+3% к скорости атак, вращению мечей и частоте магии.",
base:115,
growth:1.24
},

{
icon:"🎯",
name:"Точный удар",
desc:"+1,5% к шансу критического урона.",
base:120,
growth:1.23
},

{
icon:"🔥",
name:"Критический урон",
desc:"+8% к множителю критического урона.",
base:140,
growth:1.23
},

{
icon:"💚",
name:"Регенерация",
desc:"+0,15 здоровья каждую секунду.",
base:150,
growth:1.25
},

{
icon:"🔵",
name:"Энергетический щит",
desc:"+6 единиц восстанавливаемого щита.",
base:130,
growth:1.24
},

{
icon:"🛡️",
name:"Броня",
desc:"Снижение получаемого урона на 1%.",
base:165,
growth:1.25
},

{
icon:"🩸",
name:"Вампиризм",
desc:"+0,12 здоровья за уничтоженного врага.",
base:190,
growth:1.25
},

{
icon:"🍀",
name:"Удача",
desc:"Повышает вероятность выпадения редких способностей.",
base:180,
growth:1.24
},

{
icon:"💨",
name:"Перезарядка рывка",
desc:"Уменьшает время перезарядки рывка на 2%.",
base:95,
growth:1.22
},

{
icon:"⭐",
name:"Ускоренное обучение",
desc:"+5% к получению опыта.",
base:120,
growth:1.23
}

];

N.labCost=function(index,level){

let a=N.research[index];

if(!a||level>=20)return 0;

return Math.round(
a.base*Math.pow(a.growth,level)
);

};

// BONUS CALCULATION

N.getLabBonuses=function(){

let l=N.S.lab;

return {

hp:l[0]*10,

damage:1+l[1]*.05,

speed:1+l[2]*.03,

magnet:l[3]*12,

gold:1+l[4]*.08,

attackSpeed:1+l[5]*.03,

crit:l[6]*.015,

critDamage:l[7]*.08,

regen:l[8]*.15,

shield:l[9]*6,

armor:l[10]*.01,

vamp:l[11]*.12,

luck:l[12]*.006,

dash:1-l[13]*.02,

xp:1+l[14]*.05

};

};

// ENEMY TYPES

N.enemyTypes=[

{
name:"Разведчик",
color:"#ff658e",
hp:26,
damage:11,
speed:47,
radius:12,
gold:3,
xp:3,
from:1,
weight:26,
behavior:"chase"
},

{
name:"Стрела",
color:"#ffb562",
hp:17,
damage:10,
speed:95,
radius:9,
gold:3,
xp:3,
from:2,
weight:17,
behavior:"zigzag"
},

{
name:"Броненосец",
color:"#b48cff",
hp:73,
damage:19,
speed:28,
radius:18,
gold:6,
xp:6,
from:3,
weight:12,
behavior:"tank",
armor:.15
},

{
name:"Снайпер",
color:"#ff76dc",
hp:36,
damage:13,
speed:37,
radius:13,
gold:5,
xp:4,
from:4,
weight:12,
behavior:"shooter"
},

{
name:"Охотник",
color:"#63e5b6",
hp:43,
damage:15,
speed:72,
radius:12,
gold:5,
xp:5,
from:6,
weight:12,
behavior:"hunter"
},

{
name:"Мина",
color:"#ff7959",
hp:42,
damage:22,
speed:41,
radius:15,
gold:6,
xp:5,
from:7,
weight:10,
behavior:"mine"
},

{
name:"Щитоносец",
color:"#67caff",
hp:100,
damage:18,
speed:36,
radius:19,
gold:9,
xp:7,
from:8,
weight:9,
behavior:"shield",
armor:.30
},

{
name:"Таран",
color:"#ffa24b",
hp:64,
damage:26,
speed:48,
radius:15,
gold:8,
xp:6,
from:11,
weight:9,
behavior:"charge"
},

{
name:"Матка роя",
color:"#ce75ff",
hp:135,
damage:15,
speed:22,
radius:21,
gold:12,
xp:9,
from:13,
weight:6,
behavior:"spawn"
},

{
name:"Призрак",
color:"#9eb5ff",
hp:55,
damage:21,
speed:69,
radius:13,
gold:10,
xp:7,
from:16,
weight:8,
behavior:"blink"
},

{
name:"Механик",
color:"#8bffaf",
hp:85,
damage:13,
speed:35,
radius:15,
gold:12,
xp:8,
from:18,
weight:6,
behavior:"heal"
},

{
name:"Истребитель",
color:"#ff395e",
hp:115,
damage:27,
speed:80,
radius:17,
gold:15,
xp:10,
from:21,
weight:8,
behavior:"barrage"
}

];

// TITANS

N.bosses=[

{
name:"СТРАЖ РАЗЛОМА",
color:"#ff5688",
secondary:"#9a335c",
hp:360,
damage:24,
speed:30,
radius:36,
reward:100,
pattern:"guardian",
desc:"Круговые залпы и веерные атаки.",
phase:"Ускоренные вращающиеся залпы."
},

{
name:"ПОЖИРАТЕЛЬ ЗВЁЗД",
color:"#a472ff",
secondary:"#5637ae",
hp:430,
damage:27,
speed:33,
radius:40,
reward:160,
pattern:"devourer",
desc:"Создаёт гравитационные поля.",
phase:"Притягивает корабль и выпускает снаряды."
},

{
name:"МЕХАНИЧЕСКИЙ ПАУК",
color:"#ff9959",
secondary:"#833c2d",
hp:510,
damage:29,
speed:36,
radius:39,
reward:230,
pattern:"spider",
desc:"Расставляет взрывающиеся мины.",
phase:"Призывает механических пауков."
},

{
name:"БЛИЗНЕЦЫ ХАОСА",
color:"#67caff",
secondary:"#ff69ac",
hp:325,
damage:28,
speed:48,
radius:29,
reward:165,
pattern:"twins",
desc:"Два босса с разными атаками.",
phase:"Выживший близнец входит в ярость."
},

{
name:"КОРОЛЕВА РОЯ",
color:"#8fff88",
secondary:"#398955",
hp:650,
damage:31,
speed:27,
radius:43,
reward:430,
pattern:"queen",
desc:"Бесконечно призывает боевых дронов.",
phase:"Призывает элитный рой."
},

{
name:"КОСМИЧЕСКИЙ ЗМЕЙ",
color:"#5cffe4",
secondary:"#216f80",
hp:740,
damage:35,
speed:63,
radius:32,
reward:550,
pattern:"serpent",
desc:"Стремительные атаки и опасный хвост.",
phase:"Получает ускорение и огненный след."
},

{
name:"ВЛАДЫКА ВРЕМЕНИ",
color:"#a4aaff",
secondary:"#5057af",
hp:830,
damage:36,
speed:39,
radius:41,
reward:700,
pattern:"time",
desc:"Замедляет движение корабля.",
phase:"Телепортируется и запускает временные сферы."
},

{
name:"ЧЁРНОЕ СОЛНЦЕ",
color:"#ffbb55",
secondary:"#ff552f",
hp:950,
damage:39,
speed:25,
radius:46,
reward:900,
pattern:"sun",
desc:"Вращающиеся солнечные лучи.",
phase:"Создаёт несколько огненных колец."
},

{
name:"ДРЕВНИЙ ТИТАН",
color:"#ff7999",
secondary:"#8d325d",
hp:1150,
damage:43,
speed:30,
radius:49,
reward:1200,
pattern:"titan",
desc:"Тяжёлая броня и мощные ударные волны.",
phase:"Разрушает броню и переходит в ярость."
},

{
name:"ИМПЕРАТОР ПУСТОТЫ",
color:"#e4c1ff",
secondary:"#925aff",
hp:1450,
damage:48,
speed:39,
radius:48,
reward:1700,
pattern:"emperor",
desc:"Использует комбинации атак других титанов.",
phase:"Открывает разломы и вызывает космический шторм."
}

];

N.getBoss=function(wave){

let index=Math.max(
0,Math.floor(wave/5)-1
)%N.bosses.length;

return {
...N.bosses[index],
index,
cycle:Math.floor((wave-1)/50)
};

};

// DIFFICULTY

N.difficulty=function(wave){

let w=Math.max(1,wave);
let n=w-1;

return {

hp:
1+n*.19+
Math.pow(n,1.45)*.026,

damage:
1+n*.052+
Math.pow(n,1.18)*.004,

speed:
1+Math.min(1.15,n*.018),

gold:
1+n*.115,

xp:
1+n*.023,

count:
Math.min(
120,
6+Math.floor(n*2.1)
),

spawn:
Math.max(
.13,
1.02-n*.031
),

elite:
w<6?0:
Math.min(.32,.025+(w-6)*.006),

boss:
1+n*.095+
Math.pow(n,1.42)*.011,

bossDamage:
1+n*.04,

bossReward:
1+n*.055

};

};

// ELITE VARIANTS

N.elites=[

{
name:"Бронированный",
color:"#98bfff",
hp:2.8,
damage:1.15,
speed:.85,
armor:.20,
reward:3
},

{
name:"Стремительный",
color:"#ffe075",
hp:1.45,
damage:1.2,
speed:1.55,
armor:0,
reward:2
},

{
name:"Берсерк",
color:"#ff4c70",
hp:1.9,
damage:1.65,
speed:1.15,
armor:0,
reward:3
},

{
name:"Древний",
color:"#ca8aff",
hp:3.5,
damage:1.4,
speed:1.1,
armor:.12,
reward:5
}

];

// SPACE SECTORS

N.sectors=[

{
name:"Врата NOVA",
top:"#070e26",
bottom:"#100c28",
nebula:"#6248ca",
accent:"#64dcff"
},

{
name:"Туманность Ориона",
top:"#091b35",
bottom:"#06172b",
nebula:"#157cbe",
accent:"#61eaff"
},

{
name:"Багровая звезда",
top:"#250e25",
bottom:"#130b20",
nebula:"#c63a66",
accent:"#ff718b"
},

{
name:"Кристальный пояс",
top:"#071f29",
bottom:"#071527",
nebula:"#168d83",
accent:"#67ffdb"
},

{
name:"Поля Андромеды",
top:"#191039",
bottom:"#0c0922",
nebula:"#9857e8",
accent:"#d393ff"
},

{
name:"Мёртвая система",
top:"#201b24",
bottom:"#100e18",
nebula:"#986b57",
accent:"#ffbd89"
},

{
name:"Ледяная галактика",
top:"#102441",
bottom:"#091426",
nebula:"#498bcc",
accent:"#b9efff"
},

{
name:"Солнечный разлом",
top:"#2d1720",
bottom:"#180c17",
nebula:"#ba5023",
accent:"#ffcb61"
},

{
name:"Земли титанов",
top:"#25122d",
bottom:"#100b1c",
nebula:"#a33b93",
accent:"#ff8ce1"
},

{
name:"Край бесконечности",
top:"#100d2b",
bottom:"#030714",
nebula:"#6843d8",
accent:"#e2c4ff"
}

];

N.getSector=function(wave){

return N.sectors[
Math.floor(
(Math.max(1,wave)-1)/5
)%N.sectors.length
];

};

// RANDOM EVENTS

N.events=[

{
name:"Стабильный сектор",
desc:"Обычные условия боя.",
color:"#a8c2f2"
},

{
name:"Золотой дождь",
desc:"Двойная награда за уничтожение врагов.",
color:"#ffdc76"
},

{
name:"Метеоритный шторм",
desc:"На арену падают опасные метеориты.",
color:"#ff885e"
},

{
name:"Перегрузка реактора",
desc:"Скорость атак повышена на 40%.",
color:"#6df7ff"
},

{
name:"Гравитационная аномалия",
desc:"Все предметы автоматически притягиваются.",
color:"#bd97ff"
},

{
name:"Вторжение",
desc:"В секторе значительно больше врагов.",
color:"#ff789c"
},

{
name:"Звёздная энергия",
desc:"Двойное количество опыта.",
color:"#77ffd9"
},

{
name:"Элитная охота",
desc:"Больше элитных противников и наград.",
color:"#ffaa69"
},

{
name:"Потеря гравитации",
desc:"Скорость движения корабля увеличена.",
color:"#98cfff"
},

{
name:"Источник жизни",
desc:"Постепенное восстановление здоровья.",
color:"#92ffad"
}

];

// EVOLUTIONS

N.evolutions={

gun:{
name:"Звёздный пулемёт",
color:"#8beaff",
desc:"Дополнительные стволы и усиленная стрельба."
},

blade:{
name:"Клинки кровавой луны",
color:"#ff416f",
desc:"Кровавые клинки создают режущие волны."
},

lightning:{
name:"Гнев Зевса",
color:"#ffe566",
desc:"Молнии разветвляются и вызывают электрические взрывы."
},

fire:{
name:"Адское пламя",
color:"#ff6d35",
desc:"Огонь распространяется между противниками."
},

ice:{
name:"Абсолютный ноль",
color:"#91edff",
desc:"Замороженные враги взрываются ледяными осколками."
},

laser:{
name:"Луч уничтожения",
color:"#fff19e",
desc:"Усиленный луч разделяется на несколько лазеров."
},

rocket:{
name:"Метеоритный дождь",
color:"#ff9854",
desc:"Ракеты разделяются на дополнительные боеголовки."
},

summon:{
name:"Армия императора",
color:"#ffda79",
desc:"Дроны получают дополнительное вооружение."
},

void:{
name:"Коллапс вселенной",
color:"#bc86ff",
desc:"Чёрные дыры взрываются после исчезновения."
},

pulse:{
name:"Космическое цунами",
color:"#71ffe1",
desc:"Каждая волна создаёт вторую ударную волну."
},

omega:{
name:"Абсолютная бесконечность",
color:"#ffffff",
desc:"Усиление всех доступных боевых форм."
}

};

// ACHIEVEMENTS

N.awards=[];

function award(name,desc,test,reward){

N.awards.push({
name,
desc,
test,
reward
});

}

award(
"Первый контакт",
"Уничтожь 10 противников.",
s=>s.kills>=10,
50
);

award(
"Боевой пилот",
"Уничтожь 100 противников.",
s=>s.kills>=100,
150
);

award(
"Охотник",
"Уничтожь 500 противников.",
s=>s.kills>=500,
400
);

award(
"Разрушитель",
"Уничтожь 1 000 противников.",
s=>s.kills>=1000,
850
);

award(
"Звёздный воин",
"Уничтожь 5 000 противников.",
s=>s.kills>=5000,
2500
);

award(
"Космическая легенда",
"Уничтожь 25 000 противников.",
s=>s.kills>=25000,
12000
);

award(
"Первый титан",
"Победи одного босса.",
s=>s.bosses>=1,
180
);

award(
"Убийца титанов",
"Победи 10 боссов.",
s=>s.bosses>=10,
1000
);

award(
"Гроза галактики",
"Победи 50 боссов.",
s=>s.bosses>=50,
5000
);

award(
"Повелитель разлома",
"Победи 200 боссов.",
s=>s.bosses>=200,
20000
);

award(
"Новобранец",
"Достигни 5-й волны.",
s=>s.best>=5,
100
);

award(
"За пределами",
"Достигни 10-й волны.",
s=>s.best>=10,
300
);

award(
"Неудержимый",
"Достигни 20-й волны.",
s=>s.best>=20,
850
);

award(
"Покоритель миров",
"Достигни 30-й волны.",
s=>s.best>=30,
1800
);

award(
"Эра титанов",
"Достигни 50-й волны.",
s=>s.best>=50,
5000
);

award(
"Бесконечность",
"Достигни 100-й волны.",
s=>s.best>=100,
15000
);

award(
"Коллекционер",
"Открой 5 кораблей.",
s=>s.owned.length>=5,
500
);

award(
"Флот",
"Открой 10 кораблей.",
s=>s.owned.length>=10,
2500
);

award(
"Адмирал",
"Открой 20 кораблей.",
s=>s.owned.length>=20,
15000
);

award(
"Властелин флота",
"Открой все 25 кораблей.",
s=>s.owned.length>=25,
50000
);

award(
"Путь самурая",
"Открой корабль Самурай.",
s=>s.owned.includes(9),
700
);

award(
"Бог грома",
"Открой корабль Зевс.",
s=>s.owned.includes(10),
850
);

award(
"Абсолютная сила",
"Открой Ω Бесконечность.",
s=>s.owned.includes(24),
25000
);

award(
"Первое исследование",
"Купи улучшение лаборатории.",
s=>s.lab.some(v=>v>=1),
80
);

award(
"Учёный",
"Прокачай любое исследование до 20.",
s=>s.lab.some(v=>v>=20),
3500
);

award(
"Гений",
"Полностью прокачай лабораторию.",
s=>s.lab.every(v=>v>=20),
40000
);

award(
"Счастливчик",
"Получи легендарное улучшение.",
s=>s.legendary>=1,
250
);

award(
"Избранный",
"Получи мифическое улучшение.",
s=>s.mythic>=1,
800
);

award(
"Божественная удача",
"Получи божественное улучшение.",
s=>s.divine>=1,
2500
);

award(
"Сверхспособность",
"Используй ульту 25 раз.",
s=>s.totalUlt>=25,
600
);

award(
"Мастер уклонения",
"Используй рывок 100 раз.",
s=>s.totalDash>=100,
450
);

award(
"Ветеран",
"Начни 25 экспедиций.",
s=>s.runs>=25,
900
);

award(
"Звёздный миллионер",
"Заработай суммарно 1 000 000 осколков.",
s=>s.totalMoney>=1000000,
50000
);

award(
"Мясорубка",
"Уничтожь 500 врагов за одну экспедицию.",
s=>s.bestKills>=500,
1800
);

award(
"Настоящий пилот",
"Проведи в сражениях 3 часа.",
s=>s.totalTime>=10800,
5000
);

// GAME CONSTANTS

N.config={

maxLab:20,

maxShips:25,

maxEnemies:65,

maxPlayerShots:250,

maxEnemyShots:200,

maxParticles:280,

maxDrops:180,

maxBlades:8,

maxChains:15,

maxDrones:10,

maxGuns:9,

maxArmor:.75,

maxCrit:.95,

baseCrit:.08,

baseCritDamage:2,

baseMagnet:80,

baseDash:3.2,

baseInv:.75,

baseUltCharge:100,

bossInterval:5,

saveInterval:2.5,

waveIntro:2.2,

waveClear:2,

maxSpeed:355,

minCooldown:.055

};

// CHECK DATA

if(N.ships.length!==25){
throw Error("Ошибка базы кораблей");
}

if(N.research.length!==15){
throw Error("Ошибка лаборатории");
}

if(N.bosses.length!==10){
throw Error("Ошибка базы титанов");
}

if(N.awards.length!==35){
throw Error("Ошибка списка достижений");
}

})(window.NV);
