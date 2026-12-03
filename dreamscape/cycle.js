
/* DREAMSCAPE — Day & Night Cycle */

(() => {

const world = document.getElementById("world");
const background = document.getElementById("background");

const style = document.createElement("style");

style.textContent = `

#cycle-light {
  position:absolute;
  inset:0;
  pointer-events:none;
  z-index:2;
  transition:background 3s ease,
             opacity 3s ease;
  mix-blend-mode:screen;
}

#cycle-shade {
  position:absolute;
  inset:0;
  pointer-events:none;
  z-index:2;
  transition:background 3s ease;
}

#cycle-label {
  margin-top:10px;
  font-size:11px;
  letter-spacing:2px;
  color:#e8d7b5;
  font-style:italic;
}

#cycle-fireflies {
  position:absolute;
  inset:0;
  pointer-events:none;
  z-index:4;
  overflow:hidden;
  transition:opacity 3s ease;
}

.cycle-firefly {
  position:absolute;
  width:4px;
  height:4px;
  border-radius:50%;
  background:#fff3b0;
  box-shadow:0 0 8px #fff,
             0 0 15px #e5dc9b,
             0 0 25px #f9e7a0;
  animation:fireflyFloat 8s
            ease-in-out infinite;
}

@keyframes fireflyFloat {
  0%,100% {
    transform:translate(0,0);
    opacity:0;
  }
  25% {
    opacity:.9;
  }
  50% {
    transform:translate(25px,-35px);
    opacity:.5;
  }
  75% {
    transform:translate(-15px,-15px);
    opacity:1;
  }
}

#particles {
  transition:opacity 3s ease;
}

@media(prefers-reduced-motion:reduce) {
  .cycle-firefly {
    animation:none;
  }
}

`;

document.head.appendChild(style);

/* Lighting layers */

const light = document.createElement("div");
light.id = "cycle-light";

const shade = document.createElement("div");
shade.id = "cycle-shade";

background.append(light,shade);

/* Time indicator */

const label = document.createElement("div");
label.id = "cycle-label";

document.getElementById("clock")
  .appendChild(label);

/* Magical fireflies */

const fireflies = document.createElement("div");
fireflies.id = "cycle-fireflies";

background.appendChild(fireflies);

for(let i=0;i<24;i++) {

  const fly = document.createElement("div");

  fly.className = "cycle-firefly";

  fly.style.left =
    10 + Math.random()*80 + "%";

  fly.style.top =
    40 + Math.random()*50 + "%";

  fly.style.animationDelay =
    Math.random()*8 + "s";

  fly.style.animationDuration =
    6 + Math.random()*8 + "s";

  fireflies.appendChild(fly);

}

/* World atmosphere */

const phases = {

  morning: {

    name:"☀ Morning Glow",

    light:`radial-gradient(
      ellipse at 20% 10%,
      rgba(255,220,160,.32),
      transparent 75%
    )`,

    shade:"rgba(180,160,130,.03)",
    stars:.35,
    fireflies:.15

  },

  daylight: {

    name:"✧ Daylight",

    light:`radial-gradient(
      ellipse at 45% 15%,
      rgba(185,225,255,.38),
      rgba(135,190,230,.08) 75%
    )`,

    shade:"rgba(150,200,255,.02)",
    stars:.15,
    fireflies:0

  },

  sunset: {

    name:"☀ Golden Hour",

    light:`radial-gradient(
      ellipse at 80% 15%,
      rgba(255,190,120,.38),
      rgba(190,130,180,.08) 70%
    )`,

    shade:"rgba(100,50,100,.08)",
    stars:.65,
    fireflies:.65

  },

  night: {

    name:"☾ Midnight Dreams",

    light:`radial-gradient(
      ellipse at 50% 15%,
      rgba(130,170,255,.16),
      transparent 65%
    )`,

    shade:"rgba(3,12,35,.22)",
    stars:1,
    fireflies:1

  }

};

/* Determine current phase */

function getPhase(hour) {

  if(hour >= 5 && hour < 10)
    return "morning";

  if(hour >= 10 && hour < 17)
    return "daylight";

  if(hour >= 17 && hour < 19)
    return "sunset";

  return "night";

}

/* Apply atmosphere */

let activePhase = "";

function applyPhase(name) {

  const phase = phases[name];

  if(!phase) return;

  activePhase = name;

  world.dataset.cycle = name;

  light.style.background = phase.light;
  shade.style.background = phase.shade;

  document.getElementById("particles")
    .style.opacity = phase.stars;

  fireflies.style.opacity = phase.fireflies;

  label.textContent = phase.name;

}

/* Automatic time synchronization */

function updateCycle() {

  const hour = new Date().getHours();
  const phase = getPhase(hour);

  if(phase !== activePhase) {
    applyPhase(phase);
  }

}

updateCycle();

setInterval(updateCycle,30000);

/* Optional testing from browser console */

window.previewDreamscape = function(name) {

  if(name === "auto") {
    activePhase = "";
    updateCycle();
    return;
  }

  applyPhase(name);

};

})();
