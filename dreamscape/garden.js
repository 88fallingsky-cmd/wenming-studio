
/* DREAMSCAPE — The Moonlit Garden */

(() => {

const flowers = [
  { name: "Moonflower", color: "#e8e4ff" },
  { name: "Bluebell", color: "#839cff" },
  { name: "Forget-me-not", color: "#87c9ef" },
  { name: "Lavender", color: "#b6a0db" },
  { name: "Snowdrop", color: "#f4f2e9" },
  { name: "Midnight Rose", color: "#6478bd" }
];

const storageKey = "dreamscape-garden-v1";

let plants = [];

try {
  plants = JSON.parse(
    localStorage.getItem(storageKey) || "[]"
  );
} catch {
  plants = [];
}

function saveGarden() {
  try {
    localStorage.setItem(
      storageKey, JSON.stringify(plants)
    );
  } catch {
    alert("Garden progress could not be saved.");
  }
}

function today() {
  const d = new Date();

  return [
    d.getFullYear(),
    String(d.getMonth()+1).padStart(2,"0"),
    String(d.getDate()).padStart(2,"0")
  ].join("-");
}

const style = document.createElement("style");

style.textContent = `
#garden-screen {
  position:absolute;
  inset:0;
  z-index:18;
  display:none;
  overflow:auto;
  padding:25px;
  text-align:center;
  background:
    radial-gradient(ellipse at top,#345777,#0a192d 75%);
  color:#eae5d9;
}

.garden-heading {
  font-size:clamp(24px,4vw,38px);
  font-style:italic;
  margin:15px 0 5px;
}

.garden-subtitle {
  font-size:13px;
  color:#b4c9df;
}

.garden-stats {
  display:flex;
  justify-content:center;
  gap:30px;
  margin:25px 0;
}

.garden-stat strong {
  display:block;
  font-size:26px;
  font-weight:normal;
}

.garden-stat span {
  font-size:11px;
  color:#a9bed4;
}

.garden-grid {
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:15px;
  max-width:850px;
  margin:20px auto;
}

.garden-plot {
  background:#b5d5ff0a;
  border:1px solid #9bb7d344;
  border-radius:18px;
  padding:15px 8px;
}

.garden-plot h3 {
  font-size:15px;
  font-weight:normal;
  margin:8px 0;
}

.garden-plot p {
  font-size:11px;
  color:#afc4da;
}

.garden-plot button {
  padding:9px 12px;
  font-size:11px;
}

.garden-plot button:disabled {
  opacity:.4;
  cursor:default;
  transform:none;
  box-shadow:none;
}

.plant-art {
  width:100%;
  max-width:130px;
  height:130px;
  overflow:visible;
}

.plant-sway {
  transform-origin:60px 110px;
  animation:plantSway 5s ease-in-out infinite;
}

@keyframes plantSway {
  0%,100% {transform:rotate(-3deg)}
  50% {transform:rotate(3deg)}
}

.garden-progress {
  height:4px;
  margin:12px 8px;
  background:#ffffff15;
  border-radius:10px;
  overflow:hidden;
}

.garden-progress div {
  height:100%;
  background:linear-gradient(90deg,#648eb7,#b2d8d3);
  transition:width 1s;
}

.garden-select {
  width:100%;
  max-width:170px;
  padding:9px;
  background:#132d46;
  color:#eae5d9;
  border:1px solid #9bb7d366;
  border-radius:8px;
  margin:8px 0;
  font-family:inherit;
}

.garden-return {
  margin:15px;
}

.garden-sparkle {
  animation:gardenSparkle 2s infinite alternate;
}

@keyframes gardenSparkle {
  from {opacity:.2}
  to {opacity:1}
}

@media(max-width:600px) {
  .garden-grid {
    grid-template-columns:repeat(2,minmax(0,1fr));
  }
}

@media(prefers-reduced-motion:reduce) {
  .plant-sway,.garden-sparkle {
    animation:none;
  }
}
`;

document.head.appendChild(style);

const screen = document.createElement("div");
screen.id = "garden-screen";

document.getElementById("world").appendChild(screen);

/* Plant illustrations */

function plantArt(plant) {

  const day = plant ? plant.day : 0;
  const color = plant
    ? flowers[plant.type].color
    : "#ffffff";

  let growth = "";

  if (plant) {

    const height = 12 + day * 8;
    const top = 110 - height;

    growth += `
      <path d="M60 110 Q55 80 60 ${top}"
        fill="none"
        stroke="#83b5a1"
        stroke-width="3"/>
    `;

    for (let i = 0; i < Math.min(day+1,5); i++) {

      const y = 101-i*10;
      const side = i%2===0 ? -1 : 1;

      growth += `
        <ellipse
          cx="${60+side*9}"
          cy="${y}"
          rx="12" ry="5"
          fill="#83b5a1"
          transform="rotate(${side*-30}
            ${60+side*9} ${y})"/>
      `;
    }

    if (day >= 7) {

      for (let i=0;i<6;i++) {

        growth += `
          <ellipse
            cx="60" cy="${top-10}"
            rx="7" ry="12"
            fill="${color}"
            transform="rotate(${i*60}
              60 ${top})"/>
        `;
      }

      growth += `
        <circle cx="60" cy="${top}"
          r="6" fill="#f4dca2"/>

        <g class="garden-sparkle"
          fill="#fff0c4">
          <circle cx="30" cy="${top-8}" r="2"/>
          <circle cx="89" cy="${top+5}" r="2"/>
          <circle cx="78" cy="${top-22}" r="1.5"/>
        </g>
      `;

    } else if (day >= 4) {

      growth += `
        <ellipse cx="60" cy="${top}"
          rx="6" ry="9" fill="${color}"/>
      `;
    }

  }

  return `
    <svg class="plant-art" viewBox="0 0 120 150">

      <ellipse cx="60" cy="143"
        rx="31" ry="5" fill="#07142688"/>

      <g class="plant-sway">
        ${growth}
      </g>

      <path d="M34 109 L40 138
        Q60 146 80 138 L86 109Z"
        fill="#6f8da7"
        stroke="#adc5da"/>

      <ellipse cx="60" cy="109"
        rx="26" ry="8"
        fill="#4b4543"
        stroke="#adc5da"/>

      <path d="M43 120 Q60 126 77 120"
        fill="none"
        stroke="#d0dce5"
        opacity=".5"/>

    </svg>
  `;
}

/* Planting */

function plantSeed(slot,type) {

  if (plants[slot]) return;

  plants[slot] = {
    type:Number(type),
    day:0,
    lastWater:null
  };

  saveGarden();
  renderGarden();
}

/* Daily watering */

function waterPlant(slot) {

  const plant = plants[slot];

  if (!plant) return;
  if (plant.day >= 7) return;
  if (plant.lastWater === today()) return;

  plant.day += 1;
  plant.lastWater = today();

  saveGarden();
  renderGarden();
}

/* Garden interface */

function renderGarden() {

  const planted = plants.filter(Boolean).length;

  const bloomed = plants.filter(
    p => p && p.day >= 7
  ).length;

  const watered = plants.filter(
    p => p && p.lastWater === today()
  ).length;

  screen.innerHTML = `
    <div style="font-size:25px;color:#e6d8b5">
      ☾
    </div>

    <div class="garden-heading">
      The Moonlit Garden
    </div>

    <div class="garden-subtitle">
      Good things take time to grow.
    </div>

    <div class="garden-stats">

      <div class="garden-stat">
        <strong>${planted}/6</strong>
        <span>Planted</span>
      </div>

      <div class="garden-stat">
        <strong>${bloomed}</strong>
        <span>Bloomed</span>
      </div>

      <div class="garden-stat">
        <strong>${watered}</strong>
        <span>Watered today</span>
      </div>

    </div>

    <div class="garden-grid"
      id="garden-plots"></div>

    <p class="garden-subtitle">
      A little love every day
      makes a beautiful garden.
    </p>

    <button class="garden-return"
      id="leave-garden">
      ← Return to my world
    </button>
  `;

  const grid = document.getElementById("garden-plots");

  for (let i=0;i<6;i++) {

    const plant = plants[i];
    const plot = document.createElement("div");

    plot.className = "garden-plot";

    if (!plant) {

      plot.innerHTML = `
        ${plantArt(null)}
        <h3>Empty Pot</h3>
        <p>A new beginning awaits.</p>

        <select class="garden-select">
          ${flowers.map((f,index)=>
            `<option value="${index}">
              ${f.name}
            </option>`
          ).join("")}
        </select>

        <button>Plant seed ✦</button>
      `;

      plot.querySelector("button").onclick = () => {

        plantSeed(
          i,plot.querySelector("select").value
        );

      };

    } else {

      const complete = plant.day >= 7;
      const done = plant.lastWater === today();

      const stage = complete ? "In full bloom"
        : plant.day >= 4 ? "Budding"
        : plant.day >= 2 ? "Growing"
        : plant.day >= 1 ? "Sprouting"
        : "Seed planted";

      plot.innerHTML = `
        ${plantArt(plant)}

        <h3>${flowers[plant.type].name}</h3>

        <p>${stage} · Day ${plant.day}/7</p>

        <div class="garden-progress">
          <div style="width:${plant.day/7*100}%">
          </div>
        </div>

        <button ${complete||done?"disabled":""}>
          ${complete
            ? "✦ Bloomed"
            : done
            ? "✓ Watered today"
            : "💧 Water plant"}
        </button>
      `;

      plot.querySelector("button").onclick =
        () => waterPlant(i);

    }

    grid.appendChild(plot);

  }

  document.getElementById("leave-garden").onclick =
    () => {

      portalTransition(() => {
        screen.style.display = "none";
      });

    };

}

/* Open garden from portal menu */

document.addEventListener("click",event => {

  const button = event.target.closest(
    ".destination-option"
  );

  if (!button) return;

  if (button.textContent.trim()
      !== "Enter Garden  ✦") return;

  event.preventDefault();
  event.stopImmediatePropagation();

  portalTransition(() => {

    document.getElementById(
      "destination-menu"
    ).style.display = "none";

    renderGarden();
    screen.style.display = "block";

  });

},true);

})();
