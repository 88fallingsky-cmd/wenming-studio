/* DREAMSCAPE — Animated Winwin Storybook Upgrade */

(() => {

const cat = document.getElementById("little-soul");
const screen = document.getElementById("pet-screen");

if (!cat || !screen) return;

const style = document.createElement("style");

style.textContent = `

.winwin-art {
  display:block;
  width:100%;
  aspect-ratio:1;
  object-fit:contain;
  filter:drop-shadow(0 5px 12px #07142666);
  pointer-events:none;
}

#little-soul {
  width:clamp(70px,12%,150px);
}

#little-soul[data-facing="left"] img.winwin-art {
  transform:scaleX(-1) !important;
}

#little-soul[data-facing="right"] img.winwin-art {
  transform:scaleX(1) !important;
}

#pet-screen {
  background:#06132688;
  backdrop-filter:blur(5px);
}

.pet-card {
  position:relative;
  width:min(420px,90%);
  background:linear-gradient(
    145deg,#304664ee,#101e36f5
  );
  border:1px solid #c4b38d;
  outline:1px solid #c4b38d44;
  outline-offset:5px;
  border-radius:30px;
  box-shadow:0 0 50px #89a9d333;
}

.pet-card::before {
  content:"✦";
  position:absolute;
  top:12px;
  left:16px;
  color:#d7c49b;
  font-size:18px;
}

.pet-card::after {
  content:"☾";
  position:absolute;
  top:12px;
  right:16px;
  color:#d7c49b;
  font-size:18px;
}

.pet-portrait {
  width:180px;
  max-width:65%;
}

.pet-card h2 {
  font-size:40px;
  color:#f1dfbd;
  text-shadow:0 0 20px #d9c59b44;
}

.pet-card p {
  letter-spacing:.3px;
}

.pet-actions button {
  border:1px solid #c4b38d88;
  background:linear-gradient(
    145deg,#40557588,#20365088
  );
  color:#f1dfbd;
  font-size:14px;
}

.pet-actions button:hover {
  box-shadow:0 0 20px #b6d1ff55;
  border-color:#e8d8bd;
}

.pet-bond {
  border:1px solid #c4b38d55;
  height:8px;
}

.pet-bond div {
  background:linear-gradient(
    90deg,#739dcc,#d6e7ff,#e5cf9c
  );
}

#pet-message {
  color:#e8d8bd;
}

#close-pet {
  font-size:12px;
  border-color:#c4b38d88;
  color:#f1dfbd;
}

.pet-butterfly {
  filter:drop-shadow(0 0 8px #a9d9ff);
}

`;

document.head.appendChild(style);

/* Animation assets */

const assets = {

  idle: "winwin-idle.gif",

  walking: "winwin-walking.gif",

  happy: "winwin-happy.gif",

  sleeping: "winwin-sleeping.gif",

  curious: "winwin-curious.gif"

};

const reduced = matchMedia(
  "(prefers-reduced-motion: reduce)"
);

/* Preload all animations */

const preload = Object.values(assets).map(src => {

  const img = new Image();

  img.src = src;

  return img;

});

/* Detect Winwin's current state */

function state() {

  if (cat.classList.contains("sleeping")) {

    return "sleeping";

  }

  if (cat.classList.contains("happy")) {

    return "happy";

  }

  if (cat.classList.contains("walking")) {

    return "walking";

  }

  if (cat.classList.contains("curious")) {

    return "curious";

  }

  return "idle";

}

/* Update animation */

function update(container, mode) {

  if (!container) return;

  let img =
    container.querySelector(".winwin-art");

  const svg =
    container.querySelector("svg");

  if (!img && svg) {

    img = document.createElement("img");

    img.className = "winwin-art";

    img.alt =
      "Winwin, a fluffy black kitten";

    img.draggable = false;

    svg.replaceWith(img);

  }

  if (!img) return;

  img.onerror = () => {

    if (
      img.getAttribute("src") !== "winwin.png"
    ) {

      img.src = "winwin.png";

    }

  };

  const src = reduced.matches
    ? "winwin.png"
    : assets[mode];

  if (img.dataset.animation !== src) {

    img.dataset.animation = src;

    img.src = src;

  }

}

/* Synchronize world and pet menu */

function render() {

  const mode = state();

  update(cat, mode);

  const portrait =
    screen.querySelector(".pet-portrait");

  const portraitMode =
    mode === "walking" ||
    mode === "curious"
      ? "idle"
      : mode;

  update(portrait, portraitMode);

}

/* Observe changes in Winwin's behavior */

const catObserver = new MutationObserver(() => {

  render();

});

catObserver.observe(cat, {

  attributes:true,

  attributeFilter:["class"]

});

/* Observe pet menu */

const screenObserver = new MutationObserver(() => {

  render();

});

screenObserver.observe(screen, {

  childList:true,

  subtree:true

});

reduced.addEventListener("change", render);

/* Initialize Winwin */

render();

})();
