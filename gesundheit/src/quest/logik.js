/* Tägliche Quest (/gesundheit/quest/): Training als Spiel mit Stufen, XP, Rängen und Serie.
   Reine Logik ohne DOM (Browser und node --test). Alles ergibt sich aus den Tageseinträgen. */
(function (root) {
  "use strict";
  const UEBUNGEN = [
    {id: "pu", n: "Liegestütze", ic: "💪", tipp: "Brust und Bauch gerade, Ellbogen schräg nach hinten. Leichter: auf den Knien."},
    {id: "su", n: "Sit-ups", ic: "🔥", tipp: "Füße am Boden, Kinn weg von der Brust, Oberkörper bis zu den Knien."},
    {id: "sq", n: "Kniebeugen", ic: "🦵", tipp: "Füße schulterbreit, Knie über den Füßen, Gesäß bis auf Kniehöhe."}
  ];
  /* Varianten der Liegestütze. Ohne Angabe im Eintrag (alte Einträge) gilt „normal“. Einarmig: deutlich weniger Wiederholungen. */
  const VARIANTEN = {
    knie: {t: "Auf den Knien", n: "Liegestütze auf den Knien", tipp: "Knie am Boden, Körper von den Knien bis zum Kopf eine Linie, Ellbogen schräg nach hinten.", faktor: 1},
    normal: {t: "Normal", n: "Liegestütze", tipp: "Brust und Bauch gerade, Ellbogen schräg nach hinten. Leichter: auf den Knien.", faktor: 1},
    einarm: {t: "Einarmig", n: "Einarmige Liegestütze", tipp: "Füße breit, eine Hand am Rücken, Körper gerade. Im Wechsel links und rechts zählen. Leichter: Hand erhöht.", faktor: 0.3}
  };
  const NEBEN = [
    "20 Minuten spazieren gehen", "Zwei Liter Wasser trinken", "10 Minuten dehnen", "Treppe statt Aufzug",
    "Kalt duschen", "10 Minuten ohne Handy draußen", "Eine Minute Plank", "Früh ins Bett, vor 22:30 Uhr"
  ];
  /* Zweite Nebenquest für den Kopf: kleine Aufgaben, die dich besser machen, alle ohne Geräte. */
  const KOPF = [
    "10 Minuten lesen", "Drei Dinge aufschreiben, für die du dankbar bist", "5 Minuten Boxatmung oder Meditation", "Eine Sache erledigen, die du aufschiebst",
    "10 neue Vokabeln oder ein Kapitel lernen", "Den Tag für morgen planen, drei Hauptaufgaben", "15 Minuten ohne Handy und Ablenkung arbeiten", "Jemandem etwas Nettes sagen oder schreiben"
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
  function kopfAufgabe(datum) {
    const seed = Number(datum.replace(/-/g, "")) || 0;
    return KOPF[(seed * 7 + 3) % KOPF.length];
  }
  /* Ziel je Übung: Bei einarmigen Liegestützen nur ein Teil, sonst das Tagesziel. */
  function zielFuer(e, id) {
    if (id === "pu" && e.var === "einarm") return Math.max(2, Math.round(e.ziel * VARIANTEN.einarm.faktor));
    return e.ziel;
  }
  /* Darstellung einer Übung für diesen Eintrag (Name und Tipp hängen bei Liegestützen von der Variante ab). */
  function uebungFuer(e, u) {
    if (u.id !== "pu") return u;
    const v = VARIANTEN[e.var] || VARIANTEN.normal;
    return Object.assign({}, u, {n: v.n, tipp: v.tipp});
  }
  function neuerTag(datum, lv, schwer, strafe, variante) {
    const e = {datum, ziel: ziel(lv, schwer), z: {pu: 0, su: 0, sq: 0}, neben: false, kopf: false, fertig: false, xp: 0, bonus: []};
    if (variante && VARIANTEN[variante]) e.var = variante;
    if (strafe > 0) { e.strafe = strafe; e.z.bu = 0; }
    return e;
  }
  /* Strafzone: Wer gestern die Quest verpasst hat, muss heute zusätzlich Burpees machen, sonst zählt die Quest nicht. */
  const STRAFE = {xp: 25, burpees: 10, burpeesMax: 40};
  const geschafft = e => !!e && UEBUNGEN.every(u => (e.z[u.id] || 0) >= zielFuer(e, u.id)) && (!e.strafe || (e.z.bu || 0) >= e.strafe);
  const anteil = e => {
    if (!e) return 0;
    let s = UEBUNGEN.reduce((a, u) => a + Math.min(e.z[u.id] || 0, zielFuer(e, u.id)), 0), g = UEBUNGEN.reduce((a, u) => a + zielFuer(e, u.id), 0);
    if (e.strafe) { s += Math.min(e.z.bu || 0, e.strafe); g += e.strafe; }
    return s / g;
  };

  /* Verlauf von Tag eins bis heute, Tag für Tag: XP der Tageseinträge und bezahlten Tore, dazu der Abzug für jeden
     verpassten Tag (die Quest wurde nicht geschafft). Der Abzug kann keine Stufe kosten, er endet am Anfang der
     aktuellen Stufe. Ohne heute gibt es keine Abzüge. Liefert xp, die verpassten Tage und die Zahl der Fehltage
     direkt vor heute (daraus ergibt sich die Strafzone). */
  function verlauf(tage, tore, heute) {
    const daten = Object.keys(tage).sort();
    if (!heute) return {xp: Object.values(tage).reduce((a, e) => a + (e.xp || 0), 0) + Object.values(tore || {}).reduce((a, t) => a + (t.xp || 0), 0), strafen: [], run: 0, verloren: 0};
    const torTag = {};
    for (const [k, t] of Object.entries(tore || {})) { const d = t.datum || k; (torTag[d] = torTag[d] || []).push(t.xp || 0); }
    const alle = daten.concat(Object.keys(torTag)).sort();
    if (!alle.length) return {xp: 0, strafen: [], run: 0, verloren: 0};
    const start = alle[0], ende = [alle[alle.length - 1], heute || ""].sort().pop();
    let xp = 0, verloren = 0; const strafen = [];
    for (let d = start; d <= ende; d = addDays(d, 1)) {
      if (tage[d]) xp += tage[d].xp || 0;
      for (const v of torTag[d] || []) xp += v;
      if (heute && d < heute && d >= daten[0] && !(tage[d] && tage[d].fertig)) {
        const boden = xp - stufeAus(xp).rest, neu = Math.max(boden, xp - STRAFE.xp);
        verloren += xp - neu; xp = neu; strafen.push(d);
      }
    }
    let run = 0;
    if (heute) for (let d = addDays(heute, -1); d >= daten[0] && !(tage[d] && tage[d].fertig); d = addDays(d, -1)) run++;
    return {xp, strafen, run, verloren};
  }
  const gesamtXp = (tage, tore, heute) => verlauf(tage, tore, heute).xp;
  const strafeFuer = (tage, tore, heute) => { const r = verlauf(tage, tore, heute).run; return r > 0 ? Math.min(STRAFE.burpeesMax, STRAFE.burpees * Math.min(4, r)) : 0; };

  /* Tor der Woche (Dungeon mit Boss): 5 Quest-Tage und mehrere Workout-Tage (geführte Workouts ohne Geräte, jeder Tag mit
     mindestens einem Eintrag unter gesundheit/wo.e.<datum>-<zeit> zählt einmal). Rang und Belohnung wachsen mit dem Spielerrang. */
  const TOR_NAMEN = ["Das Tor des Anfängers", "Das Tor der Kämpfer", "Das Tor der Jäger", "Das Tor der Elite", "Das Tor der Meister", "Das Tor des Monarchen"];
  const TOR_TRAINING = [1, 1, 2, 2, 3, 3];
  function torDef(lv) {
    const i = RAENGE.indexOf(RAENGE.filter(x => lv >= x.ab).pop());
    return {rang: RAENGE[i].r, farbe: RAENGE[i].farbe, name: TOR_NAMEN[i], tage: BONUS.wochenTage, training: TOR_TRAINING[i], xp: BONUS.wochenboss + 25 * i};
  }
  /* Schon bezahlt? Entweder ein Tor-Eintrag für die Woche oder (alter Stand) ein Tageseintrag mit „Wochenboss“-Bonus. */
  function torBezahlt(tage, tore, mo) {
    if (tore && tore[mo]) return true;
    for (let i = 0; i < 7; i++) { const e = tage[addDays(mo, i)]; if (e && (e.bonus || []).some(b => String(b[0]).startsWith("Wochenboss"))) return true; }
    return false;
  }
  const trainingstageInWoche = (trainingTage, heute) => { const m = montag(heute); let n = 0; for (let i = 0; i < 7; i++) if (trainingTage.has(addDays(m, i))) n++; return n; };
  function tor(heute, tage, tore, trainingTage, lv) {
    const mo = montag(heute), d = torDef(lv);
    const bezahlt = torBezahlt(tage, tore, mo);
    const tageIst = tageInWoche(tage, heute), trIst = trainingstageInWoche(trainingTage, heute);
    return Object.assign({}, d, {montag: mo, tageIst, trIst, bezahlt, offen: !bezahlt && tageIst >= d.tage && trIst >= d.training});
  }

  /* Werte aus dem, was du tatsächlich getan hast. Nur Anzeige, geben kein XP. */
  const WERTE = [
    {k: "str", t: "Stärke", farbe: "#ff7a45", info: "Liegestütze und Kniebeugen"},
    {k: "aus", t: "Ausdauer", farbe: "#3ec98d", info: "Sit-ups und Workout-Tage"},
    {k: "dis", t: "Disziplin", farbe: "#8f7bf0", info: "Quest-Tage und Tore"}
  ];
  function werte(tage, tore, trainingTage) {
    let pu = 0, su = 0, sq = 0, fertig = 0;
    for (const e of Object.values(tage)) { pu += (e.z && e.z.pu) || 0; su += (e.z && e.z.su) || 0; sq += (e.z && e.z.sq) || 0; if (e.fertig) fertig++; }
    const pkt = {str: pu + sq, aus: su + 20 * trainingTage.size, dis: 10 * fertig + 40 * Object.keys(tore || {}).length};
    return WERTE.map(w => { const p = pkt[w.k], lv = Math.floor(Math.sqrt(p / 15)) + 1, von = 15 * (lv - 1) * (lv - 1), bis = 15 * lv * lv; return Object.assign({}, w, {punkte: p, lv, anteil: (p - von) / (bis - von)}); });
  }

  /* Serie: aufeinanderfolgende erledigte Tage bis heute. Ist heute noch offen, zählt sie bis gestern. */
  function serie(tage, heute) {
    let d = tage[heute] && tage[heute].fertig ? heute : addDays(heute, -1), n = 0;
    while (tage[d] && tage[d].fertig) { n++; d = addDays(d, -1); }
    return n;
  }
  const tageInWoche = (tage, heute) => { const m = montag(heute); let n = 0; for (let i = 0; i < 7; i++) if (tage[addDays(m, i)] && tage[addDays(m, i)].fertig) n++; return n; };

  /* Eintrag abschließen: XP berechnen (Quest, Serie, Nebenquest, Training, Wochenboss). Gibt die Boni als Liste zurück. */
  function abschliessen(e, tage, opt) {
    const ohne = Object.assign({}, tage); delete ohne[e.datum];
    const lvVorher = stufeAus(gesamtXp(ohne, opt && opt.tore, e.datum)).lv;
    const bonus = [], heute = e.datum;
    let xp = questXp(lvVorher);
    bonus.push(["Quest", xp]);
    const kopie = Object.assign({}, tage, {[heute]: Object.assign({}, e, {fertig: true})});
    const s = serie(kopie, heute);
    if (s > 1) { const b = Math.min(BONUS.serieMax, BONUS.serieProTag * (s - 1)); xp += b; bonus.push(["Serie " + s + " Tage", b]); }
    if (e.neben) { xp += BONUS.neben; bonus.push(["Nebenquest", BONUS.neben]); }
    if (e.kopf) { xp += BONUS.neben; bonus.push(["Kopf-Quest", BONUS.neben]); }
    if (opt && opt.training) { xp += BONUS.training; bonus.push(["Training heute", BONUS.training]); }
    e.train = !!(opt && opt.training);
    return {xp, bonus};
  }

  /* Nebenquest nachträglich abhaken, nachdem die Quest schon fertig ist: einmalig +10. */
  const api = {UEBUNGEN, VARIANTEN, zielFuer, uebungFuer, NEBEN, KOPF, kopfAufgabe, RAENGE, SCHWER, BONUS, HOECHST, iso, parse, addDays, montag, bedarf, stufeAus, rang, ziel, questXp, nebenAufgabe, neuerTag, geschafft, anteil, gesamtXp, verlauf, strafeFuer, STRAFE, serie, tageInWoche, abschliessen, torDef, torBezahlt, trainingstageInWoche, tor, werte, WERTE};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.QU = api;
})(typeof window !== "undefined" ? window : globalThis);
