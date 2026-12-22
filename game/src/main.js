// Rendering and input for The Cartographer's Vault.
// Draws the room, the inventory bar and the close-up panels, and routes
// clicks, keys and hints into the puzzle logic.
import {
  DIAL_SYMBOLS, ITEMS, currentHint, currentObjective, freshState, locksOpen,
} from "./state.js";
import {
  deskCloseup, doorCloseup, journalCloseup, orreryCloseup, paintingCloseup,
  roomScene, ventCloseup, windowCloseup,
} from "./art.js";
import {
  escape, handleRoomClick, pressKeypad, readJournal, turnDial, turnOrrery,
} from "./puzzles.js";
import { playClick, setSoundEnabled } from "./audio.js";

const $ = (id) => document.getElementById(id);
let state = freshState();
let closeupName = null;
let soundOn = true;
let toastTimer = null;

const CLOSEUPS = {
  desk: { title: "The cartographer's desk", art: () => deskCloseup(state) },
  journal: { title: "The torn journal", art: () => journalCloseup() },
  painting: { title: "“The Keeper's Sky”", art: () => paintingCloseup() },
  orrery: { title: "The brass orrery", art: () => orreryCloseup(state) },
  door: { title: "The iron door — three locks", art: () => doorCloseup(state) },
  vent: { title: "The vent grille", art: () => ventCloseup(state) },
  window: { title: "The rising tide", art: () => windowCloseup() },
};

const ui = {
  say(text) { $("log").textContent = text; },
  toast(text) {
    const el = $("toast");
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 3400);
  },
  openCloseup(name) {
    closeupName = name;
    renderCloseup();
    $("closeup").hidden = false;
  },
  closeCloseup() {
    closeupName = null;
    $("closeup").hidden = true;
  },
  shakeCloseup() {
    const el = $("closeup");
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
  },
  showEnding() {
    const secs = Math.floor((Date.now() - state.startedAt) / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, "0");
    const ss = String(secs % 60).padStart(2, "0");
    const rating = state.hintsUsed === 0 ? "without a single hint — the keeper would approve"
      : state.hintsUsed <= 2 ? "with barely a nudge"
      : "with the room whispering help";
    $("ending-text").textContent =
      `Salt air, wet stone, and the whole drowned coast below you. ` +
      `You escaped in ${mm}:${ss} and ${state.moves} moves, ${rating}. ` +
      `Behind you, the tide takes the chart room — but the charts, and you, are safe.`;
    $("ending").hidden = false;
  },
  refresh,
};

function renderRoom() {
  $("stage").innerHTML = roomScene(state);
  for (const el of $("stage").querySelectorAll(".hotspot")) {
    el.addEventListener("click", () => handleRoomClick(state, el.dataset.action, ui));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") handleRoomClick(state, el.dataset.action, ui);
    });
    el.addEventListener("mousemove", (e) => showTooltip(el.dataset.label, e));
    el.addEventListener("mouseleave", () => { $("tooltip").hidden = true; });
  }
}

function showTooltip(label, event) {
  const tip = $("tooltip");
  const wrap = $("stage-wrap").getBoundingClientRect();
  tip.textContent = label;
  tip.style.left = `${event.clientX - wrap.left}px`;
  tip.style.top = `${event.clientY - wrap.top}px`;
  tip.hidden = false;
}

function renderInventory() {
  const box = $("inventory");
  box.innerHTML = "";
  const slots = Math.max(5, state.inventory.length);
  for (let i = 0; i < slots; i++) {
    const id = state.inventory[i];
    const slot = document.createElement("div");
    if (id) {
      slot.className = "inv-slot filled" + (state.selected === id ? " selected" : "");
      slot.innerHTML = `<span class="inv-icon">${ITEMS[id].icon}</span>` +
        `<span class="inv-name">${ITEMS[id].name}</span>`;
      slot.title = id === "journal" ? "Click to read" : "Click to select, then click where to use it";
      slot.addEventListener("click", () => {
        if (id === "journal") {
          readJournal(state, ui);
        } else {
          state.selected = state.selected === id ? null : id;
          playClick();
          ui.say(state.selected
            ? `${ITEMS[id].name} in hand. Now click where to use it.`
            : `${ITEMS[id].name} back in your pocket.`);
          refresh();
        }
      });
    } else {
      slot.className = "inv-slot";
      slot.innerHTML = `<span class="inv-name">empty</span>`;
    }
    box.appendChild(slot);
  }
}

function keypadControls() {
  const f = state.flags;
  const wrap = document.createElement("div");
  wrap.style.display = "flex";
  wrap.style.gap = "18px";
  wrap.style.alignItems = "center";
  const display = document.createElement("div");
  display.className = "keypad-display";
  display.textContent = f.keypadOpen ? "OPEN" : (state.keypadEntry.padEnd(4, "·"));
  const grid = document.createElement("div");
  grid.className = "keypad-grid";
  for (const d of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"]) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = d;
    b.addEventListener("click", () => {
      if (d === "⌫") {
        state.keypadEntry = state.keypadEntry.slice(0, -1);
        refresh();
      } else {
        pressKeypad(state, d, ui);
      }
    });
    grid.appendChild(b);
  }
  wrap.append(display, grid);
  return wrap;
}

function dialControls() {
  const names = ["First dial", "Second dial", "Third dial"];
  const row = document.createElement("div");
  row.className = "dial-row";
  state.dials.forEach((value, i) => {
    const cell = document.createElement("div");
    cell.className = "dial";
    const face = document.createElement("button");
    face.type = "button";
    face.className = "dial-face";
    face.textContent = DIAL_SYMBOLS[value];
    face.title = "Click to turn";
    face.addEventListener("click", () => turnDial(state, i, ui));
    const label = document.createElement("div");
    label.className = "dial-name";
    label.textContent = names[i];
    cell.append(face, label);
    row.appendChild(cell);
  });
  return row;
}

function renderCloseup() {
  if (!closeupName) return;
  const spec = CLOSEUPS[closeupName];
  $("closeup-title").textContent = spec.title;
  $("closeup-art").innerHTML = spec.art();
  const controls = $("closeup-controls");
  controls.innerHTML = "";
  const f = state.flags;
  if (closeupName === "door") {
    controls.append(keypadControls(), dialControls());
    $("closeup-text").textContent = locksOpen(state) === 3
      ? "All three locks hang open."
      : "Padlock, keypad, dial lock. Type the four numbers, turn the three dials, and mind the brass key.";
    if (locksOpen(state) === 3) {
      const push = document.createElement("button");
      push.type = "button";
      push.textContent = "Push the iron door open";
      push.addEventListener("click", () => escape(state, ui));
      controls.appendChild(push);
    }
  } else if (closeupName === "orrery") {
    const turn = document.createElement("button");
    turn.type = "button";
    turn.textContent = "Turn the crank";
    turn.addEventListener("click", () => turnOrrery(state, ui));
    controls.appendChild(turn);
    $("closeup-text").textContent = f.orreryTurned
      ? "The rings glow 4 · 1 · 8 · 6 — the keypad's numbers."
      : "Brass planets on brass rings, frozen mid-orbit. The journal said the orrery keeps the numbers.";
  } else if (closeupName === "desk") {
    $("closeup-text").textContent = f.drawerOpen
      ? "The drawer stands open. The chart on top shows a coast that drowned a century ago."
      : "A locked drawer, a chart of the drowned coast, and a lamp still burning. Select the brass key and click the desk.";
  } else if (closeupName === "vent") {
    $("closeup-text").textContent = f.ventOpen
      ? "Sea air sighs through the open vent."
      : "Four screws hold the grille. Something in there rattles when the sea breathes in.";
  } else if (closeupName === "painting") {
    $("closeup-text").textContent =
      "Moon over waves, under one bright star — the same three symbols the dial lock carries. A clue hidden in plain sight.";
  } else if (closeupName === "journal") {
    $("closeup-text").textContent =
      "Brass, numbers, sky: the vent rattles, the orrery keeps the numbers, the painting keeps the sky.";
  } else if (closeupName === "window") {
    $("closeup-text").textContent =
      "Rain on the glass, a crescent moon, and black water at the third stair. The door is the only way up.";
  }
}

function refresh() {
  renderRoom();
  renderInventory();
  if (closeupName) renderCloseup();
  $("moves").textContent = String(state.moves);
  $("locks").textContent = `${locksOpen(state)} / 3`;
  $("objective").textContent = currentObjective(state);
}

function tickClock() {
  if (state.flags.escaped) return;
  const secs = Math.floor((Date.now() - state.startedAt) / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");
  $("clock").textContent = `${mm}:${ss}`;
}

function restart() {
  state = freshState();
  ui.closeCloseup();
  $("ending").hidden = true;
  ui.say("You wake on the chart-room floor. The iron door is locked three ways, and the tide is coming up the stairs.");
  refresh();
}

$("closeup-close").addEventListener("click", () => ui.closeCloseup());
$("hint-btn").addEventListener("click", () => {
  state.hintsUsed += 1;
  playClick();
  ui.say(currentHint(state));
});
$("sound-btn").addEventListener("click", (e) => {
  soundOn = !soundOn;
  setSoundEnabled(soundOn);
  e.target.textContent = soundOn ? "Sound on" : "Sound off";
});
$("restart-btn").addEventListener("click", restart);
$("again-btn").addEventListener("click", restart);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") ui.closeCloseup();
  else if (e.key === "h" || e.key === "H") $("hint-btn").click();
  else if (closeupName === "door" && /^[0-9]$/.test(e.key)) pressKeypad(state, e.key, ui);
  else if (closeupName === "door" && e.key === "Backspace") {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
    refresh();
  }
});

setInterval(tickClock, 500);
restart();
