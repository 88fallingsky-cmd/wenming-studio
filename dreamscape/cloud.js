
/* DREAMSCAPE — Cloud Save V2 */

import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDocFromServer,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDpEvurQH6fpFieOIXp66b2WSyAtiwi7vM",
  authDomain: "wenming-studio.firebaseapp.com",
  projectId: "wenming-studio",
  storageBucket: "wenming-studio.firebasestorage.app",
  messagingSenderId: "753846244230",
  appId: "1:753846244230:web:55a9478c009ac57a321207"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const provider = new GoogleAuthProvider();

provider.setCustomParameters({
  prompt: "select_account"
});

const keys = {
  garden: "dreamscape-garden-v1",
  pet: "dreamscape-pet-v1",
  mood: "dreamscape-mood-v1",
  magic: "dreamscape-magic-v1"
};

const ownerKey = "dreamscape-cloud-owner";

let user = null;
let baseline = null;
let localBaseline = null;
let ready = false;
let busy = false;

/* INTERFACE */

const style = document.createElement("style");

style.textContent = `
#cloud-panel {
  position:absolute;
  right:20px;
  bottom:18px;
  z-index:9;
  text-align:right;
  color:#eadbc0;
}

#cloud-panel button {
  padding:8px 15px;
  margin:3px;
  font-size:11px;
  background:#0b1936dd;
  border:1px solid #c6b38c88;
  border-radius:20px;
}

#cloud-status {
  font-size:11px;
  margin-top:5px;
  text-shadow:0 1px 5px #000;
}

#cloud-lock {
  position:absolute;
  inset:0;
  z-index:100;
  display:none;
  align-items:center;
  justify-content:center;
  background:#071426;
  text-align:center;
  padding:25px;
}
`;

document.head.appendChild(style);

const panel = document.createElement("div");

panel.id = "cloud-panel";

panel.innerHTML = `
  <button id="cloud-login">☁ Connect</button>
  <button id="cloud-save" hidden>Save</button>
  <button id="cloud-load" hidden>Load</button>
  <div id="cloud-status">Local save</div>
`;

document.getElementById("world").appendChild(panel);

const lock = document.createElement("div");

lock.id = "cloud-lock";

lock.innerHTML = `
  <div>
    <h2>✦ Dreamscape ✦</h2>
    <p id="cloud-lock-message"></p>
    <button id="cloud-unlock">Sign in</button>
  </div>
`;

document.getElementById("world").appendChild(lock);

const loginButton = document.getElementById("cloud-login");
const saveButton = document.getElementById("cloud-save");
const loadButton = document.getElementById("cloud-load");

function status(text) {
  document.getElementById("cloud-status").textContent = text;
}

function protect(message, action, label) {

  lock.style.display = "flex";

  document.getElementById(
    "cloud-lock-message"
  ).textContent = message;

  const button = document.getElementById("cloud-unlock");

  button.textContent = label || "Sign in";
  button.onclick = action;

}

/* LOCAL DATA */

function readLocal() {

  const data = {};

  for (const [name, key] of Object.entries(keys)) {

    const raw = localStorage.getItem(key);

    if (raw !== null) {
      data[name] = JSON.parse(raw);
    }

  }

  return data;

}

function normalize(value) {

  if (Array.isArray(value)) {
    return value.map(normalize);
  }

  if (value && typeof value === "object") {

    return Object.fromEntries(
      Object.keys(value).sort().map(
        key => [key, normalize(value[key])]
      )
    );

  }

  return value;

}

function same(a, b) {

  return JSON.stringify(normalize(a)) ===
         JSON.stringify(normalize(b));

}

function backup() {

  localStorage.setItem(
    "dreamscape-manual-backup-" + Date.now(),
    JSON.stringify(readLocal())
  );

}

function restore(data) {

  backup();

  for (const [name, key] of Object.entries(keys)) {

    if (Object.hasOwn(data, name)) {

      localStorage.setItem(
        key, JSON.stringify(data[name])
      );

    } else {

      localStorage.removeItem(key);

    }

  }

}

function timeout(promise) {

  let timer;

  return Promise.race([

    promise,

    new Promise((_, reject) => {

      timer = setTimeout(() => {

        reject(new Error("Connection timeout"));

      }, 15000);

    })

  ]).finally(() => clearTimeout(timer));

}

/* LOGIN */

async function login() {

  try {

    status("Connecting...");

    await signInWithPopup(auth, provider);

  } catch (error) {

    console.error(error);
    status("Login failed");

  }

}

/* CHECK CLOUD */

async function connect() {

  if (!user || busy) return;

  ready = false;
  busy = true;

  const account = user.uid;

  try {

    status("Checking cloud...");

    const ref = doc(db, "dreamscape", account);

    const snapshot = await timeout(
      getDocFromServer(ref)
    );

    if (auth.currentUser?.uid !== account) return;

    const remote = snapshot.exists()
      ? snapshot.data().progress || {}
      : {};

    const local = readLocal();
    const owner = localStorage.getItem(ownerKey);

    baseline = remote;
    localBaseline = local;

    saveButton.hidden = false;
    loadButton.hidden = false;

    if (owner && owner !== account) {

      protect(
        "This device contains another account's progress.",
        logout,
        "Sign out"
      );

      return;

    }

    lock.style.display = "none";

    if (!Object.keys(remote).length) {

      status("Cloud empty — click Save");

    } else if (!same(local, remote)) {

      status("Cloud available — choose Load or Save");

    } else {

      localStorage.setItem(ownerKey, account);

      ready = true;
      status("☁ Cloud connected");

    }

  } catch (error) {

    console.error(error);
    status("Connection failed — click Connect again");

    if (localStorage.getItem(ownerKey)) {

      protect(
        "Could not verify your saved account.",
        connect,
        "Retry"
      );

    }

  } finally {

    busy = false;

  }

}

/* SAVE */

async function save(manual = false) {

  if (!user || busy || baseline === null) return;

  if (!manual && !ready) return;

  const account = user.uid;
  const owner = localStorage.getItem(ownerKey);

  if (owner && owner !== account) return;

  const local = readLocal();

  if (!manual && same(local, localBaseline)) return;

  if (manual) {

    if (!confirm(
      "Save this device's progress to your Google account?"
    )) return;

    backup();

  }

  busy = true;

  try {

    status("☁ Saving...");

    const ref = doc(db, "dreamscape", account);

    const expected = baseline;

    await runTransaction(db, async transaction => {

      const snapshot = await transaction.get(ref);

      const remote = snapshot.exists()
        ? snapshot.data().progress || {}
        : {};

      if (!same(remote, expected)) {

        throw new Error("SYNC_CONFLICT");

      }

      transaction.set(ref, {
        progress: local,
        updatedAt: serverTimestamp()
      });

    });

    if (auth.currentUser?.uid !== account) return;

    baseline = local;
    localBaseline = local;

    localStorage.setItem(ownerKey, account);

    ready = true;

    status("☁ All memories saved");

  } catch (error) {

    console.error(error);

    ready = false;

    status(
      error.message === "SYNC_CONFLICT"
        ? "Cloud changed — check Load"
        : "Save failed — try again"
    );

  } finally {

    busy = false;

  }

}

/* LOAD */

async function load() {

  if (!user || busy) return;

  const account = user.uid;

  const owner = localStorage.getItem(ownerKey);

  if (owner && owner !== account) return;

  busy = true;

  try {

    status("Reading cloud...");

    const snapshot = await timeout(
      getDocFromServer(
        doc(db, "dreamscape", account)
      )
    );

    if (auth.currentUser?.uid !== account) return;

    const remote = snapshot.exists()
      ? snapshot.data().progress || {}
      : {};

    if (!Object.keys(remote).length) {

      status("Cloud empty — local data protected");
      return;

    }

    if (window.self === window.top) {
  if (!confirm(
    "Load cloud progress? Your current progress will be backed up."
  )) {
    status("Load cancelled");
    return;
  }
}

    restore(remote);

    localStorage.setItem(ownerKey, account);

    ready = false;

    status("Cloud loaded — refresh manually");

    protect(
      "Your cloud memories are ready.",
      () => location.reload(),
      "Refresh my world"
    );

  } catch (error) {

    console.error(error);
    status("Load failed — local data protected");

  } finally {

    busy = false;

  }

}

/* LOGOUT */

async function logout() {

  if (busy) return;

  if (!confirm("Disconnect your account?")) return;

  if (ready) await save();

  const owner = localStorage.getItem(ownerKey);

  if (owner === user?.uid &&
      !same(readLocal(), localBaseline)) {

    alert("Please save your changes first.");
    return;

  }

  ready = false;

  try {

    if (owner === user?.uid) {

      backup();

      Object.values(keys).forEach(
        key => localStorage.removeItem(key)
      );

      localStorage.removeItem(ownerKey);

    }

    await signOut(auth);

    protect(
      "Account disconnected.",
      () => location.reload(),
      "Return to Dreamscape"
    );

  } catch (error) {

    console.error(error);
    status("Disconnect failed");

  }

}

/* AUTH STATE */

protect(
  "Checking your world...",
  login,
  "Connect"
);

onAuthStateChanged(auth, async account => {

  user = account;
  ready = false;
  baseline = null;

  if (account) {

    loginButton.textContent = "☁ Disconnect";

    loginButton.onclick = () => {

      if (baseline === null) connect();
      else logout();

    };

    await connect();

  } else {

    loginButton.textContent = "☁ Connect";
    loginButton.onclick = login;

    saveButton.hidden = true;
    loadButton.hidden = true;

    status("Local save");

    if (localStorage.getItem(ownerKey)) {

      protect(
        "Sign in to access your saved world.",
        login,
        "Sign in with Google"
      );

    } else {

      lock.style.display = "none";

    }

  }

});

saveButton.onclick = () => save(true);
loadButton.onclick = load;

/* AUTO SAVE */

setInterval(() => save(), 10000);

window.addEventListener("online", () => save());
