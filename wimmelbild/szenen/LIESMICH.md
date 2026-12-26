# Szenen für „Finde es“

Jede Szene ist ein selbst gebauter 3D-Raum, gerendert mit Blender (Python-Paket `bpy`, Renderer Cycles). Die 3D-Gegenstände und Texturen stammen von [Poly Haven](https://polyhaven.com) (CC0, frei nutzbar), Kleinteile wie Schlüssel, Würfel, Sanduhr und Spielkarte sowie der Fensterblick sind selbst gebaut.

Pfade in den Skripten zeigen auf den Arbeitsordner `/tmp/s`:

1. `pip install bpy==5.3.1 numpy pillow` (Python 3.13), `python dl.py m $(cat pick.txt)` lädt Modelle, `python dl.py t <Texturen>` die Texturen aus `szene.py`, `python win.py` zeichnet Fensterblick und Karte.
2. `python render.py 1200 16 a.png maske` macht eine Vorschau, `python render.py 3200 40 final.png maske` das fertige Bild (etwa 15 Minuten auf 4 Kernen) samt Maske, in der jedes suchbare Ding eine eigene Farbe hat.
3. `python daten.py final.png ..` schreibt Bild, Trefferflächen, Namen und Rätsel ins Spiel.

Suchbar ist alles, was in `szene.py` mit `Z("Name", …)` oder `haengt("Name", …)` steht. Was in der Szene schlecht zu erkennen ist, steht in `daten.py` unter `RAUS`.
