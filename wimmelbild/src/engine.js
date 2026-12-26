// Finde es: reine Spiellogik. Eine Szene ist ein gerendertes Bild plus die sichtbaren Flächen aller suchbaren Dinge (szenen.js).

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

export function mische(liste, seed) {
  const r = rng(seed * 7919 + 17), a = liste.slice(); for (let i = 0; i < 5; i++) r();
  for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; }
  return a;
}

// Ein Durchgang verteilt alle Dinge der Szene auf Level, erst danach kommt eines wieder dran.
export const JE_LEVEL = 12;
export function runden(szene) { return Math.floor(szene.dinge.length / JE_LEVEL); }

export function levelInfo(level) {
  const l = Math.max(1, level);
  return {
    // Jedes dritte Level fragt mit Rätseln statt mit Wörtern.
    art: l % 3 === 0 ? "raetsel" : "wort",
    zeit: Math.max(150, 330 - (l - 1) * 12) + (l % 3 === 0 ? 60 : 0),
    tipps: l <= 3 ? 4 : l <= 8 ? 3 : 2,
    strafe: 5,
  };
}

// Welche Dinge gesucht werden. Im ersten Durchgang zuerst die größeren, danach bunt gemischt.
export function aufgabe(szene, level, nonce = 0) {
  const n = runden(szene), l = Math.max(1, level) - 1, durchgang = Math.floor(l / n), k = l % n;
  let folge = szene.dinge.map((_, i) => i);
  if (durchgang === 0 && !nonce) {
    folge.sort((a, b) => szene.dinge[b].a - szene.dinge[a].a);
    // Benachbarte Größen über je zwei Level streuen, damit kein Level nur Riesen oder nur Winzlinge hat.
    const out = Array.from({ length: n }, () => []);
    folge.slice(0, n * JE_LEVEL).forEach((d, i) => { const r = Math.floor(i / n); out[r % 2 ? n - 1 - (i % n) : i % n].push(d); });
    return { info: levelInfo(level), ziele: mische(out[k], level) };
  }
  folge = mische(folge, durchgang * 101 + nonce * 1009 + 3);
  return { info: levelInfo(level), ziele: folge.slice(k * JE_LEVEL, (k + 1) * JE_LEVEL) };
}

// Abstand eines Punkts (Bildkoordinaten) zur sichtbaren Fläche eines Dings. Flächen sind Zeilenstücke [Zeile, von, bis] in Rasterzellen.
export function abstand(ding, raster, x, y) {
  let best = Infinity; const s = ding.s;
  for (let i = 0; i < s.length; i += 3) {
    const y0 = s[i] * raster, x0 = s[i + 1] * raster, x1 = (s[i + 2] + 1) * raster;
    const dx = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, dy = y < y0 ? y0 - y : y > y0 + raster ? y - y0 - raster : 0;
    const d = dx * dx + dy * dy; if (d < best) best = d;
  }
  return Math.sqrt(best);
}

// Getroffen ist das nächstgelegene noch gesuchte Ding innerhalb der Toleranz, sonst -1.
export function treffer(szene, ziele, gefunden, x, y, toleranz) {
  let wer = -1, best = toleranz;
  ziele.forEach((d, i) => { if (gefunden.has(i)) return; const a = abstand(szene.dinge[d], szene.raster, x, y); if (a <= best) { best = a; wer = i; } });
  return wer;
}

export function mitte(ding) { return [ding.x + ding.w / 2, ding.y + ding.h / 2]; }

export function scoreFor({ found, timeLeft, misses, hints }) {
  return Math.max(0, found * 100 + Math.round(Math.max(0, timeLeft)) * 5 - misses * 25 - hints * 30);
}

export function starsFor(timeLeft, total, misses) {
  const ratio = total > 0 ? timeLeft / total : 0;
  let s = ratio >= 0.4 ? 3 : ratio >= 0.15 ? 2 : 1;
  if (misses >= 6) s = Math.max(1, s - 1);
  return s;
}

// Eine Stufe der Geschichte: wie ein Level, aber das Fundstück ist immer dabei.
export function stufeAufgabe(szene, stufe, fundstueck, nonce = 0) {
  const a = aufgabe(szene, Math.max(1, stufe), nonce);
  const f = szene.dinge.findIndex(d => d.n === fundstueck);
  if (f >= 0 && !a.ziele.includes(f)) a.ziele[a.ziele.length - 1] = f;
  a.fund = a.ziele.indexOf(f);
  return a;
}

// Die Szene eines Kapitels, über ihre Kennung gesucht.
export function szeneVon(szenen, id) { return szenen.find(s => s.id === id) || szenen[0]; }
