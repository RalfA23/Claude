/* Stadt-Challenges: Rundgänge zu Fuß durch große Städte. Koordinaten gerundet, Karte ist schematisch. Bau-Format siehe challenges.js. */
(function (root) {
  "use strict";
  const B = root.SCHRITTE_BAU;
  B({id: "paris", code: "SEINE", kat: "stadt", title: "Paris zu Fuß", ort: "Frankreich", art: "alles", emoji: "🥐", farben: ["#1e3a5f", "#f4c95d"], form: "kreis",
    text: "Von der Eisenbahn aus Eisen bis zur Kirche auf dem Hügel: ein Rundgang an Seine, Museen und Boulevards.", faktor: 1.35,
    stopps: [
      ["Eiffelturm", 48.8584, 2.2945, "Start unter dem 330 Meter hohen Eisenturm.", "Gustave Eiffels Firma baute ihn für die Weltausstellung 1889. Viele Pariser hielten ihn zuerst für hässlich, heute ist er das Wahrzeichen der Stadt."],
      ["Musée d'Orsay", 48.8600, 2.3266, "Impressionisten in einem alten Bahnhof.", "Der Bahnhof Gare d'Orsay von 1900 wurde zum Museum umgebaut. Die große Uhr hinter den Glasfenstern gehört zu den schönsten Fotomotiven."],
      ["Louvre", 48.8606, 2.3376, "Vom Königsschloss zum größten Kunstmuseum.", "Der Louvre war erst eine Festung, dann ein Schloss und seit 1793 ein Museum. Die Glaspyramide von 1989 ist der neue Eingang."],
      ["Sainte-Chapelle", 48.8554, 2.3450, "Eine Kapelle wie ein Glasschrein.", "König Ludwig IX. ließ sie im 13. Jahrhundert für Reliquien bauen. Die oberen Fenster sind fast ganz aus buntem Glas."],
      ["Notre-Dame", 48.8530, 2.3499, "Die gotische Kathedrale auf der Seine-Insel.", "Bau ab 1163. Der Brand 2019 zerstörte das Dach und den Turm, die Wiedereröffnung erfolgte Ende 2024. Von hier aus werden in Frankreich Entfernungen gemessen."],
      ["Panthéon", 48.8462, 2.3464, "Ruhestätte großer Franzosen.", "Hier liegen Voltaire, Victor Hugo und Marie Curie. Im Inneren hängt das Foucaultsche Pendel, das die Erddrehung zeigt."],
      ["Centre Pompidou", 48.8606, 2.3522, "Ein Museum mit den Rohren außen.", "Treppen, Rohre und Lüftung liegen außen, damit innen freie Räume bleiben. Das Haus öffnete 1977 und war zuerst sehr umstritten."],
      ["Père Lachaise", 48.8614, 2.3933, "Der berühmteste Friedhof der Stadt.", "Seit 1804 angelegt, ein Park mit Wegen und Bäumen. Hier ruhen unter anderem Oscar Wilde, Édith Piaf und Chopin."],
      ["Sacré-Cœur", 48.8867, 2.3431, "Weiße Kirche über der Stadt.", "Auf dem Hügel Montmartre mit Blick über ganz Paris. Der Kalkstein wird bei Regen sogar heller."],
      ["Arc de Triomphe", 48.8738, 2.2950, "Zwölf Straßen laufen auf ihn zu.", "Napoleon ließ ihn 1806 beginnen, fertig war er erst 1836. Unter dem Bogen brennt die ewige Flamme für den unbekannten Soldaten."]
    ]});
  B({id: "lissabon", code: "TEJO", kat: "stadt", title: "Lissabon auf sieben Hügeln", ort: "Portugal", art: "alles", emoji: "🚋", farben: ["#b45309", "#fef3c7"], form: "schild",
    text: "Gelbe Straßenbahnen, Kacheln und Aussichtspunkte: von der Altstadt am Tejo bis zu den Entdeckern in Belém.", faktor: 1.9,
    stopps: [
      ["Praça do Comércio", 38.7075, -9.1364, "Der große Platz am Fluss.", "Nach dem Erdbeben von 1755 baute man die Unterstadt neu. Der Platz öffnet sich zum Tejo wie ein Tor zum Meer."],
      ["Sé de Lisboa", 38.7099, -9.1331, "Die älteste Kirche der Stadt.", "Die Kathedrale wurde Mitte des 12. Jahrhunderts begonnen und überstand mehrere Erdbeben. Ihre Türme wirken wie eine Festung."],
      ["Castelo de São Jorge", 38.7139, -9.1334, "Burg mit Blick über die Dächer.", "Die Mauern stammen aus der Zeit der Mauren. Vom Hügel aus sieht man bis zur Brücke am Tejo."],
      ["Alfama", 38.7115, -9.1290, "Gassen, Fado und Wäscheleinen.", "Das älteste Viertel. Hier wird Fado gesungen, ein melancholisches Lied über Sehnsucht, die „Saudade“."],
      ["Panteão Nacional", 38.7152, -9.1255, "Die Kuppel über dem Flohmarkt.", "Die Kirche Santa Engrácia brauchte fast 300 Jahre zum Bau. Dienstags und samstags ist ringsum der Flohmarkt."],
      ["Elevador de Santa Justa", 38.7121, -9.1394, "Ein Aufzug aus Eisen als Aussicht.", "1902 eröffnet, im neugotischen Stil. Er verbindet die Unterstadt mit dem Platz Largo do Carmo."],
      ["Miradouro São Pedro de Alcântara", 38.7153, -9.1440, "Terrasse über dem Bairro Alto.", "Von hier sieht man die Burg gegenüber. Abends treffen sich hier viele Menschen zum Sonnenuntergang."],
      ["LX Factory", 38.7030, -9.1787, "Alte Fabrik, neue Läden.", "Unter der Brücke des 25. April wurde ein Industriegelände zum Kreativviertel mit Cafés und Buchläden."],
      ["Mosteiro dos Jerónimos", 38.6979, -9.2068, "Kloster aus Seefahrerzeit.", "Gebaut ab 1501 vom Reichtum der Entdeckungsfahrten. Im Inneren liegt das Grab von Vasco da Gama."],
      ["Torre de Belém", 38.6916, -9.2160, "Der Turm am Fluss.", "Der Wehrturm von 1521 stand ursprünglich weiter im Wasser. Von hier liefen Schiffe in die Welt aus."]
    ]});
  B({id: "rom", code: "FORUM", kat: "stadt", title: "Rom, ewige Stadt", ort: "Italien", art: "alles", emoji: "🏛️", farben: ["#9a3412", "#fde68a"], form: "sechseck",
    text: "Von der Arena bis zum Petersdom: Antike, Brunnen, Plätze und Kuppeln auf einem langen Spaziergang.", faktor: 1.7,
    stopps: [
      ["Kolosseum", 41.8902, 12.4922, "Die größte Arena der Antike.", "Eröffnet im Jahr 80 mit Spielen, die 100 Tage dauerten. Es fasste etwa 50.000 Zuschauer."],
      ["Caracalla-Thermen", 41.8789, 12.4925, "Ein Badepalast für Tausende.", "Kaiser Caracalla weihte die Thermen 216 ein. Bis zu 1600 Menschen konnten gleichzeitig baden, dazu gab es Bibliotheken und Gärten."],
      ["Forum Romanum", 41.8925, 12.4853, "Das Zentrum des alten Rom.", "Hier lagen Tempel, Gerichtshallen und die Rednerbühne. Heute stehen Säulen zwischen Gras und Katzen."],
      ["Kapitol", 41.8933, 12.4828, "Michelangelos Platz.", "Der Hügel war das religiöse Herz der Stadt. Den Platz mit dem Reiterstandbild von Marc Aurel gestaltete Michelangelo."],
      ["Circus Maximus", 41.8861, 12.4851, "Rennbahn für Wagen.", "Hier fanden Wagenrennen vor bis zu 150.000 Menschen statt. Heute ist es eine große Wiese."],
      ["Trastevere", 41.8896, 12.4698, "Das Viertel jenseits des Tibers.", "Enge Gassen, Wäsche an den Fenstern, abends volle Plätze. Die Kirche Santa Maria in Trastevere hat Mosaiken aus dem Mittelalter."],
      ["Petersdom", 41.9022, 12.4539, "Die größte Kirche der Christenheit.", "Die Kuppel plante Michelangelo, gebaut wurde sie bis 1590. Der Platz davor mit den Säulengängen stammt von Bernini."],
      ["Engelsburg", 41.9031, 12.4663, "Grabmal, Festung, Museum.", "Kaiser Hadrian ließ sie als Grab bauen, später wurde sie Fluchtburg der Päpste. Von der Brücke davor säumen Engel den Weg."],
      ["Piazza Navona", 41.8992, 12.4731, "Ein Platz in der Form einer Rennbahn.", "Die Form stammt vom Stadion des Domitian. Berninis Vierströmebrunnen steht in der Mitte."],
      ["Pantheon", 41.8986, 12.4769, "Eine Kuppel mit Loch.", "Die Kuppel ist fast 2000 Jahre alt und oben offen. Bei Regen fällt tatsächlich Wasser hinein, ein Abfluss im Boden leitet es ab."],
      ["Trevi-Brunnen", 41.9009, 12.4833, "Münze über die Schulter.", "Wer eine Münze rückwärts hineinwirft, kommt der Sage nach nach Rom zurück. Täglich sammelt man so mehrere tausend Euro für Wohltätigkeit."],
      ["Spanische Treppe", 41.9060, 12.4828, "135 Stufen nach oben.", "Sie verbindet den Platz unten mit der Kirche Trinità dei Monti. Im Frühling blüht hier oft Azalee."],
      ["Villa Borghese", 41.9142, 12.4923, "Der große Park der Stadt.", "Ein Landschaftspark mit Teich, Museen und dem Pincio-Hügel, von dem man bei Sonnenuntergang über Rom blickt."]
    ]});
  B({id: "kyoto", code: "GION", kat: "stadt", title: "Kyoto, alte Hauptstadt", ort: "Japan", art: "alles", emoji: "⛩️", farben: ["#9f1239", "#fecdd3"], form: "stern",
    text: "Tausend Jahre Kaiserstadt: Tempel, Schreine, Gärten und Gassen mit Holzhäusern.", faktor: 1.35,
    stopps: [
      ["Fushimi Inari", 34.9671, 135.7727, "Tausende rote Tore den Berg hinauf.", "Der Schrein ist dem Reis gewidmet. Die Tore wurden von Firmen und Familien gespendet, jedes trägt einen Namen."],
      ["Tō-ji", 34.9805, 135.7476, "Die höchste Pagode Japans.", "Die fünfstöckige Pagode ist rund 55 Meter hoch. Am 21. jedes Monats ist hier ein Flohmarkt."],
      ["Kiyomizu-dera", 34.9949, 135.7850, "Die Holzbühne über dem Hang.", "Die große Terrasse wurde ohne einen einzigen Nagel gebaut. Darunter fließt die Quelle „Reines Wasser“, nach der der Tempel heißt."],
      ["Gion", 35.0037, 135.7757, "Das Viertel der Geisha.", "Holzhäuser mit Teehäusern an der Hanamikoji-Straße. Wer abends im Gion unterwegs ist, sieht hin und wieder eine Maiko, eine Lehrling-Geisha."],
      ["Yasaka-Schrein", 35.0036, 135.7785, "Schrein am Ende der Shijō-Straße.", "Im Juli feiert Kyoto hier das Gion Matsuri, eines der größten Feste Japans. Abends leuchten viele Laternen."],
      ["Nishiki-Markt", 35.0050, 135.7646, "Die Küche von Kyoto.", "Eine überdachte Gasse mit über 100 Läden für Tsukemono, Tofu und Süßes. Man nennt sie „Kyotos Küche“."],
      ["Nijō-Schloss", 35.0142, 135.7480, "Der Boden zwitschert.", "Die Gänge haben „Nachtigallenböden“, die bei jedem Schritt singen. So hörte man Eindringlinge kommen."],
      ["Kaiserpalast", 35.0254, 135.7621, "Park mit alter Residenz.", "Bis 1868 wohnten hier die Kaiser. Der große Kiesgarten ist ein Spaziergang mit viel Himmel."],
      ["Nanzen-ji und Philosophenweg", 35.0114, 135.7940, "Ein Bach unter Kirschbäumen.", "Ein Weg am Kanal entlang, den der Philosoph Nishida Kitarō zum Nachdenken benutzt haben soll. Im April ist er rosa."],
      ["Ginkaku-ji", 35.0270, 135.7982, "Der Silberne Pavillon.", "Er wurde nie mit Silber belegt. Berühmt ist der Sandgarten mit einem Kegel, der den Fuji darstellen soll."],
      ["Kinkaku-ji", 35.0394, 135.7292, "Der goldene Pavillon im Teich.", "Die oberen Stockwerke sind mit Blattgold belegt. 1950 brannte er nieder und wurde 1955 neu gebaut."],
      ["Arashiyama-Bambushain", 35.0170, 135.6713, "Ein grüner Tunnel.", "Die Bambusstämme wachsen bis zu 20 Meter hoch. Der Wind lässt sie rauschen, ein Klang, den Japan unter geschützten Geräuschen führt."]
    ]});
  B({id: "osaka", code: "DOTON", kat: "stadt", title: "Osaka, Stadt der Esser", ort: "Japan", art: "alles", emoji: "🏯", farben: ["#b91c1c", "#fde047"], form: "siegel",
    text: "Burg, Neonstraßen, Markthallen und Hafen: Osaka geht man mit Hunger.", faktor: 1.35,
    stopps: [
      ["Burg Osaka", 34.6873, 135.5262, "Die Burg Toyotomi Hideyoshis.", "Hideyoshi ließ sie 1583 bauen, um seine Macht zu zeigen. Der heutige Hauptturm stammt von 1931, innen ist er ein Museum."],
      ["Nakanoshima", 34.6925, 135.5018, "Park auf der Flussinsel.", "Zwischen zwei Flüssen liegen Rosengärten, Brücken und Museen im Stadtzentrum."],
      ["Umeda Sky Building", 34.7053, 135.4905, "Zwei Türme mit Brücke.", "Auf 173 Metern verbindet eine Plattform die Türme. Der Blick über Osaka ist nachts besonders schön."],
      ["Shitennō-ji", 34.6547, 135.5164, "Der älteste Tempel des Landes.", "Prinz Shōtoku ließ ihn 593 gründen. Er wurde mehrfach zerstört und wieder aufgebaut."],
      ["Shinsekai", 34.6525, 135.5063, "Die „neue Welt“ mit dem Turm.", "Das Viertel entstand 1912 nach dem Vorbild von Paris und New York. Berühmt sind Kushikatsu, frittierte Spieße, bei denen man nie zweimal in die Soße tunken darf."],
      ["Kuromon-Markt", 34.6627, 135.5063, "Die Küche von Osaka.", "Rund 150 Stände mit Fisch, Obst und Streetfood. Die Stadt nennt sich selbst „Küche der Nation“."],
      ["Dōtonbori", 34.6687, 135.5013, "Neonlichter am Kanal.", "Hier hängt die berühmte Läufer-Reklame. Typisch sind Takoyaki, Teigkugeln mit Oktopus, und Okonomiyaki."],
      ["Namba Yasaka", 34.6612, 135.4954, "Schrein mit Löwenkopf.", "Das Tor ist als riesiger Löwenkopf gebaut. Er soll Unheil „verschlucken“."],
      ["Sumiyoshi Taisha", 34.6128, 135.4931, "Schrein am alten Hafen.", "Einer der ältesten Schreine Japans, noch im Stil vor dem Buddhismus. Die steile Taikobashi-Brücke bringt Glück."],
      ["Kaiyūkan", 34.6545, 135.4289, "Aquarium am Hafen.", "Ein großes Becken zeigt den Pazifischen Ozean, mit Walhaien als Hauptattraktion."]
    ]});
  B({id: "bangkok", code: "KLONG", kat: "stadt", title: "Bangkok, Tempel und Märkte", ort: "Thailand", art: "alles", emoji: "🛕", farben: ["#a16207", "#fef9c3"], form: "welle",
    text: "Goldene Tempel am Fluss, Chinatown, Märkte und ein grüner Park mitten in der Millionenstadt.", faktor: 1.4,
    stopps: [
      ["Großer Palast", 13.7500, 100.4913, "Die Residenz der Könige.", "Seit 1782 Sitz der Könige. Die Dächer glänzen in Gold, Grün und Orange."],
      ["Wat Pho", 13.7465, 100.4927, "Der liegende Buddha.", "Die Figur ist 46 Meter lang und mit Perlmutt an den Füßen verziert. Wat Pho ist auch die Wiege der traditionellen thailändischen Massage."],
      ["Wat Arun", 13.7437, 100.4888, "Tempel der Morgenröte.", "Der Turm am Fluss ist mit Porzellanscherben und Muscheln bedeckt. Mit der Fähre kommt man in zwei Minuten hinüber."],
      ["Khao-San-Road", 13.7589, 100.4977, "Die Straße der Rucksackreisenden.", "Eine laute Straße mit Imbissen und Marktständen. Wer etwas ruhiger will, geht in die Nebengassen."],
      ["Riesenschaukel und Wat Suthat", 13.7514, 100.5013, "Rote Pfosten, hohe Tempel.", "Die Schaukel diente einmal einem brahmanischen Fest. Wat Suthat daneben hat eine der größten Buddha-Figuren der Stadt."],
      ["Goldener Berg (Wat Saket)", 13.7539, 100.5067, "Treppe mit Panorama.", "Rund 300 Stufen führen auf den künstlichen Hügel. Von oben sieht man die Stadt bis zum Fluss."],
      ["Chinatown (Yaowarat)", 13.7410, 100.5105, "Straßenküche bis in die Nacht.", "Abends reihen sich Stände mit Nudeln, Meeresfrüchten und Desserts. Im Wat Traimit steht ein Buddha aus massivem Gold, gut 5 Tonnen schwer."],
      ["Jim Thompson House", 13.7490, 100.5287, "Ein Haus aus alten Teakhäusern.", "Der Amerikaner Jim Thompson machte thailändische Seide weltberühmt. Sein Haus aus sechs alten Teakhäusern ist heute ein Museum."],
      ["Lumphini-Park", 13.7314, 100.5418, "Die grüne Lunge.", "Hier laufen früh morgens Tai-Chi-Gruppen. Im See schwimmen große Warane, die man gelassen vorbeigehen lässt."],
      ["Chatuchak-Markt", 13.7999, 100.5500, "Über 10.000 Stände.", "Am Wochenende einer der größten Märkte der Welt. Es gibt dort fast alles, von Pflanzen bis zu Antiquitäten."]
    ]});
})(typeof window !== "undefined" ? window : globalThis);
