/* Reine Logik für den Jahresrückblick: Bereiche, Fragen, Auswertung, Text. Läuft im Browser und in Node-Tests. */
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
  const FRAGEN = [
    {id: "stolz", q: "Worauf bist du 2026 stolz?"},
    {id: "schoen", q: "Was waren die schönsten Momente?"},
    {id: "schwer", q: "Was war schwierig, und was hast du daraus gelernt?"},
    {id: "loslassen", q: "Was willst du hinter dir lassen?"},
    {id: "danke", q: "Wofür und wem bist du dankbar?"}
  ];
  const leer = () => ({jahr: 2026, rad: {}, notiz: {}, ziel: {}, antw: {}, themen: "", stand: ""});
  const zahl = v => { const n = Number(v); return Number.isFinite(n) ? Math.max(1, Math.min(10, Math.round(n))) : 0; };
  function mischen(a, b) {
    const x = Object.assign(leer(), a || {}), y = b || {};
    if (!y.stand || (x.stand && x.stand >= y.stand)) return x;
    return Object.assign(leer(), y);
  }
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
  function fortschritt(d) {
    const rad = BEREICHE.filter(b => zahl(d.rad[b.id]) > 0).length;
    const antw = FRAGEN.filter(f => (d.antw[f.id] || "").trim()).length;
    const ziele = BEREICHE.filter(b => (d.ziel[b.id] || "").trim()).length;
    return {rad, antw, ziele, von: {rad: BEREICHE.length, antw: FRAGEN.length, ziele: BEREICHE.length}};
  }
  /* Radar-Punkte (Prozent 0..1 vom Radius) als SVG-Koordinaten, Start oben, im Uhrzeigersinn. */
  function radPunkte(rad, r, cx, cy) {
    return BEREICHE.map((b, i) => {
      const w = (zahl(rad[b.id]) || 0) / 10, a = -Math.PI / 2 + i * 2 * Math.PI / BEREICHE.length;
      return [Math.round((cx + Math.cos(a) * r * w) * 10) / 10, Math.round((cy + Math.sin(a) * r * w) * 10) / 10];
    });
  }
  /* Ergebnis als Text zum Kopieren. */
  function text(d) {
    const L = ["Mein Jahresrückblick " + d.jahr, ""];
    const s = schnitt(d.rad), e = extreme(d.rad);
    L.push("LEBENSRAD (1 bis 10)");
    BEREICHE.forEach(b => {
      const n = zahl(d.rad[b.id]), nt = (d.notiz[b.id] || "").trim();
      L.push(b.icon + " " + b.title + ": " + (n || "–") + (nt ? " (" + nt + ")" : ""));
    });
    if (s) L.push("Durchschnitt: " + String(s).replace(".", ","));
    if (e.top) L.push("Am stärksten: " + e.top.title + ". Am meisten Luft nach oben: " + e.low.title + ".");
    const fr = FRAGEN.filter(f => (d.antw[f.id] || "").trim());
    if (fr.length) { L.push("", "RÜCKBLICK"); fr.forEach(f => { L.push(f.q); L.push(d.antw[f.id].trim()); L.push(""); }); L.pop(); }
    const zi = BEREICHE.filter(b => (d.ziel[b.id] || "").trim());
    if (zi.length || (d.themen || "").trim()) {
      L.push("", "ZIELE " + (d.jahr + 1));
      if ((d.themen || "").trim()) L.push("Mein Motto: " + d.themen.trim());
      zi.forEach(b => L.push(b.icon + " " + b.title + ": " + d.ziel[b.id].trim()));
    }
    return L.join("\n");
  }
  const api = {BEREICHE, FRAGEN, leer, zahl, mischen, schnitt, extreme, fortschritt, radPunkte, text};
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Logik = api;
})(typeof window !== "undefined" ? window : globalThis);
