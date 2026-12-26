// Die Geschichte zu "Finde es". Jedes Kapitel spielt in einer Szene aus szenen.js und hat drei Stufen.
// In jeder Stufe steckt ein Fundstück (ein Ding der Szene). Wer es findet, bekommt eine Zeile fürs Notizbuch.
// Am Ende jedes Kapitels steht eine Frage, die nur beantworten kann, wer die Fundstücke gelesen hat.

export const STORY = {
  titel: "Das Erbe des Kapitäns",
  ort: "Hamburg, November 1925",
  intro: "Dein Großonkel Hinrich Steen, Kapitän zur See, ist im Oktober gestorben und hat dir sein Haus am Hafen hinterlassen. Im Testament steht ein einziger Satz: „Räum das Haus aus, dann weißt du, warum ich nie darüber geredet habe.“",
  kapitel: [
    {
      id: "dach",
      szene: "dachboden",
      titel: "Unterm Dach",
      intro: "Der Dachboden ist voll bis unter den Giebel. Hier hat Hinrich alles hingeschafft, was er nicht sehen wollte.",
      funde: [
        { ding: "Postkarten", text: "Zwischen den Postkarten steckt eine aus Valparaíso, Juli 1899: „Lieber Bruder, die Adelheid liegt seit drei Wochen fest. Pohl drängt auf Auslaufen. H.“" },
        { ding: "Taschenuhr", text: "Die Taschenuhr ist stehen geblieben, zwanzig vor drei. Innen eingraviert: „H. Steen · Adelheid · 1894“." },
        { ding: "Spieluhr", text: "Im Boden der Spieluhr klemmt ein gefaltetes Blatt: eine Seekarte, der Kurs mit Bleistift durchgestrichen. Daneben in Hinrichs Schrift: „nicht Cuxhaven“." },
      ],
      frage: {
        q: "Wie hieß das Schiff, auf dem Hinrich Steen fuhr?",
        accept: ["adelheid"],
        tipp: "Der Name steht auf der Postkarte und in der Taschenuhr.",
        ok: "Die Adelheid. Ein Frachtsegler, und offenbar der Grund für Hinrichs Schweigen.",
      },
    },
    {
      id: "kueche",
      szene: "kueche",
      titel: "Die Küche",
      intro: "Unten in der Küche steht noch das Geschirr vom letzten Frühstück. Frau Timm, die Haushälterin, hat nichts angerührt.",
      funde: [
        { ding: "Notizblock", text: "Auf der Rückseite eines Einkaufszettels steht in fremder Schrift: „Er war am 14. wieder hier. Will das Logbuch sehen.“" },
        { ding: "Teedose", text: "In der Teedose kein Tee, sondern ein Zeitungsausschnitt von 1899: „Frachtsegler Adelheid vor Helgoland gesunken. Elf Mann gerettet, Ladung verloren.“" },
        { ding: "Bild", text: "Hinter dem Bild klebt ein Foto: zwei junge Männer vor einem Kontor. Auf der Rückseite „Hinrich und Jacob, 1897“." },
      ],
      frage: {
        q: "Vor welcher Insel ist die Adelheid gesunken?",
        accept: ["helgoland"],
        tipp: "Die Zeitung aus der Teedose nennt die Stelle.",
        ok: "Vor Helgoland. Elf Mann gerettet, die Ladung verloren — und niemand hat je danach gefragt.",
      },
    },
    {
      id: "schuppen",
      szene: "schuppen",
      titel: "Der Bootsschuppen",
      intro: "Hinter dem Haus liegt der Schuppen am Fleet. Das Vorhängeschloss war nur eingehängt, nicht abgeschlossen.",
      funde: [
        { ding: "Flaschenpost", text: "In der Flasche ein vergilbter Zettel: „Wer das liest: Die Fässer waren leer. Schon beim Auslaufen. H. S.“" },
        { ding: "Werkzeugkasten", text: "Unter dem Werkzeug liegt ein Schlüssel mit Holzanhänger. Eingebrannt ist die Nummer des Liegeplatzes." },
        { ding: "Ruder", text: "Ins Ruderblatt sind zwei Buchstaben geritzt: J. P. Darunter, tiefer und später, ein Datum: 9. November 1899." },
      ],
      frage: {
        q: "Welche Nummer steht im Schuppen am Liegeplatz?",
        accept: ["14", "vierzehn"],
        tipp: "Das Schild hängt über dem Wasser, gleich beim Tor.",
        ok: "Liegeplatz 14. Der Schlüssel passt zu einem Boot, das längst nicht mehr da ist.",
      },
    },
    {
      id: "kajuete",
      szene: "kajuete",
      titel: "Die Kajüte",
      intro: "Am Liegeplatz 14 liegt ein alter Dampfer als Wohnschiff. Hinrichs Kajüte ist noch, wie er sie verlassen hat.",
      funde: [
        { ding: "Logbuch", text: "Das Logbuch der Adelheid, letzte Seite: „9.11. Reeder Pohl an Bord gekommen. Ladung: 40 Fässer. Versichert weit über Wert.“" },
        { ding: "Seekiste", text: "In der Seekiste eine Police: die Ladung war mit 80.000 Mark versichert. Daneben ein Lieferschein über vierzig Fässer — Füllgut: Sand." },
        { ding: "Barometer", text: "Hinter dem Barometer ein Brief: „Hinrich, Du schweigst, und das Haus am Hafen gehört Dir. J. P.“" },
      ],
      frage: {
        q: "Was war wirklich in den Fässern?",
        accept: ["sand"],
        tipp: "Der Lieferschein in der Seekiste nennt das Füllgut.",
        ok: "Sand. Versichert wie wertvolle Fracht — und auf dem Grund der Nordsee fragt niemand nach.",
      },
    },
    {
      id: "kontor",
      szene: "kontor",
      titel: "Das Hafenkontor",
      intro: "Bleibt das Kontor am Kai, in dem Hinrich nach dem Untergang gearbeitet hat. Die Bücher stehen noch im Regal.",
      funde: [
        { ding: "Registrierkasse", text: "In der Kasse liegt ein Beleg von 1900: „Auszahlung Versicherung Adelheid an Reederei Pohl & Co.“" },
        { ding: "Zigarettenetui", text: "Im Etui, unter den Zigaretten, eine Quittung: ein Bootsmann, bezahlt am 8. November 1899. Einen Tag vor dem Untergang." },
        { ding: "Segelschiff", text: "Im Rumpf des Modells steckt ein gefaltetes Blatt: Hinrichs Aussage für die Seeamtsuntersuchung. Geschrieben, unterschrieben, nie abgeschickt. Er nennt darin einen Namen." },
      ],
      frage: {
        q: "Wer hat die Adelheid versenkt?",
        accept: ["pohl", "jacob pohl", "j. pohl", "jacob p"],
        tipp: "Die Initialen im Ruderblatt, der Brief hinter dem Barometer und der Beleg in der Kasse meinen denselben Mann.",
        ok: "Jacob Pohl. Der Reeder, Hinrichs Freund seit 1897.",
      },
    },
  ],
  epilog: "Pohl ließ sein eigenes Schiff mit Sand beladen und vor Helgoland leckschlagen, einen Tag nachdem er den Bootsmann bezahlt hatte. Die Versicherung zahlte 80.000 Mark. Hinrich bekam das Haus am Hafen und schwieg sechsundzwanzig Jahre lang. Die Aussage im Schiffsmodell hat er nie abgeschickt — aber auch nie vernichtet. Jetzt liegt sie bei dir auf dem Tisch.",
};

// Was im Notizbuch steht, sobald ein Fundstück gefunden wurde.
export function notizen(story, stand) {
  const out = [];
  story.kapitel.forEach(function (k, ki) {
    k.funde.forEach(function (f, si) {
      if (stand[k.id + ":" + si]) out.push({ kapitel: k.titel, ding: f.ding, text: f.text, ki: ki, si: si });
    });
  });
  return out;
}

// Antwortprüfung: Groß- und Kleinschreibung, Umlaute und Beiwerk egal.
export function passt(antwort, accept) {
  const a = String(antwort || "").toLowerCase().replace(/ß/g, "ss").replace(/[äöü]/g, function (c) { return { "ä": "ae", "ö": "oe", "ü": "ue" }[c]; }).replace(/[^a-z0-9]+/g, " ").trim();
  if (!a) return false;
  return accept.some(function (w) {
    const b = w.toLowerCase().replace(/ß/g, "ss").replace(/[äöü]/g, function (c) { return { "ä": "ae", "ö": "oe", "ü": "ue" }[c]; }).replace(/[^a-z0-9]+/g, " ").trim();
    return a === b || a.split(" ").includes(b) || a.includes(b);
  });
}
