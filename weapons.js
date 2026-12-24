"use strict";
(function(N){
const W=N.weapons={};
const PI=Math.PI,T=PI*2;
const C=N.clamp,D=N.distance,A=N.random;
const R=()=>N.run,P=()=>R().p,S=()=>N.ships[N.S.ship];

W.fx=[];
W.effect=function(type,data,life=.25){
if(W.fx.length>220)W.fx.shift();
W.fx.push({type,...data,life,maxLife:life,seed:Math.random()*100});
};
W.ring=(x,y,r,color)=>W.effect("ring",{x,y,r,color},.45);
W.burst=function(x,y,color,n=10){
if(N.S.effects)W.effect("burst",{x,y,color,n},.5);
};
W.line=function(x,y,x2,y2,color,width=3,type="beam",life=.15){
W.effect(type,{x,y,x2,y2,color,width},life);
};
W.float=function(x,y,value,color){
if(N.S.damageNumbers)W.effect("text",{x,y,value:String(value),color},.7);
};
W.reset=()=>{W.fx=[]};

W.createPlayer=function(){
let s=S(),b=N.getLabBonuses(),e=s.extra;
let max=s.hp+b.hp;
return {
x:N.W/2,y:N.H*.58,vx:0,vy:0,
hp:max,max,
speed:s.speed*b.speed,
damage:s.damage*b.damage,
baseRate:s.rate,attackSpeed:b.attackSpeed,
dir:-PI/2,inv:1.5,fire:0,
dash:0,dashTime:0,dashX:0,dashY:-1,
dashCD:(e.dashCD||3.2)*b.dash,
kind:s.kind,
activeKind:s.kind==="omega"?"gun":s.kind,
ult:0,ultTime:0,ultTick:0,ultNeed:e.ultNeed||18,
crit:.08+b.crit,critDamage:2+b.critDamage,
armor:Math.min(.75,(e.armor||0)+b.armor),
regen:(e.regen||0)+b.regen,
vamp:(e.vamp||0)+b.vamp,
shield:b.shield,shieldMax:b.shield,shieldTime:0,
magnet:80+b.magnet,luck:b.luck,
xpBonus:b.xp,goldBonus:b.gold,
multi:e.multi||1,pierce:e.pierce||0,
homing:e.homing||0,
sat:e.sat||0,satAngle:0,
blades:e.blades||1,
bladeLength:e.bladeLength||65,
bladeSpeed:e.bladeSpeed||3.6,
bladeAngle:0,bladeFire:0,bladeIce:0,
bladeVamp:0,bladeWave:0,bladePull:0,
reflect:e.reflect||0,
range:e.range||220,
chain:e.chain||3,
chainRange:e.chainRange||145,
chainCount:1,stun:e.stun||0,
electricExplosion:0,storm:0,stormTime:3,
burn:e.burn||0,fireWidth:.39,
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
droneAngle:0,convert:e.convert||0,
holeRadius:e.holeRadius||95,
holeLife:e.holeLife||3,
holePower:e.holePower||110,
radius:e.radius||130,
pulsePush:e.pulsePush||15,
bossDamage:e.bossDamage||0,
revive:e.revive||0,teleport:e.teleport||0,
mirror:e.mirror||0,timeAura:e.timeAura||0,
blast:0,blastTime:4,thorns:0,
execute:0,doubleHit:0,loot:0,
weaponLevel:0,evolved:false,
form:0,formTimer:15,
attackTimers:{},slowTime:0
};
};

W.initRun=function(r){
Object.assign(r,{
shots:[],holes:[],allies:[],zones:[],
picks:[],choices:null,reroll:1,
guaranteed:0,timeStop:0,delayed:[]
});
W.reset();
};

W.nearest=function(o,range=Infinity,excluded=[]){
let target=null,d=range;
for(let e of R().enemies){
if(e.hp<=0||excluded.includes(e.id))continue;
let m=D(o,e);
if(m<d){target=e;d=m}
}
return target;
};

W.segmentDistance=function(px,py,x1,y1,x2,y2){
let dx=x2-x1,dy=y2-y1;
let len=dx*dx+dy*dy;
let t=len?C(((px-x1)*dx+(py-y1)*dy)/len,0,1):0;
return Math.hypot(px-x1-dx*t,py-y1-dy*t);
};

W.hit=function(e,damage,o={}){
if(!e||e.hp<=0)return 0;
let p=P();
let crit=!o.noCrit&&Math.random()<p.crit;
let v=damage*(crit?p.critDamage:1);
if(e.boss||e.elite)v*=1+p.bossDamage;
if(!o.ignoreArmor)v*=1-C(e.armor||0,0,.8);
if(e.shieldHp>0){
const type=["lightning","fire","ice","laser","void","pulse"].includes(p.activeKind)?"magic":"phys";
if(e.shieldType===type){e.shieldHp-=v*(1+(p.shieldBreak||0));v*=1-e.absorb;}
}
if(!e.boss&&p.execute>0&&e.hp/e.max<p.execute)v=Math.max(v,e.hp);
if(Math.random()<p.doubleHit)v*=2;
v=Math.max(.1,v);
e.hp-=v;
e.flash=.08;
if(p.leech&&Math.random()<.15)p.hp=Math.min(p.max,p.hp+p.leech);
if(o.burn){
e.burn=Math.max(e.burn||0,o.burn);
e.burnDamage=Math.max(e.burnDamage||0,p.damage*.42);
}
if(o.poison){
e.poison=Math.max(e.poison||0,o.poison);
e.poisonDamage=Math.max(e.poisonDamage||0,p.damage*.35);
}
if(o.slow)e.slow=Math.max(e.slow||0,o.slow);
if(o.freeze){
let k=e.boss?"slow":"frozen";
e[k]=Math.max(e[k]||0,o.freeze);
}
if(o.stun&&!e.boss)e.stun=Math.max(e.stun||0,o.stun);
if(!o.silent&&(crit||v>=25)){
W.float(e.x,e.y-e.r,Math.round(v),crit?"#ffdc73":"#eefaff");
}
return v;
};

W.area=function(x,y,r,damage,color="#ffaf65",o={}){
W.ring(x,y,r,color);
W.burst(x,y,color,12);
for(let e of R().enemies){
if(e.hp<=0||Math.hypot(e.x-x,e.y-y)>r+e.r)continue;
W.hit(e,damage,o);
if(o.push&&!e.boss){
let a=Math.atan2(e.y-y,e.x-x);
e.x=C(e.x+Math.cos(a)*o.push,-25,N.W+25);
e.y=C(e.y+Math.sin(a)*o.push,-25,N.H+25);
}
}
};

W.addShot=function(origin,a,damage,o={}){
let r=R();
if(r.shots.length>=250)return;
let speed=o.speed||430;
r.shots.push({
x:origin.x+Math.cos(a)*10,
y:origin.y+Math.sin(a)*10,
vx:Math.cos(a)*speed,
vy:Math.sin(a)*speed,
speed,damage,
r:o.radius||3.5,life:o.life||2.5,
color:o.color||S().color,
type:o.type||"bullet",
pierce:o.pierce||0,homing:o.homing||0,
explosion:o.explosion||0,burn:o.burn||0,
poison:o.poison||0,freeze:o.freeze||0,
iceChance:o.iceChance||0,hit:[]
});
};

W.gun=function(ice=false){
let p=P(),t=W.nearest(p);
if(!t)return false;
let a=Math.atan2(t.y-p.y,t.x-p.x);
p.dir=a;
let count=p.multi;
if(N.S.ship===0&&p.ultTime>0)count+=2;
if(p.evolved&&!ice)count+=2;
let radial=N.S.ship===3&&p.ultTime>0;
if(radial)count=Math.max(12,count);
for(let i=0;i<count;i++){
let offset=i-(count-1)/2;
let dir=radial?a+i*T/count:a+offset*.035;
let origin=radial?p:{
x:p.x-Math.sin(a)*offset*5,
y:p.y+Math.cos(a)*offset*5
};
W.addShot(origin,dir,p.damage,{
type:ice?"ice":"bullet",
color:ice?"#95edff":S().color,
radius:ice?5:3.5,
pierce:p.pierce,homing:p.homing,
poison:p.poison,freeze:ice?p.freeze:0,
iceChance:ice?p.iceChance:0
});
}
N.tone(ice?880:580,.08,.012,230,"triangle");
return true;
};

W.rocket=function(){
let p=P(),t=W.nearest(p);
if(!t)return false;
let a=Math.atan2(t.y-p.y,t.x-p.x);
p.dir=a;
let count=p.rockets+(p.evolved?2:0);
for(let i=0;i<count;i++){
W.addShot(p,a+(i-(count-1)/2)*.24,p.damage,{
type:"rocket",speed:260,radius:6,
life:4,color:"#ffaf63",
homing:Math.max(4,p.homing),
explosion:p.explosion,
burn:p.rocketFire?3:0
});
}
N.tone(180,.22,.024,60,"triangle");
return true;
};

W.updateShots=function(dt){
let r=R();
for(let s of r.shots){
s.life-=dt;
let x=s.x,y=s.y;
if(s.homing>0){
let t=W.nearest(s,s.type==="rocket"?1200:220,s.hit);
if(t){
let a=Math.atan2(t.y-s.y,t.x-s.x);
let k=Math.min(1,dt*s.homing);
s.vx+=(Math.cos(a)*s.speed-s.vx)*k;
s.vy+=(Math.sin(a)*s.speed-s.vy)*k;
}
}
s.x+=s.vx*dt;
s.y+=s.vy*dt;
for(let e of r.enemies){
if(e.hp<=0||s.hit.includes(e.id))continue;
if(W.segmentDistance(e.x,e.y,x,y,s.x,s.y)>e.r+s.r)continue;
s.hit.push(e.id);
if(s.type==="rocket"){
W.area(s.x,s.y,s.explosion,s.damage,"#ff9559",{burn:s.burn});
if(s.burn&&r.zones.length<35){
r.zones.push({
x:s.x,y:s.y,r:s.explosion,
life:2.8,tick:0,
damage:s.damage*.22,color:"#ff7035"
});
}
s.life=0;
break;
}
let ice=s.type==="ice"&&Math.random()<s.iceChance;
W.hit(e,s.damage,{
poison:s.poison,burn:s.burn,
slow:s.freeze,freeze:ice?s.freeze:0
});
W.burst(s.x,s.y,s.color,3);
if(s.pierce<=0){s.life=0;break}
s.pierce--;
}
}
r.shots=r.shots.filter(s=>
s.life>0&&s.x>-100&&s.x<N.W+100&&
s.y>-100&&s.y<N.H+100);
};

// LIGHTNING
W.lightning=function(origin=null,forced=null,power=1,storm=false){
let p=P();
origin=origin||p;
let chains=p.chainCount;
if(N.S.ship===15&&p.ultTime>0)chains+=2;
if(p.evolved)chains++;
if(storm)chains=1;
let first=[],success=false;
for(let j=0;j<chains;j++){
let t=forced||W.nearest(origin,storm?1500:p.range,first);
if(!t)continue;
success=true;
first.push(t.id);
let current=origin,used=[];
for(let i=0;i<p.chain;i++){
if(!t||t.hp<=0)break;
used.push(t.id);
W.line(current.x,current.y,t.x,t.y,
p.evolved?"#ea83ff":"#82cdff",4,"lightning",.24);
W.line(current.x,current.y,t.x,t.y,
"#ffffff",1.4,"lightning",.19);
let damage=p.damage*power*Math.max(.48,1-i*.08);
W.hit(t,damage,{stun:p.stun,ignoreArmor:p.evolved});
W.burst(t.x,t.y,"#a7eeff",5);
if(p.electricExplosion>0||p.evolved){
W.area(t.x,t.y,38+p.electricExplosion*4,
damage*.25,"#a1beff");
}
current=t;
t=W.nearest(current,p.chainRange,used);
}
}
if(success)N.tone(970,.16,.022,130,"sawtooth");
return success;
};

// SWORDS
W.bladeData=function(){
let p=P(),count=p.blades;
let length=p.bladeLength;
let speed=p.bladeSpeed*p.attackSpeed;
if(p.evolved){length*=1.15;speed*=1.25}
if(p.ultTime>0){
if(N.S.ship===9){count=12;speed*=1.75}
if(N.S.ship===12){length*=1.65;speed*=1.35}
if(N.S.ship===21){count=8;length*=1.5}
}
return {count,length,speed};
};

W.blades=function(dt,origin=null,copy=false){
let p=P(),r=R(),b=W.bladeData();
origin=origin||p;
if(copy){b.count=2;b.length*=.75}
else p.bladeAngle+=dt*b.speed*(r.event===3?1.4:1);
for(let i=0;i<b.count;i++){
let a=p.bladeAngle+i*T/b.count;
let x1=origin.x+Math.cos(a)*12;
let y1=origin.y+Math.sin(a)*12;
let x2=origin.x+Math.cos(a)*b.length;
let y2=origin.y+Math.sin(a)*b.length;
for(let e of r.enemies){
if(e.hp<=0||(e.bladeCD||0)>0)continue;
if(W.segmentDistance(e.x,e.y,x1,y1,x2,y2)>e.r+6)continue;
e.bladeCD=Math.max(.08,p.baseRate/p.attackSpeed);
W.hit(e,p.damage*(copy?.60:1),{
burn:p.bladeFire,slow:p.bladeIce
});
W.burst(e.x,e.y,S().color,5);
let heal=p.bladeVamp+(N.S.ship===12&&p.ultTime>0?1:0);
p.hp=Math.min(p.max,p.hp+heal);
if(p.bladeWave&&Math.random()<Math.min(.6,p.bladeWave*.12)){
W.area(e.x,e.y,40,p.damage*.4,S().color);
}
if(p.evolved&&Math.random()<.18){
W.addShot(origin,a,p.damage*.7,{
type:"slash",speed:310,radius:9,
pierce:3,life:.65,color:"#ff517a"
});
}
}
if(p.reflect>0&&!copy){
for(let s of r.hostile){
if(s.life<=0||s.reflectTested)continue;
if(W.segmentDistance(s.x,s.y,x1,y1,x2,y2)>8+(s.r||4))continue;
s.reflectTested=true;
if(Math.random()<p.reflect){
s.life=0;
let t=W.nearest(s);
if(t){
W.addShot(s,Math.atan2(t.y-s.y,t.x-s.x),
p.damage,{color:"#c5ffff",pierce:1});
}
W.burst(s.x,s.y,"#ffffff",5);
}
}
}
}
if(p.bladePull&&!copy){
for(let e of r.enemies){
if(e.boss||e.hp<=0)continue;
let d=D(p,e);
if(d>b.length&&d<b.length+85){
let a=Math.atan2(p.y-e.y,p.x-e.x);
e.x+=Math.cos(a)*dt*p.bladePull*23;
e.y+=Math.sin(a)*dt*p.bladePull*23;
}
}
}
};

// FIRE
W.fire=function(){
let p=P(),range=p.range,width=p.fireWidth,damage=p.damage;
if(N.S.ship===8&&p.ultTime>0){
range*=1.5;width*=1.5;damage*=2.5;
}
let t=W.nearest(p,range+35);
if(!t)return false;
let a=Math.atan2(t.y-p.y,t.x-p.x);
p.dir=a;
W.effect("flame",{
x:p.x,y:p.y,angle:a,range,width,
color:p.evolved?"#bc72ff":"#ff873d"
},.16);
for(let e of R().enemies){
let d=D(p,e);
if(e.hp<=0||d>range+e.r)continue;
let angle=Math.atan2(e.y-p.y,e.x-p.x);
let dif=Math.atan2(Math.sin(angle-a),Math.cos(angle-a));
if(Math.abs(dif)<=width+e.r/Math.max(20,d)){
W.hit(e,damage,{burn:Math.max(2,p.burn),silent:true});
}
}
return true;
};

// LASER
W.laser=function(){
let p=P(),t=W.nearest(p,p.range);
if(!t)return false;
let angle=Math.atan2(t.y-p.y,t.x-p.x);
p.dir=angle;
let count=p.beamCount+(p.evolved?2:0);
let width=p.beamWidth,damage=p.damage;
if(N.S.ship===17&&p.ultTime>0){
width*=2.8;damage*=3;
}
for(let i=0;i<count;i++){
let a=angle+(i-(count-1)/2)*.15;
let x=p.x+Math.cos(a)*p.range;
let y=p.y+Math.sin(a)*p.range;
W.line(p.x,p.y,x,y,"#ffcf55",width,"beam",.14);
W.line(p.x,p.y,x,y,"#fffde5",width*.35,"beam",.14);
for(let e of R().enemies){
if(e.hp<=0)continue;
if(W.segmentDistance(e.x,e.y,p.x,p.y,x,y)<e.r+width*.5){
W.hit(e,damage,{silent:true});
}
}
}
return true;
};

// WAVES
W.pulse=function(){
let p=P();
W.area(p.x,p.y,p.radius,p.damage,S().color,{push:p.pulsePush});
if(p.evolved){
R().delayed.push({
type:"pulse",time:.3,x:p.x,y:p.y,
damage:p.damage*.7,radius:p.radius
});
}
N.tone(110,.4,.035,380);
return true;
};

// BLACK HOLES
W.hole=function(target=null,ultimate=false){
let p=P(),r=R(),t=target||W.nearest(p);
if(!t)return false;
if(r.holes.length>=15)r.holes.shift();
r.holes.push({
x:C(t.x,20,N.W-20),y:C(t.y,90,N.H-30),
r:p.holeRadius*(ultimate?2.3:1),
life:ultimate?6:p.holeLife,tick:0,
power:p.holePower*(ultimate?2:1),
damage:p.damage*(ultimate?2.5:1),ultimate
});
N.tone(110,.6,.035,45);
return true;
};

W.updateHoles=function(dt){
let r=R(),p=P();
for(let h of r.holes){
h.life-=dt;h.tick-=dt;
for(let e of r.enemies){
let d=D(e,h);
if(e.hp<=0||d>h.r+e.r)continue;
let a=Math.atan2(h.y-e.y,h.x-e.x);
let f=h.power*(1-d/(h.r+e.r))*(e.boss?.08:1);
e.x+=Math.cos(a)*f*dt;
e.y+=Math.sin(a)*f*dt;
if(h.tick<=0)W.hit(e,h.damage,{silent:true});
}
if(h.tick<=0)h.tick=.3;
if(h.life<=0&&(h.ultimate||p.evolved)){
W.area(h.x,h.y,h.r*1.25,h.damage*5,"#cf8dff");
}
}
r.holes=r.holes.filter(h=>h.life>0);
};

// DRONES
W.drone=function(origin,damage,range){
let t=W.nearest(origin,range);
if(!t)return false;
let a=Math.atan2(t.y-origin.y,t.x-origin.x);
W.addShot(origin,a,damage,{
type:"drone",color:"#83eaff",speed:410,homing:2,radius:3
});
if(P().evolved){
W.addShot(origin,a+.09,damage*.65,{
type:"drone",color:"#ffda84",speed:410,homing:4
});
}
return true;
};

W.summon=function(){
let p=P(),success=false;
for(let i=0;i<p.drones;i++){
let a=p.droneAngle+i*T/p.drones;
let o={x:p.x+Math.cos(a)*50,y:p.y+Math.sin(a)*50};
if(W.drone(o,p.damage,p.droneRange))success=true;
}
return success;
};

W.addAlly=function(type,life=8,x=null,y=null){
let r=R(),p=P();
if(r.allies.length>=26)return;
r.allies.push({
type,x:x??p.x,y:y??p.y,life,
angle:A(0,T),radius:A(55,105),fire:A(0,.3)
});
};

W.updateAllies=function(dt){
let r=R(),p=P();
for(let a of r.allies){
a.life-=dt;a.fire-=dt;a.angle+=dt*1.25;
let x=p.x+Math.cos(a.angle)*a.radius;
let y=p.y+Math.sin(a.angle)*a.radius;
a.x+=(x-a.x)*Math.min(1,dt*5);
a.y+=(y-a.y)*Math.min(1,dt*5);
if(a.type==="mirror")W.blades(dt,a,true);
else if(a.fire<=0){
W.drone(a,p.damage*.72,300);
a.fire=.45/p.attackSpeed;
}
}
r.allies=r.allies.filter(a=>a.life>0);
};

W.satellites=function(dt){
let p=P();
p.satAngle+=dt*2.9;
let count=p.sat+(N.S.ship===4&&p.ultTime>0?6:0);
for(let i=0;i<count;i++){
let a=p.satAngle+i*T/count;
let x=p.x+Math.cos(a)*53,y=p.y+Math.sin(a)*53;
for(let b of R().hostile){
if(b.life>0&&Math.hypot(x-b.x,y-b.y)<b.r+13){b.life=0;W.burst(b.x,b.y,"#7effff",5);}
}
for(let e of R().enemies){
if(e.hp<=0||(e.satCD||0)>0)continue;
if(Math.hypot(x-e.x,y-e.y)<e.r+8){
W.hit(e,p.damage*1.2);
e.satCD=.3;
W.burst(x,y,"#7effff",4);
}
}
}
};

// STATUS
W.status=function(dt){
let r=R();
for(let e of r.enemies){
for(let k of ["bladeCD","satCD","slow","stun","frozen"]){
e[k]=Math.max(0,(e[k]||0)-dt);
}
if(e.burn>0){
e.burn-=dt;e.hp-=(e.burnDamage||0)*dt;
}
if(e.poison>0){
e.poison-=dt;e.hp-=(e.poisonDamage||0)*dt;
}
}
for(let z of r.zones){
z.life-=dt;z.tick-=dt;
if(z.tick<=0){
for(let e of r.enemies){
if(e.hp>0&&D(z,e)<z.r+e.r){
W.hit(e,z.damage,{burn:1,silent:true});
}
}
z.tick=.34;
}
}
r.zones=r.zones.filter(z=>z.life>0);
for(let a of r.delayed){
a.time-=dt;
if(a.time>0)continue;
W.area(a.x,a.y,a.radius,a.damage,
a.type==="pulse"?"#9dffff":"#ff7499",
{push:a.type==="pulse"?P().pulsePush:0});
}
r.delayed=r.delayed.filter(a=>a.time>0);
};

W.onKill=function(e){
let p=P(),r=R();
p.ult=Math.min(100,p.ult+100/p.ultNeed*(e.boss?5:e.elite?2:1));
if(p.ult>99.99)p.ult=100;
p.hp=Math.min(p.max,p.hp+p.vamp);
if(p.convert>0&&Math.random()<p.convert){
W.addAlly("ghost",8,e.x,e.y);
}
if(p.fireExplosion&&e.burn>0){
W.area(e.x,e.y,52,p.damage*1.8,"#ff7744",{burn:2});
}
if(p.evolved&&p.activeKind==="ice"&&e.frozen>0){
for(let i=0;i<8;i++){
W.addShot(e,i*T/8,p.damage*.6,{
type:"ice",color:"#a1efff",freeze:1,iceChance:.25
});
}
}
if(p.evolved&&p.activeKind==="fire"){
for(let t of r.enemies){
if(t.hp>0&&t!==e&&D(e,t)<90){
t.burn=Math.max(t.burn||0,3);
t.burnDamage=p.damage*.55;
}
}
}
};

W.onDash=function(){
let p=P();
if(p.mirror)W.addAlly("mirror",3,p.x,p.y);
};

W.tryRevive=function(){
let p=P();
if(p.revive<=0)return false;
p.revive--;p.hp=p.max*.5;p.inv=3;
W.area(p.x,p.y,190,p.damage*10,"#ff8b48",{burn:5});
UI.toast("Феникс возродился!");
N.tone(220,1,.06,1000);
return true;
};

// ULTIMATES
W.ultimate=function(){
if(N.mode!=="game"||!N.run)return;
let r=R(),p=P(),s=S();
if(p.ult<99.99){
UI.toast("Заряд ульты: "+Math.floor(p.ult)+"%");
return;
}
if(p.ultTime>0)return;
p.ult=0;
p.ultFx=1.4;
p.ultTime=s.extra.ultDuration||0;
p.ultTick=0;
N.S.totalUlt++;
N.progressDaily(4,1);
UI.toast("✦ "+s.ultName);
W.ring(p.x,p.y,140,s.color);
W.burst(p.x,p.y,s.color,30);
N.tone(180,.65,.065,980,"triangle");

switch(N.S.ship){
case 1:
p.inv=Math.max(p.inv,6);
break;
case 2:
p.hp=Math.min(p.max,p.hp+p.max*.35);
p.shield=Math.max(p.shield,p.max*.6+p.shieldMax);
p.inv=Math.max(p.inv,1.2);
break;
case 5:
W.area(p.x,p.y,230,p.damage*15,"#ff824f",{burn:6});
p.hp=Math.min(p.max,p.hp+p.max*.4);
break;
case 6:
for(let e of r.enemies){
e.poison=8;e.poisonDamage=p.damage*1.25;
W.burst(e.x,e.y,"#9aff72",5);
}
break;
case 7:
for(let e of r.enemies)W.hit(e,p.damage*2,{freeze:6});
W.ring(p.x,p.y,500,"#93eeff");
break;
case 11:
for(let i=0;i<4;i++)W.addAlly("mirror",9);
break;
case 13:
for(let i=0;i<24;i++){
W.addShot(p,i*T/24,p.damage*1.2,{
type:"rocket",color:"#ffaf6a",speed:220,
homing:7,explosion:p.explosion,radius:6,life:4
});
}
break;
case 14:
for(let i=0;i<7;i++){
r.delayed.push({
type:"pulse",time:.05+i*.35,
x:p.x,y:p.y,radius:p.radius*1.55,
damage:p.damage*1.25
});
}
break;
case 16:
for(let i=0;i<8;i++)W.addAlly("ghost",12);
break;
case 18:
r.timeStop=5;
W.ring(p.x,p.y,490,"#a4bcff");
break;
case 19:
W.hole({x:N.W/2,y:N.H*.48},true);
break;
case 21:
p.inv=Math.max(p.inv,2);
p.shield=Math.max(p.shield,p.max*.5);
break;
case 22:
for(let i=0;i<18;i++){
let alive=r.enemies.filter(e=>e.hp>0);
let t=alive.length?N.pick(alive):{
x:A(30,N.W-30),y:A(120,N.H-60)
};
r.delayed.push({
type:"strike",time:.15+i*.18,
x:t.x,y:t.y,radius:85,damage:p.damage*2.5
});
}
break;
case 23:
for(let i=0;i<12;i++)W.addAlly("fleet",12);
break;
case 24:
p.inv=Math.max(p.inv,1.5);
break;
}
N.save();
};

W.ultTick=function(dt){
let r=R(),p=P();
r.timeStop=Math.max(0,r.timeStop-dt);
if(p.ultTime<=0)return;
p.ultTime=Math.max(0,p.ultTime-dt);
p.ultTick-=dt;
if(N.S.ship===21)p.hp=Math.min(p.max,p.hp+dt*12);
if(N.S.ship===10&&p.ultTick<=0){
let alive=r.enemies.filter(e=>e.hp>0);
if(alive.length){
let t=N.pick(alive);
W.lightning({x:t.x,y:-40},t,1.5,true);
}
p.ultTick=.32;
}
if(N.S.ship===20&&p.ultTick<=0){
let alive=r.enemies.filter(e=>e.hp>0);
if(alive.length){
let t=N.pick(alive);
W.addShot({x:t.x,y:35},PI/2,p.damage*1.5,{
type:"rocket",speed:380,radius:7,
homing:5,explosion:p.explosion,burn:3,
life:4,color:"#ff7851"
});
}
p.ultTick=.19;
}
};

// ATTACK SYSTEM
W.attack=function(kind,dt){
let r=R(),p=P();
if(kind==="blade"){W.blades(dt);return}
p.attackTimers[kind]=(p.attackTimers[kind]||0)-dt;
if(p.attackTimers[kind]>0)return;
if(!r.enemies.some(e=>e.hp>0))return;
let rate=p.baseRate;
if(p.kind==="omega"){
rate={
gun:.27,lightning:1.1,fire:.12,ice:.36,
laser:.11,rocket:.8,summon:.38,
void:1.5,pulse:1
}[kind]||.35;
}
let success=false;
switch(kind){
case "gun":success=W.gun();break;
case "ice":success=W.gun(true);break;
case "lightning":success=W.lightning();break;
case "fire":success=W.fire();break;
case "laser":success=W.laser();break;
case "rocket":success=W.rocket();break;
case "summon":success=W.summon();break;
case "void":success=W.hole();break;
case "pulse":
if(W.nearest(p,p.radius+25))success=W.pulse();
break;
}
let speed=p.attackSpeed;
if(r.event===3)speed*=1.4;
if(N.S.ship===0&&p.ultTime>0)speed*=3;
if(p.evolved&&kind==="gun")speed*=1.25;
p.attackTimers[kind]=success?Math.max(.055,rate/speed):.07;
};

W.update=function(dt){
let r=R();
if(!r)return;
let p=r.p;
W.fx=W.fx.filter(a=>{
a.life-=dt;return a.life>0;
});
W.status(dt);
p.ultFx=Math.max(0,(p.ultFx||0)-dt);
W.ultTick(dt);
p.droneAngle+=dt*1.4;
if(p.kind==="omega"){
p.formTimer-=dt;
if(p.formTimer<=0){
p.formTimer=15;
let forms=S().extra.forms;
p.form=(p.form+1)%forms.length;
p.activeKind=forms[p.form];
UI.toast("Новая форма: "+N.classes[p.activeKind]);
W.ring(p.x,p.y,160,"#ffffff");
}
}
if(N.manualFire&&!N.firing){
}else if(p.kind==="omega"&&p.ultTime>0){
for(let k of ["blade","lightning","laser","rocket","summon"]){
W.attack(k,dt);
}
}else W.attack(p.activeKind,dt);
if(!N.manualFire||N.firing){
const t=W.nearest(p,450);
if(t&&N.S.ship!==31)p.face=Math.atan2(t.y-p.y,t.x-p.x);
}
W.satellites(dt);
W.updateShots(dt);
W.updateHoles(dt);
W.updateAllies(dt);

if(p.blast>0){
p.blastTime-=dt;
if(p.blastTime<=0){
p.blastTime=Math.max(2,5-p.blast*.12);
W.area(p.x,p.y,110+Math.min(85,p.blast*4),
p.damage*(1+p.blast*.5),"#b995ff");
}
}

if(p.storm>0){
p.stormTime-=dt;
if(p.stormTime<=0){
let alive=r.enemies.filter(e=>e.hp>0);
if(alive.length){
let t=N.pick(alive);
W.lightning({x:t.x,y:0},t,.7+p.storm*.12,true);
}
p.stormTime=Math.max(1.4,5-p.storm*.35);
}
}
};

W.ready=true;
})(window.NV);
