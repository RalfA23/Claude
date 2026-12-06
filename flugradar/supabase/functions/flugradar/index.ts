// Flugradar: holt Flugzeuge rund um einen Punkt von freien ADS-B-Diensten (ohne Schlüssel)
// und reicht sie mit CORS an die Seite /flugradar/ weiter. Die Dienste selbst erlauben keine
// Browser-Abrufe. Keine Nutzerdaten, nur Koordinaten. Deploy: Supabase-Projekt Lesetraining,
// verify_jwt = false (öffentlich, Eingaben werden begrenzt, Antworten 4 s zwischengespeichert).
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
};
// Umkreis (lat, lon, r in Seemeilen) oder gezielte Suche (callsign, reg, hex), wie es die Dienste erwarten.
type Q = { mode: "point"; la: string; lo: string; r: number } | { mode: "callsign" | "reg" | "hex"; v: string };
const SOURCES: [string, (q: Q) => string][] = [
  ["airplanes.live", (q) => q.mode === "point" ? `https://api.airplanes.live/v2/point/${q.la}/${q.lo}/${q.r}` : `https://api.airplanes.live/v2/${q.mode}/${q.v}`],
  ["adsb.lol", (q) => q.mode === "point" ? `https://api.adsb.lol/v2/point/${q.la}/${q.lo}/${q.r}` : `https://api.adsb.lol/v2/${q.mode}/${q.v}`],
  ["adsb.fi", (q) => q.mode === "point" ? `https://opendata.adsb.fi/api/v2/lat/${q.la}/lon/${q.lo}/dist/${q.r}` : `https://opendata.adsb.fi/api/v2/${q.mode}/${q.v}`],
];
const cache = new Map<string, { t: number; body: string }>();
const json = (body: string, status = 200, extra: Record<string, string> = {}) =>
  new Response(body, { status, headers: { ...CORS, "Content-Type": "application/json", ...extra } });

function num(v: unknown) { return typeof v === "number" && isFinite(v) ? v : null; }
function str(v: unknown) { return typeof v === "string" && v.trim() ? v.trim().slice(0, 40) : null; }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const u = new URL(req.url);
  let q: Q; let key: string;
  const sp = u.searchParams;
  const find = (["callsign", "reg", "hex"] as const).find((m) => sp.get(m));
  if (find) {
    const v = (sp.get(find) || "").toUpperCase();
    if (!/^[A-Z0-9-]{2,10}$/.test(v)) return json(JSON.stringify({ error: "Suchbegriff ungültig" }), 400);
    q = { mode: find, v }; key = `${find}:${v}`;
  } else {
    const lat = Number(sp.get("lat"));
    const lon = Number(sp.get("lon"));
    let r = Number(sp.get("r") || 15);
    if (!sp.get("lat") || !isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
      return json(JSON.stringify({ error: "lat/lon fehlen" }), 400);
    }
    r = Math.max(2, Math.min(100, Math.round(isFinite(r) ? r : 15)));
    q = { mode: "point", la: lat.toFixed(2), lo: lon.toFixed(2), r }; key = `${q.la},${q.lo},${r}`;
  }
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < 4000) return json(hit.body, 200, { "X-Cache": "hit" });
  let lastErr = "";
  for (const [name, url] of SOURCES) {
    try {
      const res = await fetch(url(q), { headers: { "User-Agent": "lebensplattform-flugradar/1.0" }, signal: AbortSignal.timeout(6000) });
      if (!res.ok) { lastErr = `${name}: HTTP ${res.status}`; continue; }
      const j = await res.json();
      const list = ((j.ac || j.aircraft || []) as Record<string, unknown>[]).map((a) => ({
        hex: str(a.hex), flight: str(a.flight), reg: str(a.r), type: str(a.t), desc: str(a.desc), cat: str(a.category),
        lat: num(a.lat), lon: num(a.lon), ground: a.alt_baro === "ground", alt: a.alt_baro === "ground" ? 0 : num(a.alt_baro) ?? num(a.alt_geom),
        gs: num(a.gs), trk: num(a.track) ?? num(a.true_heading) ?? num(a.mag_heading), vs: num(a.baro_rate) ?? num(a.geom_rate),
        squawk: str(a.squawk), seen: num(a.seen_pos) ?? num(a.seen),
      })).filter((a) => a.lat != null && a.lon != null);
      const body = JSON.stringify({ src: name, now: Date.now(), ac: list });
      if (cache.size > 300) cache.clear();
      cache.set(key, { t: Date.now(), body });
      return json(body);
    } catch (e) { lastErr = `${name}: ${(e as Error).message}`; }
  }
  return json(JSON.stringify({ error: "Keine Flugdaten erreichbar", detail: lastErr }), 502);
});
