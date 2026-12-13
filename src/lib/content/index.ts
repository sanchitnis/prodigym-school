/**
 * Lookups across the four layers. Pure functions over a Corpus, so they work the same
 * in server components, scripts and tests.
 */
import type {
  Corpus,
  Course,
  Note,
  Outcome,
  Program,
  Question,
  QuestionPrompt,
  Reference,
  ReferenceUnit,
  Topic,
  Unit,
} from "./types";

export type TopicContext = { program: Program; course: Course; unit: Unit; topic: Topic };

export type CorpusIndex = {
  corpus: Corpus;
  topics: Map<string, TopicContext>;
  outcomes: Map<string, { outcome: Outcome; topicId: string }>;
  courses: Map<string, { program: Program; course: Course }>;
  references: Map<string, Reference>;
  /** Keyed by full unit ID "ref.x#key". */
  referenceUnits: Map<string, { reference: Reference; unit: ReferenceUnit }>;
  notes: Map<string, Note>;
  questions: Map<string, Question>;
};

export const unitId = (referenceId: string, key: string) => `${referenceId}#${key}`;

export function buildIndex(corpus: Corpus): CorpusIndex {
  const index: CorpusIndex = {
    corpus,
    topics: new Map(),
    outcomes: new Map(),
    courses: new Map(),
    references: new Map(),
    referenceUnits: new Map(),
    notes: new Map(),
    questions: new Map(),
  };
  for (const reference of corpus.references) {
    index.references.set(reference.id, reference);
    for (const unit of reference.units) {
      index.referenceUnits.set(unitId(reference.id, unit.key), { reference, unit });
    }
  }
  for (const program of corpus.programs) {
    for (const course of program.courses) {
      index.courses.set(course.id, { program, course });
      for (const unit of course.units) {
        for (const topic of unit.topics) {
          index.topics.set(topic.id, { program, course, unit, topic });
          for (const outcome of topic.outcomes) index.outcomes.set(outcome.id, { outcome, topicId: topic.id });
        }
      }
    }
  }
  for (const note of corpus.notes) index.notes.set(note.id, note);
  for (const bank of corpus.banks) for (const q of bank.questions) index.questions.set(q.id, q);
  return index;
}

export function notesForTopic(index: CorpusIndex, topicId: string, audience?: Note["audience"]): Note[] {
  return index.corpus.notes.filter(
    (n) => n.topics.includes(topicId) && (audience === undefined || n.audience === audience),
  );
}

/** Questions that assess any outcome of the topic. */
export function questionsForTopic(index: CorpusIndex, topicId: string): Question[] {
  const ctx = index.topics.get(topicId);
  if (!ctx) return [];
  const outcomeIds = new Set(ctx.topic.outcomes.map((o) => o.id));
  return [...index.questions.values()].filter((q) => q.outcomes.some((o) => outcomeIds.has(o)));
}

/** Strips the answer key, explanation and rubric so the item can be sent to a browser. */
export function toPrompt(question: Question): QuestionPrompt {
  if (question.type === "mcq") {
    const { answer: _a, explanation: _e, ...prompt } = question;
    return prompt;
  }
  const { rubric: _r, explanation: _e, ...prompt } = question;
  return prompt;
}

export type TopicCoverage = {
  topicId: string;
  title: string;
  course: string;
  outcomes: number;
  /** Outcomes with at least one question. */
  outcomesAssessed: number;
  learnerNotes: number;
  facultyNotes: number;
  questions: number;
  verifiedQuestions: number;
  references: number;
};

/** Per-topic coverage, used by the faculty dashboard to show where content is missing or unreviewed. */
export function coverage(index: CorpusIndex): TopicCoverage[] {
  const rows: TopicCoverage[] = [];
  for (const { course, topic } of index.topics.values()) {
    const qs = questionsForTopic(index, topic.id);
    const assessed = new Set(qs.flatMap((q) => q.outcomes));
    rows.push({
      topicId: topic.id,
      title: topic.title,
      course: course.title,
      outcomes: topic.outcomes.length,
      outcomesAssessed: topic.outcomes.filter((o) => assessed.has(o.id)).length,
      learnerNotes: notesForTopic(index, topic.id, "learner").length,
      facultyNotes: notesForTopic(index, topic.id, "faculty").length,
      questions: qs.length,
      verifiedQuestions: qs.filter((q) => q.review.status === "verified").length,
      references: topic.references.length,
    });
  }
  return rows;
}
