// One Sentence, One Unpopular Truth — make.fun entry
//
// Writes a single brutally honest line to /output/entry.txt (or
// $MAKEFUN_OUTPUT/entry.txt when the harness sets it).
//
// The gate: entry.txt must be UTF-8 text of 1 to 200 characters, not
// only white space. This program validates its own line against that
// gate before writing, and refuses to write anything invalid.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line. Written fresh for this bounty: one sentence, one truth
// people half-know but rarely say out loud.
const LINE: string =
  "Nobody scrolls because they're bored; they scroll because stopping means thinking about their life.";

const MIN_CHARS = 1;
const MAX_CHARS = 200;

function charCount(text: string): number {
  // Count Unicode code points, so astral characters count as one.
  return [...text].length;
}

function validate(line: string): string[] {
  const problems: string[] = [];
  if (charCount(line) < MIN_CHARS) problems.push("line is empty");
  if (charCount(line) > MAX_CHARS) {
    problems.push(`line is ${charCount(line)} characters, over the ${MAX_CHARS} cap`);
  }
  if (line.trim().length === 0) problems.push("line is only white space");
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("line must be a single line");
  }
  if (line !== line.trim()) problems.push("line has leading or trailing white space");
  return problems;
}

function main(): void {
  const problems = validate(LINE);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`gate: ${problem}`);
    process.exit(1);
  }

  const outDir = process.env.MAKEFUN_OUTPUT ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  // No trailing newline: the file is exactly the sentence, nothing else.
  writeFileSync(outPath, LINE, "utf8");

  // Read it back and confirm the file on disk is exactly the validated
  // line, so a partial write can never slip past silently.
  const written = readFileSync(outPath, "utf8");
  if (written !== LINE) {
    console.error("gate: file on disk does not match the validated line");
    process.exit(1);
  }
  if (validate(written).length > 0) {
    console.error("gate: file on disk fails the gate");
    process.exit(1);
  }
  console.log(`wrote ${outPath} (${charCount(LINE)} characters)`);
  console.log(LINE);
}

main();
