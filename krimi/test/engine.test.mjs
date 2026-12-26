import test from "node:test";
import assert from "node:assert/strict";
import { CASES } from "../src/fall.js";
import { checkAnswer, checkCode, isUnlocked, phaseOf, norm, hintCount, finalCount, stars, rank } from "../src/engine.js";

const C = CASES[0], C2 = CASES[1];

test("Jeder Fall ist in sich stimmig", () => {
  assert.ok(CASES.length >= 2);
  assert.equal(new Set(CASES.map(c => c.id)).size, CASES.length);
  for (const c of CASES) pruefeFall(c);
});

function pruefeFall(C) {
  assert.ok(C.docs.length >= 18 && C.questions.length >= 11, C.id);
  assert.equal(new Set(C.docs.map(d => d.id)).size, C.docs.length);
  assert.ok(C.intro && C.epilog && C.title && C.sub);
  const kinds = new Set(["amt", "zeitung", "chat", "beleg", "bank", "brief", "foto"]);
  for (const d of C.docs) {
    assert.ok(kinds.has(d.kind), d.id);
    assert.ok(d.hints && d.hints.length >= 1 && d.hints.length <= 3, d.id);
    if (d.kind === "foto") assert.ok(d.svg.startsWith("<svg") && d.svg.includes("</svg>"));
    if (d.lock && d.lock.solved != null) assert.ok(d.lock.solved <= C.questions.length);
    if (d.lock && d.lock.code) assert.match(d.lock.code, /^\d{4}$/);
  }
  for (const q of C.questions) { assert.ok(q.accept.length && q.ok && q.wrong); for (const p of q.accept) new RegExp(p); for (const [p] of q.near || []) new RegExp(p); }
  for (let i = 0; i < C.phases.length; i++) assert.ok(C.phases[i].from < C.questions.length);
  assert.ok(C.docs.filter(d => !d.lock).length >= 5);
  // Jede Frage muss mit mindestens einer Unterlage beantwortbar sein, die zu ihrer Zeit offen ist.
  for (let i = 0; i < C.questions.length; i++) {
    const offen = C.docs.filter(d => isUnlocked(d, { qi: i, codes: {} }));
    assert.ok(offen.length >= 5, C.id + " Frage " + (i + 1));
  }
  // Codes sind vierstellig und tauchen nicht im Titel oder in der Frage auf.
  for (const d of C.docs) if (d.lock && d.lock.code) for (const q of C.questions) assert.ok(!q.q.includes(d.lock.code), d.id);
}

test("Antworten: richtig, fast richtig, falsch", () => {
  const cases = [
    [0, ["21:30", "gegen 22 Uhr", "Zwischen 21.30 und 23 Uhr"], ["23:30", "15 Uhr", "mittags"]],
    [1, ["Digitoxin", "Es war DIGITOXIN."], ["Digitalis", "Zyankali", "Fingerhut"]],
    [2, ["Thermoskanne", "im Tee", "die Kanne"], ["Punsch", "Tasse", "Glühwein"]],
    [3, ["16:41", "17:15", "16.30", "16h10", "17:30"], ["16:00", "16 Uhr", "15:30", "18:00", "21:00"]],
    [4, ["Voss", "Dieter Voss"], ["Jonas", "Ahlers", "Marsh"]],
    [5, ["Jonas", "Jonas Thalmann"], ["Voss", "Marlene"]],
    [6, ["Ingrid", "Ingrid Voss"], ["Voss", "Jonas"]],
    [7, ["Nordlicht", "Nordlicht Beratung GmbH"], ["Sonnenland", "Wendt"]],
    [8, ["Ingrid Voss", "Frau Voss", "der Ehefrau"], ["Marsh", "Wendt"]],
    [9, ["Voss", "Dieter Voss"], ["Marlene", "Ingrid"]],
    [10, ["Er hat Geld unterschlagen", "Prüfung der Bücher", "Betrug"], ["Erbe", "Rache", "Eifersucht"]]
  ];
  for (const [i, good, bad] of cases) {
    for (const g of good) assert.equal(checkAnswer(C, i, g).ok, true, i + " " + g);
    for (const b of bad) { const r = checkAnswer(C, i, b); assert.equal(r.ok, false, i + " " + b); assert.ok(r.text.length > 8); }
  }
  assert.equal(checkAnswer(C, 1, "").ok, false);
  assert.match(checkAnswer(C, 3, "16 Uhr").text, /Stunde und Minute/);
  assert.equal(norm("Grün-Straße!"), "gruen-strasse");
});

const TABU = { "bitterer-tee": ["digitoxin", "thermoskanne", "nordlicht", "ingrid", "gift", "tee", "kanne", "vergift", "tablette"] };
test("Lösung der Fragen steckt nie im Fragetext", () => {
  for (const c of CASES) {
    const tabu = c.tabu || TABU[c.id];
    assert.ok(tabu && tabu.length, c.id);
    for (const q of c.questions) { const t = norm(q.q); for (const w of tabu) assert.ok(!t.includes(w), c.id + ": " + q.q); }
    for (const d of c.docs) for (const w of tabu) assert.ok(!norm(d.title).includes(w), c.id + ": " + d.title);
  }
});

test("Sperren: Fragen, Codes, Phasen", () => {
  const byId = Object.fromEntries(C.docs.map(d => [d.id, d]));
  assert.equal(isUnlocked(byId.polizei, { qi: 0 }), true);
  assert.equal(isUnlocked(byId.zugang, { qi: 3 }), false);
  assert.equal(isUnlocked(byId.zugang, { qi: 4 }), true);
  assert.equal(isUnlocked(byId.wendt, { qi: 6 }), false);
  assert.equal(isUnlocked(byId.wendt, { qi: 7 }), true);
  assert.equal(isUnlocked(byId.tresor, { qi: 11, codes: {} }), false);
  assert.equal(isUnlocked(byId.tresor, { qi: 0, codes: { tresor: true } }), true);
  assert.equal(checkCode(byId.tresor, "1921"), true);
  assert.equal(checkCode(byId.tresor, "1 9 2 1"), true);
  assert.equal(checkCode(byId.tresor, "1920"), false);
  assert.equal(checkCode(byId.chat_ahlers, "0412"), true);
  assert.equal(checkCode(byId.polizei, "0000"), false);
  assert.equal(phaseOf(C, 0), 0); assert.equal(phaseOf(C, 4), 1); assert.equal(phaseOf(C, 7), 2); assert.equal(phaseOf(C, 11), 2);
});

test("Sterne und Rang", () => {
  assert.equal(stars(C, {}, 0), 3);
  assert.equal(stars(C, { kontor: 2, zeitung: 2, bericht: 1, grundriss: 1 }, 0), 3);
  assert.equal(stars(C, { kontor: 3 }, 0), 2);
  assert.equal(stars(C, { kontor: 3, zeitung: 2, bericht: 1, grundriss: 1, polizei: 1, jonas: 1, zugang: 1, marsh: 1 }, 0), 2);
  assert.equal(stars(C, { polizei: 2, kontor: 3, zeitung: 3, grundriss: 2, bank: 2, tresor: 2, voss: 2, jonas: 2, marsh: 2 }, 0), 1);
  assert.equal(stars(C, {}, 9), 2);
  assert.equal(hintCount({ a: 2, b: 3 }), 5);
  assert.equal(finalCount(C, { kontor: 3, polizei: 2 }), 2);
  assert.equal(rank(3), "Meisterdetektiv");
});

import { emptyShared, mergeState, sameState, wrongsTotal, roomCode, normRoom, fmtTime } from "../src/engine.js";

test("Team-Stand: Zusammenführen ist vertauschbar, wiederholbar und wächst nur", () => {
  const a = { ...emptyShared(), qi: 3, answers: ["21:30", "Digitoxin", "Kanne"], wrongsBy: { p1: 2 }, hints: { kontor: 2, polizei: 1 }, codes: { chat: true }, t0: 1000 };
  const b = { ...emptyShared(), qi: 2, answers: ["22 Uhr", "Digitoxin"], wrongsBy: { p1: 1, p2: 4 }, hints: { kontor: 1, zeitung: 3 }, codes: { tresor: true }, t0: 900 };
  const ab = mergeState(a, b), ba = mergeState(b, a);
  assert.equal(ab.qi, 3); assert.equal(ab.t0, 900); assert.equal(ab.fin, null);
  assert.deepEqual(ab.hints, { kontor: 2, polizei: 1, zeitung: 3 });
  assert.deepEqual(ab.wrongsBy, { p1: 2, p2: 4 });
  assert.deepEqual(Object.keys(ab.codes).sort(), ["chat", "tresor"]);
  assert.equal(ab.answers.length, 3);
  assert.equal(wrongsTotal(ab), 6);
  assert.equal(sameState(mergeState(ab, a), ab), true);
  assert.equal(sameState(mergeState(ab, ab), ab), true);
  assert.equal(mergeState(a, b).qi, mergeState(b, a).qi);
  assert.deepEqual(ab.hints, ba.hints); assert.deepEqual(ab.wrongsBy, ba.wrongsBy);
  assert.equal(sameState(mergeState(emptyShared(), a), a), true);
  const done = mergeState(a, { ...b, fin: 5000 }); assert.equal(done.fin, 5000);
});

test("Raumcode, Uhrzeit", () => {
  let x = 7; const rand = () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
  const c = roomCode(rand); assert.match(c, /^[A-HJKMNP-Z2-9]{5}$/);
  assert.equal(normRoom(" ab-c1 2 "), "ABC12");
  assert.equal(fmtTime(0), "0:00"); assert.equal(fmtTime(65000), "1:05"); assert.equal(fmtTime(3725000), "1:02:05");
});

test("Fall 2: Antworten, Sperren und Codes", () => {
  const faelle = [
    [0, ["18", "18:00", "ab 18 Uhr"], ["20", "21:30", "16"]],
    [1, ["kein Wasser in der Lunge", "Diatomeen fehlen", "sie hat nicht mehr geatmet", "Kieselalgen"], ["zu kalt", "Schlag auf den Kopf", "der Mantel"]],
    [2, ["Totenflecke", "die Leichenflecke", "Livores"], ["Leichenstarre", "die Fasern"]],
    [3, ["Sie wurde transportiert", "jemand hat sie gebracht", "im Auto bewegt"], ["Sie ist gestürzt", "sie ist ertrunken"]],
    [4, ["Ahrens", "die Karte von Pia Ahrens", "Nr. 17"], ["Kersten", "Dallmann", "Reuter"]],
    [5, ["Sie war in Lüneburg", "Kartenzahlung im Kino", "die Karte war verschwunden"], ["Sie hat ein Alibi", "weiß nicht"]],
    [6, ["Lindner", "Marek Lindner"], ["Kersten", "Reuter", "Ahrens"]],
    [7, ["Kersten", "Tobias Kersten"], ["Lindner", "Reuter", "Ahrens"]],
    [8, ["27", "27 km", "27 Kilometer"], ["84112", "96", "1704"]],
    [9, ["Bürgschaft", "die Buergschaftsurkunde", "eine Sicherheit für ein Darlehen"], ["Kontoauszug", "ein Testament"]],
    [10, ["Pauspapier", "er hat sie durchgepaust", "mit einer Vorlage nachgezogen"], ["ein Stempel", "mit dem Drucker"]],
    [11, ["Kersten", "Tobias Kersten"], ["Lindner", "Reuter", "Sonja"]],
    [12, ["Die gefälschte Unterschrift wäre aufgeflogen", "wegen der Bürgschaft über 1,2 Millionen", "sie wollte zur Anwältin"], ["Erbschaft", "wegen des Baustopps", "Eifersucht"]]
  ];
  for (const [i, gut, schlecht] of faelle) {
    for (const g of gut) assert.equal(checkAnswer(C2, i, g).ok, true, i + " " + g);
    for (const b of schlecht) { const r = checkAnswer(C2, i, b); assert.equal(r.ok, false, i + " " + b); assert.ok(r.text.length > 8); }
  }
  const byId = Object.fromEntries(C2.docs.map(d => [d.id, d]));
  assert.equal(isUnlocked(byId.f2_zutritt, { qi: 3 }), false);
  assert.equal(isUnlocked(byId.f2_zutritt, { qi: 4 }), true);
  assert.equal(isUnlocked(byId.f2_schranke, { qi: 7 }), false);
  assert.equal(isUnlocked(byId.f2_schranke, { qi: 8 }), true);
  assert.equal(checkCode(byId.f2_container, "2409"), true);
  assert.equal(checkCode(byId.f2_container, "2904"), false);
  assert.equal(checkCode(byId.f2_schublade, "1704"), true);
  assert.equal(phaseOf(C2, 0), 0); assert.equal(phaseOf(C2, 4), 1); assert.equal(phaseOf(C2, 8), 2);
});
