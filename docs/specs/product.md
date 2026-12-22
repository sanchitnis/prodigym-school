# Product specification

Status: draft for the first pilot. Scope: Karnataka SSLC (Class 10) Mathematics and Science, and
2nd PUC (Class 12) Physics, Chemistry, Mathematics and Biology, English medium.

## 1. Users and roles

| Role | Signs in with | Main surface |
| --- | --- | --- |
| Student | School Google account | Phone browser (installable web app) |
| Teacher (faculty) | School Google account | Laptop and phone |
| School admin (principal, coordinator, office) | School Google account | Laptop |
| Parent or guardian | Email link (no Google account required) | Phone |
| Content reviewer (subject expert) | Google account, invited | Laptop |

One person can hold several roles. Roles are stored per school (see `memberships` in the schema).

## 2. Student journeys

**S1. Study a chapter.** The student opens a chapter from the textbook order and sees:
- what they will be able to do (outcomes)
- the study note: summary, explanation, key points, worked examples and common mistakes
- the textbook chapter and page reference, with a link to the official PDF
- a "practise this chapter" button

**S2. Daily practice.** A 10 to 15 minute session. Due reviews come first, then new questions from
chapters they have unlocked. Each answer shows an explanation and a "revise this" link to the note.

**S3. Do a Classroom assignment.** The student opens an assignment in Google Classroom, taps the
link, does the practice set in Prodigym, and the score returns to Classroom.

**S4. Exam revision.** Before an exam, the student gets a plan built from the exam blueprint and
their weakest outcomes. This includes timed practice papers in the board's question format.

**S5. See progress.** Mastery band per chapter (not started, beginning, developing, secure,
mastered), streaks, and what to do next. No class rankings.

## 3. Teacher journeys

**T1. Prepare a chapter.** Read the faculty teaching note (period plan, common mistakes), adapt it,
and mark notes and questions as reviewed.

**T2. Set work through Classroom.** Pick a chapter or outcomes, choose a question set (or let the
platform build one), set a due date, and post it to the Classroom class. The work appears in
Classroom; marks flow back.

**T3. See the class.** A heat map of outcome by student shows which outcomes the class is weak on,
which students have not started, and a suggested re-teach list.

**T4. Take attendance.** Mark one class in under a minute on a phone. Absentees are flagged to the
office.

**T5. Author content.** Ask AI to draft questions for an outcome from the chapter. Edit, then
submit for review. Only verified items reach students as "verified".

## 4. Admin journeys

**A1. Set up the school.** Connect the school's Google Workspace domain, import Classroom classes
and rosters, and map each class to a grade, section and course.

**A2. Timetable.** Build the weekly timetable. Teachers' daily schedules come from it.

**A3. Reports.** Attendance, assignment completion and mastery by class, exportable to a
spreadsheet. A term report per student for parents.

## 5. Functional requirements (MVP)

| ID | Requirement | Priority |
| --- | --- | --- |
| P-01 | Google sign-in restricted to the school's Workspace domain | Must |
| P-02 | Chapter pages for all six courses in textbook order, with textbook reference links | Must |
| P-03 | Learner notes and MCQ practice with server-side grading | Must |
| P-04 | Spaced-repetition daily practice and mastery bands | Must |
| P-05 | Import Classroom courses, teachers and students; keep rosters in sync | Must |
| P-06 | Post a practice set to Classroom as an assignment; return grades | Must |
| P-07 | Attendance by class, on a phone | Must |
| P-08 | Faculty review workflow (draft, in review, verified) with reviewer name | Must |
| P-09 | Class outcome heat map | Should |
| P-10 | AI-assisted drafting of notes and questions from a chapter, saved as draft | Should |
| P-11 | Board-format practice papers (SSLC and 2nd PUC blueprints) | Should |
| P-12 | Timetable | Should |
| P-13 | Parent updates by email | Could |
| P-14 | Kannada medium | Later |
| P-15 | KCET, NEET and JEE practice mode for 2nd PUC | Later |

## 6. Non-functional requirements

- **Performance:** chapter pages are static; the first load is under 200 KB of JavaScript on a
  budget Android phone over 4G.
- **Offline:** a started practice session continues without network and syncs later.
- **Availability:** school hours, 7 am to 9 pm IST, are the critical window.
- **Accessibility:** WCAG 2.2 AA contrast and keyboard use; readable at 200% zoom.
- **Privacy:** data hosted in India (Mumbai regions); no advertising or tracking SDKs; minors'
  data handled under the DPDP Act, 2023 (see [operations.md](operations.md)).
- **Content integrity:** `npm run validate` passes on every merge; no copyrighted text stored in the repo.
