import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/workouts/logik.js";
import "../src/betterme/logik.js";

const WO = globalThis.WO, BM = globalThis.BM;

test("Kalorienziel: Mifflin-St Jeor, Untergrenze, Makros", () => {
  assert.equal(BM.grundumsatz(80, 180, 40), 1730);
  const z = BM.ziele({kg: 90, cm: 180, alter: 40, aktiv: 2, ziel: "abnehmen"});
  assert.equal(z.tdee, Math.round(1830 * 1.45));
  assert.equal(z.kcal, z.tdee - 450);
  assert.equal(z.protein, 180);
  assert.ok(Math.abs(z.protein * 4 + z.fett * 9 + z.kh * 4 - z.kcal) < 15);
  const klein = BM.ziele({kg: 55, cm: 165, alter: 70, aktiv: 1, ziel: "abnehmen"});
  assert.equal(klein.kcal, 1800);
});

test("Frauen: anderer Grundumsatz und niedrigere Untergrenze", () => {
  assert.equal(BM.grundumsatz(80, 180, 40, "w"), 1730 - 166);
  assert.equal(BM.grundumsatz(80, 180, 40), 1730);
  const z = BM.ziele({kg: 60, cm: 165, alter: 70, aktiv: 1, ziel: "abnehmen", geschlecht: "w"});
  assert.equal(z.kcal, 1500);
});

test("Plan: vier Wochen, Tage passen, nur bekannte Workouts", () => {
  for (const ziel of Object.keys(BM.ZIELE)) for (const tage of [3, 4, 5]) for (const level of [1, 2, 3]) {
    const pl = BM.plan(WO, {ziel, tage, level});
    assert.equal(pl.length, 4);
    for (const w of pl) {
      assert.equal(w.length, tage);
      for (const t of w) { assert.ok(WO.WORKOUTS.find(x => x.id === t.id)); assert.ok(t.stufe >= 1 && t.stufe <= 3); assert.ok(t.tag >= 0 && t.tag <= 6); }
    }
  }
  for (const k of WO.KATEGORIEN) for (const l of [1, 2, 3]) assert.ok(WO.WORKOUTS.some(w => w.k === k && w.l <= l && BM.ohneGeraet(w)), k + " " + l);
  for (const ziel of Object.keys(BM.ZIELE)) for (const tage of [3, 4, 5]) for (const level of [1, 2, 3])
    for (const w of BM.plan(WO, {ziel, tage, level})) for (const t of w) assert.ok(BM.ohneGeraet(WO.WORKOUTS.find(x => x.id === t.id)), t.id);
  const e = BM.plan(WO, {ziel: "muskeln", tage: 3, level: 1});
  for (const w of e) for (const t of w) assert.equal(WO.WORKOUTS.find(x => x.id === t.id).l, 1);
});

test("Gerichte und Tagesvorschlag", () => {
  for (const g of BM.GERICHTE) assert.ok(BM.MAHLZEITEN.includes(g.m) && g.kcal > 0 && g.p > 0);
  const v = BM.tagesvorschlag(2400, 3);
  assert.ok(v.gerichte.length >= 3);
  assert.ok(Math.abs(v.kcal - 2400) < 600);
});

test("Challenges steigen, jeder vierte Tag frei, Tag 30 erreicht das Ziel", () => {
  for (const c of BM.CHALLENGES) {
    assert.equal(BM.challengeTag(c, 1).ziel, c.start);
    assert.equal(BM.challengeTag(c, 4).frei, true);
    assert.equal(BM.challengeTag(c, 30).ziel, c.ende);
    assert.ok(BM.challengeTag(c, 29).ziel >= BM.challengeTag(c, 5).ziel);
  }
});

test("Fasten", () => {
  const s = BM.fastenStand(0, 10 * 3600000, 16);
  assert.equal(s.geschafft, false); assert.equal(s.rest, 6);
  assert.equal(BM.fastenStand(0, 17 * 3600000, 16).geschafft, true);
});
