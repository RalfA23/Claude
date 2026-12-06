/* Natur-Challenges: Fernwanderwege und Gebirge (Koordinaten gerundet, Gesamtlängen nach den üblichen Wegangaben). */
(function (root) {
  "use strict";
  const B = root.SCHRITTE_BAU;
  B({id: "westweg", code: "RAUTE", kat: "natur", title: "Westweg im Schwarzwald", ort: "Baden-Württemberg", art: "alles", emoji: "🌲", farben: ["#14532d", "#fca5a5"], form: "berg", gesamt: 285,
    text: "Der älteste Höhenweg des Schwarzwalds, von Pforzheim nach Basel, markiert mit einer roten Raute.",
    stopps: [
      ["Pforzheim", 48.8922, 8.6946, "Start in der Goldstadt.", "Pforzheim ist für Schmuck und Uhren bekannt. Das Wegzeichen des Westwegs, eine rote Raute auf weißem Grund, begleitet dich bis Basel."],
      ["Hornisgrinde", 48.6019, 8.2008, "Höchster Berg des Nordschwarzwalds.", "Mit 1163 Metern ist sie ein Hochmoor mit Aussichtsturm. Gleich darunter liegt der Mummelsee, an dem die Sage vom Wassermann erzählt wird."],
      ["Kniebis", 48.4833, 8.3333, "Das höchste Dorf im Nordschwarzwald.", "Der Ort liegt auf rund 950 Metern und ist ein alter Übergang zwischen Rhein und Neckar."],
      ["Rohrhardsberg", 48.1700, 8.2000, "Hochweiden mit Fernblick.", "Hier gibt es Hochmoore und Weiden mit Rindern. Bei klarem Wetter sieht man bis zu den Alpen."],
      ["Kandel", 48.0600, 8.0120, "Der Hausberg der Region Freiburg.", "Vom Gipfel schaut man ins Rheintal und bis zu den Vogesen. Bei kalten Wintern ist er oft beschneit, bevor das Tal es ist."],
      ["Schauinsland", 47.9100, 7.9000, "Der Berg mit der Seilbahn.", "Ein altes Bergwerk steht in seinem Inneren. Die Schauinsland-Seilbahn fährt von Freiburg hinauf."],
      ["Feldberg", 47.8740, 8.0040, "Der höchste Berg des Schwarzwalds.", "Mit 1493 Metern ist er auch im Sommer windig. Hier wachsen Pflanzen, die sonst erst in den Alpen leben."],
      ["Belchen", 47.8230, 7.8330, "Gipfel mit Rundumblick.", "Vom Belchen sieht man bei klarem Wetter Alpen, Vogesen und Jura. Er gilt als einer der schönsten Aussichtsberge Süddeutschlands."],
      ["Basel", 47.5596, 7.5886, "Ziel am Rhein.", "Nach rund 285 Kilometern endet der Weg in der Stadt am Dreiländereck. Das Münster über dem Rhein ist ein schöner Abschluss."]
    ]});
  B({id: "kungsleden", code: "FJALL", kat: "natur", title: "Kungsleden, der Königspfad", ort: "Schwedisch-Lappland", art: "alles", emoji: "🏔️", farben: ["#1e3a8a", "#a7f3d0"], form: "welle", gesamt: 105,
    text: "Der nördliche Teil des berühmtesten schwedischen Wanderwegs: von Abisko durchs Fjäll bis zum Fuß des höchsten Bergs.",
    stopps: [
      ["Abisko", 68.3500, 18.8300, "Start am Eingang des Nationalparks.", "Abisko ist für klaren Himmel bekannt. Im Winter sieht man hier oft Polarlichter, im Sommer scheint die Mitternachtssonne."],
      ["Abiskojaure", 68.2900, 18.3800, "Erste Hütte am See.", "Nach rund 14 Kilometern erreichst du die erste Hütte. Es gibt eine Sauna am Ufer, ein alter Brauch der Wandernden."],
      ["Alesjaure", 68.2200, 18.1800, "Hütte am offenen Fjäll.", "Die Landschaft wird weit und baumlos. Hier hört man vor allem Wind und Wasser."],
      ["Tjäktja-Pass", 68.0500, 18.0500, "Der höchste Punkt der Route.", "Der Pass liegt auf rund 1100 Metern. Selbst im Hochsommer kann hier noch Schnee liegen."],
      ["Sälka", 67.9700, 18.3500, "Hütte unter hohen Bergen.", "Von Sälka aus siehst du die Gipfel des Kebnekaise-Massivs im Osten. Rentiere der Samen ziehen in der Gegend umher."],
      ["Singi", 67.8700, 18.4500, "Die Hütte vor dem Berg.", "Von hier führt ein Abzweig zum Kebnekaise. Die Hütte liegt an einem klaren Bach."],
      ["Kebnekaise", 67.9000, 18.5500, "Schwedens höchster Berg.", "Der Gipfel ragt auf etwa 2100 Meter, seine Höhe schwankt, weil der Gletscher schmilzt. Die Bergstation am Fuß ist ein Ausgangspunkt für Touren."],
      ["Nikkaluokta", 67.8500, 19.0000, "Ziel im Samendorf.", "Das Dorf wird von Samen bewirtschaftet. Hier gibt es Rentierfleisch, und das Boot über den See ist eine ruhige Abkürzung."]
    ]});
  B({id: "altavia", code: "DOLO", kat: "natur", title: "Alta Via 1 in den Dolomiten", ort: "Italien", art: "alles", emoji: "⛰️", farben: ["#7c2d12", "#fed7aa"], form: "berg", gesamt: 120,
    text: "Der klassische Höhenweg von Pragser Wildsee bis in die Gegend von Belluno, mit Hütten und Felswänden.",
    stopps: [
      ["Pragser Wildsee", 46.6940, 12.0850, "Smaragdgrüner See am Start.", "Der See liegt im Naturpark Fanes-Sennes-Prags. Er ist ein beliebtes Ausflugsziel, doch der Weg verlässt die Menge schnell."],
      ["Lagazuoi", 46.5190, 12.0070, "Kriegstunnel im Fels.", "Im Ersten Weltkrieg wurde hier um den Berg gekämpft, Tunnel im Fels sind erhalten. Von der Hütte sieht man weit über die Dolomiten."],
      ["Cinque Torri", 46.5200, 12.0400, "Fünf Felstürme.", "Ein Freilichtmuseum erinnert an die Schützengräben des Ersten Weltkriegs. Die Türme sind bei Kletternden beliebt."],
      ["Rifugio Nuvolau", 46.4977, 12.0460, "Hütte auf der Wolke.", "Die Hütte liegt auf rund 2600 Metern und gilt als älteste Schutzhütte der Dolomiten. Der Name bedeutet etwa „große Wolke“."],
      ["Forcella Staulanza", 46.4000, 12.0300, "Pass mit Blick auf den Pelmo.", "Der Monte Pelmo wird „Thron Gottes“ genannt, wegen seiner Form. Er steht dir gegenüber wie ein Riesenstuhl."],
      ["Rifugio Coldai", 46.3764, 12.0780, "Hütte am Bergsee.", "Unter der Nordwand des Civetta, die Bergsteigende die „Wand der Wände“ nennen. Der kleine See davor spiegelt sie."],
      ["Passo Duran", 46.2800, 12.0500, "Übergang in den Süden.", "Hier wird das Gelände weicher, der Weg führt durch Wald und Almen."],
      ["Belluno", 46.1405, 12.2167, "Ziel am Fluss Piave.", "Die Stadt liegt am Fuß der Dolomiten. Nach dem Abstieg ist ein Eis auf dem Domplatz fast Pflicht."]
    ]});
  B({id: "hauteroute", code: "MATTER", kat: "natur", title: "Haute Route: Chamonix–Zermatt", ort: "Frankreich und Schweiz", art: "alles", emoji: "🧗", farben: ["#0c4a6e", "#e0f2fe"], form: "stern", gesamt: 180,
    text: "Von Mont Blanc bis Matterhorn: der berühmte Weg zwischen den höchsten Bergen der Westalpen.",
    stopps: [
      ["Chamonix", 45.9237, 6.8694, "Start am Mont Blanc.", "Der Mont Blanc ist mit 4806 Metern der höchste Berg der Alpen. Chamonix war 1924 der Austragungsort der ersten Olympischen Winterspiele."],
      ["Trient", 46.0600, 7.0000, "Erstes Dorf in der Schweiz.", "Du überschreitest den Col de Balme und bist im Wallis. Der Trient-Gletscher liegt oberhalb des Dorfs."],
      ["Champex-Lac", 46.0270, 7.1150, "Ein Bergsee mit Ruderbooten.", "Ein kleines Dorf am See. Hier gibt es einen alpinen Botanischen Garten."],
      ["Verbier", 46.0960, 7.2280, "Skiort im Sommer.", "Im Winter ein berühmtes Skigebiet. Im Sommer sind seine Lifte und Hütten Ausgangspunkt für große Etappen."],
      ["Arolla", 46.0230, 7.4830, "Hochtal unter dem Mont Collon.", "Arolla ist ein ruhiges Bergdorf, bekannt für Arven, die uralten Bergkiefern, und für die Pyramide des Mont Collon."],
      ["Zinal", 46.1340, 7.6330, "Dorf im Val d'Anniviers.", "Die Region ist durch Sonne und Trockenheit geprägt. Man findet Almen, Wasserleiten und alte Holzspeicher."],
      ["Grächen", 46.1960, 7.8370, "Dorf auf der Terrasse.", "Das Dorf liegt hoch über dem Mattertal. Von hier siehst du die großen Viertausender."],
      ["Zermatt", 46.0207, 7.7491, "Ziel am Matterhorn.", "Das Matterhorn (4478 Meter) wurde 1865 erstmals bestiegen, mit einem tragischen Abstieg. Im Ort fahren keine Autos mit Verbrennungsmotor."]
    ]});
})(typeof window !== "undefined" ? window : globalThis);
