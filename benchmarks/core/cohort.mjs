import { createInterface } from "node:readline";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { parameters, dna, evaluate } from "../../engines/aptafold-core/dna.ts";
import { fold } from "../../engines/aptafold-core/fold.ts";
import { parsePairs } from "../../engines/shared/index.ts";
import { score } from "../metrics.mjs";
const p = await parameters(readFileSync(process.argv[2]), 25, 1);
let n = 0,
  same = 0,
  nativeExact = 0,
  exact = 0,
  f1 = 0,
  defined = 0;
for await (const line of createInterface({ input: process.stdin })) {
  const [seq, ref, db, energy] = JSON.parse(line);
  const m = dna(seq, p);
  const v = fold(m);
  assert.equal(v.mfe, energy, "MFE at row " + (n + 1));
  assert.equal(evaluate(m, db).minimum, energy);
  const metric = score(parsePairs(v.db, m.n), parsePairs(ref, m.n), m.n);
  n++;
  same += Number(v.db === db);
  nativeExact += Number(db === ref);
  exact += metric.exact;
  if (metric.f1 !== null) {
    f1 += metric.f1;
    defined++;
  }
  if (n % 5000 === 0) console.error(n);
}
assert.equal(n, 25000);
assert.equal(nativeExact, 4301);
console.log(
  JSON.stringify(
    { n, same, nativeExact, exact, f1: f1 / defined, defined },
    null,
    2,
  ),
);
