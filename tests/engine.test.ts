import { test } from "node:test";
import assert from "node:assert/strict";
import { loadCorpus } from "../src/lib/content/load";
import { buildIndex } from "../src/lib/content/index";
import { band, emptyState, isUnlocked, outcomeMastery, planSession, recordAnswer, topicMastery } from "../src/lib/engine";

const index = buildIndex(loadCorpus());
const DAY = 24 * 60 * 60 * 1000;
const T0 = Date.UTC(2026, 0, 5);

test("intervals grow with consecutive correct answers and reset on a lapse", () => {
  let s = emptyState();
  s = recordAnswer(s, "q.a", true, T0);
  assert.equal(s.items["q.a"].intervalDays, 1);
  s = recordAnswer(s, "q.a", true, T0 + DAY);
  assert.equal(s.items["q.a"].intervalDays, 3);
  s = recordAnswer(s, "q.a", true, T0 + 4 * DAY);
  assert.ok(s.items["q.a"].intervalDays > 3);
  s = recordAnswer(s, "q.a", false, T0 + 20 * DAY);
  assert.equal(s.items["q.a"].intervalDays, 0);
  assert.equal(s.items["q.a"].lapses, 1);
  assert.equal(s.items["q.a"].due, T0 + 20 * DAY + 10 * 60 * 1000);
});

test("recordAnswer does not mutate the previous state", () => {
  const s0 = emptyState();
  const s1 = recordAnswer(s0, "q.a", true, T0);
  assert.deepEqual(s0.items, {});
  assert.ok(s1.items["q.a"]);
});

test("a topic unlocks once its prerequisite is secure", () => {
  const pyth = "math-8.geometry.pythagoras";
  let s = emptyState();
  assert.equal(isUnlocked(s, index, pyth), false);
  for (let i = 0; i < 3; i++) s = recordAnswer(s, "q.math-8.right-triangles.001", true, T0 + i * DAY);
  assert.equal(outcomeMastery(s, index, "math-8.geometry.right-triangles.lo1"), 1);
  assert.equal(isUnlocked(s, index, pyth), true);
});

test("a new learner's session only offers the unlocked first topic", () => {
  const plan = planSession(emptyState(), index, { now: T0, size: 10 });
  assert.deepEqual(plan.review, []);
  assert.deepEqual(plan.fresh, ["q.math-8.right-triangles.001"]);
});

test("due reviews come before fresh questions", () => {
  let s = recordAnswer(emptyState(), "q.math-8.right-triangles.001", false, T0);
  const plan = planSession(s, index, { now: T0 + DAY, size: 10 });
  assert.deepEqual(plan.review, ["q.math-8.right-triangles.001"]);
  s = recordAnswer(s, "q.math-8.right-triangles.001", true, T0 + DAY);
  assert.equal(topicMastery(s, index, "math-8.geometry.right-triangles") > 0, true);
});

test("bands", () => {
  assert.equal(band(0), "not started");
  assert.equal(band(0.2), "beginning");
  assert.equal(band(0.5), "developing");
  assert.equal(band(0.8), "secure");
  assert.equal(band(1), "mastered");
});
