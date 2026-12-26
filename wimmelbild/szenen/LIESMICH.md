# Szenen für „Finde es“

Jede Szene ist ein selbst gebauter 3D-Raum, gerendert mit Blender (Python-Paket `bpy`, Renderer Cycles). Die 3D-Gegenstände und Texturen stammen von [Poly Haven](https://polyhaven.com) (CC0, frei nutzbar), Kleinteile wie Schlüssel, Würfel, Sanduhr und Spielkarte sowie der Fensterblick sind selbst gebaut.

Pfade in den Skripten zeigen auf den Arbeitsordner `/tmp/s`:

1. `pip install bpy==5.3.1 numpy pillow` (Python 3.13), `python dl.py m $(cat pick.txt)` lädt Modelle, `python dl.py t <Texturen>` die Texturen aus `szene.py`, `python win.py` zeichnet Fensterblick und Karte.
2. `python render.py 1200 16 a.png maske` macht eine Vorschau, `python render.py 3200 40 final.png maske` das fertige Bild (etwa 15 Minuten auf 4 Kernen) samt Maske, in der jedes suchbare Ding eine eigene Farbe hat.
3. `python daten.py final.png .. <kennung> "<Name>"` schreibt Bild, Trefferflächen, Namen und Rätsel ins Spiel. Jede Szene landet in `szenen/daten/<kennung>.json`; aus allen zusammen entsteht `src/szenen.js` in der Reihenfolge der Liste `REIHE` in `daten.py`.

Suchbar ist alles, was in `szene.py` mit `Z("Name", …)` oder `haengt("Name", …)` steht. Was in der Szene schlecht zu erkennen ist, steht in `daten.py` unter `RAUS`.

## Die fünf Räume

| Kennung | Raum | Szenenskript | Kapitel der Geschichte |
| --- | --- | --- | --- |
| kontor | Das Hafenkontor | `szene.py` | 5 |
| dachboden | Unterm Dach | `sz_dachboden.py` | 1 |
| kueche | Die Küche | `sz_kueche.py` | 2 |
| schuppen | Der Bootsschuppen | `sz_schuppen.py` | 3 |
| kajuete | Die Kajüte | `sz_kajuete.py` | 4 |

Gemeinsames Baumaterial (Materialien, Regale, Bücher, selbst gebaute Kleinteile, Licht, Kamera) steht in `bau.py`, das jedes Szenenskript oben einliest. Gerendert wird mit `SZENE=/tmp/s/sz_kueche.py python render.py 3200 40 kueche.png maske`.

Die Kamera steht bei `(0, -10.6, 1.3)` mit Brennweite 90, der Raum wirkt dadurch flach wie ein gemaltes Bild. Sichtbar ist in der Tiefe `y` nur die halbe Breite `(10.6 + y) * 0.2` — was weiter außen steht, taucht im Bild nicht auf. Dinge an der Wand brauchen ein **negatives** `y`, sonst stecken sie darin. Ob wirklich jedes Ding zu sehen ist, zeigt `python pruef.py <stamm>`: Ziele unter etwa 280 Maskenpunkten sind zu klein oder verdeckt.

Die Geschichte („Das Erbe des Kapitäns“) steht in `src/story.js`. Jedes Kapitel nennt seine Szene und drei Fundstücke; ein Fundstück muss als Ding mit genau diesem Namen in der Szene vorkommen, sonst schlägt der Test fehl.
