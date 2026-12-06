import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/logik.js";
import "../src/challenges.js";

const S = globalThis.SCHRITTE;
const CH = globalThis.SCHRITTE_CHALLENGES;

test("Zahlen und Datumsformate", () => {
  assert.equal(S.zahl("8.423", true), 8423);
  assert.equal(S.zahl("8 423", true), 8423);
  assert.equal(S.zahl("8423,0", true), 8423);
  assert.equal(S.zahl("12,345", true), 12345);
  assert.equal(S.zahl("6,2 km"), 6.2);
  assert.equal(S.zahl("1.234,5"), 1234.5);
  assert.equal(S.datum("2026-12-01 08:00:00 +0100"), "2026-12-01");
  assert.equal(S.datum("1.12.26"), "2026-12-01");
  assert.equal(S.datum("12/01/2026"), "2026-12-01");
});

test("Kurzbefehl-Text", () => {
  const t = S.parseKurz("2026-12-01:8.423:6,1;2026-12-02:10234\n01.12.2026:100");
  assert.deepEqual(t, {"2026-12-01": {s: 8523, km: 6.1}, "2026-12-02": {s: 10234}});
});

test("CSV mit Semikolon, stündlichen Zeilen und Meilen", () => {
  const csv = "Datum;Schritte (Anzahl);Gehen + Laufen Distanz (mi)\n2026-12-01 08:00;1.000;1\n2026-12-01 09:00;2000;0,5\n02.12.2026;3000;\n";
  const r = S.parseCSV(csv);
  assert.equal(r.tage["2026-12-01"].s, 3000);
  assert.ok(Math.abs(r.tage["2026-12-01"].km - 2.414) < 0.01);
  assert.deepEqual(r.tage["2026-12-02"], {s: 3000});
});

test("CSV ohne Überschrift", () => {
  const r = S.parseCSV("2026-12-01,5000\n2026-12-02,6000");
  assert.equal(r.tage["2026-12-01"].s, 5000);
  assert.equal(r.tage["2026-12-02"].s, 6000);
});

test("Fortschritt zählt ab Start, Etappen und Ziel", () => {
  const alster = CH.find(c => c.id === "alster");
  const tage = {"2026-11-30": {s: 99999}, "2026-12-01": {s: 4000}, "2026-12-02": {s: 0, km: 3}, "2026-12-03": {s: 1000, lauf: 2}};
  const f = S.fortschritt(alster, {start: "2026-12-01"}, tage, 75, "2026-12-03");
  // 3 km + 3 km + max(0,75 km;2) = 8 km > 7,6
  assert.equal(f.fertig, true);
  assert.equal(f.fertigAm, "2026-12-03");
  const g = S.fortschritt(alster, {start: "2026-12-01"}, tage, 75, "2026-12-02");
  assert.equal(g.km, 6);
  assert.equal(g.naechster[0], "Lombardsbrücke");
});

test("Lauf-Challenge zählt nur Läufe und hat eine Frist", () => {
  const sylt = CH.find(c => c.id === "sylt");
  const tage = {"2026-12-01": {s: 30000, lauf: 10}, "2026-12-20": {lauf: 30}};
  const f = S.fortschritt(sylt, {start: "2026-12-01"}, tage, 75, "2026-12-25");
  assert.equal(f.km, 10);
  assert.equal(f.abgelaufen, true);
  assert.equal(f.ende, "2026-12-14");
});

test("Serien und Abzeichen", () => {
  const tage = {"2026-12-01": {s: 9000}, "2026-12-02": {s: 12000}, "2026-12-03": {s: 8500}, "2026-12-04": {s: 100}};
  assert.equal(S.serie(tage, 8000, "2026-12-04"), 3);
  assert.equal(S.serie(tage, 8000, "2026-12-05"), 0);
  assert.equal(S.laengsteSerie(tage, 8000), 3);
  const m = S.meilensteine(tage, 75, 8000);
  assert.equal(m.find(x => x.id === "10k").erreicht, true);
  assert.equal(m.find(x => x.id === "20k").erreicht, false);
});

test("Challenges sind gültig", () => {
  const codes = new Set();
  for (const c of CH) {
    assert.ok(!codes.has(c.code)); codes.add(c.code);
    for (let i = 1; i < c.stopps.length; i++) assert.ok(c.stopps[i][3] > c.stopps[i - 1][3], c.id + " " + i);
    assert.equal(c.stopps[0][3], 0);
  }
  const p = S.position(CH[0], 0.4);
  assert.ok(p[0] > 53.55 && p[0] < 53.56);
});
