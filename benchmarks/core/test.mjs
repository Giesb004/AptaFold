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
const p = await parameters(bytes, 25, 1);
await assert.rejects(parameters(bytes.subarray(1), 25, 1));
await assert.rejects(parameters(bytes, 30, 1));
await assert.rejects(parameters(bytes, 25, 0.101));
for (const t of [NaN, 19, 80.1, 40.5, 81])
  await assert.rejects(parameters(bytes, t, 0.1));
for (const seq of ["", "U", "a", "N", "A".repeat(101)])
  assert.throws(() => dna(seq, p));
for (const db of ["(...)", "..(.)", "..[..", "....", "....("])
  assert.throws(() => evaluate(dna("AAAAA", p), db));
assert.throws(
  () =>
    evaluate(
      dna("G" + "A".repeat(31) + "GAAACC", p),
      "(" + ".".repeat(31) + "(...))",
    ),
  /30 bases/,
);
assert.throws(() => fold(dna("AGAAAC", p, () => NaN)), /Missing/);
assert.equal(
  evaluate(
    dna("GGAAACGAAACC", p, () => 0),
    "((...)(...))",
  ).states,
  4n,
);

// Enumerate by the leftmost base only, independently of fold's loop states.
function* structures(seq) {
  if (!seq) {
    yield "";
    return;
  }
  for (const tail of structures(seq.slice(1))) yield "." + tail;
  for (let k = 4; k < seq.length; k++) {
    if (!["AT", "TA", "CG", "GC", "GT", "TG"].includes(seq[0] + seq[k]))
      continue;
    for (const middle of structures(seq.slice(1, k)))
      for (const tail of structures(seq.slice(k + 1)))
        yield "(" + middle + ")" + tail;
  }
}
// Artificial asymmetric weights for software checks only.
function fixture(cyclic, [i, j], kind, next) {
  return (
    ((({ left: 1, right: 5, both: 9, coax: 4 }[kind] +
      i +
      2 * j +
      (next ? 3 * next[0] + next[1] : 0) +
      Number(cyclic)) %
      11) -
      5) /
    10
  );
}
const close = (a, b) =>
  assert.ok(Math.abs(a - b) < 1e-8, JSON.stringify([a, b]));
let count = 0,
  runs = 0;
const low = await parameters(bytes, 25, 0.05);
const base = dna("GAAAC", p);
for (const args of [
  [0.049, 0],
  [1.01, 0],
  [0.15, -1],
  [0.15, NaN],
  [0.15, 0.21],
  [Infinity, 0],
])
  assert.throws(() => pairContrast(base, ...args));
assert.throws(() => pairContrast(dna("GAAAC", low), 0.05, 0));
assert.throws(() => pairContrast(pairContrast(base, 0.05, 0), 0.05, 0));
close(pairContrast(base, 1, 0).ionContrast.perPair, 0);
close(
  pairContrast(base, 0.17, 0.01).ionContrast.perPair,
  (0.114 * Math.log(2) * 298.15) / 310.15,
);
for (const n of [29, 30, 31]) {
  const model = dna("G" + "A".repeat(n) + "C", low);
  const energy = evaluate(model, "(" + ".".repeat(n) + ")").minimum;
  const v = fold(model);
  close(v.probabilities[0][n + 1], 1 / (1 + Math.exp(energy / low.rt)));
  assert.ok(v.probabilities[0][n + 1] > 0);
}
for (const seq of [
  "A",
  "AGAAACT",
  "GGAAACGAAACC",
  "AGAAACAGAAACT",
  "GGGCCCTTTGGGCCC",
  "GAGAAACGAAACGAAACAC",
  "CGTGCTAGATCGACGT",
]) {
  const all = [...structures(seq)];
  assert.equal(all.length, new Set(all).size);
  for (const fn of [
    undefined,
    "low",
    "mixed",
    "exclusive",
    "junction-proxy",
    () => 0,
    fixture,
    (_c, _e, k) => (k === "coax" ? -20 : 0),
  ]) {
    const m =
        fn === "low"
          ? dna(seq, low)
          : fn === "mixed"
            ? pairContrast(dna(seq, p), 0.147, 0.001)
            : dna(seq, p, fn),
      v = fold(m);
    const mass = Array.from(seq, () => new Float64Array(m.n));
    let z = 0,
      min = Infinity;
    for (const db of all) {
      const e = evaluate(m, db);
      const w = Math.exp(-e.free / p.rt);
      z += w;
      min = Math.min(min, e.minimum);
      for (const [i, j] of parsePairs(db, m.n)) {
        mass[i - 1][j - 1] += w;
        mass[j - 1][i - 1] += w;
      }
      count++;
    }
    assert.ok(all.includes(v.db));
    close(v.structureFree, evaluate(m, v.db).free);
    close(v.mfe, min);
    close(v.logZ, Math.log(z));
    close(v.ensemble, -p.rt * Math.log(z));
    assert.ok(
      v.ensemble <= v.structureFree + 1e-8 && v.structureFree <= min + 1e-8,
    );
    for (let i = 0; i < m.n; i++) {
      for (let j = 0; j < m.n; j++)
        close(v.probabilities[i][j], mass[i][j] / z);
      close(v.unpaired[i], 1 - mass[i].reduce((a, b) => a + b) / z);
    }
    runs++;
  }
}
console.log({ runs, count });

// Exercise the maximum length without exponential enumeration.
const long = dna("GC".repeat(50), await parameters(bytes, 37, 1.021));
const boundary = fold(long);
assert.equal(boundary.db.length, 100);
assert.ok(
  Number.isFinite(boundary.ensemble) && boundary.ensemble <= boundary.mfe,
);
for (const [i, row] of boundary.probabilities.entries()) {
  close(boundary.unpaired[i] + row.reduce((a, b) => a + b), 1);
  for (const [j, value] of row.entries()) {
    assert.ok(value >= 0 && value <= 1);
    assert.equal(value, boundary.probabilities[j][i]);
  }
}
assert.equal(fold(long).db, boundary.db);
// Fixed native control from ViennaRNA 2.8.0, DNA Mathews 2004, dangles=2.
assert.equal(boundary.mfe, -100);
assert.equal(boundary.db, "(".repeat(48) + "...." + ")".repeat(48));

assert.throws(() => dna("GAAAC", p, "bad"));
for (const [mode, count] of [
  ["exclusive", 1n],
  ["junction-proxy", 4n],
]) {
  assert.equal(
    evaluate(dna("GGAAACGAAACC", p, mode), "((...)(...))").states,
    count,
  );
  assert.equal(evaluate(dna("GAAACGAAAC", p, mode), "(...)(...)").states, 1n);
}
