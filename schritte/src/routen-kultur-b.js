/* Kultur-Challenges, Teil 2: weitere Heldenreisen, Marco Polo und Jules Vernes Weltreise. Gemeinfreie Stoffe, frei in eigenen Worten erzählt.
   Art je Wegmarke: r = real, m = Mythos oder Sage, d = Dichtung (erfundene Handlung). */
(function (root) {
  "use strict";
  const B = root.SCHRITTE_BAU;
  B({id: "argonauten", code: "VLIES", kat: "kultur", title: "Die Argonauten", ort: "Griechenland bis Kolchis", art: "alles", emoji: "🐏", farben: ["#a16207", "#fef9c3"], form: "schild", gesamt: 800,
    echt: "Volos, Lemnos, der Bosporus und die georgische Schwarzmeerküste sind reale Orte. Das Goldene Vlies, die Götter und die Ungeheuer sind Sage. Die Orte sind Deutungen.",
    text: "Jason sucht mit Helden auf dem Schiff Argo das Goldene Vlies am Rand der bekannten Welt. Gemeinfrei, frei erzählt.",
    stopps: [
      ["Iolkos", 39.3600, 22.9400, "Der Auftrag des Königs.", "König Pelias verspricht Jason den Thron, wenn er das Goldene Vlies bringt. Er hofft, dass Jason nicht zurückkehrt. Jason lässt das Schiff Argo bauen und ruft Helden zusammen.", "m"],
      ["Lemnos", 39.9000, 25.2000, "Die Insel der Frauen.", "Die Frauen von Lemnos haben ihre Männer vertrieben. Die Argonauten bleiben länger als geplant, bis Herakles sie an ihre Aufgabe erinnert.", "m"],
      ["Kyzikos", 40.4000, 27.8000, "Ein tragisches Missverständnis.", "In der Nacht halten sich Freunde für Feinde und kämpfen gegeneinander. Am Morgen erkennen sie, dass sie den Gastgeber getötet haben. Die Lehre: Angst macht blind.", "m"],
      ["Symplegaden", 41.2000, 29.1000, "Felsen, die sich schließen.", "An der Einfahrt des Schwarzen Meeres schlagen zwei Felsen zusammen. Eine Taube fliegt voraus, dann rudert die Argo durch. Die Felsen stehen danach still. Der Ort entspricht dem heutigen Bosporus.", "m"],
      ["Kolchis", 42.1500, 41.6700, "Das Land des Vlieses.", "König Aietes stellt unmögliche Aufgaben: feuerschnaubende Stiere pflügen lassen, Drachenzähne säen. Die Zauberin Medea hilft Jason aus Liebe und stiehlt mit ihm das Vlies.", "m"],
      ["Insel der Phäaken", 39.6200, 19.9200, "Hochzeit auf der Flucht.", "Auf der Heimfahrt feiern Jason und Medea Hochzeit, damit ihr Vater sie nicht zurückholen kann. Als Insel wird Korfu gedeutet.", "m"],
      ["Kreta", 35.2000, 25.0000, "Der Bronzeriese Talos.", "Ein Riese aus Bronze umkreist die Insel und wirft Steine auf Schiffe. Medea besiegt ihn mit einem Zauber. Sie bleibt klüger als die Kämpfer.", "m"],
      ["Rückkehr nach Iolkos", 39.3600, 22.9400, "Das Ende der Fahrt.", "Jason bringt das Vlies zurück. Die Argo wird später ins Sternbild gesetzt. Was er auf der Reise lernte: Ohne Hilfe der Freunde und Medeas Klugheit hätte er es nie geschafft.", "m"]
    ]});
  B({id: "aeneis", code: "LATIUM", kat: "kultur", title: "Die Äneis", ort: "Mittelmeer", art: "alles", emoji: "🔥", farben: ["#7c2d12", "#fed7aa"], form: "sechseck", gesamt: 900,
    echt: "Troja, Karthago und die Tibermündung sind reale Orte. Äneas, Dido und die Götter sind Dichtung und Sage des römischen Dichters Vergil.",
    text: "Der Held Äneas flieht aus dem brennenden Troja und gründet den Anfang Roms. Gemeinfrei, frei erzählt.",
    stopps: [
      ["Troja", 39.9575, 26.2386, "Flucht aus der Asche.", "Äneas trägt seinen Vater auf dem Rücken aus der brennenden Stadt, den Sohn an der Hand. Ein Gott verspricht ihm eine neue Heimat im Westen.", "d"],
      ["Delos", 37.4000, 25.2700, "Die Weissagung.", "Auf der heiligen Insel sagt der Gott Apollon, die Trojaner sollten ihre „alte Mutter“ suchen. Sie deuten es falsch und fahren nach Kreta.", "m"],
      ["Kreta", 35.2000, 25.0000, "Ein falscher Anfang.", "Sie bauen eine Stadt, doch eine Seuche bricht aus. Im Traum erfährt Äneas, dass Italien gemeint war. Er lernt: Wer falsch liest, muss neu beginnen.", "d"],
      ["Strophaden und Actium", 38.9500, 20.7600, "Die Harpyien.", "Auf den Inseln der Strophaden greifen Vogelwesen an und prophezeien Hunger. Wenig später landet die Flotte am Vorgebirge Actium.", "m"],
      ["Buthrotum", 39.7400, 20.0200, "Ein kleines Troja.", "Hier lebt Andromache in einer Nachbildung der alten Stadt. Der Seher Helenus gibt Rat für die Weiterfahrt.", "d"],
      ["Drepanum in Sizilien", 38.0200, 12.5100, "Ein Verlust.", "Auf Sizilien stirbt Anchises, Äneas' Vater. Der Held setzt die Reise ohne seinen Ratgeber fort.", "d"],
      ["Karthago", 36.8500, 10.3200, "Liebe und Pflicht.", "Königin Dido nimmt Äneas auf, und beide verlieben sich. Doch die Götter erinnern ihn an seine Aufgabe, und er verlässt sie heimlich. Dido nimmt sich das Leben. Die Stadt Karthago liegt im heutigen Tunesien.", "d"],
      ["Cumae", 40.8400, 14.0800, "Die Seherin und die Unterwelt.", "Die Sibylle führt Äneas in das Reich der Toten. Dort sieht er die künftigen Helden Roms. Er kehrt mit dem Wissen zurück, wofür er kämpft.", "m"],
      ["Mündung des Tiber", 41.7300, 12.2800, "Italien ist erreicht.", "Äneas landet an der Küste von Latium. Ein Zeichen aus den Prophezeiungen erfüllt sich: Die Trojaner essen im Wortsinn ihre Tische auf.", "m"],
      ["Lavinium", 41.6600, 12.4800, "Ein neuer Anfang.", "Äneas heiratet Lavinia und baut eine Stadt. Nach dem Epos stammen seine Nachfahren ab, die später Rom gründeten. Lavinium ist ein realer Ort südlich von Rom.", "m"]
    ]});
  B({id: "westreise", code: "XUANZANG", kat: "kultur", title: "Die Reise in den Westen", ort: "China bis Indien", art: "alles", emoji: "🐵", farben: ["#be123c", "#fde68a"], form: "kreis", gesamt: 2500,
    echt: "Der Mönch Xuanzang reiste 629 bis 645 wirklich nach Indien, die Orte sind real. Der Affenkönig, die Dämonen und die Verwandlungen stammen aus dem Roman „Die Reise in den Westen“ (16. Jahrhundert) und sind Dichtung.",
    text: "Ein Mönch zieht nach Indien, um heilige Schriften zu holen, begleitet vom Affenkönig und anderen Gefährten. Der Roman verwandelt die wahre Reise in ein Märchen.",
    stopps: [
      ["Chang'an", 34.2700, 108.9400, "Der heimliche Aufbruch.", "Das heutige Xi'an war die Hauptstadt der Tang-Dynastie. Der Mönch Xuanzang brach 629 heimlich auf, weil der Kaiser Reisen ins Ausland verbot.", "r"],
      ["Liangzhou", 37.9300, 102.6400, "Die erste Oase.", "In Wuwei hielt Xuanzang Vorträge und bekam Reisebegleiter. Im Roman nimmt der Mönch den Affenkönig in seine Gefolgschaft auf. Der Affe ist klug, stark und mit Streichen verspielt.", "r"],
      ["Dunhuang", 40.1400, 94.6600, "Tor zur Wüste.", "Von hier sind es Hunderte Kilometer Wüste. Xuanzang musste Wachposten umgehen. Im Roman folgen nun die ersten Dämonen und Prüfungen.", "r"],
      ["Flammende Berge", 42.9000, 89.5000, "Eine Wand aus Glut.", "Die roten Berge bei Turfan sehen im Sonnenlicht wie Feuer aus. Im Roman versperren sie den Weg, bis ein Fächer die Hitze löscht. Die Berge gibt es wirklich.", "d"],
      ["Kucha", 41.7200, 82.9600, "Klöster und Musik.", "Kucha war eine Oase mit großen Klöstern und berühmten Musikern. Xuanzang blieb hier zwei Monate.", "r"],
      ["Issyk-Kul", 42.5000, 77.5000, "Der heiße See.", "Der Bergsee friert auch im Winter nicht zu. Xuanzang traf hier einen Khan der Türken.", "r"],
      ["Samarkand", 39.6500, 66.9700, "Handelsstadt der Seidenstraße.", "Samarkand war reich, doch Xuanzang war enttäuscht, weil die Menschen kaum Buddhisten waren. Heute gehören die Bauten der Stadt zum Welterbe.", "r"],
      ["Bamiyan", 34.8200, 67.8200, "Riesen im Fels.", "Hier standen zwei riesige Buddhastatuen im Fels, die Xuanzang beschrieb. Sie wurden 2001 zerstört, die Nischen sind geblieben.", "r"],
      ["Peshawar (Gandhara)", 34.0000, 71.5800, "Land der Schriften.", "In Gandhara entstand die erste Buddha-Kunst mit griechischem Einfluss. Xuanzang sammelte hier Wissen und Schriften.", "r"],
      ["Nalanda", 25.1400, 85.4400, "Die große Klosteruniversität.", "Xuanzang studierte fünf Jahre in Nalanda, dem Zentrum der Gelehrsamkeit. Im Roman erreicht die Gruppe das „Donnerkloster“ und holt die Schriften. Auf den Rückweg nahm er über 600 Schriften mit nach China.", "r"]
    ]});
  B({id: "gilgamesch", code: "URUK", kat: "kultur", title: "Gilgamesch, auf der Suche nach Leben", ort: "Mesopotamien", art: "alles", emoji: "🦁", farben: ["#78350f", "#fde68a"], form: "welle", gesamt: 600,
    echt: "Uruk ist ein realer Ort, ein König Gilgamesch von Uruk ist belegt. Die Reise zum Zedernwald, die Wasser des Todes und der Unsterbliche sind Dichtung und Mythos.",
    text: "Das älteste große Epos der Menschheit: Ein König verliert seinen Freund und zieht los, um dem Tod zu entkommen. Frei erzählt, gemeinfrei.",
    stopps: [
      ["Uruk", 31.3200, 45.6400, "Der König und sein Freund.", "Gilgamesch herrscht über Uruk, mit mächtigen Mauern. Die Götter schaffen den wilden Enkidu, damit Gilgamesch einen ebenbürtigen Freund hat. Aus Gegnern werden Freunde.", "r"],
      ["Zedernwald", 34.2500, 36.0500, "Das Abenteuer mit Humbaba.", "Die beiden Freunde besiegen den Wächter Humbaba im Zedernwald, vermutlich im Libanon. Sie wollen sich einen Namen machen. Doch der Sieg hat einen Preis.", "m"],
      ["Himmelsstier", 31.3200, 45.6400, "Der Zorn der Göttin.", "Zurück in Uruk weist Gilgamesch die Göttin Ischtar ab. Sie schickt den Himmelsstier, doch die Freunde töten ihn. Die Götter entscheiden, dass Enkidu sterben muss.", "m"],
      ["Enkidus Tod", 31.3000, 45.6000, "Die Trauer.", "Enkidu stirbt. Gilgamesch begreift zum ersten Mal, dass auch er sterben wird. Er verlässt den Thron und macht sich auf die Suche nach dem Geheimnis des ewigen Lebens.", "m"],
      ["Berg Maschu", 33.5000, 36.1000, "Menschen mit Skorpionschwänzen.", "Am Ende der Welt bewachen Skorpionmenschen das Tor der Sonne. Gilgamesch geht zwölf Doppelstunden durch Finsternis, bis er wieder Licht sieht.", "m"],
      ["Siduris Schenke", 29.9000, 48.6000, "Rat am Meer.", "Die Schankwirtin Siduri rät ihm: Genieße das Leben, nimm ein Bad, freue dich an deinen Kindern. Gilgamesch hört nicht darauf und fährt weiter.", "m"],
      ["Wasser des Todes", 28.0000, 49.5000, "Die Überfahrt.", "Mit dem Fährmann Urschanabi überquert er das gefährliche Wasser. Wer es berührt, stirbt. Er muss hundertzwanzig Stangen schneiden, um es zu schaffen.", "m"],
      ["Dilmun", 26.0700, 50.5500, "Der Mann, der den Tod überlebte.", "Utnapischtim erzählt von der großen Flut und bekam von den Göttern Unsterblichkeit. Er gibt Gilgamesch eine Aufgabe: sieben Nächte wach bleiben. Gilgamesch schläft sofort ein.", "m"],
      ["Rückkehr nach Uruk", 31.3200, 45.6400, "Was bleibt.", "Eine Pflanze der Verjüngerung wird ihm von einer Schlange gestohlen. Zurück in Uruk betrachtet er die Mauern. Sein Vermächtnis ist nicht das ewige Leben, sondern das, was er gebaut hat.", "d"]
    ]});
  B({id: "marcopolo", code: "POLO", kat: "kultur", title: "Marco Polos Reise", ort: "Venedig bis China", art: "alles", emoji: "🧳", farben: ["#1e3a5f", "#fde68a"], form: "stern", gesamt: 4000,
    echt: "Die Orte sind real. Marco Polos Bericht (um 1298) ist nicht in allem überprüfbar, Historiker sind sich über Einzelheiten uneinig.",
    text: "Der venezianische Kaufmann Marco Polo reiste mit Vater und Onkel auf den Handelswegen Asiens bis an den Hof des Großkhans. Die Jahres-Challenge zum Selbstgehen.",
    stopps: [
      ["Venedig", 45.4408, 12.3155, "Aufbruch mit siebzehn.", "Die Familie Polo handelte mit Seide und Gewürzen. 1271 brach der siebzehnjährige Marco mit Vater und Onkel auf, ihr Ziel war der Hof des Kublai Khan.", "r"],
      ["Akkon", 32.9200, 35.0700, "Hafen der Kreuzfahrer.", "Von hier segelte man vom Mittelmeer nach Osten. Hier erhielten sie Öl aus dem Heiligen Grab für den Khan.", "r"],
      ["Täbris", 38.0800, 46.2900, "Basar in Persien.", "Täbris war eine der reichsten Handelsstädte. Marco beschreibt dort Edelsteine und Perlen.", "r"],
      ["Hormus", 27.1000, 56.4600, "Hafen am Golf.", "Die Familie plante, von hier zur See weiterzureisen, hielt die Schiffe aber für schlecht und ging über Land. Sie zog Richtung Balch.", "r"],
      ["Balch", 36.7600, 66.9000, "Die Mutter der Städte.", "Balch war eine große Stadt, die die Mongolen zerstört hatten. Von hier ging es in die Berge.", "r"],
      ["Pamir", 37.0000, 72.5000, "Das Dach der Welt.", "Marco beschreibt eine karge, kalte Hochebene, auf der Feuer schlechter brennt. Er sah dort die großen Wildschafe, die heute seinen Namen tragen.", "r"],
      ["Kaschgar", 39.4700, 75.9900, "Oase vor der Wüste.", "Hier treffen sich die Wege der Seidenstraße. Die Karawane rüstete sich für die Taklamakan.", "r"],
      ["Dunhuang", 40.1400, 94.6600, "Das Ende der Wüste.", "In Dunhuang wurden die Reisenden vor dem Weitermarsch ein Jahr lang erholt, so berichtet Marco. Die Höhlen mit Buddhastatuen sind heute Weltkulturerbe.", "r"],
      ["Shangdu", 42.3500, 116.1800, "Sommerresidenz des Khans.", "Der Khan empfing die Polos in Shangdu, bekannt aus dem Gedicht „Xanadu“. Marco beschreibt Parks und einen Palast aus Marmor.", "r"],
      ["Khanbaliq (Peking)", 39.9000, 116.4000, "Der Hof des Großkhans.", "Marco blieb Jahrzehnte in China und erledigte Aufträge für den Khan. Sein Bericht über Papiergeld erstaunte Europa.", "r"],
      ["Hangzhou", 30.2700, 120.1500, "Die schönste Stadt der Welt.", "Marco nannte die Stadt am Westsee „Quinsai“ und staunte über Brücken und Kanäle. Er schätzte die Zahl der Einwohner auf Hunderttausende.", "r"],
      ["Quanzhou", 24.9000, 118.6000, "Hafen nach Westen.", "Quanzhou, bei Marco „Zaitun“, war ein riesiger Hafen. Hier begann die Rückreise nach Persien und weiter nach Venedig.", "r"]
    ]});
  /* In 80 Tagen um die Welt: Fahrplantage nach Foggs Plan im Roman (Abfahrt London am 2. Oktober). Tag 7 (Suez, 9. Oktober) ist im Roman belegt, die späteren Stationen folgen dem Fahrplan, den Fogg in seinem Notizbuch führt. */
  B({id: "80tage", code: "FOGG", kat: "kultur", title: "In 80 Tagen um die Welt", ort: "Weltreise", art: "alles", emoji: "🎈", farben: ["#1e3a8a", "#fbbf24"], form: "siegel", gesamt: 450, tage: 80, weich: true, fahrplan: true, nachTag: true,
    echt: "Die Orte sind real. Phileas Fogg und seine Wette sind Dichtung aus dem Roman von Jules Verne (1872). Die Reise ist als Kreis angelegt: Start und Ziel ist London.",
    text: "Jules Vernes Wette: Phileas Fogg wettet, in 80 Tagen die Erde zu umrunden. Die Seite zeigt dir den Fahrplan, Tag für Tag. Schaffst du es in 80 Tagen, bekommst du das goldene Abzeichen, später das normale.",
    stopps: [
      ["London, Reform Club", 51.5066, -0.1330, "Hier wird die Wette gemacht.", "Fogg wettet im Club um 20.000 Pfund, die Erde in 80 Tagen zu umrunden. Am 2. Oktober um 20:45 Uhr bricht er mit seinem neuen Diener Passepartout auf. Der Reform Club in der Pall Mall besteht noch heute.", "d", 0],
      ["Paris", 48.8566, 2.3522, "Nur umsteigen.", "Fogg kommt am Morgen des 3. Oktober an und fährt gleich weiter. Passepartout will wenigstens kurz die Stadt sehen. Heute liegen zwischen London und Paris nur gut zwei Stunden im Zug.", "d", 1],
      ["Turin", 45.0703, 7.6869, "Über den Mont-Cenis nach Italien.", "Die Reise führt durch die Alpen über den Mont Cenis. Heute ist Turin Hauptstadt des Piemont und für Autos, Schokolade und das Grabtuch bekannt.", "d", 2],
      ["Brindisi", 40.6327, 17.9418, "Hafen nach Osten.", "Von hier fährt am 5. Oktober der Dampfer Mongolia. Heute ist Brindisi ein Fährhafen nach Griechenland, mit einer römischen Säule am Ende der Via Appia.", "d", 3],
      ["Suez", 29.9668, 32.5498, "Hier beginnt die Verfolgung.", "Fogg kommt am 9. Oktober an. In Suez lernt Passepartout den Detektiv Fix kennen, der Fogg für einen Bankräuber hält. Der Suezkanal war damals erst drei Jahre geöffnet und verkürzte die Reise erheblich.", "d", 7],
      ["Aden", 12.7855, 45.0187, "Kohlen für das Schiff.", "Die Mongolia tankt Kohle im britischen Aden. Heute liegt die Stadt im Jemen.", "d", 11],
      ["Bombay", 18.9220, 72.8347, "Zwei Tage früher da.", "Fogg trifft früher ein als geplant, weil der Dampfer schneller war. Passepartout betritt aus Versehen mit Schuhen einen Tempel, was ihm Ärger einbringt. Bombay heißt heute Mumbai.", "d", 20],
      ["Allahabad", 25.4358, 81.8463, "Mit dem Elefanten über die Berge.", "Der Zug endet mitten im Wald, weil eine Strecke fehlt. Fogg kauft einen Elefanten und rettet Aouda, eine junge Witwe, vor einer Opferung. Allahabad heißt heute Prayagraj.", "d", 22],
      ["Kalkutta", 22.5726, 88.3639, "Verhaftung und Kaution.", "Fix lässt Fogg und Passepartout wegen des Tempelvorfalls festnehmen. Gegen Kaution kommen sie frei. Kalkutta heißt heute Kolkata.", "d", 23],
      ["Singapur", 1.2840, 103.8510, "Dampfer nach Osten.", "Die Reisenden fahren auf dem Weg nach Hongkong durch die Straße von Malakka. Singapur war damals britische Kolonie und ist heute ein Stadtstaat.", "d", 30],
      ["Hongkong", 22.2793, 114.1628, "Das Schiff ist weg.", "Fogg verpasst den Dampfer nach Yokohama, weil Fix Passepartout betäubt hat. Die Reise geht auf einem Lotsenboot weiter. Hongkong ist heute eine Millionenstadt mit Hochhaus-Skyline.", "d", 35],
      ["Shanghai", 31.2304, 121.4737, "Ein Umweg übers Meer.", "Das Lotsenboot bringt Fogg gerade rechtzeitig nach Shanghai. Heute ist die Stadt der größte Hafen der Welt und für den Bund am Fluss bekannt.", "d", 40],
      ["Yokohama", 35.4437, 139.6380, "Passepartout wird Akrobat.", "Passepartout schließt sich einer Akrobatentruppe an, um Geld zu verdienen. Heute ist Yokohama die zweitgrößte Stadt Japans.", "d", 43],
      ["San Francisco", 37.7749, -122.4194, "Ein Wahlkampf und ein Duell.", "Fogg gerät mitten in eine Wahlversammlung und in einen Streit. Heute ist die Stadt für die Golden Gate Bridge und die steilen Straßen bekannt.", "d", 62],
      ["Salt Lake City", 40.7608, -111.8910, "Das Land der Mormonen.", "Der Zug hält in der Stadt am Großen Salzsee. Passepartout trifft einen Prediger der Mormonen. Heute ist es die Hauptstadt von Utah.", "d", 65],
      ["Fort Kearney", 40.6431, -98.9887, "Angriff der Sioux.", "Der Zug wird von Indianern überfallen, Passepartout wird entführt. Soldaten befreien ihn. Das Fort liegt in Nebraska.", "d", 66],
      ["Omaha", 41.2565, -95.9345, "Im Segelschlitten über die Prärie.", "Um die verlorene Zeit aufzuholen, nutzt Fogg einen Schlitten mit Segel. Omaha liegt am Missouri und war damals Eisenbahnknoten.", "d", 67],
      ["Chicago", 41.8781, -87.6298, "Weiter nach New York.", "Mit mehreren Zügen eilt Fogg weiter. Chicago war damals gerade nach dem großen Stadtbrand von 1871 im Wiederaufbau.", "d", 68],
      ["New York", 40.7128, -74.0060, "Das Schiff ist weg.", "Das Schiff nach Liverpool legt gerade ab. Fogg mietet ein anderes Schiff, den Frachter Henrietta, und heizt es mit dem Holz des Schiffs selbst. Heute ist New York die größte Stadt der USA.", "d", 70],
      ["Liverpool", 53.4084, -2.9916, "Die Verhaftung.", "Fix verhaftet Fogg im letzten Moment. Hier scheint die Wette verloren. Liverpool war damals der größte Hafen Englands.", "d", 79],
      ["London, zurück im Club", 51.5066, -0.1330, "Die Überraschung.", "Fogg glaubt, einen Tag zu spät zu sein. Doch wegen der Reise nach Osten hat er einen Tag gewonnen. Er erscheint genau rechtzeitig im Club und gewinnt die Wette.", "d", 80]
    ]});
})(typeof window !== "undefined" ? window : globalThis);
