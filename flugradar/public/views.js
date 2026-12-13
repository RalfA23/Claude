// Flugradar: die Ansichten neben der LED-Tafel. Jede Ansicht zeichnet das gerade gewählte Flugzeug oder die Flugzeuge in der Nähe.
// Läuft nach dem Hauptskript in index.html, das als window.FR die Daten und Hilfen bereitstellt.
(function () {
  "use strict";
  var FR = window.FR;
  if (!FR) return;
  var $ = FR.$, S = FR.S, F = FR.fmt;
  var NS = "http://www.w3.org/2000/svg";

  // ---------- Hilfen ----------
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rad(d) { return d * Math.PI / 180; }
  function num(n, d) { return F.num(n, d || 0); }
  function sel() { var list = FR.list(); return {list: list, a: FR.current(list)}; }
  function cs(a) { return a.cs || a.reg || (a.hex || "").toUpperCase(); }
  function altM(a) { return a.ground ? 0 : a.alt == null ? null : Math.max(0, a.alt * 0.3048); }
  function status(a) {
    if (a.ground) return "am Boden";
    if (a.vs != null && a.vs > 300) return "Steigflug";
    if (a.vs != null && a.vs < -300) return "Sinkflug";
    return "Reiseflug";
  }
  function mkCanvas(p) {
    var c = h("canvas", "vcv"); p.appendChild(c);
    var o = {c: c, w: 0, h: 0, dpr: 1, g: c.getContext("2d")};
    o.fit = function () {
      var r = p.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(10, Math.round(r.width)), hh = Math.max(10, Math.round(r.height));
      if (c.width !== Math.round(w * d) || c.height !== Math.round(hh * d)) { c.width = Math.round(w * d); c.height = Math.round(hh * d); }
      c.style.width = w + "px"; c.style.height = hh + "px"; o.w = w; o.h = hh; o.dpr = d; o.g.setTransform(d, 0, 0, d, 0, 0);
    };
    o.fit();
    return o;
  }
  function rr(g, x, y, w, hh, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  // ---------- Maße häufiger Typen (Länge m, Spannweite m, Bauart) ----------
  // Bauart: j2 Zweistrahler, j4 Viermotorig, tp Turboprop mit zwei Motoren, p1 Kolbenmotor vorn, bj Geschäftsjet, he Hubschrauber
  var DIMS = {
    A318: [31.4, 34.1, "j2"], A319: [33.8, 34.1, "j2"], A19N: [33.8, 35.8, "j2"], A320: [37.6, 34.1, "j2"], A20N: [37.6, 35.8, "j2"], A321: [44.5, 34.1, "j2"], A21N: [44.5, 35.8, "j2"],
    A306: [54.1, 44.8, "j2"], A310: [46.7, 43.9, "j2"], A332: [58.8, 60.3, "j2"], A333: [63.7, 60.3, "j2"], A339: [63.7, 64.0, "j2"], A343: [63.7, 60.3, "j4"], A346: [75.4, 63.5, "j4"],
    A359: [66.8, 64.8, "j2"], A35K: [73.8, 64.8, "j2"], A388: [72.7, 79.8, "j4"], BCS1: [35.0, 35.1, "j2"], BCS3: [38.7, 35.1, "j2"],
    B712: [37.8, 28.4, "j2"], B733: [33.4, 28.9, "j2"], B734: [36.5, 28.9, "j2"], B735: [31.0, 28.9, "j2"], B736: [31.2, 35.8, "j2"], B737: [33.6, 35.8, "j2"], B738: [39.5, 35.8, "j2"], B739: [42.1, 35.8, "j2"],
    B37M: [35.6, 35.9, "j2"], B38M: [39.5, 35.9, "j2"], B39M: [42.2, 35.9, "j2"], B3XM: [43.8, 35.9, "j2"], B744: [70.7, 64.4, "j4"], B748: [76.3, 68.4, "j4"], B752: [47.3, 38.0, "j2"], B753: [54.4, 38.0, "j2"],
    B762: [48.5, 47.6, "j2"], B763: [54.9, 47.6, "j2"], B764: [61.4, 51.9, "j2"], B772: [63.7, 60.9, "j2"], B77L: [63.7, 64.8, "j2"], B77W: [73.9, 64.8, "j2"], B788: [56.7, 60.1, "j2"], B789: [62.8, 60.1, "j2"], B78X: [68.3, 60.1, "j2"],
    E170: [29.9, 26.0, "j2"], E175: [31.7, 26.0, "j2"], E75L: [31.7, 26.0, "j2"], E75S: [31.7, 26.0, "j2"], E190: [36.2, 28.7, "j2"], E195: [38.7, 28.7, "j2"], E290: [36.2, 33.7, "j2"], E295: [41.5, 33.7, "j2"],
    CRJ2: [26.8, 21.2, "j2"], CRJ7: [32.5, 23.2, "j2"], CRJ9: [36.4, 24.9, "j2"], CRJX: [39.1, 26.2, "j2"], F70: [30.9, 28.1, "j2"], F100: [35.5, 28.1, "j2"], RJ85: [28.6, 26.3, "j4"],
    DH8D: [32.8, 28.4, "tp"], DH8C: [25.7, 27.4, "tp"], AT72: [27.2, 27.1, "tp"], AT75: [27.2, 27.1, "tp"], AT76: [27.2, 27.1, "tp"], AT45: [22.7, 24.6, "tp"], AT46: [22.7, 24.6, "tp"], SF34: [19.7, 21.4, "tp"], SB20: [27.3, 24.8, "tp"],
    A400: [45.1, 42.4, "tp"], C130: [29.8, 40.4, "tp"],
    C25A: [14.5, 14.3, "bj"], C25B: [16.3, 15.9, "bj"], C56X: [15.8, 17.2, "bj"], C68A: [19.0, 22.0, "bj"], C700: [24.1, 21.6, "bj"], CL35: [20.9, 19.6, "bj"], CL60: [20.9, 19.6, "bj"],
    GLEX: [30.3, 28.7, "bj"], GL5T: [29.5, 28.7, "bj"], GL7T: [33.9, 31.7, "bj"], GLF5: [29.4, 28.5, "bj"], GLF6: [30.4, 30.4, "bj"], LJ45: [17.7, 14.5, "bj"], PC24: [16.8, 17.0, "bj"],
    PC12: [14.4, 16.3, "p1"], C172: [8.3, 11.0, "p1"], C152: [7.3, 10.2, "p1"], C182: [8.8, 11.0, "p1"], P28A: [7.2, 10.8, "p1"], DA40: [8.1, 11.9, "p1"], DA42: [8.6, 13.6, "tp"], SR22: [7.9, 11.7, "p1"],
    EC35: [10.2, 10.2, "he"], EC45: [13.0, 11.0, "he"], EC30: [10.7, 10.7, "he"], H160: [14.0, 12.0, "he"], A139: [16.7, 13.8, "he"], A169: [14.7, 12.1, "he"], R44: [11.7, 10.1, "he"], R22: [8.8, 7.7, "he"], B06: [12.1, 10.2, "he"], NH90: [19.6, 16.3, "he"]
  };
  var CATDIM = {A1: [8.5, 11, "p1"], A2: [20, 22, "j2"], A3: [38, 35, "j2"], A4: [48, 38, "j2"], A5: [64, 62, "j2"], A6: [18, 14, "bj"], A7: [12, 10.5, "he"]};
  function dims(a) {
    var t = a.type || (a.info && a.info.icaoType) || "";
    if (DIMS[t]) return {L: DIMS[t][0], B: DIMS[t][1], k: DIMS[t][2], est: false};
    var c = CATDIM[a.cat] || CATDIM.A3;
    return {L: c[0], B: c[1], k: c[2], est: true};
  }

  // ---------- Lackierung (eigene Seitenansicht in den Farben der Airline) ----------
  function liveryColors(a) {
    var icao = (a.op && a.op.icao) || (a.cs && /^[A-Z]{3}\d/.test(a.cs) ? a.cs.slice(0, 3) : null);
    var b = icao && FR.BRAND[icao];
    var tail = b ? b[0] : icao ? FR.hashColor(icao) : "#2a5f86";
    var stripe = b ? b[1] : "#d8e6ef";
    return {tail: tail, stripe: stripe};
  }
  function drawLivery(c, a) {
    var g = c.getContext("2d"), W = c.width, H = c.height, k = Math.min(W / 100, H / 40);
    g.clearRect(0, 0, W, H); g.save(); g.translate((W - 100 * k) / 2, (H - 40 * k) / 2); g.scale(k, k);
    var L = liveryColors(a);
    if (a.heli) {
      g.fillStyle = L.tail; rr(g, 8, 16, 52, 9, 4.5); g.fill(); g.fillStyle = "#eee"; g.beginPath(); g.ellipse(34, 20, 30, 10, 0, 0, 7); g.fill();
      g.fillStyle = L.tail; g.fillRect(58, 19, 36, 3); g.fillRect(90, 12, 3, 12);
      g.fillStyle = "#6a8ea6"; g.beginPath(); g.ellipse(18, 18, 8, 5, 0, 0, 7); g.fill();
      g.strokeStyle = "#aab"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(2, 7); g.lineTo(70, 7); g.moveTo(34, 7); g.lineTo(34, 11); g.stroke();
      g.restore(); return;
    }
    g.fillStyle = L.tail; g.beginPath(); g.moveTo(8, 18); g.lineTo(3, 3); g.lineTo(15, 3); g.lineTo(27, 18); g.closePath(); g.fill();
    g.fillStyle = "#f3f4f2"; g.beginPath(); g.moveTo(8, 18); g.quadraticCurveTo(4, 24, 8, 27); g.lineTo(82, 27); g.quadraticCurveTo(98, 26, 98, 21); g.quadraticCurveTo(96, 16, 80, 15); g.lineTo(14, 15); g.closePath(); g.fill();
    g.save(); g.clip();
    g.fillStyle = L.stripe; g.fillRect(0, 21, 100, 2.4); g.fillStyle = L.tail; g.fillRect(0, 24, 100, 4); g.restore();
    g.fillStyle = "#9bb0bd"; for (var x = 26; x < 86; x += 3.6) { g.beginPath(); g.arc(x, 19, 0.9, 0, 7); g.fill(); }
    g.fillStyle = "#3d5666"; g.beginPath(); g.moveTo(90, 17.5); g.lineTo(95, 18.5); g.lineTo(94, 20); g.lineTo(89, 19.5); g.closePath(); g.fill();
    g.fillStyle = "#b7bec3"; g.beginPath(); g.moveTo(48, 25); g.lineTo(66, 25); g.lineTo(46, 38); g.lineTo(38, 38); g.closePath(); g.fill();
    g.fillStyle = "#8d979d"; rr(g, 49, 28, 13, 6, 3); g.fill();
    g.restore();
  }
  function liveryCanvas(a, cls) { var c = h("canvas", cls || "livery"); c.width = 400; c.height = 160; drawLivery(c, a); return c; }
  function logoImg(a, cls) {
    var o = FR.opOf(a); if (!o) return null;
    var im = FR.logoFor(o, function () { FR.redrawAll(); });
    if (!im) return null;
    var i = h("img", cls || "lgo"); i.src = im.src; i.alt = ""; return i;
  }
  function statCells(a) {
    return [["Höhe", F.alt(a)], ["Tempo", F.speed(a)], ["Kurs", a.trk == null ? "–" : Math.round(a.trk) + "° " + F.dir(a.trk)], ["Steigrate", F.vrate(a)]];
  }
  function fpl(a) { return (a.route && a.route.from && a.route.to) ? [a.route.from, a.route.to] : null; }
  function emptyMsg(p, s) {
    p.replaceChildren(); var d = h("div", "vempty"); d.appendChild(h("div", "big", "✈")); d.appendChild(h("div", "", "Gerade kein Flugzeug im Umkreis von " + S.radius + " km.")); d.appendChild(h("div", "dim", "Vergrößere den Umkreis oder warte einen Moment.")); p.appendChild(d);
  }

  // ---------- Ansicht: Fallblatt ----------
  var FLAPCH = " ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ0123456789.-:°/→,+%";
  function flapText(t) {
    t = String(t == null ? "" : t).toUpperCase().replace(/[–—]/g, "-");
    var o = "";
    Array.from(t).forEach(function (ch) {
      if (FLAPCH.indexOf(ch) >= 0) { o += ch; return; }
      var b = ch.normalize ? ch.normalize("NFD").replace(/[̀-ͯ]/g, "") : ch;
      o += FLAPCH.indexOf(b) >= 0 ? b : " ";
    });
    return o;
  }
  function viewFlap() {
    var COLSN = 20, ROWN = 6, cells = [], board, tgt = [], last = 0;
    return {
      mount: function (p) {
        p.classList.add("pflap"); board = h("div", "flap"); p.appendChild(board);
        for (var r = 0; r < ROWN; r++) { var row = h("div", "flaprow"); for (var c = 0; c < COLSN; c++) { var cell = h("div", "fl"); var sp = h("span", "", " "); cell.appendChild(sp); row.appendChild(cell); cells.push({el: cell, sp: sp, cur: 0, tgt: 0}); } board.appendChild(row); }
        board.appendChild(h("div", "flapfoot", "Fallblatt-Tafel"));
      },
      update: function (s) {
        var a = s.a, L;
        if (!a) L = ["Kein Flugzeug", "im Umkreis", S.radius + " km", "", "", ""];
        else {
          var r = fpl(a);
          L = [F.airline(a), r ? r[0] + " → " + r[1] : F.route(a), F.type(a), "Höhe " + F.alt(a), "Tempo " + F.speed(a), "Kurs " + (a.trk == null ? "-" : Math.round(a.trk) + "°") + " " + num(a.dist, a.dist < 10 ? 1 : 0) + "km " + F.dir(a.dir)];
        }
        var k = 0;
        L.forEach(function (line) {
          var t = flapText(line).slice(0, COLSN); while (t.length < COLSN) t += " ";
          for (var c = 0; c < COLSN; c++, k++) cells[k].tgt = FLAPCH.indexOf(t[c]);
        });
      },
      frame: function (t) {
        if (t - last < 38) return; last = t;
        cells.forEach(function (c) {
          if (c.cur === c.tgt) return;
          c.cur = (c.cur + 1) % FLAPCH.length; c.sp.textContent = FLAPCH[c.cur];
          c.el.classList.remove("f"); void c.el.offsetWidth; c.el.classList.add("f");
        });
      }
    };
  }

  // ---------- Ansicht: Plakat ----------
  function viewPoster() {
    var p0, box;
    return {
      mount: function (p) { p0 = p; p.classList.add("pposter"); },
      update: function (s) {
        var a = s.a, p = p0; p.replaceChildren();
        if (!a) return emptyMsg(p);
        var col = liveryColors(a), r = fpl(a);
        box = h("div", "poster"); box.style.setProperty("--pc", col.tail); box.style.setProperty("--ps", col.stripe);
        var top = h("div", "ptop"); var lg = logoImg(a, "lgo big"); if (lg) top.appendChild(lg); top.appendChild(h("div", "pair", F.airline(a))); top.appendChild(h("div", "pcs", cs(a))); box.appendChild(top);
        var route = h("div", "proute");
        if (r) { route.appendChild(h("span", "code", r[0])); route.appendChild(h("span", "arrow", "→")); route.appendChild(h("span", "code", r[1])); }
        else route.appendChild(h("span", "code", cs(a)));
        box.appendChild(route);
        if (r) box.appendChild(h("div", "pcity", (a.route.fromCity || a.route.fromName || "") + "  ·  " + (a.route.toCity || a.route.toName || "")));
        box.appendChild(liveryCanvas(a, "livery plak"));
        box.appendChild(h("div", "ptype", F.type(a) + (a.reg ? "  ·  " + a.reg : "")));
        var g = h("div", "pstats"); statCells(a).forEach(function (c) { var d = h("div", "pst"); d.appendChild(h("div", "k", c[0])); d.appendChild(h("div", "v", c[1])); g.appendChild(d); }); box.appendChild(g);
        box.appendChild(h("div", "pfoot", num(a.dist, a.dist < 10 ? 1 : 0) + " km " + F.dir(a.dir) + " von " + S.name));
        p.appendChild(box);
        box.addEventListener("click", FR.next);
      }
    };
  }

  // ---------- Ansicht: Radar ----------
  function viewRadar() {
    var cv, last = {list: [], a: null}, seen = {};
    function geo() { var R = Math.min(cv.w, cv.h) / 2 - 26; return {cx: cv.w / 2, cy: cv.h / 2, R: R, k: R / Math.max(1, S.radius)}; }
    function pos(f, G) { var t = rad(f.dir); return [G.cx + f.dist * G.k * Math.sin(t), G.cy - f.dist * G.k * Math.cos(t)]; }
    return {
      mount: function (p) {
        cv = mkCanvas(p);
        cv.c.addEventListener("click", function (e) {
          var r = cv.c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, G = geo(), best = null, bd = 34;
          last.list.forEach(function (f) { var q = pos(f, G), d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = f; } });
          if (best) FR.pin(FR.pinnedHex() === best.hex ? null : best.hex);
        });
      },
      resize: function () { cv.fit(); },
      update: function (s) { last = s; },
      frame: function (t) {
        var g = cv.g, G = geo(), W = cv.w, H = cv.h, sw = (t / 4200) % 1 * Math.PI * 2;
        g.clearRect(0, 0, W, H);
        var bg = g.createRadialGradient(G.cx, G.cy, 0, G.cx, G.cy, G.R); bg.addColorStop(0, "#0b2a1c"); bg.addColorStop(1, "#04100a");
        g.fillStyle = bg; g.beginPath(); g.arc(G.cx, G.cy, G.R, 0, 7); g.fill();
        g.strokeStyle = "rgba(80,255,150,.28)"; g.lineWidth = 1; g.fillStyle = "rgba(120,255,170,.55)"; g.font = "11px ui-monospace, Menlo, monospace"; g.textAlign = "left";
        for (var i = 1; i <= 3; i++) { g.beginPath(); g.arc(G.cx, G.cy, G.R * i / 3, 0, 7); g.stroke(); g.fillText(num(S.radius * i / 3, S.radius * i / 3 < 10 ? 1 : 0) + " km", G.cx + 4, G.cy - G.R * i / 3 + 12); }
        g.beginPath(); for (var d = 0; d < 360; d += 45) { var tt = rad(d); g.moveTo(G.cx, G.cy); g.lineTo(G.cx + G.R * Math.sin(tt), G.cy - G.R * Math.cos(tt)); } g.stroke();
        g.textAlign = "center"; g.fillStyle = "rgba(160,255,200,.8)"; g.font = "bold 12px system-ui, sans-serif";
        [["N", 0], ["O", 90], ["S", 180], ["W", 270]].forEach(function (c) { g.fillText(c[0], G.cx + (G.R + 13) * Math.sin(rad(c[1])), G.cy - (G.R + 13) * Math.cos(rad(c[1])) + 4); });
        // Radarstrahl mit Nachleuchten
        for (var j = 0; j < 36; j++) { var a0 = sw - j * 0.035; g.fillStyle = "rgba(60,255,140," + (0.16 * (1 - j / 36)).toFixed(3) + ")"; g.beginPath(); g.moveTo(G.cx, G.cy); g.arc(G.cx, G.cy, G.R, a0 - Math.PI / 2 - 0.035, a0 - Math.PI / 2); g.closePath(); g.fill(); }
        g.strokeStyle = "rgba(120,255,170,.9)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(G.cx, G.cy); g.lineTo(G.cx + G.R * Math.sin(sw), G.cy - G.R * Math.cos(sw)); g.stroke();
        // du
        g.fillStyle = "#fff"; g.beginPath(); g.arc(G.cx, G.cy, 3.5, 0, 7); g.fill();
        // Flugzeuge
        var pinnedHex = last.a && last.a.hex;
        last.list.forEach(function (f) {
          var q = pos(f, G), ang = Math.atan2(q[0] - G.cx, -(q[1] - G.cy)); var since = ((sw - ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          var al = 0.45 + 0.55 * Math.max(0, 1 - since / 4.5), on = f.hex === pinnedHex;
          if (f.gs && f.trk != null) { var len = f.gs * 1.852 / 60 * G.k, tr = rad(f.trk); g.strokeStyle = "rgba(160,255,200," + (al * 0.55).toFixed(2) + ")"; g.lineWidth = 1; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0] + len * Math.sin(tr), q[1] - len * Math.cos(tr)); g.stroke(); }
          g.save(); g.translate(q[0], q[1]); g.rotate(f.trk == null ? 0 : rad(f.trk));
          g.fillStyle = on ? "#ffe066" : "rgba(170,255,210," + al.toFixed(2) + ")"; g.beginPath(); g.moveTo(0, -8); g.lineTo(5.5, 7); g.lineTo(0, 4); g.lineTo(-5.5, 7); g.closePath(); g.fill(); g.restore();
          if (on) { g.strokeStyle = "#ffe066"; g.lineWidth = 1.5; g.beginPath(); g.arc(q[0], q[1], 14, 0, 7); g.stroke(); }
          g.fillStyle = on ? "#ffe066" : "rgba(190,255,215," + Math.max(.5, al).toFixed(2) + ")"; g.font = (on ? "bold " : "") + "11px ui-monospace, Menlo, monospace"; g.textAlign = "left";
          g.fillText(cs(f), q[0] + 10, q[1] - 6);
          if (on) { g.fillText(F.alt(f) + " · " + F.speed(f), q[0] + 10, q[1] + 7); }
        });
        // Auswahl-Info
        var a = last.a;
        if (a) {
          g.textAlign = "left"; g.fillStyle = "#ffe066"; g.font = "bold 14px system-ui, sans-serif"; g.fillText(cs(a) + " · " + F.airline(a), 14, 24);
          g.fillStyle = "rgba(190,255,215,.85)"; g.font = "12px system-ui, sans-serif"; g.fillText(F.type(a) + " · " + (fpl(a) ? fpl(a)[0] + "→" + fpl(a)[1] : "Route unbekannt"), 14, 42);
        }
        g.textAlign = "right"; g.fillStyle = "rgba(160,255,200,.6)"; g.font = "11px system-ui, sans-serif"; g.fillText(last.list.length + " Flugzeuge · tippe auf eins zum Fixieren", W - 12, H - 10);
      }
    };
  }

  // ---------- Ansicht: Zwei Flugzeuge ----------
  function viewDuo() {
    var p0;
    function card(a) {
      var c = h("div", "dcard"), col = liveryColors(a); c.style.setProperty("--pc", col.tail);
      var top = h("div", "dtop"); var lg = logoImg(a, "lgo"); if (lg) top.appendChild(lg); top.appendChild(h("div", "dair", F.airline(a))); top.appendChild(h("div", "dcs", cs(a))); c.appendChild(top);
      var r = fpl(a); c.appendChild(h("div", "droute", r ? r[0] + " → " + r[1] : F.route(a)));
      c.appendChild(liveryCanvas(a, "livery"));
      c.appendChild(h("div", "dtype", F.type(a)));
      var g = h("div", "dstats"); statCells(a).forEach(function (x) { var d = h("div", "pst"); d.appendChild(h("div", "k", x[0])); d.appendChild(h("div", "v", x[1])); g.appendChild(d); }); c.appendChild(g);
      c.appendChild(h("div", "dfoot", num(a.dist, a.dist < 10 ? 1 : 0) + " km " + F.dir(a.dir)));
      c.addEventListener("click", function () { FR.pin(FR.pinnedHex() === a.hex ? null : a.hex); });
      return c;
    }
    return {
      mount: function (p) { p0 = p; p.classList.add("pduo"); },
      update: function (s) {
        var p = p0; p.replaceChildren(); if (!s.list.length) return emptyMsg(p);
        var i = Math.max(0, s.list.findIndex(function (f) { return s.a && f.hex === s.a.hex; })), n = s.list.length;
        var w = h("div", "duo"); w.appendChild(card(s.list[i]));
        if (n > 1) w.appendChild(card(s.list[(i + 1) % n]));
        else w.appendChild(h("div", "dcard none", "Nur ein Flugzeug in der Nähe."));
        p.appendChild(w);
      }
    };
  }

  // ---------- Ansicht: Flugsuche ----------
  var trackState = {q: null, timer: 0, miss: 0, mode: null, val: null};
  function stopTrack() { clearTimeout(trackState.timer); trackState.timer = 0; trackState.q = null; FR.setTracked(null); chip(); }
  function fetchTrack(mode, val) {
    return fetch(FR.PROXY + "?" + mode + "=" + encodeURIComponent(val)).then(function (r) { return r.json(); }).then(function (j) {
      var ac = (j && j.ac || []).filter(function (x) { return x.lat != null; });
      return ac[0] || null;
    });
  }
  function resolveCandidates(q) {
    q = q.trim().toUpperCase().replace(/\s+/g, "");
    var c = [];
    if (/^[0-9A-F]{6}$/.test(q)) c.push(["hex", q]);
    if (/^[A-Z0-9]{1,2}-?[A-Z0-9]{2,5}$/.test(q) && /-/.test(q)) c.push(["reg", q]);
    if (/^N\d/.test(q)) c.push(["reg", q]);
    if (/^[A-Z]{3}\d{1,4}[A-Z]{0,2}$/.test(q)) c.push(["callsign", q]);
    if (/^[A-Z0-9]{2}\d{1,4}[A-Z]?$/.test(q) && !/^[A-Z]{3}/.test(q)) {
      return fetch(FR.ADSBDB + "callsign/" + encodeURIComponent(q)).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        var fr = j && j.response && j.response.flightroute; if (fr && fr.callsign_icao) c.unshift(["callsign", fr.callsign_icao]); c.push(["callsign", q]); return c;
      }).catch(function () { c.push(["callsign", q]); return c; });
    }
    if (!c.length) c.push(["reg", q], ["callsign", q]);
    return Promise.resolve(c);
  }
  function startTrack(mode, val, a) {
    clearTimeout(trackState.timer); trackState.mode = mode; trackState.val = val; trackState.miss = 0; trackState.q = val;
    FR.setTracked(a); if (a.flight) FR.lookup(a.flight.replace(/\s+/g, "").toUpperCase()); if (a.hex) FR.lookupAircraft(a.hex);
    chip();
    (function tick() {
      trackState.timer = setTimeout(function () {
        if (!trackState.q) return;
        fetchTrack(mode, val).then(function (n) {
          if (!trackState.q) return;
          if (n) { trackState.miss = 0; FR.setTracked(n); } else if (++trackState.miss >= 6) { stopTrack(); return; }
          tick();
        }).catch(function () { if (trackState.q) tick(); });
      }, 10000);
    })();
  }
  // Flughäfen für die Abflugsuche: IATA, Name, Breite, Länge
  var AIRPORTS = [["SIN","Singapur Changi",1.3644,103.9915],["HAM","Hamburg",53.6304,9.9882],["FRA","Frankfurt",50.0379,8.5622],["MUC","München",48.3538,11.7861],["BER","Berlin",52.3667,13.5033],["DUS","Düsseldorf",51.2895,6.7668],["CGN","Köln/Bonn",50.8659,7.1427],["STR","Stuttgart",48.6899,9.2220],["HAJ","Hannover",52.4611,9.6850],["LHR","London Heathrow",51.4700,-0.4543],["LGW","London Gatwick",51.1537,-0.1821],["CDG","Paris Charles de Gaulle",49.0097,2.5479],["AMS","Amsterdam",52.3105,4.7683],["MAD","Madrid",40.4983,-3.5676],["BCN","Barcelona",41.2974,2.0833],["FCO","Rom Fiumicino",41.8003,12.2389],["ZRH","Zürich",47.4647,8.5492],["VIE","Wien",48.1103,16.5697],["CPH","Kopenhagen",55.6180,12.6560],["IST","Istanbul",41.2753,28.7519],["DXB","Dubai",25.2532,55.3657],["DOH","Doha",25.2731,51.6081],["AUH","Abu Dhabi",24.4330,54.6511],["JFK","New York JFK",40.6413,-73.7781],["EWR","Newark",40.6895,-74.1745],["LAX","Los Angeles",33.9416,-118.4085],["SFO","San Francisco",37.6213,-122.3790],["ORD","Chicago O'Hare",41.9742,-87.9073],["ATL","Atlanta",33.6407,-84.4277],["MIA","Miami",25.7959,-80.2870],["YYZ","Toronto",43.6777,-79.6248],["HND","Tokio Haneda",35.5494,139.7798],["NRT","Tokio Narita",35.7720,140.3929],["ICN","Seoul Incheon",37.4602,126.4407],["PEK","Peking",40.0799,116.5975],["PVG","Shanghai Pudong",31.1443,121.8083],["HKG","Hongkong",22.3080,113.9185],["BKK","Bangkok",13.6900,100.7501],["KUL","Kuala Lumpur",2.7456,101.7099],["CGK","Jakarta",-6.1256,106.6559],["DPS","Bali Denpasar",-8.7482,115.1672],["MNL","Manila",14.5086,121.0194],["DEL","Delhi",28.5562,77.1000],["BOM","Mumbai",19.0896,72.8656],["SYD","Sydney",-33.9399,151.1753],["MEL","Melbourne",-37.6690,144.8410],["AKL","Auckland",-37.0082,174.7850],["JNB","Johannesburg",-26.1392,28.2460],["CPT","Kapstadt",-33.9715,18.6021],["CAI","Kairo",30.1219,31.4056],["GRU","São Paulo",-23.4356,-46.4731],["MEX","Mexiko-Stadt",19.4363,-99.0721],["PMI","Palma de Mallorca",39.5517,2.7388],["LIS","Lissabon",38.7742,-9.1342],["ATH","Athen",37.9364,23.9445],["WAW","Warschau",52.1657,20.9671],["OSL","Oslo",60.1976,11.1004],["ARN","Stockholm Arlanda",59.6498,17.9238],["HEL","Helsinki",60.3172,24.9633],["DUB","Dublin",53.4264,-6.2499]];
  function findAirport(q) {
    q = q.trim().replace(/^(ab|von|abflug|abflüge|airport|flughafen)\s+/i, "").toUpperCase();
    if (!q) return null;
    for (var i = 0; i < AIRPORTS.length; i++) if (AIRPORTS[i][0] === q) return AIRPORTS[i];
    if (q.length < 3) return null;
    for (var j = 0; j < AIRPORTS.length; j++) if (AIRPORTS[j][1].toUpperCase().indexOf(q) === 0) return AIRPORTS[j];
    return null;
  }
  // Flugzeuge, die gerade am Flughafen starten: am Boden oder tief und steigend, im Umkreis von 12 Seemeilen.
  function departuresAt(ap) {
    return fetch(FR.PROXY + "?lat=" + ap[2] + "&lon=" + ap[3] + "&r=12").then(function (r) { return r.json(); }).then(function (j) {
      var out = (j && j.ac || []).filter(function (a) { return a.flight && (a.ground || ((a.alt || 0) < 8000 && (a.vs || 0) > 300)); });
      out.sort(function (x, y) { return (y.ground ? 1 : 0) - (x.ground ? 1 : 0) || (x.alt || 0) - (y.alt || 0); });
      return out.slice(0, 15);
    });
  }
  function viewSearch() {
    var input, msg, res;
    function go() {
      var q = input.value.trim(); if (!q) return;
      msg.textContent = "Suche …"; msg.className = "smsg";
      var ap = /^[A-Za-z]{3}$/.test(q) || /^(ab|von|abflug|abflüge|airport|flughafen)\s/i.test(q) ? findAirport(q) : null;
      if (ap) return showDepartures(ap);
      resolveCandidates(q).then(function (cands) {
        var i = 0;
        (function nextTry() {
          if (i >= cands.length) { msg.textContent = "Nichts gefunden. Das Flugzeug muss gerade in der Luft sein und senden."; msg.className = "smsg warn"; return; }
          var c = cands[i++];
          fetchTrack(c[0], c[1]).then(function (a) {
            if (!a) return nextTry();
            msg.textContent = "Gefunden. Alle Ansichten zeigen jetzt dieses Flugzeug.";
            startTrack(c[0], c[1], a); res.replaceChildren(); showResult(a);
          }).catch(function () { msg.textContent = "Suche gerade nicht erreichbar."; msg.className = "smsg warn"; });
        })();
      });
    }
    function showDepartures(ap) {
      departuresAt(ap).then(function (list) {
        res.replaceChildren();
        if (!list.length) { msg.textContent = "Gerade startet nichts in " + ap[1] + " (" + ap[0] + ")."; msg.className = "smsg warn"; return; }
        msg.textContent = list.length + " Flugzeuge starten oder rollen gerade in " + ap[1] + ". Tippe eines an, um es zu verfolgen."; msg.className = "smsg";
        list.forEach(function (a) {
          var cs0 = a.flight.replace(/\s+/g, "").toUpperCase(); FR.lookup(cs0);
          var d = h("div", "sres"); d.style.cursor = "pointer";
          var head = h("div", "sh", cs0 + (a.type ? " · " + a.type : "")); d.appendChild(head);
          d.appendChild(h("div", "dim", (a.ground ? "am Boden" : "steigt, " + Math.round((a.alt || 0) * 0.3048) + " m") + (a.gs ? " · " + Math.round(a.gs * 1.852) + " km/h" : "")));
          setTimeout(function () { var e = FR.enrich(a); if (e.route && e.route.to) head.textContent = cs0 + " → " + e.route.to + (e.route.from ? " (ab " + e.route.from + ")" : ""); }, 2500);
          d.addEventListener("click", function () { startTrack("callsign", cs0, a); res.replaceChildren(); showResult(a); msg.textContent = "Gefunden. Alle Ansichten zeigen jetzt dieses Flugzeug."; });
          res.appendChild(d);
        });
      }).catch(function () { msg.textContent = "Abflugsuche gerade nicht erreichbar."; msg.className = "smsg warn"; });
    }
    function showResult(a) {
      var e = FR.enrich(a); res.replaceChildren();
      var d = h("div", "sres"); d.appendChild(h("div", "sh", cs(e) + " · " + F.airline(e))); d.appendChild(h("div", "", F.type(e) + (e.route && e.route.from ? " · " + e.route.from + " → " + e.route.to : "")));
      d.appendChild(h("div", "dim", F.alt(e) + " · " + F.speed(e) + " · " + num(e.dist) + " km von " + S.name));
      var row = h("div", "srow"); var b1 = h("button", "primary", "🗺 Auf der Karte"); b1.addEventListener("click", function () { FR.setView("karte"); });
      var b2 = h("button", "", "Verfolgung beenden"); b2.addEventListener("click", function () { stopTrack(); res.replaceChildren(); msg.textContent = "Verfolgung beendet."; });
      row.appendChild(b1); row.appendChild(b2); d.appendChild(row); res.appendChild(d);
    }
    return {
      mount: function (p) {
        p.classList.add("psearch"); var w = h("div", "search");
        w.appendChild(h("h2", "", "Flug verfolgen"));
        w.appendChild(h("p", "dim", "Gib eine Flugnummer (LH400, DLH400) oder ein Kennzeichen (D-AIBD) ein, auch wenn das Flugzeug weit weg ist. Oder einen Flughafencode wie SIN oder HAM: dann siehst du, was dort gerade startet."));
        var row = h("div", "srow"); input = h("input"); input.type = "text"; input.placeholder = "LH400, D-AIBD oder SIN"; input.autocapitalize = "characters"; input.autocomplete = "off"; input.spellcheck = false;
        var b = h("button", "primary", "Suchen"); b.addEventListener("click", go); input.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
        row.appendChild(input); row.appendChild(b); w.appendChild(row);
        msg = h("div", "smsg", trackState.q ? "Verfolge " + trackState.q : ""); w.appendChild(msg); res = h("div", ""); w.appendChild(res);
        p.appendChild(w);
        if (FR.tracked()) showResult(FR.tracked());
      },
      update: function () { if (FR.tracked() && res && res.firstChild) { /* Anzeige bleibt */ } }
    };
  }
  function chip() {
    var t = $("tabs"), c = $("trackchip");
    if (!FR.tracked()) { if (c) c.remove(); return; }
    if (!c) { c = h("button", "chip"); c.id = "trackchip"; c.addEventListener("click", function () { stopTrack(); }); t.appendChild(c); }
    var a = FR.tracked(); c.textContent = "✕ Verfolge " + ((a.flight || a.reg || a.hex || "").trim());
  }

  // ---------- Ansicht: Anzeigetafel ----------
  function viewBoard() {
    var p0;
    return {
      mount: function (p) { p0 = p; p.classList.add("pboard"); },
      update: function (s) {
        var p = p0; p.replaceChildren();
        var b = h("div", "board"); b.appendChild(h("div", "bt", "FLÜGE IN DER LUFT · " + S.name.toUpperCase()));
        var head = h("div", "br bh"); ["Flug", "Airline", "Route", "Typ", "Höhe", "Status"].forEach(function (x) { head.appendChild(h("span", "", x)); }); b.appendChild(head);
        s.list.slice(0, 16).forEach(function (a) {
          var r = h("div", "br" + (s.a && s.a.hex === a.hex ? " on" : "")); var st = status(a);
          [cs(a), F.airline(a), fpl(a) ? fpl(a)[0] + " → " + fpl(a)[1] : "–", F.type(a), F.alt(a), st].forEach(function (x, i) { var sp = h("span", i === 5 ? "st " + st.replace(/\s/g, "") : "", x); r.appendChild(sp); });
          r.addEventListener("click", function () { FR.pin(FR.pinnedHex() === a.hex ? null : a.hex); }); b.appendChild(r);
        });
        if (!s.list.length) b.appendChild(h("div", "br", "Gerade kein Flugzeug im Umkreis"));
        b.appendChild(h("div", "bf", "Zeigt Flugzeuge, die jetzt in deiner Nähe fliegen, keinen Flugplan eines Flughafens."));
        p.appendChild(b);
      }
    };
  }

  // ---------- Ansicht: Karte ----------
  var tiles = {};
  function tileImg(z, x, y, cb) {
    var n = Math.pow(2, z); x = ((x % n) + n) % n; if (y < 0 || y >= n) return null;
    var key = z + "/" + x + "/" + y, t = tiles[key];
    if (t) return t.ok ? t.img : null;
    var img = new Image(); t = tiles[key] = {img: img, ok: false};
    img.onload = function () { t.ok = true; cb && cb(); }; img.onerror = function () { t.bad = true; };
    img.src = "https://" + "abcd"[(x + y) % 4] + ".basemaps.cartocdn.com/dark_nolabels/" + z + "/" + x + "/" + y + ".png";
    return null;
  }
  function mx(lon, z) { return (lon + 180) / 360 * Math.pow(2, z) * 256; }
  function my(lat, z) { var s = Math.sin(rad(clamp(lat, -85, 85))); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * Math.pow(2, z) * 256; }
  function gcPoints(la1, lo1, la2, lo2, n) {
    var p1 = rad(la1), l1 = rad(lo1), p2 = rad(la2), l2 = rad(lo2);
    var d = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((p2 - p1) / 2), 2) + Math.cos(p1) * Math.cos(p2) * Math.pow(Math.sin((l2 - l1) / 2), 2)));
    var out = [];
    if (d < 1e-6) return [[la1, lo1], [la2, lo2]];
    for (var i = 0; i <= n; i++) {
      var f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
      var x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2), y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2), zz = A * Math.sin(p1) + B * Math.sin(p2);
      out.push([Math.atan2(zz, Math.sqrt(x * x + y * y)) * 180 / Math.PI, Math.atan2(y, x) * 180 / Math.PI]);
    }
    return out;
  }
  function planeShape(g, trk, size, col) {
    g.save(); g.rotate(rad(trk || 0)); g.fillStyle = col; g.beginPath();
    g.moveTo(0, -size); g.lineTo(size * 0.2, -size * 0.35); g.lineTo(size * 0.95, size * 0.15); g.lineTo(size * 0.95, size * 0.4); g.lineTo(size * 0.2, size * 0.15); g.lineTo(size * 0.18, size * 0.75); g.lineTo(size * 0.45, size * 0.95); g.lineTo(size * 0.45, size * 1.08); g.lineTo(0, size * 0.95); g.lineTo(-size * 0.45, size * 1.08); g.lineTo(-size * 0.45, size * 0.95); g.lineTo(-size * 0.18, size * 0.75); g.lineTo(-size * 0.2, size * 0.15); g.lineTo(-size * 0.95, size * 0.4); g.lineTo(-size * 0.95, size * 0.15); g.lineTo(-size * 0.2, -size * 0.35); g.closePath(); g.fill(); g.restore();
  }
  function viewMap() {
    var cv, last = {list: [], a: null};
    function draw() {
      var g = cv.g, W = cv.w, H = cv.h, a = last.a, r = a && a.route && a.route.fromLat != null && a.route.toLat != null ? a.route : null;
      var pts = r ? [[r.fromLat, r.fromLon], [r.toLat, r.toLon], [a.lat, a.lon]] : [];
      if (!r) { var dl = S.radius / 111, dn = S.radius / (111 * Math.cos(rad(S.lat))); pts = [[S.lat - dl, S.lon - dn], [S.lat + dl, S.lon + dn]]; if (a) pts.push([a.lat, a.lon]); }
      var minLa = 90, maxLa = -90, minLo = 180, maxLo = -180; pts.forEach(function (q) { minLa = Math.min(minLa, q[0]); maxLa = Math.max(maxLa, q[0]); minLo = Math.min(minLo, q[1]); maxLo = Math.max(maxLo, q[1]); });
      var z = 11; for (; z > 2; z--) { if (mx(maxLo, z) - mx(minLo, z) <= W * 0.74 && my(minLa, z) - my(maxLa, z) <= H * 0.64) break; }
      var cx = (mx(minLo, z) + mx(maxLo, z)) / 2, cy = (my(minLa, z) + my(maxLa, z)) / 2, ox = cx - W / 2, oy = cy - H / 2;
      g.fillStyle = "#0c1014"; g.fillRect(0, 0, W, H);
      for (var tx = Math.floor(ox / 256); tx <= Math.floor((ox + W) / 256); tx++) for (var ty = Math.floor(oy / 256); ty <= Math.floor((oy + H) / 256); ty++) {
        var im = tileImg(z, tx, ty, draw); if (im) g.drawImage(im, tx * 256 - ox, ty * 256 - oy, 256, 256);
      }
      g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, 0, W, H);
      function P(la, lo) { return [mx(lo, z) - ox, my(la, z) - oy]; }
      function dot(q, col, label, sub, right) {
        g.fillStyle = col; g.beginPath(); g.arc(q[0], q[1], 6, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke();
        g.fillStyle = "#fff"; g.font = "bold 15px system-ui, sans-serif"; g.textAlign = right ? "right" : "left"; g.fillText(label, q[0] + (right ? -12 : 12), q[1] - 2);
        if (sub) { g.fillStyle = "rgba(255,255,255,.75)"; g.font = "12px system-ui, sans-serif"; g.fillText(sub, q[0] + (right ? -12 : 12), q[1] + 14); }
      }
      var info = "";
      if (r) {
        var arc = gcPoints(r.fromLat, r.fromLon, r.toLat, r.toLon, 80), k = 0, bd = 1e9;
        arc.forEach(function (q, i) { var d = FR.dist(q[0], q[1], a.lat, a.lon); if (d < bd) { bd = d; k = i; } });
        function path(from, to) { g.beginPath(); var prev = null; for (var i = from; i <= to; i++) { var q = P(arc[i][0], arc[i][1]); if (prev && Math.abs(q[0] - prev[0]) > W) g.moveTo(q[0], q[1]); else if (i === from) g.moveTo(q[0], q[1]); else g.lineTo(q[0], q[1]); prev = q; } g.stroke(); }
        g.lineWidth = 2.5; g.setLineDash([7, 7]); g.strokeStyle = "rgba(255,255,255,.55)"; path(0, arc.length - 1); g.setLineDash([]);
        g.lineWidth = 3.5; g.strokeStyle = "#5fd3ff"; path(0, k);
        var pa = P(r.fromLat, r.fromLon), pb = P(r.toLat, r.toLon);
        dot(pa, "#3aa66b", r.from, r.fromCity, pa[0] > pb[0]); dot(pb, "#e36a5a", r.to, r.toCity, pb[0] > pa[0]);
        var rest = FR.dist(a.lat, a.lon, r.toLat, r.toLon); info = "noch " + num(rest) + " km" + (a.gs ? " · ca. " + num(Math.round(rest / (a.gs * 1.852) * 60)) + " Min." : "");
      } else {
        var me = P(S.lat, S.lon); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1.5; g.setLineDash([5, 6]); g.beginPath(); g.arc(me[0], me[1], Math.abs(P(S.lat + S.radius / 111, S.lon)[1] - me[1]), 0, 7); g.stroke(); g.setLineDash([]);
        dot(me, "#fff", "Du", S.name);
        last.list.forEach(function (f) { if (a && f.hex === a.hex) return; var q = P(f.lat, f.lon); g.save(); g.translate(q[0], q[1]); planeShape(g, f.trk, 8, "rgba(255,255,255,.75)"); g.restore(); g.fillStyle = "rgba(255,255,255,.75)"; g.font = "11px ui-monospace, monospace"; g.textAlign = "left"; g.fillText(cs(f), q[0] + 11, q[1] + 4); });
        info = a ? "Keine Route bekannt, zeige die Umgebung" : "";
      }
      if (a) { var q = P(a.lat, a.lon); g.save(); g.translate(q[0], q[1]); g.shadowColor = "rgba(0,0,0,.8)"; g.shadowBlur = 6; planeShape(g, a.trk, 13, "#ffe066"); g.restore(); g.fillStyle = "#ffe066"; g.font = "bold 13px ui-monospace, monospace"; g.textAlign = "left"; g.fillText(cs(a), q[0] + 17, q[1] - 6); }
      if (a) { g.fillStyle = "rgba(8,10,12,.78)"; rr(g, 10, 10, Math.min(W - 20, 330), 54, 8); g.fill(); g.fillStyle = "#fff"; g.textAlign = "left"; g.font = "bold 14px system-ui, sans-serif"; g.fillText(cs(a) + " · " + F.airline(a), 20, 30); g.fillStyle = "rgba(255,255,255,.75)"; g.font = "12px system-ui, sans-serif"; g.fillText(F.type(a) + " · " + F.alt(a) + " · " + F.speed(a), 20, 47); if (info) { g.fillText(info, 20, 61 - 1 + 0); } }
      g.fillStyle = "rgba(255,255,255,.55)"; g.font = "10px system-ui, sans-serif"; g.textAlign = "right"; g.fillText("© OpenStreetMap-Mitwirkende © CARTO", W - 8, H - 8);
    }
    return {
      mount: function (p) { cv = mkCanvas(p); },
      resize: function () { cv.fit(); draw(); },
      update: function (s) { last = s; draw(); }
    };
  }

  // ---------- Ansicht: Höhenprofil ----------
  function viewProfile() {
    var cv, last = {list: [], a: null}, maxA = 4000;
    function geo() { var W = cv.w, H = cv.h; return {l: 54, r: W - 18, t: 44, b: H - 38}; }
    function P(f, G, mA) { return [G.l + clamp(f.dist / S.radius, 0, 1) * (G.r - G.l), G.b - clamp((altM(f) || 0) / mA, 0, 1) * (G.b - G.t)]; }
    function draw() {
      var g = cv.g, W = cv.w, H = cv.h, G = geo(), a = last.a;
      var top = 3000; last.list.forEach(function (f) { top = Math.max(top, altM(f) || 0); }); var mA = Math.ceil(top * 1.1 / 1000) * 1000; maxA = mA;
      g.fillStyle = "#0b1118"; g.fillRect(0, 0, W, H);
      var sky = g.createLinearGradient(0, G.t, 0, G.b); sky.addColorStop(0, "#0f2236"); sky.addColorStop(1, "#1b3d57"); g.fillStyle = sky; g.fillRect(G.l, G.t, G.r - G.l, G.b - G.t);
      g.font = "11px ui-monospace, monospace"; g.textAlign = "right"; g.strokeStyle = "rgba(255,255,255,.1)"; g.fillStyle = "rgba(255,255,255,.55)";
      for (var v = 0; v <= mA; v += mA / 4) { var y = G.b - v / mA * (G.b - G.t); g.beginPath(); g.moveTo(G.l, y); g.lineTo(G.r, y); g.stroke(); g.fillText(S.units === "aviation" ? num(v / 0.3048 / 1000, 1) + "k ft" : num(v) + " m", G.l - 6, y + 4); }
      g.textAlign = "center"; for (var i = 0; i <= 4; i++) { var x = G.l + i / 4 * (G.r - G.l); g.beginPath(); g.moveTo(x, G.t); g.lineTo(x, G.b); g.stroke(); g.fillText(num(S.radius * i / 4, S.radius * i / 4 < 10 ? 1 : 0) + " km", x, G.b + 16); }
      g.fillStyle = "#2a3a28"; g.fillRect(G.l, G.b, G.r - G.l, 7);
      // 3°-Linie
      g.strokeStyle = "rgba(255,224,102,.55)"; g.setLineDash([6, 6]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(G.l, G.b); var dEnd = Math.min(S.radius, mA / 1000 / Math.tan(rad(3))); g.lineTo(G.l + dEnd / S.radius * (G.r - G.l), G.b - dEnd * 1000 * Math.tan(rad(3)) / mA * (G.b - G.t)); g.stroke(); g.setLineDash([]);
      g.fillStyle = "rgba(255,224,102,.8)"; g.textAlign = "left"; g.font = "11px system-ui, sans-serif"; g.fillText("3°-Anflug zu dir", G.l + 8, G.b - 10 - 4);
      g.fillStyle = "#fff"; g.beginPath(); g.arc(G.l, G.b, 5, 0, 7); g.fill(); g.textAlign = "left"; g.font = "bold 12px system-ui, sans-serif"; g.fillText("Du", G.l + 8, G.b + 22 - 0);
      g.fillStyle = "rgba(255,255,255,.8)"; g.font = "bold 14px system-ui, sans-serif"; g.fillText("Höhe über Entfernung zu dir", G.l, 24);
      last.list.forEach(function (f) {
        var q = P(f, G, mA), on = a && f.hex === a.hex, col = f.vs > 300 ? "#5be38c" : f.vs < -300 ? "#ff9a4d" : "#e8eef2";
        if (f.vs != null && !f.ground) { var L = clamp(f.vs / 60, -26, 26); g.strokeStyle = col; g.lineWidth = on ? 3 : 2; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0], q[1] - L); g.stroke(); }
        g.fillStyle = col; g.beginPath(); g.arc(q[0], q[1], on ? 7 : 5, 0, 7); g.fill(); if (on) { g.strokeStyle = "#ffe066"; g.lineWidth = 2; g.beginPath(); g.arc(q[0], q[1], 11, 0, 7); g.stroke(); }
        g.fillStyle = on ? "#ffe066" : "rgba(255,255,255,.8)"; g.font = (on ? "bold " : "") + "11px ui-monospace, monospace"; g.textAlign = "left"; g.fillText(cs(f), q[0] + 10, q[1] - 8);
        if (on) g.fillText(F.alt(f) + " · " + status(f), q[0] + 10, q[1] + 6);
      });
      g.textAlign = "right"; g.fillStyle = "rgba(255,255,255,.55)"; g.font = "11px system-ui, sans-serif"; g.fillText("grün steigt · orange sinkt · tippe zum Fixieren", W - 12, 24);
    }
    return {
      mount: function (p) {
        cv = mkCanvas(p);
        cv.c.addEventListener("click", function (e) {
          var r = cv.c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, G = geo(), best = null, bd = 36;
          last.list.forEach(function (f) { var q = P(f, G, maxA), d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = f; } });
          if (best) FR.pin(FR.pinnedHex() === best.hex ? null : best.hex);
        });
      },
      resize: function () { cv.fit(); draw(); },
      update: function (s) { last = s; draw(); }
    };
  }

  // ---------- Ansicht: Tower (Flugstreifen) ----------
  function viewTower() {
    var p0;
    return {
      mount: function (p) { p0 = p; p.classList.add("ptower"); },
      update: function (s) {
        var p = p0; p.replaceChildren(); var w = h("div", "tower");
        w.appendChild(h("div", "tt", "TOWER · " + S.name.toUpperCase() + " · " + s.list.length + " Flugzeuge"));
        s.list.slice(0, 14).forEach(function (a) {
          var st = status(a), strip = h("div", "strip " + st.replace(/\s/g, "") + (s.a && s.a.hex === a.hex ? " on" : ""));
          var cells = [["", cs(a), "cs"], ["Typ", a.type || "–"], ["Höhe", F.alt(a)], ["Tempo", F.speed(a)], ["Kurs", a.trk == null ? "–" : Math.round(a.trk) + "°"], ["Steig", (a.vs == null ? "–" : (a.vs > 300 ? "▲ " : a.vs < -300 ? "▼ " : "▬ ") + F.vrate(a))], ["Route", fpl(a) ? fpl(a)[0] + "-" + fpl(a)[1] : "–"], ["Squawk", a.squawk || "–"]];
          cells.forEach(function (c) { var d = h("div", "sc " + (c[2] || "")); if (c[0]) d.appendChild(h("small", "", c[0])); d.appendChild(h("b", "", c[1])); strip.appendChild(d); });
          strip.addEventListener("click", function () { FR.pin(FR.pinnedHex() === a.hex ? null : a.hex); }); w.appendChild(strip);
        });
        if (!s.list.length) w.appendChild(h("div", "strip", "Gerade kein Flugzeug im Umkreis"));
        p.appendChild(w);
      }
    };
  }

  // ---------- Ansicht: Cockpit ----------
  function viewCockpit() {
    var cv, last = {list: [], a: null}, disp = {spd: 0, alt: 0, hdg: 0, vs: 0}, hexNow = null;
    function gauge(g, cx, cy, r, o) {
      var st = 0.75 * Math.PI, sw = 1.5 * Math.PI, v = clamp((o.val - o.min) / (o.max - o.min), 0, 1);
      g.fillStyle = "#0d0f12"; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = "#3a4047"; g.lineWidth = 4; g.stroke();
      g.strokeStyle = "rgba(255,255,255,.75)"; g.fillStyle = "rgba(255,255,255,.85)"; g.font = Math.round(r * 0.1) + "px ui-monospace, monospace"; g.textAlign = "center";
      for (var i = 0; i <= o.ticks; i++) {
        var f = i / o.ticks, t = st + f * sw, big = i % o.sub === 0, r1 = r - (big ? r * 0.16 : r * 0.09);
        g.lineWidth = big ? 2.4 : 1.2; g.beginPath(); g.moveTo(cx + (r - 6) * Math.cos(t), cy + (r - 6) * Math.sin(t)); g.lineTo(cx + r1 * Math.cos(t), cy + r1 * Math.sin(t)); g.stroke();
        if (big) g.fillText(o.label(o.min + f * (o.max - o.min)), cx + (r1 - r * 0.12) * Math.cos(t), cy + (r1 - r * 0.12) * Math.sin(t) + r * 0.035);
      }
      g.fillStyle = "rgba(255,255,255,.55)"; g.font = Math.round(r * 0.11) + "px system-ui, sans-serif"; g.fillText(o.title, cx, cy - r * 0.32);
      g.fillStyle = "#ffe066"; g.font = "bold " + Math.round(r * 0.15) + "px ui-monospace, monospace"; g.fillText(o.read, cx, cy + r * 0.55);
      var ang = st + v * sw; g.save(); g.translate(cx, cy); g.rotate(ang); g.fillStyle = "#ff8a3d"; g.beginPath(); g.moveTo(r * 0.78, 0); g.lineTo(0, -r * 0.045); g.lineTo(-r * 0.15, 0); g.lineTo(0, r * 0.045); g.closePath(); g.fill(); g.restore();
      g.fillStyle = "#222"; g.beginPath(); g.arc(cx, cy, r * 0.06, 0, 7); g.fill();
    }
    function compass(g, cx, cy, r, hd, read) {
      g.fillStyle = "#0d0f12"; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = "#3a4047"; g.lineWidth = 4; g.stroke();
      g.save(); g.translate(cx, cy); g.rotate(-rad(hd)); g.fillStyle = "rgba(255,255,255,.85)"; g.strokeStyle = "rgba(255,255,255,.7)"; g.textAlign = "center"; g.font = "bold " + Math.round(r * 0.14) + "px system-ui, sans-serif";
      for (var d = 0; d < 360; d += 10) { var t = rad(d), big = d % 30 === 0; g.lineWidth = big ? 2 : 1; g.beginPath(); g.moveTo((r - 6) * Math.sin(t), -(r - 6) * Math.cos(t)); g.lineTo((r - (big ? r * 0.15 : r * 0.08)) * Math.sin(t), -(r - (big ? r * 0.15 : r * 0.08)) * Math.cos(t)); g.stroke();
        if (big) { var lab = {0: "N", 90: "O", 180: "S", 270: "W"}[d] || String(d / 10); g.save(); g.translate((r * 0.68) * Math.sin(t), -(r * 0.68) * Math.cos(t)); g.rotate(t); g.fillStyle = lab.length === 1 && isNaN(+lab) ? "#ffe066" : "rgba(255,255,255,.85)"; g.fillText(lab, 0, r * 0.05); g.restore(); } }
      g.restore(); g.fillStyle = "#ff8a3d"; g.save(); g.translate(cx, cy); planeShape(g, 0, r * 0.3, "#ff8a3d"); g.restore();
      g.fillStyle = "#ffe066"; g.beginPath(); g.moveTo(cx, cy - r - 2); g.lineTo(cx - 7, cy - r + 12); g.lineTo(cx + 7, cy - r + 12); g.closePath(); g.fill();
      g.fillStyle = "rgba(255,255,255,.55)"; g.font = Math.round(r * 0.11) + "px system-ui, sans-serif"; g.textAlign = "center"; g.fillText("Kurs", cx, cy - r * 0.42); g.fillStyle = "#ffe066"; g.font = "bold " + Math.round(r * 0.15) + "px ui-monospace, monospace"; g.fillText(read, cx, cy + r * 0.62);
    }
    function lerpAng(a, b, f) { var d = ((b - a + 540) % 360) - 180; return (a + d * f + 360) % 360; }
    return {
      mount: function (p) { cv = mkCanvas(p); },
      resize: function () { cv.fit(); },
      update: function (s) { last = s; },
      frame: function () {
        var g = cv.g, W = cv.w, H = cv.h, a = last.a; g.fillStyle = "#14171b"; g.fillRect(0, 0, W, H);
        var pg = g.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, "#1c2127"); pg.addColorStop(1, "#0c0e10"); g.fillStyle = pg; g.fillRect(0, 0, W, H);
        if (!a) { g.fillStyle = "rgba(255,255,255,.6)"; g.textAlign = "center"; g.font = "16px system-ui, sans-serif"; g.fillText("Gerade kein Flugzeug im Umkreis", W / 2, H / 2); return; }
        if (hexNow !== a.hex) { hexNow = a.hex; disp.spd = 0; disp.alt = 0; disp.vs = 0; }
        var av = S.units === "aviation", spd = a.gs == null ? 0 : av ? a.gs : a.gs * 1.852, al = a.alt == null ? 0 : Math.max(0, av ? a.alt / 1000 : a.alt * 0.3048 / 1000), vs = a.vs == null ? 0 : av ? a.vs / 1000 : a.vs * 0.00508;
        var f = 0.07; disp.spd += (spd - disp.spd) * f; disp.alt += (al - disp.alt) * f; disp.vs += (vs - disp.vs) * f; disp.hdg = lerpAng(disp.hdg, a.trk == null ? 0 : a.trk, 0.1);
        var wide = W / H > 1.5, cols = wide ? 4 : 2, rows = wide ? 1 : 2, r = Math.min(W / cols, (H - 70) / rows) * 0.46, y0 = 54 + (H - 54 - rows * r * 2.1) / 2;
        function C(i) { var c = i % cols, rw = Math.floor(i / cols); return [W / cols * (c + 0.5), y0 + r * 1.05 + rw * r * 2.1]; }
        var p0 = C(0), p1 = C(1), p2 = C(2), p3 = C(3);
        gauge(g, p0[0], p0[1], r, {min: 0, max: av ? 500 : 1000, val: disp.spd, ticks: 20, sub: 2, label: function (v) { return av ? Math.round(v) : Math.round(v / 10); }, title: av ? "Tempo (kn)" : "Tempo (km/h ×10)", read: F.speed(a)});
        gauge(g, p1[0], p1[1], r, {min: 0, max: av ? 45 : 14, val: disp.alt, ticks: 20, sub: 2, label: function (v) { return Math.round(v); }, title: av ? "Höhe (1000 ft)" : "Höhe (km)", read: F.alt(a)});
        compass(g, p2[0], p2[1], r, disp.hdg, a.trk == null ? "–" : Math.round(a.trk) + "°");
        // Steigrate: Nullpunkt links, Zeiger geht nach oben beim Steigen
        (function () {
          var cx = p3[0], cy = p3[1], rr2 = r, mx2 = av ? 3 : 15, v = clamp(disp.vs / mx2, -1, 1);
          g.fillStyle = "#0d0f12"; g.beginPath(); g.arc(cx, cy, rr2, 0, 7); g.fill(); g.strokeStyle = "#3a4047"; g.lineWidth = 4; g.stroke();
          g.fillStyle = "rgba(255,255,255,.85)"; g.strokeStyle = "rgba(255,255,255,.7)"; g.font = Math.round(rr2 * 0.1) + "px ui-monospace, monospace"; g.textAlign = "center";
          for (var i = -6; i <= 6; i++) { var t = Math.PI + i / 6 * 0.85 * Math.PI, big = i % 2 === 0; g.lineWidth = big ? 2.2 : 1.2; g.beginPath(); g.moveTo(cx + (rr2 - 6) * Math.cos(t), cy + (rr2 - 6) * Math.sin(t)); g.lineTo(cx + (rr2 - (big ? rr2 * 0.16 : rr2 * 0.09)) * Math.cos(t), cy + (rr2 - (big ? rr2 * 0.16 : rr2 * 0.09)) * Math.sin(t)); g.stroke(); if (big) g.fillText(String(Math.abs(i / 2 * mx2 / 3 * 1)), cx + (rr2 * 0.66) * Math.cos(t), cy + (rr2 * 0.66) * Math.sin(t) + rr2 * 0.035); }
          g.fillStyle = "rgba(255,255,255,.55)"; g.font = Math.round(rr2 * 0.11) + "px system-ui, sans-serif"; g.fillText(av ? "Steigrate (1000 ft/min)" : "Steigrate (m/s)", cx, cy - rr2 * 0.32); g.fillStyle = "#ffe066"; g.font = "bold " + Math.round(rr2 * 0.15) + "px ui-monospace, monospace"; g.fillText(F.vrate(a), cx, cy + rr2 * 0.55);
          g.save(); g.translate(cx, cy); g.rotate(Math.PI + v * 0.85 * Math.PI); g.fillStyle = "#ff8a3d"; g.beginPath(); g.moveTo(rr2 * 0.78, 0); g.lineTo(0, -rr2 * 0.045); g.lineTo(-rr2 * 0.15, 0); g.lineTo(0, rr2 * 0.045); g.closePath(); g.fill(); g.restore(); g.fillStyle = "#222"; g.beginPath(); g.arc(cx, cy, rr2 * 0.06, 0, 7); g.fill();
        })();
        g.fillStyle = "#fff"; g.textAlign = "left"; g.font = "bold 18px system-ui, sans-serif"; g.fillText(cs(a) + " · " + F.airline(a), 18, 30); g.fillStyle = "rgba(255,255,255,.65)"; g.font = "13px system-ui, sans-serif"; g.fillText(F.type(a) + (fpl(a) ? " · " + fpl(a)[0] + " → " + fpl(a)[1] : ""), 18, 48);
      }
    };
  }

  // ---------- Ansicht: Bauplan ----------
  function viewBlueprint() {
    var cv, last = {list: [], a: null};
    function drawTop(g, x0, cy, sc, d) {
      var L = d.L * sc, B = d.B * sc, k = d.k, he = k === "he";
      g.strokeStyle = "#d8ecff"; g.fillStyle = "rgba(216,236,255,.07)"; g.lineWidth = 1.6; g.lineJoin = "round";
      if (he) {
        var fw = L * 0.2; g.beginPath(); g.ellipse(x0 + L * 0.32, cy, L * 0.32, fw, 0, 0, 7); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(x0 + L * 0.6, cy - 3); g.lineTo(x0 + L, cy - 2); g.lineTo(x0 + L, cy + 2); g.lineTo(x0 + L * 0.6, cy + 3); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.arc(x0 + L * 0.35, cy, B / 2, 0, 7); g.setLineDash([8, 6]); g.stroke(); g.setLineDash([]);
        g.beginPath(); g.moveTo(x0 + L * 0.35 - B / 2, cy); g.lineTo(x0 + L * 0.35 + B / 2, cy); g.moveTo(x0 + L * 0.35, cy - B / 2); g.lineTo(x0 + L * 0.35, cy + B / 2); g.stroke();
        return;
      }
      var fwr = k === "p1" ? 0.17 : k === "bj" ? 0.12 : k === "tp" ? 0.11 : 0.095, fw2 = Math.max(L * fwr, 4) / 2;
      // Rumpf
      g.beginPath(); g.moveTo(x0, cy); g.quadraticCurveTo(x0, cy - fw2, x0 + L * 0.1, cy - fw2); g.lineTo(x0 + L * 0.74, cy - fw2); g.lineTo(x0 + L, cy - fw2 * 0.12); g.lineTo(x0 + L, cy + fw2 * 0.12); g.lineTo(x0 + L * 0.74, cy + fw2); g.lineTo(x0 + L * 0.1, cy + fw2); g.quadraticCurveTo(x0, cy + fw2, x0, cy); g.closePath(); g.fill(); g.stroke();
      // Tragflächen
      var wx = x0 + L * (k === "p1" || k === "tp" ? 0.3 : 0.36), chord = L * (k === "p1" ? 0.13 : k === "tp" ? 0.1 : 0.17), sweep = k === "j2" || k === "j4" || k === "bj" ? B / 2 * 0.52 : B / 2 * 0.06, tipC = chord * 0.3;
      [-1, 1].forEach(function (sd) {
        g.beginPath(); g.moveTo(wx, cy + sd * fw2); g.lineTo(wx + sweep, cy + sd * B / 2); g.lineTo(wx + sweep + tipC, cy + sd * B / 2); g.lineTo(wx + chord, cy + sd * fw2); g.closePath(); g.fill(); g.stroke();
        var ts = L * 0.36 / 2 * (B / L > 0.8 ? 1 : 1), tx = x0 + L * 0.84; ts = Math.min(B * 0.18, L * 0.19);
        g.beginPath(); g.moveTo(tx, cy + sd * fw2 * 0.4); g.lineTo(tx + ts * 0.5, cy + sd * ts); g.lineTo(tx + ts * 0.5 + L * 0.03, cy + sd * ts); g.lineTo(tx + L * 0.13, cy + sd * fw2 * 0.3); g.closePath(); g.fill(); g.stroke();
      });
      // Triebwerke
      function eng(x, y, len, dia) { g.beginPath(); rr(g, x, y - dia / 2, len, dia, dia / 2); g.fill(); g.stroke(); }
      var el = Math.max(L * 0.07, 6), ed = Math.max(fw2 * 0.55, 4);
      if (k === "j2") [-1, 1].forEach(function (sd) { var f = 0.34, yy = cy + sd * (fw2 + f * (B / 2 - fw2)); eng(wx + sweep * f - el * 0.55, yy, el, ed); });
      if (k === "j4") [-1, 1].forEach(function (sd) { [0.28, 0.58].forEach(function (f) { var yy = cy + sd * (fw2 + f * (B / 2 - fw2)); eng(wx + sweep * f - el * 0.55, yy, el, ed); }); });
      if (k === "tp") [-1, 1].forEach(function (sd) { var f = 0.36, yy = cy + sd * (fw2 + f * (B / 2 - fw2)); eng(wx - el * 0.4, yy, el * 1.1, ed * 0.8); g.beginPath(); g.moveTo(wx - el * 0.6, yy - ed * 1.7); g.lineTo(wx - el * 0.6, yy + ed * 1.7); g.stroke(); });
      if (k === "bj") [-1, 1].forEach(function (sd) { eng(x0 + L * 0.7, cy + sd * (fw2 + ed * 0.45), el * 1.1, ed); });
      if (k === "p1") { g.beginPath(); g.moveTo(x0 - 3, cy - L * 0.16); g.lineTo(x0 - 3, cy + L * 0.16); g.stroke(); }
    }
    function draw() {
      var g = cv.g, W = cv.w, H = cv.h, a = last.a;
      g.fillStyle = "#0d3b72"; g.fillRect(0, 0, W, H); g.strokeStyle = "rgba(160,200,255,.14)"; g.lineWidth = 1; for (var x = 0; x < W; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (var y = 0; y < H; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.strokeStyle = "rgba(200,225,255,.5)"; g.lineWidth = 2; g.strokeRect(10, 10, W - 20, H - 20);
      if (!a) { g.fillStyle = "#d8ecff"; g.textAlign = "center"; g.font = "16px system-ui, sans-serif"; g.fillText("Gerade kein Flugzeug im Umkreis", W / 2, H / 2); return; }
      var d = dims(a), pad = 70, sc = Math.min((W - 2 * pad) / d.L, (H - 190) / d.B), L = d.L * sc, B = d.B * sc, cy = 54 + (H - 54 - 120) / 2 + 10, x0 = (W - L) / 2;
      drawTop(g, x0, cy, sc, d);
      // Maßlinien
      g.strokeStyle = "#ffe066"; g.fillStyle = "#ffe066"; g.lineWidth = 1.2; g.font = "12px ui-monospace, monospace"; g.textAlign = "center";
      var yL = cy + Math.max(B / 2, 30) + 28; g.beginPath(); g.moveTo(x0, yL); g.lineTo(x0 + L, yL); g.moveTo(x0, yL - 6); g.lineTo(x0, yL + 6); g.moveTo(x0 + L, yL - 6); g.lineTo(x0 + L, yL + 6); g.stroke(); g.fillText("Länge " + num(d.L, 1) + " m", x0 + L / 2, yL - 6);
      var xB = x0 + L + 26; if (d.k !== "he") { g.beginPath(); g.moveTo(xB, cy - B / 2); g.lineTo(xB, cy + B / 2); g.moveTo(xB - 6, cy - B / 2); g.lineTo(xB + 6, cy - B / 2); g.moveTo(xB - 6, cy + B / 2); g.lineTo(xB + 6, cy + B / 2); g.stroke(); g.save(); g.translate(xB + 16, cy); g.rotate(Math.PI / 2); g.fillText("Spannweite " + num(d.B, 1) + " m", 0, 0); g.restore(); }
      // Maßstab 10 m
      var bar = 10 * sc; g.strokeStyle = "#d8ecff"; g.fillStyle = "#d8ecff"; g.beginPath(); g.moveTo(24, H - 34); g.lineTo(24 + bar, H - 34); g.moveTo(24, H - 40); g.lineTo(24, H - 28); g.moveTo(24 + bar, H - 40); g.lineTo(24 + bar, H - 28); g.stroke(); g.textAlign = "left"; g.fillText("10 m", 24, H - 46);
      // Schriftfeld
      var bw = Math.min(330, W - 40), bx = W - bw - 20, by = H - 86;
      g.strokeStyle = "rgba(216,236,255,.8)"; g.strokeRect(bx, by, bw, 64); g.beginPath(); g.moveTo(bx, by + 24); g.lineTo(bx + bw, by + 24); g.stroke();
      g.fillStyle = "#fff"; g.font = "bold 14px system-ui, sans-serif"; g.textAlign = "left"; g.fillText(F.type(a), bx + 10, by + 17);
      g.font = "12px system-ui, sans-serif"; g.fillStyle = "#d8ecff"; g.fillText(F.airline(a) + (a.reg ? " · " + a.reg : "") , bx + 10, by + 42); g.fillText(d.est ? "Maße geschätzt nach Größenklasse" : "Maße des Typs, Draufsicht", bx + 10, by + 57);
      g.fillStyle = "#d8ecff"; g.font = "bold 13px ui-monospace, monospace"; g.textAlign = "left"; g.fillText("BAUPLAN · " + cs(a), 24, 34);
    }
    return {
      mount: function (p) { cv = mkCanvas(p); },
      resize: function () { cv.fit(); draw(); },
      update: function (s) { last = s; draw(); }
    };
  }

  // ---------- Spotterbuch ----------
  var SKEY = "flugradar.spotter.v1", book = {};
  try { book = JSON.parse(localStorage.getItem(SKEY) || "{}"); } catch (e) {}
  function saveBook() { try { localStorage.setItem(SKEY, JSON.stringify(book)); } catch (e) {} }
  FR.onData(function (list) {
    var now = Date.now(), changed = false;
    list.forEach(function (a) {
      if (a.ground) return;
      var key = a.reg || a.hex; if (!key) return; var b = book[key];
      var inf = a.info && !a.info.none ? a.info : null;
      if (!b) { b = book[key] = {reg: a.reg || null, hex: a.hex, type: a.type || null, op: a.op && a.op.name || (inf && inf.owner) || null, first: now, last: now, n: 1}; changed = true; }
      else {
        if (now - b.last > 30 * 60000) { b.n++; changed = true; }
        b.last = now; if (!b.type && a.type) b.type = a.type; if (!b.op) b.op = (a.op && a.op.name) || (inf && inf.owner) || null; changed = true;
      }
    });
    var keys = Object.keys(book); if (keys.length > 1500) { keys.sort(function (x, y) { return book[x].last - book[y].last; }).slice(0, keys.length - 1200).forEach(function (k) { delete book[k]; }); }
    if (changed) saveBook();
  });
  function dateText(t) { return new Date(t).toLocaleDateString("de-DE", {day: "2-digit", month: "2-digit"}) + " " + new Date(t).toLocaleTimeString("de-DE", {hour: "2-digit", minute: "2-digit"}); }
  function viewSpotter() {
    var p0;
    return {
      mount: function (p) { p0 = p; p.classList.add("pspot"); },
      update: function (s) {
        var p = p0; p.replaceChildren(); var a = s.a, w = h("div", "spot");
        if (a) {
          if (a.hex) FR.lookupAircraft(a.hex);
          var inf = a.info && !a.info.none ? a.info : null, card = h("div", "scard");
          var plate = h("div", "plate", a.reg || (a.hex || "").toUpperCase()); card.appendChild(plate);
          if (inf && inf.photo) { var im = h("img", "sphoto"); im.src = inf.photo; im.alt = ""; im.referrerPolicy = "no-referrer"; im.addEventListener("error", function () { im.remove(); }); card.appendChild(im); }
          var facts = h("div", "sfacts");
          [["Typ", F.type(a)], ["Hersteller", inf && inf.mfr || "–"], ["Airline", F.airline(a)], ["Halter", inf && inf.owner || "–"], ["Land", inf && inf.country || "–"], ["Flug", cs(a)], ["Hex-Code", (a.hex || "").toUpperCase()], ["Transponder", a.squawk || "–"], ["Höhe", F.alt(a)], ["Tempo", F.speed(a)]].forEach(function (c) { var r = h("div", "sf"); r.appendChild(h("small", "", c[0])); r.appendChild(h("b", "", c[1])); facts.appendChild(r); });
          card.appendChild(facts);
          var b = book[a.reg || a.hex]; card.appendChild(h("div", "sseen", b ? "Gesehen: " + b.n + "× · zuerst " + dateText(b.first) : "Zum ersten Mal gesehen"));
          w.appendChild(card);
        } else w.appendChild(h("div", "vempty", "Gerade kein Flugzeug im Umkreis"));
        var keys = Object.keys(book), types = {}, ops = {}; keys.forEach(function (k) { if (book[k].type) types[book[k].type] = 1; if (book[k].op) ops[book[k].op] = 1; });
        var st = h("div", "sbook"); st.appendChild(h("h3", "", "Mein Spotterbuch"));
        var cnt = h("div", "scnt"); [[keys.length, "Flugzeuge"], [Object.keys(types).length, "Typen"], [Object.keys(ops).length, "Airlines"]].forEach(function (c) { var d = h("div", ""); d.appendChild(h("b", "", String(c[0]))); d.appendChild(h("small", "", c[1])); cnt.appendChild(d); }); st.appendChild(cnt);
        keys.sort(function (x, y) { return book[y].last - book[x].last; }).slice(0, 12).forEach(function (k) { var b = book[k], r = h("div", "srow2"); r.appendChild(h("b", "", b.reg || (b.hex || "").toUpperCase())); r.appendChild(h("span", "", (b.type || "") + (b.op ? " · " + b.op : ""))); r.appendChild(h("small", "", b.n + "× · " + dateText(b.last))); st.appendChild(r); });
        var clr = h("button", "", "Spotterbuch leeren"); clr.addEventListener("click", function () { if (confirm("Spotterbuch wirklich leeren?")) { book = {}; saveBook(); FR.redrawAll(); } }); st.appendChild(clr);
        st.appendChild(h("p", "dim", "Jedes Flugzeug, das hier auftaucht, wird in diesem Browser mitgezählt."));
        w.appendChild(st); p.appendChild(w);
      }
    };
  }

  // ---------- Ansicht: Kinder ----------
  function viewKids() {
    var p0;
    var ARROW = ["⬆️", "↗️", "➡️", "↘️", "⬇️", "↙️", "⬅️", "↖️"], DIRN = ["Norden", "Nordosten", "Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten"];
    return {
      mount: function (p) { p0 = p; p.classList.add("pkids"); },
      update: function (s) {
        var p = p0; p.replaceChildren(); var a = s.a; if (!a) return emptyMsg(p);
        var w = h("div", "kids"), r = fpl(a), d = dims(a);
        w.appendChild(h("div", "kbig", a.heli ? "🚁" : "✈️"));
        w.appendChild(h("div", "ktitle", "Das ist " + (F.airline(a) || "ein Flugzeug") + "!"));
        var lines = [];
        if (r) lines.push("🌍 Es fliegt von " + (a.route.fromCity || r[0]) + " nach " + (a.route.toCity || r[1]) + ".");
        else lines.push("🌍 Wohin es fliegt, wissen wir noch nicht.");
        var am = altM(a); if (am != null) lines.push("🗼 Es fliegt " + num(Math.max(1, Math.round(am / 330))) + "-mal so hoch wie der Eiffelturm (" + num(Math.round(am / 10) * 10) + " m).");
        if (a.gs) lines.push("🚄 Es ist so schnell wie " + num(Math.max(1, Math.round(a.gs * 1.852 / 300))) + " ICE-Züge hintereinander (" + num(Math.round(a.gs * 1.852)) + " km/h).");
        if (a.trk != null) { var i8 = Math.round(a.trk / 45) % 8; lines.push(ARROW[i8] + " Es fliegt gerade nach " + DIRN[i8] + ".") }
        lines.push(a.ground ? "🛬 Es steht am Boden." : a.vs > 300 ? "🚀 Es steigt gerade nach oben." : a.vs < -300 ? "🛬 Es sinkt gerade, vielleicht landet es bald." : "😎 Es fliegt ganz ruhig geradeaus.");
        lines.push("📏 Es ist " + num(d.L) + " Meter lang" + (d.est ? " (ungefähr)" : "") + ", so lang wie " + num(Math.max(1, Math.round(d.L / 4.5))) + " Autos.");
        lines.push("📍 Es ist " + num(a.dist, a.dist < 10 ? 1 : 0) + " km von dir weg.");
        lines.forEach(function (t) { w.appendChild(h("div", "kline", t)); });
        var b = h("button", "knext", "Nächstes Flugzeug ▸"); b.addEventListener("click", FR.next); w.appendChild(b);
        p.appendChild(w);
      }
    };
  }

  // ---------- Ansichten verwalten ----------
  var VIEWS = [
    {id: "led", icon: "🔆", title: "LED-Tafel"},
    {id: "flap", icon: "🔤", title: "Fallblatt", make: viewFlap},
    {id: "poster", icon: "🖼", title: "Plakat", make: viewPoster},
    {id: "radar", icon: "📡", title: "Radar", make: viewRadar},
    {id: "duo", icon: "👥", title: "Zwei Flugzeuge", make: viewDuo},
    {id: "suche", icon: "🔎", title: "Flug verfolgen", make: viewSearch},
    {id: "board", icon: "📋", title: "Anzeigetafel", make: viewBoard},
    {id: "karte", icon: "🗺", title: "Karte", make: viewMap},
    {id: "profil", icon: "📈", title: "Höhenprofil", make: viewProfile},
    {id: "tower", icon: "🗼", title: "Tower", make: viewTower},
    {id: "cockpit", icon: "🎛", title: "Cockpit", make: viewCockpit},
    {id: "bauplan", icon: "📐", title: "Bauplan", make: viewBlueprint},
    {id: "spotter", icon: "📖", title: "Spotter", make: viewSpotter},
    {id: "kids", icon: "🧒", title: "Kinder", make: viewKids}
  ];
  var cur = null, curId = "led", box = $("viewbox"), tabs = $("tabs"), pane = null, statBar = null, toast = null, raf = 0;
  VIEWS.forEach(function (v) {
    var b = h("button", "", v.icon + " " + v.title); b.setAttribute("role", "tab"); b.dataset.id = v.id; b.addEventListener("click", function () { setView(v.id); }); tabs.appendChild(b);
  });
  function showToast(t) {
    if (!toast) return; toast.textContent = t; toast.classList.add("on"); clearTimeout(showToast.t); showToast.t = setTimeout(function () { toast.classList.remove("on"); }, 1400);
  }
  function setView(id, silent) {
    var v = VIEWS.filter(function (x) { return x.id === id; })[0] || VIEWS[0]; id = v.id;
    if (cur && cur.unmount) cur.unmount(); cur = null; curId = id; S.view = id; FR.save();
    document.body.dataset.view = id;
    [].forEach.call(tabs.querySelectorAll("button[data-id]"), function (b) { var on = b.dataset.id === id; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); if (on && !document.body.classList.contains("tafel")) { try { b.scrollIntoView({block: "nearest", inline: "center"}); } catch (e) {} } });
    if (!v.make) { box.hidden = true; box.replaceChildren(); FR.redrawAll(); return; }
    box.hidden = false; box.replaceChildren();
    pane = h("div", "vpane"); box.appendChild(pane); statBar = h("div", "vstat"); box.appendChild(statBar); toast = h("div", "vtoast"); box.appendChild(toast);
    cur = v.make(); cur.mount(pane); cur.update(sel()); showStat();
    if (!silent) showToast(v.icon + " " + v.title);
    try { history.replaceState(null, "", "#ansicht=" + id); } catch (e) {}
  }
  FR.setView = setView;
  function showStat() { if (statBar) statBar.textContent = FR.statusText(); }
  FR.afterRedraw = function () {
    if (!cur) return;
    try { cur.update && cur.update(sel()); } catch (e) { if (window.console) console.error(e); }
    showStat();
  };
  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (!cur || !cur.frame || document.hidden) return;
    try { cur.frame(t); } catch (e) { if (window.console) console.error(e); }
  }
  raf = requestAnimationFrame(loop);
  function onResize() { if (cur && cur.resize) setTimeout(function () { cur.resize(); cur.update(sel()); }, 80); }
  window.addEventListener("resize", onResize); window.addEventListener("orientationchange", onResize); document.addEventListener("fullscreenchange", onResize);
  new MutationObserver(onResize).observe(document.body, {attributes: true, attributeFilter: ["class"]});

  // Wischen wechselt die Ansicht (vor allem im Tafel-Modus)
  (function () {
    var x0 = null, y0 = null, t0 = 0;
    box.addEventListener("touchstart", function (e) { var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); }, {passive: true});
    box.addEventListener("touchend", function (e) {
      if (x0 == null) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && Date.now() - t0 < 700) stepView(dx < 0 ? 1 : -1);
    }, {passive: true});
    document.getElementById("stage").addEventListener("touchstart", function (e) { var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); }, {passive: true});
    document.getElementById("stage").addEventListener("touchend", function (e) {
      if (x0 == null) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && Date.now() - t0 < 700) { e.preventDefault(); stepView(dx < 0 ? 1 : -1); }
    });
  })();
  function stepView(dir) {
    var i = VIEWS.findIndex(function (v) { return v.id === curId; }); i = (i + dir + VIEWS.length) % VIEWS.length; setView(VIEWS[i].id);
  }
  document.addEventListener("keydown", function (e) {
    if (e.target !== document.body) return;
    if (e.key === "ArrowUp") { e.preventDefault(); stepView(-1); } else if (e.key === "ArrowDown") { e.preventDefault(); stepView(1); }
  });

  // Automatischer Wechsel durch die Ansichten
  var rot = $("rotate"), rotTimer = 0;
  rot.value = String(S.rotate || 0);
  function setRot() {
    clearInterval(rotTimer); var s = Number(rot.value) || 0; S.rotate = s; FR.save();
    if (s > 0) rotTimer = setInterval(function () { if (document.hidden) return; var list = VIEWS.filter(function (v) { return v.id !== "suche" && v.id !== "spotter"; }); var i = list.findIndex(function (v) { return v.id === curId; }); setView(list[(i + 1) % list.length].id, true); }, s * 1000);
  }
  rot.addEventListener("change", setRot); setRot();

  // Gespeicherte Orte
  var sel2 = $("places");
  function renderPlaces() {
    S.places = S.places || []; sel2.replaceChildren();
    var o0 = h("option", "", S.places.length ? "Gespeicherte Orte …" : "Noch keine gespeicherten Orte"); o0.value = ""; sel2.appendChild(o0);
    S.places.forEach(function (pl, i) { var o = h("option", "", pl.name); o.value = String(i); sel2.appendChild(o); });
  }
  sel2.addEventListener("change", function () { var pl = (S.places || [])[Number(sel2.value)]; if (sel2.value !== "" && pl) FR.setPlace(pl.lat, pl.lon, pl.name); sel2.value = ""; });
  $("placesave").addEventListener("click", function () {
    S.places = S.places || []; var name = S.name;
    if (S.places.some(function (p) { return Math.abs(p.lat - S.lat) < 1e-4 && Math.abs(p.lon - S.lon) < 1e-4; })) return;
    S.places.push({name: name, lat: S.lat, lon: S.lon}); FR.save(); renderPlaces();
  });
  $("placedel").addEventListener("click", function () {
    S.places = (S.places || []).filter(function (p) { return !(Math.abs(p.lat - S.lat) < 1e-4 && Math.abs(p.lon - S.lon) < 1e-4); }); FR.save(); renderPlaces();
  });
  renderPlaces();

  // Start: Ansicht aus der Adresse (#ansicht=radar) oder zuletzt benutzte
  var m = /#ansicht=([a-z]+)/.exec(location.hash);
  setView(m ? m[1] : (S.view || "led"), true);
})();
