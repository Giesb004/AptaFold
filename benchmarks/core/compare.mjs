import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { parameters, dna, evaluate } from "../../engines/aptafold-core/dna.ts";
import { fold } from "../../engines/aptafold-core/fold.ts";
import { parsePairs } from "../../engines/shared/index.ts";
import { score } from "../metrics.mjs";
const bytes = readFileSync(process.argv[2]);
const report = [];
const low = process.argv[4] === "low";
const grid = new Set(
  [25, 37].flatMap((t) =>
    (low ? [0.05, 0.147, 0.15] : [1, 1.021]).map((s) => t + "/" + s),
  ),
);
const close = (a, b) => Math.abs(a - b) < 1e-8;
for (const line of readFileSync(process.argv[3], "utf8").trim().split("\n")) {
  const { temp, salt, motifs, rows, terms } = JSON.parse(line);
  assert.equal(motifs.length, 416);
  const p = await parameters(bytes, temp, salt);
  assert.ok(grid.delete(temp + "/" + salt));
  if (low) assert.deepEqual(p.salt, terms);
  for (const [seq, db, native] of motifs) {
    const fixed = evaluate(dna(seq, p), db);
    assert.ok(
      close(fixed.minimum, native),
      JSON.stringify({ temp, salt, seq, db, native, fixed: fixed.minimum }),
    );
  }
  for (const group of ["A", "B100"]) {
    const selected = rows.filter((r) => r.group === group);
    assert.equal(selected.length, group === "A" ? 31 : 100);
    let maxRaw = 0,
      maxPairRaw = 0,
      same = 0,
      exact = 0,
      f1 = 0,
      defined = 0,
      maxDelta = 0,
      maxPair = 0,
      mae = 0,
      nn = 0;
    for (const row of selected) {
      const model = dna(row.seq, p);
      const v = fold(model);
      assert.ok(
        close(v.mfe, row.mfe),
        JSON.stringify([temp, salt, row.key, v.mfe, row.mfe]),
      );
      assert.ok(close(evaluate(model, row.db).minimum, row.mfe), row.key);
      assert.ok(close(evaluate(model, row.ref).minimum, row.fixed), row.key);
      same += Number(v.db === row.db);
      const metrics = score(
        parsePairs(v.db, model.n),
        parsePairs(row.ref, model.n),
        model.n,
      );
      exact += metrics.exact;
      if (metrics.f1 !== null) {
        f1 += metrics.f1;
        defined++;
      }
      maxDelta = Math.max(maxDelta, Math.abs(v.ensemble - row.ensemble));
      maxRaw = Math.max(maxRaw, Math.abs(v.ensemble - row.unsmoothed));
      let index = 0;
      for (let i = 0; i < model.n; i++)
        for (let j = i + 1; j < model.n; j++) {
          maxPairRaw = Math.max(
            maxPairRaw,
            Math.abs(v.probabilities[i][j] - row.rawBpp[index]),
          );
          const delta = Math.abs(v.probabilities[i][j] - row.bpp[index++]);
          maxPair = Math.max(maxPair, delta);
          mae += delta;
          nn++;
        }
      assert.equal(index, row.bpp.length);
    }
    report.push({
      temp,
      salt,
      group,
      n: selected.length,
      same,
      exact,
      f1: f1 / defined,
      defined,
      maxDelta,
      maxPair,
      maxRaw,
      maxPairRaw,
      mae: mae / nn,
    });
  }
}
assert.equal(grid.size, 0);
console.log(JSON.stringify(report, null, 2));
