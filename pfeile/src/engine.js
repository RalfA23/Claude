// Pfeile: Logik ohne Oberfläche. Ein Pfeil ist eine Kette benachbarter Zellen, der Kopf ist die letzte Zelle.
// Er darf wegfahren, wenn der Weg vom Kopf bis zum Rand frei von anderen Pfeilen ist.
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // hoch, rechts, runter, links

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function headDir(a) {
  const n = a.cells.length;
  return [a.cells[n - 1][0] - a.cells[n - 2][0], a.cells[n - 1][1] - a.cells[n - 2][1]];
}

// Zellen vom Kopf (ausgeschlossen) bis zum Rand in Blickrichtung.
export function ray(a, w, h) {
  const d = headDir(a), out = [];
  let x = a.cells[a.cells.length - 1][0] + d[0], y = a.cells[a.cells.length - 1][1] + d[1];
  while (x >= 0 && y >= 0 && x < w && y < h) { out.push([x, y]); x += d[0]; y += d[1]; }
  return out;
}

export function occupied(arrows, skip) {
  const m = new Set();
  for (const a of arrows) if (a !== skip && !a.gone) for (const c of a.cells) m.add(c[0] + "," + c[1]);
  return m;
}

export function canExit(a, arrows, w, h) {
  return freeCells(a, arrows, w, h) === Infinity;
}

// Freie Zellen vor dem Kopf bis zum ersten Hindernis (auch der eigene Körper zählt), Infinity bei freiem Weg.
export function freeCells(a, arrows, w, h) {
  const occ = occupied(arrows.concat(a), null);
  const i = ray(a, w, h).findIndex(c => occ.has(c[0] + "," + c[1]));
  return i < 0 ? Infinity : i;
}

// Erzeugt ein garantiert lösbares Feld: Pfeile werden nacheinander gesetzt, der Weg eines neuen Pfeils darf
// nur frei von bereits gesetzten sein. Gelöst wird dann in umgekehrter Reihenfolge.
export function generate(w, h, seed, maxLen, mask) {
  const rand = rng(seed);
  maxLen = maxLen || Math.max(6, Math.round((w + h) / 2));
  mask = mask || (() => true);
  const arrows = [];
  const occ = new Set();
  const key = (x, y) => x + "," + y;
  const cells = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask(x, y)) cells.push([x, y]);
  // von der Mitte nach außen: Wege der später gesetzten Pfeile zum Rand sind kurz, das Feld wird dichter
  const jit = new Map();
  for (const c of cells) jit.set(key(c[0], c[1]), Math.hypot(c[0] - w / 2, c[1] - h / 2) + rand() * Math.max(w, h) * 0.35);
  cells.sort((p, q) => jit.get(key(p[0], p[1])) - jit.get(key(q[0], q[1])));
  for (const start of cells) {
    if (occ.has(key(start[0], start[1]))) continue;
    // mehrere Versuche mit kürzer werdendem Weg, bis ein Kopf einen freien Weg zum Rand hat
    for (let attempt = 0; attempt < 24; attempt++) {
      const cap = Math.max(2, maxLen - Math.floor(attempt / 2));
      const target = 2 + Math.floor(rand() * (cap - 1));
      const path = [start];
      const mine = new Set([key(start[0], start[1])]);
      let last = null;
      while (path.length < target) {
        const [cx, cy] = path[path.length - 1];
        const opts = [];
        for (let d = 0; d < 4; d++) {
          const nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
          if (nx < 0 || ny < 0 || nx >= w || ny >= h || !mask(nx, ny)) continue;
          const k = key(nx, ny);
          if (occ.has(k) || mine.has(k)) continue;
          opts.push(d);
          if (d === last) opts.push(d);
        }
        if (!opts.length) break;
        const d = opts[Math.floor(rand() * opts.length)];
        path.push([cx + DIRS[d][0], cy + DIRS[d][1]]);
        mine.add(key(path[path.length - 1][0], path[path.length - 1][1]));
        last = d;
      }
      if (path.length < 2) continue;
      let placed = false;
      for (const p of rand() < 0.5 ? [path, path.slice().reverse()] : [path.slice().reverse(), path]) {
        const a = { cells: p };
        // weder ein früher gesetzter Pfeil noch der eigene Körper darf im Weg liegen
        if (ray(a, w, h).every(c => !occ.has(key(c[0], c[1])) && !mine.has(key(c[0], c[1])))) {
          arrows.push(a);
          for (const c of p) occ.add(key(c[0], c[1]));
          placed = true;
          break;
        }
      }
      if (placed) break;
    }
  }
  arrows.forEach((a, i) => { a.id = i; a.gone = false; });
  return arrows;
}

// Gibt irgendeinen Pfeil zurück, der gerade wegfahren kann.
export function hint(arrows, w, h) {
  return arrows.find(a => !a.gone && canExit(a, arrows, w, h)) || null;
}

export function solvable(arrows, w, h) {
  const rest = arrows.map(a => ({ cells: a.cells, gone: false }));
  for (;;) {
    const a = rest.find(r => !r.gone && canExit(r, rest, w, h));
    if (!a) return rest.every(r => r.gone);
    a.gone = true;
  }
}

// Form des Feldes: Quadrat, Herz, Kreis, Raute im Wechsel.
export const SHAPES = ["quadrat", "herz", "kreis", "raute"];
export function shapeMask(name, w, h) {
  return function (x, y) {
    const u = (x + 0.5) / w * 2 - 1, v = (y + 0.5) / h * 2 - 1;
    if (name === "herz") { const a = u * 1.25, b = -v * 1.2 + 0.1; const t = a * a + b * b - 1; return t * t * t - a * a * b * b * b <= 0; }
    if (name === "kreis") return u * u + v * v <= 1;
    if (name === "raute") return Math.abs(u) + Math.abs(v) <= 1.05;
    return true;
  };
}

export function levelInfo(level) {
  const n = Math.min(12 + Math.floor((level - 1) / 2) * 2, 26);
  const shape = level === 1 ? "quadrat" : SHAPES[(level - 1) % SHAPES.length];
  return { w: n, h: n + (shape === "quadrat" ? 2 : 0), shape: shape, maxLen: 14 };
}
export function levelSize(level) { const i = levelInfo(level); return [i.w, i.h]; }
