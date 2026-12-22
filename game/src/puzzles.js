// Puzzle logic: what happens when the player clicks each object, uses an
// inventory item on it, types on the keypad or turns the dials.
// The chain: rug → brass key → desk drawer → screwdriver + journal →
// vent → crank → orrery → keypad code; painting → dial symbols;
// brass key again → padlock. Three locks, then the door.
import {
  DIAL_ANSWER, KEYPAD_CODE, giveItem, hasItem, locksOpen,
} from "./state.js";
import {
  playClick, playDenied, playDialTurn, playEscape, playKeypadBeep,
  playOrrery, playPickup, playUnlock,
} from "./audio.js";

export function handleRoomClick(state, action, ui) {
  const f = state.flags;
  const selected = state.selected;
  state.moves += 1;

  switch (action) {
    case "rug": {
      if (!f.rugLifted) {
        f.rugLifted = true;
        giveItem(state, "brassKey");
        playPickup();
        ui.toast("🗝️ Found: Brass key");
        ui.say("Under the rug's corner, exactly where feet pass every day: a brass key, still warm from the lamp-lit floorboards.");
      } else {
        playClick();
        ui.say("The rug hides nothing else. Its woven diamond points at the door, as if it knew.");
      }
      break;
    }
    case "desk": {
      if (selected === "brassKey" && !f.drawerOpen) {
        f.drawerOpen = true;
        giveItem(state, "screwdriver");
        giveItem(state, "journal");
        state.selected = null;
        playUnlock();
        ui.toast("Drawer open: 🪛 Screwdriver + 📓 Torn journal");
        ui.say("The brass key turns sweetly. Inside: a screwdriver and a torn journal, smelling of salt and ink.");
      } else {
        playClick();
        ui.openCloseup("desk");
      }
      break;
    }
    case "painting": {
      playClick();
      ui.openCloseup("painting");
      ui.say("“The Keeper's Sky.” A crescent moon over waves, under one bright star. It has hung here all along, in plain sight.");
      break;
    }
    case "shelf": {
      playClick();
      ui.say("Charts of coasts that no longer exist. One spine is lettered: “When the sea breathes in, listen low.”");
      break;
    }
    case "window":
    case "telescope": {
      playClick();
      ui.openCloseup("window");
      ui.say("Through the glass: rain, a crescent moon, and the tide climbing the observatory stairs. Not much time.");
      break;
    }
    case "vent": {
      if (selected === "screwdriver" && !f.ventOpen) {
        f.ventOpen = true;
        state.selected = null;
        playUnlock();
        ui.toast("Vent open — something brass glints inside");
        ui.say("Four screws, a sigh of sea air, and the grille swings down. Something brass glints in the dark.");
        ui.openCloseup("vent");
      } else if (f.ventOpen && !hasItem(state, "crank")) {
        giveItem(state, "crank");
        playPickup();
        ui.toast("⚙️ Found: Crank handle");
        ui.say("You reach in past cold stone and pull out a crank handle, wrapped in oiled cloth.");
      } else {
        playClick();
        ui.openCloseup("vent");
        if (!f.ventOpen) ui.say("A vent grille, screwed shut. Behind it, faintly, the sea breathing in.");
      }
      break;
    }
    case "orrery": {
      if (selected === "crank" && !f.crankFitted) {
        f.crankFitted = true;
        state.selected = null;
        playUnlock();
        ui.toast("Crank fitted to the orrery");
        ui.say("The crank slides into the square socket with a satisfying clunk. The planets wait.");
        ui.openCloseup("orrery");
      } else {
        playClick();
        ui.openCloseup("orrery");
      }
      break;
    }
    case "door": {
      if (selected === "brassKey" && !f.padlockOpen) {
        f.padlockOpen = true;
        state.selected = null;
        playUnlock();
        ui.toast("🔓 Lock 1 open — the padlock");
        ui.say("The same brass key fits the door's padlock. The cartographer trusted one key with everything.");
        maybeEscape(state, ui);
      } else if (locksOpen(state) === 3) {
        escape(state, ui);
      } else {
        playClick();
        ui.openCloseup("door");
      }
      break;
    }
    default:
      playClick();
  }
  ui.refresh();
}

export function turnOrrery(state, ui) {
  const f = state.flags;
  state.moves += 1;
  if (!f.crankFitted) {
    playDenied();
    ui.say("The orrery will not turn by hand. Its square socket wants a crank.");
  } else if (!f.orreryTurned) {
    f.orreryTurned = true;
    f.codeKnown = true;
    playOrrery();
    ui.toast("The rings light up: 4 · 1 · 8 · 6");
    ui.say("Planets sweep into line and four numbers glow along the rings: 4, 1, 8, 6. The orrery keeps the numbers, as the journal said.");
  } else {
    playOrrery();
    ui.say("The planets circle again. The rings still read 4 · 1 · 8 · 6.");
  }
  ui.refresh();
}

export function pressKeypad(state, digit, ui) {
  const f = state.flags;
  if (f.keypadOpen) return;
  playKeypadBeep();
  if (digit === "C") {
    state.keypadEntry = "";
  } else if (state.keypadEntry.length < 4) {
    state.keypadEntry += digit;
  }
  if (state.keypadEntry.length === 4) {
    state.moves += 1;
    if (state.keypadEntry === KEYPAD_CODE) {
      f.keypadOpen = true;
      playUnlock();
      ui.toast("🔓 Lock 2 open — the keypad");
      ui.say("A green light, a heavy clunk inside the door. The keypad lock is open.");
      maybeEscape(state, ui);
    } else {
      playDenied();
      ui.shakeCloseup();
      ui.say("The keypad buzzes red. Wrong numbers — the room keeps its secret a little longer.");
      state.keypadEntry = "";
    }
  }
  ui.refresh();
}

export function turnDial(state, index, ui) {
  const f = state.flags;
  if (f.dialOpen) return;
  state.moves += 1;
  state.dials[index] = (state.dials[index] + 1) % 6;
  playDialTurn();
  if (state.dials.every((v, i) => v === DIAL_ANSWER[i])) {
    f.dialOpen = true;
    playUnlock();
    ui.toast("🔓 Lock 3 open — the dial lock");
    ui.say("Moon, wave, star. The dials settle with three soft clicks, exactly as the painting promised.");
    maybeEscape(state, ui);
  }
  ui.refresh();
}

export function readJournal(state, ui) {
  state.flags.journalRead = true;
  playClick();
  ui.openCloseup("journal");
  ui.say("The journal names the three locks — brass, numbers, sky — and where each answer is kept.");
  ui.refresh();
}

function maybeEscape(state, ui) {
  if (locksOpen(state) === 3 && !state.flags.escaped) {
    ui.say("All three locks hang open. The iron door is yours to push.");
  }
}

export function escape(state, ui) {
  state.flags.escaped = true;
  playEscape();
  ui.closeCloseup();
  ui.showEnding();
  ui.refresh();
}
