-- Prodigym School: initial operations schema.
-- Learning content (references, syllabus, notes, question banks) lives in the repo under /content
-- and is referenced here only by its stable string IDs (course_id, topic_id, question_id).
-- Every table has row-level security; access is decided by the caller's membership in a school.

create extension if not exists "pgcrypto";

-- ───────────────────────── People ─────────────────────────

create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  -- Program IDs from content/syllabus this school follows, e.g. {prog.sample-middle-school}.
  programs text[] not null default '{}',
  timezone text not null default 'Asia/Kolkata',
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now()
);

create type public.school_role as enum ('admin', 'faculty', 'student', 'guardian');

create table public.memberships (
  school_id uuid not null references public.schools (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.school_role not null,
  created_at timestamptz not null default now(),
  primary key (school_id, user_id, role)
);

-- Guardians see the records of the students they are linked to.
create table public.guardianships (
  school_id uuid not null references public.schools (id) on delete cascade,
  guardian_id uuid not null references public.profiles (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  primary key (school_id, guardian_id, student_id)
);

-- ───────────────────────── Academic structure ─────────────────────────

create table public.academic_years (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  label text not null,                -- e.g. 2026-27
  starts_on date not null,
  ends_on date not null,
  check (ends_on > starts_on)
);

create table public.class_groups (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  academic_year_id uuid not null references public.academic_years (id) on delete cascade,
  name text not null,                 -- e.g. 8-A
  grade text not null
);

create table public.enrolments (
  class_group_id uuid not null references public.class_groups (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  roll_number text,
  primary key (class_group_id, student_id)
);

-- Who teaches which course (a content/syllabus course ID) to which class.
create table public.teaching_assignments (
  id uuid primary key default gen_random_uuid(),
  class_group_id uuid not null references public.class_groups (id) on delete cascade,
  course_id text not null,
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  unique (class_group_id, course_id, teacher_id)
);

-- ───────────────────────── Timetable and attendance ─────────────────────────

create table public.timetable_slots (
  id uuid primary key default gen_random_uuid(),
  teaching_assignment_id uuid not null references public.teaching_assignments (id) on delete cascade,
  weekday smallint not null check (weekday between 1 and 7),   -- ISO: 1 = Monday
  starts_at time not null,
  ends_at time not null,
  room text,
  check (ends_at > starts_at)
);

create type public.attendance_mark as enum ('present', 'absent', 'late', 'excused');

create table public.attendance (
  class_group_id uuid not null references public.class_groups (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  on_date date not null,
  period smallint not null default 0,  -- 0 = whole-day roll call
  mark public.attendance_mark not null,
  marked_by uuid references public.profiles (id),
  marked_at timestamptz not null default now(),
  primary key (class_group_id, student_id, on_date, period)
);

-- ───────────────────────── Assignments ─────────────────────────

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  teaching_assignment_id uuid not null references public.teaching_assignments (id) on delete cascade,
  title text not null,
  instructions text not null default '',
  topic_ids text[] not null default '{}',     -- content/syllabus topic IDs
  question_ids text[] not null default '{}',  -- content/question-banks question IDs
  due_at timestamptz,
  max_marks numeric,
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);

create table public.submissions (
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  answers jsonb not null default '{}',
  submitted_at timestamptz,
  marks numeric,
  feedback text,
  graded_by uuid references public.profiles (id),
  graded_at timestamptz,
  primary key (assignment_id, student_id)
);

-- ───────────────────────── Learner progress ─────────────────────────

-- The learning engine's state (src/lib/engine.ts LearnerState) as one JSON document per learner.
create table public.learner_progress (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- ───────────────────────── Access helpers ─────────────────────────

create or replace function public.has_role(p_school uuid, p_roles public.school_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.memberships m
    where m.school_id = p_school and m.user_id = auth.uid() and m.role = any (p_roles)
  );
$$;

create or replace function public.class_school(p_class uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select school_id from public.class_groups where id = p_class;
$$;

create or replace function public.teaching_class(p_ta uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select class_group_id from public.teaching_assignments where id = p_ta;
$$;

-- True when the caller teaches the class.
create or replace function public.teaches_class(p_class uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.teaching_assignments t
    where t.class_group_id = p_class and t.teacher_id = auth.uid()
  );
$$;

-- True when the caller is the student or one of the student's guardians.
create or replace function public.is_self_or_guardian(p_student uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select p_student = auth.uid() or exists (
    select 1 from public.guardianships g where g.student_id = p_student and g.guardian_id = auth.uid()
  );
$$;

-- ───────────────────────── Row-level security ─────────────────────────

alter table public.schools enable row level security;
alter table public.profiles enable row level security;
alter table public.memberships enable row level security;
alter table public.guardianships enable row level security;
alter table public.academic_years enable row level security;
alter table public.class_groups enable row level security;
alter table public.enrolments enable row level security;
alter table public.teaching_assignments enable row level security;
alter table public.timetable_slots enable row level security;
alter table public.attendance enable row level security;
alter table public.assignments enable row level security;
alter table public.submissions enable row level security;
alter table public.learner_progress enable row level security;

-- Members read their school; admins manage it.
create policy schools_read on public.schools for select
  using (public.has_role(id, array['admin','faculty','student','guardian']::public.school_role[]));
create policy schools_admin on public.schools for update
  using (public.has_role(id, array['admin']::public.school_role[]));

create policy profiles_self on public.profiles for all
  using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_staff_read on public.profiles for select
  using (exists (
    select 1 from public.memberships them join public.memberships me on me.school_id = them.school_id
    where them.user_id = profiles.id and me.user_id = auth.uid() and me.role in ('admin','faculty')
  ));

create policy memberships_read on public.memberships for select
  using (user_id = auth.uid() or public.has_role(school_id, array['admin','faculty']::public.school_role[]));
create policy memberships_admin on public.memberships for all
  using (public.has_role(school_id, array['admin']::public.school_role[]))
  with check (public.has_role(school_id, array['admin']::public.school_role[]));

create policy guardianships_read on public.guardianships for select
  using (guardian_id = auth.uid() or student_id = auth.uid()
         or public.has_role(school_id, array['admin','faculty']::public.school_role[]));
create policy guardianships_admin on public.guardianships for all
  using (public.has_role(school_id, array['admin']::public.school_role[]))
  with check (public.has_role(school_id, array['admin']::public.school_role[]));

-- Structure: every member reads; admins write.
create policy years_read on public.academic_years for select
  using (public.has_role(school_id, array['admin','faculty','student','guardian']::public.school_role[]));
create policy years_admin on public.academic_years for all
  using (public.has_role(school_id, array['admin']::public.school_role[]))
  with check (public.has_role(school_id, array['admin']::public.school_role[]));

create policy classes_read on public.class_groups for select
  using (public.has_role(school_id, array['admin','faculty','student','guardian']::public.school_role[]));
create policy classes_admin on public.class_groups for all
  using (public.has_role(school_id, array['admin']::public.school_role[]))
  with check (public.has_role(school_id, array['admin']::public.school_role[]));

create policy enrolments_read on public.enrolments for select
  using (public.is_self_or_guardian(student_id)
         or public.has_role(public.class_school(class_group_id), array['admin','faculty']::public.school_role[]));
create policy enrolments_admin on public.enrolments for all
  using (public.has_role(public.class_school(class_group_id), array['admin']::public.school_role[]))
  with check (public.has_role(public.class_school(class_group_id), array['admin']::public.school_role[]));

create policy teaching_read on public.teaching_assignments for select
  using (public.has_role(public.class_school(class_group_id), array['admin','faculty','student','guardian']::public.school_role[]));
create policy teaching_admin on public.teaching_assignments for all
  using (public.has_role(public.class_school(class_group_id), array['admin']::public.school_role[]))
  with check (public.has_role(public.class_school(class_group_id), array['admin']::public.school_role[]));

create policy slots_read on public.timetable_slots for select
  using (public.has_role(public.class_school(public.teaching_class(teaching_assignment_id)),
                         array['admin','faculty','student','guardian']::public.school_role[]));
create policy slots_admin on public.timetable_slots for all
  using (public.has_role(public.class_school(public.teaching_class(teaching_assignment_id)), array['admin']::public.school_role[]))
  with check (public.has_role(public.class_school(public.teaching_class(teaching_assignment_id)), array['admin']::public.school_role[]));

-- Attendance: the class's teachers and admins write; students and guardians read their own.
create policy attendance_read on public.attendance for select
  using (public.is_self_or_guardian(student_id) or public.teaches_class(class_group_id)
         or public.has_role(public.class_school(class_group_id), array['admin']::public.school_role[]));
create policy attendance_write on public.attendance for all
  using (public.teaches_class(class_group_id)
         or public.has_role(public.class_school(class_group_id), array['admin']::public.school_role[]))
  with check (public.teaches_class(class_group_id)
         or public.has_role(public.class_school(class_group_id), array['admin']::public.school_role[]));

-- Assignments: enrolled students and their guardians read; the class's teachers write.
create policy assignments_read on public.assignments for select
  using (
    public.teaches_class(public.teaching_class(teaching_assignment_id))
    or public.has_role(public.class_school(public.teaching_class(teaching_assignment_id)), array['admin']::public.school_role[])
    or exists (
      select 1 from public.enrolments e
      where e.class_group_id = public.teaching_class(teaching_assignment_id) and public.is_self_or_guardian(e.student_id)
    )
  );
create policy assignments_write on public.assignments for all
  using (public.teaches_class(public.teaching_class(teaching_assignment_id)))
  with check (public.teaches_class(public.teaching_class(teaching_assignment_id)) and created_by = auth.uid());

-- Submissions: a student writes their own until graded; teachers of the class read and grade.
create policy submissions_read on public.submissions for select
  using (
    public.is_self_or_guardian(student_id)
    or exists (
      select 1 from public.assignments a
      where a.id = assignment_id and public.teaches_class(public.teaching_class(a.teaching_assignment_id))
    )
  );
create policy submissions_student_insert on public.submissions for insert
  with check (student_id = auth.uid() and marks is null and graded_by is null);
create policy submissions_student_update on public.submissions for update
  using (student_id = auth.uid() and graded_at is null)
  with check (student_id = auth.uid() and marks is null and graded_by is null);
create policy submissions_teacher_grade on public.submissions for update
  using (exists (
    select 1 from public.assignments a
    where a.id = assignment_id and public.teaches_class(public.teaching_class(a.teaching_assignment_id))
  ));

create policy progress_self on public.learner_progress for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy progress_guardian_read on public.learner_progress for select
  using (public.is_self_or_guardian(user_id));
