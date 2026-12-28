import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  dna,
  evaluate,
  parameters,
  pairContrast,
} from "../../engines/aptafold-core/dna.ts";
import { fold } from "../../engines/aptafold-core/fold.ts";
const { data, controls } = JSON.parse(readFileSync(process.argv[3], "utf8"));
const bytes = readFileSync(process.argv[2]);
assert.equal(data.length, 14);
const sodium = data.filter((r) => r[1] === "na100");
const curves = new Map(sodium.map(([n]) => [n, []]));
const construct = (n) => "CGGATAA" + "T".repeat(n) + "TTATCCG";
const target = (n) => "(".repeat(7) + ".".repeat(n) + ")".repeat(7);
for (let t = 20; t <= 80; t++) {
  const p = await parameters(bytes, t, 0.1);
  for (const [n, curve] of curves) {
    const model = dna(construct(n), p);
    const fixed = evaluate(model, target(n)).minimum;
    const v = fold(model);
    assert.deepEqual(
      [fixed, v.mfe],
      controls[t][n],
      JSON.stringify({ t, n, fixed, mfe: v.mfe, expected: controls[t][n] }),
    );
    const fraction = (v) =>
      Array.from(
        { length: 7 },
        (_, i) => v.probabilities[i][model.n - 1 - i],
      ).reduce((a, b) => a + b) / 7;
    const variants = ["exclusive", "junction-proxy"].map((mode) => {
      const alt = dna(construct(n), p, mode);
      assert.equal(evaluate(alt, target(n)).minimum, fixed);
      return fold(alt);
    });
    assert.ok(variants[1].logZ >= variants[0].logZ - 1e-9);
    curve.push({
      t,
      fixed,
      fraction: fraction(v),
      exclusive: fraction(variants[0]),
      coax: fraction(variants[1]),
    });
  }
}
// Return a bracket. Multiple changes of sign must not silently select a root.
function crossing(samples) {
  const nonzero = samples.filter(([, v]) => v !== 0);
  const flips = nonzero
    .slice(1)
    .flatMap(([t, v], i) =>
      Math.sign(v) !== Math.sign(nonzero[i][1]) ? [[nonzero[i][0], t]] : [],
    );
  if (flips.length !== 1 || nonzero[0][1] >= 0) return null;
  return flips[0];
}
assert.deepEqual(
  crossing([
    [20, -1],
    [21, 0],
    [22, 1],
  ]),
  [20, 22],
);
assert.equal(
  crossing([
    [20, -1],
    [21, 1],
    [22, -1],
  ]),
  null,
);
assert.equal(
  crossing([
    [20, -1],
    [21, -1],
  ]),
  null,
);
const g = (tm, h) => h * (1 - 310.15 / (tm + 273.15));
const bounds = (tm, h) =>
  [-1, 1].flatMap((a) => [-5, 5].map((b) => g(tm + a, h + b)));
const result = sodium.map(([n, , tm, h]) => {
  const curve = curves.get(n);
  const fixed = crossing(curve.map((r) => [r.t, r.fixed]));
  const occupancy = crossing(curve.map((r) => [r.t, 0.5 - r.fraction]));
  const delta = (bracket) =>
    bracket ? (bracket[0] + bracket[1]) / 2 - tm : null;
  const exclusive = crossing(curve.map((r) => [r.t, 0.5 - r.exclusive]));
  const coax = crossing(curve.map((r) => [r.t, 0.5 - r.coax]));
  return {
    n,
    fixed,
    occupancy,
    exclusive,
    coax,
    exclusiveErrorC: delta(exclusive),
    coaxErrorC: delta(coax),
    fixedErrorC: delta(fixed),
    occupancyErrorC: delta(occupancy),
    fixedErrorG37: curve.find((r) => r.t === 37).fixed - g(tm, h),
  };
});
const mean = (xs) => xs.reduce((a, b) => a + b) / xs.length;
const errors = Object.fromEntries(
  [
    "fixedErrorC",
    "occupancyErrorC",
    "exclusiveErrorC",
    "coaxErrorC",
    "fixedErrorG37",
  ].map((k) => {
    const values = result.map((r) => r[k]).filter((x) => x !== null);
    return [
      k,
      {
        count: values.length,
        bias: mean(values),
        mae: mean(values.map(Math.abs)),
      },
    ];
  }),
);
const mg = [];
for (const [n, buffer, tm, h] of data) {
  if (buffer !== "mg2.5") continue;
  const high = data.find((r) => r[0] === n && r[1] === "mg33.3");
  if (!high) continue;
  const [, , tm2, h2] = high;
  const range = bounds(tm2, h2).flatMap((x) => bounds(tm, h).map((y) => x - y));
  mg.push({
    n,
    shiftTm: tm2 - tm,
    shiftG37: g(tm2, h2) - g(tm, h),
    range: [Math.min(...range), Math.max(...range)],
  });
}
assert.equal(mg.length, 3);
// Structural limitation of a per-pair shift, illustrated within its supported domain only.
const base = await parameters(bytes, 37, 1);
const shifts = mg.map(({ n }) => {
  const model = dna(construct(n), base);
  const cost = (m) =>
    evaluate(pairContrast(model, 0.147, m), target(n)).minimum;
  return cost(0.0333) - cost(0.0025);
});
assert.ok(shifts.every((x) => Math.abs(x - shifts[0]) < 1e-10));
// Endpoints of the sodium series. The stem is unchanged.
const [small, large] = [4, 20].map((n) =>
  sodium.find((r) => r[0] === n).slice(2),
);
const contrasts = bounds(...large).flatMap((x) =>
  bounds(...small).map((y) => x - y),
);
const model37 = await parameters(bytes, 37, 0.1);
const [a, b] = [4, 20].map((n) =>
  evaluate(dna(construct(n), model37), target(n)),
);
assert.equal(a.termsCenti.stack, b.termsCenti.stack);
const loopContrast = {
  model: b.minimum - a.minimum,
  vanTHoff: g(...large) - g(...small),
  range: [Math.min(...contrasts), Math.max(...contrasts)],
};
console.log(
  JSON.stringify(
    { sodium: result, errors, loopContrast, mg },
    (_, x) => (typeof x === "number" ? Number(x.toFixed(5)) : x),
    2,
  ),
);
