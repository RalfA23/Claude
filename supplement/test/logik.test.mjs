// Prüft Datumsrechnung, Plan-Regeln, Mengencheck, Stopp-Regeln und Vorschlagsregeln ohne Browser. Nur erfundene Beispieldaten.
process.env.TZ = "Europe/Berlin";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/regeln.js", import.meta.url), "utf8") + readFileSync(new URL("../src/logik.js", import.meta.url), "utf8");
const L = new Function(src + ";return {LIMITS,FRAGEN,VORSCHLAG_REGELN,addDays,daysBetween,weekday,mondayOf,weekDates,planWeekStart,localToday,lastDayOfMonth,fmtNum,emptyPlan,validateProduct,validatePlan,vorratHinweise,tagesEinnahmen,abhaken,wochenPlan,tageszeitVorschlag,mengenCheck,stoppCheck,sichtbareRegeln,vorschlaege,bestandAusPlan,limitFuer,umrechnen,antwortText,geplant}")();

let n = 0;
const prod = (o) => Object.assign({ id: "p" + ++n, name: "Testprodukt " + n, amount: 1, unit: "Kapsel", slot: "breakfast", weekdays: [1, 2, 3, 4, 5, 6, 7], status: "active" }, o);
const plan = (...p) => Object.assign(L.emptyPlan(), { products: p });
const MO = "2026-12-28"; // Montag

/* ---------- Datum ---------- */
test("Wochentage zählen von Montag = 1 bis Sonntag = 7", () => {
  assert.equal(L.weekday("2026-12-28"), 1);
  assert.equal(L.weekday("2027-01-03"), 7);
  assert.equal(L.mondayOf("2027-01-03"), "2026-12-28");
});

test("Wochenwechsel: Samstag und Sonntag zeigen die kommende Woche, Montag bis Freitag die laufende", () => {
  assert.equal(L.planWeekStart("2026-12-25"), "2026-12-21"); // Freitag
  assert.equal(L.planWeekStart("2026-12-26"), "2026-12-28"); // Samstag
  assert.equal(L.planWeekStart("2026-12-27"), "2026-12-28"); // Sonntag
  assert.equal(L.planWeekStart("2026-12-28"), "2026-12-28"); // Montag
});

test("Jahreswechsel: die Woche läuft über Silvester, Schaltjahr stimmt", () => {
  assert.deepEqual(L.weekDates("2026-12-28"), ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
  assert.equal(L.addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(L.addDays("2027-02-28", 1), "2027-03-01");
  assert.equal(L.planWeekStart("2027-01-02"), "2027-01-04");
});

test("Zeitumstellung: Tage bleiben genau einen Tag lang, auch am 29.03. und 25.10.", () => {
  assert.equal(L.addDays("2026-03-28", 1), "2026-03-29");
  assert.equal(L.addDays("2026-03-29", 1), "2026-03-30");
  assert.equal(L.addDays("2026-10-24", 2), "2026-10-26");
  assert.equal(L.daysBetween("2026-03-28", "2026-03-30"), 2);
  assert.equal(L.daysBetween("2026-10-24", "2026-10-26"), 2);
  assert.equal(L.localToday(new Date(2026, 2, 29, 0, 30)), "2026-03-29");
  assert.equal(L.localToday(new Date(2026, 9, 25, 23, 30)), "2026-10-25");
  assert.equal(L.weekDates("2026-03-23").length, 7);
  assert.equal(L.weekDates("2026-03-23")[6], "2026-03-29");
});

test("Haltbarkeit bis Monatsende", () => {
  assert.equal(L.lastDayOfMonth("2028-02"), "2028-02-29");
  assert.equal(L.lastDayOfMonth("2026-13"), null);
});

/* ---------- Produkte prüfen ---------- */
test("Pflichtfelder werden geprüft", () => {
  const v = L.validateProduct({ id: "x", name: " ", amount: 0, unit: "", slot: "mittag", weekdays: [], status: "kaputt" });
  assert.ok(v.errors.length >= 6);
  assert.deepEqual(L.validateProduct(prod()).errors, []);
});

test("maxPerDay wird nie überschritten und beim Bearbeiten verständlich gemeldet", () => {
  const v = L.validateProduct(prod({ amount: 3, maxPerDay: 2 }));
  assert.equal(v.errors.length, 1);
  assert.match(v.errors[0], /höchstens 2/);
  assert.deepEqual(L.validateProduct(prod({ amount: 2, maxPerDay: 2 })).errors, []);
});

test("minIntervalDays: Wochentage müssen weit genug auseinander liegen, auch von Sonntag auf Montag", () => {
  assert.equal(L.validateProduct(prod({ weekdays: [1, 2], minIntervalDays: 2 })).errors.length, 1);
  assert.equal(L.validateProduct(prod({ weekdays: [1, 7], minIntervalDays: 2 })).errors.length, 1); // So→Mo = 1 Tag
  assert.equal(L.validateProduct(prod({ weekdays: [1, 3, 5], minIntervalDays: 2 })).errors.length, 0); // Abstände 2, 2, 3
});

/* ---------- Gruppen, Intervall, Ablauf, Vorrat ---------- */
test("Gruppe: pro Tag nur das Produkt mit der kleinsten groupOrder, nach „aufgebraucht“ das nächste", () => {
  const a = prod({ name: "A", group: "mg", groupOrder: 2 }), b = prod({ name: "B", group: "mg", groupOrder: 1 }), c = prod({ name: "C" });
  let items = L.tagesEinnahmen(plan(a, b, c), MO, {});
  assert.deepEqual(items.map(i => i.product.name).sort(), ["B", "C"]);
  b.depleted = true;
  items = L.tagesEinnahmen(plan(a, b, c), MO, {});
  assert.deepEqual(items.map(i => i.product.name).sort(), ["A", "C"]);
});

test("Gruppe: ein pausiertes oder an dem Tag nicht geplantes Produkt blockiert die Alternative nicht", () => {
  const b = prod({ name: "B", group: "g", groupOrder: 1, weekdays: [2] }), a = prod({ name: "A", group: "g", groupOrder: 2 });
  assert.deepEqual(L.tagesEinnahmen(plan(a, b), MO, {}).map(i => i.product.name), ["A"]);
  assert.deepEqual(L.tagesEinnahmen(plan(a, b), "2026-12-29", {}).map(i => i.product.name), ["B"]);
  b.weekdays = [1, 2]; b.status = "paused";
  assert.deepEqual(L.tagesEinnahmen(plan(a, b), MO, {}).map(i => i.product.name), ["A"]);
});

test("minIntervalDays: nach einer Einnahme erst nach dem Mindestabstand wieder, auch über Wochen- und Jahreswechsel", () => {
  const p = prod({ name: "Selten", weekdays: [1, 2, 3, 4, 5, 6, 7], minIntervalDays: 3 });
  const checks = { "2026-12-30": { [p.id]: 1 } };
  assert.equal(L.tagesEinnahmen(plan(p), "2026-12-31", checks)[0].wartetBis, "2027-01-02");
  assert.equal(L.tagesEinnahmen(plan(p), "2027-01-01", checks)[0].wartetBis, "2027-01-02");
  assert.equal(L.tagesEinnahmen(plan(p), "2027-01-02", checks)[0].wartetBis, null);
  assert.equal(L.tagesEinnahmen(plan(p), "2026-12-29", checks)[0].wartetBis, null); // früher als die Einnahme
});

test("Wochenplan: Mindestabstand wird in der Wochensumme eingehalten", () => {
  const p = prod({ name: "Alle drei Tage", minIntervalDays: 3 });
  const w = L.wochenPlan(plan(p), MO, {});
  assert.equal(w.summen[0].menge, 3); // Mo, Do, So
  assert.deepEqual(w.tage.map(t => t.items.length), [1, 0, 0, 1, 0, 0, 1]);
});

test("strictExpiry: abgelaufene Produkte erscheinen nicht mehr zur Einnahme, andere nur mit Warnung", () => {
  const strikt = prod({ name: "Strikt", bestBefore: "2026-11", strictExpiry: true }), weich = prod({ name: "Weich", bestBefore: "2026-11" });
  assert.deepEqual(L.tagesEinnahmen(plan(strikt, weich), MO, {}).map(i => i.product.name), ["Weich"]);
  assert.equal(L.vorratHinweise(weich, MO)[0].art, "abgelaufen");
  assert.equal(L.tagesEinnahmen(plan(strikt), "2026-11-30", {}).length, 1); // noch am letzten Tag des Monats
  assert.equal(L.vorratHinweise(prod({ bestBefore: "2026-12" }), MO)[0].art, "bald");
});

test("Vorrat sinkt beim Abhaken, steigt beim Zurücknehmen und warnt unter 14 Tagen", () => {
  const p = prod({ amount: 2, remaining: 30, weekdays: [1, 2, 3, 4, 5, 6, 7] });
  const pl = plan(p);
  let checks = L.abhaken(pl, {}, MO, p.id, true);
  assert.equal(p.remaining, 28);
  checks = L.abhaken(pl, checks, MO, p.id, true); // doppelt abhaken ändert nichts
  assert.equal(p.remaining, 28);
  checks = L.abhaken(pl, checks, MO, p.id, false);
  assert.equal(p.remaining, 30);
  assert.deepEqual(checks, {});
  p.remaining = 20; // 2 pro Tag, 10 Tage
  assert.equal(L.vorratHinweise(p, MO)[0].art, "knapp");
  p.remaining = 28; // 14 Tage
  assert.equal(L.vorratHinweise(p, MO).length, 0);
});

test("Tageszeit: fettlösliche Stoffe zu einer Mahlzeit mit Fett", () => {
  assert.equal(L.tageszeitVorschlag(prod({ ingredients: [{ stoff: "Vitamin D3", amount: 20, unit: "µg" }] })).slot, "lunch");
  assert.equal(L.tageszeitVorschlag(prod({ withFat: true })).slot, "lunch");
  assert.equal(L.tageszeitVorschlag(prod({ ingredients: [{ stoff: "Vitamin B12", amount: 10, unit: "µg" }] })).slot, "breakfast");
});

/* ---------- Mengencheck ---------- */
test("Mengencheck addiert gleiche Wirkstoffe über alle Produkte und rechnet Einheiten um", () => {
  const a = prod({ amount: 2, ingredients: [{ stoff: "Magnesium", amount: 100, unit: "mg" }] });
  const b = prod({ amount: 1, ingredients: [{ stoff: "Magnesiumcitrat", amount: 0.1, unit: "g" }] });
  const d = prod({ amount: 1, ingredients: [{ stoff: "Vitamin D3", amount: 400, unit: "I.E." }] });
  const mc = L.mengenCheck(plan(a, b, d), MO, {});
  const mg = mc.stoffe.find(s => s.limit.key === "magnesium"), vd = mc.stoffe.find(s => s.limit.key === "vitamin d");
  assert.equal(mg.peak, 300);
  assert.equal(mg.over, true);
  assert.equal(vd.peak, 10); // 400 I.E. = 10 µg
  assert.equal(vd.over, false);
  assert.equal(mc.ueber.length, 1);
});

test("Mengencheck: EPA und DHA zählen zusammen, Grenze genau erreicht ist erlaubt", () => {
  const a = prod({ amount: 1, ingredients: [{ stoff: "EPA", amount: 0.5, unit: "g" }, { stoff: "DHA", amount: 1, unit: "g" }] });
  assert.equal(L.mengenCheck(plan(a), MO, {}).ueber.length, 0);
  a.ingredients[1].amount = 1.1;
  assert.equal(L.mengenCheck(plan(a), MO, {}).ueber.length, 1);
});

test("Mengencheck bei nicht täglicher Einnahme: Durchschnitt wird gezeigt, geprüft wird aber der Einnahmetag", () => {
  const a = prod({ amount: 1, weekdays: [1], ingredients: [{ stoff: "Zink", amount: 14, unit: "mg" }] }); // Durchschnitt 2 mg, Einnahmetag 14 mg
  const z = L.mengenCheck(plan(a), MO, {}).stoffe[0];
  assert.equal(z.avg, 2);
  assert.equal(z.peak, 14);
  assert.equal(z.over, true);
});

test("Mengencheck ignoriert pausierte Produkte und meldet unbekannte Einheiten", () => {
  const a = prod({ status: "paused", ingredients: [{ stoff: "Vitamin C", amount: 1000, unit: "mg" }] });
  assert.equal(L.mengenCheck(plan(a), MO, {}).stoffe.length, 0);
  const b = prod({ ingredients: [{ stoff: "Vitamin C", amount: 5, unit: "Tropfen" }] });
  assert.equal(L.mengenCheck(plan(b), MO, {}).unbekannt.length, 1);
});

test("Höchstmengen entsprechen der Tabelle", () => {
  const t = Object.fromEntries(L.LIMITS.map(l => [l.key, l.max + " " + l.unit]));
  assert.deepEqual(t, { "vitamin d": "20 µg", "vitamin k2": "25 µg", "vitamin b6": "0.9 mg", "vitamin b12": "25 µg", folsaeure: "200 µg", "vitamin c": "250 mg", magnesium: "250 mg", zink: "6.5 mg", "epa+dha": "1.5 g", kreatin: "3 g" });
});

/* ---------- Stopp-Regeln ---------- */
const sicher = (o) => Object.assign({ alter: 40, geschlecht: "w", schwanger: "nein", medikamente: "nein", erkrankung: "nein", allergien: {} }, o);

test("Stopp: keine Sicherheitsfrage verhindert Vorschläge, wenn alles passt gibt es keinen Stopp", () => {
  assert.equal(L.stoppCheck(sicher()).stopp, false);
});
test("Stopp: unter 18", () => { assert.deepEqual(L.stoppCheck(sicher({ alter: 17 })).gruende.map(g => g.id), ["minderjaehrig"]); assert.equal(L.stoppCheck(sicher({ alter: 18 })).stopp, false); });
test("Stopp: schwanger, stillend oder Kinderwunsch", () => assert.deepEqual(L.stoppCheck(sicher({ schwanger: "ja" })).gruende.map(g => g.id), ["schwanger"]));
test("Stopp: regelmäßige Medikamente", () => assert.deepEqual(L.stoppCheck(sicher({ medikamente: "ja" })).gruende.map(g => g.id), ["medikamente"]));
test("Stopp: Erkrankung", () => assert.deepEqual(L.stoppCheck(sicher({ erkrankung: "ja" })).gruende.map(g => g.id), ["erkrankung"]));
test("Stopp: jede unbeantwortete Pflichtfrage, auch „nicht angeben“", () => {
  for (const k of ["alter", "geschlecht", "schwanger", "medikamente", "erkrankung", "allergien"]) {
    for (const leer of [undefined, "skip"]) {
      const a = sicher(); a[k] = leer;
      const r = L.stoppCheck(a);
      assert.equal(r.stopp, true, k + " " + leer);
      assert.deepEqual(r.gruende.map(g => g.id), [k + "-fehlt"]);
    }
  }
  assert.equal(L.stoppCheck({}).stopp, true);
  assert.equal(L.stoppCheck(undefined).stopp, true);
});
test("Bei einem Stopp gibt es keine Vorschläge", () => {
  const r = L.vorschlaege(sicher({ schwanger: "ja", ernaehrung: "vegan" }), { heute: "2026-12-30" });
  assert.equal(r.stopp, true); assert.equal(r.liste.length, 0);
});

/* ---------- Vorschlagsregeln ---------- */
const K = (heute) => ({ heute });
const ids = (r) => r.liste.map(v => v.id);
const regel = (r, id) => r.liste.find(v => v.id === id);

test("Vegan: B12 sinnvoll mit Höchstmenge 25 µg", () => {
  const r = L.vorschlaege(sicher({ ernaehrung: "vegan", licht: "draussen", fisch: 0 }), K("2026-07-01"));
  assert.equal(regel(r, "b12-vegan").einstufung, "sinnvoll");
  assert.equal(regel(r, "b12-vegan").hoechst.wert, 25);
  assert.equal(r.nichtsNoetig, false);
});
test("Vegetarisch: B12 möglich", () => assert.equal(regel(L.vorschlaege(sicher({ ernaehrung: "vegetarisch" }), K("2026-07-01")), "b12-vegetarisch").einstufung, "möglich"));
test("Allesesser: kein B12", () => assert.ok(!ids(L.vorschlaege(sicher({ ernaehrung: "alles" }), K("2026-07-01"))).some(i => i.startsWith("b12"))));
test("Selten Fisch: Omega-3 möglich, Fischallergie: kein Fischöl", () => {
  assert.equal(regel(L.vorschlaege(sicher({ ernaehrung: "alles", fisch: 0 }), K("2026-07-01")), "omega3-selten-fisch").einstufung, "möglich");
  const r = L.vorschlaege(sicher({ ernaehrung: "alles", fisch: 0, allergien: { fisch: true } }), K("2026-07-01"));
  assert.ok(!ids(r).includes("omega3-selten-fisch"));
  assert.equal(regel(r, "omega3-fischallergie").einstufung, "nicht empfohlen");
});
test("Regelmäßig Fisch: Omega-3 unnötig", () => assert.equal(regel(L.vorschlaege(sicher({ ernaehrung: "alles", fisch: 2 }), K("2026-07-01")), "omega3-genug-fisch").einstufung, "unnötig"));
test("Wenig Tageslicht: Vitamin D möglich mit 20 µg und Blutwert-Hinweis", () => {
  const v = regel(L.vorschlaege(sicher({ licht: "drinnen" }), K("2026-07-01")), "vitamin-d-wenig-licht");
  assert.equal(v.einstufung, "möglich"); assert.equal(v.hoechst.wert, 20); assert.match(v.dagegen, /Blutwert/);
});
test("Winterhalbjahr: Vitamin D möglich, im Sommer draußen unnötig", () => {
  assert.equal(regel(L.vorschlaege(sicher({ licht: "draussen" }), K("2026-12-30")), "vitamin-d-wenig-licht").einstufung, "möglich");
  assert.equal(regel(L.vorschlaege(sicher({ licht: "draussen" }), K("2026-07-01")), "vitamin-d-draussen").einstufung, "unnötig");
  assert.ok(!ids(L.vorschlaege(sicher({ licht: "draussen" }), K("2026-04-01"))).includes("vitamin-d-wenig-licht"));
  assert.ok(ids(L.vorschlaege(sicher({ licht: "draussen" }), K("2026-03-31"))).includes("vitamin-d-wenig-licht"));
  assert.ok(ids(L.vorschlaege(sicher({}), K("2026-10-01"))).includes("vitamin-d-wenig-licht"));
});
test("Krafttraining: Kreatin ab 3 Einheiten, höchstens 3 g", () => {
  assert.ok(!ids(L.vorschlaege(sicher({ kraft: 2 }), K("2026-07-01"))).includes("kreatin-kraft"));
  const v = regel(L.vorschlaege(sicher({ kraft: 3 }), K("2026-07-01")), "kreatin-kraft");
  assert.equal(v.einstufung, "möglich"); assert.equal(v.hoechst.wert, 3); assert.equal(v.hoechst.einheit, "g");
});
test("Eisen, Jod, Selen und hoch dosiertes Vitamin D werden nie vorgeschlagen, nur auf Klärung verwiesen", () => {
  const r = L.vorschlaege(sicher({ ernaehrung: "vegan", licht: "drinnen", kraft: 5, fisch: 0, mangel: "ja" }), K("2026-12-30"));
  const v = regel(r, "nur-mit-arzt");
  assert.equal(v.einstufung, "nicht empfohlen");
  for (const x of r.liste) if (/eisen|jod|selen/i.test(x.stoff)) assert.equal(x.einstufung, "nicht empfohlen");
  assert.equal(regel(r, "mangel-arzt").einstufung, "nicht empfohlen");
});
test("„Du brauchst wahrscheinlich nichts“ ist ein vollwertiges Ergebnis", () => {
  const r = L.vorschlaege(sicher({ ernaehrung: "alles", fisch: 2, licht: "draussen", kraft: 0 }), K("2026-07-01"));
  assert.equal(r.nichtsNoetig, true);
  assert.ok(r.liste.length >= 1);
});
test("Jeder Vorschlag zeigt Warum, Höchstmenge (falls vorhanden), Dagegen, Quelle, Einstufung", () => {
  const r = L.vorschlaege(sicher({ ernaehrung: "vegan", licht: "drinnen", kraft: 4, fisch: 0 }), K("2026-12-30"));
  for (const v of r.liste) {
    assert.ok(v.warum && v.dagegen && v.quelle.url.startsWith("https://") && v.quelle.name && v.geprueft, v.id);
    assert.ok(["sinnvoll", "möglich", "unnötig", "nicht empfohlen"].includes(v.einstufung), v.id);
  }
});
test("Regeln ohne Quelle werden nicht angezeigt", () => {
  const ohne = { id: "x", stoff: "X", einstufung: "möglich", gilt: () => true, warum: "w", dagegen: "d", quelle: null, geprueft: "2026-12-30" };
  const ohneLink = Object.assign({}, ohne, { id: "y", quelle: { name: "Hersteller", url: "" } });
  const mit = Object.assign({}, ohne, { id: "z", quelle: { name: "VZ", url: "https://www.verbraucherzentrale.de/" } });
  assert.deepEqual(L.sichtbareRegeln([ohne, ohneLink, mit]).map(r => r.id), ["z"]);
  assert.deepEqual(L.vorschlaege(sicher(), K("2026-12-30"), [ohne, ohneLink, mit]).liste.map(v => v.id), ["z"]);
});
test("Alle eingebauten Regeln haben eine Quelle mit Link und Prüfdatum, keine Marken oder Shops", () => {
  assert.equal(L.sichtbareRegeln().length, L.VORSCHLAG_REGELN.length);
  for (const r of L.VORSCHLAG_REGELN) assert.match(r.quelle.url, /^https:\/\/(www\.)?(verbraucherzentrale\.de|bfr\.bund\.de|dge\.de|efsa\.europa\.eu)\//, r.id);
});
test("Eigene Produkte: schon erreichte Höchstmenge stuft den Vorschlag auf „nicht empfohlen“", () => {
  const d = prod({ ingredients: [{ stoff: "Vitamin D3", amount: 20, unit: "µg" }] });
  const bestand = L.bestandAusPlan(plan(d), "2026-12-30");
  assert.equal(bestand["vitamin d"], 20);
  const v = regel(L.vorschlaege(sicher({ licht: "drinnen" }), { heute: "2026-12-30", bestand }), "vitamin-d-wenig-licht");
  assert.equal(v.einstufung, "nicht empfohlen"); assert.match(v.bereits, /schon 20 µg/);
});

/* ---------- Import ---------- */
test("Import prüft Version, Pflichtfelder und doppelte Kennungen und lässt unbekannte Felder weg", () => {
  assert.equal(L.validatePlan(null).ok, false);
  assert.equal(L.validatePlan({ version: 2, products: [] }).ok, false);
  assert.equal(L.validatePlan({ version: 1 }).ok, false);
  const p = prod({ extra: "x" });
  const ok = L.validatePlan({ version: 1, title: "Test", products: [p], notes: [{ id: "n1", name: "Zink", reason: "zu hoch" }] });
  assert.equal(ok.ok, true); assert.equal(ok.plan.products[0].extra, undefined); assert.equal(ok.plan.notes[0].reason, "zu hoch");
  const dopp = L.validatePlan({ version: 1, products: [p, Object.assign({}, p)] });
  assert.equal(dopp.ok, false); assert.match(dopp.errors.join(" "), /doppelt/);
  const schlecht = L.validatePlan({ version: 1, products: [{ id: "a", name: "A", amount: -1, unit: "x", slot: null, weekdays: [8], status: "active" }] });
  assert.equal(schlecht.ok, false);
});

test("Fragebogen: Pflichtfragen sind markiert, Antworttexte sind lesbar", () => {
  assert.deepEqual(L.FRAGEN.filter(f => f.sicherheit).map(f => f.id), ["alter", "geschlecht", "schwanger", "medikamente", "erkrankung", "allergien"]);
  assert.ok(L.FRAGEN.every(f => f.warum && f.frage));
  assert.ok(!L.FRAGEN.some(f => /gewicht|größe/i.test(f.id)));
  assert.equal(L.antwortText(L.FRAGEN[0], { alter: 40 }), "40 Jahre");
  assert.equal(L.antwortText(L.FRAGEN[5], { allergien: { fisch: true, soja: true } }), "Fisch, Soja");
  assert.equal(L.antwortText(L.FRAGEN[5], { allergien: {} }), "Keine");
  assert.equal(L.antwortText(L.FRAGEN[1], { geschlecht: "skip" }), "nicht angegeben");
});
