
/* DREAMSCAPE — The Observatory */

(() => {

const world = document.getElementById("world");
const key = "dreamscape-mood-v1";

const moods = [
  {name:"Happy", color:"#f5d16c"},
  {name:"Neutral", color:"#ffffff"},
  {name:"Angry", color:"#ff666f"},
  {name:"Sad", color:"#6499ff"},
  {name:"Calm", color:"#83d6b3"},
  {name:"Anxious", color:"#b99be8"},
  {name:"Tired", color:"#8995aa"},
  {name:"Loved", color:"#efa8ce"}
];

let memories = {};

try {
  memories = JSON.parse(
    localStorage.getItem(key) || "{}"
  );
} catch {}

function dateKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth()+1).padStart(2,"0"),
    String(date.getDate()).padStart(2,"0")
  ].join("-");
}

let month = new Date();
month.setDate(1);

let selectedMood = null;

/* Observatory design */

const style = document.createElement("style");

style.textContent = `
#observatory {
  position:absolute;
  inset:0;
  z-index:21;
  display:none;
  overflow:auto;
  padding:25px 20px;
  text-align:center;
  color:#eee5d4;
  background:
    radial-gradient(ellipse at 50% 20%,
    #263f69,#101f3b 45%,#050e20 100%);
}

.obs-heading {
  font-size:11px;
  letter-spacing:5px;
  color:#d6c39c;
}

.obs-title {
  font-size:clamp(25px,4vw,42px);
  font-style:italic;
  font-weight:normal;
  margin:15px 0;
}

.obs-subtitle {
  color:#9eb6d4;
  font-size:12px;
  font-style:italic;
}

.obs-container {
  max-width:850px;
  margin:auto;
}

.obs-month {
  display:flex;
  align-items:center;
  justify-content:space-between;
  max-width:420px;
  margin:20px auto;
}

.obs-month button {
  padding:6px 15px;
  border-color:#c6b38c66;
}

#memory-sky {
  position:relative;
  height:clamp(230px,42vh,430px);
  overflow:hidden;
  border:1px solid #c6b38c66;
  border-radius:22px;
  background:
    radial-gradient(ellipse at 30% 80%,
    #6675b022,transparent 60%),
    radial-gradient(ellipse at 75% 20%,
    #567bba33,transparent 55%),
    linear-gradient(160deg,#081326,#172c50);
  box-shadow:inset 0 0 60px #0005;
}

.obs-dust {
  position:absolute;
  border-radius:50%;
  background:#dce9ff;
  pointer-events:none;
  animation:obsTwinkle 4s infinite alternate;
}

@keyframes obsTwinkle {
  from {opacity:.15}
  to {opacity:.85}
}

.memory-star {
  position:absolute;
  width:34px;
  height:34px;
  padding:0;
  border:0;
  background:transparent;
  font-size:28px;
  transform:translate(-50%,-50%);
  text-shadow:0 0 12px currentColor,
              0 0 25px currentColor;
  animation:memoryGlow 3s ease-in-out infinite;
  z-index:2;
}

.memory-star:hover {
  background:transparent;
  box-shadow:none;
  transform:translate(-50%,-50%) scale(1.4);
}

@keyframes memoryGlow {
  0%,100% {opacity:.7}
  50% {opacity:1}
}

#constellation {
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  pointer-events:none;
}

.obs-empty {
  position:absolute;
  top:50%;
  left:50%;
  width:85%;
  transform:translate(-50%,-50%);
  font-style:italic;
  font-size:13px;
  color:#c0cee0;
}

.obs-count {
  font-size:12px;
  color:#d6c39c;
  margin:15px;
}

.obs-moods {
  display:grid;
  grid-template-columns:repeat(4,1fr);
  gap:10px;
  max-width:600px;
  margin:20px auto;
}

.obs-mood {
  padding:12px 4px;
  border-radius:14px;
  background:#ffffff08;
  border:1px solid #b9cce133;
  font-size:12px;
}

.obs-mood span {
  display:block;
  font-size:28px;
  margin-bottom:5px;
  text-shadow:0 0 14px currentColor;
}

.obs-mood.selected {
  border-color:#e5d3a8;
  background:#a5bde522;
  box-shadow:0 0 18px #a5bde533;
}

#obs-note {
  display:block;
  width:100%;
  max-width:600px;
  min-height:85px;
  margin:15px auto;
  padding:14px;
  resize:vertical;
  background:#09162c99;
  border:1px solid #b8c9e344;
  border-radius:12px;
  color:#eee5d4;
  font:14px Georgia,serif;
}

#obs-note::placeholder {
  color:#879ab5;
}

#obs-detail {
  display:none;
  padding:18px;
  max-width:600px;
  margin:15px auto;
  border:1px solid #c6b38c66;
  border-radius:15px;
  background:#ffffff08;
}

#obs-detail p {
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  font-size:13px;
  line-height:1.6;
}

#obs-status {
  font-size:12px;
  color:#d6c39c;
  min-height:18px;
}

.obs-return {
  margin:20px 0;
  border-color:#c6b38c66;
}

@media(max-width:500px) {
  .obs-moods {
    grid-template-columns:repeat(2,1fr);
  }
}

@media(prefers-reduced-motion:reduce) {
  .obs-dust,.memory-star {
    animation:none;
  }
}
`;

document.head.appendChild(style);

const screen = document.createElement("div");
screen.id = "observatory";

world.appendChild(screen);

/* Main interface */

function render() {

  const current = memories[dateKey()];

  selectedMood = current
    ? current.mood
    : null;

  screen.innerHTML = `
    <div class="obs-container">

      <div class="obs-heading">
        ✦ THE OBSERVATORY ✦
      </div>

      <h2 class="obs-title">
        A sky full of feelings.
      </h2>

      <p class="obs-subtitle">
        Every feeling deserves a place
        among the stars.
      </p>

      <div class="obs-month">

        <button id="obs-prev">‹</button>

        <span id="obs-month-name"></span>

        <button id="obs-next">›</button>

      </div>

      <div id="memory-sky"></div>

      <div class="obs-count"
        id="obs-count"></div>

      <div id="obs-detail"></div>

      <h3 style="font-weight:normal;
        font-style:italic">

        How does your heart feel today?

      </h3>

      <div class="obs-moods"
        id="obs-moods"></div>

      <textarea id="obs-note"
        maxlength="2000"
        placeholder="Leave a little memory among the stars...">
      </textarea>

      <button id="obs-save">
        ✦ Save my star
      </button>

      <p id="obs-status" role="status"></p>

      <p class="obs-subtitle">
        Even on the darkest nights,
        your feelings are worth remembering.
      </p>

      <button class="obs-return"
        id="obs-return">
        ← Return to my world
      </button>

    </div>
  `;

  document.getElementById("obs-note").value =
    current ? current.note : "";

  renderMoods();
  renderSky();

  document.getElementById("obs-prev")
    .onclick = () => {

      month.setMonth(month.getMonth()-1);
      renderSky();

    };

  document.getElementById("obs-next")
    .onclick = () => {

      month.setMonth(month.getMonth()+1);
      renderSky();

    };

  document.getElementById("obs-save")
    .onclick = saveMemory;

  document.getElementById("obs-return")
    .onclick = () => {

      portalTransition(() => {
        screen.style.display = "none";
      });

    };

}

/* Mood selection */

function renderMoods() {

  const container =
    document.getElementById("obs-moods");

  container.innerHTML = "";

  moods.forEach((mood,index) => {

    const button =
      document.createElement("button");

    button.className = "obs-mood";

    if (selectedMood === index) {
      button.classList.add("selected");
    }

    button.innerHTML = `
      <span style="color:${mood.color}">✦</span>
      ${mood.name}
    `;

    button.onclick = () => {

      selectedMood = index;
      renderMoods();

    };

    container.appendChild(button);

  });

}

/* Monthly constellation */

function renderSky() {

  const sky =
    document.getElementById("memory-sky");

  sky.innerHTML = "";

  document.getElementById("obs-detail")
    .style.display = "none";

  document.getElementById("obs-month-name")
    .textContent = month.toLocaleDateString(
      "en-US",{
        month:"long",
        year:"numeric"
      }
    );

  const prefix = dateKey(month).slice(0,7);

  const entries = Object.entries(memories)
    .filter(([date]) => date.startsWith(prefix))
    .sort(([a],[b]) => a.localeCompare(b));

  /* Decorative background stars */

  for (let i=0;i<100;i++) {

    const dust =
      document.createElement("div");

    dust.className = "obs-dust";

    dust.style.left =
      ((i*73+19)%997)/10 + "%";

    dust.style.top =
      ((i*137+11)%991)/10 + "%";

    const size = i%7===0 ? 2 : 1;

    dust.style.width = size+"px";
    dust.style.height = size+"px";

    dust.style.animationDelay =
      (i%13)/3+"s";

    sky.appendChild(dust);

  }

  /* Stable positions based on date */

  const positions = entries.map(([date]) => {

    const day = Number(date.slice(-2))-1;

    const col = day%7;
    const row = Math.floor(day/7);

    return {
      x:10+col*13+(day%3-1)*2,
      y:12+row*18+Math.sin(day*2)*4
    };

  });

  /* Constellation lines */

  const svg = document.createElementNS(
    "http://www.w3.org/2000/svg","svg"
  );

  svg.id = "constellation";
  svg.setAttribute("viewBox","0 0 100 100");
  svg.setAttribute("preserveAspectRatio","none");

  if (positions.length > 1) {

    const line = document.createElementNS(
      "http://www.w3.org/2000/svg","polyline"
    );

    line.setAttribute("points",
      positions.map(p =>
        p.x+","+p.y
      ).join(" ")
    );

    line.setAttribute("fill","none");
    line.setAttribute("stroke","#b6c9f5");
    line.setAttribute("stroke-opacity",".35");
    line.setAttribute("stroke-width",".25");

    svg.appendChild(line);

  }

  sky.appendChild(svg);

  /* Mood stars */

  entries.forEach(([date,memory],index) => {

    const mood = moods[memory.mood];

    if (!mood) return;

    const star =
      document.createElement("button");

    star.className = "memory-star";
    star.textContent = "✦";
    star.style.color = mood.color;

    star.style.left =
      positions[index].x+"%";

    star.style.top =
      positions[index].y+"%";

    star.style.animationDelay =
      index*.2+"s";

    star.title = date+" · "+mood.name;

    star.setAttribute("aria-label",
      star.title);

    star.onclick = () =>
      showMemory(date,memory);

    sky.appendChild(star);

  });

  if (!entries.length) {

    const empty =
      document.createElement("div");

    empty.className = "obs-empty";

    empty.textContent =
      "An unwritten sky, waiting for its first star.";

    sky.appendChild(empty);

  }

  document.getElementById("obs-count")
    .textContent =
      entries.length +
      " memories in your sky ✦";

}

/* Read a memory */

function showMemory(date,memory) {

  const detail =
    document.getElementById("obs-detail");

  const mood = moods[memory.mood];

  detail.innerHTML = "";

  const star = document.createElement("div");
  star.textContent = "✦";
  star.style.color = mood.color;
  star.style.fontSize = "35px";

  const heading = document.createElement("h3");
  heading.textContent = mood.name;

  const time = document.createElement("p");

  time.textContent = new Date(
    date+"T12:00:00"
  ).toLocaleDateString("en-US",{
    weekday:"long",
    day:"numeric",
    month:"long",
    year:"numeric"
  });

  const note = document.createElement("p");

  note.textContent =
    memory.note || "A feeling without words.";

  detail.append(star,heading,time,note);
  detail.style.display = "block";

}

/* Save today's star */

function saveMemory() {

  const status =
    document.getElementById("obs-status");

  if (selectedMood === null) {

    status.textContent =
      "Choose a feeling first ♡";

    return;

  }

  const date = dateKey();

  const previous = memories[date];

  memories[date] = {
    mood:selectedMood,
    note:document.getElementById(
      "obs-note"
    ).value.trim()
  };

  try {

    localStorage.setItem(
      key,JSON.stringify(memories)
    );

  } catch {

    if (previous) {
      memories[date] = previous;
    } else {
      delete memories[date];
    }

    status.textContent =
      "Your star could not be saved.";

    return;

  }

  month = new Date();
  month.setDate(1);

  renderSky();

  status.textContent =
    "Your feeling has become a star. ✦";

}

/* Open Observatory */

function openObservatory() {

  portalTransition(() => {

    document.getElementById(
      "destination-menu"
    ).style.display = "none";

    month = new Date();
    month.setDate(1);

    render();
    screen.style.display = "block";
    screen.scrollTop = 0;

  });

}

/* Replace telescope action only */

const telescope = document.querySelector(
  '.hotspot[aria-label="The Observatory"]'
);

if (telescope) {

  telescope.onclick = openObservatory;

}

/* Keep Learning Center in Reality Gate */

const reality = locations.find(
  location => location.name === "The Reality Gate"
);

if (reality) {

  reality.destinations =
    reality.destinations.map(destination =>
      destination === "The Observatory"
        ? "Learning Center"
        : destination
    );

}

document.addEventListener("keydown",event => {

  if (event.key === "Escape") {
    screen.style.display = "none";
  }

});

})();
