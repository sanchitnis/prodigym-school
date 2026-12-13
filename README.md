# Prodigym School

A platform for AI-native schools. It helps **students** learn, helps **faculty** teach and keep
course content in good shape, and runs the **school office** (classes, timetable, attendance,
assignments) on the same data.

**First programs:** Karnataka State Board.
- Class 10 (SSLC): Mathematics and Science.
- 2nd PUC: Physics, Chemistry, Mathematics and Biology.

Google Classroom stays the school's LMS: Prodigym signs people in with Google, syncs classes, and
posts work and grades through the Classroom API. Start with [docs/intent.md](docs/intent.md).

## The idea in one picture

```text
             ┌──────────────── content/ (in git, reviewed by pull request) ────────────────┐
             │  1 references   →   2 syllabus   →   3 study notes   →   4 question banks    │
             │  sources, split     programs,        faculty notes,      MCQ / short / long, │
             │  into citable       courses, topics, one idea each,      tagged to outcomes  │
             │  units              outcomes         in facets                               │
             └──────────────────────────────────────┬─────────────────────────────────────┘
                                                    │ built into the app at build time
      ┌───────────────────────────────┬─────────────┴──────────────┬───────────────────────────┐
      │ Students                      │ Faculty                     │ Operations                │
      │ topic pages, sources,         │ coverage and review status, │ classes, enrolment,       │
      │ adaptive practice, mastery    │ teaching notes              │ timetable, attendance,    │
      │ bands                         │                             │ assignments (Supabase)    │
      └───────────────────────────────┴────────────────────────────┴───────────────────────────┘
```

The four content layers are kept apart on purpose. A new textbook edition touches only
`references/`; a board's syllabus revision touches only `syllabus/`; notes and questions attach to
topics and outcomes, so they are reused across programs and survive both. See
[content/README.md](content/README.md).

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm run check        # typecheck + content validation + unit tests
npm run build        # production build (pre-renders every course, topic and reference page)
```

The app runs without any environment variables in content-only preview mode. To turn on school
operations, create a Supabase project, apply `supabase/migrations/`, and fill in `.env.example`
as `.env.local`.

## Layout

| Path | What |
| --- | --- |
| `content/` | The four content layers, with `_TEMPLATE` files to copy |
| `src/lib/content/` | Types, loader, cross-layer index and validator for the content |
| `src/lib/engine.ts` | Pure learning engine: spaced repetition, mastery, unlocks, session plans |
| `src/app/` | Next.js App Router pages: learn, practice, faculty, operations |
| `src/app/api/` | Server routes (answer grading keeps answer keys off the browser) |
| `supabase/migrations/` | Operations schema with row-level security |
| `library/textbooks.yaml` | Official textbook PDFs; `npm run textbooks` downloads them (not committed) |
| `tests/` | Unit tests (`node:test`) |
| `docs/` | Architecture, roadmap, decisions |

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Supabase (Postgres, Auth, RLS),
deployable on Vercel.
