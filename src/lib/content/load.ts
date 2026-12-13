/**
 * Reads the four content layers from /content into a typed corpus.
 *
 * File formats:
 *   content/references/<id>.yaml           one Reference with its units
 *   content/syllabus/<program>.yaml        one Program with courses > units > topics > outcomes
 *   content/notes/** /*.md                  YAML front matter + "## <facet>" sections
 *   content/question-banks/** /*.yaml       one QuestionBank
 *
 * This module uses the file system, so it runs at build time (server components, scripts,
 * tests) and must never be imported into a client component.
 */
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import {
  NOTE_FACETS,
  type Corpus,
  type Note,
  type NoteFacet,
  type Program,
  type QuestionBank,
  type Reference,
} from "./types";

export const CONTENT_ROOT = path.join(process.cwd(), "content");

function listFiles(dir: string, ext: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full, ext));
    else if (entry.name.endsWith(ext) && !entry.name.startsWith("_")) out.push(full);
  }
  return out.sort();
}

function readYaml<T>(file: string): T {
  return parseYaml(fs.readFileSync(file, "utf8")) as T;
}

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

/** Parses a note file: YAML front matter, then one "## <facet>" section per facet. */
export function parseNote(source: string, file = "<note>"): Note {
  const match = FRONT_MATTER.exec(source);
  if (!match) throw new Error(`${file}: missing YAML front matter`);
  const meta = parseYaml(match[1]) as Omit<Note, "facets">;
  const facets: Partial<Record<NoteFacet, string>> = {};
  const parts = match[2].split(/^## +/m).slice(1);
  for (const part of parts) {
    const newline = part.indexOf("\n");
    const heading = (newline === -1 ? part : part.slice(0, newline)).trim().toLowerCase();
    const body = newline === -1 ? "" : part.slice(newline + 1).trim();
    if (!(NOTE_FACETS as readonly string[]).includes(heading)) {
      throw new Error(`${file}: unknown facet "## ${heading}". Allowed: ${NOTE_FACETS.join(", ")}`);
    }
    facets[heading as NoteFacet] = body;
  }
  return { ...meta, facets };
}

export function loadCorpus(root: string = CONTENT_ROOT): Corpus {
  return {
    references: listFiles(path.join(root, "references"), ".yaml").map((f) => readYaml<Reference>(f)),
    programs: listFiles(path.join(root, "syllabus"), ".yaml").map((f) => readYaml<Program>(f)),
    notes: listFiles(path.join(root, "notes"), ".md").map((f) =>
      parseNote(fs.readFileSync(f, "utf8"), path.relative(root, f)),
    ),
    banks: listFiles(path.join(root, "question-banks"), ".yaml").map((f) => readYaml<QuestionBank>(f)),
  };
}
