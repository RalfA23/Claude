import test from "node:test";
import assert from "node:assert/strict";
import { THEMES, W, H, levelInfo, makeScene, hit, hintIndex, scoreFor, starsFor, rng } from "../src/engine.js";

test("Gesuchtes und Füllmaterial überschneiden sich in keinem Thema", () => {
  for (const t of THEMES) {
    const fill = new Set(t.fill);
    assert.ok(t.find.length >= 12, t.id);
    for (const [e] of t.find) assert.ok(!fill.has(e), t.id + " " + e);
    assert.equal(new Set(t.find.map(f => f[0])).size, t.find.length, t.id + " doppelt");
  }
});

test("Level werden schwerer, aber nie unfair", () => {
  let prev = levelInfo(1);
  for (let l = 2; l <= 60; l++) {
    const i = levelInfo(l);
    assert.ok(i.targets >= prev.targets && i.targets <= 12);
    assert.ok(i.size >= 20 && i.clutter <= 150 && i.time > 0);
    assert.ok(i.time / i.targets >= 9);
    prev = i;
  }
});

test("Szene: alle Dinge im Bild, Abstand, gleiche Szene bei gleichem Level", () => {
  for (let l = 1; l <= 40; l++) {
    const s = makeScene(l);
    assert.equal(s.targets.length, levelInfo(l).targets);
    for (const t of s.targets) assert.ok(t.x >= 0 && t.x <= W && t.y >= 0 && t.y <= H);
    for (let i = 0; i < s.targets.length; i++) for (let j = i + 1; j < s.targets.length; j++)
      assert.ok(Math.hypot(s.targets[i].x - s.targets[j].x, s.targets[i].y - s.targets[j].y) >= 40);
    for (const c of s.clutter) assert.ok(!s.targets.some(t => t.e === c.e));
    assert.deepEqual(makeScene(l).targets, s.targets);
  }
  assert.notDeepEqual(makeScene(3).targets, makeScene(3, 1).targets);
});

test("Treffer, Fehlgriff, Tipp", () => {
  const s = makeScene(1), found = new Set();
  const t = s.targets[2];
  assert.equal(hit(s, found, t.x + 3, t.y - 3), 2);
  assert.equal(hit(s, found, -50, -50), -1);
  found.add(2);
  assert.equal(hit(s, found, t.x, t.y), -1);
  assert.equal(hintIndex(s, found), 0);
  for (let i = 0; i < s.targets.length; i++) found.add(i);
  assert.equal(hintIndex(s, found), -1);
});

test("Punkte und Sterne", () => {
  assert.equal(scoreFor({ found: 5, timeLeft: 40, misses: 2, hints: 1 }), 500 + 200 - 50 - 30);
  assert.equal(scoreFor({ found: 0, timeLeft: 0, misses: 9, hints: 3 }), 0);
  assert.equal(starsFor(60, 100, 0), 3);
  assert.equal(starsFor(30, 100, 0), 2);
  assert.equal(starsFor(5, 100, 0), 1);
  assert.equal(starsFor(60, 100, 7), 2);
  const r = rng(5); assert.ok(r() < 1);
});
