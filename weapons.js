"use strict";

(function(N){

const W=N.weapons={};

const PI=Math.PI;
const TAU=PI*2;
const rnd=N.random;
const clamp=N.clamp;
const dist=N.distance;

const run=()=>N.run;
const player=()=>N.run.p;
const ship=()=>N.ships[N.S.ship];

W.fx=[];

W.effect=function(type,data,life=.25){

if(W.fx.length>=240)W.fx.shift();

W.fx.push({
type,
...data,
life,
maxLife:life
});

};

W.updateEffects=function(dt){

W.fx=W.fx.filter(a=>{
a.life-=dt;
return a.life>0;
});

};

W.ring=function(x,y,r,color){

W.effect("ring",{
x,y,r,color
},.42);

};

W.burst=function(x,y,color,n=12){

if(!N.S.effects)return;

W.effect("burst",{
x,y,color,n,
seed:Math.random()*1000
},.5);

};

W.line=function(
x,y,x2,y2,color,width=3,
type="beam",life=.13
){

W.effect(type,{
x,y,x2,y2,color,width,
seed:Math.random()*1000
},life);

};

W.float=function(x,y,value,color){

if(!N.S.damageNumbers)return;

W.effect("text",{
x,y,
value:String(value),
color
},.7);

};

W.reset=function(){

W.fx=[];

};

W.createPlayer=function(){

const s=ship();
const b=N.getLabBonuses();
const e=s.extra;

let max=s.hp+b.hp;

return {

x:N.W/2,
y:N.H*.58,

vx:0,
vy:0,

max,
hp:max,

speed:s.speed*b.speed,

damage:s.damage*b.damage,

baseRate:s.rate,

attackSpeed:b.attackSpeed,

fire:0,

dir:-PI/2,

inv:1.5,

dash:0,
dashTime:0,
dashX:0,
dashY:-1,

dashCD:(e.dashCD||3.2)*b.dash,

kind:s.kind,

ult:0,
ultTime:0,
ultTick:0,

ultNeed:e.ultNeed||18,

crit:N.config.baseCrit+b.crit,

critDamage:
N.config.baseCritDamage+b.critDamage,

armor:Math.min(
.75,
(e.armor||0)+b.armor
),

regen:(e.regen||0)+b.regen,

vamp:(e.vamp||0)+b.vamp,

shield:b.shield,
shieldMax:b.shield,
shieldTime:0,

magnet:80+b.magnet,

luck:b.luck,

xpBonus:b.xp,
goldBonus:b.gold,

multi:e.multi||1,

pierce:e.pierce||0,

homing:e.homing||0,

sat:e.sat||0,
satAngle:0,

blades:e.blades||1,

bladeLength:e.bladeLength||65,

bladeSpeed:e.bladeSpeed||3.6,

bladeAngle:0,

bladeFire:0,
bladeIce:0,
bladeVamp:0,
bladeWave:0,
bladePull:0,

reflect:e.reflect||0,

range:e.range||220,

chain:e.chain||3,

chainRange:e.chainRange||145,

chainCount:1,

stun:e.stun||0,

electricExplosion:0,
storm:0,
stormTime:3,

burn:e.burn||0,

fireWidth:.39,

fireExplosion:e.fireExplosion||0,

poison:e.poison||0,

freeze:e.freeze||0,

iceChance:e.iceChance||0,

beamWidth:e.beamWidth||8,

beamCount:e.beamCount||1,

rockets:e.rockets||1,

explosion:e.explosion||48,

rocketFire:e.rocketFire||0,

drones:e.drones||1,

droneRange:e.droneRange||280,

droneAngle:0,

convert:e.convert||0,

holeRadius:e.holeRadius||95,

holeLife:e.holeLife||3,

holePower:e.holePower||110,

radius:e.radius||130,

pulsePush:e.pulsePush||15,

bossDamage:e.bossDamage||0,

revive:e.revive||0,

teleport:e.teleport||0,

mirror:e.mirror||0,

timeAura:e.timeAura||0,

blast:0,
blastTime:4,

thorns:0,

execute:0,

doubleHit:0,

loot:0,

weaponLevel:0,

evolved:false,

form:0,
formTimer:15,

activeKind:s.kind==="omega"?
"gun":s.kind,

attackTimers:{},

ultArmor:0,

slowTime:0,

swordTrail:0,

extraRegen:0

};

};

W.initRun=function(r){

r.shots=[];
r.holes=[];
r.allies=[];
r.zones=[];
r.picks=[];

r.choices=null;

r.reroll=1;

r.guaranteed=0;

r.timeStop=0;

r.ultRain=0;

r.ultRainTimer=0;

r.delayed=[];

r.evolutionShown=false;

W.reset();

};

W.nearest=function(
origin,
range=Infinity,
excluded=[]
){

let best=null;

let d=range;

for(let e of run().enemies){

if(e.hp<=0||
excluded.includes(e.id))continue;

let m=dist(origin,e);

if(m<d){
d=m;
best=e;
}

}

return best;

};

W.segmentDistance=function(
px,py,
x1,y1,x2,y2
){

let dx=x2-x1;
let dy=y2-y1;

let len=dx*dx+dy*dy;

if(len===0){
return Math.hypot(px-x1,py-y1);
}

let t=clamp(
((px-x1)*dx+(py-y1)*dy)/len,
0,1
);

return Math.hypot(
px-(x1+dx*t),
py-(y1+dy*t)
);

};

W.hit=function(e,amount,options={}){

if(!e||e.hp<=0)return 0;

let p=player();

let crit=!options.noCrit&&
Math.random()<p.crit;

let value=amount;

if(crit)value*=p.critDamage;

if(e.boss){
value*=1+p.bossDamage;
}

if(!options.ignoreArmor){
value*=1-clamp(e.armor||0,0,.80);
}

if(p.execute>0&&
!e.boss&&
e.hp/e.max<p.execute){

value=Math.max(value,e.hp);

}

if(p.doubleHit>0&&
Math.random()<p.doubleHit){
value*=2;
}

value=Math.max(.1,value);

e.hp-=value;

e.flash=.075;

if(options.burn){

e.burn=Math.max(
e.burn||0,
options.burn
);

e.burnDamage=Math.max(
e.burnDamage||0,
p.damage*.42
);

}

if(options.poison){

e.poison=Math.max(
e.poison||0,
options.poison
);

e.poisonDamage=Math.max(
e.poisonDamage||0,
p.damage*.35
);

}

if(options.slow){

e.slow=Math.max(
e.slow||0,
options.slow
);

}

if(options.freeze){

if(e.boss){

e.slow=Math.max(
e.slow||0,
options.freeze
);

}else{

e.frozen=Math.max(
e.frozen||0,
options.freeze
);

}

}

if(options.stun&&!e.boss){

e.stun=Math.max(
e.stun||0,
options.stun
);

}

if(!options.silent&&
(crit||value>=25)){

W.float(
e.x,e.y-e.r,
Math.round(value),
crit?"#ffdf75":"#f1f6ff"
);

}

return 
