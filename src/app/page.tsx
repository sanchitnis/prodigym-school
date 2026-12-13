import Link from "next/link";
import { Card } from "@/components/ui";
import { getIndex } from "@/lib/server/corpus";

export default function Home() {
  const index = getIndex();
  const stats = [
    { label: "Reference units", value: index.referenceUnits.size },
    { label: "Syllabus topics", value: index.topics.size },
    { label: "Study notes", value: index.notes.size },
    { label: "Questions", value: index.questions.size },
  ];
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">A platform for AI-native schools</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          One layered body of knowledge (references, syllabus, study notes and question banks) serves
          learners, faculty and the school office.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <div className="text-2xl font-semibold">{s.value}</div>
            <div className="text-sm text-slate-500">{s.label}</div>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <h2 className="font-semibold">Students</h2>
          <p className="mt-1 text-sm text-slate-600">Topic pages with notes and sources, adaptive practice, mastery bands.</p>
          <Link href="/learn" className="mt-3 inline-block text-sm font-medium text-indigo-700">Start learning →</Link>
        </Card>
        <Card>
          <h2 className="font-semibold">Faculty</h2>
          <p className="mt-1 text-sm text-slate-600">Content coverage and review status per topic, teaching notes, question blueprints.</p>
          <Link href="/faculty" className="mt-3 inline-block text-sm font-medium text-indigo-700">Open faculty view →</Link>
        </Card>
        <Card>
          <h2 className="font-semibold">Operations</h2>
          <p className="mt-1 text-sm text-slate-600">Classes, enrolment, timetable, attendance and assignments.</p>
          <Link href="/ops" className="mt-3 inline-block text-sm font-medium text-indigo-700">See operations →</Link>
        </Card>
      </div>
    </div>
  );
}
