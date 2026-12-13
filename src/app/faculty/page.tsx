import Link from "next/link";
import { Markdown } from "@/components/Markdown";
import { Card, StatusBadge } from "@/components/ui";
import { coverage } from "@/lib/content/index";
import { getIndex } from "@/lib/server/corpus";

/**
 * Faculty view: where content is missing or unreviewed, and the faculty-only teaching notes.
 * Later this page sits behind a faculty role check (see docs/architecture.md, section 5).
 */
export default function FacultyPage() {
  const index = getIndex();
  const rows = coverage(index);
  const facultyNotes = index.corpus.notes.filter((n) => n.audience === "faculty");
  const drafts = [...index.questions.values()].filter((q) => q.review.status !== "verified").length;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Faculty</h1>
      <Card>
        <h2 className="font-semibold">Content coverage</h2>
        <p className="text-sm text-slate-500">{drafts} of {index.questions.size} questions are awaiting faculty review.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-2 pr-4">Topic</th>
                <th className="pr-4">Outcomes assessed</th>
                <th className="pr-4">Notes (learner / faculty)</th>
                <th className="pr-4">Questions (verified)</th>
                <th>Sources</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.topicId} className="border-t border-slate-100">
                  <td className="py-2 pr-4">{r.title}<div className="text-xs text-slate-400">{r.course}</div></td>
                  <td className={`pr-4 ${r.outcomesAssessed < r.outcomes ? "text-amber-700" : ""}`}>{r.outcomesAssessed} / {r.outcomes}</td>
                  <td className="pr-4">{r.learnerNotes} / {r.facultyNotes}</td>
                  <td className="pr-4">{r.questions} ({r.verifiedQuestions})</td>
                  <td>{r.references}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {facultyNotes.map((note) => (
        <Card key={note.id}>
          <div className="mb-2 flex items-center gap-3">
            <h2 className="font-semibold">{note.title}</h2>
            <StatusBadge status={note.review.status} />
          </div>
          {note.facets.summary && <Markdown source={note.facets.summary} />}
          {note.facets["teaching-notes"] && <div className="mt-3"><Markdown source={note.facets["teaching-notes"]} /></div>}
          <p className="mt-3 text-xs text-slate-500">
            For: {note.topics.map((t) => {
              const ctx = index.topics.get(t);
              return ctx ? <Link key={t} className="underline" href={`/learn/${ctx.course.id}/${t}`}>{ctx.topic.title}</Link> : t;
            })}
          </p>
        </Card>
      ))}
    </div>
  );
}
