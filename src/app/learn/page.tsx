import Link from "next/link";
import { Card } from "@/components/ui";
import { getIndex } from "@/lib/server/corpus";

export default function LearnHome() {
  const { corpus } = getIndex();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Learn</h1>
      {corpus.programs.map((program) => (
        <Card key={program.id}>
          <h2 className="font-semibold">{program.title}</h2>
          <p className="text-sm text-slate-500">Issued by {program.issuer}</p>
          <ul className="mt-3 space-y-1">
            {program.courses.map((c) => (
              <li key={c.id}>
                <Link href={`/learn/${c.id}`} className="text-indigo-700 hover:underline">{c.title}</Link>
                <span className="text-sm text-slate-500"> · {c.units.reduce((n, u) => n + u.topics.length, 0)} topics</span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
