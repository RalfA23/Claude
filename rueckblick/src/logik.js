/* Reine Logik für den Jahresrückblick: fünf Etappen (Rückblicken, Verstehen, Loslassen, Ausrichten, Umsetzen), Auswertung, Text. Läuft im Browser und in Node-Tests. */
(function (root) {
  "use strict";
  const BEREICHE = [
    {id: "gesundheit", icon: "💪", title: "Gesundheit & Fitness"},
    {id: "familie", icon: "👨‍👩‍👧", title: "Familie & Freunde"},
    {id: "partner", icon: "❤️", title: "Partnerschaft & Liebe"},
    {id: "beruf", icon: "💼", title: "Beruf & Karriere"},
    {id: "geld", icon: "💶", title: "Finanzen"},
    {id: "lernen", icon: "📚", title: "Lernen & Entwicklung"},
    {id: "freizeit", icon: "🎨", title: "Freizeit & Hobbys"},
    {id: "sinn", icon: "🧘", title: "Ruhe, Sinn & Umfeld"}
  ];
  const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const GEFUEHLE = ["😄", "🙂", "😐", "😕", "😢"];
  const N_ZIELE = 8, N_WENN = 3, N_FOKUS = 3;
  /* Freitext-Fragen, nach Etappe geordnet. */
  const FRAGEN = [
    {id: "menschen", e: "rueck", q: "Welche Menschen haben dein Jahr geprägt? Wer war da, wer hat gefehlt?"},
    {id: "erfolge", e: "rueck", q: "Welche Erfolge gab es, auch die kleinen?"},
    {id: "stolz", e: "rueck", q: "Worauf bist du 2026 stolz?"},
    {id: "schoen", e: "rueck", q: "Was waren die schönsten Momente?"},
    {id: "gefuehle", e: "rueck", q: "Welche Gefühle haben dein Jahr bestimmt?"},
    {id: "schwer", e: "versteh", q: "Was war schwierig, und was hast du daraus gelernt?"},
    {id: "fehler", e: "versteh", q: "Meine besten Fehler: Was ist schiefgelaufen, und was hat es dir beigebracht?"},
    {id: "muster", e: "versteh", q: "Welches Muster erkennst du, das sich im Jahr wiederholt hat?"},
    {id: "wort26", e: "versteh", q: "Welches Wort beschreibt 2026 am besten?", kurz: true},
    {id: "loslassen", e: "los", q: "Das lass ich hinter mir: Was nimmst du nicht mit ins neue Jahr?"},
    {id: "danke", e: "los", q: "Wofür und wem bist du dankbar?"},
    {id: "frieden", e: "los", q: "Mit wem oder was willst du Frieden schließen?"},
    {id: "moeglich", e: "aus", q: "Wenn alles möglich wäre: Was würdest du 2027 tun?"},
    {id: "vision", e: "aus", q: "Vision Board in Worten: Wie sieht ein richtig gutes 2027 aus? Beschreibe Bilder, Orte, Menschen, Momente."},
    {id: "wort27", e: "aus", q: "Mein Wort des Jahres 2027", kurz: true},
    {id: "brief", e: "um", q: "Brief an mein zukünftiges Ich (zu lesen Ende 2027)"}
  ];
  const ETAPPEN = [
    {id: "rueck", t: "1 Rückblicken", intro: "Monat für Monat durchgehen, dann die acht Lebensbereiche, dann Menschen, Erfolge und Gefühle. Ein paar Stichworte reichen."},
    {id: "versteh", t: "2 Verstehen", intro: "Jetzt nicht bewerten, sondern verstehen. Das Jahr muss nicht schön gewesen sein: Hier ist Platz für Schwieriges und für Fehler."},
    {id: "los", t: "3 Loslassen", intro: "Leichter ins neue Jahr: was bleibt zurück, wofür bist du dankbar."},
    {id: "aus", t: "4 Ausrichten", intro: "Wohin soll es gehen? Erst träumen, dann bis zu acht Ziele, jeweils mit „erreicht, wenn …“ und Datum, dann die drei wichtigsten."},
    {id: "um", t: "5 Umsetzen", intro: "Aus Zielen werden erste Schritte. Plane Hürden mit Wenn-dann ein und schreib dir selbst einen Brief."}
  ];
  const leer = () => ({jahr: 2026, rad: {}, notiz: {}, ziel: {}, antw: {}, themen: "", stand: "",
    zeit: {}, gefuehl: {}, zwoelf: {}, ziele: {}, fokus: {}, wenn: {}, soll: {}, duell: {wins: {}, n: 0}, siegel: ""});
  const zahl = v => { const n = Number(v); return Number.isFinite(n) ? Math.max(1, Math.min(10, Math.round(n))) : 0; };
  function mischen(a, b) {
    const x = Object.assign(leer(), a || {}), y = b || {};
    if (!y.stand || (x.stand && x.stand >= y.stand)) return x;
    return Object.assign(leer(), y);
  }
  const voll = s => typeof s === "string" && s.trim() !== "";
  /* Durchschnitt aller bewerteten Bereiche, 0 wenn keiner. */
  function schnitt(rad) {
    const w = BEREICHE.map(b => zahl(rad[b.id])).filter(n => n > 0);
    return w.length ? Math.round(w.reduce((a, n) => a + n, 0) / w.length * 10) / 10 : 0;
  }
  /* Stärkste und schwächste bewertete Bereiche (bei Gleichstand die ersten). */
  function extreme(rad) {
    const w = BEREICHE.filter(b => zahl(rad[b.id]) > 0).map(b => ({b, n: zahl(rad[b.id])}));
    if (w.length < 2) return {top: null, low: null};
    const s = w.slice().sort((a, c) => c.n - a.n);
    return {top: s[0].b, low: s[s.length - 1].b};
  }
  const ziel = (d, i) => (d.ziele && d.ziele[i]) || {};
  /* Ein Ziel zählt, sobald der Zieltext steht. */
  const zielListe = d => Array.from({length: N_ZIELE}, (_, i) => ({i, z: ziel(d, i)})).filter(o => voll(o.z.text));
  const fragenVon = e => FRAGEN.filter(f => f.e === e);
  /* Fortschritt je Etappe als [fertig, gesamt]. */
  function etappe(d, id) {
    const antw = fragenVon(id).filter(f => voll(d.antw[f.id])).length, nAntw = fragenVon(id).length;
    if (id === "rueck") {
      const m = MONATE.filter((_, i) => voll(d.zeit[i])).length, r = BEREICHE.filter(b => zahl(d.rad[b.id]) > 0).length;
      return [m + r + antw, MONATE.length + BEREICHE.length + nAntw];
    }
    if (id === "versteh") return [antw + Object.keys(d.zwoelf).filter(k => voll(d.zwoelf[k])).length, nAntw + 12];
    if (id === "los") return [antw, nAntw];
    if (id === "aus") {
      const zl = zielListe(d).length, fo = Object.keys(d.fokus).filter(k => d.fokus[k] !== "" && d.fokus[k] != null).length;
      return [antw + zl + fo, nAntw + N_ZIELE + N_FOKUS];
    }
    if (id === "um") {
      const schr = zielListe(d).filter(o => voll(o.z.schritt)).length, nz = zielListe(d).length;
      const w = Array.from({length: N_WENN}, (_, i) => d.wenn[i] || {}).filter(x => voll(x.wenn) && voll(x.dann)).length;
      return [antw + schr + w, nAntw + nz + N_WENN];
    }
    return [0, 0];
  }
  function fortschritt(d) {
    const rad = BEREICHE.filter(b => zahl(d.rad[b.id]) > 0).length;
    const antw = FRAGEN.filter(f => voll(d.antw[f.id])).length;
    const ziele = zielListe(d).length;
    return {rad, antw, ziele, von: {rad: BEREICHE.length, antw: FRAGEN.length, ziele: N_ZIELE}};
  }
  /* Zielstand: erledigt / gesetzt. */
  function zielStand(d) {
    const l = zielListe(d); return {fertig: l.filter(o => o.z.fertig).length, gesamt: l.length};
  }
  /* Radar-Punkte (Prozent 0..1 vom Radius) als SVG-Koordinaten, Start oben, im Uhrzeigersinn. */
  function radPunkte(rad, r, cx, cy) {
    return BEREICHE.map((b, i) => {
      const w = (zahl(rad[b.id]) || 0) / 10, a = -Math.PI / 2 + i * 2 * Math.PI / BEREICHE.length;
      return [Math.round((cx + Math.cos(a) * r * w) * 10) / 10, Math.round((cy + Math.sin(a) * r * w) * 10) / 10];
    });
  }
  /* Prioritäten-Duell: 12 Paare (Nachbarn im Ring und Gegenüber), die gewählte Seite bekommt einen Punkt. */
  const DUELL = (() => {
    const n = BEREICHE.length, p = [];
    for (let i = 0; i < n; i++) p.push([BEREICHE[i].id, BEREICHE[(i + 1) % n].id]);
    for (let i = 0; i < n / 2; i++) p.push([BEREICHE[i].id, BEREICHE[i + n / 2].id]);
    return p.map((x, k) => (k % 2 ? [x[1], x[0]] : x));
  })();
  /* Rangliste der Bereiche: erst Siege, bei Gleichstand der niedrigere Radwert (mehr Luft nach oben), dann Reihenfolge. */
  function rangDuell(duell, rad) {
    const w = (duell && duell.wins) || {};
    return BEREICHE.map((b, i) => ({b, i, w: Number(w[b.id]) || 0, r: zahl((rad || {})[b.id]) || 5}))
      .sort((a, c) => c.w - a.w || a.r - c.r || a.i - c.i).map(o => o.b);
  }
  const MOTTOS = ["Mut", "Ruhe", "Fokus", "Leichtigkeit", "Mehr Zeit", "Bewegung", "Klarheit", "Verbundenheit", "Neugier", "Genug", "Wachstum", "Freude"];
  /* Ideen zum Antippen, je Bereich. */
  const VORLAGEN = {
    gesundheit: ["Dreimal pro Woche trainieren", "Jeden Abend vor 23 Uhr schlafen", "10.000 Schritte an fünf Tagen pro Woche"],
    familie: ["Jede Woche einen festen Abend mit Familie oder Freunden", "Einmal im Monat jemanden besuchen, den ich vermisse", "Ein gemeinsamer Urlaub"],
    partner: ["Einmal pro Woche ein Date oder bewusste Zeit zu zweit", "Jeden Tag ein ehrliches Gespräch ohne Handy", "Ein gemeinsames Projekt starten"],
    beruf: ["Ein berufliches Ziel mit Datum festlegen", "Eine Weiterbildung abschließen", "Jede Woche einen freien Fokus-Block"],
    geld: ["Jeden Monat einen festen Betrag zurücklegen", "Eine Übersicht über alle Ausgaben führen", "Ein Sparziel für ein Wunschprojekt"],
    lernen: ["Jeden Tag 20 Minuten lernen", "Ein Buch pro Monat lesen", "Eine neue Fähigkeit bis zum Sommer beherrschen"],
    freizeit: ["Jede Woche eine Stunde nur für mein Hobby", "Eine neue Sache ausprobieren", "Einen Ausflug pro Monat"],
    sinn: ["Täglich zehn Minuten Ruhe oder Meditation", "Jede Woche einen handyfreien Abend", "Meinen Wohnraum ausmisten"]
  };
  const datumDe = s => /^\d{4}-\d{2}-\d{2}$/.test(s || "") ? s.slice(8) + "." + s.slice(5, 7) + "." + s.slice(0, 4) : "";
  /* Ergebnis als Text zum Kopieren. */
  function text(d) {
    const L = ["Mein Jahresrückblick " + d.jahr, ""];
    const s = schnitt(d.rad), e = extreme(d.rad), fr = id => fragenVon(id).filter(f => voll(d.antw[f.id]));
    const block = (kopf, id) => { const q = fr(id); if (q.length) { L.push("", kopf); q.forEach(f => { L.push(f.q); L.push(d.antw[f.id].trim()); L.push(""); }); L.pop(); } };
    const zt = MONATE.map((m, i) => ({m, t: (d.zeit[i] || "").trim(), g: d.gefuehl[i] || ""})).filter(o => o.t || o.g);
    L.push("1 RÜCKBLICKEN");
    if (zt.length) { L.push("", "ZEITACHSE"); zt.forEach(o => L.push(o.m + (o.g ? " " + o.g : "") + (o.t ? ": " + o.t : ""))); }
    L.push("", "LEBENSRAD (1 bis 10)");
    BEREICHE.forEach(b => {
      const n = zahl(d.rad[b.id]), nt = (d.notiz[b.id] || "").trim();
      L.push(b.icon + " " + b.title + ": " + (n || "–") + (nt ? " (" + nt + ")" : ""));
    });
    if (s) L.push("Durchschnitt: " + String(s).replace(".", ","));
    if (e.top) L.push("Am stärksten: " + e.top.title + ". Am meisten Luft nach oben: " + e.low.title + ".");
    block("", "rueck");
    const zw = Object.keys(d.zwoelf).map(Number).filter(k => voll(d.zwoelf[k])).sort((a, c) => a - c);
    if (fr("versteh").length || zw.length) {
      L.push("", "2 VERSTEHEN");
      if (zw.length) { L.push("", "MEIN JAHR IN ZWÖLF ZEILEN"); zw.forEach(k => L.push((k + 1) + ". " + d.zwoelf[k].trim())); }
      block("", "versteh");
    }
    if (fr("los").length) { L.push("", "3 LOSLASSEN"); block("", "los"); }
    const zl = zielListe(d), fo = Object.keys(d.fokus).sort().map(k => d.fokus[k]).filter(v => v !== "" && v != null).map(Number).filter(i => voll(ziel(d, i).text));
    const bz = BEREICHE.filter(b => voll(d.ziel[b.id]));
    const dr = rangDuell(d.duell, d.rad).slice(0, N_FOKUS), hatDuell = d.duell && d.duell.n >= DUELL.length;
    if (hatDuell || voll(d.siegel) || fr("aus").length || zl.length || bz.length || voll(d.themen)) {
      L.push("", "4 AUSRICHTEN (" + (d.jahr + 1) + ")");
      if (voll(d.themen)) L.push("Mein Motto: " + d.themen.trim());
      if (hatDuell) L.push("Meine Fokus-Bereiche: " + dr.map(b => b.icon + " " + b.title).join(", "));
      block("", "aus");
      if (bz.length) { L.push("", "WÜNSCHE JE BEREICH"); bz.forEach(b => L.push(b.icon + " " + b.title + ": " + d.ziel[b.id].trim())); }
      if (zl.length) {
        L.push("", "MEINE ZIELE");
        zl.forEach(o => { L.push((o.i + 1) + ". " + (o.z.fertig ? "[x] " : "[ ] ") + o.z.text.trim()); if (voll(o.z.erreicht)) L.push("   Erreicht, wenn: " + o.z.erreicht.trim()); if (datumDe(o.z.datum)) L.push("   Bis: " + datumDe(o.z.datum)); });
      }
      const sl = BEREICHE.filter(b => zahl(d.soll[b.id]) > 0 && zahl(d.rad[b.id]) > 0);
      if (sl.length) { L.push("", "LEBENSRAD 2026 → 2027"); sl.forEach(b => L.push(b.icon + " " + b.title + ": " + zahl(d.rad[b.id]) + " → " + zahl(d.soll[b.id]))); }
      if (fo.length) { L.push("", "PYRAMIDE DES FOKUS"); fo.forEach((i, k) => L.push((k + 1) + ". " + ziel(d, i).text.trim() + (voll(ziel(d, i).schritt) ? " (erster Schritt: " + ziel(d, i).schritt.trim() + ")" : ""))); }
    }
    if (voll(d.siegel)) L.push("", "Mit meinem Siegel besiegelt am " + (datumDe(d.siegel) || d.siegel) + ".");
    const sch = zl.filter(o => voll(o.z.schritt));
    const wd = Array.from({length: N_WENN}, (_, i) => d.wenn[i] || {}).filter(x => voll(x.wenn) && voll(x.dann));
    if (sch.length || wd.length || fr("um").length) {
      L.push("", "5 UMSETZEN");
      if (sch.length) { L.push("", "ERSTE SCHRITTE"); sch.forEach(o => L.push(o.z.text.trim() + ": " + o.z.schritt.trim())); }
      if (wd.length) { L.push("", "WENN … DANN"); wd.forEach(x => L.push("Wenn " + x.wenn.trim() + ", dann " + x.dann.trim() + ".")); }
      block("", "um");
    }
    return L.join("\n").replace(/\n{3,}/g, "\n\n");
  }
  const api = {BEREICHE, MONATE, GEFUEHLE, ETAPPEN, FRAGEN, N_ZIELE, N_WENN, N_FOKUS, DUELL, MOTTOS, VORLAGEN, rangDuell, leer, zahl, mischen, schnitt, extreme, etappe, fortschritt, zielListe, zielStand, radPunkte, text};
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Logik = api;
})(typeof window !== "undefined" ? window : globalThis);
