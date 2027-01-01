// Pure logic of the movement analysis: joint angles from pose landmarks, test definitions, repetition detection, summary.
// Landmarks follow MediaPipe Pose (33 points, {x,y,z,visibility}); y points down.
(function (root) {
  "use strict";
  var LM = { NOSE: 0, LS: 11, RS: 12, LE: 13, RE: 14, LW: 15, RW: 16, LH: 23, RH: 24, LK: 25, RK: 26, LA: 27, RA: 28 };

  function sub(a, b) { return { x: a.x - b.x, y: a.y - b.y, z: (a.z || 0) - (b.z || 0) }; }
  function dot(a, b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function mid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: ((a.z || 0) + (b.z || 0)) / 2 }; }

  // Angle at b between a-b and c-b in degrees (0..180).
  function angle(a, b, c) {
    var u = sub(a, b), v = sub(c, b), n = len(u) * len(v);
    if (!n) return NaN;
    var cos = Math.max(-1, Math.min(1, dot(u, v) / n));
    return Math.acos(cos) * 180 / Math.PI;
  }
  // Angle between two vectors in degrees.
  function vecAngle(u, v) {
    var n = len(u) * len(v);
    if (!n) return NaN;
    return Math.acos(Math.max(-1, Math.min(1, dot(u, v) / n))) * 180 / Math.PI;
  }
  function visible(lm, ids, min) {
    for (var i = 0; i < ids.length; i++) { var p = lm[ids[i]]; if (!p || (p.visibility != null && p.visibility < (min || 0.5))) return false; }
    return true;
  }
  // Angle of the trunk (hip centre to shoulder centre) from the vertical.
  function trunkLean(lm) {
    var s = mid(lm[LM.LS], lm[LM.RS]), h = mid(lm[LM.LH], lm[LM.RH]);
    return vecAngle(sub(s, h), { x: 0, y: -1, z: 0 });
  }
  function round1(x) { return Math.round(x * 10) / 10; }

  // Each test: needed landmarks, signal (0 at rest, rising during the movement), per-side value, and optional extra at peak.
  var TESTS = {
    kniebeuge: {
      name: "Kniebeuge",
      view: "Von vorn, Füße schulterbreit, ganzer Körper im Bild.",
      measure: "Kniebeugung (0° = gestreckt)", unit: "°",
      need: [LM.LH, LM.RH, LM.LK, LM.RK, LM.LA, LM.RA, LM.LS, LM.RS],
      hi: 35, lo: 15, mode: "mean", goal: 90,
      side: function (lm, s) { var h = s === "l" ? LM.LH : LM.RH, k = s === "l" ? LM.LK : LM.RK, a = s === "l" ? LM.LA : LM.RA; return 180 - angle(lm[h], lm[k], lm[a]); },
      extra: function (lm) {
        var kw = Math.abs(lm[LM.LK].x - lm[LM.RK].x), aw = Math.abs(lm[LM.LA].x - lm[LM.RA].x);
        return { rumpf: trunkLean(lm), knie: aw > 0 ? kw / aw : NaN };
      }
    },
    schulter: {
      name: "Arm seitlich heben",
      view: "Von vorn, Arme hängen locker, Oberkörper aufrecht.",
      measure: "Schulterabduktion (0° = Arm am Körper)", unit: "°",
      need: [LM.LS, LM.RS, LM.LE, LM.RE, LM.LH, LM.RH],
      hi: 45, lo: 20, mode: "max", goal: 150,
      side: function (lm, s) { var sh = s === "l" ? LM.LS : LM.RS, e = s === "l" ? LM.LE : LM.RE, h = s === "l" ? LM.LH : LM.RH; return angle(lm[h], lm[sh], lm[e]); },
      extra: function (lm) { return { rumpf: trunkLean(lm) }; }
    },
    huefte: {
      name: "Knie heben (Hüftbeugung)",
      view: "Von der Seite oder schräg, Bein im Stand abwechselnd anheben.",
      measure: "Hüftbeugung (0° = Bein gestreckt unten)", unit: "°",
      need: [LM.LS, LM.RS, LM.LH, LM.RH, LM.LK, LM.RK],
      hi: 35, lo: 15, mode: "max", goal: 90,
      side: function (lm, s) { var sh = s === "l" ? LM.LS : LM.RS, h = s === "l" ? LM.LH : LM.RH, k = s === "l" ? LM.LK : LM.RK; return 180 - angle(lm[sh], lm[h], lm[k]); },
      extra: function (lm) { return { rumpf: trunkLean(lm) }; }
    }
  };

  TESTS.liegestuetz = {
    name: "Liegestütze",
    single: true, kind: "rep",
    view: "Handy flach am Boden, genau von der Seite, ganzer Körper von Hand bis Fuß im Bild, Abstand 2 bis 3 m.",
    measure: "Ellbogenbeugung (0° = Arm gestreckt) und Körperlinie", unit: "°",
    need: [], hi: 40, lo: 20, mode: "max", goal: 80,
    side: null,
    extra: null
  };
  TESTS.situp = {
    name: "Sit-ups",
    single: true, kind: "rep",
    view: "Handy am Boden, genau von der Seite, ganzer Körper im Bild, Knie angewinkelt.",
    measure: "Aufrichtung des Oberkörpers (0° = liegend, 90° = senkrecht)", unit: "°",
    need: [], hi: 35, lo: 15, mode: "max", goal: 60
  };
  TESTS.holzpuppe = {
    name: "Holzpuppe (Wing Chun)",
    kind: "box",
    view: "Von vorn oder schräg von vorn, Handy in Brusthöhe, Puppe und Arme so weit wie möglich im Bild.",
    measure: "Schläge und Abwehrbewegungen je Arm, Rhythmus, aufrechter Rumpf", unit: "°",
    need: [LM.LS, LM.RS, LM.LE, LM.RE, LM.LW, LM.RW, LM.LH, LM.RH]
  };
  TESTS.boxen = {
    name: "Boxen (Schattenboxen)",
    kind: "box",
    view: "Von vorn in Boxstellung, Handy in Brusthöhe 2 bis 3 m entfernt. Reicht auch nur der Oberkörper (z. B. Handyhalterung an der Tür): Schultern, Ellbogen und Hände müssen im Bild sein.",
    measure: "Schläge je Hand, Armstreckung und Deckung", unit: "°",
    need: [LM.LS, LM.RS, LM.LE, LM.RE, LM.LW, LM.RW, LM.LH, LM.RH]
  };

  // Side view: uses the body side that the camera sees better; the other side is mirrored in the values.
  function sideScore(lm, ids) { var m = 1; ids.forEach(function (i) { var v = lm[i] && lm[i].visibility != null ? lm[i].visibility : 1; if (v < m) m = v; }); return m; }
  function pushupFrame(lm) {
    var L = [LM.LS, LM.LE, LM.LW, LM.LH, LM.LA], R = [LM.RS, LM.RE, LM.RW, LM.RH, LM.RA];
    var sl = sideScore(lm, L), sr = sideScore(lm, R), ids = sl >= sr ? L : R;
    if (Math.max(sl, sr) < 0.5) return null;
    var S = lm[ids[0]], E = lm[ids[1]], W = lm[ids[2]], H = lm[ids[3]], A = lm[ids[4]];
    var flex = 180 - angle(S, E, W);
    if (isNaN(flex)) return null;
    // Hip deviation from the shoulder-ankle line: positive = hip hangs down, negative = hip too high.
    var line = angle(S, H, A), dev = isNaN(line) ? NaN : 180 - line;
    var below = H.y > (S.y + A.y) / 2 ? 1 : -1;
    // Whole body must be roughly horizontal, otherwise this is not a push-up position.
    var lying = Math.abs(S.y - A.y) < Math.abs(S.x - A.x) * 0.6 + Math.abs((S.z || 0) - (A.z || 0)) * 0.6;
    return { l: flex, r: flex, signal: flex, extra: { linie: isNaN(dev) ? NaN : dev * below, liegend: lying } };
  }

  function situpFrame(lm) {
    var L = [LM.LS, LM.LH, LM.LK], R = [LM.RS, LM.RH, LM.RK];
    var sl = sideScore(lm, L), sr = sideScore(lm, R), ids = sl >= sr ? L : R;
    if (Math.max(sl, sr) < 0.5) return null;
    var S = lm[ids[0]], H = lm[ids[1]], v = sub(S, H), n = len(v);
    if (!n) return null;
    var elev = Math.asin(Math.min(1, Math.abs(v.y) / n)) * 180 / Math.PI;
    return { l: elev, r: elev, signal: elev, extra: {} };
  }
  // Squat seen from the side: only one leg is visible, so that side counts for both.
  function squatSideFrame(lm) {
    var L = [LM.LH, LM.LK, LM.LA, LM.LS], R = [LM.RH, LM.RK, LM.RA, LM.RS];
    var sl = sideScore(lm, L), sr = sideScore(lm, R), ids = sl >= sr ? L : R;
    if (Math.max(sl, sr) < 0.5) return null;
    var f = 180 - angle(lm[ids[0]], lm[ids[1]], lm[ids[2]]);
    if (isNaN(f)) return null;
    var v = sub(lm[ids[3]], lm[ids[0]]), lean = vecAngle(v, { x: 0, y: -1, z: 0 });
    return { l: f, r: f, signal: f, extra: { rumpf: lean, knie: NaN } };
  }

  // Boxing: elbow angle per arm (180 = fully stretched) and whether the hand is in guard height.
  function boxFrame(lm) {
    // Hips are optional: with a phone close to the bag (e.g. on a door frame) only the upper body is in view.
    if (!visible(lm, [LM.LS, LM.RS, LM.LE, LM.RE, LM.LW, LM.RW], 0.4)) return null;
    var el = angle(lm[LM.LS], lm[LM.LE], lm[LM.LW]), er = angle(lm[LM.RS], lm[LM.RE], lm[LM.RW]);
    if (isNaN(el) || isNaN(er)) return null;
    var hips = visible(lm, [LM.LH, LM.RH], 0.4);
    var sh = (lm[LM.LS].y + lm[LM.RS].y) / 2;
    var torso = hips ? (lm[LM.LH].y + lm[LM.RH].y) / 2 - sh : Math.abs(lm[LM.LS].x - lm[LM.RS].x) * 1.6;
    var guard = function (w) { return w.y < sh + 0.3 * torso; };
    return { l: el, r: er, signal: Math.max(el, er), extra: { guardL: guard(lm[LM.LW]), guardR: guard(lm[LM.RW]), rumpf: hips ? trunkLean(lm) : 0 } };
  }

  // Reads the values of one frame; null if the needed points are not visible.
  function frameValues(test, lm) {
    var t = TESTS[test];
    if (test === "liegestuetz") return lm ? pushupFrame(lm) : null;
    if (test === "boxen" || test === "holzpuppe") return lm ? boxFrame(lm) : null;
    if (test === "situp") return lm ? situpFrame(lm) : null;
    if (test === "kniebeuge" && lm && !visible(lm, t.need, 0.5)) return squatSideFrame(lm);
    if (!t || !lm || !visible(lm, t.need, 0.5)) return null;
    var l = t.side(lm, "l"), r = t.side(lm, "r");
    if (isNaN(l) || isNaN(r)) return null;
    var signal = t.mode === "max" ? Math.max(l, r) : (l + r) / 2;
    return { l: l, r: r, signal: signal, extra: t.extra(lm) };
  }

  // Detects repetitions: a repetition starts when the signal rises above hi and ends when it falls below lo again.
  function RepCounter(test) {
    this.t = TESTS[test];
    this.reps = [];
    this.cur = null;
    this.restMin = Infinity;
  }
  RepCounter.prototype.push = function (v, time) {
    if (!v) return null;
    var t = this.t;
    if (!this.cur) {
      if (v.signal < this.restMin) this.restMin = v.signal;
      if (v.signal >= t.hi) this.cur = { start: time, peak: v, peakTime: time, rest: this.restMin, agg: { sag: 0, pike: 0, rumpf: 0, knie: Infinity } };
    } else {
      var c0 = this.cur, ex = v.extra || {};
      if (v.signal > c0.peak.signal) { c0.peak = v; c0.peakTime = time; }
      if (ex.linie != null && !isNaN(ex.linie)) { c0.agg.sag = Math.max(c0.agg.sag, ex.linie); c0.agg.pike = Math.min(c0.agg.pike, ex.linie); }
      if (ex.rumpf != null && !isNaN(ex.rumpf)) c0.agg.rumpf = Math.max(c0.agg.rumpf, ex.rumpf);
      if (ex.knie != null && !isNaN(ex.knie)) c0.agg.knie = Math.min(c0.agg.knie, ex.knie);
      this.cur.maxL = Math.max(this.cur.maxL || 0, v.l);
      this.cur.maxR = Math.max(this.cur.maxR || 0, v.r);
      if (v.signal <= t.lo) {
        var c = this.cur; this.cur = null; this.restMin = v.signal;
        var a = c.agg;
        var rep = { nr: this.reps.length + 1, l: round1(c.maxL), r: round1(c.maxR), dauer: round1((time - c.start) / 1000), extra: c.peak.extra,
          agg: { sag: round1(a.sag), pike: round1(a.pike), rumpf: round1(a.rumpf), knie: a.knie === Infinity ? null : Math.round(a.knie * 100) / 100, down: round1((c.peakTime - c.start) / 1000), up: round1((time - c.peakTime) / 1000), rest: round1(c.rest) } };
        this.reps.push(rep);
        return rep;
      }
    }
    return null;
  };

  // Punch detection per arm: a punch counts when the elbow angle reaches 150 degrees after the arm was bent below 120.
  function BoxCounter(test) {
    this.test = test || "boxen"; this.frames = 0; this.missed = 0; this.rumpfSum = 0;
    this.reps = []; this.t0 = null; this.t1 = null;
    this.st = { l: { ready: true, peak: 0, start: 0, frames: 0, down: 0 }, r: { ready: true, peak: 0, start: 0, frames: 0, down: 0 } };
  }
  BoxCounter.prototype.push = function (v, time) {
    if (!v) { this.missed++; return null; }
    this.frames++; this.rumpfSum += v.extra.rumpf || 0;
    var ext = this.test === "holzpuppe" ? 140 : 150;
    var out = null, self = this;
    ["l", "r"].forEach(function (k) {
      var s = self.st[k], a = v[k], guard = k === "l" ? v.extra.guardL : v.extra.guardR;
      if (a < 130) { s.frames++; if (!guard) s.down++; }
      if (s.ready && a >= ext) {
        s.ready = false; s.peak = a; s.start = time;
        if (self.t0 == null) self.t0 = time;
        self.t1 = time;
        s.idx = self.reps.length; var p = { nr: self.reps.length + 1, seite: k, winkel: round1(a), t: time };
        self.reps.push(p); out = p;
      } else if (!s.ready) {
        if (a > s.peak) { s.peak = a; self.reps[s.idx].winkel = round1(a); }
        if (a < 120) s.ready = true;
      }
    });
    return out;
  };
  function makeCounter(test) { return test === "boxen" || test === "holzpuppe" ? new BoxCounter(test) : new RepCounter(test); }

  function summarizeBox(counter, dauerMs) {
    var reps = counter.reps, wood = counter.test === "holzpuppe", out = { test: counter.test, name: TESTS[counter.test].name, wdh: reps.length, hinweise: [] };
    var tot = counter.frames + counter.missed;
    out.erkannt = tot ? Math.round(100 * counter.frames / tot) : 0;
    out.rumpf = counter.frames ? round1(counter.rumpfSum / counter.frames) : null;
    if (!reps.length) { out.hinweise.push("Keine Schläge erkannt. Beide Arme und der Oberkörper müssen im Bild sein."); return out; }
    var L = reps.filter(function (x) { return x.seite === "l"; }), R = reps.filter(function (x) { return x.seite === "r"; });
    var avg = function (a) { return a.length ? round1(a.reduce(function (s, x) { return s + x.winkel; }, 0) / a.length) : 0; };
    out.schlaegeL = L.length; out.schlaegeR = R.length; out.streckungL = avg(L); out.streckungR = avg(R);
    var sec = Math.max(1, dauerMs / 1000);
    out.proMinute = Math.round(reps.length / sec * 60);
    var gd = function (s) { return s.frames ? Math.round(100 * (1 - s.down / s.frames)) : 100; };
    out.deckungL = gd(counter.st.l); out.deckungR = gd(counter.st.r);
    out.dauer = round1(sec);
    out.symmetrie = symmetry(L.length, R.length);
    if (wood) {
      out.hinweise.push("Erkannt wurden " + out.erkannt + " % der Bilder" + (out.erkannt < 80 ? ": die Puppe oder der Winkel verdeckt die Arme oft, die Zahl der Schläge ist daher eher zu niedrig." : "."));
      if (out.rumpf != null) out.hinweise.push(out.rumpf > 12 ? "Oberkörper neigt sich (Ø " + out.rumpf + "°), bleib aufrecht." : "Oberkörper aufrecht (Ø " + out.rumpf + "° Neigung).");
      out.hinweise.push("Nicht zuverlässig messbar: Kontakt mit den Armen der Puppe, genaue Technik der Handformen (Tan, Bong, Fook), Fußarbeit und Hüftdrehung. Bei verdeckten Armen fehlen Schläge.");
      return out;
    }
    if (out.deckungL < 70 || out.deckungR < 70) out.hinweise.push("Deckung fällt ab: " + (out.deckungL < out.deckungR ? "linke" : "rechte") + " Hand war nur " + Math.min(out.deckungL, out.deckungR) + " % der Zeit oben.");
    else out.hinweise.push("Deckung meist oben (links " + out.deckungL + " %, rechts " + out.deckungR + " %).");
    if (out.streckungL < 160 && L.length > 2 || out.streckungR < 160 && R.length > 2) out.hinweise.push("Schläge kommen nicht ganz durch (Armstreckung unter 160°).");
    if (reps.length >= 6 && out.symmetrie < 60) out.hinweise.push("Schlägt fast nur mit " + (L.length > R.length ? "links" : "rechts") + ".");
    out.hinweise.push("Nicht messbar mit einer Handykamera: Schlaggeschwindigkeit, Wucht, Treffer und Schlagart (Haken, Uppercut). Gerade geradeaus auf die Kamera gerichtete Schläge sind schwer zu erkennen.");
    return out;
  }
  function summarizeAny(test, counter, dauerMs) {
    return test === "boxen" || test === "holzpuppe" ? summarizeBox(counter, dauerMs) : summarize(test, counter.reps);
  }


  // ---- Coaching: turns the measured faults into concrete corrections. Only things the camera sees from the given view. ----
  function mean(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
  function thirds(reps, f) { var n = Math.max(1, Math.floor(reps.length / 3)); return { first: mean(reps.slice(0, n).map(f)), last: mean(reps.slice(-n).map(f)) }; }
  function coach(test, reps) {
    var items = [], ok = function (t) { items.push({ typ: "ok", text: t }); }, fix = function (t, tipp) { items.push({ typ: "fix", text: t, tipp: tipp }); };
    var grenzen = [];
    if (!reps || reps.length < 2) return { items: [], grenzen: [], quellen: true, zuWenig: true };
    var n = reps.length, late = n >= 6;
    if (test === "liegestuetz") {
      grenzen.push("Von der Seite nicht sichtbar: Ellbogenstellung zum Körper (zu weit ausgestellt), Kopfhaltung, Handposition. Filme dafür einmal von vorn oder schräg von vorn.");
      var depth = mean(reps.map(function (r) { return r.l; }));
      if (depth < 70) fix("Zu wenig Tiefe: Ellbogen nur bis etwa " + Math.round(180 - depth) + "° gebeugt.", "Senke die Brust bis etwa eine Faust breit über den Boden ab, Ellbogen etwa 90°. Schaffst du das nicht für alle Wiederholungen: erhöhte Hände (Tisch oder Bank) oder auf den Knien, dafür volle Tiefe. Ganze Wiederholungen in sauberer Form bringen mehr als viele halbe.");
      else ok("Tiefe passt (Ellbogen etwa " + Math.round(180 - depth) + "° gebeugt).");
      var sag = mean(reps.map(function (r) { return r.agg ? r.agg.sag : 0; })), pike = mean(reps.map(function (r) { return r.agg ? r.agg.pike : 0; }));
      if (sag > 12) fix("Die Hüfte hängt durch (bis etwa " + Math.round(sag) + "°).", "Bauch und Gesäß fest anspannen, als wolltest du ein Brett sein, Rippen Richtung Becken ziehen. Hält das nicht bis zum Ende: Satz früher beenden oder auf erhöhte Hände wechseln. Ergänzend Unterarmstütz (Plank), 3 × 20 bis 30 s.");
      else if (pike < -12) fix("Die Hüfte ist zu hoch (etwa " + Math.round(-pike) + "°).", "Körper von Kopf bis Ferse in einer Linie, Blick etwa eine Handbreit vor die Hände, Schultern über den Händen. Gesäß leicht anspannen und das Becken nicht in die Luft schieben.");
      else ok("Körperlinie bleibt gerade.");
      var down = mean(reps.map(function (r) { return r.agg ? r.agg.down : 1; }));
      if (down < 0.7) fix("Du lässt dich sehr schnell fallen (etwa " + down.toFixed(1) + " s nach unten).", "Kontrolliert absenken, etwa 2 Sekunden nach unten, unten kurz halten, dann hochdrücken. Das schont die Schultern und trainiert Brust und Trizeps stärker.");
      var rest = mean(reps.map(function (r) { return r.agg ? r.agg.rest : 0; }));
      if (rest > 12) fix("Oben nicht ganz durchgestreckt (Ellbogen noch etwa " + Math.round(rest) + "° gebeugt).", "Oben die Arme voll strecken und die Schulterblätter kurz nach vorn schieben, dann erst die nächste Wiederholung.");
      if (late) {
        var d = thirds(reps, function (r) { return r.l; }), g = thirds(reps, function (r) { return r.agg ? r.agg.sag : 0; });
        if (d.first - d.last > 15) fix("Die Tiefe lässt zum Ende nach (von " + Math.round(d.first) + "° auf " + Math.round(d.last) + "°).", "Hör auf, sobald die Tiefe spürbar schwindet, oder mach danach ein paar Wiederholungen in leichterer Variante (Knie). Qualität vor Zahl.");
        if (g.last - g.first > 8) fix("Gegen Ende hängt die Hüfte stärker durch.", "Das ist das Zeichen für Ermüdung der Körpermitte. Satz dort beenden, Pause, neuer Satz mit sauberer Form.");
      }
    } else if (test === "kniebeuge") {
      var kn = reps.map(function (r) { return r.agg ? r.agg.knie : null; }).filter(function (x) { return x != null; });
      var front = kn.length > 0;
      grenzen.push(front ? "Von vorn nicht sicher beurteilbar: Vorlage des Oberkörpers, Rückenrundung, Fersen. Filme dafür einmal von der Seite." : "Von der Seite nicht sichtbar: Knie nach innen, Seitenunterschied. Filme dafür einmal von vorn.");
      var dep = mean(reps.map(function (r) { return (r.l + r.r) / 2; }));
      if (dep < 80) fix("Zu flach: Knie nur bis etwa " + Math.round(dep) + "° gebeugt.", "Geh tiefer, bis die Hüftfalte etwa auf Kniehöhe oder darunter kommt (Knie grob 100° oder mehr). Dafür Knie nach außen drücken, Brust hoch, Fersen am Boden. Hilft es nicht: Fersen leicht erhöhen, Goblet-Kniebeuge mit leichtem Gewicht, Sprunggelenk und Hüfte dehnen.");
      else if (dep < 100) ok("Fast parallel (Knie etwa " + Math.round(dep) + "° gebeugt). Noch etwas tiefer wäre ideal.");
      else ok("Tiefe gut (Knie etwa " + Math.round(dep) + "° gebeugt).");
      if (front) {
        var kr = mean(kn);
        if (kr < 0.85) fix("Die Knie fallen nach innen (Knieabstand nur " + Math.round(kr * 100) + " % des Fußabstands).", "Knie aktiv nach außen über die Füße drücken, Füße etwa 15 bis 30° nach außen drehen, Druck auf den ganzen Fuß. Zum Lernen ein Miniband knapp über den Knien. Gesäß- und Hüftaußendreher kräftigen (Clamshell, Glute Bridge).");
        else ok("Die Knie bleiben über den Füßen.");
        var sy = symmetry(mean(reps.map(function (r) { return r.l; })), mean(reps.map(function (r) { return r.r; })));
        if (sy < 90) fix("Seitenunterschied in der Beugung (Symmetrie " + sy + " %).", "Gewicht gleichmäßig auf beide Füße, vor dem Spiegel üben. Einseitige Übungen (Ausfallschritt, Split Squat) gleichen Unterschiede aus.");
        var lean = mean(reps.map(function (r) { return r.agg ? r.agg.rumpf : 0; }));
        if (lean > 10) fix("Der Oberkörper neigt sich zur Seite (etwa " + Math.round(lean) + "°).", "Oft ein Zeichen, dass eine Seite mehr Last übernimmt. Bewusst mittig absenken, Blick geradeaus, Gewicht in der Fußmitte.");
      } else {
        var vl = mean(reps.map(function (r) { return r.agg ? r.agg.rumpf : 0; }));
        if (vl > 55) fix("Starke Vorlage des Oberkörpers (bis etwa " + Math.round(vl) + "° zur Senkrechten).", "Brust hoch, Blick etwas nach vorn unten, Knie weiter nach vorn erlauben. Oft fehlt Beweglichkeit im Sprunggelenk oder der Rumpf ist zu schwach: Goblet-Kniebeuge, Fersen leicht erhöht. Ein Teil der Vorlage ist normal und hängt von Körperbau ab.");
        else ok("Oberkörper bleibt aufrecht genug (bis etwa " + Math.round(vl) + "° Vorlage).");
      }
      var dw = mean(reps.map(function (r) { return r.agg ? r.agg.down : 1; }));
      if (dw < 0.8) fix("Du fällst schnell nach unten (etwa " + dw.toFixed(1) + " s).", "Etwa 2 Sekunden kontrolliert absenken, unten nicht abfedern, dann kraftvoll hoch. Das stabilisiert Knie und Rücken.");
      if (late) {
        var dd = thirds(reps, function (r) { return (r.l + r.r) / 2; });
        if (dd.first - dd.last > 12) fix("Die Tiefe lässt zum Ende nach.", "Satz beenden, wenn die Tiefe schwindet, Pause, neu ansetzen.");
      }
    } else if (test === "situp") {
      grenzen.push("Nicht sichtbar: Nackenhaltung und Zug an den Händen, Lendenwirbelsäule.");
      var up = mean(reps.map(function (r) { return r.l; }));
      if (up < 60) fix("Nicht ganz aufgerichtet (nur bis etwa " + Math.round(up) + "°).", "Rolle den Oberkörper bis etwa senkrecht hoch, Bauch anspannen. Füße fixieren (Sofa, Partner) hilft, Arme vor der Brust statt am Kopf ziehen.");
      else ok("Gut aufgerichtet.");
      var sw = mean(reps.map(function (r) { return r.dauer; }));
      if (sw < 1.2) fix("Sehr schnelle Wiederholungen (Ø " + sw.toFixed(1) + " s): wahrscheinlich mit Schwung.", "Langsam hoch und langsam ab, etwa 1 bis 2 Sekunden je Richtung, dann arbeitet der Bauch statt des Schwungs.");
    }
    return { items: items, grenzen: grenzen, quellen: true };
  }

  // Symmetry in percent: 100 = both sides equal.
  function symmetry(l, r) {
    var m = Math.max(l, r);
    return m > 0 ? round1(100 * Math.min(l, r) / m) : 100;
  }

  function summarize(test, reps) {
    var t = TESTS[test];
    var out = { test: test, name: t.name, wdh: reps.length, hinweise: [] };
    if (!reps.length) { out.hinweise.push("Keine Wiederholung erkannt. Bewege dich weiter und achte darauf, dass der ganze Körper sichtbar ist."); return out; }
    var avg = function (k) { return round1(reps.reduce(function (s, x) { return s + x[k]; }, 0) / reps.length); };
    out.links = avg("l"); out.rechts = avg("r");
    out.maxL = round1(Math.max.apply(null, reps.map(function (x) { return x.l; })));
    out.maxR = round1(Math.max.apply(null, reps.map(function (x) { return x.r; })));
    out.symmetrie = symmetry(out.links, out.rechts);
    if (t.single) out.symmetrie = null;
    out.dauer = avg("dauer");
    var ex = reps.map(function (x) { return x.extra; }).filter(Boolean);
    if (ex.length && ex[0].rumpf != null) out.rumpf = round1(ex.reduce(function (s, x) { return s + x.rumpf; }, 0) / ex.length);
    var kn = ex.map(function (x) { return x.knie; }).filter(function (x) { return x != null && !isNaN(x); });
    if (kn.length) out.knie = round1(kn.reduce(function (s, x) { return s + x; }, 0) / kn.length * 100) / 100;
    var best = (out.links + out.rechts) / 2;
    if (best < t.goal * 0.8) out.hinweise.push("Bewegungsausmaß unter dem Richtwert von " + t.goal + "°.");
    else out.hinweise.push("Bewegungsausmaß im Richtwert (ab " + t.goal + "°).");
    out.coach = coach(test, reps);
    if (test === "liegestuetz" || test === "situp") {
      var ln = reps.map(function (x) { return x.extra && x.extra.linie; }).filter(function (x) { return x != null && !isNaN(x); });
      if (ln.length) out.linie = round1(ln.reduce(function (s, x) { return s + x; }, 0) / ln.length);
      out.tiefste = out.maxL;
      out.hinweise = [];
      if (test === "situp") {
        out.hinweise = [out.maxL >= 60 ? "Gut aufgerichtet (bis " + Math.round(out.maxL) + "°)." : "Nicht ganz hoch: Oberkörper nur bis " + Math.round(out.maxL) + "° aufgerichtet, Ziel etwa 60° oder mehr."];
        var kurz = reps.filter(function (x) { return x.l < 50; }).length;
        if (kurz && kurz < reps.length) out.hinweise.push(kurz + " von " + reps.length + " Wiederholungen waren zu niedrig und zählen nicht sauber.");
        if (out.dauer < 1) out.hinweise.push("Sehr schnell: Schwung vermeiden, Bauch arbeiten lassen.");
        return out;
      }
      out.hinweise.push(out.maxL >= 80 ? "Tiefe gut: Ellbogen bis etwa 90° gebeugt." : "Nicht tief genug: Ellbogen nur bis etwa " + Math.round(180 - out.maxL) + "° gebeugt, Ziel etwa 90°.");
      var flach = reps.filter(function (x) { return x.l < 70; }).length;
      if (flach && flach < reps.length) out.hinweise.push(flach + " von " + reps.length + " Wiederholungen waren zu flach.");
      if (out.linie != null) out.hinweise.push(out.linie > 15 ? "Hüfte hängt durch (" + out.linie + "°). Bauch und Gesäß anspannen." : out.linie < -15 ? "Hüfte zu hoch (" + Math.abs(out.linie) + "°), Körper bleibt nicht in einer Linie." : "Körperlinie gerade (" + out.linie + "° Abweichung).");
      if (out.dauer < 1) out.hinweise.push("Sehr schnell: Lass dich kontrolliert absinken.");
      return out;
    }
    if (out.symmetrie < 90) out.hinweise.push("Seitenunterschied: " + (out.links > out.rechts ? "rechts" : "links") + " weniger Bewegung (Symmetrie " + out.symmetrie + " %).");
    else out.hinweise.push("Beide Seiten ähnlich (Symmetrie " + out.symmetrie + " %).");
    if (out.rumpf != null && test === "kniebeuge" && out.rumpf > 55) out.hinweise.push("Sehr starke Rumpfneigung nach vorn (" + out.rumpf + "°).");
    if (out.knie != null && out.knie < 0.85) out.hinweise.push("Knie fallen nach innen (Knieabstand " + Math.round(out.knie * 100) + " % des Fußabstands).");
    if (out.rumpf != null && test !== "kniebeuge" && out.rumpf > 12) out.hinweise.push("Oberkörper weicht aus (" + out.rumpf + "° von der Senkrechten), möglicherweise Ausweichbewegung.");
    return out;
  }

  // Exponential smoothing for noisy landmarks.
  function smoothLandmarks(prev, next, a) {
    if (!prev) return next.map(function (p) { return { x: p.x, y: p.y, z: p.z, visibility: p.visibility }; });
    return next.map(function (p, i) {
      var q = prev[i];
      return { x: q.x + a * (p.x - q.x), y: q.y + a * (p.y - q.y), z: q.z + a * ((p.z || 0) - (q.z || 0)), visibility: p.visibility };
    });
  }

  // ---- Comparison with a reference video (e.g. a trainer) ----
  var FEATURES = [
    { n: "linker Ellbogen", t: "ang" }, { n: "rechter Ellbogen", t: "ang" },
    { n: "linke Schulter", t: "ang" }, { n: "rechte Schulter", t: "ang" },
    { n: "linke Hand seitlich", t: "x", side: "l" }, { n: "linke Hand Höhe", t: "y" },
    { n: "rechte Hand seitlich", t: "x", side: "r" }, { n: "rechte Hand Höhe", t: "y" },
    { n: "Oberkörper", t: "rumpf" },
    { n: "linkes Knie", t: "ang" }, { n: "rechtes Knie", t: "ang" },
    { n: "Standbreite", t: "breite" },
    { n: "linker Unterarm", t: "unterarm" }, { n: "rechter Unterarm", t: "unterarm" },
    { n: "Schulterlinie", t: "schulter" }
  ];
  // Size-independent pose features of one frame: joint angles (/180) and hand positions in shoulder widths (/3).
  function poseFeatures(img, world) {
    if (!img || !visible(img, [LM.LS, LM.RS, LM.LE, LM.RE, LM.LW, LM.RW], 0.4)) return null;
    var src = world || img;
    var hips = visible(img, [LM.LH, LM.RH], 0.3);
    var w = Math.max(0.02, Math.abs(img[LM.LS].x - img[LM.RS].x));
    var c = { x: (img[LM.LS].x + img[LM.RS].x) / 2, y: (img[LM.LS].y + img[LM.RS].y) / 2 };
    var f = [
      angle(src[LM.LS], src[LM.LE], src[LM.LW]) / 180, angle(src[LM.RS], src[LM.RE], src[LM.RW]) / 180,
      hips ? angle(src[LM.LH], src[LM.LS], src[LM.LE]) / 180 : 0.5, hips ? angle(src[LM.RH], src[LM.RS], src[LM.RE]) / 180 : 0.5,
      (img[LM.LW].x - c.x) / w / 3, (img[LM.LW].y - c.y) / w / 3,
      (img[LM.RW].x - c.x) / w / 3, (img[LM.RW].y - c.y) / w / 3,
      hips ? trunkLean(src) / 45 : 0
    ];
    var legs = hips && visible(img, [LM.LK, LM.RK, LM.LA, LM.RA], 0.3);
    f.push(legs ? angle(src[LM.LH], src[LM.LK], src[LM.LA]) / 180 : 0.9, legs ? angle(src[LM.RH], src[LM.RK], src[LM.RA]) / 180 : 0.9);
    f.push(legs ? Math.min(1, Math.abs(img[LM.LA].x - img[LM.RA].x) / w / 4) : 0.3);
    // Forearm direction in the image (elbow to wrist) as angle from the vertical, left and right, in units of 180 degrees.
    var fa = function (E, W) { return Math.atan2(img[W].x - img[E].x, img[W].y - img[E].y) / Math.PI; };
    f.push(fa(LM.LE, LM.LW) / 2 + 0.5, fa(LM.RE, LM.RW) / 2 + 0.5);
    f.push(Math.atan2(img[LM.RS].y - img[LM.LS].y, Math.abs(img[LM.RS].x - img[LM.LS].x) || 1e-6) / Math.PI * 4 + 0.5);
    for (var i = 0; i < f.length; i++) if (isNaN(f[i])) return null;
    return f;
  }
  function mirrorFeatures(f) {
    return [f[1], f[0], f[3], f[2], -f[6], f[7], -f[4], f[5], f[8], f[10], f[9], f[11], 1 - f[13], 1 - f[12], 1 - f[14]];
  }
  function resample(a, max) {
    if (a.length <= max) return a;
    var out = [];
    for (var i = 0; i < max; i++) out.push(a[Math.round(i * (a.length - 1) / (max - 1))]);
    return out;
  }
  function dist(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; }
  // Dynamic time warping: aligns two series in time, so that tempo does not matter. Returns the mean frame distance and the path.
  function dtw(a, b) {
    var n = a.length, m = b.length, INF = 1e9, i, j;
    var D = [], P = [];
    for (i = 0; i <= n; i++) { D.push(new Float64Array(m + 1).fill(INF)); P.push(new Int8Array(m + 1)); }
    D[0][0] = 0;
    for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) {
      var c = dist(a[i - 1], b[j - 1]), d0 = D[i - 1][j - 1], d1 = D[i - 1][j], d2 = D[i][j - 1], best = d0, k = 0;
      if (d1 < best) { best = d1; k = 1; } if (d2 < best) { best = d2; k = 2; }
      D[i][j] = c + best; P[i][j] = k;
    }
    var path = [], x = n, y = m;
    while (x > 0 && y > 0) { path.push([x - 1, y - 1]); var k2 = P[x][y]; if (k2 === 0) { x--; y--; } else if (k2 === 1) x--; else y--; }
    path.reverse();
    return { cost: D[n][m] / path.length, path: path };
  }
  function hintFor(f, idx, diff) {
    var deg = Math.round(Math.abs(diff) * 180);
    if (f.t === "ang") return "Dein " + f.n + " ist im Mittel " + deg + "° " + (diff > 0 ? "gestreckter" : "stärker gebeugt") + " als in der Referenz.";
    if (f.t === "breite") return "Dein Stand ist im Mittel " + Math.round(Math.abs(diff) * 4 * 10) / 10 + " Schulterbreiten " + (diff > 0 ? "breiter" : "enger") + " als in der Referenz.";
    if (f.t === "unterarm") return "Dein " + f.n + " zeigt im Mittel " + Math.round(Math.abs(diff) * 360) + "° anders (Auftreffrichtung, im Bild gemessen).";
    if (f.t === "schulter") return "Deine Schulterlinie ist im Mittel " + Math.round(Math.abs(diff) * 45) + "° stärker verkippt als in der Referenz.";
    if (f.t === "y") return "Deine " + f.n.replace(" Höhe", "") + " ist im Mittel " + Math.round(Math.abs(diff) * 3 * 10) / 10 + " Schulterbreiten " + (diff > 0 ? "tiefer" : "höher") + ".";
    if (f.t === "x") { var out = f.side === "l" ? diff > 0 : diff < 0; return "Deine " + f.n.replace(" seitlich", "") + " ist im Mittel " + Math.round(Math.abs(diff) * 3 * 10) / 10 + " Schulterbreiten weiter " + (out ? "außen" : "innen") + "."; }
    return "Dein Oberkörper ist im Mittel " + Math.round(Math.abs(diff) * 45) + "° " + (diff > 0 ? "stärker geneigt" : "aufrechter") + " als in der Referenz.";
  }
  // Compares own series with the reference. Both are arrays of feature vectors (about 8 per second).
  function compareSeries(ref, own, refSec, ownSec) {
    if (!ref || !own || ref.length < 5 || own.length < 5) return null;
    var r = resample(ref, 300), o = resample(own, 300);
    var plain = dtw(r, o), mir = dtw(r, o.map(mirrorFeatures));
    var mirrored = mir.cost < plain.cost * 0.9, use = mirrored ? mir : plain, ow = mirrored ? o.map(mirrorFeatures) : o;
    var nf = FEATURES.length, sum = new Array(nf).fill(0), abs = new Array(nf).fill(0);
    use.path.forEach(function (p) { for (var k = 0; k < nf; k++) { var d = ow[p[1]][k] - r[p[0]][k]; sum[k] += d; abs[k] += Math.abs(d); } });
    var rows = FEATURES.map(function (f, k) { return { name: f.n, diff: sum[k] / use.path.length, abs: abs[k] / use.path.length, k: k }; });
    var top = rows.map(function (x) { return x.abs; }).sort(function (a, b) { return b - a; }).slice(0, 3);
    var cost = 0.3 * use.cost + 0.7 * (top[0] + top[1] + top[2]) / 3;
    var score = Math.max(0, Math.min(100, Math.round(100 * (1 - cost / 0.12))));
    var speedOf = function (ser, sec) {
      if (!sec || ser.length < 3) return null;
      var fps = ser.length / sec, v = [];
      for (var i = 1; i < ser.length; i++) {
        var a = ser[i - 1], b = ser[i];
        v.push(Math.max(Math.hypot(b[4] - a[4], b[5] - a[5]), Math.hypot(b[6] - a[6], b[7] - a[7])) * 3 * fps);
      }
      v.sort(function (x, y) { return x - y; });
      return v[Math.floor(v.length * 0.95)];
    };
    var sr = speedOf(ref, refSec), so = speedOf(own, ownSec);
    var tempo = refSec > 0 && ownSec > 0 ? Math.round(100 * ownSec / refSec) : null;
    var hinweise = [];
    if (mirrored) hinweise.push("Dein Video passt spiegelverkehrt besser (z. B. Selfie-Ansicht gegenüber Trainer). Es wurde gespiegelt verglichen.");
    rows.slice().sort(function (a, b) { return b.abs - a.abs; }).slice(0, 3).forEach(function (row) {
      var f = FEATURES[row.k]; if (row.abs < 0.04) return;
      hinweise.push(hintFor(f, row.k, row.diff));
    });
    if (sr && so) hinweise.push(so < sr * 0.8 ? "Deine Hände sind in den schnellsten Momenten etwa " + Math.round(100 - 100 * so / sr) + " % langsamer (Spitzentempo, nicht die Wucht)." : so > sr * 1.25 ? "Deine Hände sind in den schnellsten Momenten etwa " + Math.round(100 * so / sr - 100) + " % schneller." : "Spitzentempo der Hände ähnlich.");
    if (tempo != null) hinweise.push(tempo > 115 ? "Du brauchst " + (tempo - 100) + " % länger als die Referenz." : tempo < 85 ? "Du bist " + (100 - tempo) + " % schneller als die Referenz." : "Tempo ähnlich wie die Referenz.");
    if (!hinweise.some(function (h) { return h.indexOf("Dein ") === 0 || h.indexOf("Deine ") === 0; })) hinweise.unshift("Keine größeren Abweichungen bei Gelenkwinkeln und Handpositionen.");
    hinweise.push("Vergleich nach Gelenkwinkeln, Haltung, Stand und Handpositionen, zeitlich angeglichen. Am besten passt es bei ähnlichem Blickwinkel (beide von vorn). Aus einer Kamera nicht messbar: Gewichtsverlagerung, Kraftübertragung, Wucht und der echte Auftreffwinkel in der Tiefe.");
    return { score: score, speedRatio: sr && so ? Math.round(100 * so / sr) : null, mirrored: mirrored, tempo: tempo, hinweise: hinweise, rows: rows };
  }

  var api = { poseFeatures: poseFeatures, mirrorFeatures: mirrorFeatures, dtw: dtw, compareSeries: compareSeries, makeCounter: makeCounter, summarizeAny: summarizeAny, BoxCounter: BoxCounter, LM: LM, TESTS: TESTS, angle: angle, vecAngle: vecAngle, trunkLean: trunkLean, frameValues: frameValues, RepCounter: RepCounter, symmetry: symmetry, summarize: summarize, smoothLandmarks: smoothLandmarks };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Bewegung = api;
})(typeof window !== "undefined" ? window : globalThis);
