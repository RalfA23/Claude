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

  // Reads the values of one frame; null if the needed points are not visible.
  function frameValues(test, lm) {
    var t = TESTS[test];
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
    out.dauer = avg("dauer");
    var ex = reps.map(function (x) { return x.extra; }).filter(Boolean);
    if (ex.length && ex[0].rumpf != null) out.rumpf = round1(ex.reduce(function (s, x) { return s + x.rumpf; }, 0) / ex.length);
    var kn = ex.map(function (x) { return x.knie; }).filter(function (x) { return x != null && !isNaN(x); });
    if (kn.length) out.knie = round1(kn.reduce(function (s, x) { return s + x; }, 0) / kn.length * 100) / 100;
    var best = (out.links + out.rechts) / 2;
    if (best < t.goal * 0.8) out.hinweise.push("Bewegungsausmaß unter dem Richtwert von " + t.goal + "°.");
    else out.hinweise.push("Bewegungsausmaß im Richtwert (ab " + t.goal + "°).");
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

  var api = { LM: LM, TESTS: TESTS, angle: angle, vecAngle: vecAngle, trunkLean: trunkLean, frameValues: frameValues, RepCounter: RepCounter, symmetry: symmetry, summarize: summarize, smoothLandmarks: smoothLandmarks };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Bewegung = api;
})(typeof window !== "undefined" ? window : globalThis);
