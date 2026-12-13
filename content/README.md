# Content layers

All learning content lives here as plain files, reviewed through pull requests like code.
There are four layers. Links point downward only, by stable ID.

| Layer | Folder | What it holds | Links to |
| --- | --- | --- | --- |
| 1. References | `references/` | Source documents (textbooks, primary texts, standards, statutes, datasets) split into citable units | nothing |
| 2. Syllabus | `syllabus/` | Programs > courses > units > topics > learning outcomes | reference units, prerequisite topics |
| 3. Study notes | `notes/` | Faculty-written notes, one idea per note, in facets | topics, reference units |
| 4. Question banks | `question-banks/` | MCQ, short and long questions with explanations and rubrics | outcomes, notes, reference units |

```text
question ──assesses──> outcome ──belongs to──> topic ──scoped by──> reference unit
    │                                            ▲                       ▲
    ├──revise with──> note ──serves──────────────┘                       │
    └──settled by──────────────────────────────────────────────────────┘
```

Why the split:

- **References** change only when a source changes (a new edition). Keeping them apart means a new
  edition is one file plus `supersededBy`/`formerly` links, and every note and question that cites
  an old unit can be found and re-checked.
- **Syllabus** changes when a board or the school revises its curriculum. One topic can be taught in
  several programs; notes and questions attach to topics and outcomes, so they are reused.
- **Notes** carry the teaching. They are reviewed by faculty and show `draft` until a named reviewer
  verifies them.
- **Question banks** are tagged to outcomes, which gives coverage reports, adaptive practice and
  blueprint-based test papers for free.

## IDs

| Kind | Pattern | Example |
| --- | --- | --- |
| Reference | `ref.<slug>` | `ref.euclid-elements-heath` |
| Reference unit | `<reference-id>#<key>` | `ref.euclid-elements-heath#I.47` |
| Program | `prog.<slug>` | `prog.sample-middle-school` |
| Course / unit / topic / outcome | dotted path | `math-8.geometry.pythagoras.lo2` |
| Note | `note.<subject>.<slug>` | `note.math.pythagoras-theorem` |
| Question bank / question | `qb.<slug>` / `q.<course>.<topic>.<nnn>` | `q.math-8.pythagoras.001` |

IDs are permanent. Retire an item (`review.status: retired`) instead of reusing its ID.

## Rules

1. Quote source text only from a reference unit whose licence allows it. Otherwise set `text: null`
   and link out.
2. Never copy questions from copyrighted papers. Record where every question came from in `origin`.
3. Everything starts as `draft`. Only faculty set `verified`, with `reviewedBy` and `reviewedOn`.
4. Run `npm run validate` before opening a pull request. CI runs it too.

Each folder has a `_TEMPLATE` file to copy. Files whose names start with `_` are ignored.
