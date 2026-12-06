/* Kultur-Challenges, Teil 1: Ramakien (Thailand) und Heldenreisen des Altertums. Alle Stoffe gemeinfrei, frei in eigenen Worten erzählt.
   Art je Wegmarke: r = realer Ort oder historisches Ereignis, m = Mythos oder Sage, d = Dichtung (erfundene Handlung des Werks). */
(function (root) {
  "use strict";
  const B = root.SCHRITTE_BAU;
  B({id: "ramakien-bkk", code: "RAMA", kat: "kultur", title: "Ramakien in Bangkok", ort: "Thailand", art: "alles", emoji: "🐒", farben: ["#a16207", "#fef3c7"], form: "sechseck", gesamt: 14,
    echt: "Die Orte sind real. Die Szenen auf den Wänden stammen aus dem Ramakien, der thailändischen Dichtung, und erzählen eine Handlung, die nicht historisch ist.",
    text: "Ein Rundgang zu den Tempeln, in denen das thailändische Nationalepos als Wandbild, Relief und Wächterfigur steht. Die Wege durch Höfe und Galerien sind mitgerechnet.",
    stopps: [
      ["Großer Palast, Eingang", 13.7500, 100.4913, "Hier beginnt das Epos.", "Rama I. gründete 1782 die Stadt und ließ Palast und Tempel bauen. Das Ramakien ist die thailändische Fassung des indischen Ramayana, vom König selbst neu gefasst."],
      ["Galerie, Anfang der Bilder", 13.7518, 100.4940, "Die erste Wand der Geschichte.", "Die Galerie rund um den Tempel zeigt das ganze Epos auf 178 Bildfeldern, auf einer Länge von über zwei Kilometern. Begonnen wurde sie 1783 unter Rama I. Die Bilder beginnen mit der Geschichte von Phra Ram, dem Prinzen von Ayutthaya."],
      ["Galerie, Raub und Suche", 13.7545, 100.4930, "Sida wird entführt, Hanuman sucht.", "Weiter an der Wand: Die Schönheit Nang Sida wird vom Dämonenkönig Thotsakan entführt. Der Affenkrieger Hanuman macht sich auf die Suche und springt übers Meer."],
      ["Galerie, Schlacht um Longka", 13.7520, 100.4960, "Das Affenheer greift an.", "Die Bilder wirbeln vor Kämpfenden, Pfeilen und Streitwagen. Am Ende fällt Thotsakan, und Phra Ram bekommt seine Frau zurück."],
      ["Wächterdämonen am Tor", 13.7480, 100.4935, "Riesen aus Stein und Gold.", "Zwölf große Dämonenfiguren, Yaksha genannt, bewachen die Tore des Tempels. Zwei von ihnen sind Thotsakan, der Dämonenkönig, und Sahatsadecha. Sie stammen aus dem Epos und halten böse Geister fern."],
      ["Wat Pho", 13.7465, 100.4927, "Reliefs und Malereien.", "Auch in diesem Tempel erzählen Reliefs und Malereien Szenen aus dem Ramakien. Zwischen den Hallen steht der 46 Meter lange liegende Buddha."],
      ["Wat Arun", 13.7437, 100.4888, "Dämonenwächter am Fluss.", "Am Tempel der Morgenröte bewachen ebenfalls riesige Dämonenfiguren die Tore. Von der hohen Terrasse siehst du auf den Fluss Chao Phraya."],
      ["Khon-Bühne", 13.7490, 100.5051, "Das Epos als Tanz.", "Khon ist ein Maskentanzdrama, dessen Stoff immer aus dem Ramakien stammt. Die Tanzenden tragen Masken und gestalten Affen, Dämonen, Götter und Menschen, begleitet von Orchester und Erzähler."]
    ]});
  B({id: "ramakien-epos", code: "LONGKA", kat: "kultur", title: "Ramakien: von Ayutthaya nach Longka", ort: "Südasien", art: "alles", emoji: "🏹", farben: ["#7f1d1d", "#fde68a"], form: "stern", gesamt: 1200,
    echt: "Ayutthaya, Mithila und Sri Lanka sind reale Orte. Die Handlung ist Dichtung. Wo das Epos Orte nicht festlegt, steht die traditionelle Deutung dabei.",
    text: "Die Geschichte von Phra Ram und Nang Sida, frei erzählt: vom Königreich Ayutthaya über den Wald und die Brücke bis zur Insel Longka und zurück.",
    stopps: [
      ["Ayutthaya", 14.3500, 100.5700, "Das Königreich von Phra Ram.", "Phra Ram ist der älteste Sohn des Königs von Ayutthaya, in der indischen Fassung Rama von Ayodhya. Ein Streit am Hof schickt ihn ins Exil. Die thailändische Stadt Ayutthaya war später selbst Hauptstadt eines Reiches.", "d"],
      ["Mithila", 26.7300, 85.9300, "Bogen und Hochzeit.", "In Mithila gewinnt Phra Ram einen Wettbewerb: Er spannt den schweren Bogen des Gottes. Sein Preis ist Nang Sida, die Tochter des Königs. In Indien heißt sie Sita.", "d"],
      ["Im Wald", 20.0000, 73.8000, "Vierzehn Jahre im Exil.", "Mit Frau und Bruder Phra Lak lebt Phra Ram vierzehn Jahre im Wald. Das Epos nennt keinen genauen Ort, in der indischen Überlieferung liegt er bei Nashik. Hier lehrt ihn der Wald Geduld.", "d"],
      ["Ufer des Khothawari", 19.9500, 73.7500, "Das goldene Reh.", "Thotsakan, der Dämonenkönig von Longka, schickt ein goldenes Reh als Köder. Phra Ram folgt ihm, und Thotsakan nimmt in der Zwischenzeit Nang Sida mit. Die Lehre: Neugier und Schönheit sind gefährlich.", "d"],
      ["Khitkhin", 15.3350, 76.4600, "Begegnung mit dem Affenheer.", "Phra Ram trifft die Affen Hanuman und Sukhrip, den König von Khitkhin. Gemeinsam schließen sie ein Bündnis. In Indien liegt Kishkindha bei Hampi.", "d"],
      ["Brücke nach Longka", 9.1700, 79.4200, "Steine auf dem Meer.", "Die Affen bauen eine Brücke über das Meer, Stein für Stein. In Indien heißt der Ort Rama Setu und gilt als die Stelle, wo sie begann.", "d"],
      ["Brand von Longka", 7.9570, 80.7600, "Hanuman und die Flammen.", "Hanuman schleicht in die Stadt, findet Nang Sida und setzt Longka in Brand. Sein Schwanz ist ein Fackelträger. Longka wird in der Tradition mit der Insel Sri Lanka gleichgesetzt.", "d"],
      ["Maiyarap in der Unterwelt", 7.9000, 80.7000, "Entführung in die Tiefe.", "Der Zauberer Maiyarap entführt Phra Ram und Phra Lak in die Unterwelt. Hanuman folgt ihm, besiegt ihn und trägt sie zurück ans Licht.", "m"],
      ["Thotsakans Fall", 7.9500, 80.7800, "Das Ende des Dämonenkönigs.", "In der großen Schlacht fällt Thotsakan. Nang Sida beweist ihre Treue in einer Probe und kehrt zu Phra Ram zurück. Der Gedanke dahinter: Wahrheit besteht jede Prüfung.", "d"],
      ["Rückkehr nach Ayutthaya", 14.3500, 100.5700, "Krönung und Frieden.", "Nach den vierzehn Jahren zieht Phra Ram in die Stadt zurück und wird gekrönt. Das Fest, das Volk und Tiere gemeinsam feiern, schließt das Epos.", "d"]
    ]});
  B({id: "odyssee", code: "ITHAKA", kat: "kultur", title: "Die Odyssee", ort: "Mittelmeer", art: "alles", emoji: "⛵", farben: ["#1e40af", "#fde68a"], form: "welle", gesamt: 900,
    echt: "Troja ist ein realer Ort, Ithaka eine reale Insel. Alles dazwischen ist Dichtung und Sage. Die genannten Orte sind Deutungen, die man seit der Antike vorgeschlagen hat.",
    text: "Zehn Jahre irrt Odysseus nach dem Fall Trojas übers Meer nach Hause. Du gehst die Stationen in der Reihenfolge der Erzählung. Gemeinfrei, frei erzählt.",
    stopps: [
      ["Troja", 39.9575, 26.2386, "Das Ende des Krieges.", "Nach zehn Jahren Krieg gewinnen die Griechen mit der List des hölzernen Pferdes. Odysseus, König von Ithaka, will heim zu Frau und Sohn. Hier beginnt seine Irrfahrt.", "r"],
      ["Land der Kikonen", 40.8667, 25.5167, "Plünderung und Verluste.", "Odysseus plündert eine Stadt und bleibt zu lange. Die Nachbarn greifen an und töten viele seiner Männer. Die Lehre: Gier und Hybris kosten.", "m"],
      ["Land der Lotosesser", 33.8000, 10.9000, "Vergessen schmeckt süß.", "Wer die Lotosfrucht isst, vergisst die Heimat. Odysseus bringt seine Männer mit Gewalt zurück an Bord. Als Ort wird oft die Insel Djerba genannt.", "m"],
      ["Höhle des Kyklopen", 37.7500, 15.0000, "Niemand und das Riesenauge.", "Der einäugige Polyphem sperrt die Männer ein. Odysseus nennt sich „Niemand“, blendet ihn und entkommt unter Schafen. Doch sein Prahlen am Schluss bringt ihm den Zorn des Poseidon.", "m"],
      ["Insel des Aiolos", 38.7900, 15.2100, "Ein Sack voller Winde.", "Der Windherr schenkt Odysseus einen Schlauch mit allen Stürmen. Die Mannschaft öffnet ihn aus Neugier, und der Sturm trägt sie zurück. Man verortet die Insel bei den Liparischen Inseln.", "m"],
      ["Land der Laistrygonen", 41.3900, 9.1500, "Riesen am Hafen.", "Menschenfressende Riesen versenken die Flotte, nur Odysseus' Schiff entkommt. Als Ort wird Bonifacio auf Korsika genannt, mit seiner engen Bucht.", "m"],
      ["Insel der Kirke", 41.2333, 13.0500, "Die Zauberin und die Schweine.", "Kirke verwandelt die Männer in Schweine. Mit einem Kraut vom Gott Hermes widersteht Odysseus und bringt sie zurück. Er bleibt ein Jahr. Das Vorgebirge Monte Circeo gilt als ihr Ort.", "m"],
      ["Eingang zur Unterwelt", 40.8447, 14.0667, "Gespräche mit den Toten.", "Odysseus ruft die Seelen und fragt den Seher Teiresias nach dem Heimweg. Er trifft auch seine tote Mutter. Als Ort wird der Averner See genannt, ein Kratersee.", "m"],
      ["Insel der Sirenen", 40.5817, 14.4217, "Der Gesang, dem man nicht folgt.", "Odysseus verstopft den Männern die Ohren mit Wachs und lässt sich selbst an den Mast binden. So hört er den Gesang und überlebt. Er lernt, Versuchungen mit Vorbereitung zu begegnen.", "m"],
      ["Skylla und Charybdis", 38.2000, 15.6000, "Zwischen zwei Gefahren.", "Auf der einen Seite lauert ein Monster mit sechs Köpfen, auf der anderen ein Strudel. Die Meerenge von Messina wird traditionell so gedeutet. Odysseus wählt das kleinere Übel.", "m"],
      ["Insel der Kalypso", 36.0500, 14.2500, "Sieben Jahre Sehnsucht.", "Die Nymphe hält Odysseus fest und bietet ihm Unsterblichkeit, wenn er bleibt. Er weint am Strand, bis die Götter ihn freigeben. Er wählt die Heimat statt der Ewigkeit. Als Ort gilt Gozo bei Malta.", "m"],
      ["Land der Phäaken", 39.6200, 19.9200, "Gastfreundschaft und Erzählung.", "Prinzessin Nausikaa findet ihn am Strand, und der König nimmt ihn auf. Beim Fest erzählt Odysseus seine Irrfahrt. Als Insel wird Korfu gedeutet.", "m"],
      ["Ithaka", 38.4000, 20.6500, "Heimkehr als Bettler.", "Als Bettler verkleidet kehrt er heim und beweist sich im Bogenwettbewerb. Penelope hat ihn zwanzig Jahre erwartet. Ithaka ist eine reale Insel im Ionischen Meer.", "r"]
    ]});
})(typeof window !== "undefined" ? window : globalThis);
