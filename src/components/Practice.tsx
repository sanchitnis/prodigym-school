"use client";

import { useEffect, useState } from "react";
import type { QuestionPrompt } from "@/lib/content/types";
import { emptyState, recordAnswer, type LearnerState } from "@/lib/engine";

const STORAGE_KEY = "prodigym.learner.v1";

type Graded = { correct: boolean; answer: number; explanation: string };

function loadState(): LearnerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LearnerState) : emptyState();
  } catch {
    return emptyState();
  }
}

export function Practice({ prompts }: { prompts: QuestionPrompt[] }) {
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [graded, setGraded] = useState<Graded | null>(null);
  const [score, setScore] = useState(0);
  const [state, setState] = useState<LearnerState | null>(null);

  useEffect(() => setState(loadState()), []);

  if (prompts.length === 0) return <p className="text-slate-500">No practice questions for this topic yet.</p>;
  if (i >= prompts.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-lg font-semibold">Done: {score} of {prompts.length} correct.</p>
        <button className="mt-3 text-sm font-medium text-indigo-700" onClick={() => { setI(0); setScore(0); setChoice(null); setGraded(null); }}>
          Practise again
        </button>
      </div>
    );
  }

  const q = prompts[i];
  if (q.type !== "mcq") return null;

  async function submit() {
    if (choice === null) return;
    const res = await fetch("/api/questions/grade", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: q.id, choice }),
    });
    if (!res.ok) return;
    const g = (await res.json()) as Graded;
    setGraded(g);
    if (g.correct) setScore((s) => s + 1);
    const next = recordAnswer(state ?? emptyState(), q.id, g.correct, Date.now());
    setState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">Question {i + 1} of {prompts.length}</p>
      <p className="mt-2 font-medium">{q.stem}</p>
      <div className="mt-4 space-y-2">
        {q.options.map((opt, k) => {
          const isAnswer = graded && k === graded.answer;
          const isWrongPick = graded && k === choice && !graded.correct;
          return (
            <button
              key={k}
              disabled={!!graded}
              onClick={() => setChoice(k)}
              className={`block w-full rounded-lg border px-3 py-2 text-left ${
                isAnswer ? "border-emerald-500 bg-emerald-50" : isWrongPick ? "border-rose-500 bg-rose-50" : choice === k ? "border-indigo-500 bg-indigo-50" : "border-slate-200"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {graded ? (
        <div className="mt-4 space-y-3">
          <p className={graded.correct ? "text-emerald-700" : "text-rose-700"}>{graded.correct ? "Correct." : "Not quite."} {graded.explanation}</p>
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white" onClick={() => { setI(i + 1); setChoice(null); setGraded(null); }}>
            Next
          </button>
        </div>
      ) : (
        <button disabled={choice === null} onClick={submit} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40">
          Check
        </button>
      )}
    </div>
  );
}
