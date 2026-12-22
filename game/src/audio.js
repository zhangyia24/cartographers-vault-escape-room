// Tiny WebAudio synth: clicks, chimes, a padlock clunk and the tide.
// No audio files — every sound is made here, so the game stays offline.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setSoundEnabled(on) {
  enabled = on;
}

function tone(freq, dur, type = "sine", gain = 0.12, when = 0, slideTo = null) {
  if (!enabled) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick() {
  tone(620, 0.07, "triangle", 0.08);
}

export function playPickup() {
  tone(880, 0.12, "sine", 0.1);
  tone(1318, 0.18, "sine", 0.09, 0.07);
}

export function playUnlock() {
  tone(220, 0.16, "square", 0.06);
  tone(523, 0.22, "triangle", 0.12, 0.1);
  tone(784, 0.3, "triangle", 0.12, 0.2);
}

export function playDenied() {
  tone(196, 0.22, "sawtooth", 0.05, 0, 147);
}

export function playKeypadBeep() {
  tone(1175, 0.08, "square", 0.045);
}

export function playDialTurn() {
  tone(340, 0.06, "triangle", 0.09, 0, 260);
  tone(510, 0.05, "triangle", 0.06, 0.05);
}

export function playOrrery() {
  [392, 494, 587, 784, 988].forEach((f, i) => tone(f, 0.5, "sine", 0.07, i * 0.16));
}

export function playEscape() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.7, "triangle", 0.11, i * 0.15));
  tone(131, 1.6, "sine", 0.08, 0, 196);
}
