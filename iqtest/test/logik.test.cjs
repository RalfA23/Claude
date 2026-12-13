const { test } = require("node:test");
const assert = require("node:assert/strict");
const D = require("../src/logik.js");

test("Matrizen: Antwort eindeutig, Optionen verschieden, Regeln in Zeilen und Spalten erfüllt", () => {
  assert.equal(D.MATRIZEN.length, 16);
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
  assert.deepEqual(D.kognitivPool().filter(a => a.bereich === "reihen").map(a => a.optionen[a.richtig]).slice(0, 8), ["10", "48", "25", "8", "16", "47", "33", "20"]);
  assert.deepEqual(D.kognitivPool().filter(a => a.bereich === "reihen").map(a => a.optionen[a.richtig]).slice(8), ["25", "1", "216", "28", "75", "21", "22", "8"]);
});
test("Textaufgaben: Index im Bereich, keine doppelten Optionen", () => {
  for (const a of D.kognitivPool().filter(x => x.art === "text")) {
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
test("Weitere Intelligenzen: Skalen und Remote-Associates-Aufgaben", () => {
  const m = D.mehr();
  assert.equal(m.length, 38);
  assert.equal(new Set(m.map(a => a.id)).size, 38);
  for (const a of m) {
    assert.ok(D.MEHR[a.bereich], a.id);
    if (a.art === "skala") { assert.equal(a.punkte.length, 5); assert.equal(Math.max(...a.punkte), 1); }
    else { assert.equal(new Set(a.optionen).size, 5); assert.ok(a.richtig >= 0 && a.richtig < 5); assert.ok(a.erkl.length > 10); }
  }
  assert.equal(Object.keys(D.MEHR).length, 8);
  for (const k of Object.keys(D.MEHR)) assert.ok(m.some(a => a.bereich === k), k);
  assert.deepEqual(D.mehr().map(a => a.id), m.map(a => a.id));
});
test("Remote Associates: richtige Lösung ist das Grundwort", () => {
  const r = D.mehrPool().filter(a => a.art === "rat").sort((x, y) => x.id.localeCompare(y.id, "de", {numeric: true}));
  assert.deepEqual(r.map(a => a.optionen[a.richtig]), ["Brief", "Wasser", "Sonne", "Haus", "Buch", "Licht", "Apfel", "Tür", "Geld", "Wind", "Hand", "Feuer"]);
});
test("Auswertung Mehr: Höchstwerte, Umkehr-Items, Stufen", () => {
  const m = D.mehr(), hoch = {}, tief = {};
  m.forEach(a => { if (a.art === "skala") { hoch[a.id] = a.punkte.indexOf(1); tief[a.id] = a.punkte.indexOf(0); } else { hoch[a.id] = a.richtig; tief[a.id] = (a.richtig + 1) % 5; } });
  const h = D.auswertenMehr(m, hoch), t = D.auswertenMehr(m, tief);
  for (const k of Object.keys(D.MEHR)) { assert.equal(h[k].prozent, 100, k); assert.equal(t[k].prozent, 0, k); }
  assert.equal(h.cq.stufe, "Stark ausgeprägt"); assert.equal(t.cq.stufe, "Eher schwach");
  assert.equal(h.cq.beleg, "gut"); assert.equal(h.koerper.beleg, "schwach");
  assert.ok(m.find(a => a.art === "skala" && a.punkte[4] === 0));
});

const unter = (a, b) => a.filter(x => b.includes(x));
test("Pools sind größer als eine Runde", () => {
  assert.equal(D.kognitivPool().length, 60);
  assert.equal(D.eqPool().length, 44);
  for (const [pool, quote] of [[D.kognitivPool(), D.KOG_N], [D.eqPool(), D.EQ_N], [D.mehrPool(), D.MEHR_N]]) {
    assert.equal(new Set(pool.map(a => a.id)).size, pool.length);
    for (const b of Object.keys(quote)) assert.ok(pool.filter(a => a.bereich === b).length >= quote[b], b);
  }
});
test("Kognitiv: zweite Teilnahme bringt ausschließlich neue Aufgaben", () => {
  const gesehen = {};
  const r1 = D.kognitiv(gesehen, 11);
  assert.equal(r1.length, 30);
  r1.forEach(a => { gesehen[a.id] = 1000; });
  const r2 = D.kognitiv(gesehen, 22);
  assert.equal(r2.length, 30);
  assert.deepEqual(unter(r1.map(a => a.id), r2.map(a => a.id)), []);
  // dritte Runde: wieder die am längsten nicht gesehenen zuerst
  r2.forEach(a => { gesehen[a.id] = 2000; });
  const r3 = D.kognitiv(gesehen, 33);
  assert.equal(r3.length, 30);
  assert.equal(r3.filter(a => gesehen[a.id] === 1000).length, 30);
});
test("EQ und Weitere: ungesehene Aufgaben kommen zuerst, Menge und Bereiche bleiben gleich", () => {
  const g = {}, e1 = D.eq(g, 5);
  e1.forEach(a => { g[a.id] = 1; });
  const e2 = D.eq(g, 6), neu = e2.filter(a => !g[a.id]).length;
  assert.equal(e2.length, 22);
  assert.equal(neu, 22);
  assert.equal(new Set(e2.map(a => a.bereich)).size, 4);
  const m1 = D.mehr(g, 5);
  m1.forEach(a => { g[a.id] = 1; });
  const m2 = D.mehr(g, 6);
  assert.equal(m2.length, 38);
  assert.equal(m2.filter(a => a.art === "rat").length, 6);
  assert.deepEqual(unter(m1.filter(a => a.art === "rat").map(a => a.id), m2.filter(a => a.art === "rat").map(a => a.id)), []);
  assert.equal(Object.keys(D.auswertenMehr(m2, {})).length, 8);
});
test("Ohne Seed ist die Auswahl stabil, mit Seed wechselt sie", () => {
  assert.deepEqual(D.kognitiv().map(a => a.id), D.kognitiv().map(a => a.id));
  assert.notDeepEqual(D.kognitiv({}, 1).map(a => a.id), D.kognitiv({}, 2).map(a => a.id));
});
test("Jeder Bereich hat mindestens zwei Runden Vorrat", () => {
  for (const [pool, quote] of [[D.kognitivPool(), D.KOG_N], [D.eqPool(), D.EQ_N], [D.mehrPool(), D.MEHR_N]]) {
    for (const b of Object.keys(quote)) assert.ok(pool.filter(a => a.bereich === b).length >= 2 * quote[b], b);
  }
  const g = {}, m1 = D.mehr(g, 3);
  m1.forEach(a => { g[a.id] = 1; });
  assert.equal(D.mehr(g, 4).filter(a => g[a.id]).length, 0);
});
