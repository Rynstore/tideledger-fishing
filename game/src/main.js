// Tideledger game loop: cast power, bite timing, tension reeling, the
// catch ledger and the between-cast shop all advance from here.
import {W,H,SCENE_W,SPECIES,RARITY_COLOR,pickSpecies} from './config.js';
import {drawScene,drawDockAndAngler,drawFish,splash,rr,text} from './art.js';
import {sfx,toggleMute} from './audio.js';

const cv=document.getElementById('game'),c=cv.getContext('2d');
const statusEl=document.getElementById('status');
const params=new URLSearchParams(location.search);
const shot=params.get('shot');
let seed=Number(params.get('seed')||Date.now()%100000);
const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};

const DAY=150;
let S;
function reset(){
 S={state:'title',t:0,day:DAY,coins:40,earned:0,score:0,casts:0,caught:0,log:[],
    rod:1,bait:1,power:0,powerDir:1,bobber:null,fish:null,wait:0,biteIn:0,biteWindow:0,
    tension:0,progress:0,surge:0,surgeIn:2,holding:false,msg:'',msgT:0,last:null,
    paused:false,help:false,shop:false,muted:false,shake:0,particles:[]};
}
reset();
function say(m){S.msg=m;S.msgT=3.2;statusEl.textContent=m;}
function fmtTime(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function rodTip(){const bend=S.state==='reeling'?S.tension*.55:0;
 return {x:352,y:318+bend+(S.state==='charging'?-S.power*.25:0)};}

function startDay(){const keep=S;reset();S.state='ready';say('Hold SPACE or mouse to charge your cast.');}
function cast(){
 const p=S.power/100,dist=300+p*500;
 S.bobber={x:dist,y:478+p*120,depth:p};S.casts++;S.state='flight';S.flight=0;
 S.from={...rodTip()};sfx.cast();
}
function landBobber(){S.state='waiting';S.biteIn=(2.2+rnd()*3.2)/(1+(S.bait-1)*.18);S.nibble=0;sfx.splash();burst(S.bobber.x,S.bobber.y,'#dff6ff',14);say('Bobber down. Watch for the bite…');}
function hook(){
 if(S.state==='waiting'){say('Too soon — you scared it off!');S.state='ready';S.bobber=null;return;}
 if(S.state!=='bite')return;
 const sp=pickSpecies(S.bobber.depth,S.bait-1,rnd);
 const kg=+(sp.min+rnd()*(sp.max-sp.min)).toFixed(1);
 const value=Math.round(sp.base*(0.65+kg/sp.max)*(0.9+rnd()*.35));
 S.fish={...sp,kg,value,x:S.bobber.x,y:S.bobber.y+26,angle:-.5};
 S.state='reeling';S.tension=28;S.progress=6;S.surge=0;S.surgeIn=1.4+rnd()*1.6;
 say(`Hooked a ${sp.name}! Reel, but ease off when it surges.`);sfx.bite();
}
function landFish(){
 const f=S.fish;S.caught++;S.coins+=f.value;S.earned+=f.value;S.score+=f.value+Math.round(f.kg*10);
 S.log.unshift(f);S.last=f;S.state='caught';S.bobber=null;sfx.catch();
 burst(430,360,'#ffe08a',30);say(`Caught ${f.name} — ${f.kg} kg, worth ${f.value} coins!`);
}
function loseFish(why){say(why);S.fish=null;S.bobber=null;S.state='ready';sfx.snap();}
function burst(x,y,color,n){for(let i=0;i<n;i++)S.particles.push({x,y,vx:(rnd()-.5)*260,vy:-rnd()*220-40,life:.7+rnd()*.5,color});}

const SHOP=[
 {key:'rod',name:'Sturdy Rod',desc:'+ reel speed, calmer tension',base:90},
 {key:'bait',name:'Glow Bait',desc:'rarer fish, faster bites',base:75},
 {key:'time',name:'Lantern Oil',desc:'+25 seconds of daylight',base:60},
];
function price(item){return item.key==='time'?item.base:Math.round(item.base*Math.pow(1.8,(S[item.key]-1)));}
function buy(i){const it=SHOP[i],p=price(it);
 if(S.coins<p){say('Not enough coins yet.');return;}
 if(it.key!=='time'&&S[it.key]>=5){say('Already at max level.');return;}
 S.coins-=p;if(it.key==='time')S.day+=25;else S[it.key]++;
 sfx.buy();say(`Bought ${it.name}.`);}

function press(){
 if(S.paused||S.help){S.paused=false;S.help=false;return;}
 if(S.state==='title'){startDay();return;}
 if(S.state==='end'){startDay();return;}
 if(S.state==='caught'){S.state='ready';S.fish=null;say('Cast again, or press B for the shop.');return;}
 if(S.shop)return;
 if(S.state==='ready'&&!S.holding){S.state='charging';S.power=0;S.powerDir=1;}
 else if(S.state==='waiting'||S.state==='bite')hook();
 S.holding=true;
}
function release(){
 S.holding=false;
 if(S.state==='charging')cast();
}
addEventListener('keydown',e=>{
 if(e.repeat)return;const k=e.key.toLowerCase();
 if(k===' '){e.preventDefault();press();}
 else if(k==='p'||k==='escape'){if(S.shop)S.shop=false;else S.paused=!S.paused;}
 else if(k==='h')S.help=!S.help;
 else if(k==='m')S.muted=toggleMute();
 else if(k==='r')startDay();
 else if(k==='b'&&(S.state==='ready'||S.state==='caught'))S.shop=!S.shop;
 else if(S.shop&&['1','2','3'].includes(k))buy(Number(k)-1);
 else if(k==='enter')press();
});
addEventListener('keyup',e=>{if(e.key===' ')release();});
function toGame(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
cv.addEventListener('pointerdown',e=>{const p=toGame(e);
 if(S.shop){SHOP.forEach((it,i)=>{const y=252+i*104;if(p.x>330&&p.x<770&&p.y>y&&p.y<y+88)buy(i);});
   if(p.x>330&&p.x<770&&p.y>574&&p.y<622)S.shop=false;return;}
 if(S.state==='ready'&&p.x>SCENE_W){ // shop buttons in ledger
   SHOP.forEach((it,i)=>{const y=560+i*48;if(p.x>902&&p.x<1258&&p.y>y&&p.y<y+40)buy(i);});return;}
 press();});
addEventListener('pointerup',release);

function update(dt){
 if(S.paused||S.help)return;
 S.t+=dt;if(S.msgT>0)S.msgT-=dt;if(S.shake>0)S.shake-=dt*3;
 S.particles=S.particles.filter(p=>(p.life-=dt)>0);
 for(const p of S.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=520*dt;}
 if(['ready','charging','flight','waiting','bite','reeling','caught'].includes(S.state)&&!S.shop){
   S.day-=dt;
   if(S.day<=0){S.day=0;S.state='end';S.fish=null;S.bobber=null;say('The sun is up. Day over!');}
 }
 if(S.state==='charging'){S.power+=S.powerDir*dt*95;if(S.power>=100){S.power=100;S.powerDir=-1;}if(S.power<=0){S.power=0;S.powerDir=1;}}
 if(S.state==='flight'){S.flight+=dt*1.7;if(S.flight>=1)landBobber();}
 if(S.state==='waiting'){S.biteIn-=dt;S.nibble=Math.max(0,S.nibble-dt);
   if(S.biteIn<.7&&rnd()<dt*3)S.nibble=.25;
   if(S.biteIn<=0){S.state='bite';S.biteWindow=.95;sfx.bite();burst(S.bobber.x,S.bobber.y,'#ffffff',18);say('BITE! Press SPACE / click NOW!');}}
 if(S.state==='bite'){S.biteWindow-=dt;if(S.biteWindow<=0)loseFish('It slipped the hook… cast again.');}
 if(S.state==='reeling'&&S.fish){
   S.surgeIn-=dt;
   if(S.surgeIn<=0){S.surge=.85+rnd()*.5;S.surgeIn=1.8+rnd()*2.2;}
   if(S.surge>0)S.surge-=dt;
   const str=S.fish.strength,rodHelp=1+(S.rod-1)*.22;
   if(S.holding){S.progress+=dt*(15*rodHelp)/str;S.tension+=dt*(S.surge>0?46:19)*str/rodHelp;}
   else{S.progress-=dt*3.2;S.tension-=dt*34;}
   S.tension=Math.max(0,S.tension);S.progress=Math.max(0,S.progress);
   const k=S.progress/100;
   S.fish.x=S.bobber.x+(400-S.bobber.x)*k+Math.sin(S.t*7)*14*(S.surge>0?2:1);
   S.fish.y=S.bobber.y+30-Math.sin(k*Math.PI)*150+Math.sin(S.t*9)*8;
   S.fish.angle=-.6+Math.sin(S.t*6)*.35;
   if(S.tension>=100){S.shake=1;loseFish('Line snapped! Ease off during a surge.');}
   else if(S.progress>=100)landFish();
   else if(S.progress<=0&&S.t>1&&!S.holding&&S.day>0&&rnd()<dt*.12)loseFish('It shook free and swam away.');
 }
}

// ---------- drawing ----------
function panel(x,y,w,h,fill='rgba(18,32,46,.92)'){c.fillStyle=fill;rr(c,x,y,w,h,16);c.fill();c.strokeStyle='rgba(255,224,170,.35)';c.lineWidth=2;c.stroke();}
function bar(x,y,w,h,frac,color,label){
 c.fillStyle='rgba(0,0,0,.45)';rr(c,x,y,w,h,h/2);c.fill();
 c.fillStyle=color;if(frac>0){rr(c,x,y,Math.max(h,w*Math.min(1,frac)),h,h/2);c.fill();}
 if(label)text(c,label,x+w/2,y+h/2+1,15,'#fff','center',800);
}
function drawLedger(){
 c.fillStyle='#16283a';c.fillRect(SCENE_W,0,W-SCENE_W,H);
 c.fillStyle='#1d354c';c.fillRect(SCENE_W,0,6,H);
 text(c,'TIDELEDGER',902,42,30,'#ffe3ae','left',900,'Georgia,serif');
 text(c,'dawn lagoon · one day, one ledger',902,72,15,'#a9c4d4');
 // stats
 const stats=[['☀ Daylight',fmtTime(S.day)],['◉ Coins',S.coins],['★ Score',S.score],['🐟 Caught',S.caught+' / '+S.casts+' casts']];
 stats.forEach(([k,v],i)=>{const x=902+(i%2)*182,y=98+Math.floor(i/2)*64;
   panel(x,y,174,54,'rgba(255,255,255,.06)');text(c,k,x+12,y+17,13,'#a9c4d4');text(c,''+v,x+12,y+39,21,'#fff');});
 text(c,"TODAY'S CATCH LOG",902,246,16,'#ffe3ae','left',900);
 text(c,'day worth: '+S.earned+' coins',1258,246,15,'#8fd0a9','right',800);
 if(!S.log.length)text(c,'No fish yet — the ledger is waiting.',902,282,16,'#7e97a8');
 S.log.slice(0,6).forEach((f,i)=>{const y=268+i*46;
   panel(902,y,356,40,'rgba(255,255,255,.05)');
   drawFish(c,938,y+20,44,f,0,1);
   text(c,f.name,972,y+14,16,'#fff');text(c,f.rarity+' · '+f.kg+' kg',972,y+30,12,RARITY_COLOR[f.rarity]);
   text(c,'+'+f.value+' ◉',1246,y+20,17,'#ffd23f','right',900);});
 // shop mini
 text(c,'SHOP  (B for full shop · keys 1-3)',902,540,15,'#ffe3ae','left',900);
 SHOP.forEach((it,i)=>{const y=560+i*48,p=price(it),afford=S.coins>=p;
   panel(902,y,356,40,afford?'rgba(224,122,79,.28)':'rgba(255,255,255,.05)');
   const lvl=it.key==='time'?'':` Lv.${S[it.key]}`;
   text(c,`${i+1}. ${it.name}${lvl}`,916,y+20,16,afford?'#fff':'#8aa2b2');
   text(c,p+' ◉',1246,y+20,16,afford?'#ffd23f':'#8aa2b2','right',900);});
}
function drawHUD(){
 panel(18,16,470,58);
 text(c,'☀ '+fmtTime(S.day),38,45,26,S.day<20?'#ff9d8a':'#ffe3ae','left',900);
 text(c,'◉ '+S.coins,180,45,24,'#ffd23f','left',900);
 text(c,'🐟 '+S.caught+' caught',300,45,20,'#dff3ff','left',800);
 text(c,'Rod Lv.'+S.rod+' · Bait Lv.'+S.bait,18,96,15,'rgba(255,255,255,.85)','left',700);
 if(S.msgT>0){panel(140,648,600,48,'rgba(18,32,46,.88)');text(c,S.msg,440,672,19,'#fff','center',700);}
 text(c,'SPACE/click: cast · hook · reel   B shop   H help   P pause   R restart',18,706,14,'rgba(255,255,255,.75)');
}
function draw(){
 c.save();if(S.shake>0)c.translate((rnd()-.5)*10*S.shake,(rnd()-.5)*8*S.shake);
 drawScene(c,S.t);
 const tip=rodTip();
 // line + bobber/fish
 let lineEnd=null;
 if(S.state==='flight'){const k=S.flight,x=S.from.x+(S.bobber.x-S.from.x)*k,
   y=S.from.y+(S.bobber.y-S.from.y)*k-Math.sin(k*Math.PI)*190;lineEnd={x,y};}
 else if(S.bobber&&(S.state==='waiting'||S.state==='bite')){
   const dip=S.state==='bite'?10:(S.nibble>0?5:Math.sin(S.t*3)*3);
   lineEnd={x:S.bobber.x,y:S.bobber.y+dip};
   if(S.state==='bite')splash(c,S.bobber.x,S.bobber.y,S.t,1.25);
   else if(S.nibble>0)splash(c,S.bobber.x,S.bobber.y,S.t,.55);
 }
 else if(S.fish&&(S.state==='reeling'||S.state==='caught')){
   lineEnd={x:S.fish.x+S.fish.kg*4,y:S.fish.y-8};
   if(S.state==='reeling'&&S.fish.y>430)splash(c,S.fish.x,478,S.t,1);
 }
 if(lineEnd){c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.beginPath();c.moveTo(tip.x,tip.y);
   c.quadraticCurveTo((tip.x+lineEnd.x)/2,Math.min(tip.y,lineEnd.y)-30,lineEnd.x,lineEnd.y);c.stroke();}
 drawDockAndAngler(c,S.t,tip,S.state==='reeling'?S.tension:0);
 if(lineEnd&&(S.state==='flight'||S.state==='waiting'||S.state==='bite')){
   c.fillStyle='#e84f4f';c.beginPath();c.arc(lineEnd.x,lineEnd.y,10,Math.PI,0);c.fill();
   c.fillStyle='#fff8ec';c.beginPath();c.arc(lineEnd.x,lineEnd.y,10,0,Math.PI);c.fill();
   c.fillStyle='#243447';c.fillRect(lineEnd.x-2,lineEnd.y-20,4,12);}
 if(S.fish&&(S.state==='reeling'||S.state==='caught')){
   const len=90+S.fish.kg*13;
   drawFish(c,S.fish.x,S.fish.y,len,S.fish,S.fish.angle,-1);
   if(S.state==='reeling')text(c,S.fish.name+' · '+S.fish.kg+' kg',S.fish.x,S.fish.y-64,20,'#fff','center',900);
 }
 for(const p of S.particles){c.globalAlpha=Math.max(0,p.life);c.fillStyle=p.color;c.beginPath();c.arc(p.x,p.y,4,0,7);c.fill();}
 c.globalAlpha=1;
 drawHUD();drawLedger();

 if(S.state==='charging'){
   panel(290,560,320,74);text(c,'CAST POWER',450,582,16,'#ffe3ae','center',900);
   bar(316,598,268,20,S.power/100,S.power>82?'#ff7d5c':'#ffd23f',Math.round(S.power)+'%');
   text(c,'release to cast — farther = rarer',450,650,14,'#cfe3ee','center',600);
 }
 if(S.state==='ready'&&!S.shop){
   panel(300,566,300,54);text(c,'Hold SPACE / mouse to cast',450,593,20,'#fff','center',800);
 }
 if(S.state==='bite'){
   c.fillStyle='#e84f4f';rr(c,368,150,164,64,16);c.fill();
   text(c,'BITE!',450,176,36,'#fff','center',900);text(c,'hook it NOW!',450,202,16,'#ffe3ae','center',800);
   bar(368,224,164,12,S.biteWindow/.95,'#ffd23f');
 }
 if(S.state==='reeling'){
   panel(262,104,380,104);
   text(c,S.surge>0?'⚠ IT SURGES — EASE OFF!':'Hold to reel · release to ease tension',452,128,18,S.surge>0?'#ff9d8a':'#fff','center',900);
   text(c,'Reel',292,158,14,'#a9c4d4');bar(356,148,254,18,S.progress/100,'#5ec98a',Math.round(S.progress)+'%');
   text(c,'Tension',292,188,14,'#a9c4d4');bar(356,178,254,18,S.tension/100,S.tension>75?'#e84f4f':S.tension>50?'#f2a65a':'#ffd23f',Math.round(S.tension)+'%');
 }
 if(S.state==='caught'&&S.last){
   const f=S.last;panel(250,150,400,210,'rgba(18,32,46,.95)');
   text(c,'★ CAUGHT! ★',450,186,30,'#ffd23f','center',900);
   drawFish(c,450,248,150,f,-.15,-1);
   text(c,f.name,450,302,27,'#fff','center',900);
   text(c,`${f.rarity} · ${f.kg} kg · +${f.value} coins`,450,330,18,RARITY_COLOR[f.rarity],'center',800);
   text(c,'SPACE / click to continue · B shop',450,352,15,'#cfe3ee','center',600);
 }
 if(S.shop){
   c.fillStyle='rgba(10,20,32,.72)';c.fillRect(0,0,SCENE_W,H);
   panel(300,120,500,520,'rgba(20,38,56,.98)');
   text(c,'LAGOON SHOP',550,162,34,'#ffe3ae','center',900,'Georgia,serif');
   text(c,'Spend the day\'s catch · you have ◉ '+S.coins,550,196,17,'#cfe3ee','center',700);
   SHOP.forEach((it,i)=>{const y=252+i*104,p=price(it),afford=S.coins>=p;
     panel(330,y,440,88,afford?'rgba(224,122,79,.25)':'rgba(255,255,255,.05)');
     text(c,`${i+1}. ${it.name}${it.key==='time'?'':'  Lv.'+S[it.key]+' → '+(S[it.key]+1)}`,352,y+28,22,'#fff');
     text(c,it.desc,352,y+58,16,'#a9c4d4');
     text(c,p+' ◉',748,y+44,24,afford?'#ffd23f':'#8aa2b2','right',900);});
   panel(330,574,440,48,'rgba(255,255,255,.08)');text(c,'Close shop (B / Esc)',550,598,19,'#fff','center',800);
 }
 if(S.state==='title'){
   c.fillStyle='rgba(12,24,40,.45)';c.fillRect(0,0,SCENE_W,H);
   panel(150,120,580,430,'rgba(16,34,52,.94)');
   text(c,'TIDELEDGER',440,190,58,'#ffe3ae','center',900,'Georgia,serif');
   text(c,'dawn lagoon fishing',440,232,24,'#8fd0e8','center',700,'Georgia,serif');
   drawFish(c,440,300,170,SPECIES[4],-.12,-1);
   const lines=['One sunrise. One rod. One ledger to fill.','Hold & release to cast farther for rarer fish.','Hook the instant it bites, then reel —','but ease off when it surges or the line snaps.','Sell each catch, upgrade rod & bait, beat the day.'];
   lines.forEach((l,i)=>text(c,l,440,372+i*30,19,'#eaf4fa','center',600));
   c.fillStyle='#e07a4f';rr(c,320,522,240,0,1);c.fill();
   panel(315,508,250,0); // noop keep layout
   text(c,'▶  SPACE / click to start the day',440,530,22,'#ffd23f','center',900);
 }
 if(S.state==='end'){
   c.fillStyle='rgba(12,24,40,.55)';c.fillRect(0,0,SCENE_W,H);
   panel(190,110,500,470,'rgba(16,34,52,.96)');
   text(c,'☀ DAY OVER',440,168,42,'#ffe3ae','center',900,'Georgia,serif');
   const best=S.log.slice().sort((a,b)=>b.value-a.value)[0];
   const rows=[['Fish caught',S.caught+' of '+S.casts+' casts'],['Day\'s worth',S.earned+' coins'],
     ['Coins in purse','◉ '+S.coins],['Final score','★ '+S.score],
     ['Best catch',best?`${best.name} · ${best.kg} kg · ${best.value}◉`:'—'],
     ['Grade',S.score>=900?'S — Lagoon Legend':S.score>=550?'A — Dawn Master':S.score>=300?'B — Steady Angler':S.score>=120?'C — Getting Wet':'D — The fish thank you']];
   rows.forEach(([k,v],i)=>{text(c,k,250,228+i*48,19,'#a9c4d4');text(c,''+v,630,228+i*48,20,'#fff','right',900);});
   text(c,'SPACE / click / R — fish another dawn',440,540,21,'#ffd23f','center',900);
 }
 if(S.paused||S.help){
   c.fillStyle='rgba(10,20,32,.78)';c.fillRect(0,0,W,H);
   panel(340,130,600,440,'rgba(16,34,52,.98)');
   text(c,S.help?'HOW TO FISH':'PAUSED',640,182,38,'#ffe3ae','center',900,'Georgia,serif');
   const lines=['Hold SPACE / mouse — charge cast power','Release — cast (farther water, rarer fish)','BITE! — press instantly to hook','Hold to reel, release when it surges','Tension at 100% snaps the line','B — shop between casts (rod / bait / lantern)','P pause · H help · M mute · R restart','Fill the ledger before daylight runs out!'];
   lines.forEach((l,i)=>text(c,l,640,238+i*38,20,'#eaf4fa','center',600));
   text(c,'press SPACE / click to return',640,548,17,'#ffd23f','center',800);
 }
 c.restore();
}

// deterministic screenshot scenes (?shot=1..4)
function setupShot(n){
 reset();S.t=2.4;S.day=96;S.coins=214;S.earned=502;S.score=628;S.casts=7;S.caught=5;S.rod=2;S.bait=2;
 S.log=[{...SPECIES[3],kg:3.1,value:132},{...SPECIES[2],kg:2.4,value:74},{...SPECIES[1],kg:1.6,value:42},
        {...SPECIES[4],kg:4.2,value:238},{...SPECIES[0],kg:.6,value:16}];
 S.msgT=0;
 if(n===1){S.state='reeling';S.bobber={x:660,y:540,depth:.8};
   S.fish={...SPECIES[4],kg:4.8,value:265,x:585,y:392,angle:-.55};
   S.progress=62;S.tension=58;S.surge=0;say('Moon Koi on the line — hold to reel, ease off on the surge!');}
 if(n===2){S.state='charging';S.power=74;say('Release to cast into the deep gold water…');}
 if(n===3){S.state='bite';S.bobber={x:640,y:520,depth:.65};S.biteWindow=.8;}
 if(n===4){S.state='ready';S.shop=true;}
}
if(shot){setupShot(Number(shot));draw();}
else{
 let last=performance.now();
 function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);draw();requestAnimationFrame(frame);}
 requestAnimationFrame(frame);
}
