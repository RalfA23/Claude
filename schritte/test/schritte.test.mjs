import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/logik.js";
import "../src/challenges.js";
import "../src/routen-stadt.js";
import "../src/routen-natur.js";
import "../src/routen-comic.js";
import "../src/routen-kultur-a.js";
import "../src/routen-kultur-b.js";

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

test("Alle Routen: Art, Koordinaten, Kilometer, Infos in zwei Stufen", () => {
  const ids = new Set(), arten = new Set(S.KATEGORIEN.map(k => k.id));
  assert.ok(CH.length >= 33);
  for (const c of CH) {
    assert.ok(!ids.has(c.id), "doppelte id " + c.id); ids.add(c.id);
    assert.ok(arten.has(c.kat), c.id + " ohne Art");
    assert.ok(c.stopps.length >= 7, c.id + " zu wenige Wegmarken");
    c.stopps.forEach((s, i) => {
      assert.ok(Math.abs(s[1]) <= 90 && s[2] >= -360 && s[2] <= 720, c.id + " " + s[0]);
      assert.ok(typeof s[4] === "string" && s[4].length > 10, c.id + " " + s[0] + " ohne Kurzinfo");
      if (i > 0) assert.ok(s[3] > c.stopps[i - 1][3], c.id + " km " + s[0]);
    });
  }
  for (const c of CH.filter(x => x.kat !== undefined && !["alster","sylt","marathon","elbe","alpen","wall","hanse","tokaido","camino","seide"].includes(x.id))) {
    assert.ok(c.stopps.every(s => s[5] && s[5].length > 60), c.id + " braucht ausführliche Infos");
    assert.ok(S.gesamtKm(c) >= 14, c.id + " zu kurz");
  }
  const codes = CH.map(c => c.code); assert.equal(new Set(codes).size, codes.length);
  for (const k of S.KATEGORIEN) assert.ok(CH.filter(c => c.kat === k.id).length >= 4, k.id);
  assert.equal(CH.filter(c => c.kat === "stadt").length, 7);
  for (const c of CH.filter(x => x.kat === "kultur" && x.echt)) assert.ok(c.stopps.every(s => ["r", "m", "d"].includes(s[6])), c.id);
});

test("In 80 Tagen: Fahrplan, Vorsprung, Pünktlichkeit", () => {
  const f = CH.find(c => c.id === "80tage");
  assert.equal(f.tage, 80); assert.equal(S.gesamtKm(f), 450);
  assert.equal(f.stopps[0][0].slice(0, 6), "London"); assert.equal(f.stopps.at(-1)[0].slice(0, 6), "London");
  assert.equal(S.planKm(f, 0), 0); assert.equal(S.planKm(f, 80), 450); assert.equal(S.planKm(f, 7), f.stopps.find(s => s[0] === "Suez")[3]);
  // 7 km am Tag: nach 40 Tagen 280 km statt 225
  const tage = {}; for (let i = 0; i < 40; i++) tage[S.addDays("2026-12-01", i)] = {km: 7};
  const a = {id: "80tage", start: "2026-12-01"};
  const x = S.fortschritt(f, a, tage, 75, S.addDays("2026-12-01", 39));
  assert.equal(x.tagNr, 40); assert.ok(x.vorsprung > 50); assert.equal(x.fertig, false);
  // fertig nach 70 Tagen: pünktlich; nach 85 Tagen: weiche Frist, trotzdem geschafft
  const viel = {}; for (let i = 0; i < 90; i++) viel[S.addDays("2026-12-01", i)] = {km: i < 70 ? 6.5 : 1};
  assert.equal(S.fortschritt(f, a, viel, 75, "2027-02-28").puenktlich, true);
  const lang = {}; for (let i = 0; i < 90; i++) lang[S.addDays("2026-12-01", i)] = {km: 5.3};
  const y = S.fortschritt(f, a, lang, 75, "2027-03-02");
  assert.equal(y.fertig, true); assert.equal(y.puenktlich, false); assert.equal(y.abgelaufen, false);
});

test("Pausierte Routen behalten ihren Stand, nur die aktive zählt", () => {
  const alster = CH.find(c => c.id === "alster");
  const tage = {"2026-12-01": {km: 3}, "2026-12-02": {km: 2}, "2026-12-03": {km: 5}};
  // aktive Route ab 12-01, pausiert nach 12-02 (fest = 5), später fortgesetzt ab 12-03
  const pausiert = {id: "alster", start: "2026-12-01", fest: 5, pause: true};
  assert.equal(S.fortschritt(alster, pausiert, tage, 75, "2026-12-03").km, 5);
  const fortgesetzt = {id: "alster", start: "2026-12-03", fest: 5};
  const f = S.fortschritt(alster, fortgesetzt, tage, 75, "2026-12-03");
  assert.equal(f.fertig, true); assert.equal(f.fertigAm, "2026-12-03");
  const fertig = {id: "alster", start: "2026-12-01", fertigAm: "2026-12-03", pause: true};
  assert.equal(S.fortschritt(alster, fertig, {}, 75, "2027-01-01").fertig, true);
});

test("Längengrade laufen über den Datumsstreifen fortlaufend", () => {
  const f = CH.find(c => c.id === "80tage");
  for (let i = 1; i < f.stopps.length; i++) assert.ok(Math.abs(f.stopps[i][2] - f.stopps[i - 1][2]) < 180, f.stopps[i][0]);
});
