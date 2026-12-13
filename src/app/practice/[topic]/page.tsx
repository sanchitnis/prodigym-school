import { notFound } from "next/navigation";
import { Practice } from "@/components/Practice";
import { Crumbs } from "@/components/ui";
import { questionsForTopic, toPrompt } from "@/lib/content/index";
import { getIndex } from "@/lib/server/corpus";

export function generateStaticParams() {
  return [...getIndex().topics.keys()].map((topic) => ({ topic }));
}

export default async function PracticePage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic: topicId } = await params;
  const index = getIndex();
  const ctx = index.topics.get(topicId);
  if (!ctx) notFound();
  // Only prompts reach the browser. Answers are checked by /api/questions/grade.
  const prompts = questionsForTopic(index, topicId)
    .filter((q) => q.type === "mcq" && q.review.status !== "retired")
    .map(toPrompt);
  return (
    <div className="space-y-6">
      <Crumbs items={[{ href: "/learn", label: "Learn" }, { href: `/learn/${ctx.course.id}/${topicId}`, label: ctx.topic.title }, { label: "Practice" }]} />
      <h1 className="text-2xl font-semibold">Practice: {ctx.topic.title}</h1>
      <Practice prompts={prompts} />
    </div>
  );
}
