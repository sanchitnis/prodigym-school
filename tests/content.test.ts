import { test } from "node:test";
import assert from "node:assert/strict";
import { loadCorpus, parseNote } from "../src/lib/content/load";
import { buildIndex, coverage, questionsForTopic, toPrompt } from "../src/lib/content/index";
import { validateCorpus } from "../src/lib/content/validate";
import type { Corpus } from "../src/lib/content/types";

const corpus = loadCorpus();
const index = buildIndex(corpus);

test("the shipped content has no integrity errors", () => {
  const errors = validateCorpus(corpus).filter((i) => i.level === "error");
  assert.deepEqual(errors, []);
});

test("every layer is loaded and indexed", () => {
  assert.ok(index.referenceUnits.has("ref.euclid-elements-heath#I.47"));
  assert.ok(index.topics.has("math-8.geometry.pythagoras"));
  assert.ok(index.notes.has("note.math.pythagoras-theorem"));
  assert.ok(questionsForTopic(index, "math-8.geometry.pythagoras").length >= 3);
});

test("prompts sent to the browser carry no answer key, explanation or rubric", () => {
  for (const q of index.questions.values()) {
    const p = toPrompt(q) as Record<string, unknown>;
    assert.equal("answer" in p, false, q.id);
    assert.equal("explanation" in p, false, q.id);
    assert.equal("rubric" in p, false, q.id);
  }
});

test("coverage counts outcomes that have questions", () => {
  const row = coverage(index).find((r) => r.topicId === "math-8.geometry.pythagoras");
  assert.ok(row);
  assert.equal(row.outcomes, 3);
  assert.equal(row.outcomesAssessed, 3);
  assert.equal(row.facultyNotes, 1);
});

test("parseNote splits facets and rejects unknown ones", () => {
  const note = parseNote("---\nid: note.x.y\n---\n## summary\nHello\n\n## key-points\n- a\n");
  assert.equal(note.facets.summary, "Hello");
  assert.equal(note.facets["key-points"], "- a");
  assert.throws(() => parseNote("---\nid: note.x.y\n---\n## gossip\nNo\n"), /unknown facet/);
});

test("the validator catches broken links across layers", () => {
  const broken: Corpus = structuredClone(corpus);
  broken.banks[0].questions[0].outcomes = ["math-8.nowhere.lo1"];
  broken.notes[0].references = ["ref.missing#1"];
  const q = broken.banks[0].questions[1];
  if (q.type === "mcq") q.answer = 9;
  broken.notes[1].review = { status: "verified" };
  const messages = validateCorpus(broken).filter((i) => i.level === "error").map((i) => i.message);
  assert.ok(messages.some((m) => m.includes('unknown outcome "math-8.nowhere.lo1"')));
  assert.ok(messages.some((m) => m.includes('unknown reference unit "ref.missing#1"')));
  assert.ok(messages.some((m) => m.includes("answer index out of range")));
  assert.ok(messages.some((m) => m.includes("verified without reviewedBy")));
});
