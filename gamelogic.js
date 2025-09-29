// === PvZ TC: Maker! — Full Clean Rewrite ===

/* ---------- Canvas ---------- */
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
function resize(){ canvas.width=window.innerWidth; canvas.height=window.innerHeight; }
resize(); window.addEventListener("resize",resize);

/* ---------- Globals ---------- */
let entities=[];
let selectedType=null;
let powerSelected=null;
let flingQueue=0;
const SPRITE={w:64,h:80};

/* ---------- Lists ---------- */
const PLANT_LIST=[
  "sunflower","peashooter","wallnut","solarpea",
  "blastchoy","bopchoy","spineapple","trumperine","bounceberry",
  "gunapple","pewberryPlant","morninggunny","devourbloom",
  "sourshot","pacseed","canopea","bursa","dumplingshooter"
];
const ZOMBIE_LIST=[
  "zombie","cone","bucket","imp","gargantuar",
  "escargantuar","zombotany","zomboss","zombie80s"
];
const POWERUPS=["snailSwarm","electric","fling"];

const isZombie=e=>ZOMBIE_LIST.includes(e.type);
const isPlant=e=>PLANT_LIST.includes(e.type);
const sameLane=(a,b)=>Math.abs(a.y-b.y)<40;
function collides(a,b,w=SPRITE.w,h=SPRITE.h){
  return(a.x-w/2<b.x+w/2&&a.x+w/2>b.x-w/2&&a.y-h/2<b.y+h/2&&a.y+h/2>b.y-h/2);
}

/* ---------- Swept movement ---------- */
function sweepMove(e,dx,dy,getTargets,onHit,step=8){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/step));
  const sx=dx/steps, sy=dy/steps;
  for(let i=0;i<steps;i++){
    e.x+=sx; e.y+=sy;
    for(const t of getTargets()){
      if(collides(e,t)){ onHit(e,t); return true; }
    }
  }
  return false;
}

/* ---------- Assets ---------- */
function load(src,cb){const i=new Image(); if(cb)i.onload=cb; i.src=src; return i;}
function rerenderSeeds(){renderSeeds();}

const imgs={
  bg:load("./background_tc.png"),
  // projectiles
  pea:load("./proj_pea.png",rerenderSeeds),
  suna:load("./proj_sun.png",rerenderSeeds),
  zpea:load("./proj_zpea.png",rerenderSeeds),
  sun:load("./proj_sun.png",rerenderSeeds),
  hat:load("./proj_hat.png",rerenderSeeds),
  pewberry:load("./proj_pew.png",rerenderSeeds),
  petal:load("./proj_petal.png",rerenderSeeds),
  sap:load("./proj_sap.png",rerenderSeeds),
  boom:load("./boom.png",rerenderSeeds),
  snail:load("./snail.png",rerenderSeeds),
  // seeds
  seedGrass:load("./seed_grass.png",rerenderSeeds),
  seedWarped:load("./seed_warpedtime.png",rerenderSeeds),
  // plants
  sunflower:load("./plants/sunflower.png",rerenderSeeds),
  peashooter:load("./plants/peashooter.png",rerenderSeeds),
  wallnut:load("./plants/wallnut.png",rerenderSeeds),
  solarpea:load("./plants/solarpea.png",rerenderSeeds),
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
  bursa:load("./plants/bursa.png",rerenderSeeds),
  dumplingshooter:load("./plants/dumplingshooter.png",rerenderSeeds),
  // zombies
  zombie:load("./zombies/zombie.png",rerenderSeeds),
  cone:load("./zombies/cone.png",rerenderSeeds),
  bucket:load("./zombies/bucket.png",rerenderSeeds),
  imp:load("./zombies/imp.png",rerenderSeeds),
  gargantuar:load("./zombies/gargantuar.png",rerenderSeeds),
  escargantuar:load("./zombies/escargantuar.png",rerenderSeeds),
  zombotany:load("./zombies/zombotany.png",rerenderSeeds),
  zomboss:load("./zombies/zomboss.png",rerenderSeeds),
  zombie80s:load("./zombies/zombie80s.png",rerenderSeeds),
  arnorat:load("./zombies/arnorat.png",rerenderSeeds)
};

/* ---------- Music ---------- */
const music=new Audio("./music.mp3"); music.loop=true; let musicStarted=false;
async function startMusic(){if(musicStarted)return; try{await music.play(); musicStarted=true;}catch{}}
["click","pointerdown","keydown","touchstart"].forEach(ev=>window.addEventListener(ev,startMusic));

/* ---------- Seedbank ---------- */
const seedbank=document.getElementById("seedbank");
function renderSeeds(){
  if(!seedbank) return; seedbank.innerHTML="";
  [...PLANT_LIST,...ZOMBIE_LIST,...POWERUPS,"delete"].forEach(type=>{
    const div=document.createElement("div");
    div.className="packet";
    div.onclick=()=>{
      if(POWERUPS.includes(type)){powerSelected=type; selectedType=null; if(type==="fling") flingQueue=2;}
      else{selectedType=type; powerSelected=null; flingQueue=0;}
      startMusic();
    };
    const c=document.createElement("canvas"); c.width=80;c.height=80; const g=c.getContext("2d");
    let base=null;
    if(PLANT_LIST.includes(type)) base=(["sunflower","peashooter","wallnut"].includes(type))?imgs.seedGrass:imgs.seedWarped;
    else if(ZOMBIE_LIST.includes(type)) base=(["zombie","cone","bucket","arnorat"].includes(type))?imgs.seedGrass:imgs.seedWarped;
    if(base&&base.complete) g.drawImage(base,0,0,80,80);
    if(POWERUPS.includes(type)){ g.fillStyle="yellow"; g.font="bold 12px Arial"; g.fillText(type,5,40);}
    else if(imgs[type]&&imgs[type].complete) g.drawImage(imgs[type],16,16,48,48);
    if(type==="delete"){ g.fillStyle="white"; g.font="bold 20px Arial"; g.fillText("DEL",20,45);}
    div.appendChild(c); seedbank.appendChild(div);
  });
}
renderSeeds();

/* ---------- Spawner ---------- */
function spawn(type,x,y,extra={}){
  const e={type,x,y,hp:100,t:0,vx:0,vy:0,digest:0,shots:0,dead:false,...extra};
  if(type==="cone") e.hp=250;
  if(type==="bucket") e.hp=600;
  if(type==="imp") e.hp=80;
  if(type==="gargantuar") e.hp=1500;
  if(type==="escargantuar") e.hp=1200;
  if(type==="zomboss") e.hp=2500;
  if(type==="arnorat") e.hp=100;
  if(type==="wallnut") e.hp=500;
  if(type==="sun"){ e.fall=50; e.life=5; }
  if(isZombie(e)){ e.knockVel=0; e.slow=0; e.flung=false; }
  entities.push(e);
}

/* ---------- Input ---------- */
canvas.addEventListener("pointerdown",ev=>{
  const rect=canvas.getBoundingClientRect();
  const x=ev.clientX-rect.left, y=ev.clientY-rect.top;
  // collect suns
  for(const s of entities.filter(en=>en.type==="sun")){
    if(collides({x,y},s)){s.dead=true; startMusic(); return;}
  }
  // Bursa click
  const bursa=entities.find(e=>e.type==="bursa"&&collides({x,y},e));
  if(bursa){ bursa.clicked=true; startMusic(); return; }
  // Powerups
// Powerups
if (powerSelected) {
  // === Snail Swarm Power ===
if (powerSelected === "snailSwarm") {
  console.log("Spawning snail swarm!");

  // how many snails
  const count = Math.floor(Math.random() * 41) + 30; // 30–70 snails

  for (let i = 0; i < count; i++) {
    // random spawn Y position (within canvas height)
    const randY = Math.random() * (canvas.height - 100) + 50;

    // stagger X so they appear as a loose crowd
    const randX = -100 - Math.random() * 200 - i * 5;

    // random speed per snail (all moving right)
    const speed = 200 + Math.random() * 120;

    // spawn the snail
    spawn("snail", randX, randY, { vx: speed, hp: 1 });
  }

  powerSelected = null;
  flingQueue = 0;
  return;
}


  if (powerSelected === "electric") {
    for (const z of entities.filter(isZombie)) z.dead = true;
    powerSelected = null;
    flingQueue = 0;
    return;
  }

  if (powerSelected === "fling") {
    const z = entities.find(zz => isZombie(zz) && collides({x,y}, zz));
    if (z) {
      z.flung = true;
      z.vx = 200;
      z.vy = -420;
      flingQueue = Math.max(0, flingQueue - 1);
      if (flingQueue === 0) powerSelected = null;
    }
    return;
  }
}


  startMusic();
  if(selectedType==="delete"){ for(const en of entities) if(collides({x,y},en)) en.dead=true; return; }
  if(selectedType) spawn(selectedType,x,y);
});

/* ---------- Update ---------- */
function update(dt){
  // tick timers
  for (const e of entities) e.t += dt;

  /* ===== PLANT BEHAVIOR ===== */
  for (const e of entities.filter(isPlant)) {
    if (e.type==="sunflower" && e.t>5) {
      spawn("sun", e.x, e.y-40); e.t=0;
    }

    if (e.type==="peashooter" && e.t>2 && entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)) {
      spawn("pea", e.x, e.y, {vx:200}); e.t=0;
    }

    if (e.type==="solarpea" && e.t>2 && entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)) {
      spawn("suna", e.x, e.y, {vx:200}); e.t=0;
    }

    if (e.type==="rollnut") {
      e.x += 250*dt;
      for (const z of entities.filter(isZombie)) if (collides(e,z)) z.hp-=300;
      if (e.x > canvas.width+50) e.dead=true;
    }

    if (e.type==="blastchoy" && e.t>1.5) {
      for (const z of entities.filter(z=>isZombie(z)&&sameLane(z,e)&&Math.abs(z.x-e.x)<150)) z.hp-=200;
      e.t=0;
    }

    if (e.type==="bopchoy" && e.t>1) {
      for (const z of entities.filter(z=>isZombie(z)&&sameLane(z,e)&&Math.abs(z.x-e.x)<50)) z.hp-=120;
      e.t=0;
    }

    if (e.type==="spineapple") {
      for (const z of entities.filter(z=>isZombie(z)&&sameLane(z,e)&&Math.abs(z.x-e.x)<40)) z.hp-=100*dt;
    }

    if (e.type==="trumperine" && e.t>3 && entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)) {
      spawn("hat", e.x, e.y, {vx:180}); e.t=0;
    }

    if (e.type==="bounceberry" && e.t>5) {
      for (const z of entities.filter(z=>isZombie(z)&&sameLane(z,e)&&Math.abs(z.x-e.x)<110)) z.knockVel=400;
      e.t=0;
    }

    if (e.type==="gunapple" && e.t>0.25 && e.shots<15 && entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)) {
      spawn("pea", e.x, e.y, {vx:220}); e.shots++; e.t=0;
      if (e.shots>=15) e.cooldown=6;
    }
    if (e.cooldown) { e.cooldown-=dt; if (e.cooldown<=0) { e.cooldown=0; e.shots=0; } }

    if (e.type==="pewberryPlant" && e.t>4 && entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)) {
      spawn("pewberry", e.x, e.y, {vx:120,vy:-200});
      spawn("pewberry", e.x, e.y, {vx:100,vy:-250});
      spawn("pewberry", e.x, e.y, {vx:140,vy:-300});
      e.t=0;
    }

    if (e.type==="morninggunny" && e.t>6 && entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)) {
      for (let i=0;i<3;i++) spawn("petal", e.x, e.y, {vx:80-(i*40), vy:-110});
      e.t=0;
    }

    if (e.type==="devourbloom" && e.t>6) {
      const victims = entities.filter(z=>isZombie(z)&&sameLane(z,e)&&Math.abs(z.x-e.x)<100);
      if (victims.length) { for (const z of victims) z.dead=true; e.dead=true; }
    }

    if (e.type==="pacseed") {
      if (e.digest>0) e.digest-=dt;
      else {
        const t=entities.find(z=>isZombie(z)&&sameLane(z,e)&&collides(z,e));
        if (t) { t.dead=true; e.digest=5; }
      }
    }

    if (e.type==="sourshot" && e.t>3) {
      const t=entities.find(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x&&Math.abs(z.x-e.x)<120);
      if (t) { t.knockVel=200; e.t=0; }
    }

    if (e.type==="canopea" && e.t>2 && entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)) {
      spawn("pea", e.x, e.y, {vx:200}); e.t=0;
      for (const z of entities.filter(z=>isZombie(z)&&sameLane(z,e)&&Math.abs(z.x-e.x)<80)) z.knockVel=120;
    }

    if (e.type==="bursa" && e.clicked) {
      for (let i=0; i<3; i++) {
        const target = entities.find(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x);
        spawn("sap", e.x, e.y, {vx:180, target:target||null});
      }
      e.clicked=false;
    }

    if (e.type==="dumplingshooter" && e.t>1 && entities.some(z=>isZombie(z)&&sameLane(z,e)&&z.x>e.x)) {
      spawn("pea", e.x, e.y, {vx:120}); e.t=0;
    }

    if (e.type==="sun") {
      e.y += (e.fall||50)*dt;
      e.life = (e.life??5)-dt;
      if (e.life<=0) e.dead=true;
    }
  }

  /* ===== SNAIL BEHAVIOR ===== */
/* ===== SNAIL BEHAVIOR ===== */
for (const s of entities.filter(e => e.type === "snail")) {
  // move forward
  s.x += (s.vx || 300) * dt;

  // spin (for tumbleweed look)
  if (s.angle === undefined) s.angle = 0;
  s.angle += 10 * dt; // adjust multiplier for faster/slower spin

  // kill zombies on contact
  for (const z of entities.filter(isZombie)) {
    if (collides(s, z)) z.dead = true;
  }

  // despawn offscreen
  if (s.x > canvas.width + 100) s.dead = true;
}


  /* ===== PROJECTILE BEHAVIOR ===== */
  for (const p of entities.filter(e=>["pea","suna","zpea","hat","pewberry","petal","sap"].includes(e.type))) {
    p.x += (p.vx||0)*dt;
    p.y += (p.vy||0)*dt;
    if (p.vy) p.vy += 400*dt; // gravity lob

    if (p.type==="sap") {
      if (p.target && !p.target.dead) {
        const dx=p.target.x-p.x, dy=p.target.y-p.y, dist=Math.hypot(dx,dy);
        if (dist>5) {
          const speed=220;
          p.x += (dx/dist)*speed*dt;
          p.y += (dy/dist)*speed*dt;
        } else { p.target.slow=3; p.dead=true; }
      } else {
        p.x += (p.vx||200)*dt;
        if (p.x > canvas.width+50) p.dead=true;
      }
    }

    const hits=entities.filter(z=>isZombie(z)&&sameLane(z,p)&&collides(p,z,32,32));
    for (const z of hits) {
      if (p.type==="pea") z.hp-=50;
      if (p.type==="suna") z.hp-=100;
      if (p.type==="zpea") { const pl=entities.find(pl=>isPlant(pl)&&sameLane(pl,p)&&collides(pl,p,32,32)); if (pl) pl.hp-=50; }
      if (p.type==="hat") z.hp-=150;
      if (p.type==="pewberry") { z.hp-=120; spawn("boom",p.x,p.y); }
      if (p.type==="petal") { z.hp-=80; spawn("boom",p.x,p.y); }
      if (p.type!=="sap") p.dead=true;
    }

    if (p.x>canvas.width+50 || p.y>canvas.height+50) p.dead=true;
  }

  /* ===== ZOMBIE BEHAVIOR ===== */
  for (const e of entities.filter(isZombie)) {
    let speed=30; if(e.type==="cone")speed=28; if(e.type==="bucket")speed=25; if(e.type==="imp")speed=60; if(e.type==="gargantuar")speed=15; if(e.type==="escargantuar")speed=10; if(e.type==="zomboss")speed=20; if(e.type==="zombie80s")speed=25;
    if (e.slow && e.slow>0) { speed*=0.4; e.slow-=dt; }

    if (e.knockVel && e.knockVel>0) {
      e.x += e.knockVel*dt; e.knockVel-=800*dt; if (e.knockVel<0) e.knockVel=0;
    } else {
      const b=entities.find(p=>isPlant(p)&&sameLane(p,e)&&collides(p,e));
      if (b) { b.hp-=20*dt; if (b.hp<=0) b.dead=true; }
      else { e.x -= speed*dt; }
    }

    if (e.type==="zombie80s") e.y += Math.sin(e.t*4)*20*dt;
    if (e.type==="zombotany" && e.t>2) { const p=entities.find(p=>isPlant(p)&&sameLane(p,e)&&p.x<e.x); if (p) { spawn("zpea",e.x,e.y,{vx:200}); e.t=0; } }
    if (e.type==="zomboss" && e.t>10) { spawn("zombie",e.x-50,e.y); e.t=0; }
    if (e.flung) { e.x+=e.vx*dt; e.y+=e.vy*dt; e.vy+=600*dt; if (e.y>canvas.height+100) e.dead=true; }
    if (e.hp<=0) e.dead=true;
  }

  /* ===== SPECIAL ENTITIES ===== */
  for (const boom of entities.filter(e=>e.type==="boom")) {
    boom.t = (boom.t||0)+dt;
    if (boom.t > 0.5) boom.dead=true;
  }

  // cleanup
  entities = entities.filter(e=>!e.dead);
}






/* ---------- Draw ---------- */
function draw(){
  // background
  if (imgs.bg && imgs.bg.complete) {
    ctx.drawImage(imgs.bg, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = "#2e7d32";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // entities
  for (const e of entities) {
    const img = imgs[e.type];
    if (img && img.complete) {
      // default size
      let w = SPRITE.w, h = SPRITE.h;

      // make gargantuar bigger
      if (e.type === "gargantuar") {
        w = 128; // width
        h = 160; // height
      }
       // make gargantuar bigger
      if (e.type === "imp") {
        w = 60; // width
        h = 60; // height
      }


      ctx.drawImage(img, e.x - w/2, e.y - h/2, w, h);
    } else {
      ctx.fillStyle = (e.type === "boom") ? "orange" : "magenta";
      ctx.fillRect(e.x - 16, e.y - 16, 32, 32);
    }
  }
}


/* ---------- Loop ---------- */
let last=0;
function loop(ts){const dt=Math.min(0.033,(ts-last)/1000||0); last=ts; update(dt); draw(); requestAnimationFrame(loop);}
requestAnimationFrame(loop);
