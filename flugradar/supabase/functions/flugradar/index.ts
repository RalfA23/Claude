// Flugradar: holt Flugzeuge rund um einen Punkt von freien ADS-B-Diensten (ohne Schlüssel)
// und reicht sie mit CORS an die Seite /flugradar/ weiter. Die Dienste selbst erlauben keine
// Browser-Abrufe. Keine Nutzerdaten, nur Koordinaten. Deploy: Supabase-Projekt Lesetraining,
// verify_jwt = false (öffentlich, Eingaben werden begrenzt, Antworten 4 s zwischengespeichert).
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
};
// r in Seemeilen, wie es die Dienste erwarten.
const SOURCES: [string, (la: string, lo: string, r: number) => string][] = [
  ["airplanes.live", (la, lo, r) => `https://api.airplanes.live/v2/point/${la}/${lo}/${r}`],
  ["adsb.lol", (la, lo, r) => `https://api.adsb.lol/v2/point/${la}/${lo}/${r}`],
  ["adsb.fi", (la, lo, r) => `https://opendata.adsb.fi/api/v2/lat/${la}/lon/${lo}/dist/${r}`],
];
const cache = new Map<string, { t: number; body: string }>();
const json = (body: string, status = 200, extra: Record<string, string> = {}) =>
  new Response(body, { status, headers: { ...CORS, "Content-Type": "application/json", ...extra } });

function num(v: unknown) { return typeof v === "number" && isFinite(v) ? v : null; }
function str(v: unknown) { return typeof v === "string" && v.trim() ? v.trim().slice(0, 40) : null; }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const u = new URL(req.url);
  const lat = Number(u.searchParams.get("lat"));
  const lon = Number(u.searchParams.get("lon"));
  let r = Number(u.searchParams.get("r") || 15);
  if (!u.searchParams.get("lat") || !isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return json(JSON.stringify({ error: "lat/lon fehlen" }), 400);
  }
  r = Math.max(2, Math.min(100, Math.round(isFinite(r) ? r : 15)));
  const la = lat.toFixed(2), lo = lon.toFixed(2);
  const key = `${la},${lo},${r}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < 4000) return json(hit.body, 200, { "X-Cache": "hit" });
  let lastErr = "";
  for (const [name, url] of SOURCES) {
    try {
      const res = await fetch(url(la, lo, r), { headers: { "User-Agent": "lebensplattform-flugradar/1.0" }, signal: AbortSignal.timeout(6000) });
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
