/* Tägliche Quest (/gesundheit/quest/): Training als Spiel mit Stufen, XP, Rängen und Serie.
   Reine Logik ohne DOM (Browser und node --test). Alles ergibt sich aus den Tageseinträgen. */
(function (root) {
  "use strict";
  const UEBUNGEN = [
    {id: "pu", n: "Liegestütze", ic: "💪", tipp: "Brust und Bauch gerade, Ellbogen schräg nach hinten. Leichter: auf den Knien."},
    {id: "su", n: "Sit-ups", ic: "🔥", tipp: "Füße am Boden, Kinn weg von der Brust, Oberkörper bis zu den Knien."},
    {id: "sq", n: "Kniebeugen", ic: "🦵", tipp: "Füße schulterbreit, Knie über den Füßen, Gesäß bis auf Kniehöhe."}
  ];
  const NEBEN = [
    "20 Minuten spazieren gehen", "Zwei Liter Wasser trinken", "10 Minuten dehnen", "Treppe statt Aufzug",
    "Kalt duschen", "10 Minuten ohne Handy draußen", "Eine Minute Plank", "Früh ins Bett, vor 22:30 Uhr"
  ];
  const RAENGE = [
    {r: "E", ab: 1, t: "Anfänger", farbe: "#8a9aa3"}, {r: "D", ab: 5, t: "Kämpfer", farbe: "#4fb6e8"},
    {r: "C", ab: 10, t: "Jäger", farbe: "#3ec98d"}, {r: "B", ab: 18, t: "Elite", farbe: "#e8c24f"},
    {r: "A", ab: 28, t: "Meister", farbe: "#ff7a45"}, {r: "S", ab: 40, t: "Monarch", farbe: "#b06bff"}
  ];
  const HOECHST = 100;
  const SCHWER = {leicht: 0.7, normal: 1, hart: 1.3};
  const BONUS = {wochenboss: 100, training: 20, neben: 10, serieProTag: 5, serieMax: 50, wochenTage: 5};

  const pad = n => String(n).padStart(2, "0");
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  /* Montag der Woche, zu der der Tag gehört. */
  const montag = s => { const d = parse(s); return addDays(s, -((d.getDay() + 6) % 7)); };

  /* XP, die man von Stufe lv auf lv+1 braucht. */
  const bedarf = lv => 100 + 50 * (lv - 1);
  function stufeAus(xp) {
    let lv = 1, rest = Math.max(0, Math.floor(xp));
    while (rest >= bedarf(lv)) { rest -= bedarf(lv); lv++; }
    return {lv, rest, bedarf: bedarf(lv), fehlt: bedarf(lv) - rest};
  }
  function rang(lv) {
    let r = RAENGE[0];
    for (const x of RAENGE) if (lv >= x.ab) r = x;
    const i = RAENGE.indexOf(r), naechster = RAENGE[i + 1] || null;
    return Object.assign({}, r, {naechster});
  }
  /* Tagesziel je Übung: wächst mit der Stufe, höchstens 100, nie unter 5. */
  function ziel(lv, schwer) {
    const basis = 10 + 3 * (lv - 1);
    const f = SCHWER[schwer] || 1;
    return Math.max(5, Math.min(HOECHST, Math.round(basis * f / 5) * 5 || 5));
  }
  const questXp = lv => 40 + 2 * lv;
  function nebenAufgabe(datum) {
    const seed = Number(datum.replace(/-/g, "")) || 0;
    return NEBEN[seed % NEBEN.length];
  }
  function neuerTag(datum, lv, schwer) {
    return {datum, ziel: ziel(lv, schwer), z: {pu: 0, su: 0, sq: 0}, neben: false, fertig: false, xp: 0, bonus: []};
  }
  const geschafft = e => !!e && UEBUNGEN.every(u => (e.z[u.id] || 0) >= e.ziel);
  const anteil = e => { if (!e) return 0; const s = UEBUNGEN.reduce((a, u) => a + Math.min(e.z[u.id] || 0, e.ziel), 0); return s / (e.ziel * UEBUNGEN.length); };

  /* Gesamt-XP aus allen Tageseinträgen. */
  const gesamtXp = tage => Object.values(tage).reduce((a, e) => a + (e.xp || 0), 0);

  /* Serie: aufeinanderfolgende erledigte Tage bis heute. Ist heute noch offen, zählt sie bis gestern. */
  function serie(tage, heute) {
    let d = tage[heute] && tage[heute].fertig ? heute : addDays(heute, -1), n = 0;
    while (tage[d] && tage[d].fertig) { n++; d = addDays(d, -1); }
    return n;
  }
  const tageInWoche = (tage, heute) => { const m = montag(heute); let n = 0; for (let i = 0; i < 7; i++) if (tage[addDays(m, i)] && tage[addDays(m, i)].fertig) n++; return n; };

  /* Eintrag abschließen: XP berechnen (Quest, Serie, Nebenquest, Training, Wochenboss). Gibt die Boni als Liste zurück. */
  function abschliessen(e, tage, opt) {
    const lvVorher = stufeAus(gesamtXp(tage) - (e.xp || 0)).lv;
    const bonus = [], heute = e.datum;
    let xp = questXp(lvVorher);
    bonus.push(["Quest", xp]);
    const kopie = Object.assign({}, tage, {[heute]: Object.assign({}, e, {fertig: true})});
    const s = serie(kopie, heute);
    if (s > 1) { const b = Math.min(BONUS.serieMax, BONUS.serieProTag * (s - 1)); xp += b; bonus.push(["Serie " + s + " Tage", b]); }
    if (e.neben) { xp += BONUS.neben; bonus.push(["Nebenquest", BONUS.neben]); }
    if (opt && opt.training) { xp += BONUS.training; bonus.push(["Training heute", BONUS.training]); }
    if (tageInWoche(kopie, heute) === BONUS.wochenTage) { xp += BONUS.wochenboss; bonus.push(["Wochenboss besiegt", BONUS.wochenboss]); }
    return {xp, bonus};
  }

  /* Nebenquest nachträglich abhaken, nachdem die Quest schon fertig ist: einmalig +10. */
  const api = {UEBUNGEN, NEBEN, RAENGE, SCHWER, BONUS, HOECHST, iso, parse, addDays, montag, bedarf, stufeAus, rang, ziel, questXp, nebenAufgabe, neuerTag, geschafft, anteil, gesamtXp, serie, tageInWoche, abschliessen};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.QU = api;
})(typeof window !== "undefined" ? window : globalThis);
