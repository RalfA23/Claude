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

import { GESCHICHTEN, notizen, passt } from "../src/story.js";
import { stufeAufgabe, szeneVon } from "../src/engine.js";

test("Drei Fälle, jeder mit fünf Kapiteln, Fundstücken und einem Schluss", () => {
  assert.equal(GESCHICHTEN.length, 3);
  const gids = new Set();
  for (const G of GESCHICHTEN) {
    assert.ok(!gids.has(G.id), G.id); gids.add(G.id);
    assert.ok(G.titel && G.ort && G.kurz && G.intro.length > 60 && G.epilog.length > 120);
    assert.equal(G.kapitel.length, 5);
    const ids = new Set();
    for (const k of G.kapitel) {
      assert.ok(!ids.has(k.id), k.id); ids.add(k.id);
      const s = SZENEN.find(x => x.id === k.szene);
      assert.ok(s, "Szene fehlt: " + k.szene);
      assert.equal(k.funde.length, 3);
      for (const f of k.funde) {
        assert.ok(s.dinge.some(d => d.n === f.ding), G.id + "/" + k.id + ": " + f.ding + " steckt nicht in " + k.szene);
        assert.ok(f.text.length > 60, f.ding);
      }
      assert.ok(k.frage.q.length > 10 && k.frage.accept.length && k.frage.tipp && k.frage.ok);
      for (const a of k.frage.accept) assert.ok(!k.frage.q.toLowerCase().includes(a.toLowerCase()), k.id + ": " + a);
    }
    // Der Schluss ist das eigentliche Rätsel: mehrere Fragen, zuletzt ein Schloss.
    assert.ok(G.schluss.titel && G.schluss.intro.length > 40 && G.schluss.ok);
    assert.ok(G.schluss.fragen.length >= 3);
    for (const f of G.schluss.fragen) {
      assert.ok(f.q.length > 15 && f.accept.length && f.tipp.length > 20, f.q);
      for (const a of f.accept) assert.ok(!f.q.toLowerCase().includes(a.toLowerCase()), G.id + ": " + a);
    }
  }
});

test("Jedes Fundstück kommt in seiner Szene und in jeder Mischung vor", () => {
  for (const G of GESCHICHTEN) for (const k of G.kapitel) {
    const s = szeneVon(SZENEN, k.szene);
    k.funde.forEach((f, i) => {
      for (const n of [0, 1, 2]) {
        const a = stufeAufgabe(s, i + 1, f.ding, n);
        assert.equal(a.ziele.length, JE_LEVEL);
        assert.equal(new Set(a.ziele).size, JE_LEVEL);
        assert.ok(a.fund >= 0 && s.dinge[a.ziele[a.fund]].n === f.ding, G.id + " " + f.ding);
      }
    });
  }
});

test("Antworten: Groß- und Kleinschreibung und Beiwerk egal, Falsches bleibt falsch", () => {
  assert.ok(passt("Adelheid", ["adelheid"]));
  assert.ok(passt("  die ADELHEID ", ["adelheid"]));
  assert.ok(passt("Jacob Pohl", ["pohl"]));
  assert.ok(passt("vierzehn", ["14", "vierzehn"]));
  assert.ok(passt("März", ["maerz", "märz"]));
  assert.ok(!passt("Helgoland", ["adelheid"]));
  assert.ok(!passt("", ["adelheid"]));
  for (const G of GESCHICHTEN) {
    for (const k of G.kapitel) assert.ok(passt(k.frage.accept[0], k.frage.accept), k.id);
    for (const f of G.schluss.fragen) assert.ok(passt(f.accept[0], f.accept), f.q);
  }
});

test("Notizbuch zeigt nur Gefundenes, in der Reihenfolge der Geschichte", () => {
  const G = GESCHICHTEN[0];
  assert.equal(notizen(G, {}).length, 0);
  const stand = {}; G.kapitel.forEach(k => k.funde.forEach((_, i) => { stand[k.id + ":" + i] = true; }));
  const alle = notizen(G, stand);
  assert.equal(alle.length, 15);
  assert.equal(alle[0].kapitel, G.kapitel[0].titel);
  assert.deepEqual(alle.map(n => n.ki), alle.map(n => n.ki).slice().sort((a, b) => a - b));
  assert.equal(notizen(G, { "dach:1": true }).length, 1);
});
