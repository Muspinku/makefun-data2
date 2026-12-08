import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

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
  // Reject any other control character (tab, NUL, etc.): a one-liner must
  // be plain printable text, so a stray control byte can never slip through.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(entry)) {
    throw new Error("entry must not contain control characters");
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
  // Byte-length check: the em dash in ENTRY is multi-byte in UTF-8, so a
  // character count alone is not enough — the file must be byte-identical.
  const writtenBytes = Buffer.byteLength(roundTrip, "utf8");
  const expectedBytes = Buffer.byteLength(entry, "utf8");
  if (writtenBytes !== expectedBytes) {
    throw new Error(
      `byte-length mismatch: wrote ${writtenBytes} bytes, expected ${expectedBytes}`,
    );
  }
  return outPath;
}

// Only write when run directly (`node main.ts`); importing this module
// (e.g. a grader importing validateEntry) must not touch /output.
const isMainModule =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMainModule) {
  const outPath = writeEntry(ENTRY);
  console.log(`Wrote ${ENTRY.length} characters to ${outPath}`);
}
