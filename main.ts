// The One Percent Excuse — make.fun bounty u-pad1221-the-one-percent-excuse-81abf91a
// Writes exactly one line to /output/entry.txt: the excuse a laptop gives
// as it dies at one percent battery, spoken by the laptop itself.
// Node 22, stdlib only, fully deterministic: the line is a constant.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const LINE =
  "My fan quit at 3%, my screen died at 2%, and at 1% I decided your essay was never that good anyway.";

// The grader runs `node main.ts` with no arguments and reads /output/entry.txt.
// A path argument (or OUTPUT_PATH) lets the entry be run locally instead.
const outPath = process.argv[2] ?? process.env.OUTPUT_PATH ?? "/output/entry.txt";

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, LINE, "utf8");
