"use strict";
(()=>{
const N=window.NV,W=N.weapons,T=Math.PI*2,F=25;
const list=[
["КУКЛОВОД","void","#38d9ff","Захватывает 3 врагов и швыряет их","Вихрь","Разбрасывает всех врагов",170,185,14],
["БАСТИОН","gun","#a3b86c","Пулемёт и танковая пушка","Минное поле","10 мин по карте",260,145,16],
["КОРСАР","gun","#63f2b0","Бомбы и бортовые пушки","Мёртвая команда","4 призрачных пирата",180,175,16],
["РОЙ","gun","#7dff6a","Дроны грызут врагов","Туча","Огромный рой",150,190,11],
["ФАНТОМ","gun","#b57bff","Клинки и двойник при рывке","Тень","Неуязвимость и тройной урон",125,220,17],
["ВУЛКАН","fire","#ff7a2f","Лавовые шары и лужи","Метеоры","Огненный дождь",210,160,18],
["ХРОНОС","laser","#ffe9a3","Замедляющий луч","Стоп-время","4 секунды тишины",150,185,13],
["МАГНИТ","void","#ff5f78","Возвращает вражеские пули","Коллапс","Стягивает и взрывает",190,175,15]];
list.forEach(([name,kind,color,desc,ultName,ultDesc,hp,speed,damage])=>N.ships.push({id:N.ships.length,name,kind,className:N.classes[kind],color,cost:0,hp,speed,damage,rate:.4,desc,ultName,ultDesc,extra:{ultDuration:name==="ФАНТОМ"?5:.1}}));
const alive=()=>N.run.enemies.filter(e=>e.hp>0);
const ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const shot=(o,a,d,opt)=>{W.addShot(o,a,d,opt);return N.run.shots.at(-1)};
const add=o=>(N.run.ex=N.run.ex||[]).push(o);
const bomb=(p,t)=>{const s=shot(p,ang(p,t),150+15*Math.floor(N.run.wave/5),{speed:240,radius:9,color:"#ff9a3d",explosion:75});if(s)s.bomb=true;p.t1=1.6/p.attackSpeed};
const shells=[];
const cannon=p=>{const t=W.nearest(p,360);if(!t||p.t2>0)return;p.turret=ang(p,t);const s=shot(p,p.turret,225*p.damage/16,{speed:330,radius:8,color:"#ffd36b",explosion:120});if(s){s.look="shell";shells.push(s)}p.t2=4.5};
const atk=[
(p)=>{ // puppeteer
 let held=alive().filter(e=>e.held);
 for(const e of alive())if(e.boss&&dist(p,e)<300){W.hit(e,p.damage*.5,{silent:true});W.ring(e.x,e.y,e.r+12,"#38a8ff")}
 for(const e of alive().filter(e=>!e.boss&&!e.held&&dist(p,e)<250).sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,Math.max(0,2-held.length)))e.held=true;
 const t=alive().find(e=>!e.held&&dist(p,e)<240),h=held.find(e=>!e.tid);
 if(h&&t&&!(p.t1>0)){h.tid=t.id;h.fly=.6;p.t1=.8}
},
p=>{const t=W.nearest(p,280);if(t&&!(p.t3>0)){const f=p.face??p.dir,k=(p.gun=-(p.gun||1))*17,o={x:p.x-Math.sin(f)*k,y:p.y+Math.cos(f)*k};const s=shot(o,ang(o,t),p.damage*.45);if(s)s.look="tracer";p.t3=.13/p.attackSpeed}if(!N.manualFire)cannon(p)},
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
 if(i===2&&!(p.side>0)){
  const f=p.face??p.dir;
  for(const [a,off] of[[f+Math.PI/2,-9],[f+Math.PI/2,9],[f-Math.PI/2,-9],[f-Math.PI/2,9]]){
   const o={x:p.x+Math.cos(f)*off,y:p.y+Math.sin(f)*off};
   if(alive().some(e=>dist(o,e)<230&&Math.cos(ang(o,e)-a)>.93)){const s=shot(o,a,p.damage*.9,{color:"#ffb347",radius:4,explosion:25});if(s)s.look="ball";p.side=.45}
  }
 }
 p.side=Math.max(0,(p.side||0)-dt);
 for(const o of r.ex||[]){
  o.life-=dt;
  const t=o.t==="pirate"?W.nearest(o,Infinity,(r.ex||[]).filter(q=>q!==o&&q.t==="pirate"&&q.tg).map(q=>q.tg))||W.nearest(o):W.nearest(o);
  if(o.t==="pirate")o.tg=t&&t.id;
  if(o.t==="mine"&&((t&&dist(o,t)<t.r+14)||o.life<=0)){W.area(o.x,o.y,70,p.damage*6,"#ffb347");o.life=0}
  if(o.t==="pirate"){
   o.cd-=dt;o.sw=Math.max(0,o.sw-dt);o.hurt-=dt;
   if(t){
    const a=ang(o,t),d=dist(o,t),reach=o.k===3?170:t.r+22;o.a=a;
    if(d>reach){o.x+=Math.cos(a)*180*dt;o.y+=Math.sin(a)*180*dt}
    else if(o.cd<=0){
     if(o.k===3){const s=shot(o,a,30,{speed:420,color:"#ffd36b",radius:4});if(s)s.look="ball";o.cd=.7;o.sw=.15}
     else{W.hit(t,p.damage*2);o.sw=.3;o.cd=.6}
    }
   }
   for(const q of r.ex)if(q!==o&&q.t==="pirate"){const d=dist(o,q),a=d?ang(q,o):o.k*1.6;if(d<36){o.x+=Math.cos(a)*(36-d)/2;o.y+=Math.sin(a)*(36-d)/2}}
   if(o.hurt<=0){const e=alive().find(e=>dist(o,e)<e.r+14);if(e){o.hp-=e.damage;o.hurt=.7}}
   for(const h of r.hostile)if(h.life>0&&dist(o,h)<h.r+13){o.hp-=h.damage;h.life=0}
   if(o.hp<=0){o.life=0;W.burst(o.x,o.y,"#63f2b0",16)}
  }
  if(o.t==="lava"||o.t==="decoy")for(const e of alive()){
      if(o.t==="decoy"&&!e.boss&&dist(o,e)<150)e.stun=.1;
  }
 }
 for(let k=shells.length;k--;)if(!r.shots.includes(shells[k])){const h=shells.splice(k,1)[0];add({t:"boom",x:h.x,y:h.y,life:.45})}
 if(i===1&&p.turret!=null&&p.t2<3.8){
  const f=p.face??p.dir,d=Math.atan2(Math.sin(f-p.turret),Math.cos(f-p.turret));
  p.turret+=Math.sign(d)*Math.min(Math.abs(d),1.2*dt);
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
 if(i===2)for(let k=0;k<4;k++)add({t:"pirate",k,hp:150,cd:0,sw:0,hurt:0,x:p.x+(k-1.5)*35,y:p.y+40,life:18});
};
const laser=W.laser;
W.laser=()=>{
 const p=N.run.p,t=W.nearest(p,p.range);if(!t)return false;
 const a=ang(p,t),x=p.x+Math.cos(a)*p.range,y=p.y+Math.sin(a)*p.range;
 const big=N.S.ship===17&&p.ultTime>0,w=p.beamWidth*(big?3.5:1.6)+4;
 const dmg=p.damage*(big?3:1)*(1+.7*(p.beamCount+(p.evolved?2:0)-1));
 p.dir=a;
 W.line(p.x,p.y,x,y,"#ff3fd0",w,"beam",.16);W.line(p.x,p.y,x,y,"#8ff6ff",w*.55,"beam",.16);
 for(const e of alive())if(W.segmentDistance(e.x,e.y,p.x,p.y,x,y)<e.r+w*.5){e.lz=.7;e.ld=big?45:15;W.burst(e.x,e.y,"#8ff6ff",3)}
 return true;
};
const path=(c,pts,fill,edge,w=1.5)=>{c.beginPath();pts.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}};
const dot=(c,x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=col;c.fill()};
const seg=(c,x,y,x2,y2,col,w)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.lineCap="round";c.stroke()};
const glow=(c,x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,"transparent");dot(c,x,y,r,g)};
N.art={
[F](c,t){ // puppeteer
 glow(c,0,0,34,"#38d9ff66");
 c.beginPath();c.moveTo(0,-8);c.bezierCurveTo(14,-8,22,-18,18,-26);c.bezierCurveTo(34,-6,24,20,0,20);c.bezierCurveTo(-24,20,-34,-6,-18,-26);c.bezierCurveTo(-22,-18,-14,-8,0,-8);
 c.fillStyle="#17235a";c.fill();c.strokeStyle="#7be8ff";c.lineWidth=2;c.stroke();
 path(c,[[0,-12],[8,3],[0,15],[-8,3]],"#38d9ff","#fff");
 for(const k of[-1,1]){dot(c,18*k,-24,3,"#dffaff");seg(c,8*k,6,19*k,-4,"#4a7dff",2)}
 for(let k=0;k<3;k++){const a=t*2+k*T/3;dot(c,Math.cos(a)*14,3+Math.sin(a)*14,1.8,"#bff6ff")}
},
[F+1](c,t){ // tank hull
 for(const k of[-1,1]){
  c.save();c.translate(18*k,4);c.rotate(-.22*k);
  const L=14+Math.sin(t*34+k)*4;glow(c,0,22,13,"#ff7a2f99");
  for(const [w,l,col] of[[6,L+9,"#ff5a1f"],[4,L+3,"#ffb020"],[2,L-4,"#fff6c8"]]){c.beginPath();c.moveTo(-w,16);c.quadraticCurveTo(-w,16+l*.6,Math.sin(t*23+k)*1.5,16+l);c.quadraticCurveTo(w,16+l*.6,w,16);c.fillStyle=col;c.fill()}
  path(c,[[0,-24],[6,-15],[6,16],[-6,16],[-6,-15]],"#8b947a","#e3efb4");
  path(c,[[0,-24],[6,-15],[-6,-15]],"#d9534f");
  path(c,[[6*k,6],[12*k,19],[6*k,16]],"#d9534f");
  c.restore();
  seg(c,10*k,4,15*k,4,"#cfdca0",4);
 }
 path(c,[[-11,-17],[-6,-24],[6,-24],[11,-17],[12,17],[-12,17]],"#5f7040","#cfdca0");
 for(const k of[-1,1])dot(c,7*k,13,2.5,"#ffb347");
 if(N.mode!=="game"){path(c,[[-3,0],[-3,-34],[3,-34],[3,0]],"#aab68a","#263018");path(c,[[-6,-39],[6,-39],[6,-33],[-6,-33]],"#6d7a52","#263018");dot(c,0,0,9,"#7d9150");dot(c,0,0,4,"#3d4a28")}
},
[F+2](c,t,power){ // ghost pirate
 glow(c,0,0,40,"#63f2b055");
 path(c,[[0,-30],[11,-14],[13,12],[8,24],[-8,24],[-13,12],[-11,-14]],"#4a3023","#8fffd0",2);
 for(const x of[-6,0,6])seg(c,x,-16,x,21,"#2a1a12",1);
 for(const k of[-1,1])for(const y of[-8,9]){seg(c,10*k,y,21*k,y,"#1b1d22",6);dot(c,21*k,y,2.5,"#777f8c")}
 const b=Math.sin(t*3)*2;
 c.beginPath();c.moveTo(-18,-10);c.quadraticCurveTo(0,-18-b,18,-10);c.lineTo(16,11);c.quadraticCurveTo(0,5-b,-16,11);c.closePath();c.fillStyle="#0a0a0f";c.fill();c.strokeStyle="#c9d4d0";c.lineWidth=1.2;c.stroke();
 seg(c,-8,-6,8,6,"#eee",2);seg(c,8,-6,-8,6,"#eee",2);
 dot(c,0,-3,5.5,"#f4f1e4");path(c,[[-3,1],[3,1],[2.5,5],[-2.5,5]],"#f4f1e4");
 for(const x of[-2,2])dot(c,x,-3,1.5,"#111");seg(c,0,3,0,5,"#111",.8);
 seg(c,-18,-10,18,-10,"#b08a62",2.5);
}};
const draw=N.graphics.draw;
N.graphics.draw=dt=>{
 draw(dt);
 const r=N.run,c=N.ctx,i=N.S.ship-F;
 if(!r||N.mode!=="game")return;
 const p=r.p,now=N.time||performance.now()/1000;
 c.save();
 let n=0;
 for(const e of (r.ex||[]).filter(o=>o.t==="weapon")){ // wavy magic threads
  const dx=e.x-p.x,dy=e.y-p.y,w=Math.sin(now*9+n++*2)*18,l=Math.hypot(dx,dy)||1;
  for(const [col,lw] of[["#38d9ff44",9],["#dffaff",1.8]]){
   c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo((p.x+e.x)/2-dy/l*w,(p.y+e.y)/2+dx/l*w,e.x,e.y);c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
  glow(c,e.x,e.y,e.r+16,"#38d9ff88");dot(c,e.x,e.y,e.r,e.color);for(const k of[-4,4])dot(c,e.x+k,e.y-2,2,"#dffaff");
  if(e.swing>0){c.beginPath();c.arc(p.x,p.y,e.rad,e.base-e.way*1.4,e.base-e.way*1.4+e.way*(1-e.swing/.45)*2.8,e.way<0);c.strokeStyle="#38d9ff77";c.lineWidth=e.r*1.6;c.stroke()}
  c.setLineDash([6,5]);c.lineDashOffset=-now*30;c.beginPath();c.arc(e.x,e.y,e.r+7,0,T);c.strokeStyle="#7be8ff";c.lineWidth=2;c.stroke();c.setLineDash([]);
 }
 if(i===1){ // turret with recoil and flash
  const rec=p.t2>4.25?(p.t2-4.25)*28:0;
  c.save();c.translate(p.x,p.y);c.rotate(p.turret??p.face??p.dir);
  path(c,[[4-rec,-4],[31-rec,-3],[31-rec,3],[4-rec,4]],"#aab68a","#263018");
  path(c,[[29-rec,-6],[36-rec,-6],[36-rec,6],[29-rec,6]],"#6d7a52","#263018");
  path(c,[[-10,-8],[4,-10],[11,-4],[11,4],[4,10],[-10,8]],"#7d9150","#e3efb4");
  dot(c,-3,0,4,"#3d4a28");
  if(rec>2)glow(c,42,0,20,"#ffd36b");
  c.restore();
 }
 for(const s of r.shots){
  if(!s.look&&!s.bomb)continue;
  if(s.look==="orb"){glow(c,s.x,s.y,24,"#4dff7acc");dot(c,s.x,s.y,10,"#1f9e45");dot(c,s.x,s.y,5,"#d9ffe0");for(let k=0;k<3;k++){const a=now*8+k*T/3;dot(c,s.x+Math.cos(a)*14,s.y+Math.sin(a)*14,2.5,"#8cff9f")}continue}
  c.save();c.translate(s.x,s.y);c.rotate(Math.atan2(s.vy,s.vx));
  if(s.bomb){
   glow(c,-10,0,16,"#ff8a3d88");dot(c,0,0,10,"#23262d");dot(c,3,-3,2.5,"#9aa3b0");
   c.beginPath();c.moveTo(-8,-3);c.quadraticCurveTo(-18,-12,-22,-2);c.strokeStyle="#d9b77a";c.lineWidth=2;c.stroke();
   glow(c,-22,-2,6+Math.sin(now*40)*2,"#ffe45c");
  }else if(s.look==="ball"){seg(c,-14,0,0,0,"#ff8a3d99",4);dot(c,0,0,4.5,"#23262d");dot(c,1,-1,1.3,"#cfd5de")}
  else if(s.look==="shell"){seg(c,-30,0,-6,0,"#ff9a3d88",7);path(c,[[13,0],[5,-6],[-9,-6],[-9,6],[5,6]],"#ffd36b","#7a4a12")}
  else{seg(c,-11,0,4,0,"#fff2a8",2.5);dot(c,4,0,2,"#fff")}
  c.restore();
 }
 for(const o of r.ex||[]){
  if(o.t==="mine"){const red=o.life<3&&Math.sin(o.life*18)>0;for(let k=0;k<8;k++){const a=k*T/8;seg(c,o.x,o.y,o.x+Math.cos(a)*11,o.y+Math.sin(a)*11,"#8b947a",2.5)}dot(c,o.x,o.y,7,"#2b3020");dot(c,o.x,o.y,3,red?"#ff3b3b":"#ffd36b")}
  if(o.t==="pirate"){
   const a=o.a||0;c.save();c.globalAlpha=.75;c.translate(o.x,o.y);c.rotate(a+Math.PI/2);c.scale(.65,.65);N.art[F+2](c,now);c.restore();
   const sw=o.sw>0&&o.k<3?Math.sin((.3-o.sw)/.3*Math.PI):0;
   c.save();c.translate(o.x,o.y);c.rotate(a);c.translate(8,15);c.rotate(o.k<3?.35-sw*1.6:-.15);
   if(o.k===0){ // straight sword
    path(c,[[8,-3],[30,-2.5],[37,0],[30,2.5],[8,3]],"#dfe8f5","#4a5870",1);seg(c,10,0,30,0,"#8fa0b8",1);
    path(c,[[5,-9],[9,-9],[9,9],[5,9]],"#e0b04a","#6b4a12",1);seg(c,-4,0,5,0,"#6b3f22",4);dot(c,-5,0,3,"#e0b04a")}
   if(o.k===1){ // sabre
    c.beginPath();c.moveTo(7,-3);c.quadraticCurveTo(26,-5,38,-15);c.quadraticCurveTo(31,4,7,3);c.closePath();c.fillStyle="#eef2f7";c.fill();c.strokeStyle="#4a5870";c.lineWidth=1;c.stroke();
    seg(c,-3,0,7,0,"#3a2416",4.5);c.beginPath();c.arc(2,2,7,-.3,Math.PI+.3);c.strokeStyle="#e0b04a";c.lineWidth=2.5;c.stroke()}
   if(o.k===2){ // ghost claw
    glow(c,20,0,18,"#63f2b077");seg(c,0,0,14,0,"#8fffd0aa",7);dot(c,18,0,7,"#b9ffe3cc");
    for(const [y,l] of[[-7,30],[-2.5,34],[2.5,33],[7,28]]){c.beginPath();c.moveTo(21,y*.6);c.quadraticCurveTo(l,y*1.7,l+1,y*.5);c.strokeStyle="#d9fff0";c.lineWidth=2.6;c.lineCap="round";c.stroke()}}
   if(o.k===3){ // flintlock pistol
    c.beginPath();c.moveTo(8,-3);c.quadraticCurveTo(0,-2,-4,9);c.lineTo(2,11);c.quadraticCurveTo(4,4,12,3);c.closePath();c.fillStyle="#8a5a35";c.fill();c.strokeStyle="#3a2416";c.lineWidth=1;c.stroke();
    path(c,[[7,-4],[28,-3],[28,1],[10,2]],"#aab2bf","#3d4450",1);path(c,[[27,-4.5],[30,-4.5],[30,2.5],[27,2.5]],"#e0b04a");seg(c,9,-4,7,-8,"#e0b04a",2);
    if(o.sw>0)glow(c,35,-1,11,"#ffd36b")}
   c.restore();
   seg(c,o.x-12,o.y-22,o.x-12+24*Math.max(0,o.hp/150),o.y-22,"#63f2b0",3);
  }
  if(o.t==="boom"){const k=1-o.life/.45;c.save();c.globalAlpha=Math.max(0,1-k);glow(c,o.x,o.y,40+k*100,"#ffb347");c.beginPath();c.arc(o.x,o.y,20+k*100,0,T);c.strokeStyle="#fff2c2";c.lineWidth=6*(1-k)+1;c.stroke();for(let q=0;q<10;q++){const b=q*T/10;dot(c,o.x+Math.cos(b)*k*110,o.y+Math.sin(b)*k*110,4*(1-k)+1,"#ff7a2f")}c.restore()}
  if(o.t==="fly"){const k=1-o.life/.3,x=o.x+(o.x1-o.x)*k,y=o.y+(o.y1-o.y)*k-Math.sin(k*Math.PI)*40;seg(c,o.x,o.y,x,y,"#38d9ff66",6);glow(c,x,y,22,"#bff6ff")}
  if(o.t==="decoy")dot(c,o.x,o.y,15,"#b57bff77");
 }
 c.restore();
};
// --- reworked ships 4-8 ---
const G=N.game,cfg=[[3,"РОЙ","Три цепные стрелы вокруг корабля",6],[4,"ФАНТОМ","Гипноз врагов и пугающие души",.1],[5,"ВУЛКАН","Быстрые лавовые шары",.1],[6,"ЦИКЛОН","Тонкий луч, ульта — вихрь",4],[7,"МАГНИТ","Ломает щиты и возвращает пули",1.6]];
for(const [k,name,desc,d] of cfg)Object.assign(N.ships[F+k],{name,desc,extra:{ultDuration:d}});
Object.assign(N.ships[F+4],{ultName:"Три призрака",ultDesc:"Подчиняют самых сильных"});
Object.assign(N.ships[F+5],{ultName:"Извержение",ultDesc:"Вулкан в центре карты"});
Object.assign(N.ships[F+6],{ultName:"Вихрь",ultDesc:"Щит 90% и двойной урон"});
Object.assign(N.ships[F+7],{ultName:"Стальная глыба",ultDesc:"Цепной удар и кровотечение"});
const arrow=(x,y,keep)=>add({t:"arrow",x,y,a:0,hit:[],keep,life:20});
const thrall=(e,dmg)=>{add({t:"thrall",x:e.x,y:e.y,r:e.r,hp:e.max,dmg,cd:0,color:e.color,life:999});e.hp=0};
atk[3]=p=>{
 if(p.ultTime>0||p.t1>0||!(p.arrows>0)||(N.run.ex||[]).some(o=>o.t==="arrow")||!W.nearest(p))return;
 const f=p.face??p.dir;arrow(p.x+Math.cos(f)*34,p.y+Math.sin(f)*34);p.arrows--;
};
atk[4]=p=>{
 const t=W.nearest(p,320);if(!t)return;
 if(!(p.t1>0)){for(const d of[-.25,0,.25]){const a=ang(p,t)+d;add({t:"hyp",x:p.x,y:p.y,vx:Math.cos(a)*285,vy:Math.sin(a)*285,life:2})}p.t1=20}
 if(!(p.t3>0)){shot(p,ang(p,t),p.damage*.5,{color:"#c9a0ff"});p.t3=.45/p.attackSpeed}
};
atk[5]=p=>{const t=W.nearest(p,280);if(t&&!(p.t1>0)){
 const x=t.x,y=t.y;W.area(x,y,60,30,"#d9140a",{ignoreArmor:true,noCrit:true});
 add({t:"lava",x,y,R:60,st:[50,20,10],life:3});p.t1=1.6}};
atk[6]=(p,dt)=>{
 if(p.ultTime>0)return;const t=W.nearest(p,290);p.beam??=p.face??p.dir;
 if(!t){p.ramp=0;p.beam=p.face??p.dir;return}
 const d=Math.atan2(Math.sin(ang(p,t)-p.beam),Math.cos(ang(p,t)-p.beam));
 p.beam+=Math.sign(d)*Math.min(Math.abs(d),5.5*dt);p.face=p.beam;
 p.ramp=Math.min(3,(p.ramp||0)+dt);
 const ux=Math.cos(p.beam),uy=Math.sin(p.beam);let len=290,hit=null;
 for(const e of alive()){const u=(e.x-p.x)*ux+(e.y-p.y)*uy;if(u>0&&u<len&&Math.abs((e.x-p.x)*uy-(e.y-p.y)*ux)<e.r+3){len=u;hit=e}}
 const x=p.x+ux*len,y=p.y+uy*len;
 W.line(p.x,p.y,x,y,"#ffe9a3",2+p.ramp,"beam",.05);
 if(hit){
  hit.slow=.4;hit.lz=.1;hit.ld=30;
  for(const e of alive())if(e!==hit&&dist(e,hit)<45){e.lz=.1;e.ld=15}
  if(!(p.boom>0)){W.burst(x,y,"#ffd36b",10);W.ring(x,y,45,"#ffe9a3");p.boom=.25}
  p.boom-=dt;
 }
};
atk[7]=p=>{
 let t=W.nearest(p,300);if(!t||p.t1>0)return;
 p.side2=-(p.side2||1);const f=p.face=ang(p,t),k=p.side2*13,col=p.side2<0?"#ff3b55":"#3f8cff";
 let x=p.x+Math.cos(f)*25-Math.sin(f)*k,y=p.y+Math.sin(f)*25+Math.cos(f)*k;const used=[];
 for(let n=0;n<3&&t;n++){
  add({t:"zap",x,y,x1:t.x,y1:t.y,col,life:.16});x=t.x;y=t.y;used.push(t.id);
  if(t.shieldHp>0){t.shieldHp*=.5;if(t.shieldHp<t.max*.05)t.shieldHp=0}
  W.hit(t,p.damage*(n<2?1.2:.6));t=W.nearest({x,y},140,used);
 }
 p.t1=.8/p.attackSpeed;
};
const hurt=G.hurt;
G.hurt=(a,e)=>{const p=N.run&&N.run.p;if(p&&N.S.ship===F+7&&p.ultTime<=0)p.ult=Math.min(100,p.ult+a*.6);return hurt(a*(N.run&&N.run.wave>=3?1.5:1)*(N.run&&N.S.ship===F+6&&N.run.p.ultTime>0?.1:1),e)};
const tick2=W.satellites;
W.satellites=dt=>{
 tick2(dt);
 const r=N.run,p=r.p,i=N.S.ship-F;
 if(i===3){
  p.arrows??=3;
  const flying=(r.ex||[]).filter(o=>o.t==="arrow").length;
  if(p.ultTime<=0&&p.arrows+flying<3){p.regrow=(p.regrow||0)+dt;if(p.regrow>=4){p.arrows++;p.regrow=0}}
 }
 if(i===4&&p.dashTime>0&&!(r.ex||[]).some(o=>o.t==="soul"&&o.life>3.2))add({t:"soul",x:p.x,y:p.y,life:3.5});
 if(i===6&&p.ultTime>0){
  const cx=N.W/2,cy=N.H/2;p.ux??=p.x;p.uy??=p.y;
  const d=Math.hypot(cx-p.ux,cy-p.uy),m=Math.min(d,900*dt);
  if(d>1){p.ux+=(cx-p.ux)/d*m;p.uy+=(cy-p.uy)/d*m}
  p.x=p.ux;p.y=p.uy;
  if(d<=1&&p.spin<T*3){
   p.spin+=4.2*dt;const a=p.spin-Math.PI/2;p.face=a;
   const sx=p.x+Math.cos(a)*32,sy=p.y+Math.sin(a)*32,x=p.x+Math.cos(a)*N.H,y=p.y+Math.sin(a)*N.H;
   W.line(sx,sy,x,y,"#ffd36b",30,"beam",.05);W.line(sx,sy,x,y,"#ffffff",12,"beam",.05);
   for(const e of alive())if(W.segmentDistance(e.x,e.y,sx,sy,x,y)<e.r+15){const tag=p.cid*100+p.spin;if(!(Math.abs(tag-e.cyc)<3)){e.cyc=tag;W.hit(e,300,{ignoreArmor:true,noCrit:true})}}
  }
 }
 if(i===7)for(const b of r.hostile)if(b.life>0&&dist(p,b)<16){
  b.life=0;G.hurt(b.damage*.5);
  const t=alive().find(e=>e.behavior==="shooter"||e.boss)||W.nearest(p);
  if(t)for(const d of[-.08,.08])shot(p,ang(p,t)+d,p.damage*1.5,{color:"#ff5f78",radius:5});
 }
 for(const o of[...(r.ex||[])]){
  if(o.t==="arrow"){
   if(o.keep){
    if(p.ultTime<=0){o.life=0;p.arrows=3;continue}
    o.wait=Math.max(0,(o.wait||0)-dt);
    let t=o.wait?null:W.nearest(o,Infinity,o.hit);
    if(!t&&!o.wait&&o.hit.length){o.hit=[];o.wait=1}
    const to=t||{x:p.x,y:p.y-45};o.a=ang(o,to);const s=Math.min(dist(o,to),620*dt);o.x+=Math.cos(o.a)*s;o.y+=Math.sin(o.a)*s;
    if(t&&dist(o,t)<t.r+9){W.hit(t,100+10*o.n,{ignoreArmor:true,noCrit:true});o.n++;o.hit.push(t.id)}
    continue;
   }
   const t=o.hit.length<3&&W.nearest(o,Infinity,o.hit);
   if(!t){o.life=0;p.t1=2;continue}
   o.a=ang(o,t);const s=Math.min(dist(o,t),520*dt);o.x+=Math.cos(o.a)*s;o.y+=Math.sin(o.a)*s;
   if(dist(o,t)<t.r+5){W.hit(t,60,{ignoreArmor:true,noCrit:true});o.hit.push(t.id)}
  }
  if(o.t==="hyp"||o.t==="mag"){
   o.x+=o.vx*dt;o.y+=o.vy*dt;
   const e=alive().find(e=>dist(o,e)<e.r+7);
   if(e){
    o.life=0;
    if(o.t==="hyp"){if(e.boss)W.hit(e,p.damage*10);else thrall(e,p.damage*2)}
    else{if(e.shieldHp>0){e.shieldHp*=.5;if(e.shieldHp<e.max*.05)e.shieldHp=0}W.hit(e,o.d)}
   }
  }
  if(o.t==="thrall"){
   o.cd-=dt;const t=W.nearest(o);
   if(t){const a=ang(o,t);if(dist(o,t)>t.r+o.r){o.x+=Math.cos(a)*120*dt;o.y+=Math.sin(a)*120*dt}else{W.hit(t,15*dt,{silent:true,noCrit:true,ignoreArmor:true})}}
   for(const e of alive())if(!e.boss&&dist(o,e)<130){const b=ang(e,o);e.stun=.1;if(dist(e,o)>e.r+o.r){e.x+=Math.cos(b)*(e.speed||50)*dt;e.y+=Math.sin(b)*(e.speed||50)*dt}else o.hp-=e.damage*dt}
   for(const h of r.hostile)if(h.life>0&&dist(o,h)<h.r+o.r){o.hp-=h.damage;h.life=0}
   if(o.hp<=0)o.life=0;
  }
  if(o.t==="soul")for(const e of alive())if(!e.boss&&dist(o,e)<85)e.stun=.1;
  if(o.t==="ghost"){
   let t=alive().find(e=>e.id===o.tg);
   if(!t){const taken=r.ex.filter(q=>q.t==="ghost").map(q=>q.tg);const c=alive().filter(e=>!e.boss&&!taken.includes(e.id));t=c.sort(o.k===2?(a,b)=>dist(p,a)-dist(p,b):o.k===1?(a,b)=>a.max-b.max:(a,b)=>b.max-a.max)[0];o.tg=t&&t.id}
   if(t){const a=ang(o,t),s=Math.min(dist(o,t),260*dt);o.x+=Math.cos(a)*s;o.y+=Math.sin(a)*s;if(dist(o,t)<t.r+6){thrall(t,p.damage*3);o.life=0}}
  }
  if(o.t==="volcano"){
   for(const q of[p,...alive()]){const d=dist(o,q);if(d<62){const a=d?ang(o,q):0;q.x=o.x+Math.cos(a)*62;q.y=o.y+Math.sin(a)*62}}
   o.cd-=dt;
   const len=Math.min(210,Math.max(0,5.6-o.life)*150);
   if(len>0)for(const e of alive())for(let k=0;k<5;k++){const a=k*T/5+.4;if(W.segmentDistance(e.x,e.y,o.x,o.y,o.x+Math.cos(a)*len,o.y+Math.sin(a)*len)<e.r+11){W.hit(e,40*dt,{silent:true,noCrit:true,ignoreArmor:true});break}}
   if(o.n>0&&o.cd<=0){o.n--;o.cd=.28;N.game.shake=9;add({t:"ball",x:o.x,y:o.y,x0:o.x,y0:o.y,x1:(q=>q?q.x:o.x+Math.random()*200-100)(alive()[o.n%Math.max(1,alive().length)]),y1:(q=>q?q.y:o.y+Math.random()*200-100)(alive()[o.n%Math.max(1,alive().length)]),life:.7})}
  }
  if(o.t==="ball"){
   const k=1-Math.max(0,o.life)/.7;o.x=o.x0+(o.x1-o.x0)*k;o.y=o.y0+(o.y1-o.y0)*k;
   if(o.life<=0){
    W.area(o.x1,o.y1,55,p.damage*6,"#d9140a",{ignoreArmor:true,noCrit:true});
    add({t:"lava",x:o.x1,y:o.y1,R:83,st:[90,50,30],life:3});
   }
  }
  if(o.t==="lava")for(const e of alive())if(dist(o,e)<(o.R||40)+e.r*.5){
   W.hit(e,(o.st||[50,20,10])[Math.min(2,Math.max(0,Math.floor(3-o.life)))]*dt,{silent:true,noCrit:true,ignoreArmor:true});
  }
  if(o.t==="slab"){
   const t=W.nearest(o,Infinity,o.hit);
   const to=t||{x:N.W+120,y:o.y},a=ang(o,to),s=650*dt;o.x+=Math.cos(a)*s;o.y+=Math.sin(a)*s;
   if(t&&dist(o,t)<t.r+40){W.hit(t,t.boss?600:200,{ignoreArmor:true,noCrit:true});t.slow=8;t.poison=6;t.poisonDamage=p.damage*.6;t.bleed=1;o.hit.push(t.id)}
   if(!t&&o.x>N.W+90)o.life=0;
  }
 }
};
const ult2=W.ultimate;
W.ultimate=()=>{
 const r=N.run,ok=N.mode==="game"&&r&&r.p.ult>=99.99&&r.p.ultTime<=0;
 ult2();
 if(!ok)return;const p=r.p,i=N.S.ship-F;
 if(i===3){r.ex=(r.ex||[]).filter(o=>o.t!=="arrow");add({t:"arrow",x:p.x,y:p.y-30,a:0,hit:[],keep:true,n:0,life:20});p.arrows=0}
 if(i===4)for(let k=0;k<3;k++)add({t:"ghost",k,x:p.x+(k-1)*55,y:p.y,life:15});
 if(i===5)add({t:"volcano",x:N.W/2,y:N.H/2,n:14,cd:.8,life:6});
 if(i===6){p.spin=0;p.ux=p.x;p.uy=p.y;p.cid=(p.cid||0)+1}
 if(i===7)add({t:"slab",x:-80,y:N.H*.45,hit:[],life:12});
};
const hull=(c,pts,fill,edge,core)=>{glow(c,0,0,34,edge+"55");path(c,pts,fill,edge,2);dot(c,0,0,4.5,core)};
N.art[F+3]=(c,t)=>{hull(c,[[0,-22],[8,-8],[22,4],[10,8],[14,20],[0,12],[-14,20],[-10,8],[-22,4],[-8,-8]],"#143a1c","#7dff6a","#eaffd0");for(const k of[-1,1])seg(c,5*k,-6,15*k,4,"#d6ff9a",2)};
N.art[F+4]=(c,t)=>{const w=Math.sin(t*5)*3;hull(c,[[0,-28],[9,-6],[24,14],[10,10],[6+w,26],[0,12],[-6+w,26],[-10,10],[-24,14],[-9,-6]],"#2a154acc","#c79bff","#fff");for(const k of[-1,1])seg(c,3*k,-12,7*k,-8,"#7df9ff",2.5)};
N.art[F+5]=(c,t)=>{glow(c,0,0,36,"#d9200f66");
 for(const k of[-1,1]){path(c,[[8*k,-8],[24*k,6],[22*k,20],[9*k,13]],"#1d1419","#ff3b1f",1.5);glow(c,8*k,26+Math.sin(t*24)*2,9,"#ff3b1f")}
 path(c,[[0,-29],[9,-15],[13,4],[10,21],[-10,21],[-13,4],[-9,-15]],"#140d12","#8f1a10",2);
 for(const k of[-1,1]){seg(c,0,-20,6*k,-6,"#ff3b1f",2);seg(c,6*k,-6,3*k,8,"#d9200f",2.5);seg(c,3*k,8,8*k,18,"#ff6a2a",1.8)}
 dot(c,0,2,6,"#d9200f");dot(c,0,2,3,"#ff8a3a")};
N.art[F+6]=(c,t)=>{glow(c,0,-4,30,"#ffe9a344");
 for(const k of[-1,1]){path(c,[[5*k,-2],[25*k,16],[25*k,23],[6*k,14]],"#8a6d1f","#ffe9a3",1.5);const L=10+Math.sin(t*30)*3;path(c,[[2*k,19],[8*k,19],[5*k,19+L]],"#5fd8ff")}
 path(c,[[0,-34],[6,-18],[9,19],[-9,19],[-6,-18]],"#e8d48a","#fff6cf",1.8);
 path(c,[[0,-24],[3.5,-13],[0,-6],[-3.5,-13]],"#2aa8ff","#fff",1);
 seg(c,0,0,0,15,"#8a6d1f",2)};
N.art[F+7]=(c,t)=>{hull(c,[[-8,-10],[8,-10],[12,18],[-12,18]],"#394050","#c3ccdc","#ff5f78");for(const k of[-1,1]){path(c,[[5*k,-8],[9*k,-27],[18*k,-24],[17*k,4],[9*k,10]],k<0?"#c53b52":"#3565c9","#e8edf7");path(c,[[9*k,-27],[18*k,-24],[17.5*k,-17],[10*k,-19]],"#eef2f7")}if(Math.sin(t*9)>0)seg(c,-10,-24,10,-24,"#9ff6ff",1.5)};
N.under=(c,r)=>{
 const now=N.time||performance.now()/1000;
 for(const o of r.ex||[]){
  if(o.t==="volcano"){
   const len=Math.min(210,Math.max(0,5.6-o.life)*150);
   c.save();c.globalAlpha=Math.min(1,o.life);
   if(len>0)for(let k=0;k<5;k++){const a=k*T/5+.4,pt=u=>{const w=Math.sin(u*9+k)*10*u;return[o.x+Math.cos(a)*len*u-Math.sin(a)*w,o.y+Math.sin(a)*len*u+Math.cos(a)*w]};
    for(const [col,wd] of[["#140d12",26],["#a8160b",18],["#ff4a14",9],["#ffc23f",3]]){c.beginPath();for(let q=0;q<=10;q++)c.lineTo(...pt(q/10));c.strokeStyle=col;c.lineWidth=wd;c.lineCap="round";c.stroke()}
    for(let q=0;q<3;q++)dot(c,...pt((now*.6+q/3)%1),3.5,"#ffe45c")}
   c.restore();
  }
  if(o.t==="lava"){
   const R=o.R||40;c.save();c.globalAlpha=Math.min(.9,o.life);const cool=o.life<1;
   const blob=(q,col)=>{c.beginPath();for(let k=0;k<16;k++){const a=k*T/16,z=q*(1+.12*Math.sin(k*2.7+o.x));c.lineTo(o.x+Math.cos(a)*z,o.y+Math.sin(a)*z)}c.closePath();c.fillStyle=col;c.fill()};
   blob(R,"#140d12");blob(R*.82,cool?"#4a120c":"#8f0f08");blob(R*.55,cool?"#7a1a10":o.life<2?"#a81a0d":"#e5260f");
   for(let k=0;k<6;k++){const a=k*T/6+o.y,q=R*(.35+.2*(k%2));path(c,[[o.x+Math.cos(a)*q-9,o.y+Math.sin(a)*q],[o.x+Math.cos(a)*q,o.y+Math.sin(a)*q-7],[o.x+Math.cos(a)*q+9,o.y+Math.sin(a)*q+2],[o.x+Math.cos(a)*q,o.y+Math.sin(a)*q+6]],"#1d1217")}
   for(let k=0;k<3;k++)dot(c,o.x+Math.sin(now*2+k*2)*R*.3,o.y+Math.cos(now*1.7+k*3)*R*.3,3+Math.sin(now*6+k)*2,"#ff7a2f");
   c.restore();
  }
 }
};
const draw2=N.graphics.draw;
N.graphics.draw=dt=>{
 draw2(dt);
 const r=N.run,c=N.ctx,i=N.S.ship-F;
 if(!r||N.mode!=="game")return;
 const p=r.p,now=N.time||performance.now()/1000;c.save();
 const arr=(x,y,a)=>{c.save();c.translate(x,y);c.rotate(a);glow(c,0,0,16,"#7dff6a88");seg(c,-14,0,8,0,"#d6ff9a",2.5);path(c,[[16,0],[5,-6],[7,0],[5,6]],"#7dff6a","#fff",1);seg(c,-14,0,-19,-5,"#7dff6a",2);seg(c,-14,0,-19,5,"#7dff6a",2);c.restore()};
 if(i===3)for(let k=0;k<(p.arrows??3);k++){const a=now*1.5+k*T/3;arr(p.x+Math.cos(a)*36,p.y+Math.sin(a)*36,p.face??p.dir)}
 if(i===6&&p.ultTime>0){c.beginPath();c.arc(p.x,p.y,38,0,T);c.strokeStyle="#fff2b0";c.lineWidth=4;c.stroke();glow(c,p.x,p.y,50,"#ffe9a366")}
 for(const e of r.enemies)if(e.bleed&&e.poison>0)for(let k=0;k<3;k++)dot(c,e.x-8+k*8,e.y+e.r+(now*25+k*7)%14,2.5,"#ff3355");
 const ghost=(x,y,col)=>{const w=Math.sin(now*6+x)*3;glow(c,x,y,26,col+"66");c.beginPath();c.moveTo(x-12,y+16);c.quadraticCurveTo(x-16,y-18,x,y-18);c.quadraticCurveTo(x+16,y-18,x+12,y+16);c.lineTo(x+6,y+10+w);c.lineTo(x,y+17);c.lineTo(x-6,y+10-w);c.closePath();c.fillStyle=col+"aa";c.fill();for(const k of[-5,5])dot(c,x+k,y-5,2.8,"#1a0d33")};
 for(const o of r.ex||[]){
  if(o.t==="arrow"){if(o.keep){glow(c,o.x,o.y,52,"#7dff6acc");c.save();c.translate(o.x,o.y);c.scale(2.6,2.6);arr(0,0,o.a);c.restore()}else arr(o.x,o.y,o.a)}
  if(o.t==="wave"){const k=1-o.life/.45;c.save();c.translate(o.x+Math.cos(o.a)*20,o.y+Math.sin(o.a)*20);c.rotate(o.a);for(let q=0;q<5;q++){const R=k*200-q*22;if(R>4){c.beginPath();c.arc(0,0,R,-.6,.6);c.strokeStyle=q%2?"#c79bff":"#f2e6ff";c.globalAlpha=1-k*.7;c.lineWidth=7-q;c.stroke()}}c.restore()}
  if(o.t==="zap"){const dx=o.x1-o.x,dy=o.y1-o.y,l=Math.hypot(dx,dy)||1;for(const [col,w] of[[o.col,6],["#fff",1.8]]){c.beginPath();c.moveTo(o.x,o.y);for(let k=1;k<8;k++){const j=Math.sin(k*12.9+now*60)*11;c.lineTo(o.x+dx*k/8-dy/l*j,o.y+dy*k/8+dx/l*j)}c.lineTo(o.x1,o.y1);c.strokeStyle=col;c.lineWidth=w;c.stroke()}glow(c,o.x1,o.y1,16,o.col)}
  if(o.t==="hyp"){c.save();c.translate(o.x,o.y);c.rotate(Math.atan2(o.vy,o.vx));for(let k=0;k<4;k++){c.beginPath();c.arc(-k*8,0,7+k*3+Math.sin(now*14+k)*1.5,-1,1);c.strokeStyle=k%2?"#c79bff":"#f2e6ff";c.lineWidth=3-k*.5;c.stroke()}c.restore()}
  if(o.t==="mag"){seg(c,o.x-o.vx*.025,o.y-o.vy*.025,o.x,o.y,"#ff5f78",4);dot(c,o.x,o.y,3,"#dfe8ff")}
  if(o.t==="thrall"){
   const R=o.r+6,y=o.y+Math.sin(now*4+o.x*.1)*3,main=o.n?"#5fcf7a":"#b9c0cc",x=o.x;
   glow(c,x,y,R+18,o.n?"#5fcf7a66":"#c9b8ff66");
   const g=c.createRadialGradient(x,y-R*.5,2,x,y,R*1.7);g.addColorStop(0,"#ffffff");g.addColorStop(.35,main);g.addColorStop(1,main+"00");
   c.beginPath();c.moveTo(x-R,y+R*.3);c.bezierCurveTo(x-R*1.1,y-R*1.5,x+R*1.1,y-R*1.5,x+R,y+R*.3);
   for(let k=0;k<4;k++){const a=x+R-k*R/2;c.quadraticCurveTo(a-R*.1+Math.sin(now*7+k)*6,y+R*2.1,a-R/2,y+R*.8+Math.sin(now*9+k)*3)}
   c.closePath();c.fillStyle=g;c.fill();
   for(const k of[-1,1]){seg(c,x+k*R*.8,y,x+k*(R+9),y+6+Math.sin(now*6+k)*4,main,3.5);c.beginPath();c.ellipse(x+k*R*.33,y-R*.35,R*.17,R*.27,k*.35,0,T);c.fillStyle="#101018";c.fill();dot(c,x+k*R*.33,y-R*.32,1.8,"#7df9ff")}
   c.beginPath();c.ellipse(x,y+R*.2,R*.15,R*.25+Math.sin(now*5)*1.5,0,0,T);c.fillStyle="#101018";c.fill();
   for(let k=0;k<4;k++){const h=(now*28+k*11)%30;seg(c,x-R+k*R*.66,y+R*2.3-h,x-R+k*R*.66+Math.sin(now*5+k)*5,y+R*2.3-h-9,main+"77",1.5)}
  }
  if(o.t==="soul"){c.beginPath();c.arc(o.x,o.y,85,0,T);c.strokeStyle="#c79bff55";c.lineWidth=2;c.stroke();ghost(o.x,o.y,"#b9a4ff")}
  if(o.t==="ghost")ghost(o.x,o.y,"#8ff4ff");
  if(o.t==="volcano"){
   glow(c,o.x,o.y,120,"#ff3b1f77");
   const ring=(R,col,j)=>{c.beginPath();for(let k=0;k<24;k++){const a=k*T/24,z=R*(1+j*Math.sin(k*3.7)+j*.6*Math.cos(k*5.3));c.lineTo(o.x+Math.cos(a)*z,o.y+Math.sin(a)*z)}c.closePath();c.fillStyle=col;c.fill()};
   ring(68,"#0d090c",.1);ring(58,"#21171d",.09);ring(48,"#34242b",.08);
   for(let k=0;k<14;k++){const a=k*T/14,a2=a+.22;path(c,[[o.x+Math.cos(a)*27,o.y+Math.sin(a)*27],[o.x+Math.cos(a)*62,o.y+Math.sin(a)*62],[o.x+Math.cos(a2)*44,o.y+Math.sin(a2)*44]],k%2?"#1a1116":"#453038")}
   ring(31,"#5a1008",.07);
   const g=c.createRadialGradient(o.x,o.y,2,o.x,o.y,27);g.addColorStop(0,"#fff3a0");g.addColorStop(.35,"#ffb020");g.addColorStop(.7,"#e5260f");g.addColorStop(1,"#6a0d07");dot(c,o.x,o.y,27,g);
   for(let k=0;k<6;k++){const a=now*1.4+k*T/6,q=8+9*((k%3)/2);dot(c,o.x+Math.cos(a)*q,o.y+Math.sin(a)*q,3+Math.sin(now*7+k),"#7a1409")}
  }
  if(o.t==="volcano"){
   for(let k=0;k<9;k++){const u=(now*.5+k/9)%1;glow(c,o.x+Math.sin(k*4+now)*30*u,o.y-u*130,14+u*34,"rgba(60,45,50,"+(.55*(1-u))+")")}
   for(let k=0;k<22;k++){const u=(now*1.5+k*.137)%1,a=k*2.4,q=u*75;dot(c,o.x+Math.cos(a)*q,o.y+Math.sin(a)*q-Math.sin(u*Math.PI)*60,4.5*(1-u)+1,k%3?"#ff5a1f":"#ffe45c")}
   glow(c,o.x,o.y,34+Math.sin(now*18)*8,"#ffd23fcc");
  }
  if(o.t==="ball"){
   const k=1-Math.max(0,o.life)/(o.atk?.5:.7),up=Math.sin(k*Math.PI)*120,z=1+Math.sin(k*Math.PI)*.8;
   c.beginPath();c.arc(o.x1,o.y1,18+(1-k)*30,0,T);c.strokeStyle="#ff3b1f";c.lineWidth=2;c.stroke();
   for(let q=4;q>0;q--){const u=Math.max(0,k-q*.05);glow(c,o.x0+(o.x1-o.x0)*u,o.y0+(o.y1-o.y0)*u-Math.sin(u*Math.PI)*120,(16-q*2)*z,"#ff7a2faa")}
   c.save();c.translate(0,-up);c.translate(o.x,o.y);c.scale(z,z);c.translate(-o.x,-o.y);glow(c,o.x,o.y,26,"#e0140a");dot(c,o.x,o.y,10,"#1b1016");seg(c,o.x-7,o.y-2,o.x+6,o.y+4,"#ff3b1f",2.5);seg(c,o.x-1,o.y-7,o.x+1,o.y+6,"#ff6a2a",2);c.restore()}
  if(o.t==="slab"){
   glow(c,o.x,o.y,85,"#7db8ff66");c.save();c.translate(o.x,o.y);c.rotate(now*6);
   const g=c.createLinearGradient(-50,-40,50,40);g.addColorStop(0,"#eef4ff");g.addColorStop(.45,"#8894a8");g.addColorStop(1,"#323a4a");
   path(c,[[-54,-14],[-30,-40],[2,-30],[34,-44],[56,-6],[40,8],[52,32],[10,42],[-12,30],[-46,30]],g,"#f4f8ff",2.5);
   path(c,[[-20,-12],[6,-22],[26,-2],[8,20],[-18,12]],"#5a6578","#c8d4ea");
   for(const [a,b] of[[-36,-10],[30,-22],[30,24],[-30,18],[2,-2]]){dot(c,a,b,4.5,"#252b38");dot(c,a-1,b-1,1.8,"#dfe8ff")}
   seg(c,-44,0,-20,-12,"#ffffffaa",3);seg(c,8,20,18,38,"#1d222d",2);seg(c,6,-22,2,-30,"#1d222d",2);c.restore();
   for(let k=0;k<5;k++){const a=now*9+k*T/5,r1=50,r2=68+Math.sin(now*30+k)*8;seg(c,o.x+Math.cos(a)*r1,o.y+Math.sin(a)*r1,o.x+Math.cos(a+.25)*r2,o.y+Math.sin(a+.25)*r2,k%2?"#ff3b55":"#3f8cff",2.5)}
  }
 }
 c.restore();
};
// --- update 16 ---
Object.assign(N.ships[F+4].extra,{dashCD:13.2});
N.ships[F+6].extra.ultDuration=3.8;
const tick3=W.satellites;
W.satellites=dt=>{
 const r=N.run,p=r.p;
 if(N.S.ship===16)p.drones=0;
 tick3(dt);
 for(const e of alive())if(e.lz>0){e.lz-=dt;W.hit(e,e.ld*dt,{silent:true,noCrit:true,ignoreArmor:true})}
};
const atk2=W.attack;
W.attack=(kind,dt)=>{
 if(N.S.ship!==16)return atk2(kind,dt);
 const p=N.run.p,t=W.nearest(p,320);
 if(t&&!(p.t1>0)){const s=shot(p,ang(p,t),p.damage*2.5,{speed:260,radius:11,color:"#4dff7a",explosion:35});if(s)s.look="orb";p.t1=.8/p.attackSpeed}
};
const tick4=W.satellites;
W.satellites=dt=>{tick4(dt);if(N.S.ship===16){const p=N.run.p;p.t1=Math.max(0,(p.t1||0)-dt)}};
const onKill=W.onKill;
W.onKill=e=>{
 const p0=N.run.p,u=p0.ult;
 onKill(e);
 if(N.S.ship===F+7&&p0.ult>u)p0.ult=Math.min(100,p0.ult+(p0.ult-u)*.6);
 const r=N.run;
 if(N.S.ship===16&&!e.boss&&dist(r.p,e)<150&&Math.random()<.3&&(r.ex||[]).filter(o=>o.t==="thrall").length<8)
  add({t:"thrall",n:1,x:e.x,y:e.y,r:e.r,hp:e.max,dmg:r.p.damage*2,cd:0,life:999});
};
N.ships[F+5].speed=Math.round(N.ships[F+5].speed*1.05);
// --- update 18 ---
atk[0]=p=>{
 for(const e of alive())if(e.boss&&dist(p,e)<300){W.hit(e,p.damage*.5,{silent:true});W.ring(e.x,e.y,e.r+12,"#38a8ff")}
 const held=(N.run.ex||[]).filter(o=>o.t==="weapon");
 for(const e of alive().filter(e=>!e.boss&&dist(p,e)<240).sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,Math.max(0,2-held.length))){
  add({t:"weapon",x:e.x,y:e.y,r:e.r,hp:e.max,color:e.color,swing:0,side:held.length,life:999});e.hp=0; // counted as killed
 }
 const t=W.nearest(p,190),h=held.find(o=>!(o.swing>0));
 if(h&&t&&!(p.t1>0)){h.swing=.45;h.base=ang(p,t);h.hit=[];h.rad=Math.max(60,Math.min(150,dist(p,t)));h.way=p.way=-(p.way||1);p.t1=.6}
};
atk[4]=p=>{
 const t=W.nearest(p,210);if(!t||p.t1>0)return;
 const a=p.face=ang(p,t);let turn=!(p.hyp>0);
 for(const e of alive())if(dist(p,e)<210+e.r&&Math.cos(ang(p,e)-a)>.82){
  W.hit(e,85,{ignoreArmor:true,noCrit:true});
  if(turn&&!e.boss){thrall(e);turn=false;p.hyp=20}
 }
 add({t:"wave",x:p.x,y:p.y,a,life:.45});p.mouth=.45;p.t1=1.2;
};
atk[6]=(p,dt)=>{
 if(p.ultTime>0)return;const t=W.nearest(p,290);p.beam??=p.face??p.dir;
 if(!t){p.ramp=0;p.beam=p.face??p.dir;return}
 const d=Math.atan2(Math.sin(ang(p,t)-p.beam),Math.cos(ang(p,t)-p.beam));
 p.beam+=Math.sign(d)*Math.min(Math.abs(d),9*dt);p.face=p.beam;p.ramp=Math.min(3,(p.ramp||0)+dt);
 const ux=Math.cos(p.beam),uy=Math.sin(p.beam),sx=p.x+ux*32,sy=p.y+uy*32;let len=260,hit=null;
 for(const e of alive()){const u=(e.x-sx)*ux+(e.y-sy)*uy;if(u>-e.r&&u<len&&Math.abs((e.x-sx)*uy-(e.y-sy)*ux)<e.r+3){len=Math.max(0,u);hit=e}}
 W.line(sx,sy,sx+ux*len,sy+uy*len,"#ffe9a3",3+p.ramp,"beam",.05);
 if(hit){
  hit.slow=.4;hit.lz=.1;hit.ld=30;
  for(const e of alive())if(e!==hit&&dist(e,hit)<45){e.lz=.1;e.ld=15}
  if(!(p.boom>0)){W.burst(sx+ux*len,sy+uy*len,"#ffd36b",10);W.ring(sx+ux*len,sy+uy*len,45,"#ffe9a3");p.boom=.25}
  p.boom-=dt;
 }
};
const tick5=W.satellites;
W.satellites=dt=>{
 const r=N.run,p=r.p,i=N.S.ship-F;
 p.hyp=Math.max(0,(p.hyp||0)-dt);p.mouth=Math.max(0,(p.mouth||0)-dt);
 for(const e of r.enemies)e.held=false;
 tick5(dt);
 if(i===4){const g=(r.ex||[]).filter(o=>o.t==="thrall"&&o.life>0);while(g.length>3)g.shift().life=0}
 for(const o of r.ex||[])if(o.t==="weapon"){
  if(o.swing>0){
   o.swing-=dt;const a=o.base+o.way*((1-Math.max(0,o.swing)/.45)*2.8-1.4);
   o.x=p.x+Math.cos(a)*o.rad;o.y=p.y+Math.sin(a)*o.rad;
   for(const e of alive())if(!o.hit.includes(e.id)&&dist(o,e)<o.r+e.r+18){o.hit.push(e.id);W.hit(e,p.damage*(2.5+o.r/6));W.burst(e.x,e.y,"#38d9ff",8);o.hp-=e.damage*1.5}
  }else{const a=(p.face??p.dir)+(o.side?1.8:-1.8),k=Math.min(1,dt*8);o.x+=(p.x+Math.cos(a)*65-o.x)*k;o.y+=(p.y+Math.sin(a)*65-o.y)*k}
  if(o.hp<=0){o.life=0;W.burst(o.x,o.y,"#38d9ff",18)}
 }
};
const texts=[
 ["Берёт 2 врагов и машет ими как мечом","Разбрасывает всех врагов"],
 ["Пулемёт из ракет и мощная танковая пушка","10 мин по всей карте"],
 ["Бомбы 150+ и 4 бортовые пушки","4 мёртвых пирата на 18 секунд"],
 ["Стрела бьёт 3 врагов по 60","Огромная стрела на 10 секунд, урон растёт"],
 ["Крик 85 урона, раз в 20 с делает призрака (до 3)","3 призрака подчиняют врагов"],
 ["Извергает лужи магмы под врагами","Вулкан, реки лавы и бомбы по врагам"],
 ["Луч из носа, 30 урона в секунду","Щит 90%, широкий луч 300 урона, 3 оборота"],
 ["Цепные разряды, ломает щиты","Стальная глыба: 200, по боссам 600"]];
texts.forEach(([d,u],k)=>Object.assign(N.ships[F+k],{desc:d,ultDesc:u}));
N.ships[F+3].extra.ultDuration=10;N.ships[F+6].extra.ultDuration=5.2;
N.art[F+4]=(c,t)=>{const w=Math.sin(t*5)*3,m=N.run&&N.run.p.mouth>0?Math.sin(N.run.p.mouth/.45*Math.PI):0;
 glow(c,0,0,36,"#c79bff55");path(c,[[0,-30],[12,-16],[24,12],[10,10],[6+w,27],[0,13],[-6+w,27],[-10,10],[-24,12],[-12,-16]],"#2a154acc","#c79bff",2);
 for(const k of[-1,1])seg(c,3*k,-6,9*k,-2,"#7df9ff",2.5);
 c.beginPath();c.ellipse(0,-19,4+m*3,1.5+m*8,0,0,T);c.fillStyle="#08040f";c.fill();c.strokeStyle="#f2e6ff";c.lineWidth=1.3;c.stroke()};
N.art[F+5]=(c,t)=>{glow(c,0,0,40,"#d9200f66");
 for(const k of[-1,1]){path(c,[[9*k,-12],[20*k,-18],[29*k,4],[26*k,22],[11*k,15]],"#24171d","#ff3b1f",1.8);seg(c,13*k,-8,23*k,10,"#ff6a2a",2);glow(c,19*k,27+Math.sin(t*24+k)*3,11,"#ff4a14")}
 path(c,[[0,-31],[11,-17],[15,6],[11,23],[-11,23],[-15,6],[-11,-17]],"#140d12","#b32212",2.2);
 for(const k of[-1,1]){seg(c,0,-24,7*k,-10,"#ff3b1f",2);seg(c,7*k,-10,12*k,12,"#d9200f",2.5)}
 const q=7+Math.sin(t*7);dot(c,0,3,q+2,"#3a0d0a");dot(c,0,3,q,"#e5260f");dot(c,0,3,q*.55,"#ff9a3d");dot(c,0,3,q*.25,"#ffe45c")};
N.art[F+6]=(c,t)=>{glow(c,0,-6,36,"#ffe9a344");
 for(const k of[-1,1]){path(c,[[7*k,-6],[30*k,14],[27*k,24],[9*k,14]],"#6d551a","#ffe9a3",1.8);seg(c,12*k,3,25*k,16,"#5fd8ff",2);const L=11+Math.sin(t*30)*3;path(c,[[2*k,19],[9*k,19],[5.5*k,19+L]],"#5fd8ff");path(c,[[5*k,-30],[10*k,-20],[8*k,-4],[4*k,-14]],"#e8d48a","#fff6cf",1.2)}
 path(c,[[0,-22],[9,-6],[10,19],[-10,19],[-9,-6]],"#caa94a","#fff6cf",2);
 glow(c,0,-30,11+Math.sin(t*10)*2,"#fff2b0");dot(c,0,-30,4.5,"#fff");c.beginPath();c.arc(0,-30,7,0,T);c.strokeStyle="#8a6d1f";c.lineWidth=2.5;c.stroke();
 c.save();c.translate(0,4);c.rotate(t*3);path(c,[[0,-7],[6,0],[0,7],[-6,0]],"#2aa8ff","#fff",1);c.restore()};
if(N.S){while(N.S.shipKills.length<N.ships.length)N.S.shipKills.push(0)}
const load=N.load;
N.load=(...a)=>{const v=load(...a);while(N.S.shipKills.length<N.ships.length)N.S.shipKills.push(0);return v};
const b=document.createElement("button");
b.id="cannon";b.className="skill";document.getElementById("hud").appendChild(b);
b.addEventListener("pointerdown",e=>{e.preventDefault();if(N.mode==="game")cannon(N.run.p)});
setInterval(()=>{const on=N.manualFire&&N.S.ship===F+1&&N.run;b.style.display=on?"":"none";if(on)b.textContent=N.run.p.t2>0?Math.ceil(N.run.p.t2):"ПУШКА"},100);
})();
