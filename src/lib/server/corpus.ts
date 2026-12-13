import "server-only";
import { loadCorpus } from "../content/load";
import { buildIndex, type CorpusIndex } from "../content/index";

let cached: CorpusIndex | null = null;

/** The content index, built once per server process (and once per static build). */
export function getIndex(): CorpusIndex {
  if (!cached) cached = buildIndex(loadCorpus());
  return cached;
}
