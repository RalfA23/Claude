/* Regeln für den Supplement-Plan. Feste, nachvollziehbare Regeln, kein Sprachmodell.
   Jede Regel hat: Bedingung (lesbar), Stoff, Begründung, Höchstmenge, Gegenargument, Quelle mit Link und Prüfdatum.
   Regeln ohne Quelle mit Link werden nicht angezeigt (siehe sichtbareRegeln in logik.js).
   Quellen: Verbraucherzentrale (VZ), Bundesinstitut für Risikobewertung (BfR), DGE, EFSA. Keine Hersteller, keine Shops.
   Stand der Prüfung steht je Regel in "geprueft". */

var DISCLAIMER = "Allgemeine Information, keine ärztliche Beratung.";

var Q_HOECHSTMENGEN = {
  name: "Verbraucherzentrale: Mikronährstoffe – Ab wann ist es zu viel? (BfR-Höchstmengenempfehlungen)",
  url: "https://www.verbraucherzentrale.de/node/13392"
};

/* Höchstmengen pro Tag aus Nahrungsergänzung, Erwachsene (BfR-Empfehlungen, rechtlich nicht verbindlich).
   alias: Anfang des Stoffnamens in kleinen Buchstaben. unit: Einheit der Höchstmenge. */
var LIMITS = [
  { key: "vitamin d", name: "Vitamin D", unit: "µg", max: 20, aliases: ["vitamin d", "cholecalciferol", "calciferol"], quelle: Q_HOECHSTMENGEN, geprueft: "2026-12-30" },
  { key: "vitamin k2", name: "Vitamin K2", unit: "µg", max: 25, aliases: ["vitamin k2", "menachinon", "menaquinon"], hinweis: "Bei gerinnungshemmenden Medikamenten nur nach Absprache mit der Praxis.", quelle: Q_HOECHSTMENGEN, geprueft: "2026-12-30" },
  { key: "vitamin b6", name: "Vitamin B6", unit: "mg", max: 0.9, aliases: ["vitamin b6", "pyridoxin"], quelle: Q_HOECHSTMENGEN, geprueft: "2026-12-30" },
  { key: "vitamin b12", name: "Vitamin B12", unit: "µg", max: 25, aliases: ["vitamin b12", "cobalamin", "methylcobalamin", "cyanocobalamin"], quelle: Q_HOECHSTMENGEN, geprueft: "2026-12-30" },
  { key: "folsaeure", name: "Folsäure", unit: "µg", max: 200, aliases: ["folsäure", "folsaeure", "folat"], hinweis: "In der Schwangerschaft gelten andere Werte, dann bitte mit der Praxis klären.", quelle: Q_HOECHSTMENGEN, geprueft: "2026-12-30" },
  { key: "vitamin c", name: "Vitamin C", unit: "mg", max: 250, aliases: ["vitamin c", "ascorbin"], quelle: Q_HOECHSTMENGEN, geprueft: "2026-12-30" },
  { key: "magnesium", name: "Magnesium", unit: "mg", max: 250, aliases: ["magnesium"], hinweis: "Auf zwei oder mehr Portionen verteilen.", quelle: Q_HOECHSTMENGEN, geprueft: "2026-12-30" },
  { key: "zink", name: "Zink", unit: "mg", max: 6.5, aliases: ["zink", "zinc"], quelle: Q_HOECHSTMENGEN, geprueft: "2026-12-30" },
  { key: "epa+dha", name: "EPA + DHA", unit: "g", max: 1.5, aliases: ["epa", "dha"], hinweis: "Höchstens 1,5 g aus allen Quellen, auch Lebensmitteln wie Fisch. Für Nahrungsergänzung bleibt dann nur etwa 1 g.", quelle: Q_HOECHSTMENGEN, geprueft: "2026-12-30" },
  { key: "kreatin", name: "Kreatin", unit: "g", max: 3, aliases: ["kreatin", "creatin"], quelle: { name: "Verbraucherzentrale: Kreatin – Wirkung, Risiken und was beim Kauf wichtig ist", url: "https://www.verbraucherzentrale.de/node/8089" }, geprueft: "2026-12-30" }
];

/* Fragebogen. sicherheit: Pflicht für Vorschläge. Typen: zahl, wahl, mehrfach. */
var FRAGEN = [
  { id: "alter", sicherheit: true, typ: "zahl", min: 0, max: 120, einheit: "Jahre", frage: "Wie alt bist du?", warum: "Unter 18 Jahren gelten andere Mengen, dann ist die Arztpraxis die richtige Stelle." },
  { id: "geschlecht", sicherheit: true, typ: "wahl", frage: "Welches Geschlecht trägst du ein?", warum: "Manche Empfehlungen unterscheiden sich zwischen Frauen und Männern.", optionen: [{ v: "w", t: "weiblich" }, { v: "m", t: "männlich" }, { v: "d", t: "divers" }] },
  { id: "schwanger", sicherheit: true, typ: "wahl", frage: "Bist du schwanger, stillst du oder hast du Kinderwunsch?", warum: "In dieser Zeit gelten eigene Werte. Dafür gebe ich bewusst keine Vorschläge.", optionen: [{ v: "nein", t: "Nein" }, { v: "ja", t: "Ja" }] },
  { id: "medikamente", sicherheit: true, typ: "wahl", frage: "Nimmst du regelmäßig Medikamente?", warum: "Manche Stoffe wirken mit Medikamenten zusammen. Namen brauche ich nicht, nur ja oder nein.", optionen: [{ v: "nein", t: "Nein" }, { v: "ja", t: "Ja" }] },
  { id: "erkrankung", sicherheit: true, typ: "wahl", frage: "Hast du eine Erkrankung an Niere, Leber, Herz oder Schilddrüse, Nierensteine oder eine andere chronische Erkrankung?", warum: "Dann sollte die Praxis entscheiden, was für dich passt. Nur ja oder nein.", optionen: [{ v: "nein", t: "Nein" }, { v: "ja", t: "Ja" }] },
  { id: "allergien", sicherheit: true, typ: "mehrfach", frage: "Hast du Allergien oder Unverträglichkeiten?", warum: "Damit ich nichts vorschlage, das du nicht verträgst, zum Beispiel Fischöl bei Fischallergie.", optionen: [{ v: "fisch", t: "Fisch" }, { v: "lactose", t: "Lactose" }, { v: "soja", t: "Soja" }, { v: "andere", t: "Andere" }], keine: "Keine" },
  { id: "ernaehrung", typ: "wahl", frage: "Wie ernährst du dich?", warum: "Bei veganer oder vegetarischer Ernährung fehlen bestimmte Stoffe eher.", optionen: [{ v: "alles", t: "Ich esse alles" }, { v: "vegetarisch", t: "Vegetarisch" }, { v: "vegan", t: "Vegan" }] },
  { id: "fisch", typ: "zahl", min: 0, max: 21, einheit: "mal pro Woche", frage: "Wie oft isst du pro Woche Fisch?", warum: "Fetter Seefisch liefert Omega-3. Wer regelmäßig Fisch isst, braucht meist keine Kapseln." },
  { id: "milch", typ: "zahl", min: 0, max: 50, einheit: "mal pro Woche", frage: "Wie oft isst oder trinkst du pro Woche Milchprodukte?", warum: "Milchprodukte liefern zum Beispiel Vitamin B12. Das ist für Vegetarier wichtig." },
  { id: "licht", typ: "wahl", frage: "Bist du tagsüber überwiegend drinnen oder regelmäßig draußen?", warum: "Vitamin D bildet die Haut mit Tageslicht. Wer viel draußen ist, braucht meist weniger.", optionen: [{ v: "drinnen", t: "Überwiegend drinnen" }, { v: "draussen", t: "Regelmäßig draußen" }] },
  { id: "kraft", typ: "zahl", min: 0, max: 14, einheit: "Einheiten pro Woche", frage: "Wie viele Krafttrainings-Einheiten machst du pro Woche?", warum: "Kreatin kann nur bei regelmäßigem Krafttraining etwas bringen." },
  { id: "mangel", typ: "wahl", frage: "Wurde bei dir ärztlich ein Mangel festgestellt oder gibt es auffällige Blutwerte?", warum: "Dann legt die Praxis fest, was du nimmst. Die Angabe ist freiwillig.", optionen: [{ v: "nein", t: "Nein" }, { v: "ja", t: "Ja" }] },
  { id: "produkte", typ: "info", frage: "Hast du schon Produkte?", warum: "Trage sie unter „Produkte“ mit der Menge pro Stück laut Etikett ein. Dann rechne ich alle Wirkstoffe zusammen und prüfe die Höchstmengen." }
];

var EINSTUFUNGEN = ["sinnvoll", "möglich", "unnötig", "nicht empfohlen"];

function istWinterhalbjahr(heute) {
  var m = +String(heute).slice(5, 7);
  return m >= 10 || m <= 3;
}

/* Vorschlagsregeln. gilt(antworten, kontext) → true/false; kontext = {heute}. warum/dagegen dürfen Funktionen sein. */
var VORSCHLAG_REGELN = [
  {
    id: "b12-vegan", stoff: "Vitamin B12", einstufung: "sinnvoll", limit: "vitamin b12",
    bedingung: "Ernährung vegan",
    gilt: function (a) { return a.ernaehrung === "vegan"; },
    warum: "Vitamin B12 steckt praktisch nur in tierischen Lebensmitteln. Wer vegan isst, ergänzt es deshalb.",
    hoechst: { wert: 25, einheit: "µg", text: "Höchstens 25 µg pro Tag aus Nahrungsergänzung." },
    dagegen: "Pflanzliche Quellen wie Sauerkraut, Algen oder Hefe liefern kein verlässliches B12. Lass den Blutwert regelmäßig prüfen.",
    quelle: { name: "Verbraucherzentrale: Vegane Ernährung – welche Nahrungsergänzung ist sinnvoll?", url: "https://www.verbraucherzentrale.de/node/13323" }, geprueft: "2026-12-30"
  },
  {
    id: "b12-vegetarisch", stoff: "Vitamin B12", einstufung: "möglich", limit: "vitamin b12",
    bedingung: "Ernährung vegetarisch",
    gilt: function (a) { return a.ernaehrung === "vegetarisch"; },
    warum: function (a) { return "Auch bei vegetarischer Ernährung kann die B12-Versorgung auf Dauer knapp werden." + (typeof a.milch === "number" && a.milch < 3 ? " Du isst wenig Milchprodukte, dann eher." : ""); },
    hoechst: { wert: 25, einheit: "µg", text: "Höchstens 25 µg pro Tag aus Nahrungsergänzung." },
    dagegen: "Ob du wirklich etwas brauchst, zeigt ein Blutwert. Lass ihn zuerst bei der Praxis prüfen.",
    quelle: { name: "BfR: Vitamin B12 bei pflanzenbasierter Ernährung besonders auf eine angemessene Versorgung achten", url: "https://www.bfr.bund.de/en/service/frequently-asked-questions/topic/vitamin-b12-bei-pflanzenbasierter-ernaehrung-besonders-auf-eine-angemessene-versorgung-achten" }, geprueft: "2026-12-30"
  },
  {
    id: "omega3-selten-fisch", stoff: "Omega-3 (EPA und DHA)", einstufung: "möglich", limit: "epa+dha",
    bedingung: "Fisch seltener als einmal pro Woche, keine Fischallergie, nicht vegan",
    gilt: function (a) { return typeof a.fisch === "number" && a.fisch < 1 && !(a.allergien && a.allergien.fisch) && a.ernaehrung !== "vegan"; },
    warum: "Du isst selten Fisch. Empfohlen sind ein bis zwei Portionen fetter Seefisch pro Woche, sonst fehlt dir Omega-3.",
    hoechst: { wert: 1.5, einheit: "g", text: "Höchstens 1,5 g EPA + DHA pro Tag aus allen Quellen, auch Lebensmitteln." },
    dagegen: "Gesunde brauchen laut Verbraucherzentrale keine Kapseln. Mehr Fisch auf dem Teller ist die erste Wahl.",
    quelle: { name: "Verbraucherzentrale: Sind Omega-3-Fettsäure-Kapseln eine sinnvolle Nahrungsergänzung?", url: "https://www.verbraucherzentrale.de/node/8585" }, geprueft: "2026-12-30"
  },
  {
    id: "omega3-vegan", stoff: "Omega-3 (EPA und DHA) aus Algenöl", einstufung: "möglich", limit: "epa+dha",
    bedingung: "Ernährung vegan",
    gilt: function (a) { return a.ernaehrung === "vegan"; },
    warum: "Wer vegan isst, bekommt kein EPA und DHA aus Fisch. Algenöl ist die pflanzliche Quelle.",
    hoechst: { wert: 1.5, einheit: "g", text: "Höchstens 1,5 g EPA + DHA pro Tag aus allen Quellen." },
    dagegen: "Gesunde brauchen laut Verbraucherzentrale keine Kapseln. Der Körper kann aus Leinöl oder Walnüssen selbst etwas EPA und DHA bilden, nur wenig.",
    quelle: { name: "Verbraucherzentrale: Sind Omega-3-Fettsäure-Kapseln eine sinnvolle Nahrungsergänzung?", url: "https://www.verbraucherzentrale.de/node/8585" }, geprueft: "2026-12-30"
  },
  {
    id: "omega3-fischallergie", stoff: "Fischöl", einstufung: "nicht empfohlen",
    bedingung: "Fischallergie",
    gilt: function (a) { return !!(a.allergien && a.allergien.fisch); },
    warum: "Du hast eine Fischallergie angegeben. Fischöl-Kapseln kommen deshalb nicht in Frage.",
    hoechst: null,
    dagegen: "Frag bei Unsicherheit die Arztpraxis oder Apotheke.",
    quelle: { name: "Verbraucherzentrale: Sind Omega-3-Fettsäure-Kapseln eine sinnvolle Nahrungsergänzung?", url: "https://www.verbraucherzentrale.de/node/8585" }, geprueft: "2026-12-30"
  },
  {
    id: "omega3-genug-fisch", stoff: "Omega-3 (EPA und DHA)", einstufung: "unnötig",
    bedingung: "Fisch mindestens einmal pro Woche, nicht vegan",
    gilt: function (a) { return typeof a.fisch === "number" && a.fisch >= 1 && a.ernaehrung !== "vegan"; },
    warum: "Du isst regelmäßig Fisch. Ein bis zwei Portionen fetter Seefisch pro Woche reichen.",
    hoechst: null,
    dagegen: "Kapseln brauchst du nicht.",
    quelle: { name: "Verbraucherzentrale: Sind Omega-3-Fettsäure-Kapseln eine sinnvolle Nahrungsergänzung?", url: "https://www.verbraucherzentrale.de/node/8585" }, geprueft: "2026-12-30"
  },
  {
    id: "vitamin-d-wenig-licht", stoff: "Vitamin D", einstufung: "möglich", limit: "vitamin d",
    bedingung: "überwiegend drinnen oder Winterhalbjahr (Oktober bis März)",
    gilt: function (a, k) { return a.licht === "drinnen" || istWinterhalbjahr(k.heute); },
    warum: function (a, k) { return a.licht === "drinnen" ? "Du bist überwiegend drinnen. Die Haut bildet Vitamin D mit Tageslicht, bei wenig Licht entsteht wenig." : "Im Winterhalbjahr bildet die Haut in Deutschland wenig Vitamin D."; },
    hoechst: { wert: 20, einheit: "µg", text: "Höchstens 20 µg (800 I.E.) pro Tag aus Nahrungsergänzung." },
    dagegen: "Für Gesunde gibt es keine allgemeine Einnahmeempfehlung, auch im Winter. Lass zuerst den Blutwert messen, das ist meist eine Selbstzahlerleistung. Mehr als 20 µg nur nach ärztlicher Klärung.",
    quelle: { name: "Verbraucherzentrale: Vitamin D-Produkte – wann sind sie sinnvoll?", url: "https://www.verbraucherzentrale.de/node/5446" }, geprueft: "2026-12-30"
  },
  {
    id: "vitamin-d-draussen", stoff: "Vitamin D", einstufung: "unnötig",
    bedingung: "regelmäßig draußen und Sommerhalbjahr (April bis September)",
    gilt: function (a, k) { return a.licht === "draussen" && !istWinterhalbjahr(k.heute); },
    warum: "Du bist regelmäßig draußen und es ist Sommerhalbjahr. Dann bildet die Haut meist genug Vitamin D selbst.",
    hoechst: null,
    dagegen: "Nur Risikogruppen wie Menschen über 65 brauchen oft mehr. Ein Blutwert klärt das.",
    quelle: { name: "Verbraucherzentrale: Vitamin D-Produkte – wann sind sie sinnvoll?", url: "https://www.verbraucherzentrale.de/node/5446" }, geprueft: "2026-12-30"
  },
  {
    id: "kreatin-kraft", stoff: "Kreatin", einstufung: "möglich", limit: "kreatin",
    bedingung: "mindestens 3 Krafteinheiten pro Woche",
    gilt: function (a) { return typeof a.kraft === "number" && a.kraft >= 3; },
    warum: "Du trainierst mindestens dreimal pro Woche mit Kraft. Kreatin kann dann Kraft und Muskelmasse leicht steigern.",
    hoechst: { wert: 3, einheit: "g", text: "Höchstens 3 g pro Tag." },
    dagegen: "Etwa 20 bis 30 Prozent sprechen nicht darauf an. Regelmäßiges Training, Essen und Schlaf zählen viel mehr. Bei Nierenproblemen nicht ohne Praxis.",
    quelle: { name: "Verbraucherzentrale: Kreatin – Wirkung, Risiken und was beim Kauf wichtig ist", url: "https://www.verbraucherzentrale.de/node/8089" }, geprueft: "2026-12-30"
  },
  {
    id: "mangel-arzt", stoff: "Eigene Dosierung bei festgestelltem Mangel", einstufung: "nicht empfohlen",
    bedingung: "ärztlich festgestellter Mangel oder auffällige Blutwerte",
    gilt: function (a) { return a.mangel === "ja"; },
    warum: "Bei einem festgestellten Mangel legt die Praxis Stoff und Menge fest, nicht diese App.",
    hoechst: null,
    dagegen: "Du kannst den ärztlich abgestimmten Plan unter „Produkte“ von Hand eintragen und hier nutzen.",
    quelle: Q_HOECHSTMENGEN, geprueft: "2026-12-30"
  },
  {
    id: "nur-mit-arzt", stoff: "Eisen, Jod, Selen und hoch dosiertes Vitamin D", einstufung: "nicht empfohlen",
    bedingung: "immer",
    gilt: function () { return true; },
    warum: "Diese Stoffe schlage ich nie allein aus einem Fragebogen vor. Zu viel oder zu wenig schadet, ob du etwas brauchst, zeigt nur ein Blutwert.",
    hoechst: null,
    dagegen: "Sprich mit der Arztpraxis, bevor du sie nimmst.",
    quelle: Q_HOECHSTMENGEN, geprueft: "2026-12-30"
  }
];
