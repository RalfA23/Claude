import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/quest/logik.js";

const QU = globalThis.QU;

test("Stufen: Bedarf wächst, Rest und Fehlbetrag stimmen", () => {
  assert.equal(QU.stufeAus(0).lv, 1);
  assert.equal(QU.stufeAus(99).lv, 1);
  assert.deepEqual(QU.stufeAus(100), {lv: 2, rest: 0, bedarf: 150, fehlt: 150});
  assert.equal(QU.stufeAus(250).lv, 3);
});

test("Ränge: E bis S nach Stufe", () => {
  assert.equal(QU.rang(1).r, "E");
  assert.equal(QU.rang(5).r, "D");
  assert.equal(QU.rang(39).r, "A");
  assert.equal(QU.rang(40).r, "S");
  assert.equal(QU.rang(40).naechster, null);
  assert.equal(QU.rang(1).naechster.r, "D");
});

test("Tagesziel wächst mit der Stufe, bleibt zwischen 5 und 100", () => {
  assert.equal(QU.ziel(1, "normal"), 10);
  assert.ok(QU.ziel(10, "normal") > QU.ziel(1, "normal"));
  assert.equal(QU.ziel(80, "hart"), 100);
  assert.ok(QU.ziel(1, "leicht") >= 5);
  assert.ok(QU.ziel(1, "leicht") < QU.ziel(1, "hart"));
});

test("Quest ist erst fertig, wenn alle drei Übungen das Ziel erreichen", () => {
  const e = QU.neuerTag("2026-12-30", 1, "normal");
  assert.equal(QU.geschafft(e), false);
  e.z = {pu: 10, su: 10, sq: 9};
  assert.equal(QU.geschafft(e), false);
  assert.ok(QU.anteil(e) > 0.9 && QU.anteil(e) < 1);
  e.z.sq = 12;
  assert.equal(QU.geschafft(e), true);
});

test("Serie zählt bis heute, offener Tag bricht sie nicht", () => {
  const t = {"2026-12-27": {fertig: true}, "2026-12-28": {fertig: true}, "2026-12-29": {fertig: true}};
  assert.equal(QU.serie(t, "2026-12-30"), 3);
  t["2026-12-30"] = {fertig: true};
  assert.equal(QU.serie(t, "2026-12-30"), 4);
  assert.equal(QU.serie({"2026-12-20": {fertig: true}}, "2026-12-30"), 0);
});

test("Abschließen: Grundlohn, Serienbonus, Nebenquest, Training", () => {
  const e = QU.neuerTag("2026-12-30", 1, "normal");
  const a = QU.abschliessen(e, {}, {});
  assert.equal(a.xp, 42);
  const tage = {"2026-12-29": {fertig: true, xp: 42, datum: "2026-12-29"}};
  e.neben = true;
  const b = QU.abschliessen(e, tage, {training: true});
  assert.equal(b.xp, 42 + 5 + 10 + 20);
  assert.deepEqual(b.bonus.map(x => x[0]), ["Quest", "Serie 2 Tage", "Nebenquest", "Training heute"]);
});

test("Wochenboss kommt beim fünften erledigten Tag der Woche (Montag bis Sonntag)", () => {
  assert.equal(QU.montag("2026-12-30"), "2026-12-28");
  assert.equal(QU.montag("2026-12-27"), "2026-12-21");
  const tage = {};
  for (const d of ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31"]) tage[d] = {fertig: true, xp: 1};
  const e = QU.neuerTag("2027-01-01", 1, "normal");
  const a = QU.abschliessen(e, tage, {});
  assert.ok(a.bonus.some(x => x[0].startsWith("Wochenboss")));
  const e2 = QU.neuerTag("2027-01-03", 1, "normal");
  tage["2027-01-01"] = {fertig: true, xp: 1};
  assert.ok(!QU.abschliessen(e2, tage, {}).bonus.some(x => x[0].startsWith("Wochenboss")));
});

test("Nebenquest ist pro Tag stabil", () => {
  assert.equal(QU.nebenAufgabe("2026-12-30"), QU.nebenAufgabe("2026-12-30"));
  assert.ok(QU.NEBEN.includes(QU.nebenAufgabe("2027-02-03")));
});
