# Content specification: Karnataka programs

The four layers are described in [content/README.md](../../content/README.md). This spec covers
how they are filled for the Karnataka State Board.

## 1. Programs and textbooks

| Program ID | Courses | Textbooks | Publisher |
| --- | --- | --- | --- |
| `prog.ka-sslc-2026-27` | `sslc-maths`, `sslc-science` | Mathematics and Science, Class 10, English medium, Parts 1 and 2, 2026-27 | Karnataka Textbook Society |
| `prog.ka-2puc-science-2026-27` | `puc2-physics`, `puc2-chemistry`, `puc2-maths`, `puc2-biology` | NCERT Class XII Physics (I, II), Chemistry (I, II), Mathematics (I, II), Biology | NCERT, prescribed and hosted by the Department of School Education (Pre-University), Karnataka |

Sources:
- Class 10 books are on the Karnataka Textbook Society site (`textbooks.karnataka.gov.in`).
- 2nd PUC books are on the Pre-University portal (`pue.karnataka.gov.in`).

Karnataka has used NCERT books for PUC Physics, Chemistry, Mathematics and Biology for several
years. [Deccan Herald, Sept 2023](https://www.deccanherald.com/india/karnataka/ncert-textbooks-for-three-more-pu-subjects-2682140)
reports that this continues and is being extended to more subjects.

### Textbook files

The books are copyright of the Government of Karnataka or NCERT, so the PDFs are **not committed**.
- `library/textbooks.yaml` lists each official PDF link.
- `npm run textbooks` downloads the PDFs into `library/textbooks/`, which git ignores.
- The same command records each file's SHA-256 in `library/textbooks.lock.json`. When a publisher
  silently replaces a file, the checksum changes and the script flags it.

Students and teachers always get a link to the official PDF, never a copy from us.

### What is verified and what is not

- **Chapter lists in `content/references/` and `content/syllabus/`:**
  - The 2nd PUC lists follow the rationalised NCERT contents.
  - The SSLC lists come from secondary sources.
  - All of them must be checked against the downloaded books and the 2026-27 KSEAB syllabus before
    any note or question for those chapters is marked verified.
  - The SSLC Part 1 and Part 2 split is not yet recorded.
- **Learning outcomes:** empty until faculty enter them from the official syllabus and blueprint.
  The validator warns about every topic without outcomes.

## 2. Layer rules for these programs

| Layer | Unit | Rule |
| --- | --- | --- |
| References | One reference per book; one unit per chapter (`ch01`, `ch02`, ...). Page ranges can be added later. | `text: null` always (copyright). |
| Syllabus | One topic per chapter, under a unit per textbook part | Outcomes taken from the official syllabus document; Bloom level per outcome |
| Notes | One learner note per chapter, split further if a chapter is long. One faculty note per chapter (period plan, misconceptions, lab or activity notes). | Cite the chapter unit; never paste textbook paragraphs; worked examples are our own |
| Question banks | One bank per course | Original items only; tag every item to outcomes; record `origin` |

## 3. Question formats

The question types follow the board papers. The current blueprint (marks per type and
chapter weightage) must be confirmed from the latest KSEAB model papers before practice papers are
generated.

| Format | Type in the bank | Used for |
| --- | --- | --- |
| Multiple choice (1 mark) | `mcq` | SSLC and 2nd PUC part A; KCET-style practice |
| Fill in the blank / one word (1 mark) | `short`, `marks: 1` | Part A |
| Very short and short answer (2 to 3 marks) | `short` | Part B and C |
| Long answer and problems (4 to 5 marks) | `long` | Part D and E |
| Diagram-based | `short` or `long` with an image asset | Science and Biology |

Every written item carries a rubric, with one line per creditable point. That is what lets teachers
and, later, AI-assisted marking grade consistently.

## 4. Review workflow

```text
draft ──(author submits)──> in-review ──(subject teacher verifies)──> verified
  ▲                              │
  └────────(changes needed)──────┘                 verified ──(textbook changed)──> in-review
```

- AI-drafted items always start as `draft` with `origin: ai-draft:<model>`.
- A verifier must be a teacher of that subject. `reviewedBy` and `reviewedOn` are required.
- When a textbook's checksum changes, every item citing that book returns to `in-review`.

## 5. Production order

1. Download the books and confirm the chapter lists.
2. Faculty enter outcomes for every chapter, starting with SSLC Mathematics and 2nd PUC Physics.
3. AI drafts one learner note and 10 to 15 questions per chapter; teachers review.
4. Faculty notes (period plans) follow the teaching calendar.
5. Practice papers once the blueprint is confirmed.
