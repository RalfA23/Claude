import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/logik.js";
import "../src/held.js";
import "../src/reset/logik.js";

const {GW, RESET: R} = globalThis;
const d = s => GW.parse(s);
const P = (o = {}) => R.profilNeu(Object.assign({start: "2026-12-28", scores: {sel: 3, sta: 2, dis: 3, wei: 4, fok: 5}, zeit: 30, seed: "t"}, o));

test("Quest-Pool hat je Bereich alle drei Stufen", () => {
  for (const b of R.BEREICHE) for (const t of [1, 2, 3]) assert.ok(R.QUESTS.filter(q => q.a === b.k && q.tier === t).length >= 3, b.k + t);
  assert.equal(new Set(R.QUESTS.map(q => q.id)).size, R.QUESTS.length);
});

test("Tagesplan ist stabil und hat n Quests plus Abendnotiz", () => {
  const p = P();
  for (const tag of [1, 30, 66]) {
    const a = R.tagesQuests(p, tag), b = R.tagesQuests(p, tag);
    assert.deepEqual(a.map(q => q.id), b.map(q => q.id));
    assert.equal(a.length, R.ZEITEN[30] + 1);
    assert.equal(a[a.length - 1].journal, true);
    assert.equal(new Set(a.map(q => q.id)).size, a.length);
  }
  assert.equal(R.tagesQuests(P({zeit: 15}), 5).length, 4);
  assert.equal(R.tagesQuests(P({zeit: 60}), 5).length, 6);
});

test("Phasen begrenzen die Stufe, schwache Bereiche bleiben leichter", () => {
  const p = P({scores: {sel: 3, sta: 3, dis: 3, wei: 3, fok: 3}});
  for (let tag = 1; tag <= 21; tag++) assert.ok(R.tagesQuests(p, tag).filter(q => !q.journal).every(q => q.tier === 1), "Tag " + tag);
  for (let tag = 22; tag <= 44; tag++) assert.ok(R.tagesQuests(p, tag).filter(q => !q.journal).every(q => q.tier <= 2));
  assert.ok(Array.from({length: 22}, (_, i) => 45 + i).some(t => R.tagesQuests(p, t).some(q => q.tier === 3)));
});

test("keine Wiederholung vom Vortag", () => {
  const p = P();
  for (let tag = 2; tag <= 66; tag++) {
    const g = new Set(R.tagesQuests(p, tag - 1).map(q => q.id));
    assert.ok(R.tagesQuests(p, tag).filter(q => !q.journal).every(q => !g.has(q.id)), "Tag " + tag);
  }
});

test("Befund: stärkster und schwächster Bereich", () => {
  const b = R.befund({sel: 3, sta: 2, dis: 3, wei: 4, fok: 5});
  assert.equal(b.stark.k, "fok"); assert.equal(b.blind.k, "sta");
});

function tageMit(p, bis, regel) {
  const t = {};
  for (let tag = 1; tag <= bis; tag++) {
    const qs = R.tagesQuests(p, tag), k = GW.iso(GW.addDays(d(p.start), tag - 1)), n = regel(tag, qs);
    if (n < 0) continue;
    t[k] = {d: qs.filter(q => !q.journal).slice(0, n).map(q => q.id)};
    if (n > qs.length - 1) t[k].j = "ok";
  }
  return t;
}

test("perfekter Tag gibt XP und Bonus, Serie zählt", () => {
  const p = P();
  const t = tageMit(p, 3, (tag, qs) => qs.length);
  const s = R.auswerten(p, t, d("2026-12-30"));
  assert.equal(s.streak, 3); assert.equal(s.perfekt, 3); assert.equal(s.ok, 3);
  assert.ok(s.xp >= 3 * R.BONUS_PERFEKT);
  assert.equal(s.tage[2].status, "ok");
});

test("heute noch offen bricht die Serie nicht und kostet nichts", () => {
  const p = P();
  const t = tageMit(p, 1, (tag, qs) => qs.length);
  const s = R.auswerten(p, t, d("2026-12-29"));
  assert.equal(s.tage[1].status, "offen"); assert.equal(s.streak, 1); assert.equal(s.verpasst, 0);
});

test("70 Prozent reichen im Normalmodus, Hard Mode braucht alles", () => {
  const p = P(), ph = P({hard: true});
  const need = R.benoetigt(R.tagesQuests(p, 1).length, false);
  assert.equal(need, 4); // 5 Quests * 0,7 = 3,5 -> 4
  const t = tageMit(p, 1, () => 3); // 3 Quests ohne Notiz
  assert.equal(R.auswerten(p, t, d("2026-12-29")).tage[0].status, "verpasst");
  const t2 = tageMit(p, 1, () => 4);
  assert.equal(R.auswerten(p, t2, d("2026-12-29")).tage[0].status, "ok");
  assert.equal(R.benoetigt(5, true), 5);
  assert.equal(R.auswerten(ph, t2, d("2026-12-29")).tage[0].status, "verpasst");
});

test("Schutztag nach sieben guten Tagen rettet einen verpassten Tag", () => {
  const p = P();
  const t = tageMit(p, 9, (tag, qs) => tag === 8 ? -1 : qs.length);
  const s = R.auswerten(p, t, d("2027-01-06")); // Tag 10, Tag 9 noch dran
  assert.equal(s.tage[7].status, "frei");
  assert.equal(s.frei, 1);
  assert.equal(s.streak, 8); // Tage 1-7 + Tag 9, Tag 8 durch Schutz überbrückt
  assert.equal(s.freeze, 0);
});

test("Verpasster Tag ohne Schutz setzt die Serie zurück, Hard Mode kostet XP", () => {
  const p = P(), ph = P({hard: true});
  const t = tageMit(p, 4, (tag, qs) => tag === 2 ? -1 : qs.length);
  const s = R.auswerten(p, t, d("2026-12-31"));
  assert.equal(s.tage[1].status, "verpasst"); assert.equal(s.streak, 2); assert.equal(s.best, 2);
  const a = R.auswerten(ph, tageMit(ph, 3, (tag, qs) => qs.length), d("2026-12-31"));
  const b = R.auswerten(ph, tageMit(ph, 3, (tag, qs) => tag === 2 ? -1 : qs.length), d("2026-12-31"));
  assert.ok(a.xp - b.xp >= R.STRAFE_HARD);
});

test("Tagebuch zählt nur mit Text", () => {
  const q = R.TAGEBUCH;
  assert.equal(R.fertig({j: "  "}, q), false); assert.equal(R.fertig({j: "Gut"}, q), true);
});

test("Karte des Tages stabil, nächste Runde nimmt XP mit", () => {
  const p = P();
  assert.equal(R.tageskarte(p, 4).text, R.tageskarte(p, 4).text);
  assert.ok(R.KARTEN.sel.length >= 8);
  const s = R.auswerten(p, tageMit(p, 5, (t, q) => q.length), d("2027-03-10"));
  assert.equal(s.vorbei, true); assert.equal(s.tag, 66);
  const n = R.naechsteRunde(p, s, d("2027-03-10"));
  assert.equal(n.runde, 2); assert.equal(n.alt.length, 1);
  assert.equal(R.auswerten(n, {}, d("2027-03-10")).xp, s.xp);
});
