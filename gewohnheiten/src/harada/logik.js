/* Reine Logik für das Harada-Blatt (64 Felder): Hauptziel, acht Teilziele, je acht Aufgaben, Routinen, Tagebuch. Läuft im Browser und in Node-Tests. */
(function (root) {
  "use strict";
  const N = 8;
  const VORSCHLAG = [
    {i: "💪", n: "Körper"}, {i: "🧠", n: "Kopf"}, {i: "❤️", n: "Beziehungen"}, {i: "💼", n: "Beruf"},
    {i: "💶", n: "Geld"}, {i: "📚", n: "Lernen"}, {i: "🎨", n: "Freizeit"}, {i: "🧘", n: "Ruhe"}
  ];
  /* Die acht Lebensrad-Bereiche des Jahresrückblicks (rueckblick/src/logik.js), damit beide Blätter dieselben Bereiche haben. */
  const RAD = [
    {id: "gesundheit", icon: "💪", title: "Gesundheit & Fitness"}, {id: "familie", icon: "👨‍👩‍👧", title: "Familie & Freunde"},
    {id: "partner", icon: "❤️", title: "Partnerschaft & Liebe"}, {id: "beruf", icon: "💼", title: "Beruf & Karriere"},
    {id: "geld", icon: "💶", title: "Finanzen"}, {id: "lernen", icon: "📚", title: "Lernen & Entwicklung"},
    {id: "freizeit", icon: "🎨", title: "Freizeit & Hobbys"}, {id: "sinn", icon: "🧘", title: "Ruhe, Sinn & Umfeld"}
  ];
  const txt = v => (typeof v === "string" ? v : "").trim();
  const bereich = (v, k) => {
    const b = v && typeof v === "object" ? v : {}, a = Array.isArray(b.a) ? b.a : [];
    return {
      n: txt(b.n) || VORSCHLAG[k].n, i: txt(b.i) || VORSCHLAG[k].i, z: txt(b.z),
      a: Array.from({length: N}, (_, j) => ({t: txt(a[j] && a[j].t), ok: !!(a[j] && a[j].ok)}))
    };
  };
  /* Dokument aus gespeicherten Daten, immer vollständig (8 Bereiche mit je 8 Aufgaben). */
  function norm(d) {
    d = d && typeof d === "object" ? d : {};
    const b = Array.isArray(d.bereiche) ? d.bereiche : [];
    return {
      ziel: txt(d.ziel), bis: /^\d{4}-\d{2}-\d{2}$/.test(d.bis || "") ? d.bis : "",
      bereiche: Array.from({length: N}, (_, k) => bereich(b[k], k)),
      routinen: Array.isArray(d.routinen) ? d.routinen.filter(x => typeof x === "string") : []
    };
  }
  const leer = () => norm({});
  function stand(d) {
    const aufg = d.bereiche.reduce((s, b) => s + b.a.filter(x => x.t).length, 0);
    const ok = d.bereiche.reduce((s, b) => s + b.a.filter(x => x.t && x.ok).length, 0);
    return {aufg, ok, von: N * N, prozent: aufg ? Math.round(ok / aufg * 100) : 0};
  }
  function bereichStand(b) {
    const aufg = b.a.filter(x => x.t).length, ok = b.a.filter(x => x.t && x.ok).length;
    return {aufg, ok, fertig: aufg > 0 && ok === aufg};
  }
  /* Vorbelegung aus dem Jahresrückblick (schach_docs rueckblick/<Jahr>): Lebensrad-Bereiche, Wünsche je Bereich, erstes Ziel. */
  function ausRueckblick(rb, BER) {
    const d = leer(); rb = rb && typeof rb === "object" ? rb : {};
    (BER || RAD).slice(0, N).forEach((b, k) => {
      d.bereiche[k].n = b.title; d.bereiche[k].i = b.icon;
      d.bereiche[k].z = txt(rb.ziel && rb.ziel[b.id]);
    });
    const zl = rb.ziele && typeof rb.ziele === "object" ? Object.keys(rb.ziele).sort((a, c) => a - c).map(k => rb.ziele[k]).filter(z => z && txt(z.text)) : [];
    d.ziel = zl.length ? txt(zl[0].text) : txt(rb.themen);
    const dat = zl.length ? zl[0].datum : "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(dat || "")) d.bis = dat;
    return d;
  }
  /* 9x9-Raster als Zeilen: Mitte = Hauptziel, Mitte jedes Blocks = Teilziel, Rest = Aufgaben. */
  const POS = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]];
  function raster(d) {
    const g = Array.from({length: 9}, () => Array(9).fill(null));
    g[4][4] = {art: "ziel", t: d.ziel};
    // Block k liegt um die Mitte, Positionen der acht Blöcke im 3x3
    d.bereiche.forEach((b, k) => {
      const br = POS[k][0], bc = POS[k][1];
      g[br * 3 + 1][bc * 3 + 1] = {art: "teil", k, t: b.z || b.n};
      // Teilziel des Blocks erscheint zusätzlich im Mittelblock
      const mr = 3 + POS[k][0], mc = 3 + POS[k][1];
      g[mr][mc] = {art: "teil", k, t: b.z || b.n};
      b.a.forEach((x, j) => { g[br * 3 + POS[j][0]][bc * 3 + POS[j][1]] = {art: "aufg", k, j, t: x.t, ok: x.ok}; });
    });
    return g;
  }
  const tagKey = dt => dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
  const api = {N, VORSCHLAG, RAD, norm, leer, stand, bereichStand, ausRueckblick, raster, tagKey};
  root.HARADA = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
