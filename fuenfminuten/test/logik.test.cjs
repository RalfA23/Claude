const { test } = require("node:test");
const assert = require("node:assert/strict");
const L = require("../src/logik.js");
const data = require("../src/daten.json");

test("Lektionen sind vollständig und eindeutig", () => {
  const ids = data.lektionen.map(l => l.id);
  assert.equal(new Set(ids).size, ids.length);
  const themen = new Set(data.themen.map(t => t.id));
  for (const l of data.lektionen) {
    assert.ok(themen.has(l.thema), l.id);
    assert.ok(l.karten.length >= 3 && l.karten.length <= 6, l.id);
    for (const k of l.karten) assert.ok(k.length > 20 && k.length < 400, l.id);
    assert.equal(l.frage.a.length, 3, l.id);
    assert.ok(l.frage.richtig >= 0 && l.frage.richtig < 3, l.id);
    assert.ok(l.frage.erklaerung && l.tat, l.id);
  }
});
test("Tageslektion ist pro Tag stabil und überspringt Erledigtes", () => {
  const ls = data.lektionen, k = "2026-12-12";
  const a = L.tageslektion(ls, {}, k);
  assert.equal(L.tageslektion(ls, {}, k).id, a.id);
  const r = L.abschliessen({}, a.id, true, k);
  assert.equal(L.tageslektion(ls, r.stand, k).id, a.id);
  assert.notEqual(L.tageslektion(ls, r.stand, "2026-12-13").id, a.id);
  assert.notEqual(L.naechste(ls, r.stand, k, a.id).id, a.id);
});
test("Serie zählt aufeinanderfolgende Tage", () => {
  let s = {};
  for (const k of ["2026-12-10", "2026-12-11", "2026-12-12"]) s = L.abschliessen(s, "d1" + k, true, k).stand;
  assert.equal(L.serie(s, "2026-12-12"), 3);
  assert.equal(L.serie(s, "2026-12-13"), 3);
  assert.equal(L.serie(s, "2026-12-14"), 0);
});
test("Mischen vereint beide Stände", () => {
  const a = L.abschliessen({}, "d1", true, "2026-12-10").stand, b = L.abschliessen({}, "d2", false, "2026-12-11").stand;
  const m = L.mischen(a, b);
  assert.ok(m.erledigt.d1 && m.erledigt.d2);
  assert.equal(Object.keys(m.tage).length, 2);
});
test("Kurz-gelesen-Katalog ist übernehmbar", () => {
  const kat = require("../../buecher/public/kurz-katalog.json").books;
  assert.ok(kat.length > 100);
  const ids = kat.map(k => k.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const k of kat) assert.ok(k.id && k.title && k.genre && k.idea && Array.isArray(k.parts) && k.parts.length, k.id);
});
