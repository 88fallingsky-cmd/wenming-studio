
/* DREAMSCAPE — Interactive World */

const scene = document.getElementById("background");

const locations = [
  {
    name: "The Reading Room",
    icon: "📖",
    x: 8, y: 25, w: 25, h: 39,
    description: "A thousand lives between the pages.",
    destinations: ["The Reading Room"]
  },
  {
    name: "The Moonlit Garden",
    icon: "🌱",
    x: 52, y: 25, w: 16, h: 32,
    description: "Even the smallest things bloom with love.",
    destinations: ["Enter Garden"]
  },
  {
    name: "The Observatory",
    icon: "🔭",
    x: 71, y: 6, w: 18, h: 17,
    description: "An endless universe waiting to be discovered.",
    destinations: ["The Observatory"]
  },
  {
    name: "The Dream Gate",
    icon: "✦",
    x: 71.5, y: 30, w: 10, h: 28,
    description: "Where imagination knows no boundaries.",
    destinations: [
      "Beyond the Horizon",
      "The Wishing Well",
      "The Silent Sea"
    ]
  },
  {
    name: "The Reality Gate",
    icon: "☾",
    x: 87, y: 30, w: 10, h: 29,
    description: "Where little dreams become extraordinary realities.",
    destinations: [
      "The Lighthouse",
      "The Compass",
      "The Treasure Vault",
      "The Observatory"
    ]
  }
];


const pageLinks = {

  "The Lighthouse":
    "https://app.notion.com/p/wenming-studio-4285f1ba3020803890f5e20ab62c916a",

  "The Compass":
    "https://app.notion.com/p/life-planning-4285f1ba302080c8afeec11947930eb7",

  "Beyond the Horizon":
    "https://app.notion.com/p/goals-and-dreams-4285f1ba30208013b5c8ecc6c7fbc374",

  "The Treasure Vault":
    "https://app.notion.com/p/Money-4255f1ba3020808b8b8cd3db3a18152f",

  "Learning Center":
    "https://app.notion.com/p/learning-center-4285f1ba302080b688c2f2035435546c",

  "The Silent Sea":
    "https://app.notion.com/p/personal-journal-4285f1ba3020806b9998ef81eb190e35",

  "The Wishing Well":
    "https://app.notion.com/p/wishlist-4285f1ba3020809bbcb6c79a67d6f2e1",

  "The Reading Room":
    "https://app.notion.com/p/the-reading-room-4295f1ba3020806ea61ceb0f2a7942c5"

};

/* Interface styles */

const gameStyle = document.createElement("style");

gameStyle.textContent = `
.hotspot {
  position: absolute;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 20px;
  background: transparent;
  cursor: pointer;
  z-index: 5;
  transition: .4s;
}

.hotspot:hover,
.hotspot:focus-visible {
  transform: none;
  background: rgba(170,210,255,.12);
  border-color: rgba(220,235,255,.6);
  box-shadow:
    inset 0 0 30px #a5d5ff55,
    0 0 25px #a5d5ff66;
}

.hotspot-label {
  position: absolute;
  bottom: 8%;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  padding: 8px 14px;
  background: #10253be8;
  border: 1px solid #b8ad89;
  border-radius: 20px;
  color: #f3ead6;
  font-size: clamp(9px,1.3vw,14px);
  opacity: 0;
  transition: .4s;
  pointer-events: none;
}

.hotspot:hover .hotspot-label,
.hotspot:focus-visible .hotspot-label {
  opacity: 1;
}

#destination-menu {
  position: absolute;
  inset: 0;
  z-index: 15;
  display: none;
  align-items: center;
  justify-content: center;
  background: rgba(4,12,27,.65);
  backdrop-filter: blur(9px);
}

.destination-card {
  width: min(420px,85%);
  max-height: 85%;
  overflow: auto;
  padding: 30px;
  text-align: center;
  border: 1px solid #b8ad89;
  border-radius: 24px;
  background: linear-gradient(
    145deg,#203f60f5,#091a30f5
  );
  box-shadow: 0 0 60px #84baff44;
  animation: menuAppear .7s ease;
}

@keyframes menuAppear {
  from {
    opacity: 0;
    transform: scale(.8) translateY(20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.destination-card h2 {
  font-weight: normal;
  font-style: italic;
  color: #f4e9ce;
}

.destination-card p {
  font-size: 13px;
  color: #b8cde2;
  line-height: 1.6;
}

.destination-option {
  display: block;
  width: 100%;
  margin: 10px 0;
  padding: 12px;
  border-radius: 10px;
  font-size: 14px;
}

.destination-close {
  margin-top: 15px;
  border: none;
  background: transparent;
  font-size: 12px;
}

#portal-effect {
  position: absolute;
  inset: 0;
  z-index: 25;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    circle,#fff,#a6caff,#786bc9,#071426
  );
  transition: opacity .65s ease;
}

#particles {
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .hotspot, #portal-effect {
    transition: none;
  }

  .destination-card {
    animation: none;
  }
}
`;

document.head.appendChild(gameStyle);

/* Destination menu */

const menu = document.createElement("div");
menu.id = "destination-menu";
document.getElementById("world").appendChild(menu);

const portalEffect = document.createElement("div");
portalEffect.id = "portal-effect";
document.getElementById("world").appendChild(portalEffect);

let transitioning = false;

function portalTransition(action) {

  if (transitioning) return;

  transitioning = true;
  portalEffect.style.opacity = "1";

  setTimeout(() => {
    action();
    portalEffect.style.opacity = "0";
    transitioning = false;
  }, 650);

}

function openLocation(location) {

  portalTransition(() => {

    menu.innerHTML = "";

    const card = document.createElement("div");
    card.className = "destination-card";

    const symbol = document.createElement("div");
    symbol.style.fontSize = "36px";
    symbol.textContent = location.icon;

    const title = document.createElement("h2");
    title.textContent = location.name;

    const description = document.createElement("p");
    description.textContent = location.description;

    card.append(symbol, title, description);

    const status = document.createElement("p");
    status.setAttribute("role", "status");

    location.destinations.forEach(destination => {

      const button = document.createElement("button");

      button.className = "destination-option";
      button.textContent = destination + "  ✦";

      button.onclick = () => {

        if (pageLinks[destination]) {

          portalTransition(() => {
            window.open(pageLinks[destination], "_blank", "noopener,noreferrer");
          });

        } else {

          status.textContent =
            "This destination is still being built ♡";

        }

      };

      card.appendChild(button);

    });

    card.appendChild(status);

    const close = document.createElement("button");
    close.className = "destination-close";
    close.textContent = "← Return to my world";

    close.onclick = () => {

      portalTransition(() => {
        menu.style.display = "none";
      });

    };

    card.appendChild(close);
    menu.appendChild(card);
    menu.style.display = "flex";

  });

}

/* Interactive objects */

locations.forEach(location => {

  const hotspot = document.createElement("button");

  hotspot.className = "hotspot";
  hotspot.setAttribute("aria-label", location.name);

  hotspot.style.left = location.x + "%";
  hotspot.style.top = location.y + "%";
  hotspot.style.width = location.w + "%";
  hotspot.style.height = location.h + "%";

  const label = document.createElement("span");

  label.className = "hotspot-label";
  label.textContent = location.icon + " " + location.name;

  hotspot.appendChild(label);

  hotspot.onclick = () => openLocation(location);

  scene.appendChild(hotspot);

});

document.addEventListener("keydown", event => {

  if (event.key === "Escape") {
    menu.style.display = "none";
  }

});
