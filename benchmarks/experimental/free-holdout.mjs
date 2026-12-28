// Does the fitted hairpin correction survive outside the series it was fitted
// on? Folds the published DNA constructs with and without it and compares pair
// agreement. The melting series contains none of these sequences.
// node benchmarks/experimental/free-holdout.mjs
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { at, validate } from "../../engines/aptafold-core/free/index.ts";
import { freeDna } from "../../engines/aptafold-core/free/model.ts";
import { fold } from "../../engines/aptafold-core/fold.ts";
import { dna, parameters } from "../../engines/aptafold-core/dna.ts";

const shape = { offset: -2.25, steepness: 3.5, ref: 3 };
const set = validate(
  JSON.parse(
    readFileSync("engines/aptafold-core/free/dna-santalucia.json", "utf8"),
  ),
);
const tables = at(set, 25);

const refs = JSON.parse(
  readFileSync("benchmarks/literature/references.json", "utf8"),
);
const list = (Array.isArray(refs) ? refs : Object.values(refs).flat()).filter(
  (r) => r.seq && r.seq.length <= 100 && !/[^ACGT]/.test(r.seq) && r.stems,
);
assert.ok(list.length >= 20, "too few usable references");

// stems are [i, j, length] with 1-based positions, pairing i..i+len-1 with j..j-len+1
const reference = (r) => {
  const out = new Set();
  for (const [i, j, len] of r.stems)
    for (let k = 0; k < len; k++) out.add(i - 1 + k + ":" + (j - 1 - k));
  return out;
};
const predicted = (db) => {
  const stack = [],
    out = new Set();
  for (let i = 0; i < db.length; i++) {
    if (db[i] === "(") stack.push(i);
    else if (db[i] === ")") out.add(stack.pop() + ":" + i);
  }
  return out;
};
const compare = (P, Rset) => {
  const shared = [...P].filter((x) => Rset.has(x)).length;
  return {
    f1: P.size + Rset.size ? (2 * shared) / (P.size + Rset.size) : 1,
    exact: P.size === Rset.size && shared === P.size,
    hairpins: 0,
  };
};
const countHairpins = (db) => {
  let n = 0;
  for (let i = 0; i < db.length - 1; i++)
    if (db[i] === "(" && db.slice(i + 1).match(/^\.*\)/)) n++;
  return n;
};

const vienna = process.argv[2]
  ? dna.bind(null)
  : null;
const viennaTables = process.argv[2]
  ? await parameters(readFileSync(process.argv[2]), 25, 1)
  : null;
let viennaF1 = 0;
let baseF1 = 0,
  shapeF1 = 0,
  baseExact = 0,
  shapeExact = 0,
  better = 0,
  worse = 0,
  baseHp = 0,
  shapeHp = 0,
  n = 0;
const rows = [];
for (const r of list) {
  const Rset = reference(r);
  const a = fold(freeDna(r.seq, tables));
  const b = fold(freeDna(r.seq, tables, shape));
  const ca = compare(predicted(a.db), Rset);
  const cb = compare(predicted(b.db), Rset);
  baseF1 += ca.f1;
  shapeF1 += cb.f1;
  baseExact += ca.exact ? 1 : 0;
  shapeExact += cb.exact ? 1 : 0;
  baseHp += countHairpins(a.db);
  shapeHp += countHairpins(b.db);
  if (viennaTables)
    viennaF1 += compare(predicted(fold(dna(r.seq, viennaTables)).db), Rset).f1;
  if (cb.f1 > ca.f1 + 1e-9) better++;
  else if (cb.f1 < ca.f1 - 1e-9) worse++;
  n++;
  rows.push([r.id, ca.f1.toFixed(3), cb.f1.toFixed(3), a.mfe.toFixed(1), b.mfe.toFixed(1)]);
}

for (const row of rows.slice(0, 14)) console.log(row.join("\t"));
console.log(
  JSON.stringify({
    constructs: n,
    baseline: {
      meanF1: +(baseF1 / n).toFixed(4),
      exact: baseExact,
      hairpins: baseHp,
    },
    fitted: {
      meanF1: +(shapeF1 / n).toFixed(4),
      exact: shapeExact,
      hairpins: shapeHp,
    },
    vienna: viennaTables ? { meanF1: +(viennaF1 / n).toFixed(4) } : null,
    improved: better,
    degraded: worse,
    unchanged: n - better - worse,
    // Two-sided sign test over the discordant pairs only. A shift that cannot
    // beat chance here is not evidence of a better model.
    signTestP: +signTest(better, better + worse).toFixed(3),
  }),
);

function signTest(k, m) {
  if (m === 0) return 1;
  const choose = (a, b) => {
    let r = 1;
    for (let i = 0; i < b; i++) r = (r * (a - i)) / (i + 1);
    return r;
  };
  // Smaller tail, doubled. Taking the upper tail regardless of which side k
  // falls on reports p = 1 for every result in the lower half.
  const lo = Math.min(k, m - k);
  let tail = 0;
  for (let i = 0; i <= lo; i++) tail += choose(m, i);
  return Math.min(1, (2 * tail) / 2 ** m);
}
