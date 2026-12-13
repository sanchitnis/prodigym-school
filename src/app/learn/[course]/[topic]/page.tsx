import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/Markdown";
import { Card, Crumbs, StatusBadge } from "@/components/ui";
import { notesForTopic, questionsForTopic } from "@/lib/content/index";
import { NOTE_FACETS } from "@/lib/content/types";
import { getIndex } from "@/lib/server/corpus";

export function generateStaticParams() {
  return [...getIndex().topics.values()].map(({ course, topic }) => ({ course: course.id, topic: topic.id }));
}

const FACET_LABEL: Record<string, string> = {
  summary: "Summary",
  explanation: "Explanation",
  "key-points": "Key points",
  "worked-examples": "Worked examples",
  misconceptions: "Common mistakes",
  connections: "Connections",
  "teaching-notes": "Teaching notes",
};

export default async function TopicPage({ params }: { params: Promise<{ course: string; topic: string }> }) {
  const { course: courseId, topic: topicId } = await params;
  const index = getIndex();
  const ctx = index.topics.get(topicId);
  if (!ctx || ctx.course.id !== courseId) notFound();
  const { course, unit, topic } = ctx;
  const notes = notesForTopic(index, topic.id, "learner");
  const questions = questionsForTopic(index, topic.id);

  return (
    <div className="space-y-6">
      <Crumbs items={[{ href: "/learn", label: "Learn" }, { href: `/learn/${course.id}`, label: course.title }, { label: unit.title }]} />
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold">{topic.title}</h1>
        {questions.length > 0 && (
          <Link href={`/practice/${topic.id}`} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            Practise {questions.length} questions
          </Link>
        )}
      </div>

      <Card>
        <h2 className="font-semibold">You will be able to</h2>
        <ul className="mt-2 list-disc space-y-1 pl-6">
          {topic.outcomes.map((o) => (
            <li key={o.id}>{o.statement} <span className="text-xs text-slate-400">({o.bloom})</span></li>
          ))}
        </ul>
        {topic.prerequisites.length > 0 && (
          <p className="mt-3 text-sm text-slate-600">
            Before this, read:{" "}
            {topic.prerequisites.map((p) => (
              <Link key={p} href={`/learn/${course.id}/${p}`} className="text-indigo-700 hover:underline">
                {index.topics.get(p)?.topic.title ?? p}
              </Link>
            ))}
          </p>
        )}
      </Card>

      {notes.map((note) => (
        <Card key={note.id}>
          <div className="mb-3 flex items-center gap-3">
            <h2 className="text-lg font-semibold">{note.title}</h2>
            <StatusBadge status={note.review.status} />
          </div>
          <div className="space-y-5">
            {NOTE_FACETS.filter((f) => note.facets[f]).map((f) => (
              <div key={f}>
                <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-slate-500">{FACET_LABEL[f]}</h3>
                <Markdown source={note.facets[f]!} />
              </div>
            ))}
          </div>
        </Card>
      ))}
      {notes.length === 0 && <Card><p className="text-slate-500">No study notes for this topic yet.</p></Card>}

      <Card>
        <h2 className="font-semibold">Sources</h2>
        <ul className="mt-2 space-y-3">
          {topic.references.map((r) => {
            const hit = index.referenceUnits.get(r);
            if (!hit) return null;
            return (
              <li key={r}>
                <div className="text-sm font-medium">
                  <Link href={`/references/${hit.reference.id}`} className="text-indigo-700 hover:underline">{hit.reference.title}</Link>
                  {" "}· {hit.unit.heading}
                </div>
                {hit.unit.text ? (
                  <blockquote className="mt-1 border-l-4 border-slate-200 pl-3 font-serif text-slate-700">{hit.unit.text}</blockquote>
                ) : (
                  <p className="text-sm text-slate-500">Text not reproduced. {hit.reference.sourceUrl && <a className="underline" href={hit.reference.sourceUrl}>Read the source</a>}</p>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
