const { test } = require("node:test");
const assert = require("node:assert/strict");
const D = require("../src/logik.js");

test("Matrizen: Antwort eindeutig, Optionen verschieden, Regeln in Zeilen und Spalten erfüllt", () => {
  D.MATRIZEN.forEach((spec, i) => {
    const a = D.matrixAufgabe(spec, i);
    assert.equal(a.sicht.length, 9);
    assert.equal(a.sicht[8], null);
    assert.equal(a.optionen.length, 6);
    const treffer = a.optionen.filter(o => D.gleich(o, a.optionen[a.richtig]));
    assert.equal(treffer.length, 1, a.id);
    // lateinische Regeln: jede Form kommt je Zeile genau einmal vor, wenn sie nicht konstant ist
    for (const k of ["form", "fill", "size", "count"]) {
      const t = spec[k];
      for (const row of t) assert.ok(new Set(row).size === 1 || new Set(row).size === 3 || k === "count", a.id + k);
    }
  });
});
test("Matrix 8: Anzahl der dritten Figur ist Summe der ersten beiden", () => {
  const t = D.MATRIZEN[7].count;
  for (const r of t) assert.equal((r[0] + 1) + (r[1] + 1), r[2] + 1);
});
test("Zahlenreihen: Antwort ist unter den Optionen und eindeutig", () => {
  D.REIHEN.forEach((s, i) => {
    const antwort = s.f(s.n);
    assert.ok(s.o.includes(antwort), "Reihe " + (i + 1));
    assert.equal(new Set(s.o).size, s.o.length);
  });
  assert.deepEqual(D.kognitiv().filter(a => a.bereich === "reihen").map(a => a.optionen[a.richtig]), ["10", "48", "25", "8", "16", "47", "33", "20"]);
});
test("Textaufgaben: Index im Bereich, keine doppelten Optionen", () => {
  for (const a of D.kognitiv().filter(x => x.art === "text")) {
    assert.ok(a.richtig >= 0 && a.richtig < a.optionen.length, a.id);
    assert.equal(new Set(a.optionen).size, a.optionen.length, a.id);
    assert.ok(a.erkl.length > 10);
  }
});
test("Kognitiv: 30 Aufgaben mit eindeutigen Kennungen, Mischung ist stabil", () => {
  const k = D.kognitiv(), ids = k.map(a => a.id);
  assert.equal(k.length, 30);
  assert.equal(new Set(ids).size, 30);
  assert.deepEqual(D.kognitiv().map(a => a.richtig), k.map(a => a.richtig));
});
test("EQ: 22 Aufgaben, genau eine volle Antwort, vier Zweige", () => {
  const e = D.eq();
  assert.equal(e.length, 22);
  assert.equal(new Set(e.map(a => a.id)).size, 22);
  for (const a of e) {
    assert.equal(a.optionen.length, a.punkte.length);
    assert.equal(a.punkte.filter(p => p === 1).length, 1, a.id);
    assert.equal(a.punkte[a.richtig], 1);
    assert.ok(a.punkte.every(p => p >= 0 && p <= 1));
    assert.ok(D.ZWEIGE[a.bereich], a.id);
  }
  assert.equal(new Set(e.map(a => a.bereich)).size, 4);
});
test("Auswertung Kognitiv: alles richtig hoch, alles falsch niedrig, Mitte um 100", () => {
  const k = D.kognitiv(), alle = {}, keine = {};
  k.forEach(a => { alle[a.id] = a.richtig; keine[a.id] = (a.richtig + 1) % a.optionen.length; });
  const hoch = D.auswertenKognitiv(k, alle), tief = D.auswertenKognitiv(k, keine);
  assert.equal(hoch.roh, 30); assert.ok(hoch.iq >= 130 && hoch.iq <= 145);
  assert.equal(tief.roh, 0); assert.equal(tief.iq, 70);
  const mitte = {}; k.slice(0, 16).forEach(a => { mitte[a.id] = a.richtig; });
  const m = D.auswertenKognitiv(k, mitte);
  assert.ok(m.iq >= 97 && m.iq <= 103, String(m.iq));
  assert.ok(m.perzentil >= 40 && m.perzentil <= 60);
  assert.ok(m.von < m.iq && m.bis > m.iq);
  assert.equal(hoch.proBereich.matrizen.max, 8);
});
test("Auswertung EQ: Bestwerte 100 Prozent, Zweige und Stufen", () => {
  const e = D.eq(), best = {}; e.forEach(a => { best[a.id] = a.richtig; });
  const r = D.auswertenEQ(e, best);
  assert.equal(r.prozent, 100); assert.equal(r.stufe, "Sehr stark ausgeprägt");
  assert.equal(D.auswertenEQ(e, {}).prozent, 0);
  assert.equal(D.eqStufe(70), "Gut ausgeprägt"); assert.equal(D.eqStufe(55), "Durchschnittlich"); assert.equal(D.eqStufe(20), "Ausbaufähig");
  const schlecht = Object.assign({}, best); e.filter(a => a.bereich === "nutzen").forEach(a => { schlecht[a.id] = a.punkte.indexOf(0); });
  assert.equal(D.auswertenEQ(e, schlecht).schwach, "nutzen");
});
test("Normalverteilung", () => {
  assert.ok(Math.abs(D.phi(0) - 0.5) < 1e-6);
  assert.ok(Math.abs(D.phi(1) - 0.8413) < 1e-3);
});
test("Quellen mit https-Adresse", () => { for (const q of D.QUELLEN) assert.match(q.url, /^https:\/\//); });
