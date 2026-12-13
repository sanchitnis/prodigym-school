# Operations specification

School operations sit beside Google Classroom, covering what Classroom does not do. The schema is
in `supabase/migrations/`.

## 1. Modules

| Module | MVP | What it does |
| --- | --- | --- |
| School setup | Yes | School, academic year, grades and sections, Classroom course mapping, staff roles |
| Roster | Yes | Synced from Classroom; admins can add guardians and roll numbers |
| Attendance | Yes | Teacher marks per class per day (or per period); absentee list to office by 10 am; monthly register export |
| Timetable | Should | Weekly slots per class, course, teacher and room; teacher's day view; clash check |
| Assignments and gradebook | Yes | Assignments posted through Classroom; completion and marks per class; exports |
| Progress reports | Should | Per student per term: attendance %, assignment completion, mastery band per chapter, teacher remark |
| Parent updates | Could | Weekly email digest: attendance, work due, bands; absence alert the same day |
| Exam planning | Later | Internal test schedule, seating, marks entry for internal assessment |
| Fees, transport, library | Out of scope | Use the school's existing systems; integrate by export if needed |

## 2. Attendance rules

- One record per student per class per date per period. Period 0 is the whole-day roll call.
- Marks are present, absent, late or excused. An excused mark needs a reason picked by the office.
- Teachers can edit their marks until the end of the day; after that only an admin can.
- The monthly register export matches the school's existing register format (to confirm with the pilot school).

## 3. Roles and access

These are enforced by Postgres row-level security and re-checked in server routes.

| Role | Can |
| --- | --- |
| Admin | Everything in their school |
| Teacher | Their classes: attendance, assignments, grades, class analytics; read school structure |
| Student | Their own attendance, assignments, submissions, progress |
| Guardian | Their linked children's attendance, assignments, progress |

## 4. Data protection

India's Digital Personal Data Protection Act, 2023, and its Rules apply. Most students are minors.

- **Consent:** verifiable consent from a parent or guardian before processing a minor's data. The
  school collects it at admission, and we record that the consent exists.
- **No harmful processing of children's data:** no tracking or behavioural monitoring for
  advertising, and no targeted ads.
- **Minimum data:** name, school email, class, roll number, guardian contact. No Aadhaar, no
  photos, no caste or health data in the MVP.
- **Where data is held:** Supabase (Mumbai region) and Vercel (Mumbai function region).
- **Retention:** active records for the student's years at the school plus one year, then deleted
  or anonymised on the school's instruction.
- **Roles:** the school is the data fiduciary; we act as its processor under a written data
  processing agreement.
- **Breach:** notify the school without delay so it can meet its own reporting duties.

Legal review of these points is needed before the pilot.
