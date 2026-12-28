// Diagnostic only. Do not feed this restricted ensemble into the predictor.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { parameters, dna } from "../../engines/aptafold-core/dna.ts";
import { fold } from "../../engines/aptafold-core/fold.ts";
const bytes = readFileSync(process.argv[2]);
const report = [];
for (const line of readFileSync(process.argv[3], "utf8").trim().split("\n")) {
  const { temp, salt, rows } = JSON.parse(line);
  const p = await parameters(bytes, temp, salt);
  const selected = rows.filter((r) => r.group === "A");
  assert.equal(selected.length, 31);
  const modes = ["complete", "omit31"];
  const summary = modes.map((mode) => {
    let maxPair = 0,
      maxDelta = 0,
      worst = null;
    for (const row of selected) {
      const m = dna(row.seq, p);
      const v = fold(
        mode === "complete"
          ? m
          : {
              ...m,
              hairpin: (i, j) => (j - i === 31 ? Infinity : m.hairpin(i, j)),
              inner: (i, j, k, l) =>
                k - i + j - l === 31 ? Infinity : m.inner(i, j, k, l),
            },
      );
      maxDelta = Math.max(maxDelta, Math.abs(v.ensemble - row.unsmoothed));
      let index = 0;
      for (let i = 0; i < m.n; i++)
        for (let j = i + 1; j < m.n; j++) {
          const delta = Math.abs(v.probabilities[i][j] - row.rawBpp[index++]);
          if (delta > maxPair) {
            maxPair = delta;
            worst = [row.key, i + 1, j + 1];
          }
        }
      assert.equal(index, row.rawBpp.length);
    }
    return { mode, maxPair, maxDelta, worst };
  });
  report.push({ temp, salt, summary });
}
assert.equal(report.length, 6);
console.log(
  JSON.stringify(
    report,
    (_, x) => (typeof x === "number" ? Number(x.toFixed(8)) : x),
    2,
  ),
);
