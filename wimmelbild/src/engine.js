// Finde es: Szenen, Level, Verstecke, Treffer und Punkte. Reine Logik ohne DOM, damit sie getestet werden kann.
export const W = 720, H = 1040;

// Jedes Thema: Farben, Dinge zum Finden (e = Emoji, n = Name) und Füllmaterial. Gesuchtes und Füllmaterial überschneiden sich nie.
export const THEMES = [
  { id: "dachboden", name: "Dachboden", icon: "🏚️", bg: ["#3b2a1e", "#6b4a2f"], floor: "#2a1d14",
    find: [["🗝️", "Schlüssel"], ["🕯️", "Kerze"], ["🧸", "Teddy"], ["📷", "Kamera"], ["🎻", "Geige"], ["🧭", "Kompass"], ["📜", "Schriftrolle"], ["🔦", "Taschenlampe"], ["⏰", "Wecker"], ["🎩", "Zylinder"], ["👓", "Brille"], ["🪆", "Matroschka"], ["🔔", "Glocke"], ["🎺", "Trompete"]],
    fill: ["📦", "🧳", "🪑", "🖼️", "📚", "🧵", "🧶", "🪵", "🕸️", "🧹", "🪣", "🛋️", "🧺", "🧦"] },
  { id: "garten", name: "Garten", icon: "🌳", bg: ["#bfe8a0", "#4c9a3a"], floor: "#2f6b26",
    find: [["🐞", "Marienkäfer"], ["🐌", "Schnecke"], ["🦋", "Schmetterling"], ["🐝", "Biene"], ["🍄", "Pilz"], ["🥕", "Karotte"], ["🍓", "Erdbeere"], ["🐿️", "Eichhörnchen"], ["🐸", "Frosch"], ["🦔", "Igel"], ["🐇", "Hase"], ["🍎", "Apfel"], ["🐛", "Raupe"], ["🦆", "Ente"]],
    fill: ["🌿", "🍃", "🌱", "🌳", "🌲", "🌾", "🍀", "🪨", "🌼", "🌷", "🍂", "🪴", "🌺", "🌻"] },
  { id: "strand", name: "Strand", icon: "🏖️", bg: ["#8fd8f5", "#f5dca0"], floor: "#d9b46a",
    find: [["🐚", "Muschel"], ["🦀", "Krebs"], ["🕶️", "Sonnenbrille"], ["🍦", "Eis"], ["🩴", "Flip-Flop"], ["🏐", "Ball"], ["🧴", "Sonnencreme"], ["⚓", "Anker"], ["🐠", "Fisch"], ["🍉", "Melone"], ["🪁", "Drachen"], ["🦩", "Flamingo"], ["🐢", "Schildkröte"], ["🍹", "Cocktail"]],
    fill: ["🌴", "🪸", "🥥", "🪨", "🏝️", "🫧", "⛱️", "🌊", "🌺", "🪣", "🏄", "🛶", "🧺", "🌞"] },
  { id: "meer", name: "Unterwasser", icon: "🌊", bg: ["#1b6fa8", "#062b4d"], floor: "#0a3a3a",
    find: [["🐙", "Krake"], ["🐡", "Kugelfisch"], ["🦈", "Hai"], ["🐬", "Delfin"], ["🦑", "Tintenfisch"], ["🐳", "Wal"], ["🦐", "Garnele"], ["🪼", "Qualle"], ["💎", "Edelstein"], ["🏺", "Amphore"], ["👑", "Krone"], ["🪙", "Münze"], ["🦞", "Hummer"], ["🧜", "Meerjungfrau"]],
    fill: ["🪸", "🌿", "🫧", "🪨", "🐚", "🌊", "🦠", "🐟", "🪝", "⚓", "🌱", "🔹", "🔷", "💧"] },
  { id: "weltraum", name: "Weltraum", icon: "🪐", bg: ["#0b0f2a", "#2b1b5a"], floor: "#161236",
    find: [["🚀", "Rakete"], ["🛸", "Ufo"], ["👽", "Alien"], ["🪐", "Ringplanet"], ["☄️", "Komet"], ["🌍", "Erde"], ["🌙", "Mond"], ["🔭", "Teleskop"], ["🛰️", "Satellit"], ["🧑‍🚀", "Astronaut"], ["👾", "Spielmonster"], ["🌠", "Sternschnuppe"], ["☀️", "Sonne"], ["🤖", "Roboter"]],
    fill: ["✨", "⭐", "🌟", "💫", "⚪", "🔹", "🔸", "🪨", "⚫", "🔆", "💠", "🌌", "🟣", "🟡"] },
  { id: "kueche", name: "Küche", icon: "🍳", bg: ["#f6e7c8", "#d9b98a"], floor: "#a77b4a",
    find: [["🥄", "Löffel"], ["🍳", "Pfanne"], ["🧀", "Käse"], ["🍞", "Brot"], ["🥐", "Croissant"], ["🍕", "Pizza"], ["🍋", "Zitrone"], ["🍇", "Trauben"], ["🥚", "Ei"], ["🔪", "Messer"], ["🧂", "Salz"], ["🥨", "Brezel"], ["🍩", "Donut"], ["🍌", "Banane"]],
    fill: ["🥣", "🍽️", "🥛", "☕", "🫖", "🧅", "🥔", "🍅", "🥒", "🌶️", "🥦", "🫑", "🍯", "🥫"] }
];

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

// Große Welt (zweimal Handybreite). Mit jedem Level mehr Dinge, kleiner, dichter, mehr Verstecke, weniger Tipps.
export function levelInfo(level) {
  const l = Math.max(1, level | 0);
  const targets = Math.min(14, 6 + Math.floor((l - 1) / 2));
  const clutter = Math.min(440, 260 + l * 14);
  const size = Math.max(15, 26 - Math.floor(l / 2));
  const perItem = Math.max(8, 16 - Math.floor(l / 3));
  const covered = Math.round(targets * Math.min(0.6, 0.25 + l * 0.03));
  return { level: l, theme: (l - 1) % THEMES.length, targets, clutter, size, time: targets * perItem + 25, hints: l < 4 ? 2 : 1, covered, decoys: Math.min(22, 6 + l), penalty: 6 };
}

function pickN(arr, n, r) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}

// Deckel (Verstecke), die man antippt, um darunter nachzusehen.
const COVERS = { dachboden: ["📦", "🧳", "🛋️"], garten: ["🌳", "🌲", "🪴"], strand: ["⛱️", "🏝️", "🪨"], meer: ["🪨", "🪸", "🐚"], weltraum: ["🪨", "🌌", "💠"], kueche: ["🥣", "🫖", "🥫"] };

export function makeScene(level, nonce) {
  const info = levelInfo(level);
  const theme = THEMES[info.theme];
  const r = rng(level * 7919 + (nonce || 0) * 104729 + 17);
  const margin = 26, minDist = 90;
  const targets = [];
  const chosen = pickN(theme.find, info.targets, r);
  for (const [e, n] of chosen) {
    let x, y, tries = 0;
    do {
      x = margin + r() * (W - 2 * margin);
      y = margin + r() * (H - 2 * margin - 60);
      tries++;
    } while (tries < 300 && targets.some(t => Math.hypot(t.x - x, t.y - y) < minDist));
    targets.push({ e, n, x, y, size: info.size, rot: Math.round((r() - 0.5) * 50) });
  }
  const covers = [], cset = COVERS[theme.id];
  const order = pickN(targets.map((_, i) => i), info.covered, r);
  for (const i of order) { const t = targets[i]; t.cover = covers.length; covers.push({ e: cset[Math.floor(r() * cset.length)], x: t.x, y: t.y, size: 46, target: i }); }
  for (let k = 0; k < info.decoys; k++) {
    let x, y, tries = 0;
    do { x = margin + r() * (W - 2 * margin); y = margin + r() * (H - 2 * margin - 60); tries++; }
    while (tries < 100 && (covers.some(c => Math.hypot(c.x - x, c.y - y) < 50) || targets.some(t => Math.hypot(t.x - x, t.y - y) < 40)));
    covers.push({ e: cset[Math.floor(r() * cset.length)], x, y, size: 46, target: -1 });
  }
  const clutter = [];
  for (let i = 0; i < info.clutter; i++) {
    const front = r() < 0.35;
    let x = margin + r() * (W - 2 * margin), y = margin + r() * (H - 2 * margin - 20);
    const size = 22 + Math.round(r() * 14);
    if (front) {
      // Vordergrund darf Gesuchtes am Rand überdecken, aber nie die Mitte.
      for (const t of targets) {
        const d = Math.hypot(t.x - x, t.y - y), min = (t.size + size) * 0.45;
        if (d < min) { const a = Math.atan2(y - t.y, x - t.x) || 1; x = t.x + Math.cos(a) * min; y = t.y + Math.sin(a) * min; }
      }
      x = Math.min(W - margin, Math.max(margin, x)); y = Math.min(H - margin, Math.max(margin, y));
    }
    clutter.push({ e: theme.fill[Math.floor(r() * theme.fill.length)], x, y, size, rot: Math.round((r() - 0.5) * 70), front });
  }
  return { level: info.level, info, theme, targets, covers, clutter, back: backdrop(theme.id, level * 31 + (nonce || 0)) };
}

// Was löst ein Tipp auf (x, y in Weltkoordinaten)? state = { found: Set, open: Set } (open = aufgedeckte Verstecke).
// Ergebnis: {type:"target", i} | {type:"cover", c} | null (Fehlgriff).
export function hit(scene, state, x, y) {
  let best = -1, bd = Infinity;
  scene.targets.forEach((t, i) => {
    if (state.found.has(i)) return;
    if (t.cover != null && !state.open.has(t.cover)) return; // noch verdeckt
    const d = Math.hypot(t.x - x, t.y - y);
    if (d <= Math.max(t.size * 0.75, 18) && d < bd) { bd = d; best = i; }
  });
  if (best >= 0) return { type: "target", i: best };
  let cb = -1; bd = Infinity;
  scene.covers.forEach((c, k) => {
    const d = Math.hypot(c.x - x, c.y - y);
    if (d <= c.size * 0.6 && d < bd) { bd = d; cb = k; }
  });
  return cb >= 0 ? { type: "cover", c: cb } : null;
}

// Tipp: ein noch gesuchtes Ding (das erste in der Liste, das fehlt).
export function hintIndex(scene, found) {
  for (let i = 0; i < scene.targets.length; i++) if (!found.has(i)) return i;
  return -1;
}

export function scoreFor({ found, timeLeft, misses, hints }) {
  return Math.max(0, found * 100 + Math.round(Math.max(0, timeLeft)) * 5 - misses * 25 - hints * 30);
}

export function starsFor(timeLeft, total, misses) {
  const ratio = total > 0 ? timeLeft / total : 0;
  let s = ratio >= 0.4 ? 3 : ratio >= 0.15 ? 2 : 1;
  if (misses >= 6) s = Math.max(1, s - 1);
  return s;
}

// Hintergrund als Formenliste (wird im Browser gezeichnet): je Thema eine passende Szenerie.
export function backdrop(id, seed) {
  const r = rng(seed * 2654435761 + 5), S = [];
  const rect = (x, y, w, h, fill, op, rx) => S.push({ k: "rect", x, y, w, h, fill, op: op == null ? 1 : op, rx: rx || 0 });
  const circ = (x, y, rr, fill, op) => S.push({ k: "circle", x, y, r: rr, fill, op: op == null ? 1 : op });
  const path = (d, fill, stroke, sw, op) => S.push({ k: "path", d, fill: fill || "none", stroke: stroke || "none", sw: sw || 0, op: op == null ? 1 : op });
  const hill = (y, amp, fill) => { let d = "M0 " + H + " L0 " + y; for (let x = 0; x <= W; x += 90) d += " Q" + (x + 45) + " " + (y - amp - r() * amp) + " " + (x + 90) + " " + y; path(d + " L" + W + " " + H + "Z", fill, "#0003", 2); };
  if (id === "dachboden") {
    rect(0, 0, W, H, "#5a3d27", 0.5);
    for (let x = 0; x < W; x += 60) path("M" + x + " 0V" + H, "none", "#0000002e", 3);
    path("M0 0L" + W + " 230L" + W + " 270L0 40Z", "#2b1b10", "#0006", 2, 0.8);
    path("M" + W + " 0L0 230L0 270L" + W + " 40Z", "#2b1b10", "#0006", 2, 0.8);
    rect(470, 330, 170, 200, "#f6e6b0", 0.9, 8); path("M555 330V530M470 430H640", "none", "#3b2a1e", 8); rect(470, 330, 170, 200, "none", 0.9, 8);
    rect(0, H - 220, W, 220, "#2a1d14", 0.75);
    for (let y = H - 200; y < H; y += 44) path("M0 " + y + "H" + W, "none", "#0006", 3);
  } else if (id === "garten") {
    circ(600, 120, 70, "#fff2a8", 0.9); hill(520, 60, "#8fcf6a"); hill(680, 70, "#68b04a"); hill(860, 60, "#4c9a3a");
    for (let x = 20; x < W; x += 64) { rect(x, 560, 36, 100, "#c8a46a", 0.9, 4); }
    path("M0 590H" + W + "M0 630H" + W, "none", "#7a5b2c", 6);
    path("M330 " + H + " Q300 820 380 720 T420 560", "none", "#e8d9a8", 60, 0.7);
    for (let i = 0; i < 90; i++) { const x = r() * W, y = 540 + r() * 480; path("M" + x + " " + y + "l-4 -14M" + x + " " + y + "l4 -16", "none", "#2f6b26", 2.5, 0.8); }
  } else if (id === "strand") {
    circ(120, 110, 76, "#fff1b0", 0.95);
    rect(0, 300, W, 260, "#4aa8d8", 0.85);
    for (let y = 320; y < 540; y += 38) { let d = "M0 " + y; for (let x = 0; x < W; x += 60) d += " q15 -14 30 0 t30 0"; path(d, "none", "#ffffff", 3, 0.7); }
    hill(780, 60, "#f0d48a"); hill(900, 50, "#e2c070");
    path("M0 540Q180 500 360 560T720 540V580H0Z", "#fff", "#0000", 0, 0.5);
  } else if (id === "meer") {
    for (let i = 0; i < 5; i++) path("M" + (80 + i * 150) + " 0L" + (20 + i * 150) + " " + H + "L" + (140 + i * 150) + " " + H + "Z", "#ffffff", "none", 0, 0.07);
    rect(0, H - 180, W, 180, "#c9b27a", 0.55);
    path("M0 " + (H - 180) + "Q180 " + (H - 230) + " 360 " + (H - 180) + "T720 " + (H - 190) + "V" + H + "H0Z", "#b89f66", "#0003", 2, 0.75);
    for (let i = 0; i < 9; i++) { const x = 30 + r() * (W - 60), h = 120 + r() * 160; path("M" + x + " " + (H - 150) + " q-30 -" + h / 3 + " 0 -" + h / 2 + " t0 -" + h / 2, "none", "#2a8a5a", 9, 0.7); }
    for (let i = 0; i < 40; i++) S.push({ k: "circle", x: r() * W, y: r() * H, r: 3 + r() * 7, fill: "none", stroke: "#cfeaff", sw: 2, op: 0.55 });
  } else if (id === "weltraum") {
    circ(160, 220, 120, "#7a3cff", 0.18); circ(560, 700, 170, "#ff3da0", 0.14); circ(300, 880, 130, "#21d4fd", 0.14);
    for (let i = 0; i < 160; i++) circ(r() * W, r() * H, 0.8 + r() * 2.2, "#ffffff", 0.35 + r() * 0.5);
    circ(560, 200, 70, "#e8935a", 0.85); path("M470 200 Q560 250 650 200 Q560 160 470 200Z", "none", "#f3d6a8", 5, 0.8);
    circ(120, 760, 46, "#6aa9ff", 0.85); circ(105, 748, 14, "#ffffff", 0.18);
  } else { // kueche
    rect(0, 0, W, 640, "#f2e8cf", 0.6);
    for (let x = 0; x < W; x += 60) path("M" + x + " 0V640", "none", "#00000022", 2);
    for (let y = 0; y < 640; y += 60) path("M0 " + y + "H" + W, "none", "#00000022", 2);
    rect(0, 640, W, 90, "#8a5a2b", 0.9); rect(0, 730, W, H - 730, "#a77b4a", 0.8);
    for (let y = 150; y <= 430; y += 280) { rect(30, y, W - 60, 16, "#6b4a2a", 0.95, 4); path("M80 " + (y + 16) + "v22M" + (W - 80) + " " + (y + 16) + "v22", "none", "#4a3018", 7); }
    rect(300, 40, 120, 90, "#bfe3f5", 0.85, 6); path("M360 40V130M300 85H420", "none", "#fff", 5);
  }
  return S;
}
