# Flugradar

LED-Tafel im Browser für die Flugzeuge in der Nähe, angelehnt an Tisch-Flugtracker mit LED-Matrix. Adresse `/flugradar/`, eigene Kachel `flugradar` auf der Portal-Startseite (nicht mehr unter Spiele), Freigabe-Kennung `flugradar`.

- Anzeige: 192 × 56 LEDs auf einem Canvas. Eigene 5×8-LED-Schrift (mit Umlauten), gerastert als runde LEDs. Links eine Kachel mit Airline-Code in Hausfarbe, rechts Airline, Route (z. B. HAM-FRA) und Typ, darunter Höhe, Tempo, Kurs, Steigrate, Entfernung und Richtung.
- Positionen: Supabase-Funktion `flugradar` (Projekt Lesetraining, Quelltext in `supabase/functions/flugradar/`), die airplanes.live, adsb.lol oder adsb.fi abfragt. Diese Dienste erlauben keine direkten Browser-Abrufe (kein CORS). Abruf alle 10 s.
- Logos: quadratische Airline-Logos (GitHub Jxck-S/airline-logos, radarbox_logos nach ICAO; Ersatz pics.avs.io al_square nach IATA), beide mit CORS, werden als LED-Pixel gerastert. Ohne Logo: Kachel mit Kürzel.
- Routen, Airline und Typ: direkt aus dem Browser bei api.adsbdb.com (CORS erlaubt), im localStorage zwischengespeichert.
- Standort: Browser-Standort oder Ort/Koordinaten (Ortssuche Open-Meteo), Standard Hamburg, nur im Browser gespeichert.
- Tafel-Modus: Knopf oder Start vom Home-Bildschirm (standalone) oder ?tafel. Nur die Tafel, maximal groß, Wake Lock hält den Bildschirm an, außer in der Nachtruhe (Einstellung quiet, Standard 23-7), dann greift die normale Auto-Sperre. apple-touch-icon.png für iOS.
- Ohne erreichbare Funktion zeigt die Seite Beispielflüge im Demo-Modus.

Bauen: `node build.mjs`, Ergebnis in `dist/`.

## Ansichten (Reiter über der Tafel, `public/views.js`)
Eigene Gestaltung, nichts von Marken übernommen. Jede Ansicht zeigt das gewählte Flugzeug oder die Flugzeuge in der Nähe.
LED-Tafel, Fallblatt (Klappziffern), Plakat (Route groß, Lackierung in Airline-Farben), Radar (Strahl, Kurslinien, Tippen fixiert), Zwei Flugzeuge, Flug verfolgen (Flugnummer, Kennzeichen oder Hex-Code, auch weit weg, per Funktion `flugradar?callsign|reg|hex=`), Anzeigetafel, Karte (abgedunkelte OpenStreetMap-Kacheln, Großkreis Start–Ziel, Restdistanz), Höhenprofil (Höhe über Entfernung, 3°-Linie), Tower (Flugstreifen), Cockpit (Tempo, Höhe, Kurs, Steigrate), Bauplan (Draufsicht mit Länge und Spannweite, Maße für gängige Typen in `DIMS`), Spotter (Karte, Foto von airport-data.com, Spotterbuch im localStorage), Kinder (Vergleiche mit Eiffelturm und ICE).
Bedienung: Wischen links/rechts oder Pfeil hoch/runter wechselt die Ansicht, Einstellung „Ansichten wechseln“ rotiert automatisch, `#ansicht=radar` in der Adresse startet direkt in einer Ansicht, Orte lassen sich speichern und umschalten.
Grenzen: Die Anzeigetafel zeigt Flugzeuge in der Luft, keinen Flugplan eines Flughafens. Bauplan-Maße sind Typmaße oder grob nach Größenklasse geschätzt.
Test: `test/ansichten.test.cjs` spielt jede Ansicht mit Attrappen für DOM und Canvas durch (prüft auf Fehler, nicht auf das Aussehen).
