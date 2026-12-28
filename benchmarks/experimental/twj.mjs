import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { dna, parameters } from "../../engines/aptafold-core/dna.ts";
import { contactProfile } from "../../engines/aptafold-core/stacking.ts";
const geometry = JSON.parse(readFileSync(process.argv[3], "utf8"));
const sequence = geometry["1SNJ"].sequence;
const p = await parameters(readFileSync(process.argv[2]), 25, 1);
const loop = {
  cyclic: true,
  ends: [
    [30, 7],
    [8, 17],
    [18, 27],
  ],
  gaps: [0, 0, 2],
};
const zero = (pair) => pair.map((x) => x - 1);
const results = [];
// Fig. 1C, Wu et al. 2004. Local comparison only, no hairpin folding.
for (const [id, changes] of Object.entries({
  TWJ1: {},
  TWJ10: { 19: "G", 26: "C" },
  TWJ11: {},
  TWJ12: { 6: "G", 7: "A", 30: "T", 31: "C" },
})) {
  const seq =
    id === "TWJ1"
      ? geometry["1EZN"].sequence
      : Array.from(sequence, (s, i) => changes[i + 1] ?? s).join("");
  const model = dna(seq, p, "junction-proxy");
  for (const [a, b] of loop.ends)
    assert.ok(model.valid(Math.min(a, b) - 1, Math.max(a, b) - 1));
  const weight = (i, term) =>
    model.extra(
      true,
      zero(loop.ends[i]),
      term,
      term === "coax" ? zero(loop.ends[(i + 1) % 3]) : undefined,
    ) /
    (100 * p.rt);
  const { full, none, noCoaxProbability, contacts } = contactProfile(
    loop,
    (_, i, term) => weight(i, term),
  );
  const [ac, ab] = contacts;
  assert.deepEqual(
    contacts.map((c) => [c.end, c.next]),
    [
      [loop.ends[0], loop.ends[1]],
      [loop.ends[1], loop.ends[2]],
    ],
  );
  assert.equal(full.states, 8n);
  assert.equal(none.states, 4n);
  // Independent explicit sum. C and B may each take one of the two T bases.
  const c = 1 + Math.exp(-weight(0, "left")),
    b = 1 + Math.exp(-weight(2, "right"));
  const zAC = b * Math.exp(-weight(0, "coax")),
    zAB = c * Math.exp(-weight(1, "coax"));
  const z = c * b + zAC + zAB;
  for (const [actual, expected] of [
    [full.logZ, Math.log(z)],
    [ac.probability, zAC / z],
    [ab.probability, zAB / z],
    [noCoaxProbability, (b * c) / z],
  ])
    assert.ok(Math.abs(actual - expected) < 1e-10);
  results.push({
    id,
    reported: id === "TWJ1" ? "AB" : "AC",
    pAC: ac.probability,
    pAB: ab.probability,
    pNone: noCoaxProbability,
    deltaG_AC_minus_AB: (ac.free - ab.free) * p.rt,
  });
}
console.log(
  JSON.stringify(
    {
      geometry: Object.fromEntries(
        Object.entries(geometry).map(([k, { models, midpointAngstrom }]) => [
          k,
          { models, midpointAngstrom },
        ]),
      ),
      temperatureC: p.tempC,
      saltM: p.saltM,
      results,
    },
    (_, v) => (typeof v === "number" ? Number(v.toFixed(7)) : v),
    2,
  ),
);
