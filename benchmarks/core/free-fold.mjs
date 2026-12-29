// The free parameter set driving the existing recursions, checked against
// complete enumeration. No ViennaRNA tables and no network are involved.
// Run from the project root: node benchmarks/core/free-fold.mjs
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { at, validate } from "../../engines/aptafold-core/free/index.ts";
import { freeDna, freeSalt } from "../../engines/aptafold-core/free/model.ts";
import { fold } from "../../engines/aptafold-core/fold.ts";
import { evaluate } from "../../engines/aptafold-core/dna.ts";

const set = validate(
  JSON.parse(
    readFileSync("engines/aptafold-core/free/dna-santalucia.json", "utf8"),
  ),
);

// Dangling ends and terminal mismatches have to reach their tables. A key built
// the wrong way round would silently contribute nothing, and every consistency
// check below would still pass, so the values are checked by hand here. In both
// tables column one is the closing pair; what differs is which side the two
// unpaired bases sit on.
{
  const tables = at(set, 25);
  const de = tables.tables.danglingEnd;
  const tmm = tables.tables.terminalMismatch;
  //                  seq                a   b   left     right    both
  const cases = [
    ["AGGGGTTTTCCCC", 1, 12, "AG/.C", null, null],
    ["GGGGTTTTCCCCA", 0, 11, null, ".G/AC", null],
    ["AGGGGTTTTCCCCA", 1, 12, "AG/.C", ".G/AC", "CA/GA"],
  ];
  for (const [seq, a, b, left, right, both] of cases) {
    const m = freeDna(seq, tables);
    assert.equal(seq[a] + seq[b], "GC", seq);
    // The terminal penalty alone: a dangle is a state of the loop, not of the end.
    assert.equal(m.end(a, b, false), 0, `${seq} end carries no dangle`);
    for (const [term, key, table] of [
      ["left", left, de],
      ["right", right, de],
      ["both", both, tmm],
    ]) {
      if (!key) continue;
      assert.ok(table[key] < 0, `${key} must be stabilising for this to mean anything`);
      assert.equal(
        m.extra(false, [a, b], term),
        Math.round(table[key] * 100),
        `${seq} ${term}`,
      );
    }
  }
  // Coaxial stacking has no model here and must say so rather than return zero.
  const m = freeDna("AGGGGTTTTCCCCA", tables);
  assert.throws(() => m.extra(true, [1, 12], "coax", [2, 11]));
  // And the whole term can be switched off to reproduce the earlier model.
  assert.equal(freeDna("AGGGGTTTTCCCCA", tables, undefined, { dangles: "none" }).micro, false);
  assert.equal(m.micro, true);
}

// Every nested Watson-Crick structure on a sequence, minimum hairpin 3.
function structures(model, n) {
  const memo = new Map();
  function from(i) {
    if (i >= n) return [""];
    const hit = memo.get(i);
    if (hit) return hit;
    const out = [];
    for (const rest of from(i + 1)) out.push("." + rest);
    for (let j = i + 4; j < n; j++)
      if (model.valid(i, j))
        for (const inside of between(i + 1, j))
          for (const rest of from(j + 1))
            out.push("(" + inside + ")" + rest);
    memo.set(i, out);
    return out;
  }
  const spans = new Map();
  function between(i, j) {
    const key = i * n + j;
    const hit = spans.get(key);
    if (hit) return hit;
    const out = [];
    const walk = (k, acc) => {
      if (k >= j) return out.push(acc);
      walk(k + 1, acc + ".");
      for (let l = k + 4; l < j; l++)
        if (model.valid(k, l))
          for (const inside of between(k + 1, l))
            walk(l + 1, acc + "(" + inside + ")");
    };
    walk(i, "");
    spans.set(key, out);
    return out;
  }
  return from(0);
}

const cases = [
  "GGGAAACCC", "GCGAAAGCG", "ATATAAATAT", "GGCAAAAGCC",
  "GCGCAAAAGCGC", "GGATTAAATCC", "ACGTACGTACGT", "GGGGAAAACCCC",
  "GCATGCAAATGCATGC", "TTTTAAAATTTT",
];
const conditions = [
  { tempC: 25, mono: 1, mg: 0 },
  { tempC: 37, mono: 1, mg: 0 },
  { tempC: 37, mono: 0.15, mg: 0 },
  { tempC: 37, mono: 0.05, mg: 0.01 },
];

let runs = 0,
  counted = 0,
  worstMfe = 0,
  worstZ = 0,
  worstPair = 0,
  barred = 0,
  altsChecked = 0;

for (const { tempC, mono, mg } of conditions) {
  const tables = at(set, tempC);
  for (const seq of cases) {
    const plain = freeDna(seq, tables);
    const model =
      mono === 1 && mg === 0 ? plain : freeSalt(plain, mono, mg);
    const all = structures(model, seq.length);
    assert.ok(all.includes(".".repeat(seq.length)), "open chain missing");

    // Reference: evaluate every structure independently and combine by hand.
    const rt = model.p.rt;
    let best = Infinity,
      bestDb = null;
    const weights = [];
    const pairWeight = new Map();
    for (const db of all) {
      const scored = evaluate(model, db);
      const e = scored.minimum;
      // The minimum picks the best way to stack the bases at each helix end;
      // the partition function sums over all of them, which is what free is.
      // With no dangle states the two coincide.
      const z = scored.free;
      // An infinite cost is how the model bars a structure it has no measured
      // parameters for, such as a G-T pair at a helix end. Log-sum-exp gives it
      // weight zero and the minimum search skips it, so the recursion and this
      // reference stay in step; anything else must be finite.
      if (e === Infinity) barred++;
      else assert.ok(Number.isFinite(e), db);
      if (e < best - 1e-9) (best = e), (bestDb = db);
      weights.push(-z / rt);
      const stackArr = [];
      for (let x = 0; x < db.length; x++) {
        if (db[x] === "(") stackArr.push(x);
        else if (db[x] === ")") {
          const y = stackArr.pop();
          const key = y * db.length + x;
          pairWeight.set(key, [...(pairWeight.get(key) ?? []), -z / rt]);
        }
      }
      counted++;
    }
    const lse = (xs) => {
      const m = Math.max(...xs);
      // Every term barred: weight zero, not NaN from exp(-Inf - -Inf).
      if (m === -Infinity) return -Infinity;
      return m + Math.log(xs.reduce((a, b) => a + Math.exp(b - m), 0));
    };
    const logZ = lse(weights);

    const got = fold(model);
    worstMfe = Math.max(worstMfe, Math.abs(got.mfe - best));
    worstZ = Math.max(worstZ, Math.abs(got.logZ - logZ));
    assert.ok(
      Math.abs(got.mfe - best) < 1e-8,
      `${seq} ${tempC}C: fold ${got.mfe} vs enumerated ${best}`,
    );
    assert.ok(
      Math.abs(evaluate(model, got.db).minimum - got.mfe) < 1e-9,
      "reported structure does not re-evaluate to the reported energy",
    );
    assert.equal(got.db.length, seq.length);
    assert.ok(got.ensemble <= got.mfe + 1e-8, "ensemble above minimum");

    // Zuker alternatives: each one must be a structure this sequence can
    // actually take, must carry the energy the recursion claims for it, must
    // come out sorted, and the minimum must head the list.
    const alternatives = got.alternatives(8, 1e9);
    assert.ok(Math.abs(alternatives[0].e - best) < 1e-9, "minimum is not first");
    const names = new Set();
    for (let x = 0; x < alternatives.length; x++) {
      const { db: text, e } = alternatives[x];
      assert.ok(all.includes(text), `${seq}: ${text} is not a valid structure`);
      assert.ok(!names.has(text), `${seq}: ${text} listed twice`);
      names.add(text);
      assert.ok(
        Math.abs(evaluate(model, text).minimum - e) < 1e-9,
        `${seq}: ${text} does not re-evaluate to ${e}`,
      );
      if (x) assert.ok(e >= alternatives[x - 1].e - 1e-9, "not sorted");
    }
    altsChecked += alternatives.length;

    for (let a = 0; a < seq.length; a++)
      for (let b = a + 1; b < seq.length; b++) {
        const hits = pairWeight.get(a * seq.length + b);
        const want = hits ? Math.exp(lse(hits) - logZ) : 0;
        worstPair = Math.max(worstPair, Math.abs(got.probabilities[a][b] - want));
        assert.ok(
          Math.abs(got.probabilities[a][b] - want) < 1e-8,
          `${seq} pair ${a}-${b}`,
        );
        assert.equal(got.probabilities[a][b], got.probabilities[b][a]);
      }
    for (let a = 0; a < seq.length; a++) {
      const sum = got.probabilities[a].reduce((x, y) => x + y, 0);
      assert.ok(Math.abs(sum + got.unpaired[a] - 1) < 1e-8, "normalization");
    }
    runs++;
  }
}

// Guards.
const tables25 = at(set, 25);
for (const bad of ["", "U", "acgt", "N", "A".repeat(101)])
  assert.throws(() => freeDna(bad, tables25));
const probe = freeDna("GGGAAACCC", tables25);
assert.throws(() => probe.extra());
assert.equal(probe.allowCoax(true), false);
assert.throws(() => freeSalt(probe, 0.04, 0));
assert.throws(() => freeSalt(probe, 1, 0.3));
assert.throws(() => freeSalt(freeSalt(probe, 0.15, 0), 0.15, 0));
// G-T pairs by default and is refused when wobble is switched off.
assert.equal(freeDna("GTTTTTTTTT", tables25).valid(0, 9), true);
assert.equal(
  freeDna("GTTTTTTTTT", tables25, undefined, { wobble: false }).valid(0, 9),
  false,
);
assert.equal(probe.valid(0, 8), true);

console.log(
  JSON.stringify({
    runs,
    structuresEvaluated: counted,
    worstMfe: Number(worstMfe.toExponential(2)),
    worstLogZ: Number(worstZ.toExponential(2)),
    barredStructures: barred,
    alternativesChecked: altsChecked,
    worstPair: Number(worstPair.toExponential(2)),
  }),
);
