// === PvZ TC: Maker! — Clean Full Rebuild ===

/* ---------- Canvas ---------- */
const canvas=document.getElementById("game");
const ctx=canvas.getContext("2d");
function resize(){canvas.width=window.innerWidth;canvas.height=window.innerHeight;}
resize();window.addEventListener("resize",resize);

/* ---------- Globals ---------- */
let entities=[];let selectedType=null;
const SPRITE={w:64,h:80};

const PLANT_LIST=[
 "sunflower","peashooter","wallnut","solarpea",
 "blastchoy","bopchoy","spineapple","trumperine","bounceberry",
 "gunapple","pewberryPlant","morninggunny","devourbloom",
 "sourshot","pacseed","canopea"
];
const ZOMBIE_LIST=[
 "zombie","cone","bucket","imp","gargantuar",
 "escargantuar","zombotany","zomboss","zombie80s"
];

const isZombie=e=>ZOMBIE_LIST.includes(e.type);
const isPlant=e=>PLANT_LIST.includes(e.type);
const sameLane=(a,b)=>Math.abs(a.y-b.y)<40;
function collides(a,b,w=SPRITE.w,h=SPRITE.h){
 return(a.x-w/2<b.x+w/2&&a.x+w/2>b.x-w/2&&a.y-h/2<b.y+h/2&&a.y+h/2>b.y-h/2);
}

/* ---------- Swept Movement ---------- */
function sweepMove(e,dx,dy,getTargets,onHit,stepSize=8){
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/stepSize));
 const stepx=dx/steps,stepy=dy/steps;
 for(let i=0;i<steps;i++){
  e.x+=stepx;e.y+=stepy;
  for(const t of getTargets()){
    if(collides(e,t)){onHit(e,t);return true;}
  }
 }
 return false;
}

/* ---------- Assets ---------- */
function load(src,cb){const i=new Image();if(cb)i.onload=cb;i.src=src;return i;}
function rerenderSeeds(){renderSeeds();}
const imgs={
 bg:load("./background_tc.png"),
 pea:load("./proj_pea.png",rerenderSeeds),
 suna:load("./proj_sun.png",rerenderSeeds),
 zpea:load("./proj_zpea.png",rerenderSeeds),
 sun:load("./proj_sun.png",rerenderSeeds),
 hat:load("./proj_hat.png",rerenderSeeds),
 pewberry:load("./proj_pew.png",rerenderSeeds),
 petal:load("./proj_petal.png",rerenderSeeds),
 rollnut:load("./proj_rollnut.png",rerenderSeeds),
 boom:load("./boom.png"),
 seedGrass:load("./seed_grass.png",rerenderSeeds),
 seedWarped:load("./seed_warpedtime.png",rerenderSeeds),
 sunflower:load("./plants/sunflower.png",rerenderSeeds),
 peashooter:load("./plants/peashooter.png",rerenderSeeds),
 solarpea:load("./plants/solarpea.png",rerenderSeeds),
 wallnut:load("./plants/wallnut.png",rerenderSeeds),
 rollnut:load("./plants/rollnut.png",rerenderSeeds),
 blastchoy:load("./plants/blastchoy.png",rerenderSeeds),
 bopchoy:load("./plants/bopchoy.png",rerenderSeeds),
 spineapple:load("./plants/spineapple.png",rerenderSeeds),
 trumperine:load("./plants/trumperine.png",rerenderSeeds),
 bounceberry:load("./plants/bounceberry.png",rerenderSeeds),
 gunapple:load("./plants/gunapple.png",rerenderSeeds),
 pewberryPlant:load("./plants/pewberry.png",rerenderSeeds),
 morninggunny:load("./plants/morninggunny.png",rerenderSeeds),
 devourbloom:load("./plants/devourbloom.png",rerenderSeeds),
 sourshot:load("./plants/sourshot.png",rerenderSeeds),
 pacseed:load("./plants/pacseed.png",rerenderSeeds),
 canopea:load("./plants/canopea.png",rerenderSeeds),
 zombie:load("./zombies/zombie.png",rerenderSeeds),
 cone:load("./zombies/cone.png",rerenderSeeds),
 bucket:load("./zombies/bucket.png",rerenderSeeds),
 imp:load("./zombies/imp.png",rerenderSeeds),
 gargantuar:load("./zombies/gargantuar.png",rerenderSeeds),
 escargantuar:load("./zombies/escargantuar.png",rerenderSeeds),
 zombotany:load("./zombies/zombotany.png",rerenderSeeds),
 zomboss:load("./zombies/zomboss.png",rerenderSeeds),
 zombie80s:load("./zombies/zombie80s.png",rerenderSeeds)
};

/* ---------- Music ---------- */
const music=new Audio("./music.mp3");music.loop=true;let musicStarted=false;
async function startMusic(){if(musicStarted)return;try{await music.play();musicStarted=true;}catch{}}
["click","pointerdown","keydown","touchstart"].forEach(ev=>window.addEventListener(ev,startMusic));

/* ---------- Seedbank ---------- */
const seedbank=document.getElementById("seedbank");
function renderSeeds(){
 if(!seedbank)return; seedbank.innerHTML="";
 [...PLANT_LIST,...ZOMBIE_LIST,"delete"].forEach(type=>{
  const div=document.createElement("div");div.className="packet";div.onclick=()=>{selectedType=type;startMusic();};
  const c=document.createElement("canvas");c.width=80;c.height=80;const g=c.getContext("2d");
  let base=null;
  if(PLANT_LIST.includes(type)){base=(["sunflower","peashooter","wallnut"].includes(type))?imgs.seedGrass:imgs.seedWarped;}
  else if(ZOMBIE_LIST.includes(type)){base=(["zombie","cone","bucket"].includes(type))?imgs.seedGrass:imgs.seedWarped;}
  if(base&&base.complete)g.drawImage(base,0,0,80,80);
  if(imgs[type]&&imgs[type].complete)g.drawImage(imgs[type],16,16,48,48);
  if(type==="delete"){g.fillStyle="white";g.font="bold 20px Arial";g.fillText("DEL",20,45);}
  div.appendChild(c);seedbank.appendChild(div);
 });
}
renderSeeds();

/* ---------- Spawner ---------- */
function spawn(type,x,y,extra={}){
 const e={type,x,y,hp:100,t:0,vx:0,vy:0,digest:0,shots:0,dead:false,...extra};
 if(type==="cone")e.hp=250;
 if(type==="bucket")e.hp=600;
 if(type==="imp")e.hp=80;
 if(type==="gargantuar")e.hp=1500;
 if(type==="escargantuar")e.hp=1200;
 if(type==="wallnut")e.hp=500;
 if(type==="sun"){e.fall=50;e.life=5;}
 if(isZombie(e))e.knockVel=0;
 entities.push(e);
}

/* ---------- Input ---------- */
canvas.addEventListener("pointerdown",ev=>{
 const rect=canvas.getBoundingClientRect();const x=ev.clientX-rect.left,y=ev.clientY-rect.top;
 for(const s of entities.filter(en=>en.type==="sun")){if(collides({x,y},s)){s.dead=true;startMusic();return;}}
 startMusic();
 if(selectedType==="delete"){for(const en of entities)if(collides({x,y},en))en.dead=true;}
 else if(selectedType){spawn(selectedType,x,y);}
});

/* ---------- Update ---------- */
function update(dt){
 for(const e of entities){e.t+=dt;

  // === Plants ===
  if(e.type==="sunflower"&&e.t>5){spawn("sun",e.x,e.y-40);e.t=0;}
  if(e.type==="peashooter"&&e.t>2&&entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){spawn("pea",e.x,e.y,{vx:200});e.t=0;}
  if(e.type==="solarpea"&&e.t>2&&entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){spawn("suna",e.x,e.y,{vx:200});e.t=0;}
  if(e.type==="wallnut"){} // blocker only
  if(e.type==="rollnut"){const dx=250*dt;sweepMove(e,dx,0,()=>entities.filter(isZombie),(proj,z)=>{z.hp-=300;return"continue";});if(e.x>canvas.width)e.dead=true;}
  if(e.type==="blastchoy"&&e.t>1.5){for(const z of entities.filter(z=>isZombie(z)&&sameLane(z,e)&&Math.abs(z.x-e.x)<150))z.hp-=200;e.t=0;}
  if(e.type==="bopchoy"&&e.t>1){for(const z of entities.filter(z=>isZombie(z)&&sameLane(z,e)&&Math.abs(z.x-e.x)<50))z.hp-=120;e.t=0;}
  if(e.type==="spineapple"){for(const z of entities.filter(z=>isZombie(z)&&sameLane(z,e)&&Math.abs(z.x-e.x)<40))z.hp-=100*dt;}
  if(e.type==="trumperine"&&e.t>3&&entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){spawn("hat",e.x,e.y,{vx:180});e.t=0;}
  if(e.type==="bounceberry"&&e.t>5){for(const z of entities.filter(z=>isZombie(z)&&sameLane(z,e)&&Math.abs(z.x-e.x)<110))z.knockVel=400;e.t=0;}
  if(e.type==="gunapple"&&e.t>0.25&&e.shots<15&&entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){spawn("pea",e.x,e.y,{vx:220});e.shots++;e.t=0;if(e.shots>=15)e.cooldown=6;}
  if(e.cooldown){e.cooldown-=dt;if(e.cooldown<=0){e.cooldown=0;e.shots=0;}}
  if(e.type==="pewberryPlant"&&e.t>4&&entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){spawn("pewberry",e.x,e.y,{vx:120,vy:-200});spawn("pewberry",e.x,e.y,{vx:100,vy:-250});spawn("pewberry",e.x,e.y,{vx:140,vy:-300});e.t=0;}
  if(e.type==="morninggunny"&&e.t>6&&entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){for(let i=0;i<3;i++)spawn("petal",e.x,e.y,{vx:80-(i*40),vy:-110});e.t=0;}
  if(e.type==="devourbloom"&&e.t>6){const victims=entities.filter(z=>isZombie(z)&&sameLane(z,e)&&Math.abs(z.x-e.x)<100);if(victims.length){for(const z of victims)z.dead=true;e.dead=true;}}
  if(e.type==="pacseed"){if(e.digest>0)e.digest-=dt;else{const t=entities.find(z=>isZombie(z)&&sameLane(z,e)&&collides(z,e));if(t){t.dead=true;e.digest=5;}}}
  if(e.type==="sourshot"&&e.t>3){const t=entities.find(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x&&Math.abs(z.x-e.x)<120);if(t){t.knockVel=200;e.t=0;}}
  if(e.type==="canopea"&&e.t>2&&entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){spawn("pea",e.x,e.y,{vx:200});e.t=0;for(const z of entities.filter(z=>isZombie(z)&&sameLane(z,e)&&Math.abs(z.x-e.x)<80))z.knockVel=120;}

  if(e.type==="sun"){e.y+=(e.fall||50)*dt;e.life=(e.life??5)-dt;if(e.life<=0)e.dead=true;}

  // === Zombies ===
  if(e.type==="zombotany"&&e.t>2){const p=entities.find(p=>isPlant(p)&&sameLane(p,e)&&p.x<e.x);if(p){spawn("zpea",e.x,e.y,{vx:200});e.t=0;}}
  if(e.type==="zomboss"&&e.t>10){spawn("zombie",e.x-50,e.y);e.t=0;}

  // === Projectiles ===
  if(e.type==="pea"||e.type==="suna"){const dx=(e.vx||200)*dt;sweepMove(e,dx,0,()=>entities.filter(isZombie),(proj,z)=>{z.hp-=50;proj.dead=true;});if(e.x>canvas.width)e.dead=true;}
  if(e.type==="zpea"){const dx=-(e.vx||200)*dt;sweepMove(e,dx,0,()=>entities.filter(isPlant),(proj,p)=>{p.hp-=50;proj.dead=true;});if(e.x<0)e.dead=true;}
  if(e.type==="hat"){const dx=(e.vx||180)*dt;sweepMove(e,dx,0,()=>entities.filter(isZombie),(proj,z)=>{z.hp-=120;proj.dead=true;});if(e.x>canvas.width)e.dead=true;}
  if(e.type==="pewberry"||e.type==="petal"){e.vx=(e.vx||(e.type==="petal"?0:120));e.vy=(e.vy||(e.type==="petal"?-110:-200));e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=400*dt;const z=entities.find(zm=>isZombie(zm)&&collides(e,zm));if(z){spawn("boom",e.x,e.y);e.dead=true;}else if(e.y>canvas.height-50){spawn("boom",e.x,canvas.height-50);e.dead=true;}}
 }
 for(const e of entities){if(isZombie(e)){let speed=30;if(e.type==="cone")speed=28;if(e.type==="bucket")speed=25;if(e.type==="imp")speed=60;if(e.type==="gargantuar")speed=15;if(e.type==="escargantuar")speed=10;if(e.type==="zombie80s")speed=25;if(e.type==="zomboss")speed=20;if(e.knockVel&&e.knockVel>0){e.x+=e.knockVel*dt;e.knockVel-=800*dt;if(e.knockVel<0)e.knockVel=0;}else{const b=entities.find(p=>isPlant(p)&&sameLane(p,e)&&collides(p,e));if(b){b.hp-=20*dt;if(b.hp<=0)b.dead=true;}else{e.x-=speed*dt;}}if(e.type==="zombie80s"){e.y+=Math.sin(e.t*4)*20*dt;}if(e.hp<=0)e.dead=true;}}
 for(const boom of entities.filter(b=>b.type==="boom")){if(!boom.hit){for(const z of entities.filter(isZombie)){if(Math.hypot(z.x-boom.x,z.y-boom.y)<100)z.hp-=200;}boom.hit=true;}boom.t=(boom.t||0)+dt;if(boom.t>0.5)boom.dead=true;}
 entities=entities.filter(e=>!e.dead);
}

/* ---------- Draw ---------- */
function draw(){
 if(imgs.bg&&imgs.bg.complete)ctx.drawImage(imgs.bg,0,0,canvas.width,canvas.height);
 else{ctx.fillStyle="#2e7d32";ctx.fillRect(0,0,canvas.width,canvas.height);}
 for(const e of entities){
  const img=imgs[e.type];
  if(img&&img.complete)ctx.drawImage(img,e.x-SPRITE.w/2,e.y-SPRITE.h/2,SPRITE.w,SPRITE.h);
  else{ctx.fillStyle=(e.type==="boom")?"orange":"magenta";ctx.fillRect(e.x-16,e.y-16,32,32);}
 }
}

/* ---------- Loop ---------- */
let last=0;
function loop(ts){const dt=Math.min(0.033,(ts-last)/1000||0);last=ts;update(dt);draw();requestAnimationFrame(loop);}
requestAnimationFrame(loop);
