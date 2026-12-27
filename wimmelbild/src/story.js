// Die Geschichten zu "Finde es". Jede Geschichte ist ein Fall, der gelöst werden muss.
// Ein Kapitel spielt in einer Szene aus szenen.js und hat drei Stufen. In jeder Stufe steckt ein
// Fundstück (ein Ding der Szene). Wer es findet, bekommt eine Zeile fürs Notizbuch.
// Am Ende jedes Kapitels steht eine Frage, am Ende der Geschichte der Schluss:
// mehrere Fragen, deren Antworten nirgends wörtlich stehen, sondern aus den Fundstücken
// zusammengesetzt werden müssen. Die letzte davon ist immer ein Schloss.

export const GESCHICHTEN = [
  {
    id: "kapitaen",
    titel: "Das Erbe des Kapitäns",
    ort: "Hamburg, November 1925",
    kurz: "Ein Frachtsegler sinkt 1899 vor Helgoland. Warum hat dein Großonkel sechsundzwanzig Jahre lang geschwiegen?",
    intro: "Dein Großonkel Hinrich Steen, Kapitän zur See, ist im Oktober gestorben und hat dir sein Haus am Hafen hinterlassen. Im Testament steht ein einziger Satz: „Räum das Haus aus, dann weißt du, warum ich nie darüber geredet habe.“",
    kapitel: [
      {
        id: "dach",
        szene: "dachboden",
        titel: "Unterm Dach",
        intro: "Der Dachboden ist voll bis unter den Giebel. Hier hat Hinrich alles hingeschafft, was er nicht sehen wollte.",
        funde: [
          { ding: "Postkarten", text: "Zwischen den Postkarten steckt eine aus Valparaíso, Juli 1899: „Lieber Bruder, die Adelheid liegt seit drei Wochen fest. Der Reeder drängt auf Auslaufen. H.“" },
          { ding: "Taschenuhr", text: "Die Taschenuhr ist stehen geblieben, zwanzig vor drei. Innen eingraviert: „H. Steen · Adelheid · 1894“." },
          { ding: "Spieluhr", text: "Im Boden der Spieluhr klemmt ein gefaltetes Blatt: eine Seekarte, der Kurs mit Bleistift durchgestrichen. Daneben in Hinrichs Schrift: „nicht Cuxhaven“." },
        ],
        frage: {
          q: "Wie viele Jahre fuhr Hinrich im Sommer 1899 schon auf diesem Schiff?",
          accept: ["5", "fünf", "funf"],
          tipp: "Die Gravur in der Uhr nennt das erste Jahr, die Postkarte sagt, wann er noch an Bord war.",
          ok: "Fünf Jahre. Seit 1894 fuhr er auf der Adelheid, im Juli 1899 lag sie in Valparaíso fest.",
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
          tipp: "Das Schild hängt über dem Wasser, gleich beim Tor. Das steht nur im Bild, nicht im Notizbuch.",
          ok: "Liegeplatz 14. Der Schlüssel passt zu einem Boot, das längst nicht mehr da ist.",
        },
      },
      {
        id: "kajuete",
        szene: "kajuete",
        titel: "Die Kajüte",
        intro: "Am Liegeplatz 14 liegt ein alter Dampfer als Wohnschiff. Hinrichs Kajüte ist noch, wie er sie verlassen hat.",
        funde: [
          { ding: "Logbuch", text: "Das Logbuch der Adelheid, letzte Seite: „9.11. Der Reeder an Bord gekommen. Ladung: 40 Fässer. Versichert weit über Wert.“" },
          { ding: "Seekiste", text: "In der Seekiste eine Police: die Ladung war mit 80.000 Mark versichert. Daneben ein Lieferschein über vierzig Fässer — Füllgut: Sand." },
          { ding: "Barometer", text: "Hinter dem Barometer ein Brief ohne Umschlag: „Hinrich, Du schweigst, und das Haus am Hafen gehört Dir. J. P.“" },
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
          { ding: "Zigarettenetui", text: "Im Etui, unter den Zigaretten, eine Quittung: ein Bootsmann, bezahlt am 8. November 1899. Einen Tag vor der letzten Fahrt." },
          { ding: "Segelschiff", text: "Im Rumpf des Modells steckt Hinrichs Aussage für das Seeamt, geschrieben, unterschrieben, nie abgeschickt. Der letzte Satz lautet: „Wer die Fässer bestellt hat, hat sie auch versichert.“" },
        ],
        frage: {
          q: "An welchem Tag ist die Adelheid untergegangen?",
          accept: ["9.11", "9. november", "9 november", "09.11", "9.11.1899", "09.11.1899", "9. november 1899", "9"],
          tipp: "Das Ruderblatt im Schuppen und die letzte Seite im Logbuch nennen denselben Tag.",
          ok: "Der 9. November 1899. Einen Tag nachdem der Bootsmann sein Geld bekommen hat.",
        },
      },
    ],
    schluss: {
      titel: "Der Fall",
      intro: "Hinrich hat nie einen Namen aufgeschrieben. Alles, was du brauchst, liegt im Notizbuch — zusammensetzen musst du es selbst.",
      fragen: [
        { q: "Wer hat die Adelheid versenkt? Der Nachname genügt.", accept: ["pohl"], tipp: "Das Foto von 1897 nennt den Vornamen, das Ruderblatt und der Brief hinter dem Barometer die beiden Buchstaben, der Beleg in der Kasse die Reederei." },
        { q: "Wofür hat die Versicherung 80.000 Mark gezahlt?", accept: ["sand", "faesser mit sand", "fässer mit sand", "leere faesser", "leere fässer"], tipp: "Vergleiche die Police mit dem Lieferschein aus derselben Kiste." },
        { q: "Hinrichs Kassette hat ein Schloss mit vier Ziffern: Tag und Monat seiner letzten Fahrt.", accept: ["0911", "911", "09.11", "9.11"], tipp: "Zwei Ziffern für den Tag, zwei für den Monat, ohne Punkt." },
      ],
      ok: "Jacob Pohl, Reeder, Hinrichs Freund seit 1897.",
    },
    epilog: "Pohl ließ sein eigenes Schiff mit Sand beladen und vor Helgoland leckschlagen, einen Tag nachdem der Bootsmann bezahlt war. Die Versicherung zahlte 80.000 Mark. Hinrich bekam das Haus am Hafen und schwieg sechsundzwanzig Jahre lang. Die Aussage im Schiffsmodell hat er nie abgeschickt — aber auch nie vernichtet. Jetzt liegt sie bei dir auf dem Tisch.",
  },

  {
    id: "schluessel",
    titel: "Der zweite Schlüssel",
    ort: "Hamburg, Februar 1926",
    kurz: "Jemand war im Haus, während du fort warst. Finde heraus, wer — und was er geholt hat.",
    intro: "Du kommst nach drei Tagen zurück, und die Küche ist warm. Nichts ist aufgebrochen, nichts liegt am Boden. Jemand hatte einen Schlüssel.",
    kapitel: [
      {
        id: "s_kueche",
        szene: "kueche",
        titel: "Die warme Küche",
        intro: "Der Ofen glimmt noch. Fang dort an, wo der Fremde angefangen hat.",
        funde: [
          { ding: "Teekessel", text: "Der Kessel ist lauwarm und halb leer. Jemand hat hier Wasser aufgesetzt, während du fort warst." },
          { ding: "Keksdose", text: "In der Keksdose liegt nur noch das Papier. Der Hausschlüssel, den Frau Timm dort immer ließ, ist weg." },
          { ding: "Wanduhr", text: "Die Wanduhr steht. Jemand hat das Pendel angehalten — die Zeiger zeigen auf zehn nach elf am Abend." },
        ],
        frage: {
          q: "Was fehlt aus der Keksdose?",
          accept: ["schluessel", "schlüssel", "hausschluessel", "hausschlüssel"],
          tipp: "Frau Timm hat dort nie Kekse aufbewahrt.",
          ok: "Der zweite Hausschlüssel. Der Fremde musste nichts aufbrechen.",
        },
      },
      {
        id: "s_kontor",
        szene: "kontor",
        titel: "Das durchsuchte Kontor",
        intro: "Im Kontor steht alles an seinem Platz. Fast alles.",
        funde: [
          { ding: "Lupe", text: "Unter der Lupe sieht man im Staub ein sauberes Rechteck: Hier lag ein Buch, das jetzt fehlt — das Kontorbuch von 1899." },
          { ding: "Feuerzeug", text: "Auf dem Pult liegt ein fremdes Feuerzeug, Silber, mit zwei eingravierten Buchstaben: R. P." },
          { ding: "Thermoskanne", text: "Die Thermoskanne ist geleert und ausgespült. Wer hier war, hat Stunden gebraucht und war darauf vorbereitet." },
        ],
        frage: {
          q: "Welche zwei Buchstaben stehen auf dem Feuerzeug?",
          accept: ["r p", "rp", "r. p.", "r.p."],
          tipp: "Sie stehen eingraviert auf dem Silber.",
          ok: "R. P. Der erste Buchstabe passt zu niemandem, den du kennst. Der zweite schon.",
        },
      },
      {
        id: "s_dach",
        szene: "dachboden",
        titel: "Wieder unterm Dach",
        intro: "Oben riecht es nach kaltem Petroleum. Der Fremde war auch hier.",
        funde: [
          { ding: "Truhe", text: "Die Truhe steht offen. Hinrichs Aussage, die du hineingelegt hattest, ist nicht mehr da." },
          { ding: "Grubenlampe", text: "Die Grubenlampe ist leer gebrannt. Wer damit gesucht hat, war Stunden hier oben." },
          { ding: "Fotoapparat", text: "Im Fotoapparat steckt ein belichteter Film. Entwickelt zeigt er den Hof bei Nacht: ein junger Mann in Mantel und Hut, kaum älter als dreißig." },
        ],
        frage: {
          q: "Was wurde aus der Truhe genommen?",
          accept: ["aussage", "die aussage", "hinrichs aussage", "seeamt"],
          tipp: "Es ist das einzige Papier, das jemandem heute noch gefährlich werden kann.",
          ok: "Hinrichs Aussage für das Seeamt. Genau das Blatt, das einen Namen belasten würde.",
        },
      },
      {
        id: "s_schuppen",
        szene: "schuppen",
        titel: "Spuren am Fleet",
        intro: "Am Schuppen steht das Tor einen Spalt offen.",
        funde: [
          { ding: "Brechstange", text: "Die Brechstange liegt quer vor dem Tor, am Schloss frische Kratzer. Hier hatte er keinen Schlüssel." },
          { ding: "Kanister", text: "Der Kanister ist halb leer, daneben ein nasser Abdruck: Jemand hat hier in der Nacht ein Boot aufgetankt." },
          { ding: "Fischerhut", text: "Im Hut klebt ein Lieferzettel: Reederei Pohl & Co., Lagerhaus 4, abzuholen bis Ende Februar." },
        ],
        frage: {
          q: "Welcher Reederei gehört der Zettel im Hut?",
          accept: ["pohl", "pohl & co", "pohl und co"],
          tipp: "Dieselbe Reederei hat 1900 die Versicherung kassiert.",
          ok: "Pohl & Co. Die Reederei gibt es noch, auch wenn Jacob Pohl tot ist.",
        },
      },
      {
        id: "s_kajuete",
        szene: "kajuete",
        titel: "Die Kajüte bei Nacht",
        intro: "Bleibt das Wohnschiff an Liegeplatz 14. Von hier ist er aufs Wasser gegangen.",
        funde: [
          { ding: "Spielkarte", text: "Zwischen den Dielen klemmt ein Pik-Ass. Auf der Rückseite steht mit Bleistift eine Uhrzeit: 23:10." },
          { ding: "Seekarte", text: "Auf der Seekarte ein frisch abgesteckter Kurs: vom Fleet hinaus, Richtung Cuxhaven, mit dem Morgenhochwasser." },
          { ding: "Schiffsmodell", text: "Im Modell steckt ein Zettel, hastig geschrieben: „Vater ist tot. Was er getan hat, bleibt in der Familie. R.“" },
        ],
        frage: {
          q: "Wohin will der Fremde mit dem Boot?",
          accept: ["cuxhaven"],
          tipp: "Der Kurs auf der Seekarte ist derselbe, den Hinrich 1899 durchgestrichen hat.",
          ok: "Nach Cuxhaven. Ausgerechnet der Kurs, den Hinrich nie fahren wollte.",
        },
      },
    ],
    schluss: {
      titel: "Wer war im Haus",
      intro: "Du hast den Mann nie gesehen. Trotzdem weißt du jetzt genug.",
      fragen: [
        { q: "Wer hat das Haus durchsucht? Der Nachname genügt.", accept: ["pohl", "richard pohl", "r. pohl"], tipp: "Die Buchstaben auf dem Feuerzeug, der Zettel im Modell („Vater ist tot“) und der Lieferzettel im Hut meinen dieselbe Familie." },
        { q: "Was hat er mitgenommen? Zwei Dinge, eines reicht.", accept: ["aussage", "kontorbuch", "schluessel", "schlüssel"], tipp: "Eines lag in der Truhe, eines im Kontor, eines in der Keksdose." },
        { q: "Sein Boot ist um eine bestimmte Uhrzeit abgelegt. Das Schloss an der Kiste im Schuppen will sie als vier Ziffern.", accept: ["2310"], tipp: "Die angehaltene Wanduhr und das Pik-Ass nennen dieselbe Zeit. Ohne Doppelpunkt." },
      ],
      ok: "Richard Pohl, der Sohn. Er räumt auf, was sein Vater hinterlassen hat.",
    },
    epilog: "Der Sohn hat genommen, was den Namen Pohl belastet: die Aussage, das Kontorbuch, dazu den Schlüssel, um wiederkommen zu können. Um zehn nach elf legte er ab, mit dem Morgenhochwasser Richtung Cuxhaven. Was er nicht wusste: Hinrich hat alles doppelt geführt. Die Abschrift lag im Schiffsmodell, in dem jetzt sein eigener Zettel steckt.",
  },

  {
    id: "johanna",
    titel: "Die Fracht der Johanna",
    ort: "Hamburg, Mai 1926",
    kurz: "Eine Kiste aus Valparaíso, adressiert an einen Toten. Wer schickt sie, und warum erst jetzt?",
    intro: "Der Dampfer Johanna hat eine Kiste gelöscht, adressiert an Hinrich Steen, Hamburg. Hinrich ist seit einem halben Jahr tot. Die Kiste steht jetzt in deinem Schuppen.",
    kapitel: [
      {
        id: "j_schuppen",
        szene: "schuppen",
        titel: "Die Kiste",
        intro: "Zugenagelt, mit Stroh verschlossen, Zollmarke aus Chile.",
        funde: [
          { ding: "Kneifzange", text: "Mit der Zange gehen die Nägel heraus. Obenauf liegt Stroh, darunter ein Bündel Briefe und eine Lampe." },
          { ding: "Signallampe", text: "Eine Signallampe, wie die Adelheid sie führte. In den Fuß geritzt: C. S. — und daneben, winzig, ein S." },
          { ding: "Maßband", text: "Mit dem Maßband misst du die Kiste nach: Sie ist innen flacher als außen. Unter dem Boden liegt ein zweites Fach." },
        ],
        frage: {
          q: "Aus welchem Hafen kommt die Kiste?",
          accept: ["valparaiso", "valparaíso", "chile"],
          tipp: "Die Zollmarke und eine Postkarte vom Dachboden nennen denselben Ort.",
          ok: "Valparaíso. Derselbe Hafen, in dem die Adelheid 1899 drei Wochen festlag.",
        },
      },
      {
        id: "j_kajuete",
        szene: "kajuete",
        titel: "Dreizehn Briefe",
        intro: "Du nimmst das Bündel mit in die Kajüte, wo niemand hereinsieht.",
        funde: [
          { ding: "Kissen", text: "Unter dem Kissen liegt das Bündel: dreizehn Briefe, alle an Hinrich, alle ungeöffnet zurückgeschickt." },
          { ding: "Tau", text: "Im Tau steckt ein Papierstreifen, den jemand beim Zubinden vergessen hat. Darauf steht ein einzelner Buchstabe: T." },
          { ding: "Mikroskop", text: "Unter dem Glas liest du die Stempel: Der erste Brief ging im März 1900 ab, der letzte im März 1912. Dazwischen jedes Jahr einer." },
        ],
        frage: {
          q: "Wie viele Briefe liegen in dem Bündel?",
          accept: ["13", "dreizehn"],
          tipp: "Zähl sie, so wie es im Notizbuch steht.",
          ok: "Dreizehn Briefe, dreizehn Jahre. Keiner wurde je geöffnet.",
        },
      },
      {
        id: "j_kontor",
        szene: "kontor",
        titel: "Jeden März",
        intro: "Wenn Geld geflossen ist, steht es im Kontor.",
        funde: [
          { ding: "Kaminuhr", text: "Hinter der Kaminuhr ein Bündel Quittungen: jeden März, von 1900 an, ging eine Überweisung nach Chile. Immer derselbe Betrag." },
          { ding: "Ukulele", text: "Im Schallloch der Ukulele steckt eine Musterrolle der Adelheid. Hinter einem Namen steht „Bootsmann“, dahinter ein U mit Bleistift." },
          { ding: "Katze", text: "Unter der steinernen Katze liegt ein Zettel in Hinrichs Schrift: „Er will es nicht. Er will reden. Ich kann nicht.“" },
        ],
        frage: {
          q: "In welchem Monat ging das Geld jedes Jahr nach Chile?",
          accept: ["maerz", "märz", "3", "marz"],
          tipp: "Die Quittungen hinter der Kaminuhr sind alle vom selben Monat.",
          ok: "Jeden März. Dreizehn Jahre lang, dann hat Hinrich aufgehört.",
        },
      },
      {
        id: "j_dach",
        szene: "dachboden",
        titel: "Das Rufzeichen",
        intro: "Oben steht noch Hinrichs altes Funkgerät.",
        funde: [
          { ding: "Funkgerät", text: "Im Deckel des Funkgeräts klebt eine Liste mit Rufzeichen. Neben „Johanna“ steht eine Hand: „fragt jedes Jahr nach mir“." },
          { ding: "Rettungsring", text: "Am Rettungsring hängt ein Stück Segeltuch, darauf mit Teer ein R gemalt — ein Zeichen, wie Seeleute es an ihre Sachen malen." },
          { ding: "Vogelkäfig", text: "Im Vogelkäfig, unter dem Sand, ein Foto der Mannschaft von 1899. Elf Männer, einer davon mit Verband an der Hand." },
        ],
        frage: {
          q: "Wie viele Männer sind 1899 von der Adelheid gerettet worden?",
          accept: ["11", "elf"],
          tipp: "Die Zeitung aus der Teedose und das Foto im Vogelkäfig zeigen dieselbe Zahl.",
          ok: "Elf. Genau die Mannschaft auf dem Foto, keiner fehlt.",
        },
      },
      {
        id: "j_kueche",
        szene: "kueche",
        titel: "Das Telegramm",
        intro: "Bleibt die Küche, in der Frau Timm die Post aufbewahrt hat.",
        funde: [
          { ding: "Mörser", text: "Im Mörser, unter dem Stößel, ein Telegramm von voriger Woche: „Komme im Mai. Will kein Geld. Will reden. C. S.“ Am Rand ein M, von Hinrich gemalt." },
          { ding: "Kaffeemühle", text: "In der Schublade der Mühle liegt Hinrichs letzter Brief, nie abgeschickt: „Ich habe Dir jedes Jahr Geld geschickt, damit Du schweigst. Ich hätte reden sollen.“" },
          { ding: "Vorratsglas", text: "Im Vorratsglas, zwischen Bohnen, steckt ein Zeitungsausriss von 1900: Ein Bootsmann der Adelheid ist nach Südamerika ausgewandert. Der Name ist abgerissen, der erste Buchstabe steht noch: S." },
        ],
        frage: {
          q: "Was will der Absender ausdrücklich nicht?",
          accept: ["geld", "kein geld"],
          tipp: "Das Telegramm im Mörser sagt es in vier Worten.",
          ok: "Kein Geld. Er will reden — nach sechsundzwanzig Jahren.",
        },
      },
    ],
    schluss: {
      titel: "Der Absender",
      intro: "Der Name auf dem Zeitungsausriss ist abgerissen, und auf der Kiste steht nur ein Kürzel. Trotzdem lässt sich beides zusammensetzen.",
      fragen: [
        { q: "Welchen Dienst hatte der Absender 1899 an Bord?", accept: ["bootsmann"], tipp: "Die Musterrolle in der Ukulele nennt den Dienst hinter dem Namen." },
        { q: "Warum hat Hinrich ihm dreizehn Jahre lang Geld geschickt?", accept: ["schweigen", "damit er schweigt", "stillschweigen", "schwieg"], tipp: "Der nie abgeschickte Brief in der Kaffeemühle sagt es in einem Satz." },
        { q: "Das zweite Fach der Kiste hat ein Wortschloss mit fünf Buchstaben. Sammle die Buchstaben ein, die auf den Fundstücken standen — in der Reihenfolge der Kapitel.", accept: ["sturm"], tipp: "Signallampe S, Tau T, Ukulele U, Rettungsring R, Telegramm M." },
      ],
      ok: "Der Bootsmann, der die Fässer verladen hat und dafür bezahlt wurde: C. S., ausgewandert nach Chile im Jahr 1900.",
    },
    epilog: "Im zweiten Fach der Kiste liegt das, was er nie ausgegeben hat: Hinrichs Geld, dreizehn Umschläge, keiner geöffnet. Dazu seine eigene Aussage, auf Spanisch beglaubigt, mit Datum und Unterschrift. Im Mai läuft die Johanna wieder ein. Diesmal ist jemand da, der zuhört.",
  },
];

// Die erste Geschichte, wenn keine andere gewählt ist.
export const STORY = GESCHICHTEN[0];

// Was im Notizbuch einer Geschichte steht, sobald ein Fundstück gefunden wurde.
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
  const norm = function (s) {
    return String(s || "").toLowerCase().replace(/ß/g, "ss")
      .replace(/[äöü]/g, function (c) { return { "ä": "ae", "ö": "oe", "ü": "ue" }[c]; })
      .replace(/[^a-z0-9]+/g, " ").trim();
  };
  const a = norm(antwort);
  if (!a) return false;
  return accept.some(function (w) {
    const b = norm(w);
    return a === b || a.split(" ").includes(b) || a.includes(b);
  });
}
