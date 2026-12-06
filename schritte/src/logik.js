/* Schritt-Challenges: reine Logik ohne DOM (Browser und node --test).
   Tage: { "JJJJ-MM-TT": { s: Schritte, km: Strecke Gehen+Laufen laut iPhone (optional), lauf: gelaufene km (optional) } } */
(function (root) {
  "use strict";

  const pad = n => String(n).padStart(2, "0");
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);

  /* Zahlen aus Texten wie "8.423", "8 423", "8423,0", "6,2 km", "6.2". ganz=true: Schritte (Tausenderpunkte). */
  function zahl(t, ganz) {
    if (typeof t === "number") return isFinite(t) ? t : NaN;
    let s = String(t || "").replace(/[\s  ']/g, "").replace(/[^\d.,-]/g, "");
    if (!s) return NaN;
    if (ganz) {
      s = s.replace(/[.,]\d{1,2}$/, "");
      return Number(s.replace(/[.,]/g, ""));
    }
    if (s.includes(",") && s.includes(".")) s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
    else s = s.replace(",", ".");
    return Number(s);
  }

  /* Datum aus "2026-12-01", "2026-12-01 08:00:00 +0100", "01.12.2026", "1.12.26", "12/01/2026" (US). */
  function datum(t) {
    const s = String(t || "").trim().replace(/^"|"$/g, "");
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return m[1] + "-" + pad(+m[2]) + "-" + pad(+m[3]);
    m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})/);
    if (m) return (m[3].length === 2 ? "20" + m[3] : m[3]) + "-" + pad(+m[2]) + "-" + pad(+m[1]);
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) return m[3] + "-" + pad(+m[1]) + "-" + pad(+m[2]);
    return null;
  }

  /* Text aus dem Kurzbefehl: Einträge mit ";" oder Zeilenumbruch getrennt, je "Datum:Schritte" oder "Datum:Schritte:km".
     Ein Datum darf mehrmals vorkommen (dann wird summiert). */
  function parseKurz(text) {
    const out = {};
    String(text || "").split(/[;\n|]+/).forEach(teil => {
      const t = teil.trim();
      if (!t) return;
      const m = t.match(/^(.+?)[=:](.+)$/);
      if (!m) return;
      const tag = datum(m[1].replace(/[T ].*$/, ""));
      if (!tag) return;
      const werte = m[2].split(/[:=]/);
      const s = zahl(werte[0], true);
      const km = werte.length > 1 ? zahl(werte[1]) : NaN;
      const o = out[tag] || (out[tag] = {});
      if (isFinite(s) && s >= 0) o.s = (o.s || 0) + Math.round(s);
      if (isFinite(km) && km > 0) o.km = Math.round(((o.km || 0) + km) * 1000) / 1000;
    });
    return out;
  }

  /* CSV aus Health-Export-Apps oder Tabellen: erkennt Trennzeichen, Datums-, Schritt-, Strecken- und Laufspalte.
     Mehrere Zeilen pro Tag (z. B. stündlich) werden addiert. */
  function parseCSV(text) {
    const zeilen = String(text || "").replace(/^﻿/, "").split(/\r?\n/).filter(z => z.trim());
    if (!zeilen.length) return {tage: {}, info: "Die Datei ist leer."};
    const kopf = zeilen[0];
    const trenn = [";", "\t", ","].map(t => [t, kopf.split(t).length]).sort((a, b) => b[1] - a[1])[0][0];
    const split = z => {
      const out = []; let cur = "", q = false;
      for (const ch of z) {
        if (ch === '"') q = !q;
        else if (ch === trenn && !q) { out.push(cur); cur = ""; }
        else cur += ch;
      }
      out.push(cur);
      return out.map(x => x.trim());
    };
    const h = split(kopf).map(x => x.toLowerCase());
    const finde = re => h.findIndex(x => re.test(x));
    let iDat = finde(/dat|date|tag|day|start|zeit|time/);
    let iS = finde(/schritt|step/);
    let iKm = finde(/distan|strecke|km|kilomet/);
    let iLauf = finde(/lauf|run/);
    if (iLauf === iKm && /walk|geh/.test(h[iKm] || "")) iLauf = -1;
    if (iLauf >= 0 && iLauf === iKm) iKm = -1;
    let start = 1;
    if (iDat < 0 && datum(split(kopf)[0])) { iDat = 0; start = 0; }
    if (iDat < 0) iDat = 0;
    if (iS < 0 && iKm < 0 && iLauf < 0) {
      // keine erkennbaren Überschriften: zweite Spalte sind Schritte
      if (h.length >= 2) { iS = 1; if (datum(split(kopf)[0])) start = 0; }
    }
    const meilen = iKm >= 0 && /mi\b|mile|meile/.test(h[iKm]);
    const meter = iKm >= 0 && /\(m\)|meter|\bm\b/.test(h[iKm]) && !/km/.test(h[iKm]);
    const tage = {};
    let n = 0;
    for (let i = start; i < zeilen.length; i++) {
      const f = split(zeilen[i]);
      const tag = datum(f[iDat]);
      if (!tag) continue;
      const o = tage[tag] || (tage[tag] = {});
      let ok = false;
      if (iS >= 0) { const s = zahl(f[iS], true); if (isFinite(s) && s > 0) { o.s = (o.s || 0) + Math.round(s); ok = true; } }
      if (iKm >= 0) {
        let km = zahl(f[iKm]);
        if (isFinite(km) && km > 0) { if (meilen) km *= 1.609344; if (meter) km /= 1000; o.km = Math.round(((o.km || 0) + km) * 1000) / 1000; ok = true; }
      }
      if (iLauf >= 0) { const l = zahl(f[iLauf]); if (isFinite(l) && l > 0) { o.lauf = Math.round(((o.lauf || 0) + l) * 1000) / 1000; ok = true; } }
      if (ok) n++; else if (!Object.keys(o).length) delete tage[tag];
    }
    const spalten = [iS >= 0 ? "Schritte: " + h[iS] : null, iKm >= 0 ? "Strecke: " + h[iKm] : null, iLauf >= 0 ? "Lauf: " + h[iLauf] : null].filter(Boolean).join(", ");
    return {tage, info: n + " Zeilen gelesen (" + (spalten || "keine Werte-Spalte erkannt") + ")."};
  }

  /* Importierte Tage übernehmen: pro Tag ersetzen die neuen Werte die alten Felder (Lauf-km bleiben, wenn nicht mitgeliefert). */
  function merge(tage, neu) {
    const out = Object.assign({}, tage);
    let n = 0;
    Object.keys(neu).forEach(k => {
      const alt = out[k] || {};
      const x = Object.assign({}, alt, neu[k]);
      if (JSON.stringify(x) !== JSON.stringify(alt)) n++;
      out[k] = x;
    });
    return {tage: out, geaendert: n};
  }

  /* km eines Tages. art "lauf": nur gelaufene km. Sonst Strecke laut iPhone, ersatzweise Schritte mal Schrittlänge; ein längerer Lauf zählt voll. */
  function kmTag(t, art, schrittCm) {
    if (!t) return 0;
    if (art === "lauf") return t.lauf || 0;
    const geh = t.km > 0 ? t.km : (t.s || 0) * (schrittCm || 75) / 100000;
    return Math.max(geh, t.lauf || 0);
  }

  const gesamtKm = ch => ch.stopps[ch.stopps.length - 1][3];

  /* Kategorien der Routen (Auswahl beim Start). */
  const KATEGORIEN = [
    {id: "stadt", emoji: "🏙️", title: "Stadt-Challenge", text: "Zu Fuß durch eine große Stadt, von Wahrzeichen zu Wahrzeichen.", farben: ["#0e7490", "#fde68a"]},
    {id: "natur", emoji: "🌲", title: "Natur-Challenge", text: "Fernwanderwege, Küsten und Gebirge.", farben: ["#166534", "#bbf7d0"]},
    {id: "comic", emoji: "💬", title: "Comic-Challenge", text: "Reale Orte, an denen berühmte Comic-Geschichten spielen.", farben: ["#be185d", "#fbcfe8"]},
    {id: "kultur", emoji: "📜", title: "Kultur-Challenge", text: "Epen, Heldenreisen und historische Reisen, gemeinfrei und frei erzählt.", farben: ["#7c2d12", "#fed7aa"]}
  ];

  /* Soll-Kilometer am Tag n des Fahrplans (Stopps mit Tag in Feld 7), linear dazwischen. */
  function planKm(ch, n) {
    const st = ch.stopps.filter(x => x[7] !== undefined);
    if (!st.length) return null;
    if (n <= 0) return 0;
    if (n >= st[st.length - 1][7]) return st[st.length - 1][3];
    let a = [0, 0, 0, 0, 0, 0, 0, 0];
    for (const b of st) { if (n <= b[7]) return a[3] + (b[3] - a[3]) * ((n - a[7]) / ((b[7] - a[7]) || 1)); a = b; }
    return st[st.length - 1][3];
  }

  /* Stand einer Challenge. aktiv: {id, start, art, fest, pause, fertigAm}.
     fest = Kilometer aus früheren Zeiträumen (Route war pausiert), pause = zählt gerade nicht, weich = Frist nur zur Orientierung. */
  function fortschritt(ch, aktiv, tage, schrittCm, heute) {
    const total = gesamtKm(ch);
    const art = aktiv.art || ch.art;
    const weich = !!ch.weich;
    const ende = ch.tage ? addDays(aktiv.start, ch.tage - 1) : null;
    let km = aktiv.fest || 0, fertigAm = aktiv.fertigAm || null;
    if (!fertigAm && !aktiv.pause) {
      const bis = !weich && ende && ende < heute ? ende : heute;
      const keys = Object.keys(tage).filter(k => k >= aktiv.start && k <= bis).sort();
      for (const k of keys) {
        km += kmTag(tage[k], art, schrittCm);
        if (!fertigAm && km >= total - 1e-9) fertigAm = k;
      }
    }
    if (fertigAm) km = Math.max(km, total);
    let stopp = 0;
    ch.stopps.forEach((s, i) => { if (km >= s[3] - 1e-9) stopp = i; });
    const naechster = ch.stopps[stopp + 1] || null;
    const tageUebrig = ende ? Math.max(0, diffDays(heute, ende) + 1) : null;
    const tagNr = diffDays(aktiv.start, heute) + 1;
    const plan = ch.fahrplan && !aktiv.pause && !fertigAm ? planKm(ch, tagNr) : null;
    return {
      km: Math.min(km, total), kmRoh: km, total, pct: Math.min(1, km / total), stopp, naechster,
      bisNaechster: naechster ? naechster[3] - km : 0, fertig: !!fertigAm, fertigAm,
      ende, tageUebrig, abgelaufen: !fertigAm && !weich && !!ende && heute > ende, art, pause: !!aktiv.pause,
      puenktlich: fertigAm && ende ? fertigAm <= ende : null, tagNr, plan, vorsprung: plan === null ? null : km - plan
    };
  }

  /* Position auf der Route nach km (lineare Interpolation zwischen Stopps). */
  function position(ch, km) {
    const st = ch.stopps;
    if (km <= 0) return [st[0][1], st[0][2]];
    for (let i = 1; i < st.length; i++) {
      if (km <= st[i][3]) {
        const a = st[i - 1], b = st[i], f = (km - a[3]) / ((b[3] - a[3]) || 1);
        return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
      }
    }
    const z = st[st.length - 1];
    return [z[1], z[2]];
  }

  /* Tage in Folge (bis heute, heute zählt mit, wenn schon erreicht; sonst bis gestern) mit mindestens ziel Schritten. */
  function serie(tage, ziel, heute) {
    const ok = k => tage[k] && (tage[k].s || 0) >= ziel;
    let k = ok(heute) ? heute : addDays(heute, -1), n = 0;
    while (ok(k)) { n++; k = addDays(k, -1); }
    return n;
  }
  function laengsteSerie(tage, ziel) {
    const keys = Object.keys(tage).filter(k => (tage[k].s || 0) >= ziel).sort();
    let best = 0, cur = 0, prev = null;
    keys.forEach(k => { cur = prev && addDays(prev, 1) === k ? cur + 1 : 1; best = Math.max(best, cur); prev = k; });
    return best;
  }

  function summen(tage, schrittCm) {
    let s = 0, km = 0, lauf = 0, max = 0;
    Object.keys(tage).forEach(k => { const t = tage[k]; s += t.s || 0; km += kmTag(t, "alles", schrittCm); lauf += t.lauf || 0; max = Math.max(max, t.s || 0); });
    return {s, km, lauf, max, tage: Object.keys(tage).length};
  }

  /* Meilenstein-Abzeichen (zusätzlich zu den Challenge-Abzeichen). */
  const MEILENSTEINE = [
    {id: "start", emoji: "👟", title: "Erster Schritt", text: "Den ersten Tag eingetragen.", farben: ["#0f766e", "#99f6e4"], test: (z) => z.tage >= 1},
    {id: "10k", emoji: "🔟", title: "Zehntausender", text: "10.000 Schritte an einem Tag.", farben: ["#1d4ed8", "#bfdbfe"], test: (z) => z.max >= 10000},
    {id: "20k", emoji: "🚀", title: "Doppelt hält besser", text: "20.000 Schritte an einem Tag.", farben: ["#6d28d9", "#ddd6fe"], test: (z) => z.max >= 20000},
    {id: "serie7", emoji: "🔥", title: "Eine Woche dran", text: "7 Tage in Folge das Tagesziel geschafft.", farben: ["#c2410c", "#fed7aa"], test: (z) => z.serie >= 7},
    {id: "serie30", emoji: "🌋", title: "Ein Monat dran", text: "30 Tage in Folge das Tagesziel geschafft.", farben: ["#9f1239", "#fecdd3"], test: (z) => z.serie >= 30},
    {id: "km100", emoji: "💯", title: "100 Kilometer", text: "Insgesamt 100 km gegangen und gelaufen.", farben: ["#15803d", "#bbf7d0"], test: (z) => z.km >= 100},
    {id: "km500", emoji: "🧭", title: "500 Kilometer", text: "Insgesamt 500 km.", farben: ["#a16207", "#fef08a"], test: (z) => z.km >= 500},
    {id: "km1000", emoji: "🌍", title: "Tausender", text: "Insgesamt 1.000 km.", farben: ["#0e7490", "#a5f3fc"], test: (z) => z.km >= 1000},
    {id: "mio", emoji: "👑", title: "Millionär", text: "Eine Million Schritte gesammelt.", farben: ["#854d0e", "#fde68a"], test: (z) => z.s >= 1000000},
    {id: "lauf42", emoji: "🏃", title: "Läuferherz", text: "Insgesamt 42,2 km gelaufen.", farben: ["#be123c", "#fecdd3"], test: (z) => z.lauf >= 42.195}
  ];
  function meilensteine(tage, schrittCm, ziel) {
    const z = summen(tage, schrittCm);
    z.serie = laengsteSerie(tage, ziel);
    return MEILENSTEINE.map(m => ({id: m.id, emoji: m.emoji, title: m.title, text: m.text, farben: m.farben, erreicht: m.test(z)}));
  }

  const fmtKm = km => (km >= 100 ? Math.round(km).toLocaleString("de-DE") : (Math.round(km * 10) / 10).toLocaleString("de-DE")) + " km";
  const fmtZahl = n => Math.round(n).toLocaleString("de-DE");

  root.SCHRITTE = {pad, iso, parse, addDays, diffDays, zahl, datum, parseKurz, parseCSV, merge, kmTag, gesamtKm, fortschritt, position, serie, laengsteSerie, summen, MEILENSTEINE, meilensteine, KATEGORIEN, planKm, fmtKm, fmtZahl};
})(typeof window !== "undefined" ? window : globalThis);
