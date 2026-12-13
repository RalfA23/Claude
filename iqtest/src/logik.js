/* Denktest: Aufgaben und Auswertung. Läuft im Browser und in Node-Tests.
   Kognitiv: Matrizen (Raven-Stil, regelbasiert erzeugt), Zahlenreihen, Wortanalogien, Schlussfolgern.
   Emotionale Intelligenz: vier Zweige nach dem Fähigkeitsmodell von Mayer und Salovey (wahrnehmen, nutzen, verstehen, handhaben),
   Situationsaufgaben im Stil von STEU/STEM und SJT. Ergebnisse sind Orientierungswerte, keine Diagnose. */
(function (root) {
  "use strict";

  /* ---------- Hilfen ---------- */
  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mischen(arr, seed) { const r = rng(seed), a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------- Matrizen ---------- */
  // Eine Zelle: form (0 Kreis, 1 Quadrat, 2 Dreieck), fill (0 leer, 1 grau, 2 voll), size (0 klein, 1 mittel, 2 groß), count (0..2 = 1..3 Figuren).
  const ATTR = ["form", "fill", "size", "count"];
  const tab = f => [0, 1, 2].map(r => [0, 1, 2].map(c => f(r, c)));
  const R = {
    konst: v => tab(() => v),
    latein: (shift, base) => tab((r, c) => (base || [0, 1, 2])[(c + r * shift) % 3]),
    stufe: (rueck) => tab((r, c) => rueck ? 2 - c : c),
    zeile: vals => tab(r => vals[r]),
    summe: () => [[0, 0, 1], [0, 1, 2], [1, 0, 2]] // Anzahl: dritte Spalte = erste + zweite Anzahl
  };
  const MATRIZEN = [
    {regel: "Nur die Füllung ändert sich: in jeder Zeile leer, grau, voll.", form: R.konst(0), fill: R.stufe(), size: R.konst(1), count: R.konst(0)},
    {regel: "Die drei Formen kommen in jeder Zeile und Spalte genau einmal vor, alles andere bleibt gleich.", form: R.latein(1), fill: R.konst(1), size: R.konst(1), count: R.konst(0)},
    {regel: "Die Figuren werden nach rechts größer, und pro Zeile gibt es eine andere Anzahl (1, 2, 3).", form: R.konst(1), fill: R.konst(2), size: R.stufe(), count: R.zeile([0, 1, 2])},
    {regel: "Die Formen wandern zeilenweise im Kreis, die Füllung nimmt nach rechts zu.", form: R.latein(1), fill: R.stufe(), size: R.konst(1), count: R.konst(0)},
    {regel: "Form und Füllung wandern in jeder Zeile im Kreis, aber mit unterschiedlicher Verschiebung.", form: R.latein(1), fill: R.latein(2), size: R.konst(2), count: R.konst(1)},
    {regel: "Die Form ist pro Zeile gleich, die Größe wandert im Kreis, die Anzahl wächst nach rechts.", form: R.zeile([2, 0, 1]), fill: R.konst(1), size: R.latein(1), count: R.stufe()},
    {regel: "Form und Füllung wandern im Kreis, die Größe nimmt nach rechts ab.", form: R.latein(1), fill: R.latein(1, [2, 0, 1]), size: R.stufe(true), count: R.konst(0)},
    {regel: "Dritte Figur = Anzahl der ersten plus zweiten, die Form wandert im Kreis, die Füllung ist pro Zeile gleich, die Größe wandert gegenläufig.", form: R.latein(2), fill: R.zeile([1, 2, 0]), size: R.latein(2, [1, 0, 2]), count: R.summe()},
    {regel: "Die Formen wandern gegenläufig im Kreis, die Füllung nimmt nach rechts ab, in jedem Feld sind zwei Figuren.", form: R.latein(2), fill: R.stufe(true), size: R.konst(1), count: R.konst(1)},
    {regel: "Die Form ist pro Zeile gleich, die Füllung wandert im Kreis, die Figuren sind groß.", form: R.zeile([1, 2, 0]), fill: R.latein(1), size: R.konst(2), count: R.konst(0)},
    {regel: "Die Füllung ist pro Zeile gleich, die Größe wandert im Kreis, die Anzahl wächst nach rechts.", form: R.konst(2), fill: R.zeile([0, 1, 2]), size: R.latein(1), count: R.stufe()},
    {regel: "Form und Füllung wandern mit unterschiedlicher Verschiebung im Kreis, die Größe wächst nach rechts, es sind immer drei Figuren.", form: R.latein(1, [1, 2, 0]), fill: R.latein(2), size: R.stufe(), count: R.konst(2)},
    {regel: "Form und Größe wandern gegenläufig im Kreis, die Anzahl ist pro Zeile gleich (3, 1, 2).", form: R.latein(1), fill: R.konst(0), size: R.latein(2), count: R.zeile([2, 0, 1])},
    {regel: "Dritte Figur = Anzahl der ersten plus zweiten, die Form nimmt nach rechts ab, die Füllung ist pro Zeile gleich (voll, grau, leer).", form: R.stufe(true), fill: R.zeile([2, 1, 0]), size: R.konst(1), count: R.summe()},
    {regel: "Immer Kreise: Die Füllung wandert im Kreis, die Größe gegenläufig, die Anzahl nimmt nach rechts ab.", form: R.konst(0), fill: R.latein(1), size: R.latein(2), count: R.stufe(true)},
    {regel: "Die Form ist pro Zeile gleich, die Größe nimmt nach rechts ab, die Anzahl wandert im Kreis, alles ist voll.", form: R.zeile([0, 1, 2]), fill: R.konst(2), size: R.stufe(true), count: R.latein(1)}
  ];
  function zelle(spec, r, c) { return {form: spec.form[r][c], fill: spec.fill[r][c], size: spec.size[r][c], count: spec.count[r][c]}; }
  function gleich(a, b) { return ATTR.every(k => a[k] === b[k]); }
  function matrixAufgabe(spec, i) {
    const id = "m" + (i + 1), richtig = zelle(spec, 2, 2);
    const sicht = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) sicht.push(r === 2 && c === 2 ? null : zelle(spec, r, c));
    const kand = [];
    ATTR.forEach(k => { for (let v = 0; v < 3; v++) if (v !== richtig[k]) kand.push(Object.assign({}, richtig, {[k]: v})); });
    const opts = [richtig].concat(mischen(kand, hash(id)).slice(0, 5));
    const m = mischen(opts.map((o, j) => ({o, j})), hash(id + "x"));
    return {id, bereich: "matrizen", art: "matrix", frage: "Welche Figur gehört in das leere Feld?", sicht, optionen: m.map(x => x.o), richtig: m.findIndex(x => x.j === 0), erkl: spec.regel};
  }

  /* ---------- Zahlenreihen ---------- */
  const fibo = n => { let a = 1, b = 1; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; };
  const REIHEN = [
    {n: 4, f: i => 2 * (i + 1), o: [9, 10, 11, 12, 14], erkl: "Jedes Mal +2."},
    {n: 4, f: i => 3 * Math.pow(2, i), o: [30, 36, 42, 48, 96], erkl: "Jede Zahl wird verdoppelt."},
    {n: 4, f: i => (i + 1) * (i + 1), o: [20, 24, 25, 30, 36], erkl: "Quadratzahlen: 1², 2², 3², 4², 5²."},
    {n: 5, f: fibo, o: [7, 8, 9, 10, 13], erkl: "Jede Zahl ist die Summe der beiden davor (Fibonacci)."},
    {n: 5, f: i => 1 + i * (i + 1) / 2, o: [14, 15, 16, 17, 18], erkl: "Die Abstände wachsen: +1, +2, +3, +4, dann +5."},
    {n: 4, f: i => 3 * Math.pow(2, i) - 1, o: [41, 45, 46, 47, 48], erkl: "Mal 2, plus 1: 2, 5, 11, 23, 47."},
    {n: 5, f: i => Math.pow(2, i) + 1, o: [31, 33, 34, 35, 37], erkl: "Zweierpotenz plus 1: 2, 3, 5, 9, 17, 33. Die Abstände verdoppeln sich."},
    {n: 7, f: i => i % 2 === 0 ? 3 * (i / 2 + 1) : 5 * ((i - 1) / 2 + 1), o: [18, 19, 20, 21, 24], erkl: "Zwei Reihen im Wechsel: 3, 6, 9, 12 (+3) und 5, 10, 15, 20 (+5)."},
    {n: 5, f: i => 5 + 4 * i, o: [23, 24, 25, 26, 29], erkl: "Jedes Mal +4."},
    {n: 4, f: i => 81 / Math.pow(3, i), o: [0, 1, 2, 6, 9], erkl: "Jede Zahl wird durch 3 geteilt."},
    {n: 5, f: i => Math.pow(i + 1, 3), o: [196, 200, 216, 225, 256], erkl: "Kubikzahlen: 1³, 2³, 3³, 4³, 5³, 6³."},
    {n: 5, f: i => { let a = 2; for (let k = 0; k < i; k++) a = k % 2 === 0 ? a * 2 : a + 2; return a; }, o: [16, 26, 28, 30, 32], erkl: "Abwechselnd mal 2 und plus 2: 2, 4, 6, 12, 14, 28."},
    {n: 5, f: i => 100 - i * i, o: [72, 75, 76, 77, 80], erkl: "Die Abstände sind −1, −3, −5, −7, dann −9."},
    {n: 5, f: i => (i + 1) * (i + 2) / 2, o: [19, 20, 21, 22, 25], erkl: "Dreieckszahlen: die Abstände wachsen um 1 (+2, +3, +4, +5, dann +6)."},
    {n: 5, f: i => 7 + 3 * i, o: [20, 21, 22, 23, 25], erkl: "Jedes Mal +3."},
    {n: 6, f: i => i % 2 === 0 ? 20 - 4 * (i / 2) : 3 + 3 * ((i - 1) / 2), o: [8, 9, 10, 12, 15], erkl: "Zwei Reihen im Wechsel: 20, 16, 12, 8 (−4) und 3, 6, 9 (+3)."}
  ];
  function reihenAufgabe(s, i) {
    const id = "z" + (i + 1), reihe = Array.from({length: s.n}, (_, k) => s.f(k)), antwort = s.f(s.n);
    const o = mischen(s.o, hash(id));
    return {id, bereich: "reihen", art: "text", frage: reihe.join(", ") + ", ?", optionen: o.map(String), richtig: o.indexOf(antwort), erkl: s.erkl, antwort};
  }

  /* ---------- Wortanalogien ---------- */
  const ANALOGIEN = [
    ["Hand : Finger = Fuß : ?", ["Zehe", "Bein", "Schuh", "Knie", "Sohle"], 0, "Finger sind Teile der Hand, Zehen Teile des Fußes."],
    ["Schlüssel : öffnen = Schere : ?", ["nähen", "schneiden", "kleben", "falten", "messen"], 1, "Das Werkzeug und seine Handlung."],
    ["Insel : Archipel = Baum : ?", ["Ast", "Holz", "Wald", "Blatt", "Garten"], 2, "Viele Inseln bilden einen Archipel, viele Bäume einen Wald."],
    ["Autor : Roman = Komponist : ?", ["Orchester", "Sinfonie", "Dirigent", "Notenblatt", "Konzertsaal"], 1, "Der Urheber und sein Werk."],
    ["Thermometer : Temperatur = Kompass : ?", ["Magnet", "Norden", "Nadel", "Richtung", "Karte"], 3, "Das Messgerät und die Größe, die es anzeigt."],
    ["Mut : Feigheit = Großzügigkeit : ?", ["Verschwendung", "Armut", "Geiz", "Neid", "Güte"], 2, "Gegensatzpaare."],
    ["Dürre : Wasser = Hunger : ?", ["Fülle", "Gier", "Sattheit", "Nahrung", "Appetit"], 3, "Dürre ist ein Mangel an Wasser, Hunger ein Mangel an Nahrung."],
    ["Prolog : Epilog = Auftakt : ?", ["Takt", "Beginn", "Abschluss", "Pause", "Melodie"], 2, "Vorspiel und Nachspiel, Anfang und Ende."],
    ["Auge : Sehen = Ohr : ?", ["Hören", "Laut", "Musik", "Kopf", "Schall"], 0, "Das Organ und seine Aufgabe."],
    ["Raupe : Schmetterling = Kaulquappe : ?", ["Teich", "Frosch", "Fisch", "Wasser", "Molch"], 1, "Larve und fertiges Tier."],
    ["Zeitung : Redakteur = Film : ?", ["Kino", "Regisseur", "Schauspieler", "Popcorn", "Leinwand"], 1, "Das Werk und der, der es verantwortlich gestaltet."],
    ["Hitze : Schwitzen = Kälte : ?", ["Frieren", "Winter", "Eis", "Mantel", "Schnee"], 0, "Reiz und körperliche Reaktion."],
    ["Fisch : Schwarm = Schaf : ?", ["Wolle", "Herde", "Hirte", "Weide", "Lamm"], 1, "Die Gruppe der jeweiligen Tiere."],
    ["lang : kurz = breit : ?", ["groß", "weit", "schmal", "dick", "eng"], 2, "Gegensatzpaare."],
    ["Pilot : Flugzeug = Kapitän : ?", ["Hafen", "Schiff", "Meer", "Crew", "Anker"], 1, "Wer das Fahrzeug führt."],
    ["Bäcker : Brot = Tischler : ?", ["Holz", "Möbel", "Säge", "Werkstatt", "Nagel"], 1, "Der Handwerker und sein Erzeugnis."]
  ].map((a, i) => ({id: "a" + (i + 1), bereich: "analogien", art: "text", frage: a[0], optionen: a[1], richtig: a[2], erkl: a[3]}));

  /* ---------- Schlussfolgern ---------- */
  const JNV = ["Ja, das folgt sicher", "Nein, das ist sicher falsch", "Das lässt sich aus den Angaben nicht sagen"];
  const SCHLUSS = [
    ["Alle Bloops sind Razzies. Alle Razzies sind Lazzies. Sind alle Bloops Lazzies?", JNV, 0, "Kettenschluss: Bloops sind Razzies, und Razzies sind Lazzies."],
    ["Alle Äpfel sind Obst. Manches Obst ist sauer. Sind manche Äpfel sauer?", JNV, 2, "Das saure Obst könnten ganz andere Früchte sein, ein Schluss auf Äpfel ist nicht erlaubt."],
    ["Anna ist größer als Ben. Ben ist größer als Clara. Dora ist kleiner als Clara. Wer ist am kleinsten?", ["Anna", "Ben", "Clara", "Dora"], 3, "Reihenfolge: Anna, Ben, Clara, Dora."],
    ["Anna ist älter als Ben. Clara ist jünger als Ben. Dora ist älter als Anna. Wer ist die zweitälteste Person?", ["Anna", "Ben", "Clara", "Dora"], 0, "Reihenfolge von alt nach jung: Dora, Anna, Ben, Clara."],
    ["Wenn es regnet, ist die Straße nass. Die Straße ist nass. Hat es geregnet?", JNV, 2, "Nass kann sie auch aus anderen Gründen sein (Reinigungswagen, Rohrbruch). Aus der Folge lässt sich die Ursache nicht sicher ableiten."],
    ["Wenn der Alarm auslöst, geht das Licht an. Das Licht ist nicht an. Was folgt?", ["Der Alarm hat ausgelöst", "Der Alarm hat nicht ausgelöst", "Das Licht ist kaputt", "Es lässt sich nichts sagen"], 1, "Wäre der Alarm ausgelöst worden, wäre das Licht an. Es ist nicht an, also kein Alarm."],
    ["Alle Katzen sind Säugetiere. Kein Säugetier hat Federn. Hat eine Katze Federn?", JNV, 1, "Katzen sind Säugetiere, und Säugetiere haben keine Federn."],
    ["Manche Lehrer sind Musiker. Alle Musiker sind kreativ. Sind manche Lehrer kreativ?", JNV, 0, "Die Lehrer, die Musiker sind, sind damit auch kreativ."],
    ["Ben ist schneller als Carl. Eva ist langsamer als Carl. Fiona ist langsamer als Eva. Wer ist am zweitschnellsten?", ["Ben", "Carl", "Eva", "Fiona"], 1, "Reihenfolge von schnell nach langsam: Ben, Carl, Eva, Fiona."],
    ["Wenn ich Kaffee trinke, kann ich nicht einschlafen. Ich kann einschlafen. Was folgt?", ["Ich habe Kaffee getrunken", "Ich habe keinen Kaffee getrunken", "Ich habe Tee getrunken", "Es lässt sich nichts sagen"], 1, "Wer einschlafen kann, hat keinen Kaffee getrunken (Umkehrschluss der Bedingung)."],
    ["Alle Mitglieder des Clubs sind über 18. Mia ist 17. Ist Mia Mitglied?", JNV, 1, "Mia ist unter 18, also kann sie kein Mitglied sein."],
    ["Einige Ärzte sind Läufer. Alle Läufer sind fit. Sind alle Ärzte fit?", JNV, 2, "Fit sind sicher nur die Ärzte, die Läufer sind. Über die anderen sagen die Angaben nichts."]
  ].map((a, i) => ({id: "s" + (i + 1), bereich: "schluss", art: "text", frage: a[0], optionen: a[1], richtig: a[2], erkl: a[3]}));

  const BEREICHE = {
    matrizen: {name: "Matrizen", hinweis: "Figurenmuster erkennen und das fehlende Feld ergänzen (nach dem Vorbild der Raven-Matrizen)."},
    reihen: {name: "Zahlenreihen", hinweis: "Die Regel hinter der Reihe finden und die nächste Zahl bestimmen."},
    analogien: {name: "Wortanalogien", hinweis: "Dieselbe Beziehung wie im ersten Wortpaar im zweiten Paar finden."},
    schluss: {name: "Schlussfolgern", hinweis: "Nur aus den Angaben folgern, nicht aus Weltwissen."}
  };
  function kognitivPool() { return [].concat(MATRIZEN.map(matrixAufgabe), REIHEN.map(reihenAufgabe), ANALOGIEN, SCHLUSS); }

  /* ---------- Auswahl: bei jeder Teilnahme möglichst neue Aufgaben ---------- */
  // gesehen: {Aufgaben-Kennung: Zeitpunkt, zu dem sie zuletzt gezeigt wurde}. Je Bereich kommen zuerst ungesehene Aufgaben (zufällig), danach die am längsten nicht gesehenen.
  // Ohne seed ist die Auswahl fest (für Tests), der Browser übergibt einen Zufallswert.
  function waehle(pool, quote, gesehen, seed) {
    const g = gesehen || {}, r = rng(seed == null ? 1 : seed), out = [];
    Object.keys(quote).forEach(b => {
      const gruppe = pool.filter(a => a.bereich === b);
      const rang = mischen(gruppe, Math.floor(r() * 4294967296)).sort((x, y) => (g[x.id] || 0) - (g[y.id] || 0));
      rang.slice(0, quote[b]).sort((x, y) => gruppe.indexOf(x) - gruppe.indexOf(y)).forEach(a => out.push(a));
    });
    return out;
  }
  const KOG_N = {matrizen: 8, reihen: 8, analogien: 8, schluss: 6};
  function kognitiv(gesehen, seed) { return waehle(kognitivPool(), KOG_N, gesehen, seed); }

  /* ---------- Emotionale Intelligenz ---------- */
  // Optionen: [Text, Punkte]. Genau eine beste Antwort (1), die übrigen 0 bis 0,5. Die Bewertung folgt der Fachliteratur (Konsens-/Expertenschlüssel), nicht einer Normstichprobe.
  const ZWEIGE = {
    wahrnehmen: {name: "Emotionen wahrnehmen", hinweis: "Aus Mimik, Körper, Stimme und Verhalten erkennen, was jemand fühlt.", tipp: "Achte im Alltag bewusst auf Stimme, Haltung und Blick, nicht nur auf die Worte."},
    nutzen: {name: "Emotionen nutzen", hinweis: "Welche Stimmung unterstützt welche Aufgabe?", tipp: "Plane Aufgaben passend zur Stimmung: kreativ in guter Laune, prüfend in ruhiger Aufmerksamkeit."},
    verstehen: {name: "Emotionen verstehen", hinweis: "Wie entstehen Gefühle, wie verändern und mischen sie sich?", tipp: "Frage dich bei Reaktionen anderer: Was war vorher, was hat sie oder ihn getroffen, wohin entwickelt sich das Gefühl?"},
    handhaben: {name: "Emotionen handhaben", hinweis: "Mit eigenen und fremden Gefühlen so umgehen, dass das Ziel erreicht wird.", tipp: "Erst Gefühl wahrnehmen und benennen, dann in Ruhe handeln. Konkret und sachlich ansprechen statt reagieren."}
  };
  const EQ_ROH = [
    ["wahrnehmen", "Eine Kollegin spricht leise, schaut kaum hoch, die Schultern hängen, auf Fragen antwortet sie nur mit einem Wort. Was fühlt sie am ehesten?", [["Niedergeschlagenheit", 1], ["Erschöpfung", 0.5], ["Begeisterung", 0], ["Wut", 0]]],
    ["wahrnehmen", "Dein Freund ballt die Fäuste, presst die Lippen zusammen, seine Stimme wird laut und abgehackt. Was fühlt er am ehesten?", [["Wut", 1], ["Angst", 0.25], ["Freude", 0], ["Langeweile", 0]]],
    ["wahrnehmen", "Jemand reißt die Augen auf, weicht einen Schritt zurück und hält kurz den Atem an. Was fühlt die Person am ehesten?", [["Schreck", 1], ["Angst", 0.5], ["Stolz", 0], ["Langeweile", 0]]],
    ["wahrnehmen", "Ein Teammitglied lächelt beim Lob des Chefs, die Augen bleiben ernst, die Arme sind verschränkt, es sagt „Danke, schön“. Was passt am besten?", [["Höflichkeit, aber innerlich Unbehagen", 1], ["Verlegenheit", 0.5], ["Reine Freude", 0], ["Verachtung", 0]]],
    ["wahrnehmen", "Am Telefon sagt dein Vater „Mir geht’s gut“, aber die Stimme ist flach und er seufzt zwischen den Sätzen. Was ist am wahrscheinlichsten?", [["Er verbirgt Sorge oder Traurigkeit", 1], ["Er ist müde, mehr nicht", 0.25], ["Er ist guter Dinge", 0], ["Er ist wütend auf dich", 0]]],
    ["wahrnehmen", "Ein Kind strahlt, hüpft auf der Stelle und erzählt schnell und laut von seinem Zeugnis. Was fühlt es am ehesten?", [["Freude und Stolz", 1], ["Verlegenheit", 0.25], ["Nervosität vor Strafe", 0], ["Gleichgültigkeit", 0]]],

    ["nutzen", "Du sollst in einer Stunde viele neue Ideen für eine Kampagne sammeln. Welche Stimmung hilft dir dabei am ehesten?", [["Heiter und gelöst", 1], ["Ruhig und nüchtern", 0.5], ["Gereizt", 0], ["Ängstlich", 0]]],
    ["nutzen", "Du musst einen Vertrag auf kleine Fehler durchsehen. Welche Stimmung ist dafür am nützlichsten?", [["Ruhig, konzentriert und etwas kritisch", 1], ["Leicht skeptisch und wachsam", 0.5], ["Überschwänglich", 0], ["Verträumt", 0]]],
    ["nutzen", "Eine Freundin trauert. Wie stellst du dich innerlich auf das Gespräch ein?", [["Mitfühlend und ruhig, bereit zuzuhören", 1], ["Aufmunternd und locker, damit sie lacht", 0.25], ["Sachlich, mit Lösungen im Kopf", 0.25], ["Ungeduldig, damit es schnell geht", 0]]],
    ["nutzen", "Vor einem wichtigen Vortrag bist du aufgeregt. Welche Sichtweise hilft nach Studien am meisten?", [["„Die Aufregung ist Energie, die mich wach macht.“", 1], ["„Ich muss unbedingt sofort ruhig werden.“", 0.25], ["„Ich versuche, gar nichts zu fühlen.“", 0], ["„Ich sage lieber ab.“", 0]]],

    ["verstehen", "Jan hat monatelang auf eine Beförderung hingearbeitet. Heute erfährt er, dass die Stelle extern vergeben wurde. Was fühlt er am wahrscheinlichsten?", [["Enttäuschung", 1], ["Ärger", 0.5], ["Stolz", 0], ["Erleichterung", 0]]],
    ["verstehen", "Mara hat einen Fehler gemacht, der einem Kollegen Mehrarbeit verursacht. Sie merkt es gerade. Was fühlt sie am wahrscheinlichsten?", [["Schuldgefühl", 1], ["Scham", 0.5], ["Neid", 0], ["Langeweile", 0]]],
    ["verstehen", "Lisa ärgert sich leicht über einen verspäteten Bus. Dann verpasst sie deswegen ein wichtiges Vorstellungsgespräch. Wie entwickelt sich ihr Gefühl am wahrscheinlichsten?", [["Der Ärger steigert sich zu Wut oder Verzweiflung", 1], ["Der Ärger bleibt gleich", 0.25], ["Der Ärger wird zu Stolz", 0], ["Der Ärger verschwindet", 0]]],
    ["verstehen", "Ein Mann hatte lange Angst vor einer Untersuchung, das Ergebnis ist unauffällig. Was folgt auf die Angst am ehesten?", [["Erleichterung", 1], ["Überraschung", 0.25], ["Neid", 0], ["Ekel", 0]]],
    ["verstehen", "Ein Vater sieht zum ersten Mal, wie sein Kind allein zur Schule geht. Was fühlt er am ehesten?", [["Stolz, gemischt mit leiser Sorge", 1], ["Nur Stolz", 0.5], ["Wut", 0], ["Verachtung", 0]]],
    ["verstehen", "Tim bekommt unerwartet ein Geschenk von einem Freund, mit dem er sich vor kurzem gestritten hat. Was fühlt er am ehesten?", [["Überraschung und Rührung", 1], ["Nur Überraschung", 0.5], ["Neid", 0], ["Langeweile", 0]]],

    ["handhaben", "Ein Kollege kritisiert dich vor dem ganzen Team scharf. Du bist wütend. Was ist die beste Reaktion?", [["Kurz durchatmen und ihn später unter vier Augen sachlich ansprechen", 1], ["Sofort ruhig widersprechen und die Kritik prüfen", 0.5], ["Schweigen und Groll hegen", 0.25], ["Zurückschreien", 0]]],
    ["handhaben", "Eine Freundin erzählt aufgelöst, dass ihr gekündigt wurde. Was hilft ihr am meisten?", [["Zuhören, ihr Gefühl benennen und fragen, was sie jetzt braucht", 1], ["Sofort Tipps geben, was sie jetzt tun sollte", 0.25], ["Sagen, so schlimm sei es doch nicht", 0], ["Das Thema wechseln", 0]]],
    ["handhaben", "Ein Teammitglied kommt zum dritten Mal zu spät, du ärgerst dich. Was tust du?", [["Unter vier Augen die Beobachtung und ihre Wirkung schildern und nach einer Lösung fragen", 1], ["Es ansprechen, aber mit deutlichem Vorwurf", 0.25], ["Weiter ignorieren", 0], ["Ihn vor dem Team bloßstellen", 0]]],
    ["handhaben", "Als Teamleitung erlebst du einen Streit zwischen zwei Kollegen. Was ist am sinnvollsten?", [["Beide getrennt anhören, dann ein moderiertes gemeinsames Gespräch", 1], ["Beide ermahnen, sich zusammenzureißen", 0.25], ["Abwarten, bis es sich legt", 0.25], ["Die Seite unterstützen, die du magst", 0]]],
    ["handhaben", "Du kommst gereizt nach Hause, dein Partner fragt harmlos, wie der Tag war. Was ist am besten?", [["Sagen, dass du angespannt bist und das nicht an ihm liegt, und kurz Pause machen", 1], ["Schweigen und dich zurückziehen", 0.25], ["Sagen, alles sei gut, und später explodieren", 0], ["Zurückfauchen", 0]]],
    ["handhaben", "Eine Kollegin erzählt von ihrer Beförderung, du bist neidisch. Was ist am besten?", [["Ehrlich gratulieren und dein Gefühl als Hinweis auf eigene Ziele nehmen", 1], ["Kurz gratulieren und nichts weiter dazu sagen", 0.5], ["Nicht antworten", 0.25], ["Den Erfolg kleinreden", 0]]],
    ["wahrnehmen", "Ein Kunde atmet hörbar aus, reibt sich die Stirn und sagt knapp: „Das geht so nicht weiter.“ Was fühlt er am ehesten?", [["Genervtheit und Anspannung", 1], ["Traurigkeit", 0.25], ["Begeisterung", 0], ["Gelassenheit", 0]]],
    ["wahrnehmen", "Eine Nachbarin wippt mit dem Fuß, dreht an ihrem Ring und schaut immer wieder zur Tür, bevor ihr Besuch kommt. Was fühlt sie am ehesten?", [["Nervosität", 1], ["Langeweile", 0.25], ["Wut", 0], ["Trauer", 0]]],
    ["wahrnehmen", "Dein Sohn schaut zu Boden, zieht die Schultern hoch und sagt leise: „Ich habe die Vase kaputt gemacht.“ Was fühlt er am ehesten?", [["Scham und Schuld", 1], ["Angst vor Ärger", 0.5], ["Stolz", 0], ["Freude", 0]]],
    ["nutzen", "Du musst eine unangenehme Nachricht überbringen. Welche innere Haltung hilft am meisten?", [["Ruhig, klar und freundlich", 1], ["Betont fröhlich, um es zu überspielen", 0.25], ["Gereizt, um es hinter sich zu bringen", 0], ["Möglichst gar nichts fühlen", 0]]],
    ["nutzen", "Du brauchst Energie für ein Workout nach einem langen Tag. Was hilft am ehesten?", [["Aktivierende Musik und ein kurzes Warm-up", 1], ["Ruhige, langsame Musik", 0.25], ["Noch eine Stunde grübeln", 0], ["Warten, bis die Laune von selbst kommt", 0]]],
    ["nutzen", "Du musst eine schwierige Entscheidung treffen und bist gerade sehr wütend. Was ist klug?", [["Abkühlen lassen und später entscheiden", 1], ["Andere entscheiden lassen", 0.25], ["Sofort entscheiden, solange die Energie da ist", 0], ["Die Wut unterdrücken und sofort entscheiden", 0]]],
    ["nutzen", "Du suchst eine Lösung für ein festgefahrenes Problem. Welcher Zustand hilft nach Studien am ehesten?", [["Entspannt und offen, etwa nach einem Spaziergang", 1], ["Möglichst angespannt, damit man wach bleibt", 0.25], ["Unter starkem Zeitdruck", 0], ["Müde und gereizt", 0]]],
    ["verstehen", "Eva wartet seit Wochen auf die Antwort auf ihre Bewerbung. Heute kommt die Zusage. Was fühlt sie am wahrscheinlichsten?", [["Freude und Erleichterung", 1], ["Nur Freude", 0.5], ["Neid", 0], ["Ekel", 0]]],
    ["verstehen", "Paul hat einem Kollegen etwas Persönliches anvertraut, und der hat es weitererzählt. Was fühlt Paul am wahrscheinlichsten?", [["Gekränktheit und Ärger", 1], ["Nur Ärger", 0.5], ["Stolz", 0], ["Langeweile", 0]]],
    ["verstehen", "Eine Läuferin hat monatelang trainiert und gewinnt den Wettkampf knapp. Welche Gefühle folgen am wahrscheinlichsten?", [["Freude, Stolz und Erschöpfung", 1], ["Nur Erschöpfung", 0.25], ["Neid", 0], ["Ekel", 0]]],
    ["handhaben", "Dein Chef gibt dir kurz vor Feierabend eine Aufgabe, die du heute nicht schaffst. Du bist verärgert. Was ist am besten?", [["Ehrlich sagen, was heute machbar ist, und einen Termin vorschlagen", 1], ["Wortlos bis spät arbeiten", 0.25], ["Zusagen und es dann liegen lassen", 0], ["Laut protestieren", 0]]],
    ["handhaben", "Dein Kind weint, weil sein Spielzeug kaputtgegangen ist. Was hilft am meisten?", [["Das Gefühl benennen, trösten und dann gemeinsam nach einer Lösung schauen", 1], ["Sofort ein neues kaufen", 0.25], ["Ablenken, ohne darüber zu sprechen", 0.25], ["Sagen, es sei doch nur ein Spielzeug", 0]]],
    ["handhaben", "Ein Freund sagt kurzfristig ab, du hattest dich sehr gefreut und bist enttäuscht. Was ist am besten?", [["Die Enttäuschung freundlich sagen und einen neuen Termin ausmachen", 1], ["Sagen, alles sei in Ordnung, und innerlich grollen", 0.25], ["Ihn ein paar Tage ignorieren", 0], ["Ihm Vorwürfe machen", 0]]],
    ["wahrnehmen", "Eine Mitarbeiterin lächelt breit, klatscht in die Hände und redet schneller als sonst, nachdem sie die Nachricht über das neue Projekt gelesen hat. Was fühlt sie am ehesten?", [["Begeisterung", 1], ["Erleichterung", 0.25], ["Wut", 0], ["Müdigkeit", 0]]],
    ["wahrnehmen", "Dein Bruder meidet deinen Blick, spricht stockend und knetet seine Hände, als er dir von seiner Kündigung erzählt. Was fühlt er am ehesten?", [["Scham und Unsicherheit", 1], ["Gleichgültigkeit", 0], ["Stolz", 0], ["Wut", 0.25]]],
    ["wahrnehmen", "Eine Passantin rümpft die Nase, zieht die Oberlippe hoch und wendet sich ab, als sie an einer Mülltonne vorbeigeht. Was fühlt sie am ehesten?", [["Ekel", 1], ["Angst", 0], ["Trauer", 0], ["Überraschung", 0.25]]],
    ["verstehen", "Anna hat ihrer Freundin zugesagt zu helfen, vergisst es aber. Als sie es merkt, ist die Freundin schon verärgert. Wie entwickelt sich Annas Gefühl am wahrscheinlichsten?", [["Schuldgefühl, das zur Entschuldigung drängt", 1], ["Gleichgültigkeit", 0], ["Stolz", 0], ["Neid", 0.0]]],
    ["verstehen", "Ein Mann steht lange vor einem Vorstellungsgespräch unter Spannung. Direkt danach merkt er, dass es gut gelaufen ist. Was folgt am ehesten?", [["Erleichterung, dann vorsichtige Freude", 1], ["Sofort Langeweile", 0], ["Ekel", 0], ["Trauer", 0.25]]],
    ["verstehen", "Sophie sieht, wie die Kollegin vor ihr für die gemeinsame Idee gelobt wird. Was fühlt sie am wahrscheinlichsten?", [["Ärger und Neid, vielleicht mit Kränkung", 1], ["Reine Freude", 0.25], ["Langeweile", 0], ["Erleichterung", 0]]],
    ["handhaben", "Dein Partner hat vergessen, dass ihr zum Essen verabredet wart. Du bist verletzt. Was ist am besten?", [["Sagen, dass dich das verletzt hat, und fragen, was passiert ist", 1], ["Nichts sagen und beleidigt sein", 0], ["Ihn beschuldigen, dir nie zuzuhören", 0.25], ["Es herunterspielen und innerlich weiter grollen", 0.25]]],
    ["handhaben", "Du bist vor einer Prüfung sehr nervös. Was hilft am meisten?", [["Langsam atmen, die Nervosität als Anspannung akzeptieren und sich auf die erste Aufgabe konzentrieren", 1], ["Sich einreden, man sei überhaupt nicht nervös", 0.25], ["Noch schnell den ganzen Stoff wiederholen", 0.25], ["Die Prüfung absagen", 0]]],
    ["handhaben", "Eine Kollegin weint nach einem Gespräch mit dem Chef im Flur. Was ist am sinnvollsten?", [["Ruhig fragen, ob sie reden möchte, und ihr Raum lassen, falls nicht", 1], ["So tun, als hättest du nichts gesehen", 0.25], ["Ihr sofort sagen, dass sie sich nicht aufregen soll", 0], ["Andere im Team davon erzählen", 0]]]
  ];
  const EQ_N = {wahrnehmen: 6, nutzen: 4, verstehen: 6, handhaben: 6};
  function eqPool() {
    return EQ_ROH.map((a, i) => {
      const id = "e" + (i + 1), m = mischen(a[2].map((o, j) => ({o, j})), hash(id));
      return {id, bereich: a[0], art: "eq", frage: a[1], optionen: m.map(x => x.o[0]), punkte: m.map(x => x.o[1]), richtig: m.findIndex(x => x.o[1] === 1)};
    });
  }
  function eq(gesehen, seed) { return waehle(eqPool(), EQ_N, gesehen, seed); }


  /* ---------- Weitere Intelligenzen (AQ, CQ, SQ, DQ, körperlich, kreativ) ---------- */
  // Selbsteinschätzung auf fünf Stufen, eigene Formulierungen. Beleg: "gut" = validiertes Konstrukt mit Messinstrument, "teils" = verwandt erforscht, "schwach" = eher Schlagwort.
  const LIKERT = ["Trifft gar nicht zu", "Trifft eher nicht zu", "Teils, teils", "Trifft eher zu", "Trifft voll zu"];
  const MEHR = {
    aq: {name: "AQ · Durchhalten bei Rückschlägen", beleg: "teils", hinweis: "Der Adversity Quotient (Stoltz) ist populär, aber kaum unabhängig geprüft. Verwandt und gut erforscht ist Resilienz (z. B. Brief Resilience Scale). Hier eine Selbsteinschätzung.", tipp: "Frage dich nach Rückschlägen: Was kann ich beeinflussen, was betrifft nur diesen Bereich, wie lange soll das wirken?"},
    cq: {name: "CQ · Kulturelle Intelligenz", beleg: "gut", hinweis: "Cultural Intelligence ist als CQS (Ang, Van Dyne u. a. 2007) mit vier Faktoren validiert: Motivation, Wissen, Strategie, Handeln. Hier eine Kurzform in eigenen Worten, als Selbstauskunft.", tipp: "Lies, höre oder reise bewusst in andere Kulturen und frage, statt zu raten, was dort üblich ist."},
    sq_sozial: {name: "SQ · Soziale Kompetenz", beleg: "teils", hinweis: "Soziale Kompetenz ist gut erforscht (z. B. Social Skills Inventory), der Begriff „SQ“ ist aber kein Standardtest. Selbsteinschätzung.", tipp: "Übe kleine Kontakte: ansprechen, nachfragen, Spannungen früh ansprechen."},
    sq_sinn: {name: "SQ · Sinn und Werte (spirituell)", beleg: "schwach", hinweis: "Spirituelle Intelligenz ist als Intelligenz umstritten (kein Fähigkeitstest). Gemessen wird eher Sinnerleben und Wertebindung als Selbstauskunft.", tipp: "Schreibe auf, welche drei Werte du lebst und wo der Alltag davon abweicht."},
    dq: {name: "DQ · Digitale Kompetenz und Anstand", beleg: "schwach", hinweis: "„Digital Quotient“ ist ein Schlagwort. Die Fragen orientieren sich am EU-Rahmen DigComp (Information, Sicherheit, KI, Umgang miteinander). Selbsteinschätzung.", tipp: "Passwortmanager und Zwei-Faktor einrichten, bei KI-Antworten Quellen gegenprüfen."},
    koerper: {name: "Körperliche Intelligenz", beleg: "schwach", hinweis: "Gardners „körperlich-kinästhetische Intelligenz“ ist einflussreich, empirisch aber nicht als eigene Intelligenz belegt. Hier Selbsteinschätzung zu Geschicklichkeit und Körperwahrnehmung.", tipp: "Neue Bewegungsformen lernen (Tanz, Klettern, Handwerk) trainiert Koordination und Körpergefühl."},
    kreativ_selbst: {name: "Kreativität · Selbstbild", beleg: "teils", hinweis: "Wie kreativ du dich einschätzt. Das deckt sich nur mäßig mit gemessener Kreativität, daher die Aufgaben daneben.", tipp: "Setze dir Ideenmengen: zehn Lösungen für ein Problem, bevor du bewertest."},
    kreativ_aufg: {name: "Kreatives Denken · Aufgaben", beleg: "gut", hinweis: "Remote Associates Test (Mednick 1962): ein Wort finden, das zu drei anderen passt. Das ist ein validiertes Maß für kreatives Denken. Hier nur 6 eigene deutsche Aufgaben, also grob.", tipp: "Rätsel mit Wortverbindungen und Assoziationsspiele trainieren dieses Denken."}
  };
  const SK = (d, txt, rev) => [d, txt, !!rev];
  const SKALEN_ROH = [
    SK("aq", "Wenn etwas schiefgeht, sehe ich zuerst, was ich selbst daran ändern kann."),
    SK("aq", "Bei Rückschlägen übernehme ich meinen Teil der Verantwortung, ohne mich fertigzumachen."),
    SK("aq", "Ein Rückschlag in einem Bereich zieht bei mir schnell auch alles andere runter.", true),
    SK("aq", "Nach einer Niederlage brauche ich sehr lange, bis ich wieder Tritt fasse.", true),
    SK("aq", "Nach stressigen Zeiten erhole ich mich meist schnell."),
    SK("cq", "Ich genieße es, mit Menschen aus anderen Kulturen zu tun zu haben."),
    SK("cq", "Ich bin sicher, dass ich mich auch in einer fremden Kultur zurechtfinde."),
    SK("cq", "Ich kenne wichtige Unterschiede in Umgangsformen und Werten zwischen Kulturen."),
    SK("cq", "Bevor ich Menschen aus einer anderen Kultur treffe, überlege ich, worauf ich achten sollte."),
    SK("cq", "Ich passe mein Verhalten (Tempo, Direktheit, Gestik) an, wenn die Situation es verlangt."),
    SK("sq_sozial", "Ich komme leicht mit neuen Menschen ins Gespräch."),
    SK("sq_sozial", "Ich merke, wenn in einer Gruppe Spannungen entstehen, und kann sie ansprechen."),
    SK("sq_sozial", "Ich pflege Kontakte über lange Zeit, auch wenn ich gerade nichts brauche."),
    SK("sq_sozial", "In Gruppen ziehe ich mich eher zurück, auch wenn ich etwas beizutragen hätte.", true),
    SK("sq_sinn", "Ich habe ein klares Gefühl dafür, wofür ich mein Leben einsetzen will."),
    SK("sq_sinn", "Ich handle im Alltag nach Werten, die mir wichtig sind."),
    SK("sq_sinn", "Ich nehme mir Zeit, über Sinnfragen nachzudenken."),
    SK("sq_sinn", "Mein Alltag fühlt sich oft sinnlos an.", true),
    SK("dq", "Ich prüfe Quellen, bevor ich Informationen aus dem Netz glaube oder teile."),
    SK("dq", "Ich nutze starke, verschiedene Passwörter oder einen Passwortmanager und die Zwei-Faktor-Anmeldung."),
    SK("dq", "Ich kann einschätzen, wo KI-Antworten falsch oder erfunden sein können."),
    SK("dq", "Ich bleibe im Netz respektvoll, auch bei Meinungsverschiedenheiten."),
    SK("dq", "Ich verbringe oft mehr Zeit am Handy, als ich eigentlich wollte.", true),
    SK("koerper", "Neue Bewegungsabläufe (Tanz, Sport, Handwerk) lerne ich schnell durch Nachmachen."),
    SK("koerper", "Ich spüre früh, wenn mein Körper Pause, Essen oder Schlaf braucht."),
    SK("koerper", "Meine Hand-Augen-Koordination ist gut (Fangen, Zielen, Feinarbeit)."),
    SK("koerper", "Ich denke besser, wenn ich mich dabei bewege."),
    SK("koerper", "Bei körperlicher Geschicklichkeit bin ich meist unsicher.", true),
    SK("kreativ_selbst", "Mir fallen zu einem Problem oft viele verschiedene Lösungen ein."),
    SK("kreativ_selbst", "Ich probiere gern ungewöhnliche Wege aus, auch wenn sie scheitern können."),
    SK("kreativ_selbst", "Ich verbinde oft Ideen aus ganz verschiedenen Bereichen."),
    SK("kreativ_selbst", "Ich bleibe lieber bei bewährten Lösungen, statt Neues auszuprobieren.", true),
    // weitere Aussagen, damit bei jeder Teilnahme andere kommen
    SK("aq", "Ich sehe schwierige Phasen als etwas, das vorübergeht."),
    SK("aq", "Wenn ein Plan scheitert, suche ich schnell einen anderen Weg."),
    SK("aq", "Misserfolge nehme ich oft persönlich und denke, ich sei eben nicht gut genug.", true),
    SK("cq", "Ich bin neugierig auf Bräuche und Sprachen anderer Länder."),
    SK("cq", "Wenn ich in einer fremden Kultur etwas nicht verstehe, frage ich nach, statt vorschnell zu urteilen."),
    SK("sq_sozial", "Ich kann gut zuhören, ohne gleich Ratschläge zu geben."),
    SK("sq_sozial", "Ich spreche Konflikte an, bevor sie groß werden."),
    SK("sq_sozial", "Smalltalk ist mir unangenehm, ich vermeide ihn meist.", true),
    SK("sq_sinn", "Ich fühle mich mit etwas verbunden, das größer ist als ich selbst."),
    SK("sq_sinn", "Bei Entscheidungen frage ich mich, was wirklich zählt."),
    SK("sq_sinn", "Ich lebe eher in den Tag hinein, ohne darüber nachzudenken, was mir wichtig ist.", true),
    SK("dq", "Ich weiß, wie ich meine Privatsphäre in sozialen Netzwerken einstelle."),
    SK("dq", "Ich erkenne Phishing-Mails und verdächtige Links meist rechtzeitig."),
    SK("dq", "Ich lege das Handy bewusst weg, wenn ich mit Menschen zusammen bin."),
    SK("koerper", "Ich bemerke Anspannung in Nacken oder Schultern früh."),
    SK("koerper", "Mein Gleichgewicht ist gut."),
    SK("koerper", "Ich achte auf meine Körperhaltung und korrigiere sie, wenn sie ungünstig ist."),
    SK("kreativ_selbst", "Gute Einfälle kommen mir oft, wenn ich mit etwas ganz anderem beschäftigt bin."),
    SK("kreativ_selbst", "Probleme, für die es noch keine Lösung gibt, finde ich spannend."),
    SK("kreativ_selbst", "Eine Aufgabe erledige ich am liebsten genau so, wie sie vorgegeben ist.", true),
    SK("aq", "Auch nach mehreren Rückschlägen hintereinander glaube ich weiter an meinen Weg."),
    SK("aq", "Bei Problemen bleibe ich gelassen und suche Schritt für Schritt eine Lösung."),
    SK("cq", "Ich lerne gern Gewohnheiten und Denkweisen aus anderen Kulturen kennen."),
    SK("cq", "Mir fällt es leicht, mich auf andere Kommunikationsstile einzustellen."),
    SK("cq", "Kulturelle Unterschiede machen mir im Umgang mit Menschen oft Mühe.", true),
    SK("sq_sozial", "Ich merke schnell, wann jemand Unterstützung braucht, auch wenn er nichts sagt."),
    SK("sq_sinn", "Ich habe Dinge, für die ich mich langfristig einsetze, auch ohne Gegenleistung."),
    SK("dq", "Ich prüfe Berechtigungen, bevor ich eine neue App installiere."),
    SK("dq", "Ich sichere wichtige Dateien regelmäßig."),
    SK("koerper", "Ich lerne Tanzschritte oder Griffe durch Zuschauen schnell."),
    SK("koerper", "Feine Handarbeit (Basteln, Reparieren, Instrument) fällt mir leicht."),
    SK("kreativ_selbst", "Ich suche gezielt nach Wegen, Bekanntes anders zu machen.")
  ];
  // Remote Associates: ein Wort, das mit allen drei Wörtern ein Kompositum bildet.
  const RAT_ROH = [
    ["Kasten · Marke · Träger", ["Brief", "Post", "Paket", "Zeit", "Bild"], 0, "Briefkasten, Briefmarke, Briefträger."],
    ["Hahn · Kocher · Fall", ["Feuer", "Wasser", "Gas", "Luft", "Regen"], 1, "Wasserhahn, Wasserkocher, Wasserfall."],
    ["Brille · Blume · Schein", ["Mond", "Stern", "Sonne", "Licht", "Tag"], 2, "Sonnenbrille, Sonnenblume, Sonnenschein."],
    ["Boot · Tür · Schuh", ["Tor", "Haus", "Fuß", "Schiff", "Zimmer"], 1, "Hausboot, Haustür, Hausschuh."],
    ["Laden · Rücken · Messe", ["Zeitung", "Heft", "Buch", "Wort", "Seite"], 2, "Buchladen, Buchrücken, Buchmesse."],
    ["Jahr · Hupe · Schalter", ["Fern", "Licht", "Blink", "Hell", "Strahl"], 1, "Lichtjahr, Lichthupe, Lichtschalter."],
    ["Mus · Kern · Strudel", ["Obst", "Apfel", "Birne", "Frucht", "Nuss"], 1, "Apfelmus, Apfelkern, Apfelstrudel."],
    ["Klinke · Schloss · Stopper", ["Tür", "Wand", "Haus", "Schlüssel", "Dach"], 0, "Türklinke, Türschloss, Türstopper."],
    ["Beutel · Schein · Automat", ["Geld", "Bank", "Münze", "Kasse", "Wert"], 0, "Geldbeutel, Geldschein, Geldautomat."],
    ["Rad · Mühle · Stärke", ["Luft", "Wind", "Sturm", "Dampf", "Sonne"], 1, "Windrad, Windmühle, Windstärke."],
    ["Tuch · Tasche · Schuh", ["Fuß", "Hand", "Arm", "Kopf", "Finger"], 1, "Handtuch, Handtasche, Handschuh."],
    ["Wehr · Werk · Zeug", ["Brand", "Feuer", "Flamme", "Rauch", "Glut"], 1, "Feuerwehr, Feuerwerk, Feuerzeug."]
  ];
  const MEHR_N = {aq: 5, cq: 5, sq_sozial: 4, sq_sinn: 4, dq: 5, koerper: 5, kreativ_selbst: 4, kreativ_aufg: 6};
  function mehrPool() {
    const sk = SKALEN_ROH.map((a, i) => ({id: "k" + (i + 1), bereich: a[0], art: "skala", frage: a[1], optionen: LIKERT, punkte: a[2] ? [1, 0.75, 0.5, 0.25, 0] : [0, 0.25, 0.5, 0.75, 1]}));
    const rat = RAT_ROH.map((a, i) => {
      const id = "r" + (i + 1), m = mischen(a[1].map((o, j) => ({o, j})), hash(id));
      return {id, bereich: "kreativ_aufg", art: "rat", frage: a[0], optionen: m.map(x => x.o), richtig: m.findIndex(x => x.j === a[2]), erkl: a[3]};
    });
    return sk.concat(rat);
  }
  function mehr(gesehen, seed) {
    const w = waehle(mehrPool(), MEHR_N, gesehen, seed);
    return mischen(w.filter(a => a.art === "skala"), seed == null ? 7 : seed + 7).concat(w.filter(a => a.art === "rat"));
  }
  const mehrStufe = p => p >= 70 ? "Stark ausgeprägt" : p >= 45 ? "Mittel" : "Eher schwach";
  function auswertenMehr(aufgaben, antworten) {
    const d = {};
    aufgaben.forEach(a => {
      const b = d[a.bereich] || (d[a.bereich] = {summe: 0, max: 0}), v = antworten[a.id];
      const s = v == null ? 0 : a.art === "rat" ? (v === a.richtig ? 1 : 0) : a.punkte[v];
      b.summe += s; b.max++;
    });
    Object.keys(d).forEach(k => { d[k].prozent = Math.round(100 * d[k].summe / d[k].max); d[k].stufe = mehrStufe(d[k].prozent); d[k].beleg = MEHR[k].beleg; });
    return d;
  }

  /* ---------- Auswertung ---------- */
  function phi(z) { // Normalverteilung, Näherung nach Abramowitz/Stegun 26.2.17
    const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z >= 0 ? 1 - p : p;
  }
  // Annahme (nicht gemessen): Durchschnittliche Person löst etwa 55 % der Aufgaben, Streuung etwa 19 Prozentpunkte.
  const NORM = {mittel: 0.55, streu: 0.19};
  function auswertenKognitiv(aufgaben, antworten) {
    const proBereich = {};
    let roh = 0;
    aufgaben.forEach(a => {
      const b = proBereich[a.bereich] || (proBereich[a.bereich] = {roh: 0, max: 0});
      b.max++; if (antworten[a.id] === a.richtig) { b.roh++; roh++; }
    });
    const max = aufgaben.length, p = max ? roh / max : 0, z = (p - NORM.mittel) / NORM.streu;
    const iq = Math.max(70, Math.min(145, Math.round(100 + 15 * z)));
    return {roh, max, prozent: Math.round(p * 100), iq, von: Math.max(65, iq - 9), bis: Math.min(150, iq + 9), perzentil: Math.max(1, Math.min(99, Math.round(phi(z) * 100))), proBereich};
  }
  function eqStufe(p) { return p >= 80 ? "Sehr stark ausgeprägt" : p >= 65 ? "Gut ausgeprägt" : p >= 50 ? "Durchschnittlich" : "Ausbaufähig"; }
  function auswertenEQ(aufgaben, antworten) {
    const proZweig = {};
    let summe = 0;
    aufgaben.forEach(a => {
      const b = proZweig[a.bereich] || (proZweig[a.bereich] = {summe: 0, max: 0}), s = antworten[a.id] == null ? 0 : a.punkte[antworten[a.id]];
      b.summe += s; b.max++; summe += s;
    });
    Object.keys(proZweig).forEach(k => { proZweig[k].prozent = Math.round(100 * proZweig[k].summe / proZweig[k].max); });
    const prozent = aufgaben.length ? Math.round(100 * summe / aufgaben.length) : 0;
    const ks = Object.keys(proZweig), schwach = ks.sort((x, y) => proZweig[x].prozent - proZweig[y].prozent)[0];
    return {prozent, stufe: eqStufe(prozent), proZweig, schwach};
  }

  const QUELLEN = [
    {titel: "Raven’s Progressive Matrices (Figurenmatrizen, Vorbild für den Matrizen-Teil)", url: "https://en.wikipedia.org/wiki/Raven%27s_Progressive_Matrices"},
    {titel: "Condon & Revelle (2014): The International Cognitive Ability Resource (ICAR), frei nutzbare Aufgaben mit Matrizen, Zahlenreihen, verbalem Schlussfolgern", url: "https://openpsychologydata.metajnl.com/articles/10.5334/jopd.25"},
    {titel: "ICAR-Projekt: Überblick und Aufgabentypen", url: "https://cognitivetesting.org/test/ICAR-16"},
    {titel: "Mayer, Salovey & Caruso (2002/2003): MSCEIT, Fähigkeitsmodell der emotionalen Intelligenz mit vier Zweigen", url: "https://www.pure.ed.ac.uk/ws/files/14842040/Measurement_of_ability_emotional_intelligence_Results_for_two_new_tests.pdf"},
    {titel: "MacCann & Roberts (2008): STEU und STEM, Situationsaufgaben zum Verstehen und Handhaben von Emotionen", url: "https://www.researchgate.net/publication/229555466_Validity_evidence_for_the_situational_judgment_test_paradigm_in_emotional_intelligence_measurement"},
    {titel: "Cultural Intelligence (CQS nach Ang, Van Dyne u. a.): vier Faktoren, validierte Skala", url: "https://en.wikipedia.org/wiki/Cultural_intelligence"},
    {titel: "Remote Associates Test (Mednick): Maß für kreatives Denken", url: "https://en.wikipedia.org/wiki/Remote_Associates_Test"},
    {titel: "Adversity Quotient (Stoltz): Konzept und Kritik", url: "https://en.wikipedia.org/wiki/Adversity_quotient"},
    {titel: "Theorie der multiplen Intelligenzen (Gardner) und ihre empirische Kritik", url: "https://en.wikipedia.org/wiki/Theory_of_multiple_intelligences"},
    {titel: "Spirituelle Intelligenz: Konzept und Kritik", url: "https://en.wikipedia.org/wiki/Spiritual_intelligence"},
    {titel: "DigComp, EU-Rahmen für digitale Kompetenz (Vorbild für DQ-Fragen)", url: "https://joint-research-centre.ec.europa.eu/digcomp_en"},
    {titel: "Schlegel & Scherer (2016/2018): Geneva Emotion Recognition Test (GERT) und neuere Fähigkeitstests", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.01116/full"}
  ];

  const api = {mehr, auswertenMehr, mehrStufe, MEHR, LIKERT, rng, hash, mischen, kognitiv, eq, kognitivPool, eqPool, mehrPool, waehle, KOG_N, EQ_N, MEHR_N, matrixAufgabe, MATRIZEN, REIHEN, ANALOGIEN, SCHLUSS, BEREICHE, ZWEIGE, NORM, phi, auswertenKognitiv, auswertenEQ, eqStufe, gleich, QUELLEN};
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Denk = api;
})(typeof window !== "undefined" ? window : globalThis);
