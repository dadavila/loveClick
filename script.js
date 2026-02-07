// ---------- helpers ----------
const $ = (s) => document.querySelector(s);
const ticketStage = $("#ticketStage");
const memeStage = $("#memeStage");
const yesStage = $("#yesStage");

function showStage(stage) {
  [ticketStage, memeStage, yesStage].forEach(el => el.classList.remove("active"));
  stage.classList.add("active");
}

// ---------- meme image (optional) ----------
(function setupMemeImage(){
  const img = $("#memeImg");
  const fallback = $("#memeFallback");
  img.src = "./assets/cat-meme.png";
  img.onload = () => { img.style.display = "block"; fallback.style.display = "none"; };
  img.onerror = () => { img.style.display = "none"; fallback.style.display = "grid"; };
})();

// ---------- ticket open ----------
const ticketBtn = $("#ticketBtn");
ticketBtn.addEventListener("click", () => {
  // tiny "unwrap" feel
  ticketBtn.disabled = true;
  ticketBtn.style.transform = "scale(0.98)";
  setTimeout(() => {
    showStage(memeStage);
  }, 450);
});

// ---------- NO shrinking logic ----------
const noBtn = $("#noBtn");
const yesBtn = $("#yesBtn");
const noText = $("#noText");

const noLines = [
  "¿Segura? 🥺",
  "Piénsalo bien... 😿",
  "Mira que el gatito se pone triste 😭",
  "Ok… pero me estás rompiendo el corazón 💔",
  "Última oportunidad… 😶‍🌫️",
  "Ya casi desaparezco… 🫥"
];

const memeImages = [
  "./assets/cat1.jpg",
  "./assets/cat2.jpg",
  "./assets/cat3.jpg",
  "./assets/cat4.jpg",
  "./assets/cat5.jpg"
];

const memeImg = document.getElementById("memeImg");
const memeFallback = document.getElementById("memeFallback");

memeImg.src = memeImages[0];
memeImg.style.display = "block";
memeFallback.style.display = "none";

let noCount = 0;
let noScale = 1;

noBtn.addEventListener("click", () => {
  noCount++;
  noScale *= 0.78; // shrink fast
  const imgIndex = Math.min(noCount, memeImages.length - 1);
  memeImg.src = memeImages[imgIndex];
  noBtn.style.transform = `scale(${Math.max(noScale, 0.05)})`;
  noBtn.style.opacity = `${Math.max(0.12, 1 - noCount * 0.13)}`;

  noText.textContent = noLines[Math.min(noCount - 1, noLines.length - 1)];

  // Make YES more tempting
  const yesGrow = 1 + Math.min(noCount * 0.12, 0.75);
  yesBtn.style.transform = `scale(${yesGrow})`;

  // Eventually hide NO completely
  if (noCount >= 7) {
    noBtn.style.display = "none";
    noText.textContent = "Solo queda decir… ¿sí? 😳💖";
  }
});

// ---------- YES celebration ----------
yesBtn.addEventListener("click", () => {
  showStage(yesStage);
  startHearts();
});

// ---------- Mouse trail glow particles ----------
const trail = $("#trail");
const tctx = trail.getContext("2d", { alpha: true });
let tw = 0, th = 0;
function resizeTrail(){
  tw = trail.width = Math.floor(window.innerWidth * devicePixelRatio);
  th = trail.height = Math.floor(window.innerHeight * devicePixelRatio);
  tctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
}
resizeTrail();
window.addEventListener("resize", resizeTrail);

let mouse = { x: window.innerWidth/2, y: window.innerHeight/2 };
window.addEventListener("mousemove", (e) => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  spawnTrail(e.clientX, e.clientY);
});

const trailParts = [];
function spawnTrail(x,y){
  for(let i=0;i<1;i++){
    trailParts.push({
      x, y,
      vx: (Math.random()-0.5)*1.2,
      vy: (Math.random()-0.5)*1.2,
      r: 2 + Math.random()*3.5,
      life: 1,
      hue: (performance.now()/15 + Math.random()*60) % 360
    });
  }
}

function drawTrail(){
  tctx.clearRect(0,0,window.innerWidth,window.innerHeight);
  //fade
  tctx.fillStyle = "rgba(0,0,0,0.14)";
  tctx.fillRect(0,0,window.innerWidth,window.innerHeight);

  for(let i=trailParts.length-1;i>=0;i--){
    const p = trailParts[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.98;
    p.vy *= 0.98;
    p.life -= 0.03;

    const a = Math.max(p.life, 0);
    // glow
    tctx.beginPath();
    tctx.fillStyle = `hsla(${p.hue}, 95%, 65%, ${a})`;
    tctx.shadowColor = `hsla(${p.hue}, 95%, 65%, ${a})`;
    tctx.shadowBlur = 18;
    tctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
    tctx.fill();
    tctx.shadowBlur = 0;

    if(p.life <= 0) trailParts.splice(i,1);
  }

  requestAnimationFrame(drawTrail);
}
requestAnimationFrame(drawTrail);

// ---------- Hearts ----------
const confetti = $("#confetti");
const cctx = confetti.getContext("2d", { alpha: true });
let cw=0,ch=0;
function resizeConfetti(){
  cw = confetti.width = Math.floor(window.innerWidth * devicePixelRatio);
  ch = confetti.height = Math.floor(window.innerHeight * devicePixelRatio);
  cctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
}
resizeConfetti();
window.addEventListener("resize", resizeConfetti);

const hearts = [];
let heartsOn = false;

function heartPath(ctx, x, y, s){
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - s, y - s, x - 2*s, y + s/3, x, y + 1.6*s);
  ctx.bezierCurveTo(x + 2*s, y + s/3, x + s, y - s, x, y);
  ctx.closePath();
}

function startHearts(){
  heartsOn = true;
  // burst
  for(let i=0;i<120;i++){
    hearts.push({
      x: window.innerWidth/2 + (Math.random()-0.5)*120,
      y: window.innerHeight/2 + (Math.random()-0.5)*80,
      vx: (Math.random()-0.5)*7,
      vy: -2 - Math.random()*6,
      rot: Math.random()*Math.PI,
      vr: (Math.random()-0.5)*0.2,
      s: 6 + Math.random()*10,
      hue: (320 + Math.random()*60) % 360,
      life: 1
    });
  }
  requestAnimationFrame(drawHearts);
}

function drawHearts(){
  cctx.clearRect(0,0,window.innerWidth,window.innerHeight);
  if(!heartsOn) return;

  for(let i=hearts.length-1;i>=0;i--){
    const h = hearts[i];
    h.x += h.vx;
    h.y += h.vy;
    h.vy += 0.12; // gravity
    h.rot += h.vr;
    h.life -= 0.008;

    const a = Math.max(h.life, 0);
    cctx.save();
    cctx.translate(h.x, h.y);
    cctx.rotate(h.rot);
    cctx.fillStyle = `hsla(${h.hue}, 90%, 70%, ${a})`;
    cctx.shadowColor = `hsla(${h.hue}, 90%, 70%, ${a})`;
    cctx.shadowBlur = 10;
    heartPath(cctx, 0, 0, h.s);
    cctx.fill();
    cctx.restore();

    if(h.life <= 0 || h.y > window.innerHeight + 40) hearts.splice(i,1);
  }

  if(hearts.length > 0) requestAnimationFrame(drawHearts);
}
