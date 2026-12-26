# Macht aus Bild und Maske einer Szene die Spieldaten.
# Eine Szene: python daten.py <bild.png> <Ordner wimmelbild> <id> <Name>
# Danach steht sie in szenen/daten/<id>.json; szenen.js wird aus allen Szenen in REIHE neu geschrieben.
import json, os, sys
import numpy as np
from PIL import Image
RATSEL = {
"Mikroskop":"Macht winzige Dinge groß, wenn man oben hineinschaut","Marmorbüste":"Ein Römer ohne Arme und Beine","Wecker":"Zwei Glocken auf dem Kopf, morgens unbeliebt","Pferd":"Weiß und steigt, wiehert aber nie",
"Apfel":"Schneewittchen hätte ihn liegen lassen sollen","Zitrone":"Sauer macht lustig","Kaminuhr":"Tickt gern über dem Feuer","Elefant":"Ein Dickhäuter aus Holz","Glühbirne":"Eine Birne, die niemand isst",
"Katze":"Neun Leben, hier aber aus Stein","Muschel":"Wer sie ans Ohr hält, hört das Meer","Kamera":"Bitte lächeln","Fernglas":"Holt Weites heran, für beide Augen","Brille":"Sitzt sonst auf der Nase",
"Lupe":"Sherlock Holmes hat sie immer dabei","Taschenuhr":"Zeit an der Kette","Kompass":"Zeigt Seeleuten den Weg","Feuerzeug":"Klick, und es brennt","Schraubstock":"Hält mit zwei Backen fest, ohne zu kauen",
"Teekanne":"Dickbauch mit Tülle, gern um fünf Uhr","Hobel":"Wo er arbeitet, fallen Späne","Croissant":"Ein Halbmond zum Frühstück","Registrierkasse":"Klingelt beim Bezahlen","Löwenkopf":"König der Tiere, nur bis zum Hals",
"Gummiente":"Schwimmt in der Badewanne","Granatapfel":"Rote Frucht mit hundert Kernen und Krönchen","Zigarettenetui":"Flaches Metall für Raucher","Filmkamera":"Drei Augen für bewegte Bilder","Baseball":"Rund, weiß, mit roten Nähten",
"Gartenzwerg":"Rote Mütze, sonst im Vorgarten","Megafon":"Macht Leise laut","Ukulele":"Vier Saiten aus Hawaii","Kuchen":"Süßes mit Guss","Mausefalle":"Schnappt zu, mit Köder","Ratte":"Langer Schwanz, verlässt das sinkende Schiff",
"Handbohrer":"Macht Löcher, wenn man kurbelt","Hammer":"Trifft den Nagel auf den Kopf","Axt":"Fällt Bäume","Banane":"Krumm und gelb","Ölkanne":"Gegen das Quietschen, mit langem Hals","Dartscheibe":"Ins Schwarze treffen",
"Kanone":"Feuert Kugeln, hier ganz klein","Thermoskanne":"Hält Heißes heiß","Fußball":"Das Runde muss ins Eckige","Fischerhut":"Schattenspender für Angler","Gummistiefel":"Trocken durch die Pfütze",
"Rohrzange":"Lieblingswerkzeug des Klempners","Ritterfigur":"Steht gerüstet zwischen Büchern","Zwiebel":"Bringt jeden zum Weinen","Birnen":"Ein grünes Obstpaar","Baseballschläger":"Aus Holz, zum Ausholen",
"Handschuhe":"Fünf Finger, keine Hand","Rettungsring":"Mann über Bord","Segelschiff":"Fährt mit Wind, steht hier aber still","Schlüssel":"Öffnet, was verschlossen ist","Würfel":"Sechs Seiten, einundzwanzig Augen",
"Sanduhr":"Hier rieselt die Zeit","Hufeisen":"Bringt Glück und passt dem Pferd","Spielkarte":"Ein Ass, aber nicht im Ärmel","Springer":"Zieht zwei vor und eins zur Seite",
"Schaukelstuhl":"Sitzmöbel, das von allein wippt","Spinnrad":"Dornröschen stach sich daran","Leiter":"Bringt dich nach oben, Sprosse für Sprosse","Truhe":"Großer Kasten mit Deckel, früher für Aussteuer",
"Fass":"Rund, aus Dauben, mit Reifen gebunden","Holzkiste":"Eckig, roh gezimmert, für den Transport","Reisekoffer":"Nimmt man mit auf große Fahrt","Korb":"Geflochten, mit Henkel",
"Schaukelpferd":"Kinderpferd auf Kufen","Spiegel":"Wer hineinsieht, sieht sich selbst","Gemälde":"Gemalte Landschaft im Rahmen","Bilderrahmen":"Rahmen ohne Bild","Säbel":"Krumme Klinge an der Wand",
"Schild":"Wappen, hinter dem sich Ritter duckten","Laterne":"Licht zum Tragen, mit Bügel","Petroleumlampe":"Glaszylinder über einem Docht","Tau":"Dickes Seil der Seeleute","Netz":"Geknüpft, fängt Fische",
"Blechdose":"Deckel drauf, Blech drum","Vogelkäfig":"Gitter für einen Sänger","Kerzenhalter":"Hält eine Kerze aufrecht","Vase":"Wartet auf Blumen","Spieluhr":"Kurbelt man sie, klimpert sie",
"Fotoapparat":"Hält Augenblicke fest, früher mit Film","Kerzenleuchter":"Mehrere Kerzen auf einem Fuß","Postkarten":"Grüße von weit her, ohne Umschlag","Flaschenpost":"Nachricht, die schwimmen lernte",
"Tintenfass":"Hier tunkt die Feder ein","Federhalter":"Schreibt, wenn er getunkt wird","Holzelefant":"Ein Dickhäuter aus Holz","Grubenlampe":"Leuchtete unter Tage","Messingtopf":"Goldgelber Topf, aber kein Gold",
"Krug":"Henkel und Ausguss, für Wasser","Funkgerät":"Schickt Morsezeichen über See","Schiffsglocke":"Schlägt an Bord die Stunden","Schachspiel":"Brett mit vierundsechzig Feldern",
"Gasmaske":"Zwei runde Augen, für schlechte Luft","Filmprojektor":"Wirft bewegte Bilder an die Wand","Anker":"Hält das Schiff am Grund","Leuchtturm":"Warnt mit Licht vor der Küste",
"Fernrohr":"Lange Röhre für ein Auge","Seekarte":"Papier mit Kurs und Untiefen","Teddy":"Kuscheltier mit Knopfaugen","Besen":"Kehrt den Boden, Hexen reiten darauf",
"Gießkanne":"Dusche für Blumen","Stiefel":"Hohe Schuhe für nasses Wetter","Hut":"Kopfbedeckung mit Krempe","Weinflasche":"Dunkles Glas, roter Inhalt","Bürste":"Borsten mit Griff",
"Eimer":"Henkel und Boden, für Wasser","Küchenstuhl":"Vier Beine und eine Lehne","Hocker":"Sitzmöbel ohne Lehne","Teetasse":"Kleine Tasse für Heißes","Untertasse":"Liegt unter der Tasse",
"Zuckerdose":"Dose für Süßes zum Streuen","Limette":"Kleine grüne Verwandte der Zitrone","Birne":"Oben schmal, unten dick, zum Essen","Brotzeitbrett":"Holzbrett für Brot und Wurst",
"Käse":"Gelb, mit Löchern","Eier":"Kommen vom Huhn","Salzstreuer":"Weiße Körner, viele Löcher","Holzlöffel":"Rührt im Topf","Messer":"Schneidet, was zu hart zum Reißen ist",
"Holzschale":"Ausgehöhltes Holz für Obst","Emailletopf":"Topf mit glatter weißer Haut","Milchkanne":"Hohe Kanne mit Deckel, vom Bauern","Käseschachtel":"Runde Schachtel für Streichbares",
"Konservendose":"Hält Essen jahrelang frisch","Vorratsglas":"Glas mit Deckel für Mehl und Bohnen","Teedose":"Blechdose für Blätter zum Aufgießen","Keksdose":"Bunte Dose, meist zu früh leer",
"Suppenteller":"Tiefer Teller für Flüssiges","Mörser":"Schale, in der gestoßen wird","Kaffeemühle":"Kurbel, Schublade, Duft","Tonkrug":"Gebrannte Erde mit Henkel","Blechbecher":"Becher, der nicht zerbricht",
"Bratpfanne":"Flach, mit Stiel, für Spiegeleier","Schöpfkelle":"Holt Suppe aus dem Topf","Handtuch":"Hängt zum Abtrocknen bereit","Wanduhr":"Zeigt die Zeit an der Wand",
"Bild":"Gerahmt an der Wand","Teekessel":"Pfeift, wenn das Wasser kocht","Topf":"Mit Deckel, auf dem Herd","Bügeleisen":"Schwer und heiß, gegen Falten","Hängelampe":"Licht, das von der Decke kommt",
"Kehrblech":"Nimmt auf, was der Besen zusammenkehrt","Kartoffel":"Knolle aus der Erde","Blumentopf":"Erde drin, Grün oben","Weinfass":"Fass für den Rebensaft","Bananen":"Gelbes Obst im Bund",
"Nudelholz":"Rollt den Teig flach","Trichter":"Oben weit, unten eng","Notizblock":"Papier für schnelle Notizen","Ruderboot":"Kleines Boot ohne Motor","Handsäge":"Zähne aus Stahl, für Holz",
"Bügelsäge":"Sägeblatt in einem Bügel gespannt","Holzhammer":"Schlägt, ohne zu beschädigen","Beil":"Kleine Axt für eine Hand","Kneifzange":"Zieht Nägel heraus","Schraubendreher":"Dreht Schrauben fest",
"Maulschlüssel":"Zwei Backen, dreht Muttern","Ringschlüssel":"Ring am Ende, dreht Muttern","Feile":"Rau, nimmt Grat weg","Ölkännchen":"Winziger Schnabel für Tropfen Öl",
"Lötlampe":"Flamme aus einem Messingbehälter","Maßband":"Rollt sich auf, misst Längen","Zollstock":"Klappt auseinander, misst in Metern","Schmierfett":"Dose mit Zähem gegen Reibung",
"Spachtel":"Flaches Blatt zum Streichen","Pinsel":"Haare am Stiel, für Farbe","Kanister":"Eckiger Behälter für Treibstoff","Signallampe":"Gibt Zeichen über das Wasser",
"Schwimmweste":"Hält über Wasser","Steuerrad":"Speichen und Griffe, hält Kurs","Boje":"Schwimmt und schaukelt im Wasser","Seezeichen":"Weist den Weg im Fahrwasser",
"Werkzeugkasten":"Kiste mit Griff voller Werkzeug","Schaufel":"Hebt Sand und Erde","Autoreifen":"Schwarz, rund, aus Gummi","Brechstange":"Hebelt auf, was klemmt","Luftpumpe":"Bringt Luft in Reifen",
"Ruder":"Stange mit Blatt, treibt das Boot","Kissen":"Weich, unter dem Kopf","Kapitänsstuhl":"Stuhl mit Lehne für den Herrn an Bord","Logbuch":"Buch, in das jede Wache schreibt",
"Schiffsmodell":"Kleines Schiff, das nie nass wird","Messbecher":"Becher mit Strichen","Becher":"Zum Trinken, ohne Henkel","Barometer":"Zeigt, ob Sturm kommt","Taucherglocke":"Leuchtet von der Decke",
"Seekiste":"Beschlagene Kiste des Seemanns","Schublade":"Zieht man auf"}
NEU = {"Pferd":"Weißes Pferd","Springer":"Schachfigur","Laterne2":"Sturmlaterne"}
RATSEL["Sturmlaterne"] = "Brennt auch im Wind, Glas in einem Drahtkorb"
# Zu dunkel, zu verdeckt, zu groß oder doppeldeutig
RAUS = {"Standuhr","Stierkopf","Topfpflanze","Samuraischwert","Wal","Dolch"}
REIHE = ["kontor", "dachboden", "kueche", "schuppen", "kajuete"]
G = 4   # Rasterweite in Maskenpunkten

def lies(p):
    stamm = p[:-4]
    a = np.asarray(Image.open(stamm + "-maske.png").convert("RGB")).astype(int)
    N = json.load(open(stamm + "-namen.json"))
    idx = np.where(a[..., 2] > 128, ((a[..., 0] + 8) // 17) * 16 + (a[..., 1] + 8) // 17, 0)
    H, W = idx.shape; dinge = []
    for i, n in enumerate(N, 1):
        if n in RAUS: continue
        m = idx == i; y, x = np.nonzero(m)
        if len(x) < 150: print("zu klein:", n, len(x)); continue
        z = m[:H // G * G, :W // G * G].reshape(H // G, G, W // G, G).sum((1, 3)) >= 3; s = []
        for r in np.nonzero(z.any(1))[0]:
            c = np.nonzero(z[r])[0]
            for t in np.split(c, np.nonzero(np.diff(c) > 1)[0] + 1): s += [int(r), int(t[0]), int(t[-1])]
        name = NEU.get(n, n)
        dinge.append({"n": name, "r": RATSEL.get(name, RATSEL.get(n)), "a": int(len(x)), "x": int(x.min()), "y": int(y.min()),
                      "w": int(np.ptp(x)) + 1, "h": int(np.ptp(y)) + 1, "s": s})
    return W, H, dinge

p, ziel, kennung, name = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
W, H, dinge = lies(p)
I = Image.open(p).convert("RGB")
I.save(ziel + "/public/bilder/" + kennung + ".jpg", quality=86, progressive=True, subsampling=0)
I.resize((480, 360), Image.LANCZOS).save(ziel + "/public/bilder/" + kennung + "-klein.jpg", quality=78)
ordner = os.path.dirname(os.path.abspath(__file__)) + "/daten"
os.makedirs(ordner, exist_ok=True)
json.dump({"id": kennung, "name": name, "bild": "bilder/" + kennung + ".jpg", "klein": "bilder/" + kennung + "-klein.jpg",
           "W": W, "H": H, "raster": G, "dinge": dinge}, open(ordner + "/" + kennung + ".json", "w"), ensure_ascii=False)
alle = [json.load(open(ordner + "/" + k + ".json")) for k in REIHE if os.path.exists(ordner + "/" + k + ".json")]
open(ziel + "/src/szenen.js", "w").write("// Erzeugt von szenen/daten.py, nicht von Hand \u00e4ndern.\nexport const SZENEN = "
    + json.dumps(alle, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(kennung + ":", len(dinge), "Dinge;", len(alle), "Szenen in szenen.js")
