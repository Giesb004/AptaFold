import assert from "node:assert/strict";
import { audit, score, summarize } from "./metrics.mjs";
import { parsePairs } from "../engines/shared/index.ts";
import { resolveEngine, defaultEngine as eng } from "../engines/index.ts";
import { readFileSync } from "node:fs";
assert.deepEqual(
  score(
    [
      [1, 10],
      [2, 9],
    ],
    [
      [1, 10],
      [3, 8],
      [4, 7],
    ],
    10,
  ),
  { sensitivity: 1 / 3, precision: 0.5, f1: 0.4, distance: 3, exact: 0 },
);
assert.deepEqual(score([], [], 5), {
  sensitivity: null,
  precision: null,
  f1: null,
  distance: 0,
  exact: 1,
});
assert.equal(score([], [[1, 5]], 5).f1, 0);
assert.throws(() =>
  score(
    [],
    [
      [1, 2],
      [2, 3],
    ],
    4,
  ),
);
assert.throws(() => parsePairs(")(..", 4));
assert.throws(() => resolveEngine("AptaFold Core"));
const row = {
  id: "a",
  source: "s",
  seq: "ACGT",
  type: "DNA",
  pairs: [],
  family: "x",
  context: "test",
  complexity: "loop",
  reference: "contact-proxy",
};
for (const b of [
  { family: "x" },
  { seq: "ACGU", type: "RNA" },
  { source: "s" },
])
  assert.throws(
    () =>
      audit({
        dev: [row],
        test: [
          { ...row, seq: "AAAA", id: "b", family: "y", source: "t", ...b },
        ],
      }),
    /leakage/,
  );
assert.throws(() => audit({ dev: [{ ...row, reference: "prediction" }] }));
assert.throws(() => audit({ dev: [{ ...row, reference: "experimental" }] }));
assert.equal(
  summarize([{ ...row, error: "failed" }])["contact-proxy/DNA/all"].failed,
  1,
);
const req = { seq: "GGGGTTTTCCCC", type: "DNA", tempC: 25, saltM: 1 };
for (const patch of [
  { type: "RNA" },
  { seq: "N" },
  { saltM: NaN },
  { tempC: Infinity },
  { mgM: 0.1 },
  { seq: "G".repeat(301) },
])
  assert(eng.validate({ ...req, ...patch }));
const bytes = readFileSync("public/fold.wasm");
for (const [type, seq] of [
  ["DNA", "GGGGTTTTCCCC"],
  ["RNA", "GGGGUUUUCCCC"],
  ["DNA", "ACG"],
  ["RNA", "ACG"],
  ["RNA", "AAAA"],
]) {
  const result = await eng.predict({ ...req, type, seq }, bytes);
  assert.equal(
    result.provenance.parameters,
    type === "DNA" ? "Mathews 2004" : "Turner 2004",
  );
  assert.equal(
    result.structures[0].db,
    seq.length === 12 ? "((((....))))" : ".".repeat(seq.length),
  );
  assert(result.structures.length <= 10);
}
for (const windowKcal of [-1, 0.001, Infinity, NaN, 2.1])
  assert(eng.validate({ ...req, windowKcal }));
for (const type of ["DNA", "RNA"]) {
  const seq = type === "RNA" ? "GGGGUUUUCCCC" : req.seq;
  const base = await eng.predict({ ...req, seq, type }, bytes);
  for (const windowKcal of [0, 0.01, 1, 2]) {
    const band = await eng.predict({ ...req, seq, type, windowKcal }, bytes);
    assert.equal(band.provenance.alternatives, "Wuchty");
    assert.deepEqual(band.structures[0], base.structures[0]);
    assert.equal(band.ensemble, base.ensemble);
    assert.deepEqual(band.pairs, base.pairs);
    assert.equal(band.centroidDb, base.structures[1].db);
    assert.equal(
      new Set(band.structures.map((s) => s.db)).size,
      band.structures.length,
    );
  }
}
await assert.rejects(
  eng.predict(
    { ...req, windowKcal: 2, seq: "GCGTTGCGAGATATGCAT".repeat(8) },
    bytes,
  ),
  /Over 200/,
);
console.log("Synthetic checks passed");
