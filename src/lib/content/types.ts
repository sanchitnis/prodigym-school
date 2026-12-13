/**
 * The four content layers.
 *
 *   Layer 1  references       the underlying source material (textbooks, standards,
 *                             primary texts, statutes, datasets), split into citable units
 *   Layer 2  syllabus         what a school must teach: program > course > unit > topic > outcome
 *   Layer 3  notes            domain study notes written by faculty, one note per idea
 *   Layer 4  question banks   practice and assessment items
 *
 * Dependencies point downward only: questions cite outcomes, notes and reference units;
 * notes cite topics and reference units; syllabus topics cite reference units;
 * references cite nothing. Everything is joined by stable string IDs, never by position.
 */

/** Editorial state shared by every authored item. Nothing reaches learners as "verified" without a named reviewer. */
export type ReviewStatus = "draft" | "in-review" | "verified" | "retired";

export type Review = {
  status: ReviewStatus;
  /** Faculty member who verified the item, required when status is "verified". */
  reviewedBy?: string;
  /** ISO date of the review. */
  reviewedOn?: string;
};

/* ───────────────────────── Layer 1: references ───────────────────────── */

export type ReferenceKind =
  | "textbook"
  | "primary-text"
  | "standard"
  | "statute"
  | "dataset"
  | "article"
  | "other";

/** A source document, e.g. a textbook edition or a curriculum framework. */
export type Reference = {
  /** Stable ID, prefix "ref.", e.g. "ref.euclid-elements-heath". */
  id: string;
  title: string;
  kind: ReferenceKind;
  authors?: string[];
  edition?: string;
  publisher?: string;
  year?: number;
  /** Where the canonical text can be checked. */
  sourceUrl?: string;
  /** Licence under which the text is reproduced. Text is only stored when the licence allows it. */
  licence: string;
  /** A newer reference that replaces this one (e.g. a revised edition), for old-to-new lookups. */
  supersededBy?: string;
  units: ReferenceUnit[];
};

/** The smallest citable piece of a reference: a chapter, section, proposition, clause or table. */
export type ReferenceUnit = {
  /** Unit key, unique within its reference, e.g. "I.47". Full ID is `${reference.id}#${key}`. */
  key: string;
  heading: string;
  /** Verbatim source text, only if the licence allows. Null means "link out, do not paraphrase as if quoted". */
  text: string | null;
  /** Equivalent unit in a superseded reference, e.g. the same chapter in the previous edition. */
  formerly?: string;
};

/* ───────────────────────── Layer 2: syllabus ───────────────────────── */

/** A curriculum a school follows: a board's grade-level plan, a diploma, a school's own program. */
export type Program = {
  /** Stable ID, prefix "prog.". */
  id: string;
  title: string;
  /** Who issues it (board, university, the school itself). */
  issuer: string;
  /** Official document the syllabus is taken from, if any. */
  sourceUrl?: string;
  courses: Course[];
};

export type Course = {
  /** Unique across programs, e.g. "math-8". */
  id: string;
  title: string;
  grade?: string;
  subject: string;
  units: Unit[];
};

export type Unit = {
  /** e.g. "math-8.geometry". */
  id: string;
  title: string;
  topics: Topic[];
};

export type Topic = {
  /** e.g. "math-8.geometry.pythagoras". */
  id: string;
  title: string;
  /** Topics a learner should meet first. Drives unlocks and "before this, read" links. */
  prerequisites: string[];
  /** Reference units that define the topic's scope, as full IDs "ref.x#key". */
  references: string[];
  outcomes: Outcome[];
  /** Planned teaching hours, for timetabling and pacing. */
  hours?: number;
};

export type BloomLevel = "remember" | "understand" | "apply" | "analyse" | "evaluate" | "create";

/** A learning outcome: what the learner can do after the topic. Questions are tagged to outcomes. */
export type Outcome = {
  /** e.g. "math-8.geometry.pythagoras.lo1". */
  id: string;
  statement: string;
  bloom: BloomLevel;
};

/* ───────────────────────── Layer 3: study notes ───────────────────────── */

/** Facets a note may carry. Each is optional; the page renders the ones present, in this order. */
export const NOTE_FACETS = [
  "summary",
  "explanation",
  "key-points",
  "worked-examples",
  "misconceptions",
  "connections",
  "teaching-notes",
] as const;
export type NoteFacet = (typeof NOTE_FACETS)[number];

export type Note = {
  /** Stable ID, prefix "note.", e.g. "note.math.pythagoras-theorem". */
  id: string;
  title: string;
  /** Syllabus topics this note serves (one note can serve several programs). */
  topics: string[];
  /** Reference units the note relies on. Every quoted line must come from one of these. */
  references: string[];
  /** "learner" notes are shown to students; "faculty" notes only to staff. */
  audience: "learner" | "faculty";
  review: Review;
  /** Markdown body per facet, from "## <facet>" headings in the source file. */
  facets: Partial<Record<NoteFacet, string>>;
};

/* ───────────────────────── Layer 4: question banks ───────────────────────── */

export type QuestionType = "mcq" | "short" | "long";

type QuestionBase = {
  /** Stable ID, prefix "q.", e.g. "q.math-8.pythagoras.001". */
  id: string;
  type: QuestionType;
  /** Outcomes the question assesses. At least one. */
  outcomes: string[];
  /** Notes that teach what the question needs, for "revise this" links. */
  notes: string[];
  /** Reference units that settle the answer. */
  references: string[];
  difficulty: 1 | 2 | 3;
  stem: string;
  /** Why the answer is right, and why tempting wrong answers are wrong. */
  explanation: string;
  review: Review;
  /** Where the item came from. Never copy a copyrighted paper verbatim; record "original" or a permitted source. */
  origin: string;
};

export type McqQuestion = QuestionBase & {
  type: "mcq";
  options: string[];
  /** Index into options. */
  answer: number;
};

export type WrittenQuestion = QuestionBase & {
  type: "short" | "long";
  marks: number;
  /** Marking scheme: one line per creditable point. */
  rubric: { point: string; marks: number }[];
};

export type Question = McqQuestion | WrittenQuestion;

/** What the browser receives before answering: no answer key, no explanation. */
export type QuestionPrompt =
  | Omit<McqQuestion, "answer" | "explanation">
  | Omit<WrittenQuestion, "explanation" | "rubric">;

export type QuestionBank = {
  /** Stable ID, prefix "qb.". */
  id: string;
  title: string;
  questions: Question[];
};

/* ───────────────────────── Compiled corpus ───────────────────────── */

export type Corpus = {
  references: Reference[];
  programs: Program[];
  notes: Note[];
  banks: QuestionBank[];
};
