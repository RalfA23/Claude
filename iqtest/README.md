# Denktest

IQ- und EQ-Orientierungstest unter `/iqtest/`, Karte in der Sammelkachel Spiele (Freigabe-Kennung `iqtest`, „Nur Denktest“). Alles klickbar, am Ende Ergebnis mit Profil. Ausdrücklich Unterhaltungs- und Orientierungswert, keine Diagnose.

- Kognitiv (30 Aufgaben): 8 Matrizen (regelbasiert in `src/logik.js` erzeugt, Raven-Stil), 8 Zahlenreihen (Antwort wird aus der Regel berechnet), 8 Wortanalogien, 6 Schlussfolgern. IQ-Orientierungswert aus Anteil richtig mit angenommener Normverteilung (Mittel 55 %, Streuung 19 Punkte), mit Spanne.
- Emotionale Intelligenz (22 Situationsaufgaben): vier Zweige nach Mayer/Salovey (wahrnehmen, nutzen, verstehen, handhaben), Optionen mit Teilpunkten, Stufe und Tipp zum schwächsten Zweig.
- Quellen stehen in `QUELLEN` (logik.js) und im Aufklapper der Startseite.
- Verlauf: localStorage `iqtest-<user>`, mit Konto in schach_docs `iqtest/verlauf`.
- Tests: `cd iqtest && npm test` (auch im Workflow).
