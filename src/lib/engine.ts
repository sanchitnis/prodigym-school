/**
 * Learning engine: pure functions over serializable learner state.
 *
 * No browser, network or clock access: the caller passes `now`. That keeps the learning loop
 * testable and lets it run offline on the device, with the state synced to the server as one
 * JSON document.
 */
import { questionsForTopic, type CorpusIndex } from "./content/index";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Spaced-repetition state for one question. */
export type ItemState = {
  /** Consecutive correct answers. */
  streak: number;
  /** Times the learner got it wrong after having got it right. */
  lapses: number;
  intervalDays: number;
  /** Ease multiplier, 1.3 to 2.8. */
  ease: number;
  /** Epoch ms when the item is next due. */
  due: number;
  lastCorrect: boolean;
  seen: number;
};

export type LearnerState = {
  version: 1;
  items: Record<string, ItemState>;
};

export const emptyState = (): LearnerState => ({ version: 1, items: {} });

/** Records one answer and reschedules the item (an SM-2 style schedule). Returns a new state. */
export function recordAnswer(state: LearnerState, questionId: string, correct: boolean, now: number): LearnerState {
  const prev = state.items[questionId];
  let item: ItemState;
  if (!prev) {
    item = { streak: correct ? 1 : 0, lapses: 0, intervalDays: correct ? 1 : 0, ease: 2.5, due: 0, lastCorrect: correct, seen: 1 };
  } else if (correct) {
    const streak = prev.streak + 1;
    const intervalDays = streak === 1 ? 1 : streak === 2 ? 3 : Math.round(prev.intervalDays * prev.ease);
    item = { ...prev, streak, intervalDays, ease: Math.min(2.8, prev.ease + 0.1), lastCorrect: true, seen: prev.seen + 1 };
  } else {
    item = {
      ...prev,
      streak: 0,
      lapses: prev.lapses + (prev.streak > 0 ? 1 : 0),
      intervalDays: 0,
      ease: Math.max(1.3, prev.ease - 0.2),
      lastCorrect: false,
      seen: prev.seen + 1,
    };
  }
  // A wrong answer comes back in ten minutes; a right one after its interval.
  item.due = now + (item.intervalDays === 0 ? 10 * 60 * 1000 : item.intervalDays * DAY_MS);
  return { ...state, items: { ...state.items, [questionId]: item } };
}

/**
 * Mastery of an outcome, 0 to 1: the share of its questions answered correctly at least once,
 * weighted by how well each is retained (streak capped at 3).
 */
export function outcomeMastery(state: LearnerState, index: CorpusIndex, outcomeId: string): number {
  const qs = [...index.questions.values()].filter((q) => q.outcomes.includes(outcomeId));
  if (qs.length === 0) return 0;
  const score = qs.reduce((sum, q) => {
    const item = state.items[q.id];
    return sum + (item ? Math.min(item.streak, 3) / 3 : 0);
  }, 0);
  return score / qs.length;
}

export function topicMastery(state: LearnerState, index: CorpusIndex, topicId: string): number {
  const topic = index.topics.get(topicId)?.topic;
  if (!topic || topic.outcomes.length === 0) return 0;
  return topic.outcomes.reduce((s, o) => s + outcomeMastery(state, index, o.id), 0) / topic.outcomes.length;
}

/** Mastery bands shown to learners instead of raw scores. */
export const BANDS = ["not started", "beginning", "developing", "secure", "mastered"] as const;
export type Band = (typeof BANDS)[number];

export function band(mastery: number): Band {
  if (mastery <= 0) return "not started";
  if (mastery < 0.35) return "beginning";
  if (mastery < 0.65) return "developing";
  if (mastery < 0.9) return "secure";
  return "mastered";
}

/** A topic unlocks when every prerequisite reaches the threshold. */
export function isUnlocked(state: LearnerState, index: CorpusIndex, topicId: string, threshold = 0.65): boolean {
  const topic = index.topics.get(topicId)?.topic;
  if (!topic) return false;
  return topic.prerequisites.every((p) => topicMastery(state, index, p) >= threshold);
}

export type SessionPlan = { review: string[]; fresh: string[] };

/**
 * Plans a practice session: due reviews first (most overdue first), then unseen questions from
 * unlocked topics, easiest first. `topicIds` limits the session to some topics (a faculty-set drill).
 */
export function planSession(
  state: LearnerState,
  index: CorpusIndex,
  opts: { now: number; size: number; topicIds?: string[] },
): SessionPlan {
  const topicIds = opts.topicIds ?? [...index.topics.keys()];
  const pool = topicIds.flatMap((t) => questionsForTopic(index, t).map((q) => ({ q, topicId: t })));
  const unique = [...new Map(pool.map((p) => [p.q.id, p])).values()];

  const review = unique
    .filter(({ q }) => state.items[q.id] && state.items[q.id].due <= opts.now)
    .sort((a, b) => state.items[a.q.id].due - state.items[b.q.id].due)
    .map(({ q }) => q.id)
    .slice(0, opts.size);

  const fresh = unique
    .filter(({ q, topicId }) => !state.items[q.id] && isUnlocked(state, index, topicId))
    .sort((a, b) => a.q.difficulty - b.q.difficulty || a.q.id.localeCompare(b.q.id))
    .map(({ q }) => q.id)
    .slice(0, Math.max(0, opts.size - review.length));

  return { review, fresh };
}
