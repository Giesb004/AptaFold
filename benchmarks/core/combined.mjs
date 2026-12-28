// Fixed 25 C sensitivity grid. No experimental magnesium labels in this cohort.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  dna,
  evaluate,
  parameters,
  pairContrast,
} from "../../engines/aptafold-core/dna.ts";
import { fold } from "../../engines/aptafold-core/fold.ts";
import { parsePairs } from "../../engines/shared/index.ts";
import { score } from "../metrics.mjs";
const bytes = readFileSync(process.argv[2]);
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const rows = read("../literature/results.json").rows;
const previous = read("ions.json").filter((r) => r.temp === 25);
const base = await parameters(bytes, 25, 1),
  mono = await parameters(bytes, 25, 0.147);
const modes = [undefined, "exclusive", "junction-proxy"];
assert.equal(rows.length, 31);
assert.deepEqual(
  previous.map((r) => r.mgM),
  [null, 0, 0.001, 0.005],
);
const report = [];
for (const { mgM, exact } of previous) {
  const groups = modes.map(() => []);
  const contacts = [];
  for (const { seq, db, doi } of rows) {
    const results = modes.map((mode, i) => {
      const m =
        mgM === null
          ? dna(seq, mono, mode)
          : pairContrast(dna(seq, base, mode), 0.147, mgM);
      const v = fold(m);
      const fixed = evaluate(m, db);
      const metric = score(
        parsePairs(v.db, seq.length),
        parsePairs(db, seq.length),
        seq.length,
      );
      const nll = fixed.free / m.p.rt + v.logZ;
      assert.ok(nll >= -1e-8);
      groups[i].push({ ...metric, nll, doi });
      return v;
    });
    const [, off, on] = results;
    assert.ok(on.logZ >= off.logZ - 1e-9 && on.mfe <= off.mfe + 1e-9);
    contacts.push(-Math.expm1(off.logZ - on.logZ));
  }
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const scores = groups.map((g, i) => {
    const values = g.map((r) => r.f1).filter((x) => x !== null);
    return {
      mode: modes[i] ?? "baseline",
      exact: g.filter((r) => r.exact).length,
      exactOutsideE2: g.filter(
        (r) => r.exact && r.doi !== "10.1021/jacsau.5c01357",
      ).length,
      defined: values.length,
      f1: mean(values),
      meanNll: mean(g.map((r) => r.nll)),
    };
  });
  assert.equal(scores[0].exact, exact);
  report.push({
    tempC: 25,
    monoM: 0.147,
    mgM,
    scores,
    meanContactProbability: mean(contacts),
  });
}
console.log(
  JSON.stringify(
    report,
    (_, x) => (typeof x === "number" ? Number(x.toFixed(7)) : x),
    2,
  ),
);
