# Roadmap

## Done in the scaffold

- Four content layers with types, loader, cross-layer index, validator and templates
- Sample content: one program, two topics, one public-domain reference, two notes, five questions
- Learning engine with tests
- Student topic pages and MCQ practice with server-side grading
- Faculty coverage page
- Operations schema with row-level security

## Next

1. **Real curriculum.** Choose the first board or program and grade band; load its official
   syllabus into `content/syllabus/` and its references into `content/references/`.
2. **Auth and roles.** Supabase Auth sign-in; gate `/faculty` and `/ops` by membership role; sync
   `LearnerState` to `learner_progress`.
3. **Operations screens.** Class setup, timetable, attendance taking on a phone, assignments built
   from topics and question-bank items, gradebook.
4. **Faculty authoring loop.** AI-assisted drafting of notes and questions from reference units,
   review queue, and "what changed" reports when a reference is superseded.
5. **Assessment blueprints.** Generate test papers from outcomes, Bloom levels and difficulty.
6. **Written answers.** Rubric-based marking assistance for short and long answers.
7. **Guardian view.** Attendance, assignments and mastery bands for linked students.
8. **Offline and PWA.** Service worker for practice on low-connectivity devices.
