const { test } = require("node:test");
const assert = require("node:assert/strict");
const L = require("../src/logik.js");
const data = require("../src/daten.json");

test("Personen sind vollständig und eindeutig", () => {
  const ids = data.personen.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length);
  const ep = new Set(data.epochen.map(e => e.id));
  for (const p of data.personen) {
    assert.ok(ep.has(p.epoche), p.id);
    assert.ok(p.name && p.jahre && p.rolle && p.icon, p.id);
    assert.ok(p.story.length >= 3 && p.story.length <= 6, p.id);
    for (const s of p.story.concat(p.deep)) assert.ok(s.length > 40 && s.length < 600, p.id);
    assert.equal(p.quiz.length, 3, p.id);
    for (const q of p.quiz) { assert.equal(q.a.length, 3, p.id); assert.ok(q.richtig >= 0 && q.richtig < 3 && q.erklaerung, p.id); }
    assert.ok(p.deep.length >= 2, p.id);
    assert.equal(p.karte.length, 3, p.id);
  }
});
test("Person des Tages ist stabil und überspringt Erledigtes", () => {
  const ls = data.personen, k = "2026-12-13";
  const a = L.tageslektion(ls, {}, k);
  assert.equal(L.tageslektion(ls, {}, k).id, a.id);
  const r = L.abschliessen({}, a.id, 3, k);
  assert.equal(L.tageslektion(ls, r.stand, k).id, a.id);
  assert.notEqual(L.naechste(ls, r.stand, k, a.id).id, a.id);
});
test("Beste Punktzahl bleibt erhalten, Serie und Mischen", () => {
  let s = L.abschliessen({}, "x", 3, "2026-12-11").stand;
  s = L.abschliessen(s, "x", 1, "2026-12-12").stand;
  assert.equal(s.erledigt.x.richtig, 3);
  assert.equal(L.serie(s, "2026-12-12"), 2);
  const m = L.mischen(s, {erledigt: {y: {richtig: 2, zuletzt: "2026-12-10"}}, deep: {y: true}, tage: {}});
  assert.ok(m.erledigt.x && m.erledigt.y && m.deep.y);
});
