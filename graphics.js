"use strict";
(function(N){
const V=N.graphics={};
const PI=Math.PI,T=PI*2;
const cos=Math.cos,sin=Math.sin;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let c,stars=[],back=null,key="",t=0;
const white="#ffffff",dark="#091326";

function line(x,y,X,Y,col,w=1){
 c.beginPath();
 c.moveTo(x,y);
 c.lineTo(X,Y);
 c.strokeStyle=col;
 c.lineWidth=w;
 c.stroke();
}

function circle(x,y,r,col,w=0){
 if(!(r>0))return;
 c.beginPath();
 c.arc(x,y,r,0,T);
 if(w){
  c.lineWidth=w;
  c.strokeStyle=col;
  c.stroke();
 }else{
  c.fillStyle=col;
  c.fill();
 }
}

function arc(x,y,r,a,b,col,w=1){
 if(!(r>0))return;
 c.beginPath();
 c.arc(x,y,r,a,b);
 c.strokeStyle=col;
 c.lineWidth=w;
 c.stroke();
}

function poly(a,col,edge,w=1){
 c.beginPath();
 c.moveTo(a[0],a[1]);
 for(let i=2;i<a.length;i+=2)
  c.lineTo(a[i],a[i+1]);
 c.closePath();
 if(col){
  c.fillStyle=col;
  c.fill();
 }
 if(edge){
  c.strokeStyle=edge;
  c.lineWidth=w;
  c.stroke();
 }
}

function shape(n,r,col,edge,rot=0){
 let a=[];
 for(let i=0;i<n;i++){
  let q=rot+i*T/n;
  a.push(cos(q)*r,sin(q)*r);
 }
 poly(a,col,edge,1.4);
}

function box(x,y,w,h,r,col){
 if(w<=0||h<=0)return;
 r=Math.min(r,w/2,h/2);
 c.beginPath();
 c.moveTo(x+r,y);
 c.arcTo(x+w,y,x+w,y+h,r);
 c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);
 c.arcTo(x,y,x+w,y,r);
 c.closePath();
 c.fillStyle=col;
 c.fill();
}

function txt(s,x,y,size,col=white,align="center",bold=700,max){
 c.fillStyle=col;
 c.font=bold+" "+size+"px -apple-system,Arial,sans-serif";
 c.textAlign=align;
 c.textBaseline="middle";
 if(max)c.fillText(String(s),x,y,max);
 else c.fillText(String(s),x,y);
}

function glow(x,y,r,col,a=.4){
 if(!N.S.effects||r<=0)return;
 c.save();
 c.globalAlpha*=a;
 let g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);
 g.addColorStop(1,"transparent");
 c.fillStyle=g;
 c.fillRect(x-r,y-r,r*2,r*2);
 c.restore();
}

function fade(a,fn){
 c.save();
 c.globalAlpha*=clamp(a,0,1);
 fn();
 c.restore();
}

function at(x,y,a,s,fn){
 c.save();
 c.translate(x,y);
 c.rotate(a||0);
 c.scale(s,s);
 fn();
 c.restore();
}

function bar(x,y,w,h,v,col){
 box(x,y,w,h,h/2,"#18243c");
 if(v>0)box(x,y,w*clamp(v,0,1),h,h/2,col);
}

V.init=function(){
 c=N.ctx;
 stars=[];
 for(let i=0;i<155;i++){
  stars.push({
   x:Math.random()*390,
   y:Math.random(),
   s:.35+Math.random()*1.25,
   v:4+Math.random()*25,
   p:Math.random()*T
  });
 }
 key="";
};

function background(wave){
 const W=N.W,H=N.H;
 let s=N.getSector(wave);
 let id=s.name+"_"+Math.round(H)+"_"+N.S.effects;
 if(key!==id||!back){
  key=id;
  back=document.createElement("canvas");
  back.width=Math.ceil(W);
  back.height=Math.ceil(H);
  let old=c;
  c=back.getContext("2d");
  let g=c.createLinearGradient(0,0,0,H);
  g.addColorStop(0,s.top);
  g.addColorStop(1,s.bottom);
  c.fillStyle=g;
  c.fillRect(0,0,W,H);
  let k=Math.floor((wave-1)/5)%10;
  if(N.S.effects){
   c.globalCompositeOperation="lighter";
   for(let i=0;i<19;i++){
    let x=195+sin(i*3.8+k)*196;
    let y=(i*137+k*81)%H;
    glow(x,y,100+(i%5)*36,
     i%3?s.nebula:s.accent,.105);
   }
   c.globalCompositeOperation="source-over";
   let px=k%2?45:345;
   let py=H*(.22+(k%4)*.12);
   let r=65+k*4;
   glow(px,py,r*1.8,s.accent,.23);
   let planet=c.createRadialGradient(
    px-r*.4,py-r*.5,2,px,py,r);
   planet.addColorStop(0,s.nebula);
   planet.addColorStop(.65,s.top);
   planet.addColorStop(1,"#030716");
   fade(.65,()=>circle(px,py,r,planet));
   fade(.22,()=>{
    arc(px,py,r,-2.9,-.2,s.accent,2);
    if(k%3===1){
     c.save();
     c.translate(px,py);
     c.rotate(-.4);
     c.scale(1,.23);
     circle(0,0,r*1.55,s.accent,3);
     circle(0,0,r*1.7,s.accent,1);
     c.restore();
    }
   });
  }
  c=old;
 }
 c.drawImage(back,0,0,W,H);
 let n=N.S.effects?stars.length:65;
 for(let i=0;i<n;i++){
  let z=stars[i];
  let y=(z.y*H+t*z.v)%H;
  c.globalAlpha=.45+.3*sin(z.p+t*1.6);
  c.fillStyle=i%7?white:s.accent;
  c.fillRect(z.x,y,z.s,z.s);
  if(i%23===0){
   line(z.x-2,y,z.x+3,y,white,.6);
   line(z.x,y-2,z.x,y+3,white,.6);
  }
 }
 c.globalAlpha=1;
}

function ship(i,x,y,a,scale=1,power=false){
 if(N.art&&N.art[i]){at(x,y,a+PI/2,scale,()=>N.art[i](c,t,power));return;}
 const d=N.ships[i]||N.ships[0];
 const col=d.color;
 at(x,y,a+PI/2,scale,()=>{
  let k=i%5;
  let group=Math.floor(i/5);
  let width=12+k*1.35;
  let nose=18+group*1.5;
  let fire=8+sin(t*29+i)*2;
  let steel="#557294";
  let armor="#1a304d";
  if(power)glow(0,0,43,col,.6);
  glow(0,7,23,col,.35);

  let engines=[0];
  if(k===2||k===3||group>=3)engines=[-7,7];
  if(i===14||i===20||i===24)engines=[-9,0,9];
  for(let e of engines){
   poly([e-3,9,e+3,9,e,14+fire],
    col);
   poly([e-1.6,10,e+1.6,10,e,13+fire*.6],
    white);
   box(e-3,7,6,5,1,steel);
  }

  if(i===4||i===14||i===18||i===19||i===24){
   fade(.7,()=>{
    arc(0,0,18,t,-.7+t+T,col,1.4);
    arc(0,0,21,-t,-t+PI*1.25,col,.8);
   });
  }

  for(let side of [-1,1]){
   c.save();
   c.scale(side,1);
   if(group===0){
    poly([3,-9,width,10,width-2,15,3,8],
     armor,col,1);
    poly([5,-3,width-1,10,5,6],steel);
   }
   if(group===1){
    poly([4,-7,width+3,-14,width,1,
     width+3,12,4,8],armor,col,1);
    poly([6,0,width,-8,width-3,5],col);
   }
   if(group===2){
    poly([3,-10,width,-3,width+3,9,
     width-3,5,6,14,3,7],armor,col,1);
    poly([6,-6,width-2,-2,width,5],steel);
   }
   if(group===3){
    poly([5,-8,width,-14,width+2,-6,
     width,11,6,5],armor,col,1);
    poly([8,-7,width-1,-10,width-2,7],steel);
    circle(width-2,-3,2,col);
   }
   if(group===4){
    for(let j=0;j<3;j++){
     let yy=-11+j*6;
     poly([4,yy,width+5-j*2,yy-7,
      width+1-j*2,yy+1,5,yy+5],
      j===1?steel:armor,col,.9);
    }
   }
   if(["gun","laser","rocket"].includes(d.kind)){
    box(7,-10-k,3,15,1,steel);
    box(7,-12-k,3,4,1,col);
   }
   if(d.kind==="blade"){
    poly([8,5,width+3,-14,width,-1,9,9],
     col,white,.5);
   }
   if(d.kind==="lightning"){
    poly([7,-1,15,-12,12,-3,
     16,-4,8,8,10,0],col);
   }
   if(d.kind==="fire"){
    poly([7,5,19,-5,15,7,17,14],col);
   }
   if(d.kind==="ice"){
    poly([6,4,12,-15,16,3,12,9],
     "#a5e8ff",white,.7);
   }
   if(d.kind==="summon"){
    circle(14,0,4,dark);
    circle(14,0,4,col,1);
    circle(14,0,2,col);
   }
   c.restore();
  }

  let body=5+k*.8;
  poly([0,-nose,body,-5,body+1,8,
   0,13,-body-1,8,-body,-5],
   armor,col,1.2);
  poly([0,-nose+2,0,10,-body,6,
   -body+1,-4],steel);
  poly([0,-nose+2,body-1,-4,body,6,
   0,10],"#294769");

  poly([0,-13,4,-3,3,3,0,6,-3,3,-4,-3],
   "#07152a",col,1);
  poly([0,-10,2,-3,0,2,-2,-3],col);
  circle(0,-3,1.2,white);
  line(-3,8,3,8,col,1.5);

  if(i===9){
   line(-7,-8,7,7,"#ff5577",1);
   line(7,-8,-7,7,white,1);
  }
  if(i===12){
   poly([-5,-5,0,-2,5,-5,3,4,0,8,-3,4],
    "#e9edff");
   circle(-2,0,1.3,"#ff1958");
   circle(2,0,1.3,"#ff1958");
  }
  if(i===19){
   circle(0,0,6,"#02020a");
   circle(0,0,6,col,1.6);
  }
  if(i===24){
   circle(0,0,8,"#112035");
   txt("Ω",0,0,13,white);
   for(let j=0;j<5;j++){
    let q=t+j*T/5;
    circle(cos(q)*22,sin(q)*22,1.8,
     ["#ff6688","#ffee88","#66ffff",
      "#b18aff",white][j]);
   }
  }
 });
}

function sword(x,y,a,len,col,scythe=false){
 at(x,y,a,1,()=>{
  if(N.S.effects){
   for(let j=1;j<=5;j++){
    fade(.16*(1-j/6),()=>{
     arc(0,0,len-j*2,-.7+j*.06,0,col,4);
    });
   }
  }
  line(10,0,23,0,"#8aa1c4",4);
  line(19,-5,19,5,col,2.5);
  if(scythe){
   line(19,0,len-10,0,col,3);
   poly([len-14,-3,len+2,-14,
    len-2,3,len-17,12,len-8,1],
    col,white,1);
  }else{
   poly([20,-2.8,len-9,-2.1,len,0,
    len-9,2.1,20,2.8],col);
   line(21,0,len-2,0,white,1.7);
  }
  circle(19,0,2.3,white);
 });
}

function drone(x,y,a,col,size=1){
 at(x,y,a,size,()=>{
  poly([9,0,-5,-6,-2,0,-5,6],dark,col,1.4);
  circle(0,0,2.8,col);
  line(-4,0,-9,0,col,2);
 });
}

function bolt(x,y,X,Y,col,w,seed){
 let dx=X-x,dy=Y-y;
 let len=Math.hypot(dx,dy)||1;
 let count=clamp(Math.ceil(len/11),3,28);
 let pts=[];
 for(let j=0;j<=count;j++){
  let u=j/count;
  let b=j===0||j===count?0:
   sin(seed*13+j*17)*8;
  pts.push([x+dx*u-dy/len*b,y+dy*u+dx/len*b]);
 }
 for(let k=0;k<2;k++){
  c.beginPath();
  c.moveTo(x,y);
  for(let a of pts)c.lineTo(a[0],a[1]);
  c.strokeStyle=k?white:col;
  c.lineWidth=k?Math.max(.8,w*.36):w+1.5;
  c.stroke();
 }
 if(N.S.effects){
  for(let j=2;j<count;j+=4){
   let p=pts[j];
   line(p[0],p[1],
    p[0]+sin(j+seed)*15,
    p[1]+cos(j+seed)*15,col,1);
  }
 }
}

V.preview=function(canvas,i){
 if(!canvas||!N.ships[i])return;
 let old=c;
 c=canvas.getContext("2d");
 c.save();
 c.clearRect(0,0,canvas.width,canvas.height);
 c.lineCap="round";
 c.lineJoin="round";
 let x=canvas.width/2,y=canvas.height/2;
 let d=N.ships[i],col=d.color;
 glow(x,y,130,col,.26);
 fade(.29,()=>{
  circle(x,y,82,col,1);
  circle(x,y,94,col,1);
  line(x-180,y,x-105,y,col,1);
  line(x+105,y,x+180,y,col,1);
 });
 if(d.kind==="blade"){
  let n=i===21?4:i===11?1:2;
  for(let j=0;j<n;j++)
   sword(x,y,.25+j*T/n,88,col,i===12);
 }
 if(d.kind==="lightning"){
  bolt(x-45,y,x-140,y-40,col,3,i);
  bolt(x+45,y,x+140,y+30,col,3,i+4);
 }
 if(d.kind==="summon"){
  for(let j=0;j<4;j++){
   let q=.5+j*T/4;
   drone(x+cos(q)*105,y+sin(q)*65,
    -PI/2,col,1.8);
  }
 }
 if(d.kind==="pulse"||d.kind==="void"){
  circle(x,y,69,col,2);
  arc(x,y,105,.1,2.7,col,2);
 }
 ship(i,x,y,-PI/2,3.15);
 c.restore();
 c=old;
};

function menu(){
 let x=N.W/2,y=N.H*.245;
 let i=N.S.ship||0;
 let d=N.ships[i],col=d.color;
 y+=sin(t*1.7)*4;
 glow(x,y,132,col,.22);
 fade(.35,()=>{
  circle(x,y,76,col,.8);
  circle(x,y,91,col,.6);
  for(let j=0;j<6;j++){
   let a=t*.25+j*T/6;
   arc(x,y,83,a,a+.63,col,1.8);
   circle(x+cos(a)*92,y+sin(a)*92,2,col);
  }
 });
 if(d.kind==="blade"){
  let n=i===21?4:i===11?1:2;
  for(let j=0;j<n;j++)
   sword(x,y,t*1.6+j*T/n,80,col,i===12);
 }
 if(d.kind==="summon"){
  for(let j=0;j<3;j++){
   let a=t+j*T/3;
   drone(x+cos(a)*71,y+sin(a)*71,a,col,1.4);
  }
 }
 ship(i,x,y,-PI/2+sin(t*.7)*.09,2.35);
}

function enemy(e,p){
 let x=e.x,y=e.y,r=e.r;
 let col=e.flash>0?white:e.color;
 let a=Math.atan2(p.y-y,p.x-x);
 if(e.boss){
  boss(e,p);
 }else{
  at(x,y,a,r/12,()=>{
   switch(e.type){
    case 0:
     poly([13,0,-10,-10,-5,0,-10,10],dark,col,2);
     break;
    case 1:
     poly([15,0,-8,-8,-2,0,-8,8],col);
     line(-8,-7,-14,-7,col,2);
     line(-8,7,-14,7,col,2);
     break;
    case 2:
     shape(8,12,"#344259",col,PI/8);
     shape(6,8,dark,col);
     line(5,0,15,0,col,4);
     break;
    case 3:
     shape(4,12,dark,col);
     line(0,0,17,0,col,3);
     line(-6,-5,-8,-13,col,2);
     line(-6,5,-8,13,col,2);
     break;
    case 4:
     poly([13,-10,6,0,13,10,-6,7,-12,0,-6,-7],
      dark,col,2);
     circle(7,0,3,col);
     break;
    case 5:
     for(let i=0;i<8;i++){
      let q=i*T/8+t;
      line(0,0,cos(q)*14,sin(q)*14,col,2);
     }
     circle(0,0,9,dark);
     circle(0,0,9,col,2);
     circle(0,0,4+sin(t*10)*2,col);
     break;
    case 6:
     shape(6,11,dark,col);
     arc(0,0,15,-1.25,1.25,"#85eaff",3);
     break;
    case 7:
     poly([17,0,0,-10,-10,-6,-7,0,
      -10,6,0,10],dark,col,2);
     poly([17,0,3,-4,3,4],col);
     break;
    case 8:
     shape(6,12,dark,col,t*.3);
     for(let j=0;j<3;j++){
      let q=t+j*T/3;
      circle(cos(q)*8,sin(q)*8,3,col);
     }
     break;
    case 9:
     fade(.7,()=>{
      poly([13,0,0,-10,-12,-7,
       -6,0,-12,7,0,10],col);
     });
     arc(0,0,14,t,t+PI,col,1.2);
     break;
    case 10:
     shape(8,11,dark,col);
     line(-6,0,6,0,col,3);
     line(0,-6,0,6,col,3);
     break;
    default:
     poly([13,0,-7,-5,4,-12,-10,-9,
      -8,0,-10,9,4,12,-7,5],dark,col,1.5);
     line(1,-7,12,-7,col,2);
     line(1,7,12,7,col,2);
   }
   if(e.type!==10){
    circle(0,0,4,col);
    circle(1,0,1.7,white);
   }
  });
 }

 if(e.elite&&!e.boss){
  let q=t*1.8;
  arc(x,y,r+5,q,q+2.4,"#ffd86c",2);
  arc(x,y,r+5,q+PI,q+PI+2.4,"#ffd86c",2);
  txt("✦",x,y-r-12,12,"#ffe184");
 }
 if(e.frozen>0||e.slow>0){
  circle(x,y,r+3,"#83ecff",1.6);
 }
 if(e.stun>0){
  txt("✦",x,y-r-7,13,"#fff391");
 }
 if(e.burn>0)circle(x-r*.6,y-r*.6,3,"#ff7337");
 if(e.poison>0)circle(x+r*.6,y-r*.6,3,"#83ff75");

 if(!e.boss&&(e.hp<e.max||e.elite)){
  let w=Math.max(20,r*2);
  bar(x-w/2,y+r+6,w,3,e.hp/e.max,
   e.elite?"#ffd56f":"#ff557d");
 }
}

function boss(e,p){
 let x=e.x,y=e.y,r=e.r;
 let col=e.flash>0?white:e.color;
 let d=N.bosses[e.bossIndex]||N.getBoss(N.run.wave);
 let sec=d.secondary||"#ffe4ab";
 let phase=e.phase===2;
 let speed=phase?1.7:1;
 let a=t*speed;

 if(e.trail&&e.pattern==="serpent"){
  for(let i=e.trail.length-1;i>=0;i--){
   let z=e.trail[i];
   let rr=Math.max(5,r*(1-i*.035));
   circle(z.x,z.y,rr,dark);
   circle(z.x,z.y,rr,col,2);
   circle(z.x,z.y,rr*.5,sec,1);
  }
 }

 glow(x,y,r*2,col,phase?.5:.28);
 at(x,y,0,r/40,()=>{
  if(phase){
   for(let j=0;j<4;j++)
    arc(0,0,47,a+j*PI/2,a+j*PI/2+1,sec,2.5);
  }
  switch(e.pattern){
   case "guardian":
    shape(8,40,dark,col,PI/8);
    shape(8,31,"#203354",sec,a*.3);
    for(let j=0;j<8;j++){
     let q=j*T/8+a*.3;
     circle(cos(q)*32,sin(q)*32,5,col);
    }
    break;
   case "devourer":
    for(let j=0;j<7;j++){
     at(0,0,j*T/7+a*.4,1,()=>{
      poly([9,-7,36,-16,42,-3,24,8],
       "#24173e",col,2);
     });
    }
    circle(0,0,26,"#02020b");
    circle(0,0,24,sec,3);
    break;
   case "spider":
    for(let j=0;j<8;j++){
     at(0,0,j*T/8,1,()=>{
      let b=sin(t*5+j)*5;
      line(6,0,25,10+b,col,5);
      line(25,10+b,43,2+b,sec,3);
      line(43,2+b,46,-6+b,col,2);
     });
    }
    shape(8,26,dark,col);
    circle(-9,8,4,sec);
    circle(9,8,4,sec);
    break;
   case "twins":
    shape(3,45,dark,col,a*.6);
    shape(3,36,"#182947",sec,-a*.6);
    circle(0,0,23,col,2);
    break;
   case "queen":
    for(let j=0;j<6;j++){
     at(0,0,j*T/6+a*.3,1,()=>{
      poly([8,0,28,-15,42,0,28,15],
       "#291d44",col,1.8);
      circle(29,0,5,sec);
     });
    }
    shape(6,25,dark,sec);
    break;
   case "serpent":
    let q=Math.atan2(p.y-y,p.x-x);
    at(0,0,q,1,()=>{
     poly([45,0,20,-26,-20,-32,-37,0,
      -20,32,20,26],dark,col,2);
     poly([42,0,22,-9,22,9],sec);
     circle(13,-15,5,col);
     circle(13,15,5,col);
    });
    break;
   case "time":
    circle(0,0,40,dark);
    circle(0,0,40,col,3);
    circle(0,0,32,sec,1.5);
    for(let j=0;j<12;j++){
     let q=j*T/12;
     line(cos(q)*32,sin(q)*32,
      cos(q)*38,sin(q)*38,col,2);
    }
    line(0,0,cos(a)*28,sin(a)*28,sec,3);
    line(0,0,cos(-a*.4)*19,sin(-a*.4)*19,col,4);
    break;
   case "sun":
    for(let j=0;j<18;j++){
     let q=j*T/18+a*.3;
     let z=43+sin(j*11+t*4)*6;
     line(cos(q)*27,sin(q)*27,
      cos(q)*z,sin(q)*z,col,3);
    }
    circle(0,0,33,"#02020a");
    circle(0,0,34,col,4);
    arc(0,0,37,a,a+4,sec,2);
    break;
   case "titan":
    for(let s of [-1,1]){
     at(30*s,3,s*.15,1,()=>{
      poly([-12,-27,12,-22,16,20,
       2,31,-13,16],"#35435a",col,2);
      box(-7,-13,14,24,3,sec);
     });
    }
    shape(6,36,"#26334b",col,PI/6);
    shape(6,26,dark,sec,PI/6);
    break;
   default:
    for(let j=0;j<6;j++){
     at(0,0,j*T/6+a*.35,1,()=>{
      poly([10,0,33,-11,47,-4,
       32,3,26,16],dark,col,2);
      circle(31,-3,3,sec);
     });
    }
    shape(6,31,"#231538",sec,-a*.3);
    circle(0,0,25,col,2);
    break;
  }

  if(e.pattern!=="sun"){
   circle(0,0,15,dark);
   circle(0,0,13,col,2.5);
   circle(0,0,8+sin(t*4)*1.5,sec);
   circle(0,0,4,white);
  }
 });
}

function hazard(h){
 let col=h.color||"#ff496a";
 let r=h.r;
 let u=clamp(1-h.time/(h.maxTime||1),0,1);
 fade(.12+.15*u,()=>circle(h.x,h.y,r,col));
 circle(h.x,h.y,r,col,1.8);
 circle(h.x,h.y,r*(1-u),col,1);
 arc(h.x,h.y,r+3,-PI/2,-PI/2+T*u,col,3);
 if(h.kind==="mine"){
  circle(h.x,h.y,7,col);
  circle(h.x,h.y,3,white);
 }else if(h.kind==="gravity"){
  for(let j=0;j<3;j++)
   arc(h.x,h.y,r*(.3+j*.2),t*3+j,t*3+j+3,col,2);
 }else{
  txt("!",h.x,h.y,18,col);
 }
}

function hole(h){
 let col=h.ultimate?"#e99aff":"#9d68ff";
 let x=h.x,y=h.y,r=h.r;
 glow(x,y,r*1.4,col,.4);
 fade(.22,()=>circle(x,y,r,col));
 for(let j=0;j<4;j++){
  let a=t*(2+j*.3)+j*1.5;
  arc(x,y,r*(.42+j*.15),a,a+4.3,col,1+j*.5);
 }
 circle(x,y,r*.39,"#010108");
 circle(x,y,r*.41,"#e1b3ff",2);
 if(N.S.effects){
  for(let j=0;j<12;j++){
   let a=j*2.39+t*2;
   let k=r*(.45+((j*.13+t*.5)%1)*.55);
   circle(x+cos(a)*k,y+sin(a)*k,1.5,white);
  }
 }
}

function shot(s){
 let a=Math.atan2(s.vy,s.vx);
 let col=s.color||"#87eeff";
 let r=s.r||3;
 at(s.x,s.y,a,1,()=>{
  if(s.type==="rocket"){
   poly([-6,-3,4,-3,10,0,4,3,-6,3],
    "#e5ebfa",col,1);
   poly([-5,-2,-15-sin(t*30)*3,0,-5,2],
    "#ff973f");
   line(-4,0,4,0,col,2);
  }else if(s.type==="ice"){
   poly([r*2.5,0,0,-r,-r*2,0,0,r],
    col,white,.8);
  }else if(s.type==="slash"){
   arc(0,0,r*1.7,-1.1,1.1,col,4);
   arc(0,0,r*1.7,-1.1,1.1,white,1);
  }else{
   if(N.S.effects){
    fade(.35,()=>line(-15,0,0,0,col,r*1.6));
   }
   line(-5,0,2,0,col,r*1.7);
   circle(1,0,r*.65,white);
  }
 });
}

function hostile(s){
 let col=s.color||"#ff486d";
 let r=s.r||4;
 let a=Math.atan2(s.vy,s.vx);
 if(N.S.effects){
  fade(.45,()=>line(s.x,s.y,
   s.x-cos(a)*9,s.y-sin(a)*9,col,r*1.3));
 }
 circle(s.x,s.y,r+1,"#430e28");
 circle(s.x,s.y,r,col);
 circle(s.x,s.y,r*.45,"#ffefe9");
}

function drop(d){
 let x=d.x,y=d.y;
 if(d.type===1){
  circle(x,y,6,"#155c45");
  line(x-3,y,x+3,y,"#64ffad",2);
  line(x,y-3,x,y+3,"#64ffad",2);
 }else if(d.type===2){
  poly([x,y-6,x+5,y-1,x+2,y+5,
   x-4,y+3,x-5,y-2],"#ffce54","#fff1aa");
 }else{
  poly([x,y-5,x+3.5,y,x,y+5,x-3.5,y],
   "#47c7ff","#abf8ff",.7);
 }
}

function effect(f){
 let u=clamp(1-f.life/(f.maxLife||1),0,1);
 let col=f.color||white;
 let x=f.x,y=f.y;
 let seed=f.seed||0;
 fade(1-u,()=>{
  switch(f.type){
   case "ring":
    circle(x,y,f.r*(.1+.9*u),col,3.5-u*2);
    if(N.S.effects)
     circle(x,y,f.r*(.1+.8*u),col,1);
    break;
   case "burst":
    if(!N.S.effects)break;
    for(let j=0;j<Math.min(22,f.n||10);j++){
     let a=seed+j*2.4;
     let R=(13+Math.abs(sin(j*7+seed))*30)*u;
     line(x+cos(a)*R,y+sin(a)*R,
      x+cos(a)*(R+5),y+sin(a)*(R+5),
      j%3?col:white,2.5*(1-u)+.5);
    }
    if(u<.4)circle(x,y,8*(1-u),col);
    break;
   case "beam":
    if(N.S.effects){
     fade(.35,()=>line(x,y,f.x2,f.y2,
      col,(f.width||4)*2.5));
    }
    line(x,y,f.x2,f.y2,col,f.width||4);
    line(x,y,f.x2,f.y2,white,(f.width||4)*.32);
    break;
   case "lightning":
    bolt(x,y,f.x2,f.y2,col,f.width||2.5,seed);
    break;
   case "flame":
    at(x,y,f.angle,1,()=>{
     let r=f.range,w=f.width;
     let g=c.createRadialGradient(0,0,0,0,0,r);
     g.addColorStop(0,"#fff6b0");
     g.addColorStop(.35,"#ffb434");
     g.addColorStop(.75,col);
     g.addColorStop(1,"transparent");
     c.beginPath();
     c.moveTo(0,0);
     c.arc(0,0,r,-w,w);
     c.closePath();
     c.fillStyle=g;
     c.fill();
     if(N.S.effects){
      for(let j=0;j<9;j++){
       let q=sin(j*5+seed)*w;
       let R=r*(.5+.4*Math.abs(cos(j+seed)));
       line(0,0,cos(q)*R,sin(q)*R,
        j%2?"#ff7b25":"#ffe072",1.6);
      }
     }
    });
    break;
   case "text":
    if(N.S.damageNumbers){
     txt(f.value,x+sin(seed)*8,y-u*28-8,
      11+3*(1-u),col);
    }
    break;
  }
 });
}

function player(r){
 let p=r.p,i=N.S.ship;
 let d=N.ships[i],col=d.color;
 let x=p.x,y=p.y;
 let omega=p.kind==="omega"&&p.ultTime>0;
 if(p.timeAura>0){
  fade(.18,()=>{
   circle(x,y,p.timeAura,"#75bfff",1.5);
   arc(x,y,p.timeAura-4,t,t+2,"#b8eaff",2);
  });
 }
 if(p.ultTime>0){
  glow(x,y,64,col,.45);
  for(let j=0;j<3;j++)
   arc(x,y,28,t*3+j*T/3,t*3+j*T/3+1.4,col,2);
 }
 if(p.dashTime>0){
  let a=Math.atan2(p.dashY,p.dashX);
  for(let j=3;j>=1;j--){
   fade(.42/j,()=>ship(i,x-cos(a)*j*13,
    y-sin(a)*j*13,(p.face??p.dir),1));
  }
 }
 if(p.activeKind==="blade"||omega){
  let b=N.weapons.bladeData();
  let color=p.bladeFire?"#ff803e":
   p.bladeIce?"#70eaff":
   p.bladeVamp?"#ff4979":col;
  for(let j=0;j<b.count;j++){
   sword(x,y,p.bladeAngle+j*T/b.count,
    b.length,color,i===12);
  }
 }
 if(p.activeKind==="summon"||omega){
  for(let j=0;j<p.drones;j++){
   let a=p.droneAngle+j*T/p.drones;
   drone(x+cos(a)*50,y+sin(a)*50,a,col);
  }
 }
 let n=p.sat+(i===4&&p.ultTime>0?6:0);
 for(let j=0;j<n;j++){
  let a=p.satAngle+j*T/n;
  let X=x+cos(a)*53,Y=y+sin(a)*53;
  arc(x,y,53,a-.3,a,col,1.6);
  arc(X,Y,10,a-1.1,a+1.1,"#9ff6ff",3);
  for(let k=0;k<3;k++){const q=t*4+k*T/3;line(X,Y,X+cos(q)*7,Y+sin(q)*7,col,2);}
  circle(X,Y,2.5,white);
 }
 for(let z of r.allies){
  fade(z.type==="fleet"?.95:.58,()=>{
   ship(i,z.x,z.y,(p.face??p.dir),.7);
   if(z.type==="mirror"){
    let l=N.weapons.bladeData().length*.75;
    sword(z.x,z.y,p.bladeAngle,l,col);
    sword(z.x,z.y,p.bladeAngle+PI,l,col);
   }
  });
 }
 fade(p.inv>0?.7+.25*sin(t*35):1,()=>{
  ship(i,x,y,(p.face??p.dir),1,p.ultTime>0);
 });
 if(p.shield>0){
  circle(x,y,23,"#78deff",1.4);
  fade(.13,()=>circle(x,y,23,"#66cfff"));
 }
 if(p.inv>0){
  arc(x,y,25,t*4,t*4+4.6,white,1.6);
 }
 if(p.evolved){
  for(let j=0;j<3;j++){
   let a=t*2+j*T/3;
   circle(x+cos(a)*21,y+sin(a)*21,1.8,"#fff1a4");
  }
 }
}

function hud(r){
 let W=N.W,H=N.H,p=r.p;
 let top=Math.max(32,H*.065);
 let x=3,y=top;
 let w=276;
 let sec=N.getSector(r.wave);
 let ev=N.events[r.event];
 let hp=clamp(p.hp/p.max,0,1);
 if(hp<.28){
  let g=c.createRadialGradient(W/2,H/2,
   50,W/2,H/2,H*.66);
  g.addColorStop(0,"transparent");
  g.addColorStop(1,"#ff174b");
  fade(.19+.08*sin(t*6),()=>{
   c.fillStyle=g;
   c.fillRect(0,0,W,H);
  });
 }
 c.save();c.translate(x,y);c.scale(1.14,1.14);c.translate(-x,-y);
 box(x,y,w,82,16,"rgba(4,10,26,.82)");
 txt("ВОЛНА "+r.wave,x+12,y+14,13,white,"left",800);
 txt("УР. "+r.level,x+112,y+14,11,"#91dcff","left");
 txt("◆ "+N.fmt(r.gold),x+w-12,y+14,
  12,"#ffda79","right",700,85);

 bar(x+12,y+26,w-24,10,hp,
  hp<.3?"#ff4768":"#4fe9b0");
 txt(Math.ceil(p.hp)+" / "+Math.ceil(p.max),
  x+w/2,y+31,9,"#07192b");

 bar(x+12,y+41,w-24,5,r.xp/Math.max(1,r.need),
  "#769bff");
 txt("ЩИТ "+Math.ceil(p.shield||0),
  x+12,y+57,10,"#89dcff","left");
 txt("УБИТО "+r.kills,x+w-12,y+57,
  10,"#cddbf4","right");

 txt(sec.name,x+12,y+72,10,sec.accent,"left",600,130);
 if(r.event&&ev){
  txt(ev.name,x+w-12,y+72,9,ev.color,
   "right",700,120);
 }else{
  txt("NOVA⁵",x+w-12,y+72,10,"#8999bb","right");
 }
 c.restore();

 if(p.ultTime>0){
  box(12,y+88,135,24,10,"#0a1730df");
  txt("УЛЬТА  "+p.ultTime.toFixed(1)+" с",
   79,y+100,11,N.ships[N.S.ship].color);
 }
 if(p.kind==="omega"){
  box(12,H-110,150,26,10,"#0a1730dd");
  txt(N.classes[p.activeKind]||p.activeKind,
   87,H-97,11,"#d6faff","center",700,140);
 }

 let bosses=r.enemies.filter(e=>e.boss&&e.hp>0);
 if(bosses.length){
  let Y=y+119;
  let bw=Math.min(350,W-32);
  let X=(W-bw)/2;
  let d=N.getBoss(r.wave);
  box(X,Y-15,bw,29+bosses.length*14,
   12,"rgba(5,8,22,.88)");
  txt(d.name,W/2,Y-2,12,
   bosses.some(b=>b.phase===2)?"#ff708b":white,
   "center",800,bw-22);
  bosses.forEach((b,j)=>{
   let yy=Y+10+j*14;
   bar(X+10,yy,bw-55,7,b.hp/b.max,b.color);
   txt(b.phase===2?"II":"I",
    X+bw-23,yy+4,10,b.phase===2?"#ff5473":white);
  });
 }

 let joy=N.game.joy;
 if(joy&&joy.id!==null){
  fade(.8,()=>{
   circle(joy.x,joy.y,43,"#172d4c99");
   circle(joy.x,joy.y,43,"#bceaff",1.5);
   let X=joy.x+joy.dx*35,Y=joy.y+joy.dy*35;
   circle(X,Y,18,"#82dfff99");
   circle(X,Y,18,"#e2fbff",1.5);
  });
 }

 if(r.phase==="intro"||r.phase==="clear"){
  let intro=r.phase==="intro";
  let isBoss=r.wave%5===0;
  let title=intro?
   (isBoss?N.getBoss(r.wave).name:"ВОЛНА "+r.wave):
   "СЕКТОР ОЧИЩЕН";
  let color=intro?(isBoss?"#ff668b":sec.accent):
   "#69ffbf";
  let alpha=clamp(r.timer*2.3,0,1);
  fade(alpha,()=>{
   let X=W-14,Y=108;
   txt(title,X,Y,14,color,"right",900,W*.5);
   if(intro){
    txt(isBoss?"ОБНАРУЖЕН ТИТАН":sec.name,X,Y+17,10,white,"right");
    if(ev&&r.event)txt(ev.name,X,Y+32,10,ev.color,"right");
   }else{
    txt("◆ "+N.fmt(r.gold)+"  •  "+r.kills,X,Y+17,10,"#d7eeff","right");
   }
  });
 }
}

const enemyBase=enemy;
enemy=function(e,p){
 enemyBase(e,p);
 if(e.shieldHp>0){
  const col=e.shieldType==="magic"?"#c77dff":"#ffd166";
  circle(e.x,e.y,e.r+6,col,2.5);
  fade(.15,()=>circle(e.x,e.y,e.r+6,col));
 }
 if(e.melee){
  const a=Math.atan2(p.y-e.y,p.x-e.x)+(e.swing>.8?(e.swing-.95)*7:.7);
  c.save();c.translate(e.x,e.y);c.rotate(a);c.translate(e.r,0);
   c.beginPath();c.moveTo(8,-3.5);c.lineTo(27,-2.5);c.lineTo(34,0);c.lineTo(27,2.5);c.lineTo(8,3.5);c.closePath();c.fillStyle="#e6edf7";c.fill();c.strokeStyle="#4a5870";c.lineWidth=1;c.stroke();
   line(10,0,26,0,"#8fa0b8",1);line(7,-8,7,8,"#d9a93f",3.5);line(-1,0,7,0,"#7a4a28",4);circle(-2,0,2.8,"#d9a93f");
   c.restore();
 }
};

const playerBase=player;
player=function(r){
 const p=r.p,col=N.ships[N.S.ship].color;
 if(p.ultFx>0){
  const k=1-p.ultFx/1.4;
  fade(Math.min(1,p.ultFx),()=>{
   glow(p.x,p.y,90+k*200,col,.5);
   for(let j=0;j<3;j++)circle(p.x,p.y,20+((k+j/3)%1)*260,j===1?white:col,3);
   for(let j=0;j<16;j++){
    const a=j*T/16+t;
    line(p.x+cos(a)*40,p.y+sin(a)*40,p.x+cos(a)*(90+k*220),p.y+sin(a)*(90+k*220),j%2?col:white,2);
   }
  });
 }
 if(p.ultTime>0){
  for(let j=0;j<6;j++){
   const a=t*2+j*T/6,b=a+T/3;
   line(p.x+cos(a)*42,p.y+sin(a)*42,p.x+cos(b)*42,p.y+sin(b)*42,col,1.5);
   circle(p.x+cos(-a)*58,p.y+sin(-a)*58,2.5,white);
  }
 }
 playerBase(r);
};

V.draw=function(dt){
 c=N.ctx;
 if(!c||!N.S)return;
 t=N.time||0;
 let r=N.run;
 let active=r&&["game","pause","choice","evolution"]
  .includes(N.mode);

 c.save();
 c.globalAlpha=1;
 c.globalCompositeOperation="source-over";
 c.lineCap="round";
 c.lineJoin="round";

 background(active?r.wave:1);

 if(!active){
  menu();
  c.restore();
  return;
 }

 c.save();
 let shake=N.S.screenShake?N.game.shake||0:0;
 if(shake>0&&N.mode==="game"){
  c.translate((Math.random()-.5)*shake,
   (Math.random()-.5)*shake);
 }

 for(let z of r.zones){
  fade(.2,()=>circle(z.x,z.y,z.r,z.color||"#ff762c"));
  arc(z.x,z.y,z.r,t,t+4,z.color||"#ff8538",1.5);
 }

 for(let d of r.delayed){
  let color=d.type==="strike"?"#fff298":"#75faff";
  circle(d.x,d.y,d.radius,color,1);
  arc(d.x,d.y,d.radius+3,t*4,t*4+2.7,color,2);
 }

 for(let h of r.holes)hole(h);
 for(let h of r.hazards)hazard(h);
 for(let d of r.drops)drop(d);
 for(let e of r.enemies){
  if(e.hp>0)enemy(e,r.p);
 }

 for(let s of r.shots)shot(s);

 for(let f of N.weapons.fx){
  if(f.type!=="text")effect(f);
 }

 player(r);

 for(let s of r.hostile)hostile(s);

 if(N.S.damageNumbers){
  for(let f of N.weapons.fx){
   if(f.type==="text")effect(f);
  }
 }

 if(r.timeStop>0){
  fade(.14,()=>{
   c.fillStyle="#5eaaff";
   c.fillRect(0,0,N.W,N.H);
  });
  arc(r.p.x,r.p.y,65,t,t+5,"#c2f8ff",2);
 }

 c.restore();
 hud(r);
 c.restore();
};

V.ready=true;
})(window.NV);
