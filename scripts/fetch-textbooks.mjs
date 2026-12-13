/**
 * Downloads the official textbooks listed in library/textbooks.yaml into library/textbooks/
 * (git-ignored) and records their SHA-256 in library/textbooks.lock.json (committed).
 *
 *   npm run textbooks                 download every book that has a url
 *   npm run textbooks -- --discover   also list candidate PDF links for books whose url is null
 *
 * A lock entry that disagrees with a fresh download is reported, never silently replaced:
 * it means the publisher changed the file (a new edition or a correction), and notes and
 * questions that cite it need a check.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";

const ROOT = process.cwd();
const manifest = parse(fs.readFileSync(path.join(ROOT, "library/textbooks.yaml"), "utf8"));
const outDir = path.join(ROOT, "library/textbooks");
const lockPath = path.join(ROOT, "library/textbooks.lock.json");
const lock = fs.existsSync(lockPath) ? JSON.parse(fs.readFileSync(lockPath, "utf8")) : {};
const discover = process.argv.includes("--discover");
fs.mkdirSync(outDir, { recursive: true });

async function download(book) {
  const res = await fetch(book.url, { redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.subarray(0, 5).toString() !== "%PDF-") throw new Error("response is not a PDF");
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  const file = `${book.id}.pdf`;
  fs.writeFileSync(path.join(outDir, file), buf);
  const previous = lock[book.id];
  if (previous && previous.sha256 !== sha256) {
    console.log(`  CHANGED  ${book.id}: the publisher's file differs from the locked one. Review citations, then update the lock.`);
    return;
  }
  lock[book.id] = { reference: book.reference, url: book.url, file, bytes: buf.length, sha256, downloadedOn: new Date().toISOString().slice(0, 10) };
  console.log(`  ok       ${book.id} (${(buf.length / 1e6).toFixed(1)} MB)`);
}

async function candidates(book) {
  const res = await fetch(book.listingPage);
  if (!res.ok) throw new Error(`listing page HTTP ${res.status}`);
  const html = await res.text();
  const re = new RegExp(book.match, "i");
  const links = [...html.matchAll(/href="([^"]+\.pdf)"/gi)]
    .map((m) => new URL(m[1], book.listingPage).href)
    .filter((href) => re.test(decodeURIComponent(href)));
  return [...new Set(links)];
}

let failed = 0;
for (const book of manifest.books) {
  try {
    if (book.url) await download(book);
    else if (discover) {
      const found = await candidates(book);
      console.log(`  pick     ${book.id}: ${found.length ? found.join("  |  ") : "no matching PDF links found"}`);
    } else console.log(`  skip     ${book.id}: url not confirmed yet (run with --discover)`);
  } catch (err) {
    failed++;
    console.log(`  FAILED   ${book.id}: ${err.message}`);
  }
}
fs.writeFileSync(lockPath, JSON.stringify(lock, null, 2) + "\n");
process.exit(failed ? 1 : 0);
