// Game state for The Cartographer's Vault: the flags, the inventory and
// the clue chain that links the rug, the desk, the vent, the orrery and
// the three locks on the iron door.

export const ITEMS = {
  brassKey: { name: "Brass key", icon: "🗝️" },
  screwdriver: { name: "Screwdriver", icon: "🪛" },
  journal: { name: "Torn journal", icon: "📓" },
  crank: { name: "Crank handle", icon: "⚙️" },
  oilCan: { name: "Oil can", icon: "🫗" },
};

export function freshState() {
  return {
    startedAt: Date.now(),
    moves: 0,
    hintsUsed: 0,
    inventory: [],
    selected: null,
    flags: {
      rugLifted: false,
      drawerOpen: false,
      journalRead: false,
      ventOpen: false,
      crankFitted: false,
      orreryTurned: false,
      codeKnown: false,
      padlockOpen: false,
      keypadOpen: false,
      dialOpen: false,
      escaped: false,
    },
    keypadEntry: "",
    dials: [0, 0, 0],
  };
}

export const DIAL_SYMBOLS = ["☀", "☾", "★", "≈", "♆", "✦"];
// The painting over the desk shows the order in plain sight:
// a crescent moon, over waves, under one bright star.
export const DIAL_ANSWER = [1, 3, 2];
export const KEYPAD_CODE = "4186";

export function locksOpen(state) {
  const f = state.flags;
  return [f.padlockOpen, f.keypadOpen, f.dialOpen].filter(Boolean).length;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}

// The objective line always names the next link of the chain, so a
// stalled player can see where the room is pointing.
export function currentObjective(state) {
  const f = state.flags;
  if (f.escaped) return "You are out. The charts are safe, and so are you.";
  if (locksOpen(state) === 3) return "All three locks are open. Push the iron door.";
  if (!f.rugLifted) return "Search the room. Something small is hidden in plain sight.";
  if (!f.drawerOpen) return "A brass key. What in this room has a brass lock?";
  if (!f.journalRead) return "Read the torn journal from the desk drawer.";
  if (!f.ventOpen) return "The journal mentions a vent that rattles. You have a screwdriver.";
  if (!f.crankFitted) return "A crank handle, and one machine in the room is missing its crank.";
  if (!f.orreryTurned) return "Turn the orrery. Let the planets remember the sky.";
  if (!f.keypadOpen) return "The orrery lit four numbers. The keypad is waiting.";
  if (!f.padlockOpen) return "One lock left on the door, and the brass key is still in your pocket.";
  if (!f.dialOpen) return "The dial lock wants three symbols. The painting has shown them all along.";
  return "Open the iron door.";
}

// Progressive hints: each press of Hint reveals the next nudge for the
// current link of the chain, never the whole solution at once.
export function currentHint(state) {
  const f = state.flags;
  if (!f.rugLifted) return "Hint: cartographers hide spare keys where feet pass every day. Try the rug.";
  if (!f.drawerOpen) return "Hint: select the brass key in your inventory, then click the desk drawer.";
  if (!f.journalRead) return "Hint: click the torn journal in your inventory to read it.";
  if (!f.ventOpen) return "Hint: select the screwdriver, then click the vent grille low on the left wall.";
  if (!f.crankFitted) return "Hint: select the crank handle, then click the orrery on its table.";
  if (!f.orreryTurned) return "Hint: open the orrery close-up and press Turn the crank.";
  if (!f.keypadOpen) return "Hint: the orrery's lit rings read 4 · 1 · 8 · 6. Type them on the door keypad.";
  if (!f.padlockOpen) return "Hint: select the brass key, then click the padlock on the iron door.";
  if (!f.dialOpen) return "Hint: look at the painting — moon over waves under a star. Set the three dials so.";
  return "Hint: click the iron door.";
}
