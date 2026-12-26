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

// ---------- Team-Modus: gemeinsamer Stand, der sich ohne Server zusammenführen lässt ----------
// Der Stand wächst nur: Fragen, Hinweise, Codes und Fehlversuche kommen hinzu, nichts wird zurückgenommen.
// So kann jedes Gerät den ganzen Stand senden, und beim Zusammenführen entsteht immer dasselbe Ergebnis.
export function emptyShared() { return { qi: 0, answers: [], wrongsBy: {}, hints: {}, codes: {}, t0: null, fin: null }; }

function maxMap(a, b) { const r = {}; for (const k of Object.keys(a || {}).concat(Object.keys(b || {}))) r[k] = Math.max((a || {})[k] || 0, (b || {})[k] || 0); return r; }
function minNum(a, b) { return a == null ? b : b == null ? a : Math.min(a, b); }

export function mergeState(a, b) {
  const codes = {}; for (const k of Object.keys(a.codes || {}).concat(Object.keys(b.codes || {}))) codes[k] = true;
  const n = Math.max(a.answers.length, b.answers.length), answers = [];
  for (let i = 0; i < n; i++) answers.push(a.answers[i] != null ? a.answers[i] : b.answers[i]);
  return { qi: Math.max(a.qi, b.qi), answers, wrongsBy: maxMap(a.wrongsBy, b.wrongsBy), hints: maxMap(a.hints, b.hints), codes, t0: minNum(a.t0, b.t0), fin: minNum(a.fin, b.fin) };
}
export function sameState(a, b) { return JSON.stringify(canon(a)) === JSON.stringify(canon(b)); }
function canon(s) { const o = (m) => Object.keys(m || {}).sort().map(k => [k, m[k]]); return [s.qi, s.answers, o(s.wrongsBy), o(s.hints), o(s.codes), s.t0, s.fin]; }
export function wrongsTotal(s) { let n = 0; for (const k in s.wrongsBy || {}) n += s.wrongsBy[k]; return n; }

const ROOM_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function roomCode(rand) { let s = ""; for (let i = 0; i < 5; i++) s += ROOM_CHARS[Math.floor(rand() * ROOM_CHARS.length)]; return s; }
export function normRoom(s) { return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8); }
export function fmtTime(ms) {
  const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60;
  return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0");
}
