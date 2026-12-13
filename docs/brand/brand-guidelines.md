# Brand guidelines

Status: first version, for review.

## 1. Name and promise

- **Name:** Prodigym School. Write it as two words, capital P and S. In running text after the first
  mention, "Prodigym" is fine. Never write "ProdiGym" or "PRODIGYM" except in the logo's small caps.
- **One-line promise:** *Every chapter, understood.*
- **What we say we are:** a learning and school-operations platform that works with Google Classroom.
- **Who we speak to:** students of Class 10 and 2nd PUC, their teachers, school leaders and parents in Karnataka.

## 2. Personality

| We are | We are not |
| --- | --- |
| Clear: plain words, short sentences | Clever: no jargon, no hype ("revolutionary", "AI-powered magic") |
| Encouraging: progress, next steps | Pushy: no rankings, no "you failed", no fear of exams |
| Trustworthy: we cite the textbook and name the reviewer | Vague: no unsourced claims |
| Local: Karnataka syllabus, Indian examples, rupees, IST | Generic: no foreign exam terms or examples |

## 3. Voice and wording

- Address the student as "you". Address teachers as colleagues.
- Use mastery bands, not scores, to describe a student: *not started, beginning, developing,
  secure, mastered*. Show marks only where the board shows marks (practice papers).
- Feedback on a wrong answer explains why, then points to the note: "Not quite. 14 cm comes from
  adding the sides. Revise: Finding the hypotenuse."
- Say "textbook", "chapter", "SSLC", "2nd PUC" as schools do. Say "Classroom" for Google Classroom.
- Dates as 13 Dec 2026; times as 9:30 am IST; numbers in the Indian system (1,00,000) in
  parent and office reports.
- AI is described by what it does ("drafted by AI, checked by Ms Rao"), never as a person.

## 4. Logo

Files are in `public/brand/`:
- `logo-mark.svg` is the square mark, for app icons and avatars.
- `logo.svg` is the mark with the wordmark.

The mark is an open book whose spine rises into an upward step, in saffron. It stands for learning
that builds on itself.

- Clear space around the logo: at least one quarter of the mark's height on every side.
- Minimum size: mark 24 px; full logo 120 px wide.
- On dark or indigo backgrounds use the mark as is (it carries its own indigo tile). Do not recolour,
  stretch, rotate, outline or add effects.
- The logo is a first concept. A designer should refine it before printed material.

## 5. Colour

| Token | Hex | Use | Contrast |
| --- | --- | --- | --- |
| `--brand-indigo` | `#2B2F8F` | Primary: buttons, links, headers, logo tile | White text 11.0:1 |
| `--brand-indigo-light` | `#4A50C8` | Hover, focus rings, charts | White text 6.4:1 |
| `--brand-saffron` | `#F5A524` | Accent: highlights, streaks, the logo step. Fill only, never text on white | Ink text 7.9:1 |
| `--brand-saffron-deep` | `#8A5300` | Saffron-coloured text on white | 6.3:1 |
| `--brand-ink` | `#1B1F3B` | Body text | On white 16.1:1 |
| `--brand-slate` | `#5B6178` | Secondary text | On white 6.1:1 |
| `--brand-paper` | `#F6F5F1` | Page background | Ink 14.7:1 |
| `--brand-success` | `#1F7A4D` | Correct, verified | White text 5.3:1 |
| `--brand-danger` | `#B4351F` | Wrong, absent, errors | White text 6.1:1 |

Every text pairing above meets WCAG 2.2 AA (4.5:1). Never use colour alone to carry meaning: pair
it with a word or icon (for example, "Correct ✓").

**Mastery band colours** run from paper to indigo, with labels always shown:

| Band | Colour |
| --- | --- |
| Not started | `#E6E5EE` |
| Beginning | `#C9CBEF` |
| Developing | `#8F93DE` |
| Secure | `#4A50C8` |
| Mastered | `#2B2F8F` |

## 6. Typography

| Use | Font | Weight | Size (mobile / desktop) |
| --- | --- | --- | --- |
| Headings | Noto Sans | 700 | 22 / 28 px |
| Body | Noto Sans | 400 | 16 / 17 px, line height 1.6 |
| Kannada text | Noto Sans Kannada | 400, 700 | 1 px larger than Latin at the same level |
| Textbook and source quotations | Noto Serif | 400 | 16 / 17 px |
| Numbers in tables | Noto Sans, tabular figures | 400 | 14 px |

All Noto fonts are under the SIL Open Font License. Load only the weights listed.

## 7. Layout and components

- **Mobile first.** Design at 360 px wide first. Tap targets are at least 44 px tall.
- **Spacing:** 4 px base, mostly 8, 16 and 24 px.
- **Radius:** 12 px for cards, 8 px for buttons and inputs.
- **Cards** are white on paper, with a 1 px `#E6E5EE` border and no heavy shadows.
- **Status badges** use the review state: draft (saffron fill, ink text), in review (indigo-light
  tint), verified (success).
- **Icons:** one outline icon set (for example, Lucide), 1.5 px stroke, never mixed with other sets.

## 8. Imagery

- Real Karnataka classrooms and students only with written consent. Otherwise use simple
  illustrations or diagrams.
- Diagrams in notes follow textbook conventions (labels, units) and use the brand palette.
- Never use textbook illustrations, which are copyright.

## 9. Co-branding with schools and Google

- **Schools:** the school's name and crest lead on their reports and parent emails, with "Powered
  by Prodigym School" in the footer.
- **Google:** say "works with Google Classroom". Do not use Google's logos or imply endorsement
  without following Google's brand permissions.
