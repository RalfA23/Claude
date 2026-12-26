import test from "node:test";
import assert from "node:assert/strict";
import { CASES } from "../src/fall.js";
import { checkAnswer, hintCount, finalCount, stars, rank } from "../src/engine.js";

test("jeder Fall ist in sich stimmig", () => {
  for (const c of CASES) {
    assert.ok(c.docs.length >= 4 && c.questions.length === c.tasks.length);
    assert.equal(new Set(c.docs.map(d => d.id)).size, c.docs.length);
    for (const d of c.docs) { assert.equal(d.hints.length, 3, d.id); assert.ok(d.body.length > 100); }
    for (const q of c.questions) {
      assert.equal(q.opts.length, 4);
      assert.equal(q.wrong.length, 4);
      assert.ok(q.right >= 0 && q.right < 4);
      q.opts.forEach((_, i) => { if (i !== q.right) assert.ok(q.wrong[i].length > 10, q.q + " " + i); });
    }
  }
});

test("Antworten werden geprüft", () => {
  const c = CASES[0];
  assert.equal(checkAnswer(c, 3, 3).ok, true);
  const r = checkAnswer(c, 3, 0);
  assert.equal(r.ok, false); assert.ok(r.text.length > 10);
  assert.equal(checkAnswer(c, 9, 0).ok, false);
});

test("Sterne und Rang", () => {
  assert.equal(stars({}, 0), 3);
  assert.equal(stars({ a: 2, b: 1 }, 0), 3);
  assert.equal(stars({ a: 3 }, 0), 2);
  assert.equal(stars({ a: 3, b: 2, c: 1, d: 1 }, 0), 2);
  assert.equal(stars({ a: 3, b: 3, c: 3, d: 3, e: 3 }, 0), 1);
  assert.equal(stars({}, 4), 2);
  assert.equal(hintCount({ a: 2, b: 3 }), 5);
  assert.equal(finalCount({ a: 2, b: 3 }), 1);
  assert.equal(rank(3), "Meisterdetektiv");
});
