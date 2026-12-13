# Repository guide for coding and content agents

## Commands

- `npm run typecheck`: TypeScript check
- `npm run validate`: content integrity across the four layers (also runs in CI)
- `npm test`: unit tests
- `npm run build`: production build
- `npm run check`: the first three together. Run it, and `npm run build`, before every pull request.

## Content rules

1. **Four layers, links point downward only.** Questions → outcomes, notes, reference units.
   Notes → topics, reference units. Topics → reference units, prerequisite topics. References → nothing.
2. **Stable IDs.** Never rename or reuse an ID. Retire items with `review.status: retired`.
3. **Source fidelity.** Quote text only from a reference unit whose licence allows it; otherwise
   store `text: null` and link out. Never present a paraphrase as a quotation.
4. **Original questions.** Never copy items from copyrighted papers. Record `origin` on every item.
5. **Review.** Everything is authored as `draft`. Only faculty mark items `verified`, with
   `reviewedBy` and `reviewedOn`. Learner-facing pages show the status badge.
6. **Facts come from the reference layer or a cited source.** Mark unknowns as unknown.
7. **Textbooks are never committed.** They are listed in `library/textbooks.yaml` and downloaded into
   the git-ignored `library/textbooks/`. Reference units for them keep `text: null`.
8. **Google Classroom is the LMS.** Do not build features that duplicate Classroom's classes,
   stream or gradebook. Integrate through the Classroom API (see `docs/specs/google-classroom.md`).

## Code rules

- `src/lib/content/load.ts` and `src/lib/server/*` use the file system or secrets: server only,
  never import them into a `"use client"` component.
- Answer keys, explanations and rubrics never reach the browser before an answer is submitted:
  send `toPrompt(question)` and grade on the server.
- `src/lib/engine.ts` stays pure (no clock, network or storage); pass `now` in.
- Never trust a role, school or user ID sent by the client. Authorization is enforced by Supabase
  row-level security and re-checked in server routes.
- Migrations in `supabase/migrations/` are numbered; take the next free number and never apply one
  to a live database without the owner's OK.

## Secrets

Keys, tokens and learners' personal data never go in the repo, PR text, logs or screenshots.
They live in the hosting provider's environment variables and the Supabase dashboard. `.env*` files
stay out of git (except `.env.example`).

## Pull requests

The owner reviews from a phone. Open every PR body with a two-line summary (what changed, what
they must do), then details.

One task, one small PR against `main`. The body says what changed, how it was checked, and what the
owner must do next. Do not merge without the owner's OK.
