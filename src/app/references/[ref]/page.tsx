import { notFound } from "next/navigation";
import { Card, Crumbs } from "@/components/ui";
import { getIndex } from "@/lib/server/corpus";

export function generateStaticParams() {
  return [...getIndex().references.keys()].map((ref) => ({ ref }));
}

export default async function ReferencePage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const reference = getIndex().references.get(ref);
  if (!reference) notFound();
  return (
    <div className="space-y-6">
      <Crumbs items={[{ href: "/learn", label: "Learn" }, { label: "Sources" }]} />
      <div>
        <h1 className="text-2xl font-semibold">{reference.title}</h1>
        <p className="text-sm text-slate-500">
          {[reference.authors?.join(", "), reference.publisher, reference.year].filter(Boolean).join(" · ")} · {reference.licence}
          {reference.sourceUrl && <> · <a className="underline" href={reference.sourceUrl}>Source</a></>}
        </p>
      </div>
      {reference.units.map((u) => (
        <Card key={u.key}>
          <h2 id={u.key} className="font-semibold">{u.heading}</h2>
          {u.text ? (
            <p className="mt-2 font-serif text-slate-700">{u.text}</p>
          ) : (
            <p className="mt-2 text-sm text-slate-500">Text not reproduced; see the source.</p>
          )}
        </Card>
      ))}
    </div>
  );
}
