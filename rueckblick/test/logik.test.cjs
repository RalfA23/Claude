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
  const d = L.leer(); d.rad.geld = 5; d.antw.stolz = " x "; d.antw.schoen = "  "; d.ziele[0] = {text: "y"};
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
  for (const s of ["Jahresrückblick 2026", "Gesundheit & Fitness: 7 (mehr Sport)", "Durchschnitt: 6", "Das Portal", "4 AUSRICHTEN (2027)", "Mein Motto: Ruhe", "Neue Aufgabe"]) assert.ok(t.includes(s), s);
});
test("mischen nimmt den neueren Stand", () => {
  const a = Object.assign(L.leer(), {stand: "2026-12-13T10:00", themen: "alt"}), b = {stand: "2026-12-13T11:00", themen: "neu"};
  assert.equal(L.mischen(a, b).themen, "neu"); assert.equal(L.mischen(b, a).themen, "neu"); assert.equal(L.mischen(a, null).themen, "alt");
});

test("Etappen zählen Monate, Zeilen, Ziele und Schritte", () => {
  const d = L.leer(); d.zeit[0] = "Umzug"; d.zeit[1] = " "; d.zwoelf[3] = "Ein Satz"; d.ziele[0] = {text: "Marathon", schritt: "Schuhe kaufen"}; d.ziele[2] = {text: "Spanisch"}; d.fokus[0] = "0"; d.wenn[0] = {wenn: "müde", dann: "gehen"};
  assert.equal(L.etappe(d, "rueck")[0], 1); assert.equal(L.etappe(d, "versteh")[0], 1);
  assert.equal(L.etappe(d, "aus")[0], 3); assert.equal(L.etappe(d, "um")[0], 2);
  for (const e of L.ETAPPEN) assert.ok(L.etappe(L.leer(), e.id)[1] > 0, e.id);
});
test("Text enthält alle Etappen", () => {
  const d = L.leer(); d.zeit[2] = "Reise"; d.gefuehl[2] = "😄"; d.zwoelf[0] = "Los ging es"; d.antw.fehler = "Zu spät gestartet"; d.antw.loslassen = "Zweifel";
  d.ziele[1] = {text: "Marathon", erreicht: "Ziel unter 5 Stunden", datum: "2027-10-10", schritt: "Laufschuhe", fertig: true}; d.fokus[0] = "1"; d.wenn[0] = {wenn: "es regnet", dann: "laufe ich drinnen"}; d.antw.brief = "Hallo du";
  const t = L.text(d);
  for (const s of ["1 RÜCKBLICKEN", "März 😄: Reise", "2 VERSTEHEN", "1. Los ging es", "Zu spät gestartet", "3 LOSLASSEN", "4 AUSRICHTEN (2027)", "2. [x] Marathon", "Erreicht, wenn: Ziel unter 5 Stunden", "Bis: 10.10.2027", "PYRAMIDE DES FOKUS", "5 UMSETZEN", "Wenn es regnet, dann laufe ich drinnen.", "Hallo du"]) assert.ok(t.includes(s), s);
  assert.deepEqual(L.zielStand(d), {fertig: 1, gesamt: 1});
});
test("Alte Daten ohne neue Felder laden", () => {
  const alt = {jahr: 2026, rad: {geld: 4}, notiz: {}, ziel: {}, antw: {}, themen: "", stand: "2026-12-13T10:00"};
  const d = L.mischen(null, alt); assert.deepEqual(d.zeit, {}); assert.ok(L.text(d).includes("Finanzen: 4"));
});

test("Duell: 12 Paare, alle Bereiche kommen vor, keine Selbstduelle", () => {
  assert.equal(L.DUELL.length, 12);
  const ids = new Set(L.BEREICHE.map(b => b.id)), seen = new Set();
  for (const [a, b] of L.DUELL) { assert.ok(ids.has(a) && ids.has(b)); assert.notEqual(a, b); seen.add(a); seen.add(b); }
  assert.equal(seen.size, L.BEREICHE.length);
});
test("rangDuell: Siege zuerst, bei Gleichstand niedrigerer Radwert", () => {
  const r = L.rangDuell({wins: {geld: 3, beruf: 3, gesundheit: 5}}, {geld: 8, beruf: 4});
  assert.deepEqual(r.slice(0, 3).map(b => b.id), ["gesundheit", "beruf", "geld"]);
  assert.equal(L.rangDuell({wins: {}}, {}).length, 8);
});
test("Mottos und Vorlagen vollständig", () => {
  assert.equal(L.MOTTOS.length, 12);
  for (const b of L.BEREICHE) assert.ok(L.VORLAGEN[b.id].length >= 3, b.id);
});
test("Text enthält Fokus, Soll und Siegel", () => {
  const d = L.leer(); d.rad = {gesundheit: 4, geld: 6}; d.soll = {gesundheit: 8};
  d.duell = {wins: {gesundheit: 6}, n: 12}; d.siegel = "2026-12-13"; d.ziele[0] = {text: "Laufen"};
  const t = L.text(d);
  for (const s of ["Meine Fokus-Bereiche: 💪 Gesundheit & Fitness", "Gesundheit & Fitness: 4 → 8", "besiegelt am 13.12.2026"]) assert.ok(t.includes(s), s);
});
