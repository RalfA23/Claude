// Krimi: Antwortprüfung (freie Eingabe), Sperren, Hinweis-Stufen, Sterne. Reine Logik ohne DOM.
// Die letzte Stufe jedes Dokuments verrät am meisten und heißt „Finaler Hinweis“.
export function hintName(len, i) { return i === len - 1 ? "Finaler Hinweis" : i === 0 ? "Hinweis" : "Weiterer Hinweis"; }

// Kleinschreibung, Umlaute und ß auflösen, Satzzeichen glätten, damit „Grünwald“ und „gruenwald“ gleich sind.
export function norm(s) {
  return String(s || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[„“”"'’!?,;]/g, " ").replace(/\s+/g, " ").trim();
}

export function checkAnswer(c, qi, input) {
  const q = c.questions[qi], t = norm(input);
  if (!q || !t) return { ok: false, text: "Gib eine Antwort ein." };
  if (q.accept.some(p => new RegExp(p).test(t))) return { ok: true, text: q.ok };
  for (const [p, msg] of q.near || []) if (new RegExp(p).test(t)) return { ok: false, text: msg };
  return { ok: false, text: q.wrong };
}

export function checkCode(doc, input) {
  return !!(doc.lock && doc.lock.code) && String(input || "").replace(/\s+/g, "") === doc.lock.code;
}

// state: { qi: gelöste Fragen, codes: { docId: true } }
export function isUnlocked(doc, state) {
  if (!doc.lock) return true;
  if (doc.lock.solved != null) return state.qi >= doc.lock.solved;
  if (doc.lock.code) return !!(state.codes && state.codes[doc.id]);
  return true;
}

export function phaseOf(c, qi) {
  let p = 0; c.phases.forEach((ph, i) => { if (qi >= ph.from) p = i; }); return p;
}

export function hintCount(hints) { let n = 0; for (const k in hints) n += hints[k] || 0; return n; }
export function finalCount(c, hints) {
  let n = 0;
  for (const d of c.docs) if (d.hints && d.hints.length && (hints[d.id] || 0) >= d.hints.length) n++;
  return n;
}

// Ermittlerrang: weniger Hinweise, mehr Sterne; viele falsche Antworten kosten einen Stern.
export function stars(c, hints, wrongs) {
  const h = hintCount(hints), f = finalCount(c, hints);
  let s = h <= 6 && f === 0 ? 3 : h <= 18 && f <= 3 ? 2 : 1;
  if (wrongs > 8) s = Math.max(1, s - 1);
  return s;
}
export function rank(s) { return s === 3 ? "Meisterdetektiv" : s === 2 ? "Kommissar" : "Praktikant"; }
