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

test("Tor der Woche: nur offen, wenn Quest-Tage und Workout-Tage reichen, und nicht doppelt bezahlt", () => {
  assert.equal(QU.montag("2026-12-30"), "2026-12-28");
  assert.equal(QU.montag("2026-12-27"), "2026-12-21");
  const tage = {};
  for (const d of ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01"]) tage[d] = {fertig: true, xp: 1, datum: d};
  const ohne = QU.tor("2027-01-01", tage, {}, new Set(), 1);
  assert.equal(ohne.offen, false);
  assert.equal(ohne.tageIst, 5);
  const mit = QU.tor("2027-01-01", tage, {}, new Set(["2026-12-30"]), 1);
  assert.equal(mit.offen, true);
  assert.equal(mit.xp, 100);
  assert.equal(QU.tor("2027-01-01", tage, {"2026-12-28": {xp: 100}}, new Set(["2026-12-30"]), 1).offen, false);
  /* Alter Stand: Wochenboss steckt schon im Tageseintrag, dann kein zweites Mal. */
  const alt = Object.assign({}, tage, {"2027-01-01": {fertig: true, xp: 142, bonus: [["Quest", 42], ["Wochenboss besiegt", 100]]}});
  assert.equal(QU.tor("2027-01-01", alt, {}, new Set(["2026-12-30"]), 1).offen, false);
  assert.equal(QU.tor("2027-01-01", alt, {}, new Set(["2026-12-30"]), 1).bezahlt, true);
});

test("Tor wird mit dem Rang schwerer und lohnender", () => {
  assert.equal(QU.torDef(1).rang, "E");
  assert.equal(QU.torDef(40).rang, "S");
  assert.ok(QU.torDef(40).training > QU.torDef(1).training);
  assert.ok(QU.torDef(40).xp > QU.torDef(1).xp);
});

test("Gesamt-XP zählt Tageseinträge und bezahlte Tore", () => {
  assert.equal(QU.gesamtXp({a: {xp: 40}, b: {xp: 2}}, {w: {xp: 100}}), 142);
  assert.equal(QU.gesamtXp({a: {xp: 40}}), 40);
});

test("Werte wachsen mit dem, was du getan hast", () => {
  const tage = {a: {fertig: true, z: {pu: 10, su: 10, sq: 10}}};
  const w = QU.werte(tage, {}, new Set(["2026-12-30"]));
  assert.deepEqual(w.map(x => x.k), ["str", "aus", "dis"]);
  assert.equal(w[0].punkte, 20);
  assert.equal(w[1].punkte, 30);
  assert.equal(w[2].punkte, 10);
  assert.ok(w.every(x => x.lv >= 1 && x.anteil >= 0 && x.anteil < 1));
});

test("Kopf-Aufgabe ist pro Tag stabil und Teil des Abschlusses", () => {
  assert.equal(QU.kopfAufgabe("2026-12-31"), QU.kopfAufgabe("2026-12-31"));
  const e = QU.neuerTag("2026-12-31", 1, "normal"); e.kopf = true; e.neben = true;
  assert.equal(QU.abschliessen(e, {}, {}).xp, 42 + 10 + 10);
});

test("Verpasster Tag kostet XP, aber keine Stufe; Strafzone wächst mit den Fehltagen", () => {
  const tage = {"2026-12-27": {datum: "2026-12-27", fertig: true, xp: 150}};
  /* 150 XP = Stufe 2 mit 50 Rest; zwei verpasste Tage kosten 25 + 25 und enden nicht unter dem Stufenanfang (100). */
  assert.equal(QU.gesamtXp(tage, {}, "2026-12-28"), 150);
  assert.equal(QU.gesamtXp(tage, {}, "2026-12-29"), 125);
  assert.equal(QU.gesamtXp(tage, {}, "2026-12-30"), 100);
  assert.equal(QU.gesamtXp(tage, {}, "2026-12-31"), 100);
  const v = QU.verlauf(tage, {}, "2026-12-31");
  assert.deepEqual(v.strafen, ["2026-12-28", "2026-12-29", "2026-12-30"]);
  assert.equal(v.run, 3);
  assert.equal(v.verloren, 50);
  assert.equal(QU.strafeFuer(tage, {}, "2026-12-28"), 0);
  assert.equal(QU.strafeFuer(tage, {}, "2026-12-29"), 10);
  assert.equal(QU.strafeFuer(tage, {}, "2026-12-31"), 30);
  assert.equal(QU.strafeFuer(tage, {}, "2027-01-10"), 40);
  assert.equal(QU.verlauf({}, {}, "2026-12-31").xp, 0);
  /* Ohne Verlauf (vor dem ersten Eintrag) gibt es nie einen Abzug. */
  assert.equal(QU.strafeFuer({}, {}, "2026-12-31"), 0);
});

test("Mit Strafzone zählt die Quest erst, wenn auch die Burpees gemacht sind", () => {
  const e = QU.neuerTag("2026-12-31", 1, "normal", 20);
  e.z = {pu: 10, su: 10, sq: 10, bu: 19};
  assert.equal(QU.geschafft(e), false);
  e.z.bu = 20;
  assert.equal(QU.geschafft(e), true);
  assert.equal(QU.geschafft(QU.neuerTag("2026-12-31", 1, "normal", 0)), false);
});

test("Liegestütz-Variante: Knie und normal gleiches Ziel, einarmig deutlich weniger, alte Einträge bleiben normal", () => {
  const alt = QU.neuerTag("2026-12-30", 10, "normal");
  assert.equal(alt.var, undefined);
  assert.equal(QU.zielFuer(alt, "pu"), alt.ziel);
  assert.equal(QU.uebungFuer(alt, QU.UEBUNGEN[0]).n, "Liegestütze");
  const knie = QU.neuerTag("2026-12-31", 10, "normal", 0, "knie");
  assert.equal(knie.var, "knie");
  assert.equal(QU.zielFuer(knie, "pu"), knie.ziel);
  assert.equal(QU.uebungFuer(knie, QU.UEBUNGEN[0]).n, "Liegestütze auf den Knien");
  const ein = QU.neuerTag("2026-12-31", 10, "normal", 0, "einarm");
  assert.ok(QU.zielFuer(ein, "pu") < ein.ziel / 2 && QU.zielFuer(ein, "pu") >= 2);
  assert.equal(QU.zielFuer(ein, "su"), ein.ziel);
  ein.z = {pu: QU.zielFuer(ein, "pu"), su: ein.ziel, sq: ein.ziel};
  assert.equal(QU.geschafft(ein), true);
  assert.equal(QU.anteil(ein), 1);
  assert.equal(QU.neuerTag("2026-12-31", 1, "normal", 0, "unbekannt").var, undefined);
});

test("Nebenquest ist pro Tag stabil", () => {
  assert.equal(QU.nebenAufgabe("2026-12-30"), QU.nebenAufgabe("2026-12-30"));
  assert.ok(QU.NEBEN.includes(QU.nebenAufgabe("2027-02-03")));
});

test("Seite ist nicht doppelt zusammengesetzt (ein Dokument, jede Kennung einmal, Skript läuft durch)", async () => {
  const fs = await import("node:fs");
  const s = fs.readFileSync(new URL("../src/quest/index.html", import.meta.url), "utf8");
  assert.equal((s.match(/<!doctype html>/gi) || []).length, 1);
  const ids = [...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, "doppelte Kennung");
  for (const b of s.match(/<script>[\s\S]*?<\/script>/g) || []) new Function(b.replace(/<\/?script>/g, ""));
});
