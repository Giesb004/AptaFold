// The free parameter set against the measured poly(dT) hairpin melting series,
// alongside the ViennaRNA-based result already recorded in melting.json.
// Needs no paper HTML: the measured temperatures are recovered from the stored
// model values and their errors. Pass the ViennaRNA parameter file to include
// that model in the same run.
// node benchmarks/experimental/free-melting.mjs [dna_mathews2004.par]
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { at, validate } from "../../engines/aptafold-core/free/index.ts";
import { freeDna, freeSalt } from "../../engines/aptafold-core/free/model.ts";
import { evaluate, dna, parameters } from "../../engines/aptafold-core/dna.ts";

const stored = JSON.parse(
  readFileSync("benchmarks/experimental/melting.json", "utf8"),
);
const set = validate(
  JSON.parse(
    readFileSync("engines/aptafold-core/free/dna-santalucia.json", "utf8"),
  ),
);

const construct = (n) => "CGGATAA" + "T".repeat(n) + "TTATCCG";
const target = (n) => "(".repeat(7) + ".".repeat(n) + ")".repeat(7);
const monovalent = 0.1; // nominal 100 mM NaCl, as in the published series

// measured = midpoint of the stored bracket minus the stored error.
const measured = new Map(
  stored.sodium.map((r) => [
    r.n,
    Number((((r.fixed[0] + r.fixed[1]) / 2) - r.fixedErrorC).toFixed(1)),
  ]),
);
assert.equal(measured.size, 5);

// One sign change only; never silently pick a root from several.
function bracket(samples) {
  const flips = samples
    .slice(1)
    .flatMap(([t, v], i) =>
      Math.sign(v) !== Math.sign(samples[i][1]) ? [[samples[i][0], t]] : [],
    );
  if (flips.length !== 1 || samples[0][1] >= 0) return null;
  return flips[0];
}

function freeCurve(n) {
  const out = [];
  for (let t = 20; t <= 80; t++) {
    const tables = at(set, t);
    const model = freeSalt(freeDna(construct(n), tables), monovalent, 0);
    const g = evaluate(model, target(n)).minimum;
    assert.ok(Number.isFinite(g));
    out.push([t, g]);
  }
  return out;
}

let viennaCurve = null;
if (process.argv[2]) {
  const bytes = readFileSync(process.argv[2]);
  viennaCurve = (n) => {
    const out = [];
    for (let t = 20; t <= 80; t++) out.push([t, null]);
    return out.map(async () => null), out;
  };
  // Recomputed below with await, since parameters() is async.
  viennaCurve = async (n) => {
    const out = [];
    for (let t = 20; t <= 80; t++) {
      const p = await parameters(bytes, t, monovalent);
      out.push([t, evaluate(dna(construct(n), p), target(n)).minimum]);
    }
    return out;
  };
}

const rows = [];
let freeAbs = 0,
  viennaAbs = 0,
  counted = 0;
const g37 = new Map();
for (const n of [...measured.keys()].sort((a, b) => a - b)) {
  const curve = freeCurve(n);
  g37.set(n, curve.find(([t]) => t === 37)[1]);
  const free = bracket(curve);
  assert.ok(free, `no single crossing for n=${n}`);
  const mid = (free[0] + free[1]) / 2;
  const err = Number((mid - measured.get(n)).toFixed(2));
  freeAbs += Math.abs(err);
  const stored_n = stored.sodium.find((r) => r.n === n);
  const vErr = stored_n.fixedErrorC;
  viennaAbs += Math.abs(vErr);
  counted++;
  rows.push({
    n,
    measuredC: measured.get(n),
    freeC: free,
    freeErrorC: err,
    viennaC: stored_n.fixed,
    viennaErrorC: vErr,
  });
}

// Loop-length dependence at 37 C: the published two-state parameters give
// 4.63 kcal/mol between the shortest and longest loop; the ViennaRNA set gives
// 2.34. This is the quantity the free set is being judged on.
const span = Number((g37.get(20) - g37.get(4)).toFixed(2));

for (const r of rows)
  console.log(
    `n=${String(r.n).padStart(2)}  measured ${String(r.measuredC).padStart(5)}` +
      `  free ${r.freeC.join("-")} (${r.freeErrorC > 0 ? "+" : ""}${r.freeErrorC})` +
      `  vienna ${r.viennaC.join("-")} (${r.viennaErrorC > 0 ? "+" : ""}${r.viennaErrorC})`,
  );
// Mean absolute error alone is misleading here: errors of opposite sign
// cancel. Report bias and spread next to it.
const stat = (xs) => ({
  mae: Number((xs.reduce((a, b) => a + Math.abs(b), 0) / xs.length).toFixed(2)),
  bias: Number((xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2)),
  spread: Number((Math.max(...xs) - Math.min(...xs)).toFixed(2)),
});
console.log(
  JSON.stringify({
    free: stat(rows.map((r) => r.freeErrorC)),
    vienna: stat(rows.map((r) => r.viennaErrorC)),
    loopSpanG37: { free: span, vienna: 2.34, published: 4.63 },
  }),
);

if (viennaCurve) {
  // Confirm the stored ViennaRNA brackets still reproduce, so the comparison
  // is against a live number and not a stale file.
  for (const n of [4, 20]) {
    const b = bracket(await viennaCurve(n));
    assert.deepEqual(
      b,
      stored.sodium.find((r) => r.n === n).fixed,
      `stored ViennaRNA bracket for n=${n} did not reproduce`,
    );
  }
  console.log("stored ViennaRNA brackets reproduced for n=4 and n=20");
}
