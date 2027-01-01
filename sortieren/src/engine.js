// Farben sortieren: Zustand = Liste von Flaschen, jede ein Array von Farbnummern (unten zuerst).
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// Schwierigkeit pro Level. Jedes 10. Level ist eine Herausforderung mit hohen Röhren.
export function levelInfo(n) {
  const challenge = n % 10 === 0;
  if (challenge) {
    const colors = Math.min(5 + Math.floor(n / 40), 9);
    return { cap: 8, colors, empty: 2, hidden: n >= 30, challenge: true, name: "Herausforderung" };
  }
  const colors = Math.min(3 + Math.floor((n - 1) / 3), 12);
  return { cap: 4, colors, empty: n < 6 ? 2 : colors >= 9 ? 2 : 2, hidden: n >= 15 && n % 5 === 3, challenge: false, name: "" };
}

export function isSolved(b, cap) {
  return b.every(t => t.length === 0 || (t.length === cap && t.every(c => c === t[0])));
}
export function topOf(t) { return t.length ? t[t.length - 1] : -1; }
export function topRun(t) {
  let n = 0; const c = topOf(t);
  for (let i = t.length - 1; i >= 0 && t[i] === c; i--) n++;
  return n;
}
// Wie viele Einheiten gehen von Flasche i in Flasche j? 0 = Zug nicht erlaubt.
export function pourAmount(b, i, j, cap) {
  if (i === j) return 0;
  const a = b[i], d = b[j];
  if (!a.length || d.length >= cap) return 0;
  if (d.length && topOf(d) !== topOf(a)) return 0;
  return Math.min(topRun(a), cap - d.length);
}
export function pour(b, i, j, cap) {
  const n = pourAmount(b, i, j, cap);
  if (!n) return null;
  const nb = b.map(t => t.slice());
  for (let k = 0; k < n; k++) nb[j].push(nb[i].pop());
  return nb;
}

// Sinnlose Züge ausschließen: aus einer einfarbigen Flasche in eine leere bringt nichts.
function moves(b, cap) {
  const out = [];
  for (let i = 0; i < b.length; i++) {
    const a = b[i];
    if (!a.length) continue;
    const pure = a.every(c => c === a[0]);
    for (let j = 0; j < b.length; j++) {
      if (!pourAmount(b, i, j, cap)) continue;
      if (pure && !b[j].length) continue;
      out.push([i, j]);
    }
  }
  return out;
}
const key = b => b.map(t => t.join(",")).sort().join("|");

// Tiefensuche mit Besuchtenliste. Liefert die Zugfolge oder null (nichts gefunden / Grenze erreicht).
export function solve(b, cap, limit = 200000) {
  const seen = new Set(); let nodes = 0, path = [];
  function score(s, m) { // bevorzugt Züge, die eine Flasche füllen oder leeren
    const [i, j] = m, n = pourAmount(s, i, j, cap);
    let v = 0;
    if (s[j].length && topOf(s[j]) === topOf(s[i])) v += 2;
    if (s[i].length === n) v += 1;
    if (s[j].length + n === cap) v += 2;
    return -v;
  }
  function dfs(s) {
    if (isSolved(s, cap)) return true;
    if (++nodes > limit) return false;
    const k = key(s); if (seen.has(k)) return false; seen.add(k);
    const ms = moves(s, cap).sort((x, y) => score(s, x) - score(s, y));
    for (const m of ms) {
      path.push(m);
      if (dfs(pour(s, m[0], m[1], cap))) return true;
      path.pop();
      if (nodes > limit) return false;
    }
    return false;
  }
  return dfs(b) ? path.slice() : null;
}

// Erzeugt ein lösbares Level: Farben zufällig verteilt, Lösbarkeit per Suche belegt.
export function generate(n) {
  const info = levelInfo(n);
  for (let attempt = 0; attempt < 200; attempt++) {
    const r = rng(n * 7919 + attempt * 104729 + 13);
    const units = [];
    for (let c = 0; c < info.colors; c++) for (let k = 0; k < info.cap; k++) units.push(c);
    for (let i = units.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [units[i], units[j]] = [units[j], units[i]]; }
    const bottles = [];
    for (let i = 0; i < info.colors; i++) bottles.push(units.slice(i * info.cap, (i + 1) * info.cap));
    for (let i = 0; i < info.empty; i++) bottles.push([]);
    // keine fertige Flasche und keine zwei gleichen Farben obenauf im Übermaß
    if (bottles.some(t => t.length && t.every(c => c === t[0]))) continue;
    if (solve(bottles, info.cap, 60000)) return { bottles, cap: info.cap, info };
  }
  throw new Error("kein Level " + n);
}
