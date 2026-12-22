/**
 * Integrity checks across the four layers. Run by `npm run validate` and in CI.
 * Every cross-layer link must resolve, IDs must be unique, and reviewed items must name a reviewer.
 */
import { buildIndex } from "./index";
import type { Corpus, Review } from "./types";

export type Issue = { level: "error" | "warning"; where: string; message: string };

export function validateCorpus(corpus: Corpus): Issue[] {
  const issues: Issue[] = [];
  const error = (where: string, message: string) => issues.push({ level: "error", where, message });
  const warn = (where: string, message: string) => issues.push({ level: "warning", where, message });
  const index = buildIndex(corpus);

  const seen = new Map<string, string>();
  const unique = (id: string, kind: string) => {
    if (seen.has(id)) error(id, `duplicate ID (${kind}; already used by a ${seen.get(id)})`);
    else seen.set(id, kind);
  };
  const prefixed = (id: string, prefix: string, kind: string) => {
    if (!id.startsWith(prefix)) error(id, `${kind} IDs must start with "${prefix}"`);
  };
  const checkReview = (where: string, review: Review | undefined) => {
    if (!review) return error(where, "missing review block");
    if (review.status === "verified" && !review.reviewedBy) error(where, "verified without reviewedBy");
  };
  const checkRefs = (where: string, refs: string[]) => {
    for (const r of refs) if (!index.referenceUnits.has(r)) error(where, `unknown reference unit "${r}"`);
  };

  // Layer 1: references
  for (const ref of corpus.references) {
    prefixed(ref.id, "ref.", "Reference");
    unique(ref.id, "reference");
    if (!ref.licence) error(ref.id, "missing licence");
    if (ref.supersededBy && !index.references.has(ref.supersededBy)) {
      error(ref.id, `supersededBy points to unknown reference "${ref.supersededBy}"`);
    }
    const keys = new Set<string>();
    for (const unit of ref.units ?? []) {
      if (keys.has(unit.key)) error(`${ref.id}#${unit.key}`, "duplicate unit key");
      keys.add(unit.key);
      if (unit.text === undefined) error(`${ref.id}#${unit.key}`, "text must be a string or null (null = link out)");
    }
  }

  // Layer 2: syllabus
  for (const program of corpus.programs) {
    prefixed(program.id, "prog.", "Program");
    unique(program.id, "program");
    for (const course of program.courses) {
      unique(course.id, "course");
      for (const unit of course.units) {
        unique(unit.id, "unit");
        if (!unit.id.startsWith(`${course.id}.`)) error(unit.id, `unit ID must start with its course ID "${course.id}."`);
        for (const topic of unit.topics) {
          unique(topic.id, "topic");
          if (!topic.id.startsWith(`${unit.id}.`)) error(topic.id, `topic ID must start with its unit ID "${unit.id}."`);
          checkRefs(topic.id, topic.references ?? []);
          for (const p of topic.prerequisites ?? []) {
            if (!index.topics.has(p)) error(topic.id, `unknown prerequisite topic "${p}"`);
          }
          if (!topic.outcomes?.length) warn(topic.id, "topic has no learning outcomes yet");
          for (const o of topic.outcomes ?? []) {
            unique(o.id, "outcome");
            if (!o.id.startsWith(`${topic.id}.`)) error(o.id, `outcome ID must start with its topic ID "${topic.id}."`);
          }
        }
      }
    }
  }

  // Layer 3: notes
  for (const note of corpus.notes) {
    prefixed(note.id, "note.", "Note");
    unique(note.id, "note");
    checkReview(note.id, note.review);
    if (!note.topics?.length) error(note.id, "note serves no syllabus topic");
    for (const t of note.topics ?? []) if (!index.topics.has(t)) error(note.id, `unknown topic "${t}"`);
    checkRefs(note.id, note.references ?? []);
    if (!note.facets.summary) warn(note.id, "no summary facet");
  }

  // Layer 4: question banks
  for (const bank of corpus.banks) {
    prefixed(bank.id, "qb.", "Question bank");
    unique(bank.id, "question bank");
    for (const q of bank.questions) {
      prefixed(q.id, "q.", "Question");
      unique(q.id, "question");
      checkReview(q.id, q.review);
      if (!q.origin) error(q.id, "missing origin");
      if (!q.outcomes?.length) error(q.id, "question assesses no outcome");
      for (const o of q.outcomes ?? []) if (!index.outcomes.has(o)) error(q.id, `unknown outcome "${o}"`);
      for (const n of q.notes ?? []) if (!index.notes.has(n)) error(q.id, `unknown note "${n}"`);
      checkRefs(q.id, q.references ?? []);
      if (q.type === "mcq") {
        if (!Array.isArray(q.options) || q.options.length < 2) error(q.id, "MCQ needs at least two options");
        else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) {
          error(q.id, "MCQ answer index out of range");
        }
      } else {
        const total = (q.rubric ?? []).reduce((s, r) => s + r.marks, 0);
        if (total !== q.marks) error(q.id, `rubric marks (${total}) do not add up to marks (${q.marks})`);
      }
    }
  }

  // Coverage warnings: outcomes nobody assesses.
  const assessed = new Set([...index.questions.values()].flatMap((q) => q.outcomes));
  for (const [id] of index.outcomes) if (!assessed.has(id)) warn(id, "outcome has no questions yet");

  return issues;
}
