import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, Crumbs } from "@/components/ui";
import { getIndex } from "@/lib/server/corpus";

export function generateStaticParams() {
  return [...getIndex().courses.keys()].map((course) => ({ course }));
}

export default async function CoursePage({ params }: { params: Promise<{ course: string }> }) {
  const { course: courseId } = await params;
  const index = getIndex();
  const entry = index.courses.get(courseId);
  if (!entry) notFound();
  const { program, course } = entry;
  return (
    <div className="space-y-6">
      <Crumbs items={[{ href: "/learn", label: "Learn" }, { label: program.title }]} />
      <h1 className="text-2xl font-semibold">{course.title}</h1>
      {course.units.map((unit) => (
        <Card key={unit.id}>
          <h2 className="font-semibold">{unit.title}</h2>
          <ol className="mt-3 space-y-2">
            {unit.topics.map((t) => (
              <li key={t.id}>
                <Link href={`/learn/${course.id}/${t.id}`} className="text-indigo-700 hover:underline">{t.title}</Link>
                <span className="text-sm text-slate-500">
                  {" "}· {t.outcomes.length} outcomes{t.hours ? ` · ${t.hours} h` : ""}
                  {t.prerequisites.length > 0 &&
                    ` · after ${t.prerequisites.map((p) => index.topics.get(p)?.topic.title ?? p).join(", ")}`}
                </span>
              </li>
            ))}
          </ol>
        </Card>
      ))}
    </div>
  );
}
