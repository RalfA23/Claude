# Spiele

Sammelkachel der Lebensplattform unter `/spiele/`, Portal-Kachel „Spiele“ (Kennung `spiele`). Bündelt Hundeleben (`/hund/`), Flipper (`/flipper/`), Götterquiz (`/quiz/`), Wortwürfel (`/wortwuerfel/`), Poker (`/poker/`), Vestaboard (`/vestaboard/`) und den Denktest (`/iqtest/`, Kennung `iqtest`). Die Spiele behalten ihre Adressen und Daten, ihr Zurück-Link führt jetzt hierher.

Freigabe: Früher hatte jedes Spiel eine eigene Portal-Kachel. Alte Kennungen in `module_access` und `module_defaults` (`quiz`, `wortwuerfel`, `murmelbahn` (gibt es nicht mehr, wird ignoriert), `vestaboard`, `poker`) zeigen jetzt die Kachel Spiele, die Seite blendet dann nur diese Spiele ein. Wer `spiele` hat, sieht alle. Alte Dashboard-Kacheln `kurs:quiz` usw. werden zu einer Kachel `kurs:spiele`. Ohne Zeile in `module_access` oder als Admin sieht man alles.

Flugradar (`/flugradar/`) ist seit 2026-12-06 keine Spiele-Karte mehr, sondern hat eine eigene Kachel `flugradar` auf der Portal-Startseite.

Seit Dezember 2026: sechs Spiele mit Bildkachel (Hundeleben, Krimi, Finde es, Flipper, Götterquiz, Poker), Denktest, Pfeile und Wortwürfel als schlanke Zeilen, Vestaboard unter „Zum Abschalten“. Bilder in `public/bild/`.

Farben sortieren (`/sortieren/`, Kennung `sortieren`, Magic-Sort-artig) steht als schlanke Zeile bei den weiteren Spielen.
