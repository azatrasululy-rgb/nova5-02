"use strict";
(()=>{
const N=window.NV,W=N.weapons,T=Math.PI*2,F=25;
const list=[
["КУКЛОВОД","void","#38d9ff","Захватывает 3 врагов и швыряет их","Вихрь","Разбрасывает всех врагов",170,185,14],
["БАСТИОН","gun","#a3b86c","Пулемёт и танковая пушка","Минное поле","10 мин по карте",260,145,16],
["КОРСАР","gun","#63f2b0","Бомбы и бортовые пушки","Мёртвая команда","4 призрачных пирата",180,175,16],
["РОЙ","summon","#7dff6a","Дроны грызут врагов","Туча","Огромный рой",150,190,11],
["ФАНТОМ","gun","#b57bff","Клинки и двойник при рывке","Тень","Неуязвимость и тройной урон",125,220,17],
["ВУЛКАН","fire","#ff7a2f","Лавовые шары и лужи","Метеоры","Огненный дождь",210,160,18],
["ХРОНОС","laser","#ffe9a3","Замедляющий луч","Стоп-время","4 секунды тишины",150,185,13],
["МАГНИТ","void","#ff5f78","Возвращает вражеские пули","Коллапс","Стягивает и взрывает",190,175,15]];
list.forEach(([name,kind,color,desc,ultName,ultDesc,hp,speed,damage])=>N.ships.push({id:N.ships.length,name,kind,className:N.classes[kind],color,cost:0,hp,speed,damage,rate:.4,desc,ultName,ultDesc,extra:{ultDuration:name==="ФАНТОМ"?5:.1}}));
const alive=()=>N.run.enemies.filter(e=>e.hp>0);
const ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const shot=(o,a,d,opt)=>{W.addShot(o,a,d,opt);return N.run.shots.at(-1)};
const add=o=>(N.run.ex=N.run.ex||[]).push(o);
const bomb=(p,t)=>{const s=shot(p,ang(p,t),p.damage*5,{speed:240,radius:9,color:"#ff9a3d",explosion:75});if(s)s.bomb=true;p.t1=1.6/p.attackSpeed};
const cannon=p=>{const t=W.nearest(p,360);if(!t||p.t2>0)return;p.turret=ang(p,t);shot(p,p.turret,p.damage*7,{speed:330,radius:8,color:"#ffd36b",explosion:65});p.t2=4.5};
const atk=[
(p)=>{ // puppeteer
 let held=alive().filter(e=>e.held);
 for(const e of alive())if(e.boss&&dist(p,e)<300){W.hit(e,p.damage*.5,{silent:true});W.ring(e.x,e.y,e.r+12,"#38a8ff")}
 for(const e of alive().filter(e=>!e.boss&&!e.held&&dist(p,e)<250).sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,3-held.length))e.held=true;
 const h=held[0],t=alive().find(e=>!e.held&&dist(p,e)<230);
 if(h&&t&&!(p.t1>0)){const d=p.damage*(2+h.r/5);h.held=false;h.x=t.x;h.y=t.y;W.area(t.x,t.y,55,d,"#38d9ff");W.hit(h,d);p.t1=1}
},
p=>{const t=W.nearest(p,280);if(t&&!(p.t3>0)){shot(p,ang(p,t),p.damage*.45);p.t3=.13/p.attackSpeed}if(!N.manualFire)cannon(p)},
p=>{const t=W.nearest(p,320);if(t&&!(p.t1>0))bomb(p,t)},
p=>{const t=W.nearest(p,300);if(t&&!(p.t1>0)){shot(p,ang(p,t)+Math.random()-.5,p.damage*.8,{homing:7,color:"#7dff6a"});p.t1=.15/p.attackSpeed}},
p=>{const t=W.nearest(p,280);if(t&&!(p.t1>0)){for(const d of[-.15,0,.15])shot(p,ang(p,t)+d,p.damage*(p.ultTime>0?2.4:.8),{pierce:2,color:"#c9a0ff"});p.t1=.4/p.attackSpeed}},
p=>{const t=W.nearest(p,260);if(t&&!(p.t1>0)){W.area(t.x,t.y,45,p.damage*1.5,"#ff7a2f",{burn:4});add({t:"lava",x:t.x,y:t.y,life:3});p.t1=.8/p.attackSpeed}},
(p,dt)=>{const t=W.nearest(p,290);if(!t){p.ramp=0;return}p.ramp=Math.min(3,(p.ramp||0)+dt);W.line(p.x,p.y,t.x,t.y,"#ffe9a3",4+p.ramp*3,"beam",.06);t.slow=.4;W.hit(t,p.damage*(1+p.ramp)*dt*3,{silent:true,noCrit:true})},
p=>{const t=W.nearest(p,260);if(t&&!(p.t1>0)){shot(p,ang(p,t),p.damage*1.3,{color:"#ff5f78",radius:6});p.t1=.45/p.attackSpeed}}];
const baseAtk=W.attack;
W.attack=(kind,dt)=>{const i=N.S.ship-F;return i<0?baseAtk(kind,dt):atk[i](N.run.p,dt)};
const tick=W.satellites;
W.satellites=dt=>{
 tick(dt);
 const r=N.run,p=r.p,i=N.S.ship-F;
 for(const k of["t1","t2","t3"])p[k]=Math.max(0,(p[k]||0)-dt);
 let n=0;
 for(const e of alive())if(e.held){
  const a=p.droneAngle+n++*T/3,k=Math.min(1,dt*6);
  e.stun=.2;e.x+=(p.x+Math.cos(a)*80-e.x)*k;e.y+=(p.y+Math.sin(a)*80-e.y)*k;
  W.line(p.x,p.y,e.x,e.y,"#38d9ff",2,"beam",.05);
 }
 if(i===2&&!(p.side>0)){
  const f=p.face??p.dir;
  for(const [a,off] of[[f+Math.PI/2,-9],[f+Math.PI/2,9],[f-Math.PI/2,-9],[f-Math.PI/2,9]]){
   const o={x:p.x+Math.cos(f)*off,y:p.y+Math.sin(f)*off};
   if(alive().some(e=>dist(o,e)<230&&Math.cos(ang(o,e)-a)>.93)){shot(o,a,p.damage*.9,{color:"#ffb347",radius:4,explosion:25});p.side=.45}
  }
 }
 p.side=Math.max(0,(p.side||0)-dt);
 if(i===4&&p.dashTime>0&&!(r.ex||[]).some(o=>o.t==="decoy"))add({t:"decoy",x:p.x,y:p.y,life:2});
 if(i===7)for(const b of r.hostile)if(b.life>0&&dist(p,b)<75){b.life=0;const t=W.nearest(p);if(t)shot(p,ang(p,t),p.damage*1.5,{color:"#ff5f78"})}
 for(const o of r.ex||[]){
  o.life-=dt;
  const t=W.nearest(o);
  if(o.t==="mine"&&((t&&dist(o,t)<t.r+14)||o.life<=0)){W.area(o.x,o.y,70,p.damage*6,"#ffb347");o.life=0}
  if(o.t==="pirate"&&t){const a=ang(o,t);if(dist(o,t)>t.r+16){o.x+=Math.cos(a)*190*dt;o.y+=Math.sin(a)*190*dt}else W.hit(t,p.damage*4*dt,{silent:true});o.a=a}
  if(o.t==="lava"||o.t==="decoy")for(const e of alive()){
   if(o.t==="lava"&&dist(o,e)<40)W.hit(e,p.damage*dt,{silent:true,noCrit:true});
   if(o.t==="decoy"&&!e.boss&&dist(o,e)<150)e.stun=.1;
  }
 }
 r.ex=(r.ex||[]).filter(o=>o.life>0);
};
const ult=W.ultimate;
W.ultimate=()=>{
 const r=N.run,ok=N.mode==="game"&&r&&r.p.ult>=99.99&&r.p.ultTime<=0;
 ult();
 const i=N.S.ship-F;if(!ok||i<0)return;
 const p=r.p,rx=()=>30+Math.random()*(N.W-60),ry=()=>120+Math.random()*(N.H-170);
 if(i===0)for(const e of alive()){if(!e.boss){e.x=rx();e.y=ry();e.stun=2}W.hit(e,p.damage*9)}
 if(i===1)for(let k=0;k<10;k++)add({t:"mine",x:rx(),y:ry(),life:10});
 if(i===2)for(let k=0;k<4;k++)add({t:"pirate",x:p.x+(k-1.5)*35,y:p.y+40,life:10});
 if(i===3)for(let k=0;k<40;k++)shot(p,k*T/40,p.damage*2,{homing:7,life:4,color:"#7dff6a"});
 if(i===4)p.inv=5;
 if(i===5)for(let k=0;k<12;k++){const x=rx(),y=ry();W.line(x+60,0,x,y,"#ff7a2f",8,"beam",.4);W.area(x,y,65,p.damage*5,"#ff7a2f",{burn:4})}
 if(i===6)r.timeStop=4;
 if(i===7){for(const e of alive())if(!e.boss){e.x=N.W/2;e.y=N.H/2}W.area(N.W/2,N.H/2,110,p.damage*14,"#ff5f78")}
};
const laser=W.laser;
W.laser=()=>{
 const p=N.run.p,t=W.nearest(p,p.range);if(!t)return false;
 const a=ang(p,t),x=p.x+Math.cos(a)*p.range,y=p.y+Math.sin(a)*p.range;
 const big=N.S.ship===17&&p.ultTime>0,w=p.beamWidth*(big?3.5:1.6)+4;
 const dmg=p.damage*(big?3:1)*(1+.7*(p.beamCount+(p.evolved?2:0)-1));
 p.dir=a;
 W.line(p.x,p.y,x,y,"#ff3fd0",w,"beam",.16);W.line(p.x,p.y,x,y,"#8ff6ff",w*.55,"beam",.16);
 for(const e of alive())if(W.segmentDistance(e.x,e.y,p.x,p.y,x,y)<e.r+w*.5){W.hit(e,dmg,{silent:true});W.burst(e.x,e.y,"#8ff6ff",3)}
 return true;
};
const draw=N.graphics.draw;
N.graphics.draw=dt=>{
 draw(dt);
 const r=N.run,c=N.ctx,i=N.S.ship-F;
 if(!r||N.mode!=="game")return;
 const p=r.p;
 const poly=(x,y,a,pts,col)=>{c.save();c.translate(x,y);c.rotate(a);c.beginPath();pts.forEach(([u,v],k)=>k?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.fillStyle=col;c.fill();c.restore()};
 const dot=(x,y,s,col)=>{c.beginPath();c.arc(x,y,s,0,T);c.fillStyle=col;c.fill()};
 const pirate=(x,y,a)=>{poly(x,y,a,[[18,0],[6,10],[-16,8],[-16,-8],[6,-10]],"#2f7d66cc");poly(x,y,a,[[2,-17],[-8,-14],[-8,14],[2,17]],"#090b0f");dot(x-3,y,4,"#fff");dot(x-2,y-1,1,"#000");dot(x-2,y+2,1,"#000")};
 const f=p.face??p.dir;
 if(i===2)pirate(p.x,p.y,f);
 if(i===1){poly(p.x,p.y,f,[[17,-15],[17,15],[-17,15],[-17,-15]],"#56663a");poly(p.x,p.y,p.turret??f,[[30,-3],[30,3],[0,3],[0,-3]],"#cfd8a8");dot(p.x,p.y,9,"#8a9c5a")}
 for(const o of r.ex||[]){
  if(o.t==="mine")dot(o.x,o.y,7,o.life<3&&Math.sin(o.life*18)>0?"#ff4444":"#777");
  if(o.t==="pirate"){pirate(o.x,o.y,o.a||0);poly(o.x,o.y,(o.a||0)+Math.sin(o.life*14),[[34,0],[10,3],[10,-3]],"#eef")}
  if(o.t==="lava")dot(o.x,o.y,38,"#ff5a1f55");
  if(o.t==="decoy")dot(o.x,o.y,15,"#b57bff77");
 }
 for(const s of r.shots)if(s.bomb){dot(s.x,s.y,9,"#2b2f36");dot(s.x+4,s.y-12,2.5,"#ffd23f")}
};
if(N.S){while(N.S.shipKills.length<N.ships.length)N.S.shipKills.push(0)}
const load=N.load;
N.load=(...a)=>{const v=load(...a);while(N.S.shipKills.length<N.ships.length)N.S.shipKills.push(0);return v};
const b=document.createElement("button");
b.id="cannon";b.className="skill";document.getElementById("hud").appendChild(b);
b.addEventListener("pointerdown",e=>{e.preventDefault();if(N.mode==="game")cannon(N.run.p)});
setInterval(()=>{const on=N.manualFire&&N.S.ship===F+1&&N.run;b.style.display=on?"":"none";if(on)b.textContent=N.run.p.t2>0?Math.ceil(N.run.p.t2):"ПУШКА"},100);
})();
