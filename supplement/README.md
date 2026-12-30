# Supplement-Plan

Wochenplan für Nahrungsergänzung unter `/supplement/`. Alles bleibt auf dem Gerät (localStorage, Schlüssel `supplement-*`), die Seite hat eine Content-Security-Policy mit `connect-src 'none'` und bindet nichts Externes ein.

- `src/regeln.js`: Höchstmengen (BfR-Empfehlungen, über die Verbraucherzentrale), Fragebogen und Vorschlagsregeln. Jede Regel hat Bedingung, Stoff, Begründung, Höchstmenge, Gegenargument, Quelle mit Link und Prüfdatum. Regeln ohne Quelle mit https-Link werden nicht angezeigt. Quellen nur DGE, BfR, EFSA, Verbraucherzentrale.
- `src/logik.js`: reine Logik (Datum, Plan, Gruppen, Mindestabstand, Vorrat, Mengencheck, Stopp-Regeln, Vorschläge, Import-Prüfung). Kein Sprachmodell.
- `src/index.html`: Oberfläche (Heute, Woche, Produkte, Vorschläge, Mehr).
- `test/logik.test.mjs`: `npm test` (oder `node --test test/*.test.mjs`).

Datenmodell (Export und Import): `{ version: 1, title, products[], notes[] }`. Pflicht je Produkt: `id, name, amount, unit, slot (breakfast|lunch|dinner|null), weekdays (1 = Mo … 7 = So), status (active|paused|excluded)`. Optional: `strength, ingredients[{stoff, amount, unit}], note, group, groupOrder, maxPerDay, minIntervalDays, withFat, storage, packSize, bestBefore (JJJJ-MM), strictExpiry, optional, remaining, depleted`. Fragebogen-Antworten liegen getrennt und werden nur auf ausdrücklichen Wunsch exportiert.

Regeln ändern: Quelle prüfen, `geprueft` auf das neue Datum setzen, Test in `test/logik.test.mjs` ergänzen. Echte Gesundheitsdaten gehören nicht in Code, Tests oder Commits; private Exportdateien stehen in `.gitignore`.
