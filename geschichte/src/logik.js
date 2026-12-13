/* Reine Logik für Geschichte: Person des Tages, Serie, Karten, Stand. Läuft im Browser und in Node-Tests. */
(function (root) {
  "use strict";
  const DAY = 86400000;
  function tagKey(d) { const x = d || new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
  function tagNr(key) { const [y, m, d] = key.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY); }
  /* Heutige Lektion: Start fest nach Datum rotiert, dann die erste noch nicht geschaffte. Alles geschafft: wieder nach Datum. */
  function tageslektion(lektionen, stand, key) {
    const n = lektionen.length, off = ((tagNr(key) % n) + n) % n;
    const heute = stand.tage && stand.tage[key];
    if (heute && heute.lektionen && heute.lektionen.length) {
      const l = lektionen.find(x => x.id === heute.lektionen[0]); if (l) return l;
    }
    for (let i = 0; i < n; i++) { const l = lektionen[(off + i) % n]; if (!(stand.erledigt && stand.erledigt[l.id])) return l; }
    return lektionen[off];
  }
  /* Weitere Lektion, die noch nicht geschafft ist (für „Noch eine“). */
  function naechste(lektionen, stand, key, ausser) {
    const n = lektionen.length, off = ((tagNr(key) % n) + n) % n;
    for (let i = 0; i < n; i++) { const l = lektionen[(off + i) % n]; if (l.id !== ausser && !(stand.erledigt && stand.erledigt[l.id])) return l; }
    return null;
  }
  /* Serie: aufeinanderfolgende Tage mit mindestens einer Lektion, bis heute oder gestern. */
  function serie(stand, key) {
    const tage = stand.tage || {};
    let nr = tagNr(key);
    if (!tage[laufKey(nr)]) nr -= 1;
    let s = 0;
    while (tage[laufKey(nr)]) { s++; nr--; }
    return s;
  }
  function laufKey(nr) { const d = new Date(nr * DAY); return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0"); }
  function abschliessen(stand, id, richtig, key) {
    /* richtig: Anzahl richtiger Antworten (Zahl) oder true/false */
    const pkt = typeof richtig === "number" ? richtig : (richtig ? 1 : 0);
    const s = JSON.parse(JSON.stringify(stand || {}));
    s.erledigt = s.erledigt || {}; s.tage = s.tage || {};
    const neu = !s.erledigt[id];
    s.deep = s.deep || {};
    s.erledigt[id] = {datum: key, richtig: Math.max(pkt, (s.erledigt[id] && s.erledigt[id].richtig) || 0), zuletzt: key};
    const t = s.tage[key] = s.tage[key] || {lektionen: []};
    if (!t.lektionen.includes(id)) t.lektionen.push(id);
    return {stand: s, neu};
  }
  /* Zusammenführen von lokalem und Konto-Stand (je Lektion der neuere Eintrag). */
  function mischen(a, b) {
    const out = {erledigt: {}, tage: {}, deep: {}};
    for (const s of [a || {}, b || {}]) {
      for (const [id, v] of Object.entries(s.erledigt || {})) if (!out.erledigt[id] || (v.zuletzt || "") > (out.erledigt[id].zuletzt || "")) out.erledigt[id] = v;
      for (const id of Object.keys(s.deep || {})) out.deep[id] = true;
      for (const [k, v] of Object.entries(s.tage || {})) {
        const t = out.tage[k] = out.tage[k] || {lektionen: []};
        for (const id of v.lektionen || []) if (!t.lektionen.includes(id)) t.lektionen.push(id);
      }
    }
    return out;
  }
  const api = {tagKey, tagNr, tageslektion, naechste, serie, abschliessen, mischen};
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Logik = api;
})(typeof window !== "undefined" ? window : globalThis);
