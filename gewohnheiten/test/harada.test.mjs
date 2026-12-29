import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/harada/logik.js";
const H = globalThis.HARADA;

test("norm füllt immer 8 Bereiche mit je 8 Aufgaben", () => {
  const d = H.norm(null);
  assert.equal(d.bereiche.length, 8);
  assert.ok(d.bereiche.every(b => b.a.length === 8));
  const e = H.norm({ziel: " Fit ", bis: "kaputt", bereiche: [{n: "X", a: [{t: "a", ok: 1}]}], routinen: ["x", 3]});
  assert.equal(e.ziel, "Fit"); assert.equal(e.bis, ""); assert.equal(e.bereiche[0].n, "X");
  assert.deepEqual(e.routinen, ["x"]);
});

test("Stand zählt nur Aufgaben mit Text", () => {
  const d = H.leer(); d.bereiche[0].a[0] = {t: "Laufen", ok: true}; d.bereiche[0].a[1] = {t: "Dehnen", ok: false}; d.bereiche[1].a[0] = {t: "", ok: true};
  assert.deepEqual(H.stand(d), {aufg: 2, ok: 1, von: 64, prozent: 50});
  assert.equal(H.bereichStand(d.bereiche[0]).fertig, false);
});

test("Raster 9x9: Hauptziel in der Mitte, alle 64 Aufgaben je einmal", () => {
  const d = H.leer(); d.ziel = "Ziel";
  const g = H.raster(d);
  assert.equal(g[4][4].t, "Ziel");
  const aufg = g.flat().filter(c => c && c.art === "aufg");
  assert.equal(aufg.length, 64);
  assert.equal(new Set(aufg.map(c => c.k + "-" + c.j)).size, 64);
  assert.equal(g.flat().filter(c => c === null).length, 0);
});

test("Vorbelegung aus Jahresrückblick", () => {
  const BER = [{id: "a", icon: "💪", title: "Fit"}, {id: "b", icon: "💼", title: "Job"}];
  const d = H.ausRueckblick({ziel: {a: "10 kg weniger"}, ziele: {"0": {text: "Marathon", datum: "2027-10-01"}}}, BER);
  assert.equal(d.bereiche[0].n, "Fit"); assert.equal(d.bereiche[0].z, "10 kg weniger");
  assert.equal(d.ziel, "Marathon"); assert.equal(d.bis, "2027-10-01");
  assert.equal(d.bereiche[2].n, "Beziehungen");
});
