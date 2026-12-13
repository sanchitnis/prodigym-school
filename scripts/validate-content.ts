/**
 * Checks every cross-layer link in /content. Exits 1 on errors; warnings are printed but pass.
 *   npm run validate
 */
import { loadCorpus } from "../src/lib/content/load";
import { validateCorpus } from "../src/lib/content/validate";

const corpus = loadCorpus();
const issues = validateCorpus(corpus);
const errors = issues.filter((i) => i.level === "error");
const warnings = issues.filter((i) => i.level === "warning");

console.log(
  `Content: ${corpus.references.length} references, ${corpus.programs.length} programs, ` +
    `${corpus.notes.length} notes, ${corpus.banks.reduce((n, b) => n + b.questions.length, 0)} questions`,
);
for (const w of warnings) console.log(`  warning  ${w.where}: ${w.message}`);
for (const e of errors) console.log(`  ERROR    ${e.where}: ${e.message}`);
console.log(errors.length ? `${errors.length} error(s)` : "OK");
process.exit(errors.length ? 1 : 0);
