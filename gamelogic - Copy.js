// === PvZ TC: Maker! Complete Game Logic ===

const canvas = document.getElementById("game");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
const ctx = canvas.getContext("2d");

let entities = [];
let selectedType = null;

// === image loader ===
function load(src){ const i=new Image(); i.src=src; return i; }

const imgs = {
  bg: load("./background_tc.png"),

  // projectiles
  pea: load("./proj_pea.png"),
  sun: load("./proj_sun.png"),
  hat: load("./proj_hat.png"),
  petal: load("./proj_petal.png"),
  pewberry: load("./proj_pew.png"),
  potato: load("./proj_potato.png"),
  rollnut: load("./proj_rollnut.png"),
  boom: load("./boom.png"),

  // seed packet backgrounds
  seedGrass: load("./seed_grass.png"),
  seedWarped: load("./seed_warpedtime.png"),

  // plants
  sunflower: load("./plants/sunflower.png"),
  peashooter: load("./plants/peashooter.png"),
  wallnut: load("./plants/wallnut.png"),
  trumperine: load("./plants/trumperine.png"),
  bounceberry: load("./plants/bounceberry.png"),
  gunapple: load("./plants/gunapple.png"),
  pewberryPlant: load("./plants/pewberry.png"),
  spineapple: load("./plants/spineapple.png"),
  morninggunny: load("./plants/morninggunny.png"),
  solarpea: load("./plants/solarpea.png"),
  blastchoy: load("./plants/blastchoy.png"),
  bopchoy: load("./plants/bopchoy.png"),
  devourbloom: load("./plants/devourbloom.png"),
  sourshot: load("./plants/sourshot.png"),
  pacseed: load("./plants/pacseed.png"),
  canopea: load("./plants/canopea.png"),

  // zombies
  zombie: load("./zombies/zombie.png"),
  cone: load("./zombies/cone.png"),
  bucket: load("./zombies/bucket.png"),
  imp: load("./zombies/imp.png"),
  gargantuar: load("./zombies/gargantuar.png"),
  zombotany: load("./zombies/zombotany.png"),
  escargantuar: load("./zombies/escargantuar.png"),
  zombie80s: load("./zombies/zombie80s.png"),
  zomboss: load("./zombies/zomboss.png"),
};

// === codename lists ===
const plants = [
  "sunflower","peashooter","wallnut","trumperine","bounceberry","gunapple",
  "pewberryPlant","spineapple","morninggunny","solarpea","blastchoy","bopchoy",
  "devourbloom","sourshot","pacseed","canopea"
];
const zombies = [
  "zombie","cone","bucket","imp","gargantuar","zombotany",
  "escargantuar","zombie80s","zomboss"
];

// === seedbank render ===
const seedbank = document.getElementById("seedbank");
function renderSeeds(){
  seedbank.innerHTML="";
  [...plants, ...zombies, "delete"].forEach(type=>{
    const div=document.createElement("div");
    div.className="packet";
    div.onclick=()=>{ selectedType=type; };

    const c=document.createElement("canvas");
    c.width=80; c.height=80;
    const g=c.getContext("2d");

    function drawPacket(){
      g.clearRect(0,0,80,80);

      let base;
      if(plants.includes(type)){
        base=(["sunflower","peashooter","wallnut"].includes(type))
          ? imgs.seedGrass : imgs.seedWarped;
      } else if(zombies.includes(type)){
        base=(["zombie","cone","bucket"].includes(type))
          ? imgs.seedGrass : imgs.seedWarped;
      }

      if(base && base.complete) g.drawImage(base,0,0,80,80);
      if(imgs[type] && imgs[type].complete) g.drawImage(imgs[type],16,16,48,48);

      if(type==="delete"){
        g.fillStyle="white";
        g.font="bold 20px Arial";
        g.fillText("DEL",20,45);
      }
    }

    // bind load events
    if(imgs[type]) imgs[type].onload=drawPacket;
    if(imgs.seedGrass) imgs.seedGrass.onload=drawPacket;
    if(imgs.seedWarped) imgs.seedWarped.onload=drawPacket;
    drawPacket();

    div.appendChild(c);
    seedbank.appendChild(div);
  });
}
renderSeeds();

// === spawn ===
function spawn(type,x,y,extra={}){
  const e={type,x,y,hp:100,t:0,vy:0,vx:0,dead:false,...extra};
  if(type==="cone") e.hp=250;
  if(type==="bucket") e.hp=600;
  if(type==="imp") e.hp=80;
  if(type==="gargantuar") e.hp=1500;
  if(type==="escargantuar") e.hp=1200;
  if(type==="wallnut") e.hp=500;
  if(type==="pacseed") e.digest=0;
  if(type==="gunapple") e.shots=0;
  entities.push(e);
}

// === mouse placement ===
canvas.addEventListener("click", e=>{
  const rect=canvas.getBoundingClientRect();
  const x=e.clientX-rect.left, y=e.clientY-rect.top;
  if(selectedType==="delete"){
    for(const en of entities){
      if(Math.abs(en.x-x)<32&&Math.abs(en.y-y)<32) en.dead=true;
    }
  } else if(selectedType) spawn(selectedType,x,y);
});

// === helpers ===
function isZombie(e){ return zombies.includes(e.type); }
function isPlant(e){ return plants.includes(e.type); }
function sameLane(a,b){ return Math.abs(a.y-b.y)<40; }

// === update loop ===
function update(dt){
  for(const e of entities){
    e.t+=dt;

    // === PLANT LOGIC ===
    if(e.type==="sunflower" && e.t>5){ spawn("sun",e.x,e.y); e.t=0; }

    if(e.type==="peashooter" && e.t>2){
      if(entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){
        spawn("pea",e.x,e.y); e.t=0;
      }
    }
    if(e.type==="solarpea" && e.t>2){
      if(entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){
        spawn("sun",e.x,e.y); e.t=0;
      }
    }
    if(e.type==="trumperine" && e.t>3){
      if(entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){
        spawn("hat",e.x,e.y); e.t=0;
      }
    }
    if(e.type==="gunapple" && e.t>0.3 && e.shots<15){
      if(entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){
        spawn("pea",e.x,e.y); e.shots++; e.t=0;
        if(e.shots>=15){ e.cooldown=60; }
      }
    }
    if(e.cooldown){ e.cooldown-=dt; if(e.cooldown<=0){ e.cooldown=0; e.shots=0; } }

    if(e.type==="pewberryPlant" && e.t>4){
      if(entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){
        for(let i=0;i<3;i++) spawn("pewberry",e.x,e.y,{vy:-200-(i*50),vx:100+(i*30)});
        e.t=0;
      }
    }
    if(e.type==="morninggunny" && e.t>6){
      if(entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){
        for(let i=0;i<3;i++) spawn("petal",e.x,e.y,{vx:80-(i*40),vy:-100});
        e.t=0;
      }
    }
    if(e.type==="blastchoy" && e.t>3){
      if(entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){
        spawn("potato",e.x,e.y,{vy:-200,vx:150});
        e.t=0;
      }
    }
    if(e.type==="bounceberry" && e.t>10){
      for(const z of entities.filter(z=>isZombie(z)&&sameLane(z,e))){
        if(Math.abs(z.x-e.x)<80) z.x+=64;
      }
      e.t=0;
    }
    if(e.type==="devourbloom" && e.t>5){ e.dead=true; }
    if(e.type==="pacseed" && e.digest>0){ e.digest-=dt; }
    if(e.type==="sourshot"){
      for(const z of entities.filter(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)){
        if(Math.abs(z.x-e.x)<60) z.x+=100*dt;
      }
    }

    // === PROJECTILES ===
    if(e.type==="pea"){ e.x+=200*dt; hitZombies(e,50); if(e.x>canvas.width) e.dead=true; }
    if(e.type==="sun"){ e.x+=120*dt; hitZombies(e,20); if(e.x>canvas.width) e.dead=true; }
    if(e.type==="hat"){ e.x+=180*dt; hitZombies(e,120,true); if(e.x>canvas.width) e.dead=true; }
    if(e.type==="pewberry"){
      e.x+= (e.vx||150)*dt; e.y+= (e.vy||-200)*dt; e.vy+=400*dt;
      if(e.y>canvas.height-50){ spawn("boom",e.x,canvas.height-50); e.dead=true; }
    }
    if(e.type==="petal"){
      e.x+= (e.vx||100)*dt; e.y+= (e.vy||-80)*dt;
      if(e.t>2){ spawn("boom",e.x,e.y); e.dead=true; }
    }
    if(e.type==="potato"){
      e.x+= (e.vx||150)*dt; e.y+= (e.vy||-200)*dt; e.vy+=400*dt;
      if(e.y>canvas.height-50){ spawn("boom",e.x,canvas.height-50); e.dead=true; }
    }
    if(e.type==="rollnut"){ e.x+=250*dt; hitZombies(e,300,true); if(e.x>canvas.width) e.dead=true; }

    // === ZOMBIES ===
    if(isZombie(e)){
      let speed=30;
      if(e.type==="cone") speed=28;
      if(e.type==="bucket") speed=25;
      if(e.type==="imp") speed=60;
      if(e.type==="gargantuar") speed=15;
      if(e.type==="escargantuar") speed=10;
      if(e.type==="zombie80s") speed=25;
      if(e.type==="zomboss") speed=20;
      e.x -= speed*dt;
      if(e.hp<=0){
        if(e.type==="wallnut"){ spawn("rollnut",e.x,e.y); }
        e.dead=true;
      }
    }
  }

  // explosions
  for(const boom of entities.filter(e=>e.type==="boom")){
    for(const z of entities.filter(z=>isZombie(z))){
      if(Math.hypot(z.x-boom.x,z.y-boom.y)<80) z.hp-=200;
    }
    boom.t+=dt; if(boom.t>0.5) boom.dead=true;
  }

  entities=entities.filter(e=>!e.dead);
}

// === helper: damage zombies ===
function hitZombies(proj,damage){
  for(const z of entities.filter(z=>isZombie(z))){
    if(Math.abs(z.x-proj.x)<20 && sameLane(z,proj)){
      z.hp-=damage; proj.dead=true;
    }
  }
}

// === draw loop ===
function draw(){
  ctx.drawImage(imgs.bg,0,0,canvas.width,canvas.height);
  for(const e of entities){
    const img = imgs[e.type];
    if(img) ctx.drawImage(img,e.x-32,e.y-32,64,64);
  }
}

let last=0;
function loop(ts){
  const dt=(ts-last)/1000; last=ts;
  update(dt); draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
