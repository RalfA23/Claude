# Macht aus Bild und Maske einer Szene die Spieldaten: python daten.py <final.png> <Ordner wimmelbild>
import json, sys
import numpy as np
from PIL import Image
RATSEL = {
"Mikroskop":"Macht winzige Dinge groß, wenn man oben hineinschaut","Marmorbüste":"Ein Römer ohne Arme und Beine","Wecker":"Zwei Glocken auf dem Kopf, morgens unbeliebt","Pferd":"Weiß und steigt, wiehert aber nie",
"Apfel":"Schneewittchen hätte ihn liegen lassen sollen","Zitrone":"Sauer macht lustig","Kaminuhr":"Tickt gern über dem Feuer","Elefant":"Ein Dickhäuter aus Holz","Glühbirne":"Eine Birne, die niemand isst",
"Katze":"Neun Leben, hier aber aus Stein","Muschel":"Wer sie ans Ohr hält, hört das Meer","Kamera":"Bitte lächeln","Fernglas":"Holt Weites heran, für beide Augen","Brille":"Sitzt sonst auf der Nase",
"Lupe":"Sherlock Holmes hat sie immer dabei","Taschenuhr":"Zeit an der Kette","Kompass":"Zeigt Seeleuten den Weg","Feuerzeug":"Klick, und es brennt","Schraubstock":"Hält mit zwei Backen fest, ohne zu kauen",
"Teekanne":"Dickbauch mit Tülle, gern um fünf Uhr","Hobel":"Wo er arbeitet, fallen Späne","Croissant":"Ein Halbmond zum Frühstück","Registrierkasse":"Klingelt beim Bezahlen","Löwenkopf":"König der Tiere, nur bis zum Hals",
"Gummiente":"Schwimmt in der Badewanne","Granatapfel":"Rote Frucht mit hundert Kernen und Krönchen","Zigarettenetui":"Flaches Metall für Raucher","Filmkamera":"Drei Augen für bewegte Bilder","Baseball":"Rund, weiß, mit roten Nähten",
"Gartenzwerg":"Rote Mütze, sonst im Vorgarten","Megafon":"Macht Leise laut","Ukulele":"Vier Saiten aus Hawaii","Kuchen":"Süßes mit Guss auf dem Fass","Mausefalle":"Schnappt zu, mit Köder","Ratte":"Langer Schwanz, verlässt das sinkende Schiff",
"Handbohrer":"Macht Löcher, wenn man kurbelt","Hammer":"Trifft den Nagel auf den Kopf","Axt":"Fällt Bäume","Banane":"Krumm und gelb","Ölkanne":"Gegen das Quietschen, mit langem Hals","Dartscheibe":"Ins Schwarze treffen",
"Kanone":"Feuert Kugeln, hier ganz klein","Thermoskanne":"Hält Heißes heiß","Fußball":"Das Runde muss ins Eckige","Fischerhut":"Schattenspender für Angler","Gummistiefel":"Trocken durch die Pfütze, aber einsam",
"Rohrzange":"Lieblingswerkzeug des Klempners","Ritterfigur":"Steht gerüstet zwischen Büchern","Zwiebel":"Bringt jeden zum Weinen","Birnen":"Ein grünes Obstpaar","Baseballschläger":"Aus Holz, zum Ausholen",
"Handschuhe":"Fünf Finger, keine Hand","Rettungsring":"Mann über Bord","Segelschiff":"Fährt mit Wind, hängt aber in der Luft","Schlüssel":"Öffnet, was verschlossen ist","Würfel":"Sechs Seiten, einundzwanzig Augen",
"Sanduhr":"Hier rieselt die Zeit","Hufeisen":"Bringt Glück und passt dem Pferd","Spielkarte":"Ein Ass, aber nicht im Ärmel","Springer":"Zieht zwei vor und eins zur Seite"}
NEU = {"Pferd":"Weißes Pferd","Springer":"Schachfigur","Kuchen":"Kuchen"}
# Zu dunkel, zu verdeckt, zu groß oder doppeldeutig
RAUS = {"Standuhr","Stierkopf","Topfpflanze","Samuraischwert","Wal","Dolch"}
G = 4   # Rasterweite in Maskenpunkten
p, ziel = sys.argv[1], sys.argv[2]; stamm = p[:-4]
a = np.asarray(Image.open(stamm + "-maske.png").convert("RGB")).astype(int); N = json.load(open(stamm + "-namen.json"))
idx = np.where(a[..., 2] > 128, ((a[..., 0] + 8) // 17) * 16 + (a[..., 1] + 8) // 17, 0); H, W = idx.shape; dinge = []
for i, n in enumerate(N, 1):
    if n in RAUS: continue
    m = idx == i; y, x = np.nonzero(m)
    if len(x) < 150: print("zu klein:", n, len(x)); continue
    z = m[:H // G * G, :W // G * G].reshape(H // G, G, W // G, G).sum((1, 3)) >= 3; s = []
    for r in np.nonzero(z.any(1))[0]:
        c = np.nonzero(z[r])[0]
        for t in np.split(c, np.nonzero(np.diff(c) > 1)[0] + 1): s += [int(r), int(t[0]), int(t[-1])]
    dinge.append({"n": NEU.get(n, n), "r": RATSEL[n], "a": int(len(x)), "x": int(x.min()), "y": int(y.min()), "w": int(np.ptp(x)) + 1, "h": int(np.ptp(y)) + 1, "s": s})
I = Image.open(p).convert("RGB"); I.save(ziel + "/public/bilder/kontor.jpg", quality=86, progressive=True, subsampling=0); I.resize((480, 360), Image.LANCZOS).save(ziel + "/public/bilder/kontor-klein.jpg", quality=78)
szene = {"id": "kontor", "name": "Das Hafenkontor", "bild": "bilder/kontor.jpg", "klein": "bilder/kontor-klein.jpg", "W": W, "H": H, "raster": G, "dinge": dinge}
open(ziel + "/src/szenen.js", "w").write("// Erzeugt von szenen/daten.py, nicht von Hand ändern.\nexport const SZENEN = " + json.dumps([szene], ensure_ascii=False, separators=(",", ":")) + ";\n")
print(len(dinge), "Dinge")
