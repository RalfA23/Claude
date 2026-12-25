import test from "node:test";
import assert from "node:assert/strict";
import { generate, solvable, canExit, headDir, levelInfo, shapeMask, ray, freeCells } from "../src/engine.js";

test("jedes erzeugte Feld ist lösbar", () => {
  for (let lv = 1; lv <= 40; lv++) {
    const { w, h, shape, maxLen } = levelInfo(lv);
    const mask = shapeMask(shape, w, h);
    const arrows = generate(w, h, lv * 7919, maxLen, mask);
    let free = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask(x, y)) free++;
    const used = arrows.reduce((n, a) => n + a.cells.length, 0);
    assert.ok(used / free > 0.6, "dicht " + lv + " " + (used / free));
    assert.ok(arrows.every(a => a.cells.every(c => mask(c[0], c[1]))));
    assert.ok(arrows.length > 3, "level " + lv);
    assert.ok(solvable(arrows, w, h), "level " + lv);
  }
});

test("Pfeile überlappen nicht und bestehen aus Nachbarzellen", () => {
  const arrows = generate(8, 9, 42);
  const seen = new Set();
  for (const a of arrows) {
    a.cells.forEach((c, i) => {
      const k = c.join(",");
      assert.ok(!seen.has(k)); seen.add(k);
      if (i) assert.equal(Math.abs(c[0] - a.cells[i - 1][0]) + Math.abs(c[1] - a.cells[i - 1][1]), 1);
    });
  }
});

test("blockierter Pfeil kann nicht raus", () => {
  const a = { cells: [[0, 0], [1, 0]] }, b = { cells: [[3, 0], [3, 1]] };
  assert.deepEqual(headDir(a), [1, 0]);
  assert.equal(canExit(a, [a, b], 5, 5), false);
  assert.equal(canExit(b, [a, b], 5, 5), true);
});

test("kein Pfeil zeigt auf sich selbst", () => {
  for (let lv = 1; lv <= 40; lv++) for (let n = 0; n < 5; n++) {
    const { w, h, shape, maxLen } = levelInfo(lv);
    for (const a of generate(w, h, lv * 7919 + n * 104729, maxLen, shapeMask(shape, w, h))) {
      const own = new Set(a.cells.map(String));
      assert.ok(ray(a, w, h).every(c => !own.has(String(c))), "level " + lv + " Pfeil " + a.id);
    }
  }
});

test("freeCells zählt bis zum Hindernis, auch bis zum eigenen Körper", () => {
  const a = { cells: [[0, 0], [1, 0]] }, b = { cells: [[3, 0], [3, 1]] };
  assert.equal(freeCells(a, [a, b], 5, 5), 1);
  const self = { cells: [[2, 0], [1, 0], [0, 0], [0, 1], [0, 2], [1, 2], [1, 1]] };
  assert.equal(freeCells(self, [self], 5, 5), 0);
});
