import { NextResponse } from "next/server";
import { getIndex } from "@/lib/server/corpus";

/**
 * Grades one MCQ answer. Answer keys stay on the server; the browser only ever gets prompts.
 * Later: authenticate the learner here and record the attempt against their profile.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { id?: unknown; choice?: unknown } | null;
  if (!body || typeof body.id !== "string" || typeof body.choice !== "number") {
    return NextResponse.json({ error: "Expected { id: string, choice: number }" }, { status: 400 });
  }
  const q = getIndex().questions.get(body.id);
  if (!q || q.type !== "mcq" || q.review.status === "retired") {
    return NextResponse.json({ error: "Unknown question" }, { status: 404 });
  }
  return NextResponse.json({ correct: body.choice === q.answer, answer: q.answer, explanation: q.explanation });
}
