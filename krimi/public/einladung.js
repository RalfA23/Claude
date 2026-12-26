// Offene Krimi-Einladungen anzeigen: im Portal, auf der Spiele-Seite und im Krimi selbst.
// Hängt nicht an den Freigaben: Wer eingeladen ist, sieht die Einladung und kommt in den Raum, sonst ändert sich für das Konto nichts.
(function () {
  "use strict";
  // sb: angemeldeter Supabase-Client, box: Ort für die Karten, href: Weg zum Krimi, ausser: Raum, in dem man schon ist
  window.krimiEinladungen = async function (sb, uid, box, href, ausser) {
    if (!sb || !uid || !box) return;
    var seit = new Date(Date.now() - 14 * 864e5).toISOString();
    var r = await sb.from("krimi_einladungen").select("raum,von_name").eq("an", uid).eq("status", "offen").gt("created_at", seit).order("created_at", { ascending: false });
    box.replaceChildren();
    if (r.error || !r.data) return;
    r.data.forEach(function (e) {
      if (e.raum === ausser) return;
      var c = document.createElement("div"); c.className = "krimi-einladung";
      c.style.cssText = "background:#232738;color:#f1efe8;border:1px solid #e8c46a;border-radius:14px;padding:12px 14px;margin:10px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font:16px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";
      var t = document.createElement("span"); t.style.cssText = "flex:1 1 200px"; t.textContent = "🕵️ " + e.von_name + " lädt dich zum Krimi ein.";
      var a = document.createElement("a"); a.href = href + "#raum=" + e.raum; a.textContent = "Mitermitteln";
      a.style.cssText = "background:#e8c46a;color:#2a2110;font-weight:700;border-radius:10px;padding:8px 14px;text-decoration:none";
      var n = document.createElement("button"); n.type = "button"; n.textContent = "Ablehnen";
      n.style.cssText = "background:none;color:#c9ccda;border:1px solid #4a5078;border-radius:10px;padding:8px 12px;font:inherit;cursor:pointer";
      n.onclick = async function () { n.disabled = true; var x = await sb.rpc("krimi_antwort", { raum_code: e.raum, ja: false }); if (x.error) n.disabled = false; else c.remove(); };
      c.append(t, a, n); box.appendChild(c);
    });
  };
})();
