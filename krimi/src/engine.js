// Krimi: Auswertung der Antworten, Hinweis-Stufen, Sterne. Reine Logik ohne DOM.
export const HINT_NAMES = ["Hinweis", "Weiterer Hinweis", "Finaler Hinweis"];

export function checkAnswer(c, qi, opt) {
  const q = c.questions[qi];
  if (!q || opt < 0 || opt >= q.opts.length) return { ok: false, text: "" };
  return opt === q.right ? { ok: true, text: q.ok } : { ok: false, text: q.wrong[opt] };
}

// Wie viele Hinweise insgesamt gelesen wurden (hints: { docId: Stufe 0..3 }).
export function hintCount(hints) {
  let n = 0; for (const k in hints) n += hints[k] || 0; return n;
}
export function finalCount(hints) {
  let n = 0; for (const k in hints) if ((hints[k] || 0) >= 3) n++; return n;
}

// Ermittlerrang: weniger Hinweise, mehr Sterne. Falsche Antworten kosten ab dem vierten einen Stern.
export function stars(hints, wrongs) {
  const h = hintCount(hints), f = finalCount(hints);
  let s = h <= 3 && f === 0 ? 3 : h <= 8 && f <= 1 ? 2 : 1;
  if (wrongs > 3) s = Math.max(1, s - 1);
  return s;
}

export function rank(s) { return s === 3 ? "Meisterdetektiv" : s === 2 ? "Kommissar" : "Praktikant"; }
