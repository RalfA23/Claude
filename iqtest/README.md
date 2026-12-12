# Denktest

IQ- und EQ-Orientierungstest unter `/iqtest/`, Karte in der Sammelkachel Spiele (Freigabe-Kennung `iqtest`, „Nur Denktest“). Alles klickbar, am Ende Ergebnis mit Profil. Ausdrücklich Unterhaltungs- und Orientierungswert, keine Diagnose.

- Kognitiv (30 Aufgaben): 8 Matrizen (regelbasiert in `src/logik.js` erzeugt, Raven-Stil), 8 Zahlenreihen (Antwort wird aus der Regel berechnet), 8 Wortanalogien, 6 Schlussfolgern. IQ-Orientierungswert aus Anteil richtig mit angenommener Normverteilung (Mittel 55 %, Streuung 19 Punkte), mit Spanne.
- Emotionale Intelligenz (22 Situationsaufgaben): vier Zweige nach Mayer/Salovey (wahrnehmen, nutzen, verstehen, handhaben), Optionen mit Teilpunkten, Stufe und Tipp zum schwächsten Zweig.
- Quellen stehen in `QUELLEN` (logik.js) und im Aufklapper der Startseite.
- Verlauf: localStorage `iqtest-<user>`, mit Konto in schach_docs `iqtest/verlauf`.
- Tests: `cd iqtest && npm test` (auch im Workflow).

## Weitere Intelligenzen (seit PR „Denktest mehr“, 2026-12-12)
Modus „Weitere Intelligenzen“ (und „Alles zusammen“): 32 Selbsteinschätzungs-Items auf fünf Stufen (AQ, CQ, SQ sozial, SQ Sinn, DQ, körperlich, Kreativ-Selbstbild) plus 6 Remote-Associates-Aufgaben (kreatives Denken). Kein Einzelwert wie beim IQ, sondern Profil in Prozent mit Kennzeichnung `beleg` (gut / teils / schwach) je Bereich: CQ (CQS) und RAT gelten als validiert, AQ/SQ sozial teils, SQ Sinn/DQ/körperlich eher Schlagworte. Definition in `MEHR` und `SKALEN_ROH` (logik.js).
