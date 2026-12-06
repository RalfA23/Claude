/* Comic-Challenges: Es geht um die realen Orte und die Handlungen, keine Figuren, keine Comicbilder. Alle Infos sind eigene Worte. */
(function (root) {
  "use strict";
  const B = root.SCHRITTE_BAU;
  B({id: "gaule", code: "GALLIEN", kat: "comic", title: "Tour de Gaule", ort: "Frankreich", art: "alles", emoji: "🥖", farben: ["#1d4ed8", "#fde68a"], form: "siegel", gesamt: 1400,
    text: "Eine Rundreise durch Frankreich nach dem Muster der berühmten Gallier-Comics, bei der jede Stadt für etwas Gutes zu essen steht. Alle Texte sind eigene Worte zu den echten Orten.",
    stopps: [
      ["Le Conquet", 48.3600, -4.7800, "Hafen am Ende der Bretagne.", "Le Conquet liegt ganz im Westen des Landes, wo das Meer beginnt. Spezialität der Gegend: frischer Hummer und Langustinen, dazu Cidre und Crêpes."],
      ["Le Mans", 48.0061, 0.1996, "Stadt der Rillettes und des 24-Stunden-Rennens.", "Berühmt ist Le Mans für das Autorennen und für Rillettes, eine Schweinefleisch-Paste, die aufs Brot kommt. Die Altstadt hat noch römische Mauern."],
      ["Rouen", 49.4432, 1.0993, "Stadt der Gotik und der Ente.", "Die Kathedrale inspirierte Claude Monet zu einer Serie von Gemälden. Zum Essen gibt es Ente nach Rouener Art, mit Blutsauce."],
      ["Cambrai", 50.1760, 3.2350, "Süße Bonbons aus Nordfrankreich.", "Cambrai ist für die „Bêtises“ bekannt, kleine Pfefferminzbonbons mit Karamellstreifen. Der Legende nach entstanden sie aus einem Fehler."],
      ["Reims", 49.2583, 4.0317, "Krönungsstadt und Champagner.", "In der Kathedrale wurden fast 900 Jahre lang Frankreichs Könige gekrönt. Unter der Stadt liegen kilometerlange Kreidekeller voller Champagnerflaschen."],
      ["Paris", 48.8566, 2.3522, "Hauptstadt mit Baguette und Croissant.", "Die Stadt lebt vom Brot: Die Baguette gilt seit 2022 als immaterielles UNESCO-Kulturerbe. Dazu gehört Butter, Käse und Kaffee."],
      ["Lyon", 45.7640, 4.8357, "Stadt der Köche.", "Lyon gilt als Hauptstadt der französischen Küche. Typisch sind Quenelles, Würste und die „Bouchons“ genannten Gasthäuser."],
      ["Nizza", 43.7102, 7.2620, "Salat am Mittelmeer.", "Die Salade niçoise mit Thunfisch, Eiern, Tomaten und Oliven kommt von hier. Die Strandpromenade heißt Promenade des Anglais."],
      ["Marseille", 43.2965, 5.3698, "Hafenstadt der Fischsuppe.", "Die Bouillabaisse ist ein Eintopf aus mehreren Mittelmeerfischen. Gegründet wurde Marseille um 600 vor Christus von Griechen."],
      ["Toulouse", 43.6047, 1.4442, "Rosa Stadt und Cassoulet.", "Viele Häuser sind aus roten Ziegeln gebaut, daher „la ville rose“. Das Cassoulet ist ein deftiger Eintopf aus weißen Bohnen, Wurst und Ente."],
      ["Bordeaux", 44.8378, -0.5792, "Stadt des Weins.", "Die Weinregion um Bordeaux ist weltberühmt. Süß und lokal sind die Canelés, kleine Gebäckstücke mit einer dunklen Kruste."]
    ]});
  B({id: "bruessel", code: "COMICBXL", kat: "comic", title: "Comic-Parcours Brüssel", ort: "Belgien", art: "alles", emoji: "🎨", farben: ["#9d174d", "#fef08a"], form: "schild", faktor: 1.6,
    text: "Brüssel nennt sich Hauptstadt des Comics. Über 50 Hauswände der Stadt tragen große Comic-Wandbilder; hier ziehst du in drei Abschnitten durch die Viertel. Welche Wandbilder genau wo hängen, zeigt der offizielle Stadtplan der Stadt Brüssel.",
    stopps: [
      ["Comic-Museum", 50.8517, 4.3629, "Das Belgische Comic-Zentrum.", "Es sitzt in einem Jugendstil-Kaufhaus von Victor Horta aus dem Jahr 1906. Hier beginnt der Parcours, das Museum zeigt die Geschichte des belgischen Comics."],
      ["Marché aux Charbons", 50.8470, 4.3490, "Wandbilder im Zentrum.", "Rund um die Altstadt hängen mehrere große Wandbilder an Hausseiten, meist von bekannten belgischen Zeichnenden gestaltet."],
      ["Grand-Place", 50.8467, 4.3525, "Der Marktplatz mit den Zunfthäusern.", "Der Platz gehört zum UNESCO-Welterbe. Alle zwei Jahre wird er im August mit einem Blumenteppich bedeckt."],
      ["Manneken Pis", 50.8450, 4.3499, "Das berühmteste kleine Männchen.", "Die Bronzefigur ist nur etwa 60 Zentimeter groß und hat über 1000 Kostüme. Sie ist ein Wahrzeichen der Stadt."],
      ["Sablon", 50.8409, 4.3563, "Antiquitäten und Pralinen.", "Der Platz ist ein Viertel für Antiquitäten und Chocolatiers. Im Umfeld findest du weitere Wandbilder."],
      ["Marolles", 50.8370, 4.3470, "Viertel der kleinen Leute.", "Auf dem Flohmarkt am Place du Jeu de Balle gibt es jeden Morgen Trödel. Zahlreiche Wandbilder zieren die Seitenstraßen."],
      ["Mont des Arts", 50.8440, 4.3560, "Gärten mit Aussicht.", "Von hier schaut man über die Unterstadt bis zum Atomium. Die Uhr „Carillon“ spielt zu jeder vollen Stunde."],
      ["Sainte-Catherine", 50.8517, 4.3452, "Fischmarkt und Meeresfrüchte.", "Hier lag der alte Hafen. Heute stehen Fischlokale um den Platz, und im Winter ist hier Weihnachtsmarkt."],
      ["Kanal und Molenbeek", 50.8570, 4.3420, "Der Kanal als Grenze.", "Entlang des Kanals sind alte Fabriken zu Ateliers geworden. Auch hier entstehen neue Wandbilder."],
      ["Laeken und Atomium", 50.8949, 4.3415, "Das Modell eines Eisenkristalls.", "Das Atomium wurde 1958 zur Weltausstellung gebaut. Es zeigt einen Eisenkristall, 165 Milliarden Mal vergrößert."]
    ]});
  B({id: "weltreise", code: "ABENTEUER", kat: "comic", title: "Abenteuer-Weltreise", ort: "Weltweit", art: "alles", emoji: "🌍", farben: ["#0f766e", "#fde68a"], form: "kreis", gesamt: 3000,
    text: "Eine Reise zu den realen Orten, an denen berühmte Reporter-Abenteuer des belgischen Zeichners Hergé spielen. Die Figuren zeigt diese App nicht; die Infos erzählen die Verbindung zum Ort in eigenen Worten.",
    stopps: [
      ["Brüssel", 50.8503, 4.3517, "Hier lebte und arbeitete der Zeichner.", "Der Zeichner Georges Remi, genannt Hergé, wurde 1907 in Brüssel geboren. Hier erschienen die ersten Abenteuer seines jungen Reporters in einer Zeitung."],
      ["Genf", 46.2044, 6.1432, "Schauplatz eines Entführungsfalls.", "In einem Abenteuer rund um einen schwerhörigen Professor spielt Genf eine Rolle. Die Stadt ist durch den Genfer See und internationale Organisationen bekannt."],
      ["Kairo", 30.0444, 31.2357, "Wo der Pharao-Fall beginnt.", "Ein Abenteuer um geheimnisvolle Zigarren beginnt in Ägypten bei den Pyramiden von Gizeh. Die Gräber der Pharaonen gehören zu den ältesten Bauten der Welt."],
      ["Kathmandu", 27.7172, 85.3240, "Tor zum Himalaya.", "Ein Abenteuer führt in den Himalaya, auf der Suche nach einem verunglückten Freund. Kathmandu ist heute der Ausgangspunkt für Reisen in die Berge."],
      ["Shanghai", 31.2304, 121.4737, "Die Stadt am Huangpu.", "Ein Band spielt in China der 1930er Jahre, mit Shanghai als Schauplatz. Der Zeichner traf damals einen chinesischen Freund, der ihm viel über das Land beibrachte."],
      ["Sydney", -33.8688, 151.2093, "Flug 714 landet in Australien.", "Die Geschichte eines Fluges nach Sydney führt auf eine Insel in Indonesien. Das Opernhaus von Sydney ist seit 1973 das Wahrzeichen der Stadt."],
      ["Cusco", -13.5320, -71.9675, "Hauptstadt des Inka-Reiches.", "Die Handlung eines Abenteuers führt nach Peru zu einem verborgenen Sonnentempel. Cusco war einmal die Hauptstadt der Inka, in 3400 Metern Höhe."],
      ["Chicago", 41.8781, -87.6298, "Gangster und Hochhäuser.", "Ein Abenteuer in Amerika führt auch in die Stadt der Prohibition. Chicago gilt als Wiege der Wolkenkratzer."],
      ["Moskau", 55.7558, 37.6173, "Das erste Abenteuer.", "Das erste Abenteuer des Reporters erschien 1929 und spielt in Russland. Der Rote Platz und der Kreml sind die bekanntesten Orte."]
    ]});
  B({id: "westen", code: "PRAIRIE", kat: "comic", title: "Der Wilde Westen", ort: "USA", art: "alles", emoji: "🤠", farben: ["#9a3412", "#fde68a"], form: "stern", gesamt: 1500,
    text: "Auf den Spuren der Cowboy-Comics von Lucky Luke durch echte Städte des Wilden Westens. Die Comic-Figur zeigt diese App nicht; die Infos erzählen die wahre Geschichte der Orte.",
    stopps: [
      ["Deadwood", 44.3767, -103.7296, "Goldrausch in den Black Hills.", "Die Stadt entstand 1876 mit dem Goldrausch. Hier lebten Wild Bill Hickok, der in einem Saloon erschossen wurde, und Calamity Jane."],
      ["Dodge City", 37.7528, -100.0171, "Hauptstadt der Rinder.", "Die Stadt wurde in den 1870ern berühmt, als Viehtreiber ihre Herden hierher brachten. Die Boot Hill Cemetery erinnert an die gesetzlose Zeit."],
      ["Coffeyville", 37.0373, -95.6164, "Der Überfall der Dalton-Bande.", "1892 versuchte die Dalton-Bande gleich zwei Banken zugleich auszurauben. Die Bürger wehrten sich, und die Bande wurde fast vernichtet."],
      ["Fort Worth", 32.7555, -97.3308, "Stadt der Rinderhöfe.", "Die „Stockyards“ erinnern an die Zeit der Viehtriebe. Noch heute reiten Cowboys durch die Straße."],
      ["Langtry", 29.8100, -101.5640, "Das Gesetz westlich des Pecos.", "Der Friedensrichter Roy Bean sprach hier Recht in seiner Kneipe. Er nannte sich selbst „das Gesetz westlich des Pecos“."],
      ["Lincoln", 33.4900, -105.3800, "Billy the Kid.", "Hier fand der Lincoln-County-Krieg statt. Billy the Kid soll 1881 in der Nähe erschossen worden sein."],
      ["Santa Fe", 35.6870, -105.9378, "Älteste Hauptstadt der USA.", "Santa Fe wurde 1610 gegründet. Der Palast der Gouverneure ist das älteste öffentliche Gebäude des Landes."],
      ["Tombstone", 31.7129, -110.0676, "Schießerei am O.K. Corral.", "Hier fand 1881 die berühmte Schießerei statt. Die Stadt nennt sich „zu zäh zum Sterben“."],
      ["Monument Valley", 36.9980, -110.0985, "Felsen wie Wahrzeichen.", "Die roten Sandstein-Felsen stehen im Navajo-Land. Viele Westernfilme wurden hier gedreht."]
    ]});
})(typeof window !== "undefined" ? window : globalThis);
