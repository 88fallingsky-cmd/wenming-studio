
/* DREAMSCAPE — Cloud Save */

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
  getDoc,
  setDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

/* FIREBASE CONFIGURATION */

const firebaseConfig = {
  apiKey: "AIzaSyDpEvurQH6fpFieOIXp66b2WSyAtiwi7vM",
  authDomain: "wenming-studio.firebaseapp.com",
  projectId: "wenming-studio",
  storageBucket: "wenming-studio.firebasestorage.app",
  messagingSenderId: "753846244230",
  appId: "1:753846244230:web:55a9478c009ac57a321207",
  measurementId: "G-3GR59ECM0V"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

provider.setCustomParameters({
  prompt:"select_account"
});

/* DREAMSCAPE SAVE FILES */

const keys = {
  garden:"dreamscape-garden-v1",
  pet:"dreamscape-pet-v1",
  mood:"dreamscape-mood-v1",
  magic:"dreamscape-magic-v1"
};

const ownerKey = "dreamscape-cloud-owner";

let currentUser = null;
let ready = false;
let saving = false;
let conflict = false;
let baseline = {};
let unsubscribe = null;
let generation = 0;

/* INTERFACE */

const style = document.createElement("style");

style.textContent = `
#cloud-panel {
  position:absolute;
  bottom:18px;
  right:20px;
  z-index:9;
  text-align:right;
  font-family:Georgia,serif;
}

#cloud-login {
  padding:9px 17px;
  font-size:12px;
  color:#eadbc0;
  background:#0b1936dd;
  border:1px solid #c6b38c88;
  border-radius:20px;
  backdrop-filter:blur(8px);
}

#cloud-status {
  font-size:10px;
  margin-top:7px;
  color:#d1dfef;
  text-shadow:0 1px 5px #000;
}

#cloud-reload {
  display:none;
  padding:7px 14px;
  margin-top:7px;
  font-size:11px;
}

#cloud-guard {
  position:absolute;
  inset:0;
  z-index:100;
  display:none;
  align-items:center;
  justify-content:center;
  background:#071426f5;
  padding:25px;
  text-align:center;
}

#cloud-guard-card {
  max-width:420px;
  color:#eadbc0;
  line-height:1.7;
}
`;

document.head.appendChild(style);

const panel = document.createElement("div");

panel.id = "cloud-panel";

panel.innerHTML = `
  <button id="cloud-login">
    ☁ Connect my world
  </button>

  <div id="cloud-status">
    Local save
  </div>

  <button id="cloud-reload">
    Refresh my world
  </button>
`;

document.getElementById("world")
  .appendChild(panel);

const guard = document.createElement("div");

guard.id = "cloud-guard";

guard.innerHTML = `
  <div id="cloud-guard-card">
    <h2>✦ Dreamscape ✦</h2>
    <p id="cloud-guard-message"></p>
    <button id="cloud-guard-action">
      Continue
    </button>
  </div>
`;

document.getElementById("world")
  .appendChild(guard);

const loginButton =
  document.getElementById("cloud-login");

const reloadButton =
  document.getElementById("cloud-reload");

function status(message) {
  document.getElementById("cloud-status")
    .textContent = message;
}

function blockWorld(message,label,action) {

  guard.style.display = "flex";

  document.getElementById(
    "cloud-guard-message"
  ).textContent = message;

  const button = document.getElementById(
    "cloud-guard-action"
  );

  button.textContent = label;
  button.onclick = action;

}

function unblockWorld() {
  guard.style.display = "none";
}

/* LOCAL STORAGE */

function readLocal() {

  const data = {};

  for(const [name,key] of Object.entries(keys)) {

    const raw = localStorage.getItem(key);

    if(raw !== null) {
      try {
        data[name] = JSON.parse(raw);
      } catch {}
    }

  }

  return data;

}

function same(a,b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function applyLocal(data) {

  for(const [name,key] of Object.entries(keys)) {

    if(Object.prototype.hasOwnProperty.call(
      data,name
    )) {

      localStorage.setItem(
        key,JSON.stringify(data[name])
      );

    } else {

      localStorage.removeItem(key);

    }

  }

}

function clearLocal() {

  Object.values(keys).forEach(key => {
    localStorage.removeItem(key);
  });

  localStorage.removeItem(ownerKey);

}

/* GOOGLE LOGIN */

async function login() {

  try {

    status("Connecting...");

    await signInWithPopup(auth,provider);

  } catch(error) {

    console.error(error);
    status("Login failed — try again");

    if(localStorage.getItem(ownerKey)) {

      blockWorld(
        "Please sign in to protect your saved world.",
        "Sign in with Google",
        login
      );

    }

  }

}

/* LOAD CLOUD DATA */

async function loadCloud(user,session) {

  ready = false;
  conflict = false;

  const ref = doc(db,"dreamscape",user.uid);

  blockWorld(
    "Connecting to your saved world...",
    "Retry",
    () => location.reload()
  );

  try {

    const snapshot = await getDoc(ref);

    if(session !== generation) return;

    const local = readLocal();

    const owner =
      localStorage.getItem(ownerKey);

    let cloud = snapshot.exists()
      ? snapshot.data().progress || {}
      : {};

    if(!snapshot.exists()) {

      let initial = {};

      if(!owner || owner === user.uid) {

        const migrate =
          Object.keys(local).length > 0 &&
          confirm(
            "Import this device's existing Dreamscape progress into your Google account?"
          );

        if(migrate) initial = local;

      }

      cloud = await runTransaction(
        db,
        async transaction => {

          const latest =
            await transaction.get(ref);

          if(latest.exists()) {

            return latest.data().progress || {};

          }

          transaction.set(ref,{
            progress:initial,
            updatedAt:serverTimestamp()
          });

          return initial;

        }
      );

    } else if(
      !owner &&
      Object.keys(local).length > 0 &&
      !same(local,cloud)
    ) {

      const proceed = confirm(
        "Your account already has a saved world. Load the cloud version? Existing local progress will be kept in a browser backup."
      );

      if(!proceed) {

        await signOut(auth);
        return;

      }

    }

    if(session !== generation) return;

    const needsReload = !same(local,cloud);

    if(needsReload) {

      localStorage.setItem(
        "dreamscape-backup-" + Date.now(),
        JSON.stringify({
          owner:owner,
          progress:local
        })
      );

      applyLocal(cloud);

    }

    localStorage.setItem(ownerKey,user.uid);

    baseline = cloud;

    if(needsReload) {

      location.reload();
      return;

    }

    ready = true;

    status("☁ Cloud connected");
    unblockWorld();

    watchCloud(ref,session);

  } catch(error) {

    console.error(error);

    status("Cloud connection failed");

    blockWorld(
      "Your saved world could not be loaded. Local progress has not been intentionally deleted.",
      "Retry connection",
      () => location.reload()
    );

  }

}

/* AUTOMATIC SAVE */

async function saveCloud() {

  if(
    !ready ||
    !currentUser ||
    saving ||
    conflict
  ) return;

  const local = readLocal();

  if(same(local,baseline)) return;

  saving = true;

  const session = generation;

  const ref = doc(
    db,"dreamscape",currentUser.uid
  );

  const expected = baseline;

  try {

    status("☁ Saving...");

    await runTransaction(
      db,
      async transaction => {

        const snapshot =
          await transaction.get(ref);

        const remote = snapshot.exists()
          ? snapshot.data().progress || {}
          : {};

        if(!same(remote,expected)) {
          throw new Error("SYNC_CONFLICT");
        }

        transaction.set(ref,{
          progress:local,
          updatedAt:serverTimestamp()
        });

      }
    );

    if(session !== generation) return;

    baseline = local;

    status("☁ All memories saved");

  } catch(error) {

    if(session !== generation) return;

    if(error.message === "SYNC_CONFLICT") {

      conflict = true;

      status("Another device updated your world");

      reloadButton.style.display = "inline-block";

    } else {

      console.error(error);
      status("Offline or save failed — retrying");

    }

  } finally {

    saving = false;

  }

}

/* DETECT CHANGES FROM OTHER DEVICES */

function watchCloud(ref,session) {

  if(unsubscribe) unsubscribe();

  unsubscribe = onSnapshot(
    ref,
    snapshot => {

      if(
        session !== generation ||
        !ready ||
        saving ||
        snapshot.metadata.hasPendingWrites ||
        snapshot.metadata.fromCache
      ) return;

      const remote = snapshot.exists()
        ? snapshot.data().progress || {}
        : {};

      if(!same(remote,baseline)) {

        conflict = true;

        status("New memories from another device");

        reloadButton.style.display =
          "inline-block";

      }

    },
    error => {
      console.error(error);
      status("Cloud connection interrupted");
    }
  );

}

/* RELOAD REMOTE WORLD */

reloadButton.onclick = () => {

  if(confirm(
    "Load the latest cloud save? Unsynced local changes will be kept in a browser backup."
  )) {

    localStorage.setItem(
      "dreamscape-backup-" + Date.now(),
      JSON.stringify({
        owner:currentUser?.uid,
        progress:readLocal()
      })
    );

    location.reload();

  }

};

/* LOGOUT */

async function logout() {

  if(!confirm(
    "Disconnect your Google account from this device?"
  )) return;

  if(saving) {

    status("Please wait until saving finishes");
    return;

  }

  await saveCloud();

  if(
    conflict ||
    !same(readLocal(),baseline)
  ) {

    alert(
      "Some changes are not saved yet. Resolve the sync status before signing out."
    );

    return;

  }

  ready = false;

  if(unsubscribe) unsubscribe();

  try {

    await signOut(auth);

    clearLocal();

    location.reload();

  } catch(error) {

    console.error(error);
    location.reload();

  }

}

/* AUTHENTICATION STATE */

blockWorld(
  "Preparing your world...",
  "Retry",
  () => location.reload()
);

onAuthStateChanged(auth,async user => {

  generation++;

  const session = generation;

  ready = false;

  if(unsubscribe) {

    unsubscribe();
    unsubscribe = null;

  }

  currentUser = user;

  if(user) {

    loginButton.textContent = "☁ Disconnect";

    loginButton.onclick = logout;

    await loadCloud(user,session);

  } else {

    loginButton.textContent =
      "☁ Connect my world";

    loginButton.onclick = login;

    status("Local save");

    if(localStorage.getItem(ownerKey)) {

      blockWorld(
        "This device contains an account's saved world. Sign in to continue.",
        "Sign in with Google",
        login
      );

    } else {

      unblockWorld();

    }

  }

});

/* CHECK FOR LOCAL CHANGES */

setInterval(saveCloud,5000);

window.addEventListener("online",saveCloud);

document.addEventListener(
  "visibilitychange",
  () => {

    if(document.visibilityState === "hidden") {
      saveCloud();
    }

  }
);
