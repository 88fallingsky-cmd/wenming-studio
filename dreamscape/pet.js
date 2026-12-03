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
  width:clamp(70px,12%,150px);
  z-index:8;
  cursor:pointer;
  transition:left 5s linear,top 5s linear;
  filter:drop-shadow(0 5px 5px #0008);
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
  0% {
    opacity:0;
    transform:translate(-50%,0);
  }
  20% {
    opacity:1;
  }
  100% {
    opacity:0;
    transform:translate(-50%,-55px);
  }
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
  100% {
    transform:translate(100px,-60px);
    opacity:0;
  }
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

/* Winwin artwork */

function catArt() {
  return `
    <img
      class="winwin-art"
      src="winwin.png"
      alt="Winwin"
      draggable="false"
    >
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

/* Animation states */

let sleeping = false;
let moveTimer;
let happyTimer;
let opening = false;
let lastInteraction = Date.now();

const reducedMotion = matchMedia(
  "(prefers-reduced-motion: reduce)"
);

function face(direction) {
  cat.dataset.facing = direction;
}

face("right");

function stopMoving() {

  clearTimeout(moveTimer);

  if (!scene.clientWidth || !scene.clientHeight) return;

  const x =
    cat.offsetLeft / scene.clientWidth * 100;

  const y =
    cat.offsetTop / scene.clientHeight * 100;

  cat.style.transition = "none";

  cat.style.left = x + "%";
  cat.style.top = y + "%";

  cat.classList.remove("walking");

  void cat.offsetWidth;

  cat.style.transition = "";

}

function happy() {

  clearTimeout(happyTimer);

  cat.classList.remove("curious");
  cat.classList.add("happy");

  happyTimer = setTimeout(() => {

    cat.classList.remove("happy");

  },960);

}

function sleepNow() {

  stopMoving();

  sleeping = true;

  cat.classList.remove(
    "happy",
    "curious",
    "walking"
  );

  cat.classList.add("sleeping");

}

function wake() {

  sleeping = false;

  lastInteraction = Date.now();

  cat.classList.remove("sleeping");

}

/* Cursor detection */

function nearCat(event) {

  const r = cat.getBoundingClientRect();

  const dx =
    event.clientX - r.left - r.width / 2;

  const dy =
    event.clientY - r.top - r.height / 2;

  return Math.hypot(dx,dy) <
    Math.max(120,r.width * 1.4);

}

world.addEventListener("pointermove", event => {

  if (
    document.getElementById("intro")
      .style.display !== "none" ||
    screen.style.display === "flex" ||
    opening
  ) return;

  const near = nearCat(event);

  cat.classList.toggle(
    "curious",
    near && !cat.classList.contains("walking")
  );

  if (!near) return;

  lastInteraction = Date.now();

  if (sleeping) wake();

  if (!cat.classList.contains("walking")) {

    const r = cat.getBoundingClientRect();

    const dx =
      event.clientX - r.left - r.width / 2;

    if (Math.abs(dx) > 12) {

      face(dx < 0 ? "left" : "right");

    }

  }

});

world.addEventListener("pointerleave", () => {

  cat.classList.remove("curious");

});

/* Automatic sleeping */

setInterval(() => {

  if (
    document.getElementById("intro")
      .style.display !== "none" ||
    screen.style.display === "flex" ||
    opening
  ) {

    lastInteraction = Date.now();

    return;

  }

  if (
    !sleeping &&
    Date.now() - lastInteraction >= 60000
  ) {

    sleepNow();

  }

},1000);

/* Name and emotions */

function updateName() {

  cat.querySelector(".cat-name").textContent =
    pet.name;

  cat.setAttribute(
    "aria-label",
    "Meet " + pet.name
  );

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

  if (!scene.clientWidth || !scene.clientHeight) return;

  const currentX =
    cat.offsetLeft / scene.clientWidth * 100;

  const currentY =
    cat.offsetTop / scene.clientHeight * 100;

  if (
    Math.abs(x-currentX) < .5 &&
    Math.abs(y-currentY) < .5
  ) return;

  clearTimeout(moveTimer);

  if (Math.abs(x-currentX) > .5) {

    face(x < currentX ? "left" : "right");

  }

  cat.classList.remove("curious","happy");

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

  if (
    screen.style.display === "flex" ||
    opening ||
    document.getElementById("intro")
      .style.display !== "none"
  ) return;

  if (cat.classList.contains("curious")) return;

  const place = restingPlaces[
    Math.floor(
      Math.random() * restingPlaces.length
    )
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

  const level =
    Math.floor(pet.bond / 100) + 1;

  const stats =
    document.getElementById("pet-stats");

  if (!stats) return;

  stats.textContent =
    "Bond Level " + level +
    " · " + pet.bond + " XP";

  document.getElementById("pet-bond-fill")
    .style.width = (pet.bond % 100) + "%";

}

/* Pet interactions */

function interact(action) {

  lastInteraction = Date.now();

  if (action === "pet") {

    wake();
    happy();

    pet.petted++;

    addBond(5);

    emotion("♡");

    message(
      pet.name + " is purring happily. ♡"
    );

  }

  if (action === "feed") {

    wake();
    happy();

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
        parseFloat(cat.style.left || "34") + 12,
        79
      ),
      76
    );

    emotion("✦");

    setTimeout(
      () => butterfly.remove(),
      3000
    );

  }

  if (action === "sleep") {

    if (sleeping) {

      wake();

      message(
        pet.name + " is awake again."
      );

    } else {

      sleepNow();

      emotion("Zzz");

      message(
        "Sweet dreams, " + pet.name + "."
      );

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

      <button
        class="pet-rename"
        id="rename-pet"
      >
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

        <button
          data-action="call"
          style="grid-column:1/-1"
        >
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

        pet.name =
          name.trim().slice(0,24);

        save();

        updateName();

        openPet();

      }

    };

  document.getElementById("close-pet")
    .onclick = () => {

      screen.style.display = "none";

      lastInteraction = Date.now();

    };

  updateStats();

  screen.style.display = "flex";

}

/* Click animation */

function greet() {

  if (
    opening ||
    screen.style.display === "flex"
  ) return;

  opening = true;

  wake();

  stopMoving();

  happy();

  setTimeout(() => {

    opening = false;

    openPet();

  }, reducedMotion.matches ? 0 : 960);

}

cat.onclick = greet;

cat.addEventListener("keydown", event => {

  if (
    event.key === "Enter" ||
    event.key === " "
  ) {

    event.preventDefault();

    greet();

  }

});

document.addEventListener("keydown", event => {

  if (event.key === "Escape") {

    screen.style.display = "none";

  }

});

})();
