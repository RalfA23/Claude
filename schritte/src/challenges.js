/* Schritt- und Lauf-Challenges: eigene Routen mit Etappen und Sehenswürdigkeiten.
   Felder: id, code (zum Starten per Code), title, ort, art ("alles" = Gehen und Laufen zählen, "lauf" = nur Läufe),
   tage (optional: Zeitlimit ab Start), emoji, farben [Grund, Akzent], form (Abzeichen-Form), text,
   stopps: [Name, Breite, Länge, km ab Start, kurzer Text]. Die Gesamtstrecke ist der km-Wert des letzten Stopps. */
(function (root) {
  "use strict";
  const CHALLENGES = [
    {
      id: "alster", code: "ALSTER", title: "Alster-Runde", ort: "Hamburg", art: "alles", emoji: "⛵",
      farben: ["#1f6f8b", "#f2c14e"], form: "kreis",
      text: "Der Einstieg: einmal um die Außenalster, vorbei an Segelbooten, Villen und Kaffeegärten.",
      stopps: [
        ["Jungfernstieg", 53.5527, 9.9930, 0, "Start an der Binnenalster, wo die weißen Alsterdampfer ablegen."],
        ["Kennedybrücke", 53.5575, 10.0005, 0.8, "Zwischen Binnen- und Außenalster. Links liegt die Lombardsbrücke mit ihren Laternen."],
        ["Schwanenwik", 53.5660, 10.0160, 2.2, "Die Uhlenhorster Seite mit Blick über das Wasser auf die Türme der Innenstadt."],
        ["Fährhaus Uhlenhorst", 53.5770, 10.0160, 3.3, "Am Hofweg legen die Ruderboote ab. Hier ist die Alster am breitesten."],
        ["Krugkoppelbrücke", 53.5810, 10.0030, 4.4, "Die nördliche Spitze der Runde, mit Blick in die Kanäle Richtung Winterhude."],
        ["Alstervorland", 53.5700, 9.9960, 5.6, "Wiesen am Pöseldorfer Ufer, im Sommer voller Picknickdecken."],
        ["Lombardsbrücke", 53.5560, 9.9970, 7.0, "Fast geschafft: die steinerne Brücke mit den gusseisernen Kandelabern."],
        ["Jungfernstieg", 53.5527, 9.9931, 7.6, "Runde geschlossen. Zeit für ein Franzbrötchen."]
      ]
    },
    {
      id: "sylt", code: "INSEL", title: "Inselsprint Sylt", ort: "Nordfriesland", art: "lauf", tage: 14, emoji: "🌊",
      farben: ["#2a9d8f", "#e9c46a"], form: "welle",
      text: "Laufe die Insel einmal der Länge nach, von der Südspitze bis zum nördlichsten Punkt Deutschlands. Nur Läufe zählen, Zeit: 14 Tage.",
      stopps: [
        ["Hörnum Odde", 54.7550, 8.2900, 0, "Südspitze der Insel, der rot-weiße Leuchtturm steht über dem Hafen."],
        ["Rantum", 54.8500, 8.2900, 11, "Hier ist Sylt nur ein paar hundert Meter breit: links Nordsee, rechts Wattenmeer."],
        ["Westerland", 54.9070, 8.3000, 18, "Die Strandpromenade mit der Musikmuschel und viel Wind."],
        ["Rotes Kliff", 54.9400, 8.3300, 22, "Die Steilküste leuchtet bei Abendsonne rostrot."],
        ["Kampen", 54.9580, 8.3400, 25, "Reetdächer, Heide und der Leuchtturm Kampen."],
        ["Wanderdünen", 55.0200, 8.4200, 33, "Die größten Wanderdünen Deutschlands. Sie wandern einige Meter pro Jahr nach Osten."],
        ["Ellenbogen", 55.0500, 8.4200, 38, "Ziel am nördlichsten Punkt Deutschlands. Weiter geht es nur noch nach Dänemark."]
      ]
    },
    {
      id: "marathon", code: "BOTE", title: "Lauf des Boten", ort: "Griechenland", art: "lauf", tage: 30, emoji: "🏛️",
      farben: ["#264653", "#e76f51"], form: "schild",
      text: "Die klassische Strecke von Marathon nach Athen, aufgeteilt auf einen Monat. Nur Läufe zählen.",
      stopps: [
        ["Grabhügel von Marathon", 38.1180, 23.9780, 0, "Der Tymbos, der Hügel über den Gefallenen der Schlacht von 490 v. Chr."],
        ["Nea Makri", 38.0870, 23.9760, 7, "Die Küstenstraße am Golf von Euböa."],
        ["Rafina-Abzweig", 38.0400, 23.9300, 15, "Die Strecke biegt ins Landesinnere und steigt an."],
        ["Pikermi", 38.0000, 23.9300, 24, "Der höchste Abschnitt. Ab hier geht es fast nur noch bergab."],
        ["Stavros", 38.0000, 23.8200, 32, "Die Stadtgrenze von Athen ist erreicht."],
        ["Ampelokipi", 37.9870, 23.7570, 38, "Die letzten Kilometer auf der breiten Vasilissis-Sofias-Allee."],
        ["Panathenäisches Stadion", 37.9683, 23.7410, 42.2, "Einlauf in das Marmorstadion der ersten Olympischen Spiele der Neuzeit 1896."]
      ]
    },
    {
      id: "elbe", code: "ELBE", title: "Elbe bis zur Nordsee", ort: "Niederelbe", art: "alles", emoji: "🚢",
      farben: ["#14532d", "#fbbf24"], form: "sechseck",
      text: "Von den Landungsbrücken immer am Strom entlang, durch die Obstplantagen des Alten Landes bis zur Kugelbake.",
      stopps: [
        ["Landungsbrücken", 53.5456, 9.9666, 0, "Start am Hafen, mit Blick auf Docks und Containerkräne."],
        ["Finkenwerder", 53.5360, 9.8600, 10, "Das alte Fischerdorf auf der Südseite der Elbe."],
        ["Jork im Alten Land", 53.5300, 9.6800, 25, "Das größte Obstanbaugebiet Nordeuropas. Prunkpforten vor den Fachwerkhöfen."],
        ["Stade", 53.6010, 9.4760, 45, "Hansestadt mit dem alten Schwedenspeicher am Fischmarkt."],
        ["Freiburg (Elbe)", 53.8200, 9.2900, 75, "Kehdinger Land: Deiche, Schafe und riesige Schiffe auf dem Strom."],
        ["Otterndorf", 53.8100, 8.9000, 102, "Kleine Barockstadt kurz vor der Mündung."],
        ["Kugelbake Cuxhaven", 53.8936, 8.6870, 122, "Das hölzerne Seezeichen markiert die Grenze von Elbe und Nordsee. Ziel!"]
      ]
    },
    {
      id: "alpen", code: "GIPFEL", title: "Über die Alpen", ort: "Allgäu bis Südtirol", art: "alles", emoji: "🏔️",
      farben: ["#334155", "#f97316"], form: "berg",
      text: "Zu Fuß von Oberstdorf über den Alpenhauptkamm nach Meran, vorbei an Hütten und Gletschern.",
      stopps: [
        ["Oberstdorf", 47.4100, 10.2800, 0, "Start im Allgäu, die Trettachspitze im Blick."],
        ["Spielmannsau", 47.3700, 10.3000, 7, "Der letzte Gasthof im Tal, danach beginnt der Steig."],
        ["Kemptner Hütte", 47.3300, 10.3300, 14, "Erste Hütte auf 1.844 Metern. Murmeltiere pfeifen."],
        ["Holzgau im Lechtal", 47.2600, 10.3400, 24, "Bemalte Häuser und eine 200 Meter lange Hängebrücke."],
        ["Memminger Hütte", 47.1900, 10.4300, 38, "Bergseen auf über 2.200 Metern."],
        ["Zams im Inntal", 47.1600, 10.5900, 52, "Abstieg ins Inntal, mit der Venet-Seilbahn hinauf."],
        ["Wenns im Pitztal", 47.1700, 10.7300, 62, "Ein langes, grünes Tal mit Blick auf die Gletscher."],
        ["Braunschweiger Hütte", 46.9300, 10.9200, 80, "Hoch über dem Gletscher, auf 2.759 Metern."],
        ["Vent", 46.8600, 10.9100, 90, "Bergsteigerdorf im hinteren Ötztal."],
        ["Similaunhütte", 46.7700, 10.8500, 100, "Am Übergang nach Italien. Ganz in der Nähe wurde der Ötzi gefunden."],
        ["Vernagt-Stausee", 46.7300, 10.8500, 106, "Türkisfarbenes Wasser im Schnalstal."],
        ["Meran", 46.6700, 11.1600, 125, "Palmen und Weinberge. Geschafft: über die Alpen!"]
      ]
    },
    {
      id: "wall", code: "LIMES", title: "Der Wall im Norden", ort: "Nordengland", art: "alles", emoji: "🛡️",
      farben: ["#7c2d12", "#fde68a"], form: "schild",
      text: "Entlang des römischen Grenzwalls quer durch England, von Küste zu Küste.",
      stopps: [
        ["Segedunum", 54.9880, -1.5310, 0, "Das östlichste Kastell des Walls in Wallsend."],
        ["Newcastle", 54.9700, -1.6100, 6, "Die Brücken über den Tyne."],
        ["Heddon-on-the-Wall", 54.9900, -1.7900, 23, "Hier ist zum ersten Mal ein langes Stück Mauer zu sehen."],
        ["Chollerford", 55.0300, -2.1300, 45, "Reste einer römischen Brücke über den North Tyne."],
        ["Housesteads", 55.0130, -2.3300, 60, "Das besterhaltene Kastell, mit Kasernen und Latrinen."],
        ["Einsame Senke", 55.0000, -2.3900, 65, "Der Wall läuft wie eine Achterbahn über die Felsrippe Whin Sill."],
        ["Birdoswald", 54.9900, -2.6000, 80, "Langes Mauerstück mit Blick ins Tal des Irthing."],
        ["Carlisle", 54.8900, -2.9300, 110, "Burg und Kathedrale der Grenzstadt."],
        ["Bowness-on-Solway", 54.9500, -3.2100, 135, "Westende am Solway Firth. Von Meer zu Meer!"]
      ]
    },
    {
      id: "hanse", code: "HANSE", title: "Hanse-Pfad", ort: "Hamburg bis Stralsund", art: "alles", emoji: "⚓",
      farben: ["#7f1d1d", "#fca5a5"], form: "siegel",
      text: "Von Hamburg die Ostseeküste entlang durch die alten Hansestädte bis nach Stralsund.",
      stopps: [
        ["Hamburger Rathaus", 53.5503, 9.9925, 0, "Start vor dem Rathaus mit seinem grünen Kupferdach."],
        ["Schloss Ahrensburg", 53.6750, 10.2400, 25, "Das weiße Renaissanceschloss im Wassergraben."],
        ["Bad Oldesloe", 53.8100, 10.3700, 45, "Kleinstadt an Trave und Beste."],
        ["Holstentor Lübeck", 53.8664, 10.6797, 70, "Das Tor mit den schiefen Türmen, Symbol der Hanse."],
        ["Travemünde", 53.9600, 10.8700, 90, "Am Meer: die Viermastbark am Priwall."],
        ["Grevesmühlen", 53.8600, 11.1900, 120, "Durch das hügelige Klützer Winkel."],
        ["Alter Hafen Wismar", 53.8950, 11.4600, 145, "Backsteingiebel und Fischbrötchen direkt vom Kutter."],
        ["Kühlungsborn", 54.1500, 11.7600, 180, "Bäderarchitektur und die längste Strandpromenade der Küste."],
        ["Leuchtturm Warnemünde", 54.1800, 12.0800, 205, "Kreuzfahrtschiffe ziehen am Alten Strom vorbei."],
        ["Rostock", 54.0900, 12.1300, 220, "Die alte Universitätsstadt an der Warnow."],
        ["Ribnitz-Damgarten", 54.2400, 12.4300, 250, "Bernsteinstadt am Bodden."],
        ["Stralsund", 54.3150, 13.0970, 300, "Ziel am Strelasund, gegenüber liegt Rügen."]
      ]
    },
    {
      id: "tokaido", code: "EDO", title: "Die Ostmeerstraße", ort: "Japan", art: "alles", emoji: "⛩️",
      farben: ["#b91c1c", "#fef3c7"], form: "kreis",
      text: "Die alte Küstenstraße zwischen Edo und Kyoto, auf der früher Fürsten, Pilger und Boten reisten.",
      stopps: [
        ["Nihonbashi", 35.6840, 139.7740, 0, "Die Brücke im Herzen Tokios, Nullpunkt aller alten Fernstraßen."],
        ["Shinagawa", 35.6200, 139.7400, 8, "Die erste Poststation, früher mit Blick auf die Bucht."],
        ["Kawasaki", 35.5300, 139.7000, 18, "Der Tempel Kawasaki Daishi."],
        ["Kanagawa", 35.4700, 139.6200, 27, "Heute Yokohama, damals ein Teehaus-Viertel am Hang."],
        ["Totsuka", 35.4000, 139.5300, 42, "Hier übernachteten viele Reisende nach dem ersten Tag."],
        ["Odawara", 35.2500, 139.1500, 83, "Die weiße Burg vor den Bergen."],
        ["Hakone-Pass", 35.1900, 139.0300, 100, "Der härteste Anstieg, mit Zedernallee und dem See Ashi."],
        ["Mishima", 35.1200, 138.9100, 115, "Klare Quellbäche vom Fuji."],
        ["Fuji-Blick bei Yoshiwara", 35.1600, 138.6800, 140, "Hier liegt der Berg links der Straße, statt rechts."],
        ["Sunpu (Shizuoka)", 34.9700, 138.3800, 170, "Teefelder an den Hängen."],
        ["Kakegawa", 34.7700, 138.0100, 220, "Eine kleine hölzerne Burg."],
        ["Hamamatsu", 34.7100, 137.7300, 250, "Stadt der Musikinstrumente."],
        ["Arai-Kontrollposten", 34.6900, 137.5600, 268, "Die einzige erhaltene Kontrollstation der Straße."],
        ["Okazaki", 34.9500, 137.1700, 320, "Geburtsort eines berühmten Shogun."],
        ["Atsuta-Schrein", 35.1300, 136.9100, 350, "Einer der wichtigsten Schreine Japans."],
        ["Kuwana", 35.0700, 136.6900, 365, "Früher ging es per Boot über die Bucht."],
        ["Seki", 34.8500, 136.3900, 405, "Ein ganzer Straßenzug mit alten Holzhäusern."],
        ["Suzuka-Pass", 34.8800, 136.3200, 415, "Der letzte Bergpass vor Kyoto."],
        ["Kusatsu", 35.0200, 135.9600, 470, "Hier treffen sich zwei alte Fernstraßen."],
        ["Ōtsu am Biwa-See", 35.0000, 135.8600, 478, "Der größte See Japans."],
        ["Sanjō-Brücke Kyoto", 35.0090, 135.7720, 492, "Ziel an der Brücke über den Kamo-Fluss."]
      ]
    },
    {
      id: "camino", code: "MUSCHEL", title: "Weg der Muschel", ort: "Nordspanien", art: "alles", emoji: "🐚",
      farben: ["#1e3a8a", "#facc15"], form: "stern",
      text: "Der große Pilgerweg über die Pyrenäen, durch Weinberge, die Meseta und Galicien bis Santiago.",
      stopps: [
        ["Saint-Jean-Pied-de-Port", 43.1630, -1.2370, 0, "Start am Fuß der Pyrenäen."],
        ["Roncesvalles", 43.0090, -1.3190, 25, "Nach dem Pass: das Kloster auf der spanischen Seite."],
        ["Pamplona", 42.8170, -1.6440, 68, "Die Stadtmauern und die Plaza del Castillo."],
        ["Puente la Reina", 42.6720, -1.8140, 92, "Die romanische Brücke über den Arga."],
        ["Estella", 42.6710, -2.0300, 114, "Am Weinbrunnen gibt es Wein für Pilger."],
        ["Logroño", 42.4650, -2.4450, 160, "Hauptstadt der Rioja, Tapas in der Calle Laurel."],
        ["Santo Domingo de la Calzada", 42.4400, -2.9530, 210, "In der Kathedrale leben ein Huhn und ein Hahn."],
        ["Burgos", 42.3430, -3.6970, 280, "Die gotische Kathedrale."],
        ["Castrojeriz", 42.2880, -4.1380, 320, "Mitten in der Meseta, dem weiten Hochland."],
        ["Sahagún", 42.3710, -5.0300, 400, "Die Hälfte des Weges ist geschafft."],
        ["León", 42.5990, -5.5670, 455, "Die Kathedrale mit ihren riesigen Glasfenstern."],
        ["Astorga", 42.4580, -6.0560, 505, "Ein Bischofspalast wie aus einem Märchen."],
        ["Eisenkreuz", 42.4880, -6.3600, 530, "Der höchste Punkt. Pilger legen hier einen mitgebrachten Stein ab."],
        ["Ponferrada", 42.5460, -6.5900, 560, "Die Templerburg."],
        ["O Cebreiro", 42.7080, -7.0430, 610, "Steinhäuser mit Strohdächern beim Eintritt nach Galicien."],
        ["Sarria", 42.7800, -7.4140, 655, "Ab hier sind es die letzten 100 Kilometer."],
        ["Arzúa", 42.9270, -8.1630, 740, "Eukalyptuswälder und Käse."],
        ["Santiago de Compostela", 42.8810, -8.5460, 780, "Ankunft auf dem Platz vor der Kathedrale. Buen Camino!"]
      ]
    },
    {
      id: "seide", code: "KARAWANE", title: "Karawane nach Westen", ort: "Zentralasien", art: "alles", emoji: "🐫",
      farben: ["#92400e", "#fde047"], form: "sechseck",
      text: "Die Jahres-Challenge: auf der alten Handelsroute von Xi'an durch Wüsten und Oasen bis Samarkand.",
      stopps: [
        ["Xi'an", 34.3400, 108.9400, 0, "Start an der alten Stadtmauer. Ganz in der Nähe steht die Terrakotta-Armee."],
        ["Lanzhou", 36.0600, 103.8300, 630, "Die erste Brücke über den Gelben Fluss."],
        ["Jiayuguan", 39.7700, 98.2900, 1350, "Das Westtor der Großen Mauer."],
        ["Dunhuang", 40.1400, 94.6600, 1700, "Singende Sanddünen und die Höhlen mit tausend Buddhas."],
        ["Turpan", 42.9500, 89.1800, 2300, "Die heißeste Oase, mit Weinbergen unter dem Meeresspiegel."],
        ["Kaschgar", 39.4700, 75.9900, 3400, "Der große Sonntagsmarkt am Fuß des Pamir."],
        ["Osch", 40.5300, 72.8000, 3700, "Der heilige Berg Sulaiman-Too."],
        ["Samarkand", 39.6500, 66.9700, 4300, "Der Registan mit seinen türkisblauen Kuppeln. Ziel der Karawane!"]
      ]
    }
  ];
  /* Kategorien der ersten zehn Routen. */
  const KAT = {alster: "stadt", sylt: "natur", marathon: "kultur", elbe: "natur", alpen: "natur", wall: "kultur", hanse: "kultur", tokaido: "kultur", camino: "kultur", seide: "kultur"};
  CHALLENGES.forEach(c => { c.kat = KAT[c.id]; });

  /* Neue Routen werden kompakt beschrieben und hier gebaut. Wegmarke: [Name, Breite, Länge, kurz, lang, Art, Fahrplantag].
     Art: "r" real, "m" Mythos, "d" Dichtung (nur Kultur-Routen), sonst real.
     Kilometer: aus den Koordinaten (Luftlinie mal 1,3) oder, mit gesamt, auf die gewählte Gesamtstrecke gestreckt; mit nachTag verteilt nach Fahrplantag. */
  const rad = x => x * Math.PI / 180;
  const luft = (a, b) => { const dl = rad(b[2] - a[2]), dp = rad(b[1] - a[1]); const h = Math.sin(dp / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dl / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
  function bau(d) {
    const st = d.stopps;
    let cum = [0];
    for (let i = 1; i < st.length; i++) cum.push(cum[i - 1] + luft(st[i - 1], st[i]));
    const nat = cum[cum.length - 1] * (d.faktor || 1.3);
    const total = d.gesamt || Math.round(nat * 10) / 10;
    const lastD = st[st.length - 1][6];
    const km = cum.map((c, i) => {
      if (i === 0) return 0;
      const v = d.nachTag ? total * st[i][6] / lastD : total * c / (cum[cum.length - 1] || 1);
      return Math.round(v * 10) / 10;
    });
    for (let i = 1; i < st.length; i++) { // Längengrade fortlaufend, damit Linien nicht quer über die Karte springen
      while (st[i][2] - st[i - 1][2] > 180) st[i][2] -= 360;
      while (st[i][2] - st[i - 1][2] < -180) st[i][2] += 360;
    }
    const out = Object.assign({}, d, {stopps: st.map((s, i) => [s[0], s[1], s[2], km[i], s[3], s[4], s[5] || "r"].concat(d.nachTag ? [s[6]] : []))});
    delete out.gesamt; delete out.faktor; delete out.nachTag;
    CHALLENGES.push(out);
    return out;
  }
  root.SCHRITTE_BAU = bau;
  root.SCHRITTE_CHALLENGES = CHALLENGES;
})(typeof window !== "undefined" ? window : globalThis);
