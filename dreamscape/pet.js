
/* DREAMSCAPE — Little Soul */

(() => {

const scene = document.getElementById("background");
const world = document.getElementById("world");
const key = "dreamscape-pet-v1";

let pet = {
  name: "Winwin",
  bond: 0,
  fed: 0,
  played: 0,
  petted: 0
};

try {
  pet = {
    ...pet,
    ...JSON.parse(localStorage.getItem(key) || "{}")
  };
} catch {}

if (pet.name === "Mochi") {
  pet.name = "Winwin";
}

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(pet));
  } catch {
    message("Progress could not be saved.");
  }
}

const style = document.createElement("style");

style.textContent = `
#little-soul {
  position:absolute;
  left:34%;
  top:76%;
  width:clamp(65px,10%,130px);
  z-index:8;
  cursor:pointer;
  transition:left 5s linear,top 5s linear;
  filter:drop-shadow(0 5px 5px #0008);
}

#little-soul svg {
  width:100%;
  overflow:visible;
}

.cat-body {
  transform-origin:75px 100px;
  animation:catBreathing 3s ease-in-out infinite;
}

.cat-tail {
  transform-origin:108px 91px;
  animation:tailWag 3s ease-in-out infinite;
}

.cat-eyes {
  transform-origin:center;
  transform-box:fill-box;
  animation:catBlink 6s infinite;
}

@keyframes catBreathing {
  0%,100% {transform:scaleY(1)}
  50% {transform:scaleY(1.035)}
}

@keyframes tailWag {
  0%,100% {transform:rotate(-5deg)}
  50% {transform:rotate(12deg)}
}

@keyframes catBlink {
  0%,44%,48%,100% {transform:scaleY(1)}
  46% {transform:scaleY(.05)}
}

#little-soul.walking svg {
  animation:catWalk .4s infinite alternate;
}

@keyframes catWalk {
  from {transform:translateY(0) rotate(-2deg)}
  to {transform:translateY(-4px) rotate(2deg)}
}

#little-soul.sleeping svg {
  transform:scaleY(.72);
  transform-origin:bottom;
}

#little-soul.sleeping .cat-eyes {
  animation:none;
  transform:scaleY(.05);
}

#little-soul.sleeping .cat-tail {
  animation:none;
}

.cat-name {
  text-align:center;
  font-size:11px;
  color:#f4e8cc;
  text-shadow:0 2px 5px #000;
  opacity:0;
  transition:.3s;
}

#little-soul:hover .cat-name,
#little-soul:focus-visible .cat-name {
  opacity:1;
}

#cat-emotion {
  position:absolute;
  left:50%;
  top:0;
  font-size:24px;
  white-space:nowrap;
  pointer-events:none;
}

.cat-float {
  animation:catFloat 2s forwards;
}

@keyframes catFloat {
  0% {opacity:0;transform:translate(-50%,0)}
  20% {opacity:1}
  100% {opacity:0;transform:translate(-50%,-55px)}
}

#pet-screen {
  position:absolute;
  inset:0;
  z-index:19;
  display:none;
  align-items:center;
  justify-content:center;
  background:#06132699;
  backdrop-filter:blur(9px);
}

.pet-card {
  width:min(360px,85%);
  max-height:90%;
  overflow:auto;
  padding:25px;
  text-align:center;
  background:linear-gradient(145deg,#284762,#0a1a30);
  border:1px solid #b8ad8977;
  border-radius:25px;
  box-shadow:0 0 50px #9bc9ff33;
  animation:menuAppear .6s ease;
}

.pet-card h2 {
  font-size:28px;
  font-style:italic;
  font-weight:normal;
  margin:8px;
}

.pet-card p {
  font-size:12px;
  color:#b8cde2;
}

.pet-portrait {
  width:130px;
  margin:auto;
}

.pet-actions {
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:10px;
  margin:20px 0;
}

.pet-actions button {
  padding:12px 5px;
  font-size:12px;
  border-radius:12px;
}

.pet-bond {
  height:6px;
  background:#ffffff18;
  border-radius:10px;
  overflow:hidden;
  margin:12px 0;
}

.pet-bond div {
  height:100%;
  background:linear-gradient(90deg,#799dce,#d8b8e8);
  transition:width .6s;
}

#pet-message {
  min-height:30px;
  font-style:italic;
}

.pet-rename {
  border:0;
  background:transparent;
  padding:5px;
  font-size:11px;
}

.pet-butterfly {
  position:absolute;
  font-size:25px;
  z-index:9;
  pointer-events:none;
  animation:butterflyFly 3s ease-in-out forwards;
}

@keyframes butterflyFly {
  0% {transform:translate(0,0)}
  30% {transform:translate(30px,-45px)}
  60% {transform:translate(70px,-10px)}
  100% {transform:translate(100px,-60px);opacity:0}
}

@media(prefers-reduced-motion:reduce) {
  #little-soul,
  #little-soul *,
  .pet-butterfly {
    animation:none!important;
    transition:none!important;
  }
}
`;

document.head.appendChild(style);

/* Temporary cat illustration */

function catArt() {

return `
<svg viewBox="0 0 160 145"
  xmlns="http://www.w3.org/2000/svg">

  <ellipse cx="80" cy="132"
    rx="57" ry="8" fill="#02091366"/>

  <g class="cat-tail">
    <path d="M106 105
      C154 125 166 69 139 57
      C120 48 115 72 128 80
      C144 96 119 101 106 91Z"
      fill="#141c2b" stroke="#35465c"
      stroke-width="2"/>
  </g>

  <g class="cat-body">

    <ellipse cx="77" cy="99"
      rx="49" ry="34" fill="#172030"
      stroke="#394b61"/>

    <ellipse cx="53" cy="124"
      rx="17" ry="9" fill="#222e40"/>

    <ellipse cx="99" cy="124"
      rx="17" ry="9" fill="#222e40"/>

    <path d="M37 48 L29 12
      Q28 5 36 10 L62 35Z"
      fill="#1a2435" stroke="#46556c"/>

    <path d="M91 35 L118 10
      Q126 5 124 16 L116 50Z"
      fill="#1a2435" stroke="#46556c"/>

    <path d="M38 22 L42 39 L53 35Z"
      fill="#79677f"/>

    <path d="M115 22 L101 35 L112 39Z"
      fill="#79677f"/>

    <ellipse cx="77" cy="65"
      rx="51" ry="40"
      fill="#1d283a" stroke="#3c4d64"/>

    <g class="cat-eyes">

      <ellipse cx="54" cy="61"
        rx="14" ry="16" fill="#85caff"/>

      <ellipse cx="99" cy="61"
        rx="14" ry="16" fill="#85caff"/>

      <ellipse cx="55" cy="63"
        rx="8" ry="11" fill="#071426"/>

      <ellipse cx="98" cy="63"
        rx="8" ry="11" fill="#071426"/>

      <circle cx="50" cy="55"
        r="4" fill="#ffffff"/>

      <circle cx="95" cy="55"
        r="4" fill="#ffffff"/>

    </g>

    <path d="M71 76 Q77 73 83 76
      L77 81Z" fill="#c49ba9"/>

    <path d="M77 81 Q72 87 67 83
      M77 81 Q82 87 87 83"
      stroke="#aeb5c7"
      stroke-width="1.3" fill="none"/>

    <path d="M51 95 Q77 110 103 95"
      stroke="#bda77c"
      stroke-width="4" fill="none"/>

    <path d="M80 102
      A9 9 0 1 0 88 116
      A8 8 0 0 1 80 102Z"
      fill="#f1d8a0"/>

  </g>

</svg>
`;

}

/* Add Winwin to the world */

const cat = document.createElement("div");

cat.id = "little-soul";
cat.tabIndex = 0;
cat.setAttribute("role","button");

cat.innerHTML = `
  ${catArt()}
  <div class="cat-name"></div>
  <div id="cat-emotion"></div>
`;

scene.appendChild(cat);

const screen = document.createElement("div");
screen.id = "pet-screen";
world.appendChild(screen);

let sleeping = false;
let moveTimer;

function updateName() {
  cat.querySelector(".cat-name").textContent =
    pet.name;

  cat.setAttribute("aria-label",
    "Meet " + pet.name);
}

updateName();
save();

function emotion(symbol) {

  const bubble =
    document.getElementById("cat-emotion");

  bubble.classList.remove("cat-float");
  bubble.textContent = symbol;

  void bubble.offsetWidth;

  bubble.classList.add("cat-float");

}

function message(text) {

  const element =
    document.getElementById("pet-message");

  if (element) element.textContent = text;

}

/* Movement */

function move(x,y) {

  if (sleeping) return;

  clearTimeout(moveTimer);

  cat.classList.add("walking");

  cat.style.left = x + "%";
  cat.style.top = y + "%";

  moveTimer = setTimeout(() => {
    cat.classList.remove("walking");
  },5000);

}

const restingPlaces = [
  [18,76],
  [34,76],
  [45,73],
  [58,76],
  [79,76]
];

setInterval(() => {

  if (sleeping) return;

  if (screen.style.display === "flex") return;

  const place = restingPlaces[
    Math.floor(Math.random()*restingPlaces.length)
  ];

  move(...place);

},18000);

/* Relationship system */

function addBond(amount) {

  pet.bond += amount;
  save();
  updateStats();

}

function updateStats() {

  const level = Math.floor(pet.bond/100)+1;

  const stats =
    document.getElementById("pet-stats");

  if (!stats) return;

  stats.textContent =
    "Bond Level " + level +
    " · " + pet.bond + " XP";

  document.getElementById("pet-bond-fill")
    .style.width = (pet.bond%100) + "%";

}

function wake() {

  sleeping = false;
  cat.classList.remove("sleeping");

}

function interact(action) {

  if (action === "pet") {

    wake();
    pet.petted++;
    addBond(5);
    emotion("♡");
    message(pet.name + " is purring happily. ♡");

  }

  if (action === "feed") {

    wake();
    pet.fed++;
    addBond(10);
    emotion("🐟");
    message("Nom nom! That was delicious.");

  }

  if (action === "play") {

    wake();
    pet.played++;
    addBond(8);

    screen.style.display = "none";

    const butterfly =
      document.createElement("div");

    butterfly.className = "pet-butterfly";
    butterfly.textContent = "🦋";

    butterfly.style.left =
      cat.style.left || "34%";

    butterfly.style.top =
      cat.style.top || "76%";

    scene.appendChild(butterfly);

    move(
      Math.min(
        parseFloat(cat.style.left || "34")+12,
        79
      ),
      76
    );

    emotion("✦");

    setTimeout(() => butterfly.remove(),3000);

  }

  if (action === "sleep") {

    sleeping = !sleeping;

    cat.classList.toggle("sleeping",sleeping);

    if (sleeping) {

      cat.classList.remove("walking");
      emotion("Zzz");
      message("Sweet dreams, " + pet.name + ".");

    } else {

      message(pet.name + " is awake again.");

    }

  }

  if (action === "call") {

    wake();
    screen.style.display = "none";
    move(43,76);
    emotion("♡");

  }

}

/* Pet interface */

function openPet() {

  screen.innerHTML = `
    <div class="pet-card">

      <p>☾ &nbsp; LITTLE SOUL &nbsp; ☾</p>

      <div class="pet-portrait">
        ${catArt()}
      </div>

      <h2 id="pet-display-name"></h2>

      <button class="pet-rename"
        id="rename-pet">
        ✎ Change name
      </button>

      <p>Your little companion in this world.</p>

      <p id="pet-stats"></p>

      <div class="pet-bond">
        <div id="pet-bond-fill"></div>
      </div>

      <div class="pet-actions">

        <button data-action="pet">
          ♡ Pet
        </button>

        <button data-action="feed">
          🐟 Feed
        </button>

        <button data-action="play">
          🦋 Play
        </button>

        <button data-action="sleep">
          ☾ Sleep / Wake
        </button>

        <button data-action="call"
          style="grid-column:1/-1">
          ✦ Call companion
        </button>

      </div>

      <p id="pet-message" role="status">
        A little soul, a lot of love.
      </p>

      <button id="close-pet">
        ← Return to my world
      </button>

    </div>
  `;

  document.getElementById("pet-display-name")
    .textContent = pet.name;

  screen.querySelectorAll("[data-action]")
    .forEach(button => {

      button.onclick = () =>
        interact(button.dataset.action);

    });

  document.getElementById("rename-pet")
    .onclick = () => {

      const name = prompt(
        "What is your companion's name?",
        pet.name
      );

      if (name && name.trim()) {

        pet.name = name.trim().slice(0,24);

        save();
        updateName();
        openPet();

      }

    };

  document.getElementById("close-pet")
    .onclick = () => {

      screen.style.display = "none";

    };

  updateStats();
  screen.style.display = "flex";

}

cat.onclick = openPet;

cat.addEventListener("keydown",event => {

  if (event.key === "Enter" ||
      event.key === " ") {

    event.preventDefault();
    openPet();

  }

});

document.addEventListener("keydown",event => {

  if (event.key === "Escape") {
    screen.style.display = "none";
  }

});

})();
