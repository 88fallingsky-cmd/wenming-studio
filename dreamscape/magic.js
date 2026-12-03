
/* DREAMSCAPE — Magical Memories */

(() => {

const world = document.getElementById("world");
const scene = document.getElementById("background");
const key = "dreamscape-magic-v1";

const events = [
  {
    id:"star",
    name:"Shooting Star",
    icon:"🌠",
    rarity:"Common",
    color:"#c5d8ef",
    weight:30,
    message:"Some wishes are already on their way."
  },
  {
    id:"butterfly",
    name:"Moonlight Butterfly",
    icon:"🦋",
    rarity:"Common",
    color:"#c5d8ef",
    weight:30,
    message:"Beautiful things arrive quietly."
  },
  {
    id:"jellyfish",
    name:"Jellyfish Parade",
    icon:"🪼",
    rarity:"Uncommon",
    color:"#91cdbd",
    weight:25,
    message:"It's okay to drift for a little while."
  },
  {
    id:"letter",
    name:"Secret Letter",
    icon:"✉️",
    rarity:"Rare",
    color:"#b7a2e5",
    weight:10,
    message:"Somewhere in the future, a version of you is proud that you kept going."
  },
  {
    id:"whale",
    name:"The Wandering Whale",
    icon:"🐋",
    rarity:"Legendary",
    color:"#e9cb86",
    weight:2.5,
    message:"Even the vast ocean has room for your dreams."
  },
  {
    id:"aurora",
    name:"Aurora Dreams",
    icon:"🌌",
    rarity:"Legendary",
    color:"#e9cb86",
    weight:2.5,
    message:"There is still magic in the things you haven't seen."
  }
];

let collection = {};

try {
  collection = JSON.parse(
    localStorage.getItem(key) || "{}"
  ) || {};
} catch {}

let activeEvent = null;
let activeTimer = null;

/* DESIGN */

const style = document.createElement("style");

style.textContent = `

#magic-access {
  position:absolute;
  left:12%;
  top:77%;
  width:9%;
  height:12%;
  padding:0;
  border:0;
  background:transparent;
  z-index:7;
}

#magic-access:hover {
  background:#b7d3ff22;
  box-shadow:0 0 30px #a5c7ff66;
}

#magic-access span {
  position:absolute;
  bottom:100%;
  left:50%;
  transform:translateX(-50%);
  white-space:nowrap;
  opacity:0;
  padding:8px 12px;
  border-radius:12px;
  background:#0a1936dd;
  color:#ead9b5;
  font-size:12px;
  pointer-events:none;
}

#magic-access:hover span,
#magic-access:focus-visible span {
  opacity:1;
}

#magic-screen {
  position:absolute;
  inset:0;
  z-index:22;
  display:none;
  overflow:auto;
  text-align:center;
  padding:30px 20px;
  background:
    radial-gradient(ellipse at top,
    #2b426b,#101f38 50%,#071123);
  color:#eee5d4;
}

.magic-container {
  max-width:800px;
  margin:auto;
}

.magic-heading {
  font-size:11px;
  letter-spacing:4px;
  color:#d9c49d;
}

.magic-title {
  font-size:clamp(28px,4vw,45px);
  font-weight:normal;
  font-style:italic;
  margin:15px 0;
}

.magic-subtitle {
  font-size:13px;
  font-style:italic;
  color:#9eb6d4;
}

.magic-progress {
  max-width:400px;
  height:5px;
  margin:15px auto 25px;
  background:#ffffff15;
  border-radius:20px;
  overflow:hidden;
}

.magic-progress div {
  height:100%;
  background:linear-gradient(
    90deg,#769aca,#ead6a8
  );
  transition:width 1s;
}

.magic-grid {
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:15px;
}

.magic-card {
  min-height:210px;
  border:1px solid #ffffff20;
  border-radius:18px;
  padding:20px 12px;
  background:#ffffff05;
}

.magic-card.found {
  background:radial-gradient(
    ellipse at top,
    #47658a55,#ffffff05
  );
}

.magic-icon {
  font-size:45px;
  margin:12px 0;
  filter:drop-shadow(0 0 12px #b7d3ff66);
}

.magic-name {
  font-size:16px;
  margin:10px 0;
}

.magic-rarity {
  font-size:11px;
  letter-spacing:2px;
}

.magic-detail {
  font-size:11px;
  color:#9fb3cc;
  line-height:1.7;
}

.magic-return {
  margin:25px 0;
}

#magic-event {
  position:absolute;
  z-index:9;
  width:80px;
  height:80px;
  padding:0;
  border:0;
  background:transparent;
  font-size:48px;
  filter:drop-shadow(0 0 15px #c2d8ff);
}

#magic-event:hover {
  background:transparent;
  box-shadow:none;
}

.magic-spark {
  position:absolute;
  color:#fff2c7;
  font-size:16px;
  pointer-events:none;
  z-index:8;
  animation:magicSpark 2s infinite alternate;
}

@keyframes magicSpark {
  from {opacity:.1;transform:scale(.5)}
  to {opacity:1;transform:scale(1.2)}
}

.magic-star {
  top:15%;
  left:5%;
  animation:shootingStar 14s linear forwards;
}

@keyframes shootingStar {
  from {left:5%;top:10%}
  to {left:85%;top:55%}
}

.magic-butterfly {
  left:35%;
  top:55%;
  animation:butterflyWander 5s ease-in-out infinite;
}

@keyframes butterflyWander {
  0%,100% {transform:translate(0,0) rotate(-8deg)}
  25% {transform:translate(70px,-60px) rotate(10deg)}
  50% {transform:translate(140px,-15px) rotate(-8deg)}
  75% {transform:translate(50px,25px) rotate(8deg)}
}

.magic-jellyfish {
  left:40%;
  top:25%;
  animation:jellyfishFloat 6s ease-in-out infinite;
}

@keyframes jellyfishFloat {
  0%,100% {transform:translateY(0)}
  50% {transform:translateY(-50px)}
}

.magic-letter {
  left:25%;
  top:65%;
  animation:letterGlow 2s infinite alternate;
}

@keyframes letterGlow {
  from {filter:drop-shadow(0 0 5px #b7a2e5)}
  to {filter:drop-shadow(0 0 30px #e7caff)}
}

.magic-whale {
  top:20%;
  left:0%;
  font-size:90px!important;
  width:140px!important;
  animation:whaleSwim 22s linear forwards;
}

@keyframes whaleSwim {
  from {left:0%;transform:scaleX(-1)}
  to {left:75%;transform:scaleX(-1)}
}

.magic-aurora {
  left:45%;
  top:25%;
  animation:letterGlow 3s infinite alternate;
}

#aurora-light {
  position:absolute;
  inset:0;
  pointer-events:none;
  z-index:5;
  background:linear-gradient(
    125deg,
    transparent 10%,
    #66e8ba55 30%,
    #7a9cff66 45%,
    #c899ff55 65%,
    transparent 85%
  );
  mix-blend-mode:screen;
  animation:auroraFlow 6s ease-in-out infinite;
}

@keyframes auroraFlow {
  0%,100% {opacity:.25;transform:scale(1)}
  50% {opacity:1;transform:scale(1.15)}
}

#magic-toast {
  position:absolute;
  bottom:12%;
  left:50%;
  transform:translateX(-50%);
  z-index:24;
  display:none;
  width:min(85%,400px);
  padding:20px;
  text-align:center;
  border:1px solid #d8c39a;
  border-radius:18px;
  background:#0b1936f5;
  color:#eee5d4;
  box-shadow:0 0 40px #94baff44;
}

@media(max-width:600px) {
  .magic-grid {
    grid-template-columns:repeat(2,1fr);
  }
}

@media(prefers-reduced-motion:reduce) {
  #magic-event,.magic-spark,#aurora-light {
    animation:none!important;
  }
}

`;

document.head.appendChild(style);

/* COLLECTION ACCESS */

const access = document.createElement("button");

access.id = "magic-access";
access.setAttribute("aria-label","Magical Memories");

access.innerHTML = `
  <span>✦ Magical Memories</span>
`;

scene.appendChild(access);

const screen = document.createElement("div");
screen.id = "magic-screen";
world.appendChild(screen);

const toast = document.createElement("div");
toast.id = "magic-toast";
world.appendChild(toast);

let toastTimer;

/* COLLECTION SCREEN */

function renderCollection() {

  const count = events.filter(
    event => collection[event.id]
  ).length;

  screen.innerHTML = `

    <div class="magic-container">

      <div class="magic-heading">
        ✦ DREAMSCAPE COLLECTION ✦
      </div>

      <h2 class="magic-title">
        Magical Memories
      </h2>

      <p class="magic-subtitle">
        Little wonders found along the way.
      </p>

      <p style="color:#dfcba0">
        ${count} / ${events.length} discovered
      </p>

      <div class="magic-progress">
        <div style="width:${count/6*100}%"></div>
      </div>

      <div class="magic-grid"
        id="magic-grid"></div>

      <p class="magic-subtitle"
        style="margin-top:25px">

        The world holds more magic
        than meets the eye.

      </p>

      <button class="magic-return"
        id="magic-return">

        ← Return to my world

      </button>

    </div>

  `;

  const grid = document.getElementById(
    "magic-grid"
  );

  events.forEach(event => {

    const memory = collection[event.id];
    const card = document.createElement("div");

    card.className =
      "magic-card" + (memory ? " found" : "");

    if(memory) {
      card.style.borderColor = event.color;
    }

    card.innerHTML = `

      <div class="magic-icon">
        ${memory ? event.icon : "🔒"}
      </div>

      <div class="magic-name">
        ${memory ? event.name : "???"}
      </div>

      <div class="magic-rarity"
        style="color:${event.color}">
        ${event.rarity}
      </div>

      <p class="magic-detail">
        ${memory ? "Discovered" : "Undiscovered"}
      </p>

    `;

    if(memory) {

      const details = document.createElement("p");
      details.className = "magic-detail";

      details.textContent =
        "First discovered: " +
        memory.firstDate +
        " · Encounters: " +
        memory.count;

      card.appendChild(details);

      const quote = document.createElement("p");
      quote.className = "magic-detail";
      quote.style.fontStyle = "italic";
      quote.textContent = event.message;

      card.appendChild(quote);

    }

    grid.appendChild(card);

  });

  document.getElementById("magic-return")
    .onclick = () => {

      portalTransition(() => {
        screen.style.display = "none";
      });

    };

}

access.onclick = () => {

  portalTransition(() => {

    renderCollection();
    screen.style.display = "block";
    screen.scrollTop = 0;

  });

};

/* CHECK MAIN WORLD */

function inMainWorld() {

  if(document.hidden) return false;

  const overlays = [
    "intro",
    "destination-menu",
    "garden-screen",
    "pet-screen",
    "observatory",
    "magic-screen"
  ];

  return overlays.every(id => {

    const element = document.getElementById(id);

    return !element ||
      getComputedStyle(element).display === "none";

  });

}

/* RANDOM EVENT SELECTION */

function randomEvent() {

  let roll = Math.random()*100;

  for(const event of events) {

    roll -= event.weight;

    if(roll < 0) return event;

  }

  return events[0];

}

/* REMOVE EVENT */

function clearEvent() {

  clearTimeout(activeTimer);

  document.getElementById("magic-event")
    ?.remove();

  document.getElementById("aurora-light")
    ?.remove();

  scene.querySelectorAll(".magic-spark")
    .forEach(spark => spark.remove());

  activeEvent = null;

}

/* DISCOVERY */

function discover(event) {

  const previous = collection[event.id];
  const first = !previous;

  collection[event.id] = {
    firstDate:previous
      ? previous.firstDate
      : new Date().toLocaleDateString("en-GB"),
    count:previous ? previous.count+1 : 1
  };

  let saved = true;

  try {
    localStorage.setItem(
      key,JSON.stringify(collection)
    );
  } catch {
    saved = false;
  }

  clearEvent();

  toast.innerHTML = `

    <div style="font-size:35px">
      ${event.icon}
    </div>

    <p style="font-size:10px;
      letter-spacing:3px;
      color:${event.color}">

      ${first
        ? "NEW MEMORY DISCOVERED"
        : "A LITTLE WONDER"}

    </p>

    <h3 style="font-weight:normal">
      ${event.name}
    </h3>

    <p style="font-style:italic;
      font-size:13px;line-height:1.6">

      ${event.message}

    </p>

    <p style="font-size:11px;
      color:${event.color}">

      ✦ ${event.rarity} ✦

    </p>

    ${saved ? "" :
      "<p>Memory could not be saved permanently.</p>"}

    <button id="magic-dismiss"
      style="padding:7px 20px">

      Keep this memory ♡

    </button>

  `;

  toast.style.display = "block";

  clearTimeout(toastTimer);

  document.getElementById("magic-dismiss")
    .onclick = () => {

      toast.style.display = "none";

    };

  toastTimer = setTimeout(() => {

    toast.style.display = "none";

  },18000);

}

/* SPAWN MAGICAL EVENT */

function spawnEvent(event) {

  if(activeEvent || !inMainWorld()) return;

  activeEvent = event;

  const object = document.createElement("button");

  object.id = "magic-event";
  object.className = "magic-" + event.id;
  object.textContent = event.icon;

  object.title = "A little wonder...";
  object.setAttribute("aria-label",event.name);

  object.onclick = () => discover(event);

  scene.appendChild(object);

  if(event.id === "aurora") {

    const aurora = document.createElement("div");

    aurora.id = "aurora-light";
    scene.appendChild(aurora);

  }

  for(let i=0;i<12;i++) {

    const spark = document.createElement("div");

    spark.className = "magic-spark";
    spark.textContent = "✦";

    spark.style.left =
      15+Math.random()*70+"%";

    spark.style.top =
      10+Math.random()*65+"%";

    spark.style.animationDelay =
      Math.random()*2+"s";

    scene.appendChild(spark);

  }

  const duration = event.id === "star"
    ? 14000
    : event.id === "whale"
      ? 22000
      : 30000;

  activeTimer = setTimeout(
    clearEvent,duration
  );

}

/* RANDOM SCHEDULE: 2–5 MINUTES */

function scheduleEvent() {

  const delay =
    120000 + Math.random()*180000;

  setTimeout(() => {

    if(inMainWorld() && !activeEvent) {
      spawnEvent(randomEvent());
    }

    scheduleEvent();

  },delay);

}

scheduleEvent();

/* TESTING COMMAND */

window.previewMagic = function(id) {

  const event = events.find(
    event => event.id === id
  );

  if(!event) return;

  clearEvent();
  spawnEvent(event);

};

document.addEventListener("keydown",event => {

  if(event.key === "Escape") {

    screen.style.display = "none";
    toast.style.display = "none";

  }

});

})();
