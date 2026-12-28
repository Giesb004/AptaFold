import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  parameters,
  dna,
  evaluate,
  pairContrast,
} from "../../engines/aptafold-core/dna.ts";
import { fold } from "../../engines/aptafold-core/fold.ts";
import { parsePairs } from "../../engines/shared/index.ts";
const bytes = readFileSync(process.argv[2]);
const rows = JSON.parse(
  readFileSync(new URL("../literature/results.json", import.meta.url)),
).rows;
assert.equal(rows.length, 31);
const output = [];
for (const temp of [25, 37]) {
  const base = await parameters(bytes, temp, 1),
    mono = await parameters(bytes, temp, 0.147);
  const grid = [null, 0, 0.001, 0.005];
  const totals = grid.map((mgM) => ({
    temp,
    monoM: 0.147,
    mgM,
    exact: 0,
    changedVsNoMg: 0,
    meanPairs: 0,
  }));
  for (const { seq, db } of rows) {
    const m = dna(seq, base),
      reference = evaluate(m, db);
    const results = grid.map((mg, i) => {
      const model = mg === null ? dna(seq, mono) : pairContrast(m, 0.147, mg);
      const v = fold(model);
      if (mg !== null) {
        const shift =
          reference.minimum +
          model.ionContrast.perPair * parsePairs(db, seq.length).length;
        assert.ok(Math.abs(evaluate(model, db).minimum - shift) < 1e-8);
      }
      const pairs =
        v.probabilities.reduce((s, row) => s + row.reduce((a, b) => a + b), 0) /
        2;
      totals[i].exact += Number(v.db === db);
      totals[i].meanPairs += pairs / rows.length;
      return { ...v, pairs };
    });
    for (let i = 0; i < grid.length; i++) {
      totals[i].changedVsNoMg += Number(results[i].db !== results[1].db);
      if (i > 1) {
        assert.ok(results[i].pairs >= results[i - 1].pairs - 1e-8);
        assert.ok(results[i].ensemble <= results[i - 1].ensemble + 1e-8);
      }
    }
  }
  output.push(...totals);
}
console.log(
  JSON.stringify(
    output,
    (_, x) => (typeof x === "number" ? Number(x.toFixed(7)) : x),
    2,
  ),
);
