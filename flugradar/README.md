# Flugradar

LED-Tafel im Browser für die Flugzeuge in der Nähe, angelehnt an Tisch-Flugtracker mit LED-Matrix. Adresse `/flugradar/`, Teil der Kachel Spiele (Bereich „Zum Abschalten“), Freigabe-Kennung `flugradar`.

- Anzeige: 192 × 56 LEDs auf einem Canvas. Eigene 5×8-LED-Schrift (mit Umlauten), gerastert als runde LEDs. Links eine Kachel mit Airline-Code in Hausfarbe, rechts Airline, Route (z. B. HAM-FRA) und Typ, darunter Höhe, Tempo, Kurs, Steigrate, Entfernung und Richtung.
- Positionen: Supabase-Funktion `flugradar` (Projekt Lesetraining, Quelltext in `supabase/functions/flugradar/`), die airplanes.live, adsb.lol oder adsb.fi abfragt. Diese Dienste erlauben keine direkten Browser-Abrufe (kein CORS). Abruf alle 10 s.
- Logos: quadratische Airline-Logos (GitHub Jxck-S/airline-logos, radarbox_logos nach ICAO; Ersatz pics.avs.io al_square nach IATA), beide mit CORS, werden als LED-Pixel gerastert. Ohne Logo: Kachel mit Kürzel.
- Routen, Airline und Typ: direkt aus dem Browser bei api.adsbdb.com (CORS erlaubt), im localStorage zwischengespeichert.
- Standort: Browser-Standort oder Ort/Koordinaten (Ortssuche Open-Meteo), Standard Hamburg, nur im Browser gespeichert.
- Tafel-Modus: Knopf oder Start vom Home-Bildschirm (standalone) oder ?tafel. Nur die Tafel, maximal groß, Wake Lock hält den Bildschirm an, außer in der Nachtruhe (Einstellung quiet, Standard 23-7), dann greift die normale Auto-Sperre. apple-touch-icon.png für iOS.
- Ohne erreichbare Funktion zeigt die Seite Beispielflüge im Demo-Modus.

Bauen: `node build.mjs`, Ergebnis in `dist/`.
