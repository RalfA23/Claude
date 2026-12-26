import test from "node:test";
import assert from "node:assert/strict";
import { THEMES, W, H, levelInfo, makeScene, hit, hintIndex, scoreFor, starsFor, backdrop } from "../src/engine.js";

const st = () => ({ found: new Set(), open: new Set() });

test("Gesuchtes und Füllmaterial überschneiden sich in keinem Thema", () => {
  for (const t of THEMES) {
    const fill = new Set(t.fill);
    assert.ok(t.find.length >= 14, t.id);
    for (const [e] of t.find) assert.ok(!fill.has(e), t.id + " " + e);
    assert.equal(new Set(t.find.map(f => f[0])).size, t.find.length, t.id + " doppelt");
  }
});

test("Level werden schwerer, aber nie unfair", () => {
  let prev = levelInfo(1);
  for (let l = 2; l <= 60; l++) {
    const i = levelInfo(l);
    assert.ok(i.targets >= prev.targets && i.targets <= 14);
    assert.ok(i.size >= 15 && i.clutter <= 440 && i.time > 0);
    assert.ok(i.time / i.targets >= 8);
    assert.ok(i.covered <= i.targets && i.hints >= 1);
    assert.ok(i.size <= prev.size && i.covered >= prev.covered);
    prev = i;
  }
  assert.ok(levelInfo(1).hints === 2 && levelInfo(10).hints === 1);
});

test("Szene: alles im Bild, Abstand, Verstecke, gleiche Szene bei gleichem Level", () => {
  for (let l = 1; l <= 40; l++) {
    const s = makeScene(l), info = levelInfo(l);
    assert.equal(s.targets.length, info.targets);
    assert.equal(s.covers.length, info.covered + info.decoys);
    for (const t of s.targets) assert.ok(t.x >= 0 && t.x <= W && t.y >= 0 && t.y <= H);
    for (let i = 0; i < s.targets.length; i++) for (let j = i + 1; j < s.targets.length; j++)
      assert.ok(Math.hypot(s.targets[i].x - s.targets[j].x, s.targets[i].y - s.targets[j].y) >= 60);
    s.targets.forEach((t, i) => { if (t.cover != null) { assert.equal(s.covers[t.cover].target, i); assert.equal(s.covers[t.cover].x, t.x); } });
    assert.equal(s.targets.filter(t => t.cover != null).length, info.covered);
    for (const c of s.clutter) assert.ok(!s.targets.some(t => t.e === c.e));
    assert.deepEqual(makeScene(l).targets, s.targets);
  }
  assert.notDeepEqual(makeScene(3).targets, makeScene(3, 1).targets);
});

test("Hintergründe für jedes Thema", () => {
  for (const t of THEMES) { const b = backdrop(t.id, 3); assert.ok(b.length >= 5, t.id); assert.deepEqual(b, backdrop(t.id, 3)); }
});

test("Treffer, Verstecke, Fehlgriff, Tipp", () => {
  const s = makeScene(1), state = st();
  const open = s.targets.findIndex(t => t.cover == null), covered = s.targets.findIndex(t => t.cover != null);
  assert.ok(open >= 0 && covered >= 0);
  const t = s.targets[open];
  assert.deepEqual(hit(s, state, t.x + 3, t.y - 3), { type: "target", i: open });
  const c = s.targets[covered];
  // Verdecktes Ding: erst das Versteck, nicht das Ding
  assert.deepEqual(hit(s, state, c.x, c.y), { type: "cover", c: c.cover });
  state.open.add(c.cover);
  assert.deepEqual(hit(s, state, c.x, c.y), { type: "target", i: covered });
  assert.equal(hit(s, state, -50, -50), null);
  state.found.add(open);
  assert.notEqual(hit(s, state, t.x, t.y)?.i, open);
  assert.equal(hintIndex(s, state.found), 0 === open ? 1 : 0);
  for (let i = 0; i < s.targets.length; i++) state.found.add(i);
  assert.equal(hintIndex(s, state.found), -1);
});

test("Punkte und Sterne", () => {
  assert.equal(scoreFor({ found: 5, timeLeft: 40, misses: 2, hints: 1 }), 500 + 200 - 50 - 30);
  assert.equal(scoreFor({ found: 0, timeLeft: 0, misses: 9, hints: 3 }), 0);
  assert.equal(starsFor(50, 100, 0), 3);
  assert.equal(starsFor(30, 100, 0), 2);
  assert.equal(starsFor(5, 100, 0), 1);
  assert.equal(starsFor(50, 100, 7), 2);
});
