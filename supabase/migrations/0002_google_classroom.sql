-- Google Classroom links (docs/specs/google-classroom.md).
-- Classroom is the system of record for classes and rosters; these columns tie our rows to its IDs.

alter table public.schools
  add column google_domains text[] not null default '{}';          -- allowed sign-in domains

alter table public.profiles
  add column google_user_id text unique,
  add column email text;

alter table public.memberships
  add column active boolean not null default true;                  -- removed from Classroom = inactive, never deleted

alter table public.teaching_assignments
  add column classroom_course_id text unique;                        -- one Classroom course per class + syllabus course

alter table public.assignments
  add column classroom_coursework_id text unique,
  add column auto_return boolean not null default false;             -- return grades without teacher action

alter table public.submissions
  add column classroom_submission_id text unique,
  add column grade_pushed_at timestamptz;

-- One row per sync run, for support and for showing teachers when data was last refreshed.
create table public.classroom_sync_runs (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  kind text not null check (kind in ('roster', 'coursework', 'grades', 'full')),
  triggered_by text not null check (triggered_by in ('push', 'schedule', 'manual')),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  ok boolean,
  detail jsonb not null default '{}'
);

alter table public.classroom_sync_runs enable row level security;

create policy sync_runs_staff_read on public.classroom_sync_runs for select
  using (public.has_role(school_id, array['admin','faculty']::public.school_role[]));
-- Writes come only from the server (service role), which bypasses RLS.

-- Teachers' Classroom refresh tokens are NOT stored in these tables: they go in Supabase Vault,
-- keyed by profile ID, and are read only by server code.
