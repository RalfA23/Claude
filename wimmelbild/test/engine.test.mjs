import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { SZENEN } from "../src/szenen.js";
import { JE_LEVEL, runden, levelInfo, aufgabe, abstand, treffer, mitte, scoreFor, starsFor } from "../src/engine.js";
const S = SZENEN[0];

test("Szene: Bilder da, Namen eindeutig, jedes Ding sichtbar und im Bild", () => {
  for (const s of SZENEN) {
    for (const b of [s.bild, s.klein]) assert.ok(existsSync(new URL("../public/" + b, import.meta.url)), b);
    assert.equal(new Set(s.dinge.map(d => d.n)).size, s.dinge.length);
    assert.equal(new Set(s.dinge.map(d => d.r)).size, s.dinge.length);
    assert.ok(s.dinge.length >= 48);
    for (const d of s.dinge) {
      assert.ok(d.s.length && d.s.length % 3 === 0 && d.a >= 150, d.n);
      assert.ok(d.x >= 0 && d.y >= 0 && d.x + d.w <= s.W && d.y + d.h <= s.H, d.n);
    }
  }
});

test("Rätsel nennen das Ding nicht beim Namen", () => {
  for (const d of S.dinge) assert.ok(!d.r.toLowerCase().includes(d.n.toLowerCase()), d.n);
});

test("Ein Durchgang bringt jedes Ding höchstens einmal, danach andere Mischungen", () => {
  const n = runden(S), alle = [];
  for (let l = 1; l <= n; l++) { const z = aufgabe(S, l).ziele; assert.equal(z.length, JE_LEVEL); alle.push(...z); }
  assert.equal(new Set(alle).size, n * JE_LEVEL);
  for (let l = 1; l <= 60; l++) { const z = aufgabe(S, l).ziele; assert.equal(new Set(z).size, JE_LEVEL); assert.deepEqual(z, aufgabe(S, l).ziele); }
  assert.notDeepEqual(aufgabe(S, 2, 1).ziele, aufgabe(S, 2).ziele);
});

test("Level werden knapper, aber nie unfair", () => {
  for (let l = 1; l <= 60; l++) { const i = levelInfo(l); assert.ok(i.zeit >= 150 && i.zeit <= 390 && i.tipps >= 2); }
  assert.ok(levelInfo(1).zeit > levelInfo(10).zeit);
  assert.equal(levelInfo(3).art, "raetsel"); assert.equal(levelInfo(4).art, "wort");
});

test("Treffer: jede sichtbare Fläche zählt, Gefundenes und Leeres nicht", () => {
  S.dinge.forEach((d, i) => {
    const x = (d.s[1] + .5) * S.raster, y = (d.s[0] + .5) * S.raster;
    assert.equal(abstand(d, S.raster, x, y), 0);
    assert.equal(treffer(S, [i], new Set(), x, y, 5), 0, d.n);
    assert.equal(treffer(S, [i], new Set([0]), x, y, 5), -1);
  });
  assert.equal(treffer(S, [0], new Set(), -500, -500, 20), -1);
  assert.equal(mitte(S.dinge[0]).length, 2);
});

test("Punkte und Sterne", () => {
  assert.equal(scoreFor({ found: 12, timeLeft: 100, misses: 2, hints: 1 }), 1200 + 500 - 50 - 30);
  assert.equal(scoreFor({ found: 0, timeLeft: 0, misses: 9, hints: 3 }), 0);
  assert.equal(starsFor(90, 200, 0), 3); assert.equal(starsFor(40, 200, 0), 2); assert.equal(starsFor(10, 200, 0), 1); assert.equal(starsFor(90, 200, 6), 2);
});
