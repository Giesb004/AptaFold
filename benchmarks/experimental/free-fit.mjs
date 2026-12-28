// Fit the hairpin loop correction on the measured poly(dT) series.
// node benchmarks/experimental/free-fit.mjs
//
// The correction is additive on a fixed structure with one hairpin, so the
// scan is arithmetic on a baseline curve computed once. The chosen values are
// then put through freeDna itself, so the shortcut is verified and not trusted.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { at, validate } from "../../engines/aptafold-core/free/index.ts";
import { freeDna, freeSalt } from "../../engines/aptafold-core/free/model.ts";
import { evaluate } from "../../engines/aptafold-core/dna.ts";

const R = 1.9872e-3;
const REF = 3;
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
const lengths = [4, 8, 12, 16, 20];
const measured = new Map(
  stored.sodium.map((r) => [
    r.n,
    Number((((r.fixed[0] + r.fixed[1]) / 2) - r.fixedErrorC).toFixed(1)),
  ]),
);

// Baseline free energy of the intended hairpin, per whole degree.
const temps = Array.from({ length: 61 }, (_, i) => 20 + i);
const tableByTemp = new Map(temps.map((t) => [t, at(set, t)]));
const baseline = new Map();
for (const n of lengths) {
  const curve = [];
  for (const t of temps) {
    const model = freeSalt(freeDna(construct(n), tableByTemp.get(t)), 0.1, 0);
    curve.push(evaluate(model, target(n)).minimum);
  }
  baseline.set(n, curve);
}

const correction = (n, t, offset, steepness) =>
  offset + steepness * R * (t + 273.15) * Math.log(n / REF);

// Midpoint of the single sign change, or null.
function melt(n, offset, steepness) {
  const base = baseline.get(n);
  const vals = temps.map((t, i) => base[i] + correction(n, t, offset, steepness));
  if (vals[0] >= 0) return null;
  let found = null;
  for (let i = 1; i < vals.length; i++)
    if (Math.sign(vals[i]) !== Math.sign(vals[i - 1])) {
      if (found) return null;
      found = (temps[i - 1] + temps[i]) / 2;
    }
  return found;
}

function score(offset, steepness) {
  let sum = 0;
  for (const n of lengths) {
    const tm = melt(n, offset, steepness);
    if (tm === null) return null;
    sum += (tm - measured.get(n)) ** 2;
  }
  return Math.sqrt(sum / lengths.length);
}

function scan(offsets, steepnesses) {
  let best = null;
  for (const offset of offsets)
    for (const steepness of steepnesses) {
      const rmse = score(offset, steepness);
      if (rmse !== null && (!best || rmse < best.rmse))
        best = { offset: +offset.toFixed(3), steepness: +steepness.toFixed(3), rmse: +rmse.toFixed(3) };
    }
  return best;
}

const range = (lo, hi, step) => {
  const out = [];
  for (let v = lo; v <= hi + 1e-9; v += step) out.push(+v.toFixed(4));
  return out;
};

// One parameter first: fewer knobs is easier to defend.
const one = scan([0], range(0, 8, 0.02));
// Then two.
const two = scan(range(-3, 3, 0.05), range(0, 8, 0.05));
const base = scan([0], [0]);

function report(name, fit) {
  const rows = lengths.map((n) => {
    const tm = melt(n, fit.offset, fit.steepness);
    return { n, tm, error: +(tm - measured.get(n)).toFixed(2) };
  });
  const errs = rows.map((r) => r.error);
  // Loop-length span at 37 C on the fixed structure.
  const g = (n) =>
    baseline.get(n)[temps.indexOf(37)] +
    correction(n, 37, fit.offset, fit.steepness);
  return {
    name,
    ...fit,
    bias: +(errs.reduce((a, b) => a + b, 0) / errs.length).toFixed(2),
    mae: +(errs.reduce((a, b) => a + Math.abs(b), 0) / errs.length).toFixed(2),
    spread: +(Math.max(...errs) - Math.min(...errs)).toFixed(2),
    spanG37: +(g(20) - g(4)).toFixed(2),
    rows,
  };
}

const results = [report("baseline", base), report("steepness only", one), report("offset + steepness", two)];
for (const r of results) {
  console.log(
    `${r.name.padEnd(20)} offset ${String(r.offset).padStart(6)}  steepness ${String(r.steepness).padStart(5)}` +
      `  rmse ${String(r.rmse).padStart(6)}  mae ${String(r.mae).padStart(5)}` +
      `  bias ${String(r.bias).padStart(6)}  spread ${String(r.spread).padStart(5)}  spanG37 ${r.spanG37}`,
  );
  console.log("   " + r.rows.map((x) => `n=${x.n}:${x.tm}(${x.error > 0 ? "+" : ""}${x.error})`).join("  "));
}
console.log("   measured span at 37 C: 4.63 kcal/mol");

// Verify the arithmetic shortcut against the real model for the two-parameter
// fit: freeDna must reproduce the same corrected energies.
for (const n of lengths)
  for (const t of [25, 37, 55]) {
    const shaped = freeSalt(
      freeDna(construct(n), tableByTemp.get(t), {
        offset: two.offset,
        steepness: two.steepness,
        ref: REF,
      }),
      0.1,
      0,
    );
    const got = evaluate(shaped, target(n)).minimum;
    const want =
      baseline.get(n)[temps.indexOf(t)] + correction(n, t, two.offset, two.steepness);
    assert.ok(
      Math.abs(got - want) < 0.011,
      `shortcut mismatch n=${n} t=${t}: ${got} vs ${want}`,
    );
  }
console.log("shortcut verified against freeDna at 25, 37 and 55 C");
console.log(JSON.stringify({ baseline: base, one, two }));
