import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/logik.js";
import "../src/held.js";

const {GW, HELD} = globalThis;
const d = s => GW.parse(s);

test("Stufen und Bedarf", () => {
  assert.deepEqual(HELD.stufeAus(0), {lv: 1, rest: 0, bedarf: 80, fehlt: 80});
  assert.equal(HELD.stufeAus(80).lv, 2);
  assert.equal(HELD.stufeAus(80 + 120).lv, 3);
  assert.equal(HELD.stufeAus(199).fehlt, 1);
});

test("Rang aus der Stufe", () => {
  assert.equal(HELD.rang(1).t, "Holz"); assert.equal(HELD.rang(1).stufe, "I");
  assert.equal(HELD.rang(7).t, "Bronze"); assert.equal(HELD.rang(7).stufe, "II");
  assert.equal(HELD.rang(99).t, "Legende"); assert.equal(HELD.rang(99).stufe, "");
});

test("Challenge-Tag", () => {
  assert.equal(HELD.challengeTag("2026-12-01", d("2026-12-01")), 1);
  assert.equal(HELD.challengeTag("2026-11-01", d("2026-12-06")), 36);
});

function welt(on, skip) {
  const habits = [{id: "a", n: "Lesen"}, {id: "b", n: "Liegestütze"}];
  return {habits, cfg: {a: {d: 1, a: "wei"}, b: {d: 3, a: "kra"}},
    done: (id, k) => on.has(id + k), skip: (id, k) => (skip || new Set()).has(id + k), faellig: () => true};
}

test("XP, perfekte Tage, Flamme und Attribute", () => {
  const on = new Set(["a2026-12-01", "b2026-12-01", "a2026-12-02", "b2026-12-02", "a2026-12-03"]);
  const s = HELD.auswerten(Object.assign(welt(on), {ab: d("2026-12-01"), bis: d("2026-12-03")}));
  assert.equal(s.haken, 5);
  assert.equal(s.perfekt, 2);
  assert.equal(s.xp, 3 * 10 + 2 * 35 + 2 * 25);
  assert.equal(s.flamme, 2); // heute noch offen: zählt bis gestern
  assert.equal(s.attr.wei.xp, 30);
  assert.equal(s.attr.kra.xp, 70);
});

test("Übersprungen bricht die Flamme nicht", () => {
  const on = new Set(["a2026-12-01", "b2026-12-01", "a2026-12-02", "a2026-12-03", "b2026-12-03"]);
  const sk = new Set(["b2026-12-02"]);
  const s = HELD.auswerten(Object.assign(welt(on, sk), {ab: d("2026-12-01"), bis: d("2026-12-03")}));
  assert.equal(s.perfekt, 3);
  assert.equal(s.flamme, 3);
  const se = HELD.serie(k => on.has("b" + k), k => sk.has("b" + k), () => true, d("2026-12-03"));
  assert.equal(se, 2);
});

test("Verpasster Tag setzt die Flamme zurück", () => {
  const on = new Set(["a2026-12-01", "b2026-12-01", "a2026-12-03", "b2026-12-03"]);
  const s = HELD.auswerten(Object.assign(welt(on), {ab: d("2026-12-01"), bis: d("2026-12-03")}));
  assert.equal(s.flamme, 1);
  assert.equal(s.flammeBest, 1);
});

test("Voreinstellung und Trophäen", () => {
  assert.equal(HELD.standardCfg({id: "training", n: "Training nach Plan"}).a, "kra");
  assert.equal(HELD.standardCfg({id: "lesen", n: "10 Minuten lesen"}).a, "wei");
  const s = HELD.auswerten(Object.assign(welt(new Set(["a2026-12-01", "b2026-12-01"])), {ab: d("2026-12-01"), bis: d("2026-12-01")}));
  const t = HELD.trophaeen(s);
  assert.ok(t.find(x => x.id === "erster").geschafft);
  assert.ok(t.find(x => x.id === "perfekt1").geschafft);
  assert.ok(!t.find(x => x.id === "flamme3").geschafft);
});

test("Runden: nach 66 Tagen beginnt automatisch die nächste", () => {
  const r1 = HELD.runde("2026-01-01", d("2026-01-01"));
  assert.equal(r1.nr, 1); assert.equal(r1.tag, 1);
  const r66 = HELD.runde("2026-01-01", d("2026-03-07")); // Tag 66
  assert.equal(r66.nr, 1); assert.equal(r66.tag, 66);
  const r2 = HELD.runde("2026-01-01", d("2026-03-08"));
  assert.equal(r2.nr, 2); assert.equal(r2.tag, 1); assert.equal(GW.iso(r2.ab), "2026-03-08");
  assert.equal(HELD.runde("2026-01-01", d("2026-05-13")).nr, 3);
});
