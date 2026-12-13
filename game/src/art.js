import {SCENE_W} from './config.js';
export function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
export function text(c,s,x,y,size=20,color='#fff',align='left',weight=700,font='system-ui,sans-serif'){
 c.fillStyle=color;c.font=`${weight} ${size}px ${font}`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}
export function drawFish(c,x,y,len,sp,angle=0,flip=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(flip,1);
 const h=len*.42;
 c.fillStyle=sp.fin;c.beginPath();c.moveTo(-len*.42,0);c.lineTo(-len*.72,-h*.75);c.quadraticCurveTo(-len*.6,0,-len*.72,h*.75);c.closePath();c.fill();
 const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,sp.color);g.addColorStop(1,sp.fin);
 c.fillStyle=g;c.beginPath();c.ellipse(0,0,len*.52,h*.55,0,0,Math.PI*2);c.fill();
 c.fillStyle=sp.fin;c.beginPath();c.ellipse(-len*.05,-h*.5,len*.22,h*.28,-.5,0,Math.PI*2);c.fill();
 c.beginPath();c.ellipse(len*.08,h*.28,len*.2,h*.22,.7,0,Math.PI*2);c.fill();
 c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;
 for(let i=-1;i<3;i++){c.beginPath();c.arc(len*(.02+i*.14),0,h*.42,-1.1,1.1);c.stroke();}
 c.fillStyle='#fff';c.beginPath();c.arc(len*.34,-h*.14,len*.075,0,7);c.fill();
 c.fillStyle='#17242e';c.beginPath();c.arc(len*.37,-h*.14,len*.04,0,7);c.fill();
 c.strokeStyle='rgba(20,30,40,.6)';c.beginPath();c.arc(len*.48,h*.08,len*.07,.4,2.2);c.stroke();
 c.restore();
}
export function drawScene(c,t){
 // dawn sky
 let g=c.createLinearGradient(0,0,0,430);g.addColorStop(0,'#2c4a72');g.addColorStop(.45,'#c96f6a');g.addColorStop(.78,'#f2b879');g.addColorStop(1,'#ffe3ae');
 c.fillStyle=g;c.fillRect(0,0,SCENE_W,430);
 // sun + glow
 g=c.createRadialGradient(640,352,10,640,352,190);g.addColorStop(0,'rgba(255,240,190,.95)');g.addColorStop(.25,'rgba(255,205,130,.55)');g.addColorStop(1,'rgba(255,205,130,0)');
 c.fillStyle=g;c.fillRect(430,140,420,300);
 c.fillStyle='#fff0bd';c.beginPath();c.arc(640,352,46,0,7);c.fill();
 // clouds
 c.fillStyle='rgba(255,214,190,.75)';
 for(const [x,y,s] of [[150,92,1],[430,64,.7],[735,110,.85],[300,150,.55]]){
   c.beginPath();c.ellipse(x+Math.sin(t*.1+x)*4,y,74*s,17*s,0,0,7);c.ellipse(x+42*s,y+7*s,54*s,13*s,0,0,7);c.fill();}
 // birds
 c.strokeStyle='rgba(35,45,70,.8)';c.lineWidth=2.4;
 for(let i=0;i<5;i++){const x=470+i*52+Math.sin(t+i)*3,y=118+((i*29)%46);c.beginPath();c.arc(x-9,y,9,3.4,5.9);c.arc(x+9,y,9,3.4,5.9);c.stroke();}
 // mountains
 c.fillStyle='#5b5f83';c.beginPath();c.moveTo(0,430);c.lineTo(120,270);c.lineTo(250,390);c.lineTo(380,240);c.lineTo(520,400);c.lineTo(660,285);c.lineTo(790,410);c.lineTo(880,330);c.lineTo(880,430);c.closePath();c.fill();
 c.fillStyle='rgba(255,220,190,.85)';
 for(const [x,y] of [[380,240],[120,270],[660,285]]){c.beginPath();c.moveTo(x-28,y+34);c.lineTo(x,y);c.lineTo(x+28,y+34);c.lineTo(x+10,y+26);c.lineTo(x,y+38);c.lineTo(x-12,y+25);c.closePath();c.fill();}
 c.fillStyle='#3d5a63';c.beginPath();c.moveTo(0,430);c.lineTo(180,345);c.lineTo(360,430);c.lineTo(560,355);c.lineTo(760,430);c.lineTo(880,375);c.lineTo(880,430);c.closePath();c.fill();
 // water
 g=c.createLinearGradient(0,420,0,720);g.addColorStop(0,'#e9a06b');g.addColorStop(.14,'#4f8b96');g.addColorStop(.55,'#276a7d');g.addColorStop(1,'#173f57');
 c.fillStyle=g;c.fillRect(0,420,SCENE_W,300);
 // sun path sparkles
 for(let i=0;i<46;i++){const y=432+i*6.1,w=26+((i*37)%90),x=640-w/2+Math.sin(t*2+i*1.7)*16;
  c.fillStyle=`rgba(255,226,160,${.5-i*.008})`;rr(c,x,y,w,3,2);c.fill();}
 // wave lines
 c.strokeStyle='rgba(220,245,245,.28)';c.lineWidth=2;
 for(let r=0;r<7;r++){c.beginPath();for(let x=0;x<=SCENE_W;x+=22){const y=455+r*38+Math.sin(x*.025+t*1.6+r)*3;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
 // underwater silhouettes
 c.globalAlpha=.28;
 const shadow={color:'#0d2f42',fin:'#0d2f42'};
 for(let i=0;i<4;i++){const x=330+((i*173+t*(14+i*5))%520),y=560+((i*53)%105);
   drawFish(c,x,y,64+i*14,shadow,Math.sin(t*2+i)*.08,1);}
 c.globalAlpha=1;
 // reeds right + lily
 c.strokeStyle='#2f6b4f';c.lineWidth=5;c.lineCap='round';
 for(let i=0;i<9;i++){const x=828+i*6;c.beginPath();c.moveTo(x,650);c.quadraticCurveTo(x+Math.sin(t+i)*5,540,x+((i%3)-1)*14,468+(i%4)*22);c.stroke();}
 c.fillStyle='#3f8a5f';
 for(const [x,y,r] of [[735,628,34],[790,672,26],[520,682,30]]){c.beginPath();c.ellipse(x,y,r,r*.34,0,0,7);c.fill();}
 c.fillStyle='#f2a7bb';c.beginPath();c.arc(735,618,9,0,7);c.arc(724,624,7,0,7);c.arc(746,624,7,0,7);c.fill();
}
export function drawDockAndAngler(c,t,rodTip,bend=0){
 // dock
 c.fillStyle='#6b4630';c.fillRect(0,520,250,18);
 c.fillStyle='#855a3a';for(let x=4;x<245;x+=34)c.fillRect(x,520,28,18);
 c.fillStyle='#4e3222';c.fillRect(28,538,16,105);c.fillRect(196,538,16,105);
 c.fillStyle='#7a5136';c.fillRect(18,486,58,38);c.strokeStyle='#4e3222';c.lineWidth=3;c.strokeRect(18,486,58,38);
 // bucket
 c.fillStyle='#c96f4a';c.beginPath();c.moveTo(96,492);c.lineTo(128,492);c.lineTo(123,524);c.lineTo(101,524);c.closePath();c.fill();
 c.fillStyle='#8fd0e8';c.beginPath();c.ellipse(112,493,16,4,0,0,7);c.fill();
 // angler (original simple character)
 const x=168,y=520,bob=Math.sin(t*2)*1.5;
 c.strokeStyle='#243447';c.lineWidth=13;c.lineCap='round';
 c.beginPath();c.moveTo(x,y-62+bob);c.lineTo(x-14,y-4);c.moveTo(x,y-62+bob);c.lineTo(x+20,y-4);c.stroke(); // legs
 c.fillStyle='#e07a4f';rr(c,x-20,y-128+bob,42,72,16);c.fill(); // coat
 c.fillStyle='#f2c49b';c.beginPath();c.arc(x+2,y-146+bob,21,0,7);c.fill(); // head
 c.fillStyle='#2f6b6a';c.beginPath();c.ellipse(x+2,y-162+bob,31,9,0,0,7);c.fill(); // hat brim
 c.beginPath();c.arc(x+2,y-163+bob,19,Math.PI,0);c.fill();
 c.fillStyle='#243447';c.beginPath();c.arc(x+12,y-146+bob,3,0,7);c.fill();
 c.strokeStyle='#e07a4f';c.lineWidth=12;
 c.beginPath();c.moveTo(x+12,y-112+bob);c.lineTo(x+52,y-88+bob);c.stroke(); // arm
 // rod: quadratic to tip, bend pulls tip down
 const hx=x+52,hy=y-88+bob;
 c.strokeStyle='#3a2a1c';c.lineWidth=5;c.beginPath();c.moveTo(hx-26,hy+16);
 c.quadraticCurveTo(hx+95,hy-92+bend*.4,rodTip.x,rodTip.y);c.stroke();
 c.fillStyle='#d9a441';c.beginPath();c.arc(hx+4,hy+8,9,0,7);c.fill();
 c.fillStyle='#243447';c.beginPath();c.arc(hx+4,hy+8,4,0,7);c.fill();
 return {x:hx,y:hy};
}
export function splash(c,x,y,t,scale=1){
 c.strokeStyle='rgba(235,250,255,.9)';c.lineWidth=3;
 for(let i=0;i<3;i++){c.beginPath();c.ellipse(x,y,(18+i*16+Math.sin(t*6+i)*3)*scale,(6+i*5)*scale,0,0,7);c.stroke();}
 c.fillStyle='rgba(235,250,255,.95)';
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;c.beginPath();c.arc(x+Math.cos(a)*26*scale,y-8-Math.abs(Math.sin(a+t))*22*scale,3.2,0,7);c.fill();}
}
