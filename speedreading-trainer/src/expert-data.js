// Experten-Kurs (?kurs=experte): öffnet sich erst, wenn der Fortgeschrittenen-Kurs fertig und der Expertentest bestanden ist.
// Gleiche Struktur wie advanced-data.js: Die richtige Antwort steht in qs immer an erster Stelle, die App mischt sie.
// lessons: Schritte der Übungslektionen (2–5, 7–11); 1, 6 und 12 sind Tests (ET1, ET2, ET3).
window.EXPDATA = {
weeks: [
  {name:"Quellen und Argumente",goal:"Mehrere Quellen zu einer Frage lesen, Argumente zerlegen, Zahlen richtig deuten."},
  {name:"Steuern und Vernetzen",goal:"Tempo je Textart wählen, Aufmerksamkeit schützen, Wissen dauerhaft vernetzen."}
],
tips: [
  ["Erst die Frage, dann die Quellen","Formuliere vor dem Lesen eine Frage, die du beantworten willst. Alles, was dazu nichts beiträgt, darfst du überfliegen."],
  ["Absolut statt relativ","Wenn ein Risiko sich verdoppelt, frage immer: von wie viel auf wie viel? Erst die absolute Zahl zeigt, ob es wichtig ist."],
  ["Schätze dein Wissen verzögert","Prüfe erst nach einer Pause, ob du etwas behalten hast. Direkt nach dem Lesen überschätzt man sich."],
  ["Suche die Lücke im Argument","Frage bei jeder Behauptung: Welche stillschweigende Annahme muss stimmen, damit der Schluss gilt?"],
  ["Wähle den Gang","Zum Nachschlagen suchst du, zum Überblick überfliegst du, zum Verstehen liest du, zum Behalten lernst du. Jeder Gang hat sein Tempo."],
  ["Eine Sache auf einmal","Schließe Mails und Nachrichten, bevor du einen schwierigen Text beginnst. Der Wechsel kostet mehr, als er bringt."],
  ["Schreibe in eigenen Worten","Eine Notiz, die du nicht abschreibst, sondern formulierst, ist schon der erste Abruf."],
  ["Verlasse die Seite","Bei unbekannten Quellen: nicht tief in die Seite lesen, sondern in einem neuen Tab prüfen, was andere über sie sagen."]
],
basics: [
  ["Wie dieser Kurs aufgebaut ist","Der Experten-Kurs ist kurz und anspruchsvoll. Er trainiert, was über das einzelne Lesen hinausgeht: mehrere Quellen zu einer Frage vergleichen, Argumente prüfen, Zahlen deuten, das Tempo der Textart anpassen und Wissen so ablegen, dass es sich verbindet. Es gibt zwölf Lektionen mit einem Einstiegstest, einem Zwischentest und einem Abschlusstest."],
  ["Der Gang macht den Unterschied","Der Forscher Ronald Carver beschrieb 1990 fünf Lesegänge, vom Auswendiglernen bis zum Suchen, mit je eigener Geschwindigkeit. Ein Experte liest nicht immer schneller, sondern wählt bewusst den Gang, den die Aufgabe verlangt."],
  ["Mehrere Quellen, eine Frage","Adler und Van Doren nennen das Lesen mehrerer Bücher zu einer Frage syntopisches Lesen. Es ist die höchste ihrer vier Lesestufen und verlangt, dass du die Frage selbst stellst und die Quellen daran misst."],
  ["Was der Kurs nicht verspricht","Auch Experten verstehen weniger, wenn sie sehr schnell lesen. Gemessen wird weiter die effektive Rate, also Tempo mal Verständnis. Der Gewinn des Experten liegt in Auswahl, Prüfung und Verknüpfung."]
],
lessons: {
  2:"pre comp",
  3:"scan comp",
  4:"span pacer:chunk:1.2 recall",
  5:"skim pacer:line:1.2 comp",
  7:"pre comp",
  8:"schulte sprint:chunk:1.5 comp",
  9:"recall review",
  10:"span rsvp:1.4 comp",
  11:"pacer:chunk:1.25 sprint:line:1.5 review"
},
texts: [
{id:"E1",kind:"adv",title:"Syntopisches Lesen: Mehrere Quellen, eine Frage",key:["Beim syntopischen Lesen steht die eigene Frage im Mittelpunkt, nicht das einzelne Buch.","Man sucht in jeder Quelle die Stellen, die zur Frage etwas beitragen.","Gegensätze zwischen den Quellen sind das Ergebnis, kein Fehler."],paras:[
"Die meisten lesen ein Buch von vorn bis hinten und fragen sich, was der Autor sagt. Mortimer Adler und Charles Van Doren nennen in ihrem Buch „How to Read a Book“ diese Haltung die Stufe der Analyse. Darüber liegt eine vierte Stufe, die sie syntopisches Lesen nennen: Man liest viele Quellen zu einer Frage und vergleicht sie.",
"Der Ausgangspunkt ist deshalb nicht der Text, sondern die Frage des Lesers. Man sammelt Quellen, überfliegt sie nach passenden Stellen und liest nur diese genau. Dann übersetzt man die oft unterschiedlichen Begriffe der Autoren in eine gemeinsame Sprache, bevor man ihre Antworten nebeneinanderlegt.",
"Widersprechen sich zwei Quellen, ist das kein Mangel, sondern der interessanteste Teil der Arbeit. Man fragt, ob sie dasselbe meinen, ob sie verschiedene Belege haben und welche Annahmen sie trennen. Am Ende steht eine eigene, begründete Antwort, die in keiner der Quellen so steht."
],qs:[
{q:"Wie nennen Adler und Van Doren das Lesen mehrerer Quellen zu einer Frage?",a:["Syntopisches Lesen","Elementares Lesen","Inspizierendes Lesen"]},
{q:"Was steht beim syntopischen Lesen am Anfang?",a:["Die eigene Frage des Lesers","Das dickste Buch","Eine Zusammenfassung des Verlags"]},
{q:"Wie behandelt man widersprüchliche Quellen?",a:["Als interessanten Teil der Arbeit, der erklärt werden will","Man streicht die ältere Quelle","Man glaubt der bekannteren Quelle"]},
{q:"Was ist das Ergebnis des Verfahrens?",a:["Eine eigene begründete Antwort","Eine Liste aller Zitate","Eine Kurzfassung des besten Buchs"]}
]},
{id:"E2",kind:"adv",title:"Absolute und relative Risiken",key:["Eine Verdopplung des Risikos sagt wenig, solange die Ausgangszahl fehlt.","Das absolute Risiko zeigt, wie viele Menschen tatsächlich betroffen sind.","Gute Texte nennen beide Zahlen, Überschriften oft nur die größere."],paras:[
"Im Herbst 1995 warnten britische Behörden vor bestimmten Antibabypillen: Das Thromboserisiko verdopple sich. Viele Frauen setzten die Pille ab, und in den folgenden Jahren stieg nach Auswertungen die Zahl der Schwangerschaftsabbrüche. Die Warnung nannte aber nur das relative Risiko, also das Verhältnis zweier Zahlen.",
"Das absolute Risiko lag bei einer Thrombose pro 7000 Frauen und stieg auf zwei pro 7000. Eine Verdopplung von sehr wenig bleibt wenig. Der Psychologe Gerd Gigerenzer verwendet dieses Beispiel oft, um zu zeigen, wie Zahlen ohne Bezugsgröße in die Irre führen.",
"Beim Lesen von Studien und Zeitungsmeldungen hilft eine feste Gewohnheit: Frage bei jeder Prozentangabe, worauf sie sich bezieht. Von wie vielen auf wie viele? In welchem Zeitraum? Welche Vergleichsgruppe? Erst mit der Ausgangszahl lässt sich beurteilen, ob eine Veränderung wichtig ist."
],qs:[
{q:"Was nannte die Warnung von 1995?",a:["Nur das relative Risiko","Nur das absolute Risiko","Keine Zahlen"]},
{q:"Wie lag das absolute Risiko laut Text?",a:["Von einer auf zwei Thrombosen pro 7000 Frauen","Von zwei auf vier pro 100","Von einer auf zwei pro Million"]},
{q:"Welche Folge hatte die Warnung nach Auswertungen?",a:["Mehr Schwangerschaftsabbrüche","Weniger Thrombosen","Ein Verbot der Pille"]},
{q:"Welche Frage soll man bei Prozentangaben stellen?",a:["Worauf sie sich bezieht","Wer sie veröffentlicht hat","Wie alt die Studie ist"]}
]},
{id:"E3",kind:"adv",title:"Kalibrierung: Wissen, was man weiß",key:["Direkt nach dem Lesen überschätzen wir, wie viel wir behalten.","Verzögerte Selbsteinschätzungen sind genauer.","Wer sich zuerst abfragt, schätzt realistischer ein, was er noch lernen muss."],paras:[
"Beim Lesen entsteht schnell das Gefühl, etwas verstanden zu haben. Die Forschung zur Metakognition, also zum Denken über das eigene Denken, zeigt, dass dieses Gefühl trügt. Leser schätzen direkt nach dem Text ein, wie gut sie ihn behalten werden, und liegen oft deutlich daneben.",
"Thomas Nelson und John Dunlosky beschrieben 1991 den Effekt der verzögerten Einschätzung. Wer erst nach einer Pause beurteilt, ob er etwas behalten hat, liegt weit näher an seinem tatsächlichen Wissen. Der Grund: Nach der Pause fehlt das flüchtige Gefühl der Vertrautheit, und man muss sich wirklich erinnern.",
"Für die Praxis folgt daraus eine einfache Regel. Beurteile dein Wissen nicht aus dem Gefühl, sondern aus einem Abruf. Sage dir ein paar Minuten nach dem Lesen die Kernaussagen vor und notiere, was fehlt. Was fehlt, liest du gezielt noch einmal. Das spart Zeit und verhindert böse Überraschungen vor einer Prüfung."
],qs:[
{q:"Wen nennt der Text als Entdecker der verzögerten Einschätzung?",a:["Nelson und Dunlosky","Adler und Van Doren","Ebbinghaus"]},
{q:"Wann sind Selbsteinschätzungen genauer?",a:["Nach einer Pause","Direkt nach dem Lesen","Beim zweiten Lesen"]},
{q:"Was trügt nach dem Lesen?",a:["Das Gefühl, etwas verstanden zu haben","Das Gedächtnis für Zahlen","Die Lesegeschwindigkeit"]},
{q:"Was sollte man nach dem Lesen tun?",a:["Die Kernaussagen aus dem Gedächtnis vorsagen","Den Text sofort noch einmal lesen","Das Gefühl der Vertrautheit abwarten"]}
]},
{id:"E4",kind:"adv",title:"Argumente zerlegen: Das Toulmin-Schema",key:["Ein Argument besteht aus Behauptung, Belegen und einer verbindenden Annahme.","Die Annahme bleibt oft unausgesprochen, dort liegt die Schwachstelle.","Einschränkung und möglicher Einwand gehören zu einem ehrlichen Argument."],paras:[
"Der britische Philosoph Stephen Toulmin legte 1958 in „The Uses of Argument“ ein Schema vor, mit dem sich Argumente im Alltag zerlegen lassen. Es unterscheidet die Behauptung, die Daten, auf die sie sich stützt, und die Begründungsregel, die beides verbindet.",
"Ein Beispiel: Die Behauptung lautet, ein Medikament sei wirksam. Die Daten sind eine Studie, in der es Patienten besser ging. Die Regel, die beides verbindet, lautet: Wenn es der Gruppe mit Medikament besser geht als der ohne, hat das Medikament gewirkt. Diese Regel steht fast nie im Text, und sie gilt nur, wenn die Gruppen sonst vergleichbar waren.",
"Dazu kommen die Stützung der Regel, die Einschränkung („in der Regel“, „bei Erwachsenen“) und der mögliche Widerspruch. Wer beim Lesen die unausgesprochene Regel sucht, findet die Stelle, an der ein Argument am ehesten bricht. Seriöse Texte nennen Einschränkung und Gegenargumente selbst."
],qs:[
{q:"Wann veröffentlichte Toulmin sein Schema?",a:["1958","1858","1998"]},
{q:"Was verbindet Daten und Behauptung?",a:["Eine Begründungsregel","Ein Zitat","Eine Überschrift"]},
{q:"Wo bricht ein Argument oft?",a:["Bei der unausgesprochenen Regel","Bei der Überschrift","Bei der Länge"]},
{q:"Was kennzeichnet seriöse Texte laut Abschnitt?",a:["Sie nennen Einschränkung und Gegenargumente selbst","Sie verzichten auf Belege","Sie vermeiden Zahlen"]}
]},
{id:"E5",kind:"adv",title:"Fünf Gänge des Lesens",key:["Ronald Carver unterschied fünf Lesegänge mit eigenem Tempo.","Je höher der Anspruch ans Behalten, desto langsamer der Gang.","Ein Experte wählt den Gang bewusst nach der Aufgabe."],paras:[
"Der Leseforscher Ronald Carver beschrieb 1990 fünf Gänge des Lesens. Er maß, wie schnell Menschen in jedem Gang lesen, wenn sie ihn gut beherrschen. Beim Suchen nach einem Wort sind es grob 600 Wörter pro Minute, beim Überfliegen etwa 450, beim normalen Lesen um die 300, beim Lernen rund 200 und beim Auswendiglernen deutlich weniger.",
"Die Zahlen sind Richtwerte und hängen von Text und Leser ab. Wichtig ist die Logik dahinter: Je mehr man behalten oder prüfen will, desto langsamer muss man lesen. Wer einen Lernstoff im Suchgang liest, hat ihn am Ende gesehen, aber nicht gelernt.",
"Ein geübter Leser fragt deshalb vor jedem Text: Was soll am Ende da sein? Eine Antwort, ein Überblick, Verständnis oder dauerhaftes Wissen? Danach wählt er den Gang und wechselt ihn mitten im Text, sobald eine wichtige Stelle kommt. Schneller zu lesen heißt für ihn vor allem, nicht überall gleich langsam zu lesen."
],qs:[
{q:"Wie viele Lesegänge unterschied Carver?",a:["Fünf","Drei","Zehn"]},
{q:"Welcher Gang ist laut Text der schnellste?",a:["Das Suchen","Das Auswendiglernen","Das Lernen"]},
{q:"Was passiert, wenn man Lernstoff im Suchgang liest?",a:["Man hat ihn gesehen, aber nicht gelernt","Man lernt ihn doppelt so schnell","Man versteht ihn besser"]},
{q:"Welche Frage stellt ein geübter Leser vor dem Text?",a:["Was am Ende da sein soll","Wie lang der Text ist","Wer ihn geschrieben hat"]}
]},
{id:"E6",kind:"adv",title:"Wissen vernetzen: Der Zettelkasten",key:["Luhmanns Zettelkasten verknüpfte Notizen untereinander statt nach Fächern.","Jede Notiz ist in eigenen Worten und enthält eine einzelne Idee.","Der Wert entsteht durch Verknüpfungen, nicht durch das Sammeln."],paras:[
"Der Soziologe Niklas Luhmann hinterließ ein Archiv von rund 90.000 Zetteln. Auf jedem Zettel stand eine einzelne Idee in eigenen Worten, dazu eine Nummer, über die sich Zettel miteinander verbinden ließen. Luhmann selbst nannte den Kasten seinen Gesprächspartner und führte auf ihn einen Teil seines großen Werks zurück.",
"Das Prinzip lässt sich leicht übertragen. Eine Notiz soll eine Idee enthalten, nicht ein ganzes Kapitel. Sie wird nicht abgeschrieben, sondern mit eigenen Worten formuliert, denn das ist schon ein Abruf. Und sie wird sofort mit mindestens einer älteren Notiz verknüpft, die zu ihr passt oder ihr widerspricht.",
"Entscheidend ist die Verknüpfung. Eine Sammlung ohne Verbindungen ist ein Stapel. Erst wenn eine neue Idee an alte anknüpft, entstehen Fragen, die man beim bloßen Lesen nie gestellt hätte. Wer Fachtexte liest, sollte deshalb zu jeder Notiz fragen: Woran erinnert mich das, und was folgt daraus?"
],qs:[
{q:"Wie viele Zettel hinterließ Luhmann ungefähr?",a:["Rund 90.000","Rund 900","Rund 9 Millionen"]},
{q:"Was soll eine Notiz enthalten?",a:["Eine einzelne Idee in eigenen Worten","Ein ganzes Kapitel","Nur Zitate"]},
{q:"Wo entsteht laut Text der Wert?",a:["In den Verknüpfungen","In der Menge der Zettel","In der Schönheit der Schrift"]},
{q:"Was gilt für eine Sammlung ohne Verbindungen?",a:["Sie ist ein Stapel","Sie ist ein Archiv","Sie ist ein Lexikon"]}
]},
{id:"E7",kind:"adv",title:"Aufmerksamkeitsrückstand: Warum Wechseln teuer ist",key:["Nach einem Aufgabenwechsel bleibt ein Teil der Aufmerksamkeit bei der alten Aufgabe.","Das senkt die Leistung bei der neuen Aufgabe.","Wer ungestört liest, versteht schwere Texte besser."],paras:[
"Die Forscherin Sophie Leroy prägte 2009 den Begriff Aufmerksamkeitsrückstand. Gemeint ist: Wer von einer unfertigen Aufgabe zur nächsten wechselt, denkt weiter an die erste. Ein Teil der Aufmerksamkeit bleibt dort hängen und fehlt bei der neuen Aufgabe.",
"In ihren Versuchen schnitten Teilnehmer, die eine Aufgabe unfertig verlassen mussten, bei der nächsten schlechter ab als solche, die sie abschließen durften. Der Effekt zeigte sich, obwohl die neue Aufgabe wichtig war. Für Leser heißt das: Jede Nachricht, die mitten im Text ankommt, kostet mehr als die paar Sekunden, die man ihr widmet.",
"Praktisch helfen drei Dinge. Benachrichtigungen aus, bevor man einen schweren Text beginnt. Eine feste Zeit, in der man nur liest. Und beim Unterbrechen ein kurzer Satz, wo man weitermacht, damit der Kopf die alte Aufgabe loslassen kann."
],qs:[
{q:"Wer prägte den Begriff Aufmerksamkeitsrückstand?",a:["Sophie Leroy","Ronald Carver","Stephen Toulmin"]},
{q:"Was bedeutet der Begriff?",a:["Ein Teil der Aufmerksamkeit bleibt bei der alten Aufgabe","Man liest langsamer, wenn es dunkel ist","Man vergisst den Anfang eines Textes"]},
{q:"Wer schnitt bei der nächsten Aufgabe schlechter ab?",a:["Wer die erste Aufgabe unfertig verlassen musste","Wer die erste Aufgabe abschließen durfte","Wer vorher eine Pause gemacht hatte"]},
{q:"Was empfiehlt der Text beim Unterbrechen?",a:["Einen Satz notieren, wo man weitermacht","Die Aufgabe sofort löschen","Weiterlesen ohne Pause"]}
]},
{id:"E8",kind:"adv",title:"Quellen prüfen: Die Seite verlassen",key:["Faktenprüfer verlassen eine unbekannte Seite schnell, statt sie genau zu lesen.","Sie suchen, was andere Quellen über den Absender sagen.","Das spart Zeit und schützt vor gut gemachten Täuschungen."],paras:[
"Forscher der Stanford History Education Group verglichen 2017 und in späteren Studien, wie Historiker, Studierende und professionelle Faktenprüfer unbekannte Webseiten beurteilen. Viele Historiker und Studierende lasen die Seite gründlich und achteten auf Aufmachung, Quellenangaben und Tonfall. Das reichte oft nicht, um gut gemachte Täuschungen zu erkennen.",
"Die Faktenprüfer gingen anders vor. Sie verließen die Seite nach wenigen Sekunden, öffneten neue Tabs und suchten nach dem Absender: Wer steckt dahinter, und was sagen unabhängige Quellen über ihn? Die Forscher nannten das laterales Lesen, also seitliches Lesen.",
"Die Methode ist einfach und lässt sich übernehmen. Prüfe bei einer unbekannten Quelle zuerst den Absender, dann die Aussage. Suche dieselbe Behauptung bei zwei weiteren, voneinander unabhängigen Stellen. Erst danach lohnt es sich, den Text genau zu lesen."
],qs:[
{q:"Wie nannten die Forscher das Vorgehen der Faktenprüfer?",a:["Laterales Lesen","Syntopisches Lesen","Überfliegendes Lesen"]},
{q:"Was taten die Faktenprüfer zuerst?",a:["Sie verließen die Seite und suchten nach dem Absender","Sie lasen den Text dreimal","Sie prüften die Schriftart"]},
{q:"Wer hat die Studien durchgeführt?",a:["Die Stanford History Education Group","Die Universität Hamburg","Ein Zeitungsverlag"]},
{q:"Wann lohnt sich das genaue Lesen laut Text?",a:["Nachdem Absender und Aussage geprüft sind","Sofort","Nie"]}
]},
{id:"ET1",kind:"test",title:"Der Suezkanal",paras:[
"Der Suezkanal verbindet das Mittelmeer mit dem Roten Meer und erspart Schiffen zwischen Europa und Asien den langen Weg um Afrika. Eröffnet wurde er am 17. November 1869 nach rund zehn Jahren Bauzeit. Die Idee und die Konzession stammten vom französischen Diplomaten Ferdinand de Lesseps.",
"Der Kanal ist etwa 193 Kilometer lang und hat keine Schleusen, denn Mittelmeer und Rotes Meer liegen auf fast gleicher Höhe. Anfangs war er nur etwa acht Meter tief, heute passen auch sehr große Containerschiffe hindurch. Mehrfach wurde er vertieft und verbreitert, zuletzt 2015 durch einen zweiten Abschnitt, der Schiffen die Begegnung erleichtert.",
"Politisch war der Kanal immer umstritten. Großbritannien erwarb 1875 einen großen Anteil an der Kanalgesellschaft und sicherte so den Seeweg nach Indien. 1956 verstaatlichte Ägypten den Kanal, was die Suezkrise auslöste. Von 1967 bis 1975 war er nach dem Sechstagekrieg geschlossen.",
"Wie empfindlich der Welthandel an dieser Wasserstraße hängt, zeigte sich im März 2021. Das Containerschiff „Ever Given“ lief auf Grund und blockierte den Kanal sechs Tage lang. Hunderte Schiffe stauten sich, und Lieferketten auf der ganzen Welt gerieten ins Stocken. Seitdem gilt der Kanal vielen als Beispiel für die Verwundbarkeit globaler Lieferwege."
],qs:[
{q:"Wann wurde der Suezkanal eröffnet?",a:["1869","1759","1956"]},
{q:"Wie viele Schleusen hat der Kanal?",a:["Keine","Drei","Zwölf"]},
{q:"Was löste 1956 die Suezkrise aus?",a:["Die Verstaatlichung durch Ägypten","Die Blockade durch die Ever Given","Der Sechstagekrieg"]},
{q:"Wie lange blockierte die „Ever Given“ den Kanal?",a:["Sechs Tage","Sechs Stunden","Sechs Wochen"]},
{q:"Was ist die Hauptaussage des Textes?",a:["Der Kanal ist für den Welthandel bedeutend und politisch wie wirtschaftlich verwundbar","Der Kanal ist heute überflüssig geworden","Der Kanal wurde von Großbritannien gebaut"]}
]},
{id:"ET2",kind:"test",title:"Die Entdeckung des Penicillins",paras:[
"Im September 1928 kehrte der schottische Bakteriologe Alexander Fleming aus dem Urlaub in sein Labor in London zurück. Auf einer vergessenen Kulturschale mit Staphylokokken war ein Schimmelpilz gewachsen, und rund um den Pilz waren die Bakterien verschwunden. Fleming erkannte, dass der Pilz einen Stoff abgab, der Bakterien tötete, und nannte ihn Penicillin.",
"Fleming veröffentlichte seine Beobachtung 1929, doch den Stoff in nutzbarer Menge zu gewinnen, gelang ihm nicht. Penicillin war instabil, und die Medizin zeigte zunächst wenig Interesse. Erst Ende der 1930er Jahre nahmen der Australier Howard Florey und der aus Deutschland geflohene Chemiker Ernst Chain in Oxford die Arbeit wieder auf.",
"Ihnen gelang es, das Penicillin zu reinigen und 1940 an Mäusen zu zeigen, dass es Infektionen heilt. Wenig später folgten erste Behandlungen von Menschen. Weil Großbritannien im Krieg stand, wurde die Massenproduktion in die USA verlagert. Dort entwickelte man Verfahren, mit denen sich der Pilz in großen Tanks züchten ließ.",
"Bei der Landung der Alliierten in der Normandie 1944 stand bereits genug Penicillin zur Verfügung, um verwundete Soldaten zu behandeln. 1945 erhielten Fleming, Florey und Chain gemeinsam den Nobelpreis für Medizin. Schon Fleming warnte in seiner Rede, dass zu geringe Dosen Bakterien widerstandsfähig machen können. Resistente Keime gehören heute zu den großen Problemen der Medizin."
],qs:[
{q:"Wann beobachtete Fleming die Wirkung des Schimmelpilzes?",a:["1928","1828","1945"]},
{q:"Warum wurde Penicillin zunächst nicht genutzt?",a:["Es war instabil und schwer in Menge zu gewinnen","Es war giftig für Menschen","Es wurde verboten"]},
{q:"Wer reinigte das Penicillin in Oxford?",a:["Florey und Chain","Fleming allein","Pasteur und Koch"]},
{q:"Wohin wurde die Massenproduktion verlagert?",a:["In die USA","Nach Schottland","Nach Deutschland"]},
{q:"Wovor warnte Fleming in seiner Rede?",a:["Vor zu geringen Dosen, die Bakterien widerstandsfähig machen","Vor dem Schimmelpilz selbst","Vor einem Mangel an Rohstoffen"]}
]},
{id:"ET3",kind:"test",title:"Die erste Mondlandung",paras:[
"Am 20. Juli 1969 landete die Mondfähre „Eagle“ der Mission Apollo 11 im Meer der Ruhe. Neil Armstrong und Edwin „Buzz“ Aldrin waren an Bord, ihr Kollege Michael Collins blieb im Kommandomodul in der Mondumlaufbahn. Die Landung war nicht ohne Dramatik: Der Bordcomputer meldete mehrfach Überlastung, und Armstrong steuerte die letzten Meter von Hand, weil das vorgesehene Gelände voller Felsbrocken lag.",
"Wenige Stunden später betrat Armstrong als erster Mensch den Mond. Sein Satz vom kleinen Schritt für einen Menschen und großen Sprung für die Menschheit wurde weltweit übertragen. Schätzungen gehen von mehreren hundert Millionen Zuschauern aus. Die beiden Astronauten sammelten rund 21 Kilogramm Gestein, stellten Messgeräte auf und blieben gut zwei Stunden außerhalb der Fähre.",
"Das Programm Apollo war eine Antwort auf die Raumfahrterfolge der Sowjetunion. Präsident John F. Kennedy hatte 1961 das Ziel ausgegeben, noch vor Ende des Jahrzehnts einen Menschen auf den Mond und zurück zu bringen. Auf dem Höhepunkt arbeiteten Hunderttausende Menschen für das Programm. Die Kosten waren enorm und wurden später auf ein Mehrfaches der damaligen Summen in heutigem Geld geschätzt.",
"Insgesamt landeten bis 1972 sechs Apollo-Missionen auf dem Mond, zwölf Menschen betraten ihn. Danach wurde das Programm aus Kostengründen beendet. Seit Jahrzehnten gab es keine bemannte Landung mehr, doch mehrere Länder und Unternehmen planen neue Missionen. Die Frage, ob Menschen oder Roboter für die Forschung sinnvoller sind, wird bis heute diskutiert."
],qs:[
{q:"Wo landete die „Eagle“?",a:["Im Meer der Ruhe","Am Südpol","In einem Krater auf der Rückseite"]},
{q:"Wer blieb im Kommandomodul?",a:["Michael Collins","Neil Armstrong","Buzz Aldrin"]},
{q:"Warum steuerte Armstrong von Hand?",a:["Das vorgesehene Gelände war voller Felsbrocken","Der Treibstoff ging aus","Der Funk fiel aus"]},
{q:"Wie viele Menschen betraten bis 1972 den Mond?",a:["Zwölf","Zwei","Sechs"]},
{q:"Was ist die Hauptaussage des Textes?",a:["Apollo 11 war Teil eines teuren politischen Programms und bleibt bis heute ein Meilenstein","Die Mondlandung war ein reiner Zufallserfolg","Das Programm läuft bis heute unverändert weiter"]}
]}
]
};
