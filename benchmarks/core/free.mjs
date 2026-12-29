// Verification of the freely licensed DNA parameter set. Run from the project
// root: node benchmarks/core/free.mjs [seqfold/data.rs] [MeltingTemp.py]
// Without arguments it checks only what ships in the repository.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  at,
  load,
  mirror,
  validate,
} from "../../engines/aptafold-core/free/index.ts";

const path = "engines/aptafold-core/free/dna-santalucia.json";
const bytes = readFileSync(path);
const set = JSON.parse(bytes.toString("utf8"));
validate(set);

// 1. Structural invariants, and that a corrupted set is refused.
assert.throws(() => validate({ ...set, format: "other" }));
assert.throws(() =>
  validate({
    ...set,
    tables: { ...set.tables, stack: { ...set.tables.stack, "AA/TT": [1] } },
  }),
);
assert.throws(() => {
  const stack = { ...set.tables.stack };
  delete stack["GG/CC"];
  validate({ ...set, tables: { ...set.tables, stack } });
});
assert.equal(mirror("AA/TT"), "TT/AA");
assert.equal(mirror("CA/GT"), "TG/AC");
assert.equal(mirror("init"), undefined);

// 2. dH/dS -> dG37 must reproduce the dG37 column published alongside it in
// SantaLucia & Hicks 2004. These are an independent statement of the same
// measurements, so agreement checks the conversion, not the transcription.
const published = {
  "AA/TT": -1.0, "AT/TA": -0.88, "TA/AT": -0.58, "CA/GT": -1.45,
  "GT/CA": -1.44, "CT/GA": -1.28, "GA/CT": -1.3, "CG/GC": -2.17,
  "GC/CG": -2.24, "GG/CC": -1.84,
};
const p37 = at(set, 37);
let worst = 0;
for (const [key, want] of Object.entries(published)) {
  const got = p37.look("stack", key);
  worst = Math.max(worst, Math.abs(got - want));
  assert.ok(
    Math.abs(got - want) < 0.02,
    `${key}: ${got.toFixed(4)} vs published ${want}`,
  );
  assert.equal(got, p37.look("stack", mirror(key)));
}

// 3. Temperature behaviour. Stacks are stabilising and weaken as T rises;
// loop penalties are destabilising and grow with T.
const p25 = at(set, 25);
for (const key of Object.keys(published)) {
  assert.ok(p25.look("stack", key) < 0);
  assert.ok(p25.look("stack", key) < p37.look("stack", key));
}
for (const name of ["hairpinLoop", "bulgeLoop", "internalLoop"]) {
  for (let k = 3; k <= 30; k++) {
    assert.ok(p37.look(name, String(k)) > 0);
    assert.ok(p37.look(name, String(k)) > p25.look(name, String(k)));
  }
  // Longer loops cost more, with documented exceptions where the published
  // tables are themselves not monotonic.
  const exempt = { hairpinLoop: [5], bulgeLoop: [2], internalLoop: [13] }[name];
  for (let k = 4; k <= 30; k++)
    if (!exempt.includes(k))
      assert.ok(
        p37.look(name, String(k)) >= p37.look(name, String(k - 1)) - 1e-9,
        `${name} ${k}`,
      );
}
// The junction term is taken as purely entropic: dG37 is the published value
// and the cost grows with temperature, the way closing a loop should.
assert.equal(p37.multibranch.temperatureDependent, true);
for (const key of ["close", "branch", "unpaired", "tight"]) {
  assert.ok(
    Math.abs(p37.multibranch[key] - { close: 2.6, branch: 0.2, unpaired: 0.2, tight: 2 }[key]) < 1e-6,
    `multibranch ${key} at 37 C`,
  );
  assert.ok(p25.multibranch[key] < p37.multibranch[key], `${key} must grow with temperature`);
  assert.ok(Math.abs(p25.multibranch[key] / p37.multibranch[key] - 298.15 / 310.15) < 1e-9);
}
for (const t of [NaN, -1, 100.1]) assert.throws(() => at(set, t));
assert.throws(() => p37.look("stack", "AA/GG"));

// 4. Reference conditions are 1 M NaCl, not ViennaRNA's internal 1.021 M.
assert.equal(set.reference.monovalentM, 1);
assert.equal((await load(bytes, 37)).monovalentM, 1);

// 5. Optional cross-check against the upstream sources, which stay out of git.
const upstream = { checked: 0, disagree: 0 };
if (process.argv[2]) {
  const rs = readFileSync(process.argv[2], "utf8");
  const table = (name) => {
    const body = rs.split("pub static DNA_" + name + ":")[1].split("];")[0];
    const out = {};
    for (const [, k, h, s] of body.matchAll(
      /\("([^"]+)",\s*\((-?[\d.]+)_f64,\s*(-?[\d.]+)_f64\)\)/g,
    ))
      out[k] = [Number(h), Number(s)];
    for (const [, k, h, s] of body.matchAll(
      /\((\d+),\s*\((-?[\d.]+)_f64,\s*(-?[\d.]+)_f64\)\)/g,
    ))
      out[k] = [Number(h), Number(s)];
    return out;
  };
  const pairs = [
    ["stack", "NN"], ["init", "NN"], ["internalMismatch", "INTERNAL_MM"],
    ["terminalMismatch", "TERMINAL_MM"], ["danglingEnd", "DE"],
    ["hairpinLoop", "HAIRPIN_LOOPS"], ["bulgeLoop", "BULGE_LOOPS"],
    ["internalLoop", "INTERNAL_LOOPS"], ["specialHairpin", "TRI_TETRA_LOOPS"],
  ];
  for (const [ours, theirs] of pairs) {
    const source = table(theirs);
    for (const [key, value] of Object.entries(set.tables[ours])) {
      const found = source[key] ?? source[mirror(key) ?? ""];
      assert.ok(found, `${ours}/${key} absent upstream`);
      upstream.checked++;
      if (found[0] !== value[0] || found[1] !== value[1]) upstream.disagree++;
    }
  }
}
if (process.argv[3]) {
  const py = readFileSync(process.argv[3], "utf8");
  const dict = (name) => {
    const body = py.split(name + " = {")[1].split("}")[0];
    const out = {};
    for (const [, k, h, s] of body.matchAll(
      /"([^"]+)":\s*\((-?[\d.]+),\s*(-?[\d.]+)\)/g,
    ))
      out[k] = [Number(h), Number(s)];
    return out;
  };
  for (const [ours, theirs] of [
    ["stack", "DNA_NN4"], ["internalMismatch", "DNA_IMM1"],
    ["terminalMismatch", "DNA_TMM1"], ["danglingEnd", "DNA_DE1"],
  ]) {
    const source = dict(theirs);
    for (const [key, value] of Object.entries(set.tables[ours])) {
      const found = source[key] ?? source[mirror(key) ?? ""];
      if (!found) continue; // Biopython omits some orientations
      upstream.checked++;
      if (found[0] !== value[0] || found[1] !== value[1]) upstream.disagree++;
    }
  }
}
assert.equal(upstream.disagree, 0);

const counts = Object.fromEntries(
  Object.entries(set.tables).map(([k, v]) => [k, Object.keys(v).length]),
);
console.log(
  JSON.stringify({
    tables: counts,
    worstStackDeviation: Number(worst.toFixed(4)),
    upstream,
  }),
);
