import Link from "next/link";
import type { ReactNode } from "react";
import type { ReviewStatus } from "@/lib/content/types";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>{children}</section>;
}

export function Crumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav className="mb-4 text-sm text-slate-500">
      {items.map((it, i) => (
        <span key={i}>
          {i > 0 && " / "}
          {it.href ? <Link className="hover:underline" href={it.href}>{it.label}</Link> : it.label}
        </span>
      ))}
    </nav>
  );
}

const STATUS_STYLE: Record<ReviewStatus, string> = {
  draft: "bg-amber-100 text-amber-800",
  "in-review": "bg-sky-100 text-sky-800",
  verified: "bg-emerald-100 text-emerald-800",
  retired: "bg-slate-200 text-slate-600",
};

export function StatusBadge({ status }: { status: ReviewStatus }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>{status}</span>;
}
