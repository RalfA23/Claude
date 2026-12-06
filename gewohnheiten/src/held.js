/* Heldenmodus (/gewohnheiten/held/): die Gewohnheiten als Spiel mit 66-Tage-Challenge,
   Stufen, XP, Flamme, Attributen, Rang und Trophäen. Reine Logik ohne DOM (Browser und node --test).
   Nutzt GW aus logik.js (iso, parse, addDays). Alles wird aus den Haken berechnet, nichts davon wird gespeichert. */
(function (root) {
  "use strict";
  const GW = root.GW;
  const {iso, parse, addDays} = GW;

  const DAUER = 66;
  const SCHWER = {1: {t: "Leicht", xp: 10}, 2: {t: "Mittel", xp: 20}, 3: {t: "Schwer", xp: 35}};
  const ATTR = [
    {k: "kra", t: "KRA", lang: "Kraft", farbe: "#ff7a45"},
    {k: "aus", t: "AUS", lang: "Ausdauer", farbe: "#3ec98d"},
    {k: "fok", t: "FOK", lang: "Fokus", farbe: "#4fb6e8"},
    {k: "dis", t: "DIS", lang: "Disziplin", farbe: "#8f7bf0"},
    {k: "wei", t: "WEI", lang: "Weisheit", farbe: "#e8c24f"}
  ];
  const RAENGE = [
    {t: "Holz", farbe: "#a77b4f"}, {t: "Bronze", farbe: "#d1803c"}, {t: "Silber", farbe: "#b9c3cc"},
    {t: "Gold", farbe: "#f0c13a"}, {t: "Platin", farbe: "#6fe0d0"}, {t: "Diamant", farbe: "#8fb8ff"}, {t: "Legende", farbe: "#ff5f8a"}
  ];
  const ROEM = ["I", "II", "III", "IV", "V"];
  const BONUS_PERFEKT = 25;

  /* Voreinstellung für eine Gewohnheit, wenn noch nichts eingestellt ist. */
  function standardCfg(g) {
    const id = g.id || "", n = (g.n || "").toLowerCase();
    let a = "dis";
    if (id === "training" || /kraft|liegest|push|hantel|holzpuppe|training|sport|bcd|form|messer/.test(id + " " + n)) a = "kra";
    else if (/lauf|rad|geh|schwimm|schritte|zone|ausdauer/.test(n)) a = "aus";
    else if (/lies|lese|buch|lern|sprach|denk|nachdenk|wissen/.test(id + " " + n)) a = "wei";
    else if (/medit|atm|fokus|konzentr|schreib|journal/.test(n)) a = "fok";
    return {d: 2, a, ziel: 0, einheit: "", schritt: 1};
  }
  function cfgVon(g, cfg) { return Object.assign(standardCfg(g), (cfg || {})[g.id] || {}); }

  /* XP, die man von Stufe lv auf lv+1 braucht. */
  const bedarf = lv => 80 + 40 * (lv - 1);
  function stufeAus(xp) {
    let lv = 1, rest = Math.max(0, Math.floor(xp));
    while (rest >= bedarf(lv)) { rest -= bedarf(lv); lv++; }
    return {lv, rest, bedarf: bedarf(lv), fehlt: bedarf(lv) - rest};
  }
  /* Attributwert: wächst schnell am Anfang, später langsamer. */
  function attrStufe(xp) {
    const w = Math.floor(Math.sqrt(Math.max(0, xp) / 15)) + 1;
    const von = 15 * (w - 1) * (w - 1), bis = 15 * w * w;
    return {w, anteil: (xp - von) / (bis - von)};
  }
  function rang(lv) {
    const i = Math.min(RAENGE.length - 1, Math.floor((lv - 1) / 5));
    const stufe = i === RAENGE.length - 1 ? "" : ROEM[(lv - 1) % 5];
    return Object.assign({i, stufe}, RAENGE[i]);
  }
  /* Tag der Challenge (1 = Starttag). */
  function challengeTag(start, d) { return Math.round((d - parse(start)) / 864e5) + 1; }

  /* Serie einer einzelnen Gewohnheit bis tag: erledigte Tage zählen, übersprungene und nicht fällige
     unterbrechen nicht. Ist der Tag selbst noch offen, zählt sie bis gestern. */
  function serie(done, skip, faellig, tag) {
    let d = tag, n = 0, guard = 0;
    const k0 = iso(d);
    if (!done(k0)) d = addDays(d, -1);
    while (guard++ < 3700) {
      const k = iso(d);
      if (done(k)) n++;
      else if (!skip(k) && faellig(d)) break;
      d = addDays(d, -1);
    }
    return n;
  }

  /* Gesamtauswertung über alle Tage von ab bis bis.
     o = {habits, cfg, done(id,key), skip(id,key), faellig(id,date), ab, bis}. */
  function auswerten(o) {
    const xpAttr = {}; for (const a of ATTR) xpAttr[a.k] = 0;
    let xp = 0, haken = 0, perfekt = 0, flammeBest = 0, flammeLauf = 0;
    const serien = {}; for (const g of o.habits) serien[g.id] = 0;
    const perfektTage = new Set();
    for (let d = o.ab, guard = 0; d <= o.bis && guard < 4000; d = addDays(d, 1), guard++) {
      const k = iso(d);
      let faelligN = 0, erledigtN = 0, offen = 0;
      for (const g of o.habits) {
        const c = cfgVon(g, o.cfg), f = o.faellig(g.id, d), on = o.done(g.id, k), sk = o.skip(g.id, k);
        if (on) {
          serien[g.id]++;
          const basis = SCHWER[c.d] ? SCHWER[c.d].xp : 20;
          const bonus = Math.min(10, Math.floor((serien[g.id] - 1) / 5) * 2);
          xp += basis + bonus; haken++;
          xpAttr[c.a in xpAttr ? c.a : "dis"] += basis;
          erledigtN++;
        } else if (f && !sk) { serien[g.id] = 0; }
        if (f) { faelligN++; if (!on && !sk) offen++; }
      }
      const istHeute = +d === +o.bis;
      if (faelligN && erledigtN && !offen) {
        perfekt++; xp += BONUS_PERFEKT; perfektTage.add(k);
        flammeLauf++; if (flammeLauf > flammeBest) flammeBest = flammeLauf;
      } else if (offen && !istHeute) flammeLauf = 0;
    }
    /* Flamme jetzt: perfekte Tage in Folge bis heute (ist heute noch offen, bis gestern). */
    let flamme = 0;
    {
      let d = o.bis, guard = 0;
      if (!perfektTage.has(iso(d))) d = addDays(d, -1);
      while (d >= o.ab && guard++ < 4000) {
        if (perfektTage.has(iso(d))) flamme++;
        else if (o.habits.some(g => o.faellig(g.id, d) && !o.skip(g.id, iso(d)))) break;
        d = addDays(d, -1);
      }
    }
    const attr = {}; for (const a of ATTR) attr[a.k] = Object.assign({xp: xpAttr[a.k]}, attrStufe(xpAttr[a.k]));
    const st = stufeAus(xp);
    return {xp, haken, perfekt, flamme, flammeBest: Math.max(flammeBest, flamme), attr, stufe: st, rang: rang(st.lv), perfektTage};
  }

  /* Trophäen: Name, Text, geschafft ja/nein. */
  const TROPHAEEN = [
    {id: "erster", i: "✅", t: "Erster Haken", x: "Die erste Gewohnheit abgehakt.", ok: s => s.haken >= 1},
    {id: "perfekt1", i: "🌟", t: "Perfekter Tag", x: "An einem Tag alles erledigt.", ok: s => s.perfekt >= 1},
    {id: "flamme3", i: "🔥", t: "Funke", x: "3 perfekte Tage in Folge.", ok: s => s.flammeBest >= 3},
    {id: "flamme7", i: "🔥", t: "Eine Woche brennt", x: "7 perfekte Tage in Folge.", ok: s => s.flammeBest >= 7},
    {id: "flamme21", i: "🔥", t: "21 Tage", x: "21 perfekte Tage in Folge.", ok: s => s.flammeBest >= 21},
    {id: "flamme66", i: "☀️", t: "66 Tage am Stück", x: "66 perfekte Tage in Folge. Jetzt sitzt es.", ok: s => s.flammeBest >= 66},
    {id: "perfekt10", i: "💎", t: "Zehn perfekte Tage", x: "Insgesamt 10 perfekte Tage.", ok: s => s.perfekt >= 10},
    {id: "perfekt30", i: "💎", t: "Dreißig perfekte Tage", x: "Insgesamt 30 perfekte Tage.", ok: s => s.perfekt >= 30},
    {id: "haken100", i: "💯", t: "100 Haken", x: "100 Mal etwas abgehakt.", ok: s => s.haken >= 100},
    {id: "haken500", i: "🏔️", t: "500 Haken", x: "500 Mal etwas abgehakt.", ok: s => s.haken >= 500},
    {id: "stufe5", i: "⬆️", t: "Stufe 5", x: "Heldenstufe 5 erreicht.", ok: s => s.stufe.lv >= 5},
    {id: "stufe10", i: "⬆️", t: "Stufe 10", x: "Heldenstufe 10 erreicht.", ok: s => s.stufe.lv >= 10},
    {id: "stufe25", i: "👑", t: "Stufe 25", x: "Heldenstufe 25 erreicht.", ok: s => s.stufe.lv >= 25},
    {id: "attr5", i: "⚖️", t: "Ausgeglichen", x: "Alle fünf Attribute auf mindestens 5.", ok: s => Object.values(s.attr).every(a => a.w >= 5)},
    {id: "challenge", i: "🏁", t: "Challenge geschafft", x: "Tag 66 dieser Runde erreicht, mit mindestens 50 perfekten Tagen.", ok: s => !!s.challengeGeschafft}
  ];
  function trophaeen(s) { return TROPHAEEN.map(t => Object.assign({}, t, {geschafft: !!t.ok(s)})); }

  /* Runden: nach 66 Tagen startet automatisch die nächste Runde (Ralf, 2026-12-06).
     Liefert Rundennummer (1 = erste), Start und Ende der Runde und den Tag darin (1–66). */
  function runde(start, d) {
    const n = Math.max(0, challengeTag(start, d) - 1), nr = Math.floor(n / DAUER) + 1;
    const ab = addDays(parse(start), (nr - 1) * DAUER);
    return {nr, ab, bis: addDays(ab, DAUER - 1), tag: n % DAUER + 1};
  }
  /* Perfekte Tage innerhalb einer Runde. */
  function challengeStand(ab, heute, perfektTage) {
    const tag = Math.round((heute - ab) / 864e5) + 1;
    let p = 0;
    for (let i = 0; i < DAUER; i++) if (perfektTage.has(iso(addDays(ab, i)))) p++;
    return {tag, perfekt: p, fertig: tag >= DAUER, geschafft: tag >= DAUER && p >= 50};
  }

  root.HELD = {DAUER, SCHWER, ATTR, RAENGE, BONUS_PERFEKT, standardCfg, cfgVon, bedarf, stufeAus, attrStufe, rang, challengeTag, runde, serie, auswerten, TROPHAEEN, trophaeen, challengeStand};
})(typeof window !== "undefined" ? window : globalThis);
