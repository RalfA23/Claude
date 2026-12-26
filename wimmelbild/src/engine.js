// Wimmelbild: Szenen, Level, Treffer und Punkte. Reine Logik ohne DOM, damit sie getestet werden kann.
export const W = 360, H = 520;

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

// Level 1 hat 5 Dinge und viel Zeit, später bis zu 12 Dinge, kleiner und dichter.
export function levelInfo(level) {
  const l = Math.max(1, level | 0);
  const targets = Math.min(12, 5 + Math.floor((l - 1) / 2));
  const clutter = Math.min(150, 70 + l * 5);
  const size = Math.max(20, 30 - Math.floor(l / 3));
  const perItem = Math.max(9, 17 - Math.floor(l / 4));
  return { level: l, theme: (l - 1) % THEMES.length, targets, clutter, size, time: targets * perItem + 20, hints: 3 };
}

function pickN(arr, n, r) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}

export function makeScene(level, nonce) {
  const info = levelInfo(level);
  const theme = THEMES[info.theme];
  const r = rng(level * 7919 + (nonce || 0) * 104729 + 17);
  const margin = 18, minDist = 62;
  const targets = [];
  const chosen = pickN(theme.find, info.targets, r);
  for (const [e, n] of chosen) {
    let x, y, tries = 0;
    do {
      x = margin + r() * (W - 2 * margin);
      y = margin + r() * (H - 2 * margin - 40);
      tries++;
    } while (tries < 200 && targets.some(t => Math.hypot(t.x - x, t.y - y) < minDist));
    targets.push({ e, n, x, y, size: info.size, rot: Math.round((r() - 0.5) * 50) });
  }
  const clutter = [];
  for (let i = 0; i < info.clutter; i++) {
    const front = r() < 0.3;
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
  return { level: info.level, info, theme, targets, clutter };
}

// Welches noch nicht gefundene Ding wurde getroffen? Tippfläche großzügig, damit es am iPhone klappt.
export function hit(scene, found, x, y) {
  let best = -1, bd = Infinity;
  scene.targets.forEach((t, i) => {
    if (found.has(i)) return;
    const d = Math.hypot(t.x - x, t.y - y);
    if (d <= Math.max(t.size * 0.7, 20) && d < bd) { bd = d; best = i; }
  });
  return best;
}

// Tipp: ein noch gesuchtes Ding (das erste in der Liste, das fehlt).
export function hintIndex(scene, found) {
  for (let i = 0; i < scene.targets.length; i++) if (!found.has(i)) return i;
  return -1;
}

export const PENALTY_SECONDS = 4;

export function scoreFor({ found, timeLeft, misses, hints }) {
  return Math.max(0, found * 100 + Math.round(Math.max(0, timeLeft)) * 5 - misses * 25 - hints * 30);
}

export function starsFor(timeLeft, total, misses) {
  const ratio = total > 0 ? timeLeft / total : 0;
  let s = ratio >= 0.5 ? 3 : ratio >= 0.2 ? 2 : 1;
  if (misses >= 6) s = Math.max(1, s - 1);
  return s;
}
