// Hand-drawn SVG art for The Cartographer's Vault.
// One room in a single frame: arched window, painting, desk, orrery,
// vent, rug and the iron door with its three locks. Close-ups redraw
// each object large. No images are loaded; everything is vector shapes.

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function starField(x, y, w, h, count, seed) {
  const rnd = seeded(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const cx = x + rnd() * w;
    const cy = y + rnd() * h;
    const r = 0.8 + rnd() * 1.9;
    const o = 0.35 + rnd() * 0.65;
    out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="#eaf6ff" opacity="${o.toFixed(2)}"/>`;
  }
  return out;
}

function rainStreaks(x, y, w, h, count, seed) {
  const rnd = seeded(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const cx = x + rnd() * w;
    const cy = y + rnd() * h;
    out += `<line x1="${cx.toFixed(0)}" y1="${cy.toFixed(0)}" x2="${(cx - 7).toFixed(0)}" y2="${(cy + 26).toFixed(0)}" stroke="#9fd4e8" stroke-width="1.4" opacity="0.35"/>`;
  }
  return out;
}

function bookRow(x, y, w, seed) {
  const rnd = seeded(seed);
  const colors = ["#7a3b2e", "#27536b", "#51683a", "#8a6d2f", "#5b3a63", "#93502f", "#2e6b62"];
  let out = "";
  let cx = x;
  while (cx < x + w - 12) {
    const bw = 11 + rnd() * 13;
    const bh = 44 + rnd() * 16;
    const c = colors[Math.floor(rnd() * colors.length)];
    out += `<rect x="${cx.toFixed(0)}" y="${(y - bh).toFixed(0)}" width="${bw.toFixed(0)}" height="${bh.toFixed(0)}" rx="2" fill="${c}" stroke="rgba(0,0,0,.45)"/>`;
    out += `<line x1="${(cx + 2).toFixed(0)}" y1="${(y - bh + 8).toFixed(0)}" x2="${(cx + bw - 2).toFixed(0)}" y2="${(y - bh + 8).toFixed(0)}" stroke="#c9a35c" stroke-width="1.6" opacity=".8"/>`;
    cx += bw + 2.5;
  }
  return out;
}

function wallPanelLines() {
  let out = "";
  for (let x = 340; x <= 880; x += 90) {
    out += `<line x1="${x}" y1="86" x2="${x}" y2="452" stroke="rgba(0,0,0,.28)" stroke-width="2"/>`;
  }
  out += `<rect x="300" y="430" width="600" height="14" fill="#3a2a1c"/>`;
  out += `<rect x="300" y="84" width="600" height="10" fill="#3a2a1c"/>`;
  return out;
}

function floorPlanks() {
  let out = "";
  for (let i = 0; i <= 10; i++) {
    const bx = 300 + i * 60;
    const fx = -60 + i * 132;
    out += `<line x1="${bx}" y1="470" x2="${fx}" y2="675" stroke="rgba(0,0,0,.4)" stroke-width="2.5"/>`;
  }
  for (const [y, inset] of [[505, 52], [548, 30], [600, 8]]) {
    out += `<line x1="${inset}" y1="${y}" x2="${1200 - inset}" y2="${y}" stroke="rgba(0,0,0,.3)" stroke-width="2"/>`;
  }
  return out;
}

export function lockBadge(x, y, open, label) {
  const body = open ? "#3f7d5a" : "#8a6d2f";
  const shackle = open
    ? `<path d="M ${x - 13} ${y - 8} v-12 a13 13 0 0 1 24 -6" fill="none" stroke="#d8c690" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M ${x - 13} ${y - 8} v-10 a13 13 0 0 1 26 0 v10" fill="none" stroke="#d8c690" stroke-width="6"/>`;
  return `<g>${shackle}
    <rect x="${x - 21}" y="${y - 10}" width="42" height="38" rx="7" fill="${body}" stroke="#2b1f0e" stroke-width="2"/>
    <circle cx="${x}" cy="${y + 5}" r="5.5" fill="#1c1408"/>
    <rect x="${x - 2.4}" y="${y + 7}" width="4.8" height="10" fill="#1c1408"/>
    <text x="${x}" y="${y + 46}" text-anchor="middle" font-size="14" fill="#e8dcc0" font-family="Georgia,serif">${label}</text></g>`;
}

function ironDoor(f) {
  // The door fills the right wall, in perspective, locks in a row.
  return `<g class="hotspot" data-action="door" data-label="Iron door — three locks" tabindex="0">
    <polygon class="halo" points="946,128 1146,86 1146,586 946,512" fill="rgba(127,231,210,.14)" stroke="#7fe7d2" stroke-width="3"/>
    <polygon points="958,140 1134,102 1134,572 958,502" fill="url(#doorGrad)" stroke="#120d06" stroke-width="5"/>
    <polygon points="982,168 1112,138 1112,548 982,486" fill="none" stroke="rgba(201,163,92,.55)" stroke-width="3"/>
    <line x1="1046" y1="126" x2="1046" y2="556" stroke="rgba(0,0,0,.55)" stroke-width="4"/>
    ${[190, 300, 410].map((y) => `<circle cx="1046" cy="${y}" r="7" fill="#c9a35c" stroke="#2b1f0e" stroke-width="2"/>`).join("")}
    <circle cx="1024" cy="356" r="17" fill="none" stroke="#c9a35c" stroke-width="6"/>
    <text x="1046" y="180" text-anchor="middle" font-size="21" letter-spacing="4" fill="#f0d48a" font-family="Georgia,serif">VAULT</text>
    ${lockBadge(1000, 262, f.padlockOpen, "padlock")}
    <g>
      <rect x="1066" y="228" width="52" height="66" rx="7" fill="#0a1c22" stroke="${f.keypadOpen ? "#3f7d5a" : "#c9a35c"}" stroke-width="3"/>
      <rect x="1074" y="237" width="36" height="15" rx="3" fill="${f.keypadOpen ? "#1d5c3a" : "#0f3d33"}"/>
      ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<circle cx="${1083 + c * 13}" cy="${264 + r * 11}" r="3.6" fill="#7fe7d2" opacity=".9"/>`).join("")).join("")}
      <text x="1092" y="312" text-anchor="middle" font-size="14" fill="#e8dcc0" font-family="Georgia,serif">keypad</text>
    </g>
    <g>
      <circle cx="1046" cy="452" r="30" fill="#122e3a" stroke="${f.dialOpen ? "#3f7d5a" : "#c9a35c"}" stroke-width="4"/>
      <text x="1046" y="465" text-anchor="middle" font-size="30" fill="#f0d48a">☾</text>
      <text x="1046" y="506" text-anchor="middle" font-size="14" fill="#e8dcc0" font-family="Georgia,serif">dial lock</text>
    </g>
  </g>`;
}

function archedWindow() {
  return `<g class="hotspot" data-action="window" data-label="Arched window — the rising tide" tabindex="0">
    <path class="halo" d="M372 428 V210 a88 88 0 0 1 176 0 V428 Z" fill="rgba(127,231,210,.12)" stroke="#7fe7d2" stroke-width="3"/>
    <path d="M380 428 V214 a80 80 0 0 1 160 0 V428 Z" fill="url(#nightSky)" stroke="#2b1f0e" stroke-width="7"/>
    <clipPath id="winClip"><path d="M380 428 V214 a80 80 0 0 1 160 0 V428 Z"/></clipPath>
    <g clip-path="url(#winClip)">
      ${starField(384, 140, 152, 190, 46, 7)}
      <circle cx="498" cy="196" r="27" fill="#f4ecd4"/>
      <circle cx="487" cy="188" r="24" fill="#12283c" opacity=".92"/>
      <path d="M372 356 q26-16 52 0 t52 0 t52 0 t52 0 V436 H372 Z" fill="#14505c" opacity=".95"/>
      <path d="M372 384 q26-15 52 0 t52 0 t52 0 t52 0 V436 H372 Z" fill="#0e3a46"/>
      <path d="M372 412 q26-14 52 0 t52 0 t52 0 t52 0 V436 H372 Z" fill="#082a34"/>
      ${rainStreaks(386, 150, 148, 250, 34, 11)}
    </g>
    <line x1="460" y1="136" x2="460" y2="428" stroke="#2b1f0e" stroke-width="6"/>
    <line x1="380" y1="282" x2="540" y2="282" stroke="#2b1f0e" stroke-width="6"/>
    <rect x="366" y="424" width="188" height="14" rx="4" fill="#4a3420" stroke="#241708" stroke-width="2"/>
  </g>`;
}

function painting() {
  // The clue hidden in plain sight: moon over waves under a star.
  return `<g class="hotspot" data-action="painting" data-label="Painting — “The Keeper's Sky”" tabindex="0">
    <rect class="halo" x="618" y="112" width="232" height="196" fill="rgba(127,231,210,.12)" stroke="#7fe7d2" stroke-width="3"/>
    <rect x="626" y="120" width="216" height="180" fill="#6d5326" stroke="#2b1f0e" stroke-width="4"/>
    <rect x="638" y="132" width="192" height="156" fill="url(#paintSky)"/>
    ${starField(644, 138, 180, 84, 26, 23)}
    <path d="M700 158 a30 30 0 1 0 22 52 a24 24 0 1 1-22-52Z" fill="#f0d48a"/>
    <path d="M788 146 l5 13 14 1 -11 9 3 14 -11-8 -11 8 3-14 -11-9 14-1Z" fill="#fff3c4"/>
    <path d="M638 240 q24-15 48 0 t48 0 t48 0 t48 0 V288 H638 Z" fill="#14505c"/>
    <path d="M638 262 q24-13 48 0 t48 0 t48 0 t48 0 V288 H638 Z" fill="#0c3542"/>
    <rect x="694" y="304" width="80" height="17" rx="3" fill="#c9a35c" stroke="#2b1f0e"/>
    <text x="734" y="317" text-anchor="middle" font-size="11.5" fill="#2b1f0e" font-family="Georgia,serif">THE KEEPER'S SKY</text>
  </g>`;
}

function bookshelf() {
  return `<g class="hotspot" data-action="shelf" data-label="Chart shelf" tabindex="0">
    <polygon class="halo" points="66,150 262,196 262,470 66,540" fill="rgba(127,231,210,.10)" stroke="#7fe7d2" stroke-width="3"/>
    <polygon points="78,164 252,206 252,458 78,522" fill="#33241a" stroke="#170f08" stroke-width="4"/>
    ${bookRow(92, 292, 146, 31)}
    ${bookRow(92, 382, 146, 47)}
    ${bookRow(92, 472, 146, 59)}
    <polygon points="84,296 246,296 246,306 84,306" fill="#4a3420"/>
    <polygon points="84,386 246,386 246,396 84,396" fill="#4a3420"/>
    <polygon points="84,476 246,476 246,488 84,488" fill="#4a3420"/>
    <circle cx="212" cy="250" r="21" fill="#27536b" stroke="#c9a35c" stroke-width="2.5"/>
    <path d="M194 242 q18-10 36 0 M194 258 q18 10 36 0" stroke="#7fe7d2" fill="none" stroke-width="1.6"/>
  </g>`;
}

function vent(f) {
  const slats = f.ventOpen
    ? `<rect x="96" y="540" width="104" height="74" fill="#04090e"/>
       <g transform="rotate(-24 96 614)"><rect x="92" y="606" width="112" height="14" fill="#5a6a6e" stroke="#222"/></g>`
    : [0, 1, 2, 3].map((i) => `<rect x="102" y="${550 + i * 16}" width="92" height="8" rx="4" fill="#0a141c"/>`).join("");
  return `<g class="hotspot" data-action="vent" data-label="Vent grille" tabindex="0">
    <rect class="halo" x="88" y="532" width="120" height="92" fill="rgba(127,231,210,.12)" stroke="#7fe7d2" stroke-width="3"/>
    <rect x="94" y="538" width="108" height="80" rx="6" fill="#46565c" stroke="#1a2428" stroke-width="3"/>
    ${slats}
    ${[[102, 546], [194, 546], [102, 610], [194, 610]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#c9a35c"/>`).join("")}
  </g>`;
}

function desk(f) {
  const drawer = f.drawerOpen
    ? `<polygon points="300,512 470,512 492,548 322,548" fill="#241708"/>
       <rect x="318" y="546" width="158" height="30" rx="4" fill="#5a4026" stroke="#241708" stroke-width="3"/>`
    : `<rect x="316" y="508" width="150" height="42" rx="5" fill="#5a4026" stroke="#241708" stroke-width="3"/>
       <circle cx="391" cy="529" r="7" fill="#c9a35c" stroke="#2b1f0e" stroke-width="2"/>`;
  return `<g class="hotspot" data-action="desk" data-label="Cartographer's desk" tabindex="0">
    <polygon class="halo" points="196,452 520,452 548,640 168,640" fill="rgba(127,231,210,.10)" stroke="#7fe7d2" stroke-width="3"/>
    <ellipse cx="358" cy="646" rx="196" ry="18" fill="rgba(0,0,0,.45)"/>
    <rect x="214" y="540" width="26" height="102" fill="#3a2a1c"/>
    <rect x="478" y="540" width="26" height="102" fill="#3a2a1c"/>
    <rect x="206" y="492" width="312" height="56" fill="#4a3420" stroke="#241708" stroke-width="3"/>
    ${drawer}
    <polygon points="188,492 536,492 506,452 218,452" fill="#6d4c2c" stroke="#2b1f0e" stroke-width="3"/>
    <polygon points="250,486 420,486 404,458 266,458" fill="#e8dcc0" stroke="#b8a67e"/>
    <path d="M272 478 q40-14 74-4 t56-8" stroke="#27536b" fill="none" stroke-width="2.4"/>
    <circle cx="330" cy="472" r="9" fill="none" stroke="#93502f" stroke-width="2.2"/>
    <path d="M330 463 v18 M321 472 h18" stroke="#93502f" stroke-width="1.6"/>
    <g>
      <path d="M468 452 v-44" stroke="#2b1f0e" stroke-width="7"/>
      <path d="M440 408 h56 l-10-30 h-36Z" fill="#14505c" stroke="#c9a35c" stroke-width="2.5"/>
      <circle cx="468" cy="414" r="30" fill="url(#lampGlow)"/>
    </g>
    <g transform="rotate(-14 252 470)">
      <rect x="228" y="458" width="48" height="24" rx="3" fill="#7a3b2e" stroke="#2b1f0e"/>
      <line x1="252" y1="458" x2="252" y2="482" stroke="#c9a35c" stroke-width="2"/>
    </g>
  </g>`;
}

function orrery(f) {
  const lit = f.orreryTurned;
  const crank = f.crankFitted
    ? `<g stroke="#c9a35c" stroke-width="6" fill="none" stroke-linecap="round">
         <path d="M828 566 h34 v26"/><circle cx="862" cy="600" r="9" fill="#7a3b2e" stroke="#2b1f0e" stroke-width="2"/></g>`
    : `<circle cx="828" cy="566" r="8" fill="#1c1408" stroke="#c9a35c" stroke-width="3"/>`;
  return `<g class="hotspot" data-action="orrery" data-label="Brass orrery" tabindex="0">
    <polygon class="halo" points="596,404 902,404 928,652 570,652" fill="rgba(127,231,210,.10)" stroke="#7fe7d2" stroke-width="3"/>
    <ellipse cx="748" cy="648" rx="168" ry="17" fill="rgba(0,0,0,.45)"/>
    <rect x="636" y="552" width="24" height="92" fill="#3a2a1c"/>
    <rect x="836" y="552" width="24" height="92" fill="#3a2a1c"/>
    <polygon points="606,552 890,552 862,512 634,512" fill="#5a4026" stroke="#2b1f0e" stroke-width="3"/>
    <ellipse cx="748" cy="518" rx="128" ry="26" fill="#2b1f0e"/>
    <ellipse cx="748" cy="512" rx="128" ry="26" fill="#8a6d2f" stroke="#2b1f0e" stroke-width="3"/>
    <g class="${lit ? "orrery-spin" : ""}" style="transform-origin:748px 430px">
      <ellipse cx="748" cy="430" rx="118" ry="34" fill="none" stroke="${lit ? "#7fe7d2" : "#c9a35c"}" stroke-width="2.6" opacity=".9"/>
      <ellipse cx="748" cy="430" rx="82" ry="24" fill="none" stroke="#c9a35c" stroke-width="2.2" opacity=".8"/>
      <ellipse cx="748" cy="430" rx="46" ry="14" fill="none" stroke="#c9a35c" stroke-width="2" opacity=".7"/>
      <circle cx="866" cy="430" r="13" fill="#93502f" stroke="#2b1f0e" stroke-width="2"/>
      <circle cx="684" cy="448" r="10" fill="#27536b" stroke="#d8c690" stroke-width="1.6"/>
      <circle cx="790" cy="420" r="8" fill="#51683a" stroke="#2b1f0e" stroke-width="1.6"/>
    </g>
    <line x1="748" y1="512" x2="748" y2="402" stroke="#c9a35c" stroke-width="5"/>
    <circle cx="748" cy="430" r="24" fill="url(#sunGrad)" stroke="#8a6d2f" stroke-width="2.5"/>
    ${lit ? `<g font-family="Courier New,monospace" font-size="25" fill="#7fe7d2" text-anchor="middle">
      <text x="668" y="500">4</text><text x="722" y="508">1</text>
      <text x="776" y="508">8</text><text x="828" y="500">6</text></g>` : ""}
    ${crank}
  </g>`;
}

function rug(f) {
  const corner = f.rugLifted
    ? `<polygon points="430,640 520,640 486,592" fill="#5b2e35" stroke="#c9a35c" stroke-width="2.5"/>`
    : "";
  return `<g class="hotspot" data-action="rug" data-label="Woven rug" tabindex="0">
    <polygon class="halo" points="392,560 700,560 770,662 322,662" fill="rgba(127,231,210,.10)" stroke="#7fe7d2" stroke-width="3"/>
    <polygon points="404,568 688,568 752,656 340,656" fill="#6d3540" stroke="#c9a35c" stroke-width="3"/>
    <polygon points="428,580 664,580 712,646 380,646" fill="none" stroke="#c9a35c" stroke-width="2" opacity=".75"/>
    <polygon points="546,588 586,614 546,640 506,614" fill="none" stroke="#e8dcc0" stroke-width="2.4" opacity=".8"/>
    <circle cx="546" cy="614" r="7" fill="#c9a35c"/>
    ${corner}
  </g>`;
}

function telescope() {
  return `<g class="hotspot" data-action="telescope" data-label="Telescope" tabindex="0">
    <polygon class="halo" points="540,300 700,238 726,282 586,392" fill="rgba(127,231,210,.10)" stroke="#7fe7d2" stroke-width="3"/>
    <g transform="rotate(-24 610 340)">
      <rect x="540" y="326" width="150" height="30" rx="14" fill="#8a6d2f" stroke="#2b1f0e" stroke-width="3"/>
      <rect x="676" y="320" width="34" height="42" rx="8" fill="#5a4026" stroke="#2b1f0e" stroke-width="3"/>
      <circle cx="712" cy="341" r="13" fill="#9fd4e8" stroke="#2b1f0e" stroke-width="3"/>
    </g>
    <path d="M606 366 L566 486 M606 366 L648 486 M606 366 L606 490" stroke="#3a2a1c" stroke-width="8" stroke-linecap="round"/>
  </g>`;
}

export function roomScene(state) {
  const f = state.flags;
  return `<svg viewBox="0 0 1200 675" role="img" aria-label="The chart room: window, painting, desk, orrery, rug, vent and the iron door with three locks">
  <defs>
    <linearGradient id="backWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1d4453"/><stop offset="1" stop-color="#102b38"/>
    </linearGradient>
    <linearGradient id="sideWall" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0c2230"/><stop offset="1" stop-color="#17394a"/>
    </linearGradient>
    <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a3420"/><stop offset="1" stop-color="#241708"/>
    </linearGradient>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#081a2c"/><stop offset="1" stop-color="#14505c"/>
    </linearGradient>
    <linearGradient id="paintSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#10283c"/><stop offset="1" stop-color="#1d5c66"/>
    </linearGradient>
    <linearGradient id="doorGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2c3e46"/><stop offset=".5" stop-color="#43565e"/><stop offset="1" stop-color="#22333c"/>
    </linearGradient>
    <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
    <radialGradient id="sunGrad"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#c9862f"/></radialGradient>
    <radialGradient id="vignette" cx=".5" cy=".46" r=".85">
      <stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="675" fill="#08131c"/>
  <polygon points="0,0 300,70 300,470 0,675" fill="url(#sideWall)"/>
  <polygon points="900,70 1200,0 1200,675 900,470" fill="url(#sideWall)"/>
  <rect x="300" y="70" width="600" height="400" fill="url(#backWall)"/>
  <polygon points="0,0 1200,0 900,70 300,70" fill="#0a1c28"/>
  ${[180, 420, 660, 900].map((x) => `<line x1="${x}" y1="0" x2="${300 + (x - 180) * 0.55}" y2="70" stroke="#241708" stroke-width="13"/>`).join("")}
  ${wallPanelLines()}
  <polygon points="0,675 300,470 900,470 1200,675" fill="url(#floorGrad)"/>
  ${floorPlanks()}
  <path d="M0 640 q150-26 300 0 t300 0 t300 0 t300 0 V675 H0Z" fill="#14505c" opacity=".5"/>
  ${archedWindow()}
  ${painting()}
  ${bookshelf()}
  ${vent(f)}
  ${telescope()}
  ${rug(f)}
  ${desk(f)}
  ${orrery(f)}
  ${ironDoor(f)}
  <rect width="1200" height="675" fill="url(#vignette)" pointer-events="none"/>
  <style>.orrery-spin{animation:spinSlow 14s linear infinite}@keyframes spinSlow{to{transform:rotate(360deg)}}</style>
</svg>`;
}

// ---------- Close-up scenes ----------

export function deskCloseup(state) {
  const f = state.flags;
  return `<svg viewBox="0 0 640 400" role="img" aria-label="The desk and its drawer">
    <rect width="640" height="400" fill="#102b38"/>
    <rect x="60" y="250" width="520" height="110" fill="#4a3420" stroke="#241708" stroke-width="4"/>
    <polygon points="40,250 600,250 560,196 80,196" fill="#6d4c2c" stroke="#2b1f0e" stroke-width="3"/>
    <polygon points="150,242 430,242 408,206 172,206" fill="#e8dcc0" stroke="#b8a67e"/>
    <path d="M180 232 q70-22 130-8 t96-12" stroke="#27536b" fill="none" stroke-width="3.4"/>
    <circle cx="290" cy="222" r="14" fill="none" stroke="#93502f" stroke-width="3"/>
    <path d="M290 208 v28 M276 222 h28" stroke="#93502f" stroke-width="2.2"/>
    <text x="452" y="232" font-size="17" fill="#5a4026" font-family="Georgia,serif" font-style="italic">the drowned coast</text>
    ${f.drawerOpen
      ? `<polygon points="170,286 470,286 500,330 200,330" fill="#1c1206"/>
         <rect x="196" y="328" width="300" height="44" rx="6" fill="#5a4026" stroke="#241708" stroke-width="3"/>
         <text x="320" y="316" text-anchor="middle" font-size="19" fill="#e8dcc0" font-family="Georgia,serif">${state.inventory.includes("screwdriver") ? "empty, but for dust" : "a screwdriver and a torn journal"}</text>`
      : `<rect x="180" y="282" width="280" height="64" rx="8" fill="#5a4026" stroke="#241708" stroke-width="4"/>
         <circle cx="320" cy="314" r="13" fill="#c9a35c" stroke="#2b1f0e" stroke-width="3"/>
         <circle cx="320" cy="310" r="4.5" fill="#1c1408"/><rect x="317.6" y="312" width="4.8" height="11" fill="#1c1408"/>
         <text x="320" y="276" text-anchor="middle" font-size="18" fill="#b9c9c4" font-family="Georgia,serif">one brass lock, on the drawer</text>`}
    <g><path d="M528 196 v-58" stroke="#2b1f0e" stroke-width="9"/>
    <path d="M492 140 h72 l-13-40 h-46Z" fill="#14505c" stroke="#c9a35c" stroke-width="3"/>
    <circle cx="528" cy="150" r="44" fill="#ffe9a8" opacity=".28"/></g>
  </svg>`;
}

export function journalCloseup() {
  return `<svg viewBox="0 0 640 400" role="img" aria-label="The torn journal">
    <rect width="640" height="400" fill="#0c2230"/>
    <path d="M110 60 q105-26 210 0 v280 q-105-26-210 0Z" fill="#e8dcc0" stroke="#b8a67e" stroke-width="3"/>
    <path d="M530 60 q-105-26-210 0 v280 q105-26 210 0Z" fill="#dfd0ac" stroke="#b8a67e" stroke-width="3"/>
    <line x1="320" y1="60" x2="320" y2="340" stroke="#b8a67e" stroke-width="3"/>
    <g font-family="Georgia,serif" fill="#3a2a1c">
      <text x="140" y="112" font-size="21" font-style="italic">Day 41 — the tide</text>
      <text x="140" y="152" font-size="17">takes the lower stairs.</text>
      <text x="140" y="186" font-size="17">I have locked the vault</text>
      <text x="140" y="216" font-size="17">three ways, as always:</text>
      <text x="140" y="256" font-size="17">brass, numbers, sky.</text>
      <text x="352" y="112" font-size="21" font-style="italic">Remember —</text>
      <text x="352" y="152" font-size="17">the vent rattles when</text>
      <text x="352" y="182" font-size="17">the sea breathes in.</text>
      <text x="352" y="222" font-size="17">The orrery keeps the</text>
      <text x="352" y="252" font-size="17">numbers. The painting</text>
      <text x="352" y="282" font-size="17">keeps the sky.</text>
    </g>
    <path d="M470 300 a20 20 0 1 0 14 34 a16 16 0 1 1-14-34Z" fill="#8a6d2f"/>
  </svg>`;
}

export function paintingCloseup() {
  return `<svg viewBox="0 0 640 400" role="img" aria-label="The painting: moon over waves under a star">
    <rect width="640" height="400" fill="#0c2230"/>
    <rect x="70" y="36" width="500" height="300" fill="#6d5326" stroke="#2b1f0e" stroke-width="5"/>
    <rect x="92" y="58" width="456" height="256" fill="#10283c"/>
    ${starField(100, 66, 440, 140, 60, 41)}
    <path d="M238 96 a58 58 0 1 0 42 100 a46 46 0 1 1-42-100Z" fill="#f0d48a"/>
    <path d="M452 84 l9 24 26 2 -20 16 6 26 -21-15 -21 15 6-26 -20-16 26-2Z" fill="#fff3c4"/>
    <path d="M92 238 q38-24 76 0 t76 0 t76 0 t76 0 t76 0 t76 0 V314 H92Z" fill="#14505c"/>
    <path d="M92 272 q38-20 76 0 t76 0 t76 0 t76 0 t76 0 t76 0 V314 H92Z" fill="#0c3542"/>
    <rect x="238" y="342" width="164" height="30" rx="4" fill="#c9a35c" stroke="#2b1f0e"/>
    <text x="320" y="363" text-anchor="middle" font-size="17" fill="#2b1f0e" font-family="Georgia,serif">THE KEEPER'S SKY</text>
  </svg>`;
}

export function orreryCloseup(state) {
  const f = state.flags;
  const lit = f.orreryTurned;
  return `<svg viewBox="0 0 640 400" role="img" aria-label="The brass orrery">
    <rect width="640" height="400" fill="#0c2230"/>
    ${starField(20, 16, 600, 200, 40, 53)}
    <ellipse cx="320" cy="330" rx="220" ry="34" fill="#2b1f0e"/>
    <ellipse cx="320" cy="320" rx="220" ry="34" fill="#8a6d2f" stroke="#2b1f0e" stroke-width="3"/>
    <g class="${lit ? "orrery-spin" : ""}" style="transform-origin:320px 190px">
      <ellipse cx="320" cy="190" rx="216" ry="62" fill="none" stroke="${lit ? "#7fe7d2" : "#c9a35c"}" stroke-width="3.4"/>
      <ellipse cx="320" cy="190" rx="150" ry="44" fill="none" stroke="#c9a35c" stroke-width="3"/>
      <ellipse cx="320" cy="190" rx="86" ry="26" fill="none" stroke="#c9a35c" stroke-width="2.6"/>
      <circle cx="536" cy="190" r="24" fill="#93502f" stroke="#2b1f0e" stroke-width="3"/>
      <circle cx="202" cy="222" r="18" fill="#27536b" stroke="#d8c690" stroke-width="2.4"/>
      <circle cx="398" cy="170" r="14" fill="#51683a" stroke="#2b1f0e" stroke-width="2.4"/>
      <circle cx="252" cy="176" r="10" fill="#b8a67e" stroke="#2b1f0e" stroke-width="2"/>
    </g>
    <line x1="320" y1="320" x2="320" y2="150" stroke="#c9a35c" stroke-width="7"/>
    <circle cx="320" cy="190" r="42" fill="#f0d48a" stroke="#8a6d2f" stroke-width="4"/>
    <circle cx="306" cy="176" r="12" fill="#ffe9a8"/>
    ${lit
      ? `<g font-family="Courier New,monospace" font-size="40" fill="#7fe7d2" text-anchor="middle">
           <text x="176" y="318">4</text><text x="272" y="330">1</text>
           <text x="368" y="330">8</text><text x="462" y="318">6</text></g>
         <text x="320" y="66" text-anchor="middle" font-size="21" fill="#b9c9c4" font-family="Georgia,serif" font-style="italic">the rings light up: 4 · 1 · 8 · 6</text>`
      : `<text x="320" y="66" text-anchor="middle" font-size="21" fill="#b9c9c4" font-family="Georgia,serif" font-style="italic">${f.crankFitted ? "the crank is fitted — turn it" : "a square socket waits for a crank"}</text>`}
    <style>.orrery-spin{animation:spinSlow 16s linear infinite}@keyframes spinSlow{to{transform:rotate(360deg)}}</style>
  </svg>`;
}

export function doorCloseup(state) {
  const f = state.flags;
  return `<svg viewBox="0 0 640 400" role="img" aria-label="The iron door and its three locks">
    <rect width="640" height="400" fill="#0c2230"/>
    <rect x="150" y="18" width="340" height="372" rx="10" fill="#2c3e46" stroke="#120d06" stroke-width="6"/>
    <rect x="176" y="44" width="288" height="320" fill="none" stroke="rgba(201,163,92,.55)" stroke-width="3"/>
    <text x="320" y="86" text-anchor="middle" font-size="26" letter-spacing="7" fill="#f0d48a" font-family="Georgia,serif">VAULT</text>
    ${lockBadge(238, 168, f.padlockOpen, "1 · padlock")}
    <g>
      <rect x="356" y="116" width="76" height="96" rx="9" fill="#0a1c22" stroke="${f.keypadOpen ? "#3f7d5a" : "#c9a35c"}" stroke-width="3.5"/>
      <rect x="367" y="128" width="54" height="21" rx="4" fill="${f.keypadOpen ? "#1d5c3a" : "#0f3d33"}"/>
      ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<circle cx="${380 + c * 17}" cy="${166 + r * 15}" r="5" fill="#7fe7d2"/>`).join("")).join("")}
      <text x="394" y="238" text-anchor="middle" font-size="16" fill="#e8dcc0" font-family="Georgia,serif">2 · keypad</text>
    </g>
    <g>
      <circle cx="320" cy="300" r="42" fill="#122e3a" stroke="${f.dialOpen ? "#3f7d5a" : "#c9a35c"}" stroke-width="5"/>
      <text x="320" y="316" text-anchor="middle" font-size="40" fill="#f0d48a">☾</text>
      <text x="320" y="368" text-anchor="middle" font-size="16" fill="#e8dcc0" font-family="Georgia,serif">3 · dial lock</text>
    </g>
  </svg>`;
}

export function ventCloseup(state) {
  const f = state.flags;
  return `<svg viewBox="0 0 640 400" role="img" aria-label="The vent grille">
    <rect width="640" height="400" fill="#102b38"/>
    <rect x="120" y="70" width="400" height="260" rx="12" fill="#46565c" stroke="#1a2428" stroke-width="5"/>
    ${f.ventOpen
      ? `<rect x="146" y="96" width="348" height="208" fill="#04090e"/>
         <text x="320" y="196" text-anchor="middle" font-size="22" fill="#b9c9c4" font-family="Georgia,serif" font-style="italic">${state.inventory.includes("crank") ? "dark, and smelling of the sea" : "something brass glints inside"}</text>
         ${state.inventory.includes("crank") ? "" : `<g stroke="#c9a35c" stroke-width="9" fill="none" stroke-linecap="round"><path d="M272 252 h64 v-40"/><circle cx="336" cy="204" r="13" fill="#7a3b2e" stroke="#2b1f0e" stroke-width="3"/></g>`}`
      : [0, 1, 2, 3, 4].map((i) => `<rect x="150" y="${104 + i * 44}" width="340" height="20" rx="10" fill="#0a141c"/>`).join("")}
    ${[[142, 92], [498, 92], [142, 308], [498, 308]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#c9a35c" stroke="#2b1f0e" stroke-width="2"/><line x1="${x - 5}" y1="${y}" x2="${x + 5}" y2="${y}" stroke="#2b1f0e" stroke-width="2.4"/>`).join("")}
  </svg>`;
}

export function windowCloseup() {
  return `<svg viewBox="0 0 640 400" role="img" aria-label="The window and the rising tide">
    <rect width="640" height="400" fill="#081a2c"/>
    ${starField(20, 14, 600, 210, 80, 67)}
    <circle cx="486" cy="96" r="46" fill="#f4ecd4"/>
    <circle cx="466" cy="84" r="42" fill="#081a2c" opacity=".94"/>
    <path d="M0 252 q53-30 106 0 t106 0 t106 0 t106 0 t106 0 t106 0 V400 H0Z" fill="#14505c"/>
    <path d="M0 300 q53-26 106 0 t106 0 t106 0 t106 0 t106 0 t106 0 V400 H0Z" fill="#0e3a46"/>
    <path d="M0 348 q53-22 106 0 t106 0 t106 0 t106 0 t106 0 t106 0 V400 H0Z" fill="#082a34"/>
    ${rainStreaks(16, 20, 608, 330, 60, 71)}
    <text x="320" y="52" text-anchor="middle" font-size="22" fill="#e8dcc0" font-family="Georgia,serif" font-style="italic">the tide is at the third stair</text>
  </svg>`;
}
