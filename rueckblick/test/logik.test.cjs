const { test } = require("node:test");
const assert = require("node:assert/strict");
const L = require("../src/logik.js");

test("Bereiche und Fragen eindeutig", () => {
  assert.equal(new Set(L.BEREICHE.map(b => b.id)).size, L.BEREICHE.length);
  assert.equal(new Set(L.FRAGEN.map(b => b.id)).size, L.FRAGEN.length);
});
test("zahl begrenzt auf 1 bis 10", () => {
  assert.equal(L.zahl(15), 10); assert.equal(L.zahl(0), 1); assert.equal(L.zahl("x"), 0); assert.equal(L.zahl(6.4), 6);
});
test("Durchschnitt und Extreme", () => {
  const rad = {gesundheit: 8, familie: 4, beruf: 6};
  assert.equal(L.schnitt(rad), 6);
  const e = L.extreme(rad);
  assert.equal(e.top.id, "gesundheit"); assert.equal(e.low.id, "familie");
  assert.equal(L.schnitt({}), 0); assert.equal(L.extreme({gesundheit: 5}).top, null);
});
test("Fortschritt zählt gefüllte Felder", () => {
  const d = L.leer(); d.rad.geld = 5; d.antw.stolz = " x "; d.antw.schoen = "  "; d.ziel.beruf = "y";
  const f = L.fortschritt(d);
  assert.deepEqual([f.rad, f.antw, f.ziele], [1, 1, 1]);
});
test("Radar-Punkte: 10 liegt auf dem Radius, oben beginnt", () => {
  const p = L.radPunkte({gesundheit: 10}, 100, 150, 150);
  assert.deepEqual(p[0], [150, 50]);
  assert.deepEqual(p[1], [150, 150]);
});
test("Text enthält Rad, Rückblick und Ziele", () => {
  const d = L.leer(); d.rad = {gesundheit: 7, familie: 5}; d.notiz.gesundheit = "mehr Sport";
  d.antw.stolz = "Das Portal"; d.ziel.beruf = "Neue Aufgabe"; d.themen = "Ruhe";
  const t = L.text(d);
  for (const s of ["Jahresrückblick 2026", "Gesundheit & Fitness: 7 (mehr Sport)", "Durchschnitt: 6", "Das Portal", "ZIELE 2027", "Mein Motto: Ruhe", "Neue Aufgabe"]) assert.ok(t.includes(s), s);
});
test("mischen nimmt den neueren Stand", () => {
  const a = Object.assign(L.leer(), {stand: "2026-12-13T10:00", themen: "alt"}), b = {stand: "2026-12-13T11:00", themen: "neu"};
  assert.equal(L.mischen(a, b).themen, "neu"); assert.equal(L.mischen(b, a).themen, "neu"); assert.equal(L.mischen(a, null).themen, "alt");
});
