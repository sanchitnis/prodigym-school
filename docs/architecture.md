# Architecture

## 1. System context

```text
                     Google Workspace for Education (the school's)
            ┌─────────────────────────────────────────────────────────┐
            │  Google sign-in      Google Classroom (LMS)             │
            │                      classes · rosters · assignments ·  │
            │                      grades · student to-do list        │
            └───────▲───────────────────▲───────────────┬─────────────┘
                    │ OIDC              │ Classroom API  │ Pub/Sub push
                    │                   │ (per-teacher   │ (roster and
                    │                   │  OAuth)        │  coursework changes)
Browser (student, teacher, admin; guardian by email link)  │
  ├─ Next.js pages, pre-rendered from the content layers   │
  ├─ learning engine on the device (offline practice)      │
  └─ Supabase client (anon key, row-level security) ─┐     │
                                                     ├─ Supabase (Mumbai): Auth, Postgres, Vault
Next.js server routes (Vercel, Mumbai) ──────────────┘     │
  ├─ answer grading (answer keys stay on the server)       │
  ├─ Classroom sync: import, post coursework, push grades ◄┘
  └─ privileged operations (service role)

Official textbooks (KTBS, PU department) ── linked, never redistributed
```

Google Classroom stays the school's LMS. Prodigym provides the content, practice, analytics and
operations around it, and talks to Classroom through its API. See
[specs/google-classroom.md](specs/google-classroom.md).

## 2. Layers in the code

### 2.1 Content (`content/`, `src/lib/content/`)

The body of knowledge is four layers of plain files, versioned in git and reviewed by pull request.

| Layer | Purpose | Changes when |
| --- | --- | --- |
| References | The underlying sources, split into citable units with licence and provenance | A source changes (new edition, amendment) |
| Syllabus | Program > course > unit > topic > outcome, with prerequisites and planned hours | A board or the school revises the curriculum |
| Study notes | Faculty-written notes in fixed facets (summary, explanation, key points, worked examples, misconceptions, connections, teaching notes) | Teaching improves |
| Question banks | MCQ, short and long items tagged to outcomes, notes and references, with explanations and rubrics | Items are added, reviewed or retired |

`load.ts` reads the files, `index.ts` joins them by ID (notes for a topic, questions for a topic,
coverage per topic), and `validate.ts` checks that every link resolves, IDs are unique, rubrics add
up and verified items name a reviewer. Validation runs in CI, so a broken link cannot be merged.

Because content is compiled into the app at build time, learner pages are static, fast, cacheable
and work offline. There are no runtime database joins for content.

**Editions and revisions.** A reference can be `supersededBy` a newer one, and each unit can carry
`formerly` (its key in the old edition). That gives an old-to-new lookup and a list of every note
and question that cites a changed unit.

### 2.2 Learning engine (`src/lib/engine.ts`)

Pure functions over a serializable `LearnerState`: spaced-repetition scheduling per question,
mastery per outcome and topic, mastery bands (shown instead of raw scores), prerequisite unlocks,
and session planning (due reviews first, then new items from unlocked topics). No clock, network or
storage access, so it is unit-tested and runs offline.

### 2.3 App (`src/app/`)

| Route | Audience | What |
| --- | --- | --- |
| `/learn`, `/learn/[course]`, `/learn/[course]/[topic]` | Students | Syllabus, outcomes, notes by facet, quoted sources |
| `/practice/[topic]` | Students | MCQ practice; prompts only in the page, graded by `/api/questions/grade` |
| `/references/[ref]` | Everyone | Source browser |
| `/faculty` | Faculty | Coverage (outcomes assessed, notes, verified questions) and teaching notes |
| `/ops` | Admin | Operations modules and configuration status |

### 2.4 Google Classroom integration (`src/lib/server/classroom/`, planned)

- Sign-in: Supabase Auth's Google provider, with the domain checked on the server.
- Teachers grant Classroom scopes through incremental authorization. Their refresh tokens are kept
  in Supabase Vault.
- The sync service imports courses and rosters into the operations tables and posts practice sets
  as CourseWork with link materials. When a student finishes, the score goes back through
  `studentSubmissions.patch`.
- Classroom push notifications (Cloud Pub/Sub) trigger incremental syncs; a nightly full sync is the
  backstop. Migration `0002_google_classroom.sql` holds the ID links.
- A Classroom add-on (embedded practice inside Classroom) is a later level for schools with
  Education Plus or the Teaching and Learning upgrade.

### 2.5 Operations (`supabase/migrations/`)

Postgres with row-level security. Tables: schools, profiles, memberships (admin, faculty, student,
guardian), guardianships, academic years, class groups, enrolments, teaching assignments,
timetable slots, attendance, assignments, submissions, learner progress. Operations refer to
content by its string IDs (`course_id`, `topic_ids`, `question_ids`), so the database never holds a
copy of the curriculum.

Access rules in short: members read their school's structure; admins manage it; teachers take
attendance and set and grade assignments for the classes they teach; students and their guardians
read only that student's records; a student edits a submission only until it is graded.

## 3. Deployment

| Piece | Where |
| --- | --- |
| Web app and API routes | Vercel, functions pinned to the Mumbai region (`bom1`) |
| Database, auth, secrets | Supabase project in the Mumbai region (`ap-south-1`) |
| Classroom push notifications | Google Cloud Pub/Sub topic in the school's or our Google Cloud project, pushing to an API route |
| Textbooks | Official government sites; fetched only into a git-ignored local folder for authoring |

Environments: local (content-only preview without Supabase), preview (per pull request, Supabase
branch), production. Migrations are applied to production only with the owner's OK.

## 4. Security boundaries

- Server-only modules (file-system loader, service-role client) never enter client bundles.
- The browser never receives answer keys, explanations or rubrics before answering.
- Client-supplied roles and IDs are never trusted; RLS decides, server routes re-check.
- Teachers' Google refresh tokens live in Supabase Vault and are only read by server code.
- Faculty-only notes are rendered only on faculty pages. (Until auth is wired, the faculty page is
  open: see the roadmap.)

## 5. Where AI fits

AI is used to *produce and maintain* the layers, not to answer learners unsupervised at runtime:
drafting notes and questions from reference units, tagging items to outcomes, finding coverage gaps,
and re-checking items when a reference changes. Every AI-drafted item enters as `draft` and is
verified by a named faculty member. Runtime AI features (tutoring, feedback on written answers) are
on the roadmap and must cite reference units and respect the same review rules.
