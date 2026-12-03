
/* DREAMSCAPE — Winwin Storybook Upgrade */

(() => {

const cat = document.getElementById("little-soul");
const screen = document.getElementById("pet-screen");

if (!cat || !screen) return;

const style = document.createElement("style");

style.textContent = `

.winwin-art {
  display:block;
  width:100%;
  object-fit:contain;
  filter:drop-shadow(0 5px 12px #07142666);
  animation:winwinBreath 4s ease-in-out infinite;
}

@keyframes winwinBreath {
  0%,100% {transform:scale(1)}
  50% {transform:scale(1.025)}
}

#little-soul {
  width:clamp(70px,12%,150px);
}

#little-soul.walking .winwin-art {
  animation:catWalk .4s infinite alternate;
}

#little-soul.sleeping .winwin-art {
  transform:scaleY(.85);
  transform-origin:bottom;
  animation:none;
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

@media(prefers-reduced-motion:reduce) {
  .winwin-art {
    animation:none!important;
  }
}

`;

document.head.appendChild(style);

/* Replace temporary SVG with Winwin artwork */

function replaceCat(container) {

  const svg = container.querySelector("svg");

  if (!svg) return;

  if (svg.dataset.upgrading === "true") return;

  svg.dataset.upgrading = "true";

  const img = document.createElement("img");

  img.className = "winwin-art";
  img.alt = "Winwin, a fluffy black kitten";
  img.draggable = false;

  img.onload = () => {

    if (svg.isConnected) {
      svg.replaceWith(img);
    }

  };

  img.onerror = () => {

    console.warn(
      "Winwin artwork is not available yet."
    );

  };

  img.src = "assets/winwin.png";

}

replaceCat(cat);

/* Update portrait whenever pet menu opens */

const observer = new MutationObserver(() => {

  const portrait =
    screen.querySelector(".pet-portrait");

  if (portrait) replaceCat(portrait);

});

observer.observe(screen,{
  childList:true,
  subtree:true
});

})();
