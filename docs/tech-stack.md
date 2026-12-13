# Technology stack

| Layer | Choice | Why |
| --- | --- | --- |
| Language | TypeScript 5 (strict) | One language for app, content tooling and tests |
| Web framework | Next.js 15 (App Router), React 19 | Static pre-rendering of every chapter page from the content layers; server routes for grading and Classroom sync; one deployable |
| Styling | Tailwind CSS 4 | Brand tokens as CSS variables (see [brand/brand-guidelines.md](brand/brand-guidelines.md)); small CSS for budget phones |
| Fonts | Noto Sans, Noto Sans Kannada, Noto Serif (Google Fonts, open licence) | Matching English and Kannada scripts for the Kannada-medium phase |
| Content storage | YAML and Markdown files in git (`content/`) | Reviewed by pull request like code; full history; no database needed to read content |
| Content tooling | `yaml` parser, custom validator (`npm run validate`), textbook fetcher (`npm run textbooks`) | Cross-layer integrity is checked in CI |
| Database | Supabase Postgres, Mumbai region | Operations data with row-level security; data held in India |
| Auth | Supabase Auth with the Google provider | Students and teachers sign in with their school Google accounts |
| Secrets | Supabase Vault and hosting environment variables | Teachers' Classroom refresh tokens never leave the server |
| LMS | Google Classroom API (courses, rosters, coursework, submissions, push notifications through Cloud Pub/Sub) | The school's existing LMS; we integrate rather than replace |
| Hosting | Vercel, functions in Mumbai (`bom1`) | Preview deployment per pull request; edge caching of static pages |
| Learning engine | Own TypeScript module (`src/lib/engine.ts`) | Spaced repetition and mastery that run on the device and offline |
| AI for content | Claude via the Anthropic API: Sonnet 5.5 (`claude-sonnet-5-5`) for bulk drafting, Opus 5.5 (`claude-opus-5-5`) for checking drafts against the chapter | Drafts notes, questions and rubrics as `draft` for faculty review; used in authoring tools, not in student-facing answers |
| Tests | `node:test` through `tsx` for unit tests; Playwright for end-to-end (to add) | Fast unit tests in CI; browser tests for practice and Classroom flows |
| CI | GitHub Actions: typecheck, validate content, unit tests, build | Every pull request must pass |
| Email (parents) | A transactional email provider (to choose) | Weekly digest and absence alerts |

## Versions

The exact versions are pinned in `package-lock.json`. At the time of writing:
- Next.js 15.5
- React 19.1
- Tailwind CSS 4.3
- TypeScript 5.9
- `@supabase/supabase-js` 2.120

## Working from a phone

The owner reviews and steers this project from Claude on mobile, so the repository is set up for
that:
- Every change arrives as a small pull request with a short summary at the top.
- CI does the checking, so nothing needs to be run locally to review.
- Docs are Markdown that reads well on GitHub's mobile view.
- Decisions that need the owner are asked as one question with a recommended option.
