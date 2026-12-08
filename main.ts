import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY =
  "Renamed every variable to data2: one canonical name ends all naming debates, makes every grep return exactly one match, and turns the codebase into a single searchable truth — readability was never in the spec.";

export const ENTRY_CAP = 280;

export function validateEntry(entry: string): void {
  if (entry.length < 1 || entry.length > ENTRY_CAP) {
    throw new Error(`entry must be 1-${ENTRY_CAP} characters, got ${entry.length}`);
  }
  if (entry.trim().length === 0) {
    throw new Error("entry must not be empty or whitespace-only");
  }
  if (entry.includes("\n") || entry.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (entry !== entry.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
  if (!/[A-Za-z]/.test(entry)) {
    throw new Error("entry must contain at least one letter");
  }
}

export function writeEntry(entry: string): string {
  validateEntry(entry);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, entry, "utf8");
  const roundTrip = readFileSync(outPath, "utf8");
  if (roundTrip !== entry) {
    throw new Error("round-trip check failed: entry.txt does not match ENTRY");
  }
  return outPath;
}

const outPath = writeEntry(ENTRY);
console.log(`Wrote ${ENTRY.length} characters to ${outPath}`);
