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
    view: "Von vorn in Boxstellung, Handy in Brusthöhe 2 bis 3 m entfernt, Arme und Kopf im Bild.",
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
    var t = TESTS.boxen;
    if (!visible(lm, t.need, 0.4)) return null;
    var el = angle(lm[LM.LS], lm[LM.LE], lm[LM.LW]), er = angle(lm[LM.RS], lm[LM.RE], lm[LM.RW]);
    if (isNaN(el) || isNaN(er)) return null;
    var sh = (lm[LM.LS].y + lm[LM.RS].y) / 2, hp = (lm[LM.LH].y + lm[LM.RH].y) / 2, torso = hp - sh;
    var guard = function (w) { return w.y < sh + 0.3 * torso; };
    return { l: el, r: er, signal: Math.max(el, er), extra: { guardL: guard(lm[LM.LW]), guardR: guard(lm[LM.RW]), rumpf: trunkLean(lm) } };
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
  }
  RepCounter.prototype.push = function (v, time) {
    if (!v) return null;
    var t = this.t;
    if (!this.cur) {
      if (v.signal >= t.hi) this.cur = { start: time, peak: v };
    } else {
      if (v.signal > this.cur.peak.signal) this.cur.peak = v;
      this.cur.maxL = Math.max(this.cur.maxL || 0, v.l);
      this.cur.maxR = Math.max(this.cur.maxR || 0, v.r);
      if (v.signal <= t.lo) {
        var c = this.cur; this.cur = null;
        var rep = { nr: this.reps.length + 1, l: round1(c.maxL), r: round1(c.maxR), dauer: round1((time - c.start) / 1000), extra: c.peak.extra };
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
    if (out.rumpf != null && test === "kniebeuge" && out.rumpf > 35) out.hinweise.push("Starke Rumpfneigung nach vorn (" + out.rumpf + "°).");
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

  var api = { makeCounter: makeCounter, summarizeAny: summarizeAny, BoxCounter: BoxCounter, LM: LM, TESTS: TESTS, angle: angle, vecAngle: vecAngle, trunkLean: trunkLean, frameValues: frameValues, RepCounter: RepCounter, symmetry: symmetry, summarize: summarize, smoothLandmarks: smoothLandmarks };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Bewegung = api;
})(typeof window !== "undefined" ? window : globalThis);
