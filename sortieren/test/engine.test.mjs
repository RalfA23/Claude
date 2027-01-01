import test from "node:test";
import assert from "node:assert/strict";
import { generate, solve, pour, isSolved, levelInfo, pourAmount } from "../src/engine.js";

test("Level 1 bis 300 sind lösbar und die Lösung führt zum Ziel", () => {
  for (let n = 1; n <= 300; n++) {
    const L = generate(n);
    assert.equal(L.bottles.length, L.info.colors + L.info.empty);
    const sol = solve(L.bottles, L.cap, 400000);
    assert.ok(sol, "level " + n);
    let s = L.bottles;
    for (const [i, j] of sol) { s = pour(s, i, j, L.cap); assert.ok(s, "zug level " + n); }
    assert.ok(isSolved(s, L.cap), "ziel level " + n);
  }
});

test("Umgießen: nur gleiche Farbe oder leer, höchstens bis zur Kapazität", () => {
  const b = [[0, 1, 1], [2, 1], [], [1, 1, 1, 1], [1, 1, 1]];
  assert.equal(pourAmount(b, 0, 1, 4), 2);  // zwei Einser auf einen Einser, Platz für zwei
  assert.equal(pourAmount(b, 0, 3, 4), 0);  // Ziel voll
  assert.equal(pourAmount(b, 0, 2, 4), 2);  // in leere Flasche
  assert.equal(pourAmount(b, 0, 4, 4), 1);  // nur Platz für eins
  assert.equal(pourAmount(b, 1, 2, 4), 1);
  assert.equal(pourAmount(b, 1, 0, 4), 1);  // Einser auf Einser, Platz für eins
});

test("Schwierigkeit wächst, jedes 10. Level ist eine Herausforderung", () => {
  assert.equal(levelInfo(1).colors, 3);
  assert.ok(levelInfo(60).colors > levelInfo(10).colors || levelInfo(60).colors === 12);
  assert.equal(levelInfo(10).cap, 8);
  assert.equal(levelInfo(11).cap, 4);
});
