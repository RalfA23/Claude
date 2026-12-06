# Flugradar

LED-Tafel im Browser für die Flugzeuge in der Nähe, angelehnt an Tisch-Flugtracker mit LED-Matrix. Adresse `/flugradar/`, Teil der Kachel Spiele (Bereich „Zum Abschalten“), Freigabe-Kennung `flugradar`.

- Anzeige: 192 × 56 LEDs auf einem Canvas. Text wird in niedriger Auflösung mit der Schrift VT323 gezeichnet und als runde LEDs gerastert. Links eine Kachel mit Airline-Code in Hausfarbe, rechts Airline, Route (z. B. HAM-FRA) und Typ, darunter Höhe, Tempo, Kurs, Steigrate, Entfernung und Richtung.
- Positionen: Supabase-Funktion `flugradar` (Projekt Lesetraining, Quelltext in `supabase/functions/flugradar/`), die airplanes.live, adsb.lol oder adsb.fi abfragt. Diese Dienste erlauben keine direkten Browser-Abrufe (kein CORS). Abruf alle 10 s.
- Routen, Airline und Typ: direkt aus dem Browser bei api.adsbdb.com (CORS erlaubt), im localStorage zwischengespeichert.
- Standort: Browser-Standort oder Ort/Koordinaten (Ortssuche Open-Meteo), Standard Hamburg, nur im Browser gespeichert.
- Ohne erreichbare Funktion zeigt die Seite Beispielflüge im Demo-Modus.

Bauen: `node build.mjs`, Ergebnis in `dist/`.
