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
  const lm = pose(30); lm[B.LM.LK].visibility = 0.1;
  assert.strictEqual(B.frameValues("kniebeuge", lm), null);
});

test("summarize: Seitenunterschied wird gemeldet", () => {
  const s = B.summarize("schulter", [{nr:1,l:120,r:80,dauer:2,extra:{rumpf:3}},{nr:2,l:118,r:82,dauer:2,extra:{rumpf:4}}]);
  assert.ok(s.symmetrie < 90);
  assert.ok(s.hinweise.some(h => h.includes("rechts weniger")));
  assert.strictEqual(B.summarize("huefte", []).wdh, 0);
});

test("symmetry", () => { assert.strictEqual(B.symmetry(100,100), 100); assert.strictEqual(B.symmetry(50,100), 50); });
