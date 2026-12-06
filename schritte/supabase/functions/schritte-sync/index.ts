// Wegmarken: nimmt Schritte vom iPhone-Kurzbefehl entgegen und legt sie im Konto ab (schach_docs, Pfad schritte/sync).
// Anmeldung per persönlichem Schlüssel (?t=...), geprüft gegen den SHA-256-Hash in schach_docs (Pfad schritte/schluessel, von der Seite angelegt). verify_jwt = false.
// Eingabe: POST, Text "JJJJ-MM-TT:Schritte[:km];JJJJ-MM-TT:..." (Trennzeichen ; oder Zeilenumbruch) oder JSON {tage:{datum:{s,km}}}.
const URL_ = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });

const zahl = (t: string, ganz: boolean) => {
  let s = String(t || "").replace(/[\s  ']/g, "").replace(/[^\d.,-]/g, "");
  if (!s) return NaN;
  if (ganz) { s = s.replace(/[.,]\d{1,2}$/, ""); return Number(s.replace(/[.,]/g, "")); }
  if (s.includes(",") && s.includes(".")) s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  else s = s.replace(",", ".");
  return Number(s);
};
const datum = (t: string) => {
  const s = String(t || "").trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})/);
  if (m) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return null;
};
function lesen(body: string): Record<string, { s?: number; km?: number }> {
  const out: Record<string, { s?: number; km?: number }> = {};
  const t = body.trim();
  if (t.startsWith("{")) {
    try {
      const j = JSON.parse(t);
      for (const [k, v] of Object.entries(j.tage || {})) {
        const d = datum(k); const o = v as { s?: unknown; km?: unknown };
        if (!d) continue;
        const s = Number(o.s), km = Number(o.km);
        const e: { s?: number; km?: number } = {};
        if (isFinite(s) && s >= 0) e.s = Math.round(s);
        if (isFinite(km) && km > 0) e.km = km;
        if (Object.keys(e).length) out[d] = e;
      }
    } catch { /* leer */ }
    return out;
  }
  for (const teil of t.split(/[;\n|]+/)) {
    const m = teil.trim().match(/^(.+?)[=:](.+)$/);
    if (!m) continue;
    const d = datum(m[1].replace(/[T ].*$/, ""));
    if (!d) continue;
    const w = m[2].split(/[:=]/);
    const s = zahl(w[0], true), km = w.length > 1 ? zahl(w[1], false) : NaN;
    const o = out[d] || (out[d] = {});
    if (isFinite(s) && s >= 0) o.s = (o.s || 0) + Math.round(s);
    if (isFinite(km) && km > 0) o.km = Math.round(((o.km || 0) + km) * 1000) / 1000;
  }
  if (Object.keys(out).length) return out;
  // Rohtext aus Health: pro Zeile ein Datum (ISO, 6.12.2026 oder 6. Dez. 2026) und danach die Schrittzahl.
  const MON = ["jan", "feb", "mär", "mar", "apr", "mai", "may", "jun", "jul", "aug", "sep", "okt", "oct", "nov", "dez", "dec"];
  const NR = [1, 2, 3, 3, 4, 5, 5, 6, 7, 8, 9, 10, 10, 11, 12, 12];
  for (const zeile of t.split(/\n+/)) {
    let d: string | null = null, rest = zeile;
    let m = zeile.match(/(\d{4}-\d{1,2}-\d{1,2})/) || zeile.match(/(\d{1,2}\.\d{1,2}\.\d{2,4})/);
    if (m) { d = datum(m[1]); rest = zeile.replace(m[0], " "); }
    else {
      m = zeile.match(/(\d{1,2})\.?\s*([A-Za-zäÄ]{3,})\.?\s*(\d{4})/);
      if (m) {
        const i = MON.indexOf(m[2].toLowerCase().slice(0, 3));
        if (i >= 0) { d = `${m[3]}-${String(NR[i]).padStart(2, "0")}-${m[1].padStart(2, "0")}`; rest = zeile.replace(m[0], " "); }
      }
    }
    if (!d) continue;
    rest = rest.replace(/\d{1,2}:\d{2}(:\d{2})?/g, " ");
    const z = rest.match(/\d[\d.,'  ]*/g);
    if (!z) continue;
    const s = zahl(z[z.length - 1], true);
    if (isFinite(s) && s >= 0) out[d] = { s: (out[d]?.s || 0) + Math.round(s) };
  }
  return out;
}
async function sha256(t: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "POST, OPTIONS" } });
  if (req.method !== "POST") return json({ ok: false, fehler: "Nur POST" }, 405);
  const u = new URL(req.url);
  const token = (u.searchParams.get("t") || "").trim();
  if (token.length < 20) return json({ ok: false, fehler: "Schlüssel fehlt" }, 401);
  const raw = await req.text();
  if (raw.length > 200_000) return json({ ok: false, fehler: "Zu viele Daten" }, 413);
  const hash = await sha256(token);
  const g = await fetch(`${URL_}/rest/v1/schach_docs?path=eq.schritte%2Fschluessel&data-%3E%3Ehash=eq.${hash}&select=user_id`, { headers: H });
  const rows = g.ok ? await g.json() : [];
  if (!rows.length) return json({ ok: false, fehler: "Schlüssel unbekannt" }, 401);
  const uid = rows[0].user_id as string;
  const neu = lesen(raw);
  const n = Object.keys(neu).length;
  if (!n || n > 800) return json({ ok: false, fehler: "Keine Tage erkannt (Format: 2026-12-01:8423;2026-12-02:10234)" }, 400);
  const d = await fetch(`${URL_}/rest/v1/schach_docs?user_id=eq.${uid}&path=eq.schritte%2Fsync&select=data`, { headers: H });
  const alt = d.ok ? await d.json() : [];
  const tage: Record<string, unknown> = (alt[0]?.data?.tage) || {};
  Object.assign(tage, neu);
  const keys = Object.keys(tage).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 800))) delete tage[k];
  const up = await fetch(`${URL_}/rest/v1/schach_docs?on_conflict=user_id,path`, {
    method: "POST", headers: { ...H, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ user_id: uid, path: "schritte/sync", data: { tage, zeit: new Date().toISOString() }, updated_at: new Date().toISOString() }),
  });
  if (!up.ok) return json({ ok: false, fehler: "Speichern fehlgeschlagen" }, 500);
  return json({ ok: true, tage: n });
});
