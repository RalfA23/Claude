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
  const occ = occupied(arrows, a);
  return ray(a, w, h).every(c => !occ.has(c[0] + "," + c[1]));
}

// Erzeugt ein garantiert lösbares Feld: Pfeile werden nacheinander gesetzt, der Weg eines neuen Pfeils darf
// nur frei von bereits gesetzten sein. Gelöst wird dann in umgekehrter Reihenfolge.
export function generate(w, h, seed, maxLen) {
  const rand = rng(seed);
  maxLen = maxLen || Math.max(4, Math.round((w + h) / 2));
  const arrows = [];
  const occ = new Set();
  const key = (x, y) => x + "," + y;
  const cells = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) cells.push([x, y]);
  for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  for (const start of cells) {
    if (occ.has(key(start[0], start[1]))) continue;
    // Zufallsweg ab start (bevorzugt geradeaus), Länge 2..maxLen
    const target = 2 + Math.floor(rand() * (maxLen - 1));
    const path = [start];
    const mine = new Set([key(start[0], start[1])]);
    let last = null;
    while (path.length < target) {
      const [cx, cy] = path[path.length - 1];
      const opts = [];
      for (let d = 0; d < 4; d++) {
        const nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const k = key(nx, ny);
        if (occ.has(k) || mine.has(k)) continue;
        opts.push(d);
        if (d === last) opts.push(d, d);
      }
      if (!opts.length) break;
      const d = opts[Math.floor(rand() * opts.length)];
      path.push([cx + DIRS[d][0], cy + DIRS[d][1]]);
      mine.add(key(path[path.length - 1][0], path[path.length - 1][1]));
      last = d;
    }
    // Kopf wählen: Ende oder Anfang, je nachdem wessen Weg frei ist
    let done = false;
    for (const p of rand() < 0.5 ? [path, path.slice().reverse()] : [path.slice().reverse(), path]) {
      if (p.length < 2) continue;
      const a = { cells: p };
      if (ray(a, w, h).every(c => !occ.has(key(c[0], c[1])))) {
        arrows.push(a);
        for (const c of p) occ.add(key(c[0], c[1]));
        done = true;
        break;
      }
    }
    void done;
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

export function levelSize(level) {
  const n = Math.min(5 + Math.floor((level - 1) / 2), 14);
  return [n, Math.min(n + (level > 3 ? 2 : 1), 18)];
}
