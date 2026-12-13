# Roadmap

## Done in the scaffold

- Four content layers with types, loader, cross-layer index, validator and templates
- Sample content: one program, two topics, one public-domain reference, two notes, five questions
- Learning engine with tests
- Student topic pages and MCQ practice with server-side grading
- Faculty coverage page
- Operations schema with row-level security

## Done in the Karnataka phase

- First programs: Karnataka SSLC (Class 10) Maths and Science; 2nd PUC Physics, Chemistry, Maths
  and Biology. Chapter-level syllabus and textbook references are in place; outcomes are still to come.
- Textbook manifest and downloader (`npm run textbooks`); the PDFs are not committed.
- Intent, specs, tech stack, brand guidelines and the school-management proposal.
- Google Classroom design and the link schema (`0002_google_classroom.sql`).

## Next

1. **Textbooks and outcomes.** Download the books, confirm chapter lists and the SSLC part split,
   and enter learning outcomes from the 2026-27 KSEAB syllabus.
2. **Auth and Classroom Level 1.** Google sign-in with a domain check; per-teacher Classroom
   consent; import courses and rosters; post practice sets as CourseWork; grade passback. Also
   gate `/faculty` and `/ops` by role and sync `LearnerState` to `learner_progress`.
3. **Operations screens.** Class setup, timetable, attendance taking on a phone, assignments built
   from topics and question-bank items, gradebook.
4. **Faculty authoring loop.** AI-assisted drafting of notes and questions from reference units,
   review queue, and "what changed" reports when a reference is superseded.
5. **Assessment blueprints.** Generate test papers from outcomes, Bloom levels and difficulty.
6. **Written answers.** Rubric-based marking assistance for short and long answers.
7. **Guardian view.** Attendance, assignments and mastery bands for linked students.
8. **Offline and PWA.** Service worker for practice on low-connectivity devices.
9. **Classroom add-on (Level 2)** for schools with Education Plus or the Teaching and Learning upgrade.
10. **Kannada medium.**
