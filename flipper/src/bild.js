/* Orbit 9 als Blender-Bild: feste Kamera, gerenderter Hintergrund, Rampen als eigene Ebene,
   Kugel, Flipper, Ziele, Lichter und Roboter werden live darübergezeichnet.
   Gleiche Schnittstelle wie r3d.js: create(canvas, game, theme, opts) -> {resize, render, project, dispose}. */
(function (root) {
  "use strict";
  var F = root.Flipper;
  // Kamera aus Blender (tisch.py, cam.json): Welt (Blender-Einheiten) -> Bild 720x1280
  var CAM = {"w": 720, "h": 1280, "f": 853.3333333333333, "inv": [[1.0, -0.0, 0.0, -0.0], [-0.0, 0.6226238012313843, 0.7825213074684143, -1.4800043106079102], [0.0, -0.7825213074684143, 0.6226238012313843, -11.117250442504883]]};
  var IW = CAM.w, IH = CAM.h, TAU = Math.PI * 2;
  // Roboter-Ausschnitte im Bild (x0, y0, Breite, Höhe) und Bildfolgen
  var ROB = [{x: 170, y: 490, w: 110, h: 190}, {x: 460, y: 490, w: 110, h: 190}];
  var CROP = {y0: 100, y1: 1250}; // sichtbarer Bildausschnitt
  var RAMP_H = [0.38, 0.55];
  var TARGET_COL = {drop: ["#2fe6ff", "#0a5a70"], standup: ["#ff3fd8", "#6a0f58"]};

  function proj(x, y, z) { // Welt des Spiels (x, y, Höhe) -> Bildpunkt (720x1280)
    var X = (x - 300) * 0.01, Y = (550 - y) * 0.01, Z = (z || 0) * 0.01, m = CAM.inv;
    var xc = m[0][0] * X + m[0][1] * Y + m[0][2] * Z + m[0][3], yc = m[1][0] * X + m[1][1] * Y + m[1][2] * Z + m[1][3], zc = m[2][0] * X + m[2][1] * Y + m[2][2] * Z + m[2][3];
    var d = -zc; return {x: IW / 2 + CAM.f * xc / d, y: IH / 2 - CAM.f * yc / d, d: d};
  }
  function img(src) { var i = new Image(); i.src = src; return i; }

  function create(canvas, game, theme, opts) {
    var c = canvas.getContext("2d"), T = {failed: !canvas.getContext}, w = game.w, def = game.def, g = game;
    var A = {bg: img("art/orbit9-bg.jpg"), ramps: img("art/orbit9-rampen.webp"), r0: img("art/orbit9-r0.webp"), r1: img("art/orbit9-r1.webp")};
    A.bg.onerror = A.ramps.onerror = function () { T.failed = true; };
    var dpr = Math.min(2, root.devicePixelRatio || 1), cw = 360, ch = 640, top = 0, vh = 600, sc = 0.5, ox = 0, oy = 0;
    var rob = [{anim: "idle", t: 0, hit: 0}, {anim: "idle", t: 0, hit: 0}], cool = 0;
    T.cw = cw; T.top = 0; T.vh = vh;

    T.resize = function (w_, h_, topPx) {
      cw = w_; ch = h_; top = topPx; vh = Math.max(50, ch - top);
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); canvas.style.width = cw + "px"; canvas.style.height = ch + "px";
      var ih = CROP.y1 - CROP.y0; sc = Math.min(cw / IW, vh / ih); ox = (cw - IW * sc) / 2; oy = top + (vh - ih * sc) / 2 - CROP.y0 * sc;
      T.cw = cw; T.top = top; T.vh = vh;
    };
    T.project = function (x, y, z) { var p = proj(x, y, z); return {x: ox + p.x * sc, y: oy + p.y * sc}; };
    T.dispose = function () {};

    function P(x, y, z) { return proj(x, y, z); } // Bild-Pixel
    function glow(x, y, z, r, col, a) { // additiver Lichtfleck
      var p = P(x, y, z), rr = r * CAM.f / p.d * 0.01, gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr);
      gr.addColorStop(0, col.replace("A", a)); gr.addColorStop(1, col.replace("A", 0)); c.fillStyle = gr; c.fillRect(p.x - rr, p.y - rr, rr * 2, rr * 2);
    }
    function poly(pts, fill, stroke, lw) {
      c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); }); c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
    }
    function capsule(f, z) { // Umriss des Flippers bei Höhe z als Bildpunkte
      var a = f.ang, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, pts = [], i, n = 7;
      var tipx = f.px + ca * f.len, tipy = f.py + sa * f.len;
      for (i = 0; i <= n; i++) { var t = -Math.PI / 2 + Math.PI * i / n; pts.push(P(tipx + (ca * Math.cos(t) + nx * Math.sin(t)) * f.r1, tipy + (sa * Math.cos(t) + ny * Math.sin(t)) * f.r1, z)); }
      for (i = 0; i <= n; i++) { var t2 = Math.PI / 2 + Math.PI * i / n; pts.push(P(f.px + (ca * Math.cos(t2) + nx * Math.sin(t2)) * f.r0, f.py + (sa * Math.cos(t2) + ny * Math.sin(t2)) * f.r0, z)); }
      return pts;
    }
    function ball(b, z, onRamp) {
      var p = P(b.x, b.y, z + 4), q = P(b.x + F.R, b.y, z + 4), r = Math.max(7, Math.hypot(q.x - p.x, q.y - p.y) * 1.8);
      var s = P(b.x, b.y, onRamp ? 0 : 0); // Schatten auf dem Feld
      c.save();
      c.fillStyle = "rgba(0,0,0,.45)"; c.beginPath(); c.ellipse(s.x + r * (onRamp ? 0.7 : 0.25), s.y + r * (onRamp ? 0.3 : 0.1), r * 0.95, r * 0.5, 0, 0, TAU); c.fill();
      c.shadowColor = "rgba(60,220,255,1)"; c.shadowBlur = r * 1.6;
      var gr = c.createRadialGradient(p.x - r * 0.35, p.y - r * 0.4, r * 0.05, p.x, p.y, r);
      gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.28, "#e4ebf5"); gr.addColorStop(0.6, "#8895a8"); gr.addColorStop(0.86, "#2a2f4a"); gr.addColorStop(1, "#59678a");
      c.fillStyle = gr; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill(); c.shadowBlur = 0;
      c.save(); c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.clip();
      c.fillStyle = "rgba(255,120,220,.35)"; c.beginPath(); c.ellipse(p.x + r * 0.2, p.y + r * 0.6, r * 0.8, r * 0.34, 0, 0, TAU); c.fill();
      c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.ellipse(p.x - r * 0.32, p.y - r * 0.46, r * 0.3, r * 0.17, -0.6, 0, TAU); c.fill();
      c.restore(); c.strokeStyle = "rgba(10,12,30,.7)"; c.lineWidth = Math.max(1, r * 0.12); c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.stroke();
      c.restore();
    }
    function sprite(k) {
      var o = rob[k], im = A["r" + k], R = ROB[k];
      if (!im.complete || !im.naturalWidth) return;
      var n = o.anim === "hit" ? 9 : 8, fi = o.anim === "hit" ? Math.min(8, Math.floor(o.t * 14)) : Math.floor(o.t * 6) % 8, col = (o.anim === "hit" ? 8 : 0) + fi;
      c.drawImage(im, col * R.w, 0, R.w, R.h, R.x, R.y, R.w, R.h);
    }
    function heightOnRamp(b) {
      var rp = b.ramp, r = rp.r, k = 1; while (k < r.cum.length - 1 && r.cum[k] < rp.s) k++;
      var u = (k - 1) + (rp.s - r.cum[k - 1]) / ((r.cum[k] - r.cum[k - 1]) || 1), H = RAMP_H[r.i] || 0.4;
      return (0.06 + H * Math.sin(Math.min(1, u / 3) * Math.PI / 2)) * 100 + F.R;
    }

    T.render = function (dt, t, g, extra) {
      extra = extra || {};
      var sh = extra.shake || 0, blink = Math.floor(t * 5) % 2 === 0, fl = extra.flash || 0;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = "#04030c"; c.fillRect(0, 0, cw, ch); c.beginPath(); c.rect(0, top, cw, vh); c.clip();
      c.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * (ox + (sh ? (Math.random() - 0.5) * sh * 0.6 : 0)), dpr * (oy + (sh ? (Math.random() - 0.5) * sh * 0.6 : 0)));
      c.imageSmoothingQuality = "high";
      if (A.bg.complete && A.bg.naturalWidth) c.drawImage(A.bg, 0, 0, IW, IH);
      // Roboter: Wackeln bei Treffern
      cool -= dt;
      var hot = fl > 0.25 || w.circs.some(function (o) { return o.tag === "bumper" && o.flash > 0.2; }) || w.ramps.some(function (r) { return r.flash > 0.4; });
      if (hot && cool <= 0) { var kk = (g.balls[0] && g.balls[0].x > 300) ? 1 : 0; rob[kk].anim = "hit"; rob[kk].t = 0; cool = 0.9; if (Math.random() < 0.5) { rob[1 - kk].anim = "hit"; rob[1 - kk].t = 0; } }
      rob.forEach(function (o) { o.t += dt; if (o.anim === "hit" && o.t > 9 / 14) { o.anim = "idle"; o.t = 0; } });
      c.globalCompositeOperation = "lighter";
      // Bumper, Schleudern: Aufleuchten bei Treffern
      w.circs.forEach(function (o) { if (o.tag === "bumper" && o.flash > 0) glow(o.x, o.y, 22, o.r * 3.2, "rgba(120,230,255,A)", Math.min(1, o.flash / 0.15)); });
      w.segs.forEach(function (s) { if (s.tag === "sling" && s.flash > 0) glow((s.ax + s.bx) / 2, (s.ay + s.by) / 2, 8, 70, "rgba(255,120,230,A)", Math.min(1, s.flash / 0.12)); });
      // Einsätze: Spurlichter und Bonuslichter
      var L = def.lanes;
      L.xs.forEach(function (x, i) {
        var on = g.lanesLit[i] || (i === g.skillLane && g.waiting() && blink);
        glow(x, L.y1 + 24, 3, on ? 36 : 22, on ? "rgba(255,240,170,A)" : "rgba(90,70,200,A)", on ? 0.95 : 0.25);
      });
      for (var i = 2; i <= 6; i++) { var on2 = g.bonusX >= i; glow(200 + (i - 2) * 40, 800, 3, on2 ? 30 : 18, on2 ? "rgba(60,255,170,A)" : "rgba(70,60,180,A)", on2 ? 0.9 : 0.22); }
      var mt = extra.missionTarget; if (mt && blink) glow(mt.x, mt.y, 8, 70, "rgba(255,230,80,A)", 0.9);
      if (w.saucer && w.saucer.flash > 0) glow(w.saucer.x, w.saucer.y, 10, 90, "rgba(255,200,80,A)", Math.min(1, w.saucer.flash));
      if (fl > 0) { c.fillStyle = "rgba(160,90,255," + Math.min(0.35, fl * 0.5) + ")"; c.fillRect(0, 0, IW, IH); }
      c.globalCompositeOperation = "source-over";
      // Ziele: fahren ein und aus
      w.segs.forEach(function (s) {
        if (s.tag !== "drop" && s.tag !== "standup") return;
        var up = s.tag === "drop" ? s.on : true, lit = s.tag === "standup" ? g.standups[s.i] : s.on, h = up ? (s.tag === "drop" ? 28 : 16) : 3;
        var dx = s.bx - s.ax, dy = s.by - s.ay, L2 = Math.hypot(dx, dy) || 1, ux = dx / L2, uy = dy / L2, nx = -uy * 4.5, ny = ux * 4.5;
        var cols = TARGET_COL[s.tag], hot2 = s.flash > 0;
        var a0 = P(s.ax + nx, s.ay + ny, 0), a1 = P(s.bx + nx, s.by + ny, 0), a2 = P(s.bx + nx, s.by + ny, h), a3 = P(s.ax + nx, s.ay + ny, h);
        poly([a0, a1, a2, a3], cols[1], null);
        var b0 = P(s.ax - nx, s.ay - ny, h), b1 = P(s.bx - nx, s.by - ny, h);
        poly([a3, a2, b1, b0], hot2 ? "#fff" : (lit ? cols[0] : cols[1]), "rgba(255,255,255,.5)", 1.2);
        if (hot2 || lit) { c.globalCompositeOperation = "lighter"; glow((s.ax + s.bx) / 2, (s.ay + s.by) / 2, h, 36, hot2 ? "rgba(255,255,255,A)" : "rgba(" + (s.tag === "drop" ? "60,230,255" : "255,70,220") + ",A)", hot2 ? 0.9 : 0.4); c.globalCompositeOperation = "source-over"; }
      });
      // Wandernde Scheibe (UFO)
      if (w.mover) {
        var m = w.mover, p0 = P(m.x, m.y, 20), rr = 24 * CAM.f / p0.d * 0.01 * 1.1, pg = P(m.x, m.y, 0);
        c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.ellipse(pg.x + 6, pg.y + 4, rr * 1.1, rr * 0.45, 0, 0, TAU); c.fill();
        var ug = c.createLinearGradient(0, p0.y - rr * 0.5, 0, p0.y + rr * 0.5); ug.addColorStop(0, "#e7eefa"); ug.addColorStop(0.5, "#7c8aa6"); ug.addColorStop(1, "#2a3148");
        c.fillStyle = ug; c.beginPath(); c.ellipse(p0.x, p0.y, rr, rr * 0.38, 0, 0, TAU); c.fill();
        c.fillStyle = m.flash > 0 ? "#fff" : "#3dffb4"; c.beginPath(); c.ellipse(p0.x, p0.y - rr * 0.25, rr * 0.45, rr * 0.3, 0, Math.PI, TAU); c.fill();
        for (var li = 0; li < 6; li++) { var ang = t * 2 + li * TAU / 6; c.fillStyle = (Math.floor(t * 8) + li) % 2 ? "#ffd84a" : "#7a4e12"; c.beginPath(); c.arc(p0.x + Math.cos(ang) * rr * 0.8, p0.y + Math.sin(ang) * rr * 0.28 + rr * 0.06, Math.max(1.5, rr * 0.07), 0, TAU); c.fill(); }
        c.globalCompositeOperation = "lighter"; glow(m.x, m.y, 20, 60, "rgba(80,255,190,A)", 0.35 + (m.flash > 0 ? 0.5 : 0)); c.globalCompositeOperation = "source-over";
      }
      // Kugeln und Flipper (Rampenkugeln kommen über die Rampenebene)
      g.balls.forEach(function (b) { if (!b.ramp) ball(b, F.R, false); });
      w.flippers.forEach(function (f) {
        var lo = capsule(f, 2), hi = capsule(f, 13), n = lo.length, i2;
        for (i2 = 0; i2 < n; i2++) { var j = (i2 + 1) % n; poly([lo[i2], lo[j], hi[j], hi[i2]], i2 % 2 ? "#aeb6cc" : "#7f89a6", null); }
        var g2 = c.createLinearGradient(P(f.px, f.py, 13).x, P(f.px, f.py, 13).y, P(f.px + Math.cos(f.ang) * f.len, f.py + Math.sin(f.ang) * f.len, 13).x, P(f.px + Math.cos(f.ang) * f.len, f.py + Math.sin(f.ang) * f.len, 13).y);
        g2.addColorStop(0, "#ffffff"); g2.addColorStop(1, "#c4cbe0"); poly(hi, g2, "rgba(40,50,90,.8)", 1.5);
        var pv = P(f.px, f.py, 14), pr = Math.hypot(P(f.px + 9, f.py, 14).x - pv.x, P(f.px + 9, f.py, 14).y - pv.y);
        c.fillStyle = "#16e0ff"; c.beginPath(); c.arc(pv.x, pv.y, pr, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(pv.x - pr * 0.3, pv.y - pr * 0.3, pr * 0.35, 0, TAU); c.fill();
      });
      // Roboter vor der Rampenebene? Sie stehen am Rand; Rampen laufen davor
      sprite(0); sprite(1);
      if (A.ramps.complete && A.ramps.naturalWidth) c.drawImage(A.ramps, 0, 0, IW, IH);
      c.globalCompositeOperation = "lighter";
      w.ramps.forEach(function (r) { if (r.flash > 0) { var pt = r.path[Math.floor(r.path.length / 2)]; glow(pt[0], pt[1], 50, 110, "rgba(255,120,230,A)", Math.min(1, r.flash)); } });
      c.globalCompositeOperation = "source-over";
      g.balls.forEach(function (b) { if (b.ramp) ball(b, heightOnRamp(b), true); });
      if (/[?&]debug\b/.test(location.search)) {
        c.lineWidth = 1.5; c.strokeStyle = "#ff2a2a";
        w.circs.forEach(function (o) { var p = P(o.x, o.y, 0), q = P(o.x + o.r, o.y, 0); c.beginPath(); c.arc(p.x, p.y, Math.hypot(q.x - p.x, q.y - p.y), 0, TAU); c.stroke(); });
        c.strokeStyle = "#2aff2a"; w.segs.forEach(function (s) { if (s.hidden) return; var a = P(s.ax, s.ay, 0), b = P(s.bx, s.by, 0); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); });
        w.ramps.forEach(function (r) { c.strokeStyle = "#ffff2a"; c.beginPath(); r.path.forEach(function (q, i) { var p = P(q[0], q[1], 40); if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); }); c.stroke(); });
      }
      // Punktestand auf der Anzeigetafel im Rückteil
      // Mitte der Tafel in Blender (0, 5.8, 5.75): x = 300, y = 550 - 580 = -30, z = 575
      var pc = proj(300, -30, 575), pe = proj(300 + 200, -30, 575), pw = Math.abs(pe.x - pc.x);
      c.save(); c.textAlign = "center"; c.textBaseline = "middle"; c.font = "700 " + Math.round(pw * 0.2) + "px " + (theme.font || "monospace");
      c.shadowColor = "rgba(255,120,20,.9)"; c.shadowBlur = 14; c.fillStyle = "#ffb060"; c.fillText(String(Math.round(g.score || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, " "), pc.x, pc.y);
      c.restore();
    };
    return T;
  }
  root.FlipperBild = {create: create, project: proj};
})(typeof window !== "undefined" ? window : globalThis);
