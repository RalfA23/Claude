const test = require("node:test");
const assert = require("node:assert");
const B = require("../src/logik.js");

test("angle: rechter Winkel und gestreckt", () => {
  assert.ok(Math.abs(B.angle({x:1,y:0,z:0},{x:0,y:0,z:0},{x:0,y:1,z:0}) - 90) < 1e-9);
  assert.ok(Math.abs(B.angle({x:-1,y:0,z:0},{x:0,y:0,z:0},{x:1,y:0,z:0}) - 180) < 1e-9);
});

function pose(kneeBend) {
  // Frontal pose; knee flexion via ankle x-shift is enough for a 2D leg: hip above knee, ankle rotated.
  const lm = Array.from({length:33}, () => ({x:0.5,y:0.5,z:0,visibility:1}));
  const set = (i,x,y) => { lm[i] = {x,y,z:0,visibility:1}; };
  const rad = kneeBend * Math.PI / 180;
  [["l",0.4,B.LM.LH,B.LM.LK,B.LM.LA,B.LM.LS],["r",0.6,B.LM.RH,B.LM.RK,B.LM.RA,B.LM.RS]].forEach(([_,x,h,k,a,s]) => {
    set(s,x,0.2); set(h,x,0.5); set(k,x,0.7);
    set(a,x + 0.2*Math.sin(rad), 0.7 + 0.2*Math.cos(rad));
  });
  return lm;
}

test("Kniebeuge: Winkel entspricht Beugung", () => {
  const v = B.frameValues("kniebeuge", pose(60));
  assert.ok(Math.abs(v.l - 60) < 0.5 && Math.abs(v.r - 60) < 0.5);
  const s = B.frameValues("kniebeuge", pose(0));
  assert.ok(s.signal < 1);
});

test("RepCounter zaehlt Wiederholungen", () => {
  const c = B.RepCounter ? new B.RepCounter("kniebeuge") : null;
  let t = 0;
  for (let rep = 0; rep < 3; rep++) {
    for (const a of [0, 20, 50, 80, 50, 20, 0]) { c.push(B.frameValues("kniebeuge", pose(a)), (t += 200)); }
  }
  assert.strictEqual(c.reps.length, 3);
  assert.ok(c.reps[0].l > 70);
});

test("Unsichtbare Punkte ergeben null", () => {
  const lm = pose(30); lm[B.LM.LK].visibility = 0.1; lm[B.LM.RK].visibility = 0.1;
  assert.strictEqual(B.frameValues("kniebeuge", lm), null);
});

test("summarize: Seitenunterschied wird gemeldet", () => {
  const s = B.summarize("schulter", [{nr:1,l:120,r:80,dauer:2,extra:{rumpf:3}},{nr:2,l:118,r:82,dauer:2,extra:{rumpf:4}}]);
  assert.ok(s.symmetrie < 90);
  assert.ok(s.hinweise.some(h => h.includes("rechts weniger")));
  assert.strictEqual(B.summarize("huefte", []).wdh, 0);
});

test("symmetry", () => { assert.strictEqual(B.symmetry(100,100), 100); assert.strictEqual(B.symmetry(50,100), 50); });

function side(flexElbow, hipSag) {
  // Side view push-up pose, body horizontal along x. Shoulder left, ankle right.
  const lm = Array.from({length:33}, () => ({x:0.5,y:0.5,z:0,visibility:1}));
  const set = (i,x,y) => { lm[i] = {x,y,z:0,visibility:1}; };
  const r = flexElbow * Math.PI / 180;
  for (const [S,E,W,H,A] of [[B.LM.LS,B.LM.LE,B.LM.LW,B.LM.LH,B.LM.LA],[B.LM.RS,B.LM.RE,B.LM.RW,B.LM.RH,B.LM.RA]]) {
    set(S,0.3,0.5); set(A,0.9,0.5); set(H,0.6,0.5+hipSag);
    // upper arm down from shoulder, forearm bent by flexElbow from straight
    set(E,0.3,0.5+0.1); set(W,0.3+0.1*Math.sin(r),0.6+0.1*Math.cos(r));
  }
  return lm;
}
test("Liegestuetz: Beugung und Huefte", () => {
  const v = B.frameValues("liegestuetz", side(0, 0));
  assert.ok(v.signal < 1);
  const w = B.frameValues("liegestuetz", side(90, 0.1));
  assert.ok(Math.abs(w.signal - 90) < 1);
  assert.ok(w.extra.linie > 10);
  const c = B.makeCounter("liegestuetz");
  let t = 0;
  for (let i = 0; i < 4; i++) for (const a of [0, 30, 60, 90, 60, 30, 0]) c.push(B.frameValues("liegestuetz", side(a, 0.02)), (t += 150));
  assert.strictEqual(c.reps.length, 4);
  const s = B.summarizeAny("liegestuetz", c, t);
  assert.strictEqual(s.wdh, 4);
  assert.ok(s.hinweise.length >= 2);
});

test("Boxen zaehlt Schlaege je Hand und Deckung", () => {
  const lm = (el, er) => {
    const p = Array.from({length:33}, () => ({x:0.5,y:0.5,z:0,visibility:1}));
    const set = (i,x,y) => { p[i] = {x,y,z:0,visibility:1}; };
    set(B.LM.LS,0.4,0.3); set(B.LM.RS,0.6,0.3); set(B.LM.LH,0.42,0.6); set(B.LM.RH,0.58,0.6);
    const arm = (S,E,W,x,ang) => { const r = ang*Math.PI/180; set(E,x,0.4); set(W,x+0.1*Math.sin(Math.PI-r),0.4+0.1*Math.cos(Math.PI-r)); };
    arm(0,B.LM.LE,B.LM.LW,0.4,el); arm(0,B.LM.RE,B.LM.RW,0.6,er);
    return p;
  };
  const c = B.makeCounter("boxen"); let t = 0;
  for (let i = 0; i < 3; i++) for (const a of [60, 100, 170, 100, 60]) c.push(B.frameValues("boxen", lm(a, 60)), (t += 100));
  for (let i = 0; i < 2; i++) for (const a of [60, 100, 170, 100, 60]) c.push(B.frameValues("boxen", lm(60, a)), (t += 100));
  const s = B.summarizeAny("boxen", c, t);
  assert.strictEqual(s.schlaegeL, 3);
  assert.strictEqual(s.schlaegeR, 2);
  assert.ok(s.hinweise.some(h => h.includes("Nicht messbar")));
});

test("Sit-up zaehlt", () => {
  const lm = (deg) => {
    const p = Array.from({length:33}, () => ({x:0.5,y:0.5,z:0,visibility:1}));
    const r = deg*Math.PI/180;
    for (const [S,H,K] of [[B.LM.LS,B.LM.LH,B.LM.LK],[B.LM.RS,B.LM.RH,B.LM.RK]]) {
      p[H] = {x:0.5,y:0.8,z:0,visibility:1}; p[K] = {x:0.7,y:0.6,z:0,visibility:1};
      p[S] = {x:0.5-0.3*Math.cos(r),y:0.8-0.3*Math.sin(r),z:0,visibility:1};
    }
    return p;
  };
  const c = B.makeCounter("situp"); let t = 0;
  for (let i = 0; i < 3; i++) for (const a of [5, 30, 60, 75, 60, 30, 5]) c.push(B.frameValues("situp", lm(a)), (t += 300));
  assert.strictEqual(c.reps.length, 3);
  assert.ok(B.summarizeAny("situp", c, t).hinweise[0].includes("Gut"));
});

function wave(n, phase, amp, mirror) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = i / n * Math.PI * 4 + phase, a = 0.5 + amp * Math.sin(t);
    out.push([a, 0.5, 0.5, 0.5, 0.2 + 0.1 * Math.sin(t), 0.1, -0.2, 0.1, 0.05, 0.9, 0.9, 0.3, 0.5, 0.5, 0.5]);
  }
  return mirror ? out.map(B.mirrorFeatures) : out;
}
test("Vergleich: gleiche Bewegung in anderem Tempo passt gut", () => {
  const ref = wave(120, 0, 0.3), own = wave(200, 0, 0.3);
  const r = B.compareSeries(ref, own, 12, 20);
  assert.ok(r.score >= 85, "score " + r.score);
  assert.ok(r.tempo > 150);
});
test("Vergleich: andere Bewegung wird schlechter bewertet", () => {
  const ref = wave(120, 0, 0.3), own = wave(120, 0, 0.05);
  const good = B.compareSeries(ref, wave(120, 0, 0.3), 12, 12).score;
  const bad = B.compareSeries(ref, own, 12, 12);
  assert.ok(bad.score < good - 15);
  assert.ok(bad.hinweise.some(h => h.includes("Ellbogen")));
});
test("Vergleich: spiegelverkehrt wird erkannt", () => {
  const ref = wave(120, 0, 0.3);
  ref.forEach(f => { f[0] = 0.5 + (f[0]-0.5); f[1] = 0.8 - (f[0]-0.5); });
  const r = B.compareSeries(ref, ref.map(B.mirrorFeatures), 12, 12);
  assert.ok(r.mirrored);
  assert.ok(r.score >= 85);
});

test("Coach: Liegestuetz mit haengender Huefte und wenig Tiefe", () => {
  const c = B.makeCounter("liegestuetz"); let t = 0;
  for (let i = 0; i < 4; i++) for (const a of [0, 20, 40, 55, 40, 20, 0]) c.push(B.frameValues("liegestuetz", side(a, 0.15)), (t += 200));
  const s = B.summarizeAny("liegestuetz", c, t);
  const fixes = s.coach.items.filter(i => i.typ === "fix");
  assert.ok(fixes.some(f => f.text.includes("Zu wenig Tiefe") && f.tipp));
  assert.ok(fixes.some(f => f.text.includes("Hüfte hängt durch")));
});

test("Coach: Kniebeuge mit Knie nach innen", () => {
  const c = B.makeCounter("kniebeuge"); let t = 0;
  for (let i = 0; i < 3; i++) for (const a of [0, 30, 70, 100, 70, 30, 0]) {
    const lm = pose(a); lm[B.LM.LK].x += 0.0008 * a; lm[B.LM.RK].x -= 0.0008 * a;
    c.push(B.frameValues("kniebeuge", lm), (t += 300));
  }
  const s = B.summarizeAny("kniebeuge", c, t);
  assert.ok(s.coach.items.some(f => f.typ === "fix" && f.text.includes("Knie fallen nach innen")));
  assert.ok(s.coach.grenzen.length >= 1);
});

test("Coach: zu wenige Wiederholungen ergeben nichts", () => {
  assert.ok(B.summarize("liegestuetz", [{nr:1,l:90,r:90,dauer:2,extra:{linie:0}}]).coach.zuWenig);
});
