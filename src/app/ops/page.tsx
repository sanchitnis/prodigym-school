import { Card } from "@/components/ui";
import { supabaseConfigured } from "@/lib/supabase";

const MODULES = [
  { name: "School and people", tables: "schools, profiles, memberships", what: "Schools, staff, students and guardians, with one role per school membership." },
  { name: "Academic structure", tables: "academic_years, class_groups, enrolments, teaching_assignments", what: "Classes and sections per year, who is enrolled, who teaches which course to which class." },
  { name: "Timetable", tables: "timetable_slots", what: "Weekly periods per class, course, teacher and room." },
  { name: "Attendance", tables: "attendance", what: "One mark per student per class session, taken by the teacher." },
  { name: "Assignments", tables: "assignments, submissions", what: "Work set against syllabus topics and question-bank items, with marks and feedback." },
  { name: "Learner progress", tables: "learner_progress", what: "The learning engine's state per student, synced from the device." },
];

export default function OpsPage() {
  const live = supabaseConfigured();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Operations</h1>
        <p className="text-slate-600">
          School operations run on Supabase (Postgres with row-level security). Schema: <code>supabase/migrations/0001_init.sql</code>.
        </p>
        <p className={`mt-2 text-sm ${live ? "text-emerald-700" : "text-amber-700"}`}>
          {live ? "Supabase is configured." : "Supabase is not configured: content-only preview mode. See .env.example."}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {MODULES.map((m) => (
          <Card key={m.name}>
            <h2 className="font-semibold">{m.name}</h2>
            <p className="mt-1 text-sm text-slate-600">{m.what}</p>
            <p className="mt-2 font-mono text-xs text-slate-400">{m.tables}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
