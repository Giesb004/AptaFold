import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  junctions,
  contactProfile,
  stacking,
  structure,
  ensemble,
} from "../../engines/aptafold-core/stacking.ts";

const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-10, x + " vs " + y);
const zero = () => 0;
// Arithmetic test inputs only, asymmetric and deliberately non-additive.
const testScore = (_, i, k) =>
  (((i * 7 + { left: 1, right: 5, both: 9, coax: 4 }[k]) % 11) - 5) / 3;

// Independent oracle chooses contacts by gap, then evaluates occupied ends.
function enumerate(loop, score) {
  const n = loop.ends.length,
    flags = Array(n).fill(0);
  const mass = Array(n).fill(0);
  let none = 0;
  let count = 0n,
    min = Infinity,
    z = 0;
  function walk(k) {
    if (k === loop.gaps.length) {
      let e = 0;
      flags.forEach((f, i) => {
        if (f && f !== 8)
          e += score(
            loop,
            i,
            { 1: "left", 2: "right", 3: "both", 4: "coax" }[f],
          );
      });
      count++;
      min = Math.min(min, e);
      z += Math.exp(-e);
      if (!flags.includes(4)) none += Math.exp(-e);
      flags.forEach((f, i) => {
        if (f === 4) mass[i] += Math.exp(-e);
      });
      return;
    }
    const a = loop.cyclic ? k : k - 1,
      b = loop.cyclic ? (k + 1) % n : k;
    const g = loop.gaps[k];
    walk(k + 1);
    if (!g) {
      if (flags[a] === 0 && flags[b] === 0) {
        flags[a] = 4;
        flags[b] = 8;
        walk(k + 1);
        flags[a] = flags[b] = 0;
      }
      return;
    }
    const left = a >= 0 && flags[a] < 4,
      right = b < n && flags[b] < 4;
    if (left) {
      flags[a] += 2;
      walk(k + 1);
      flags[a] -= 2;
    }
    if (right) {
      flags[b]++;
      walk(k + 1);
      flags[b]--;
    }
    if (left && right && g >= 2) {
      flags[a] += 2;
      flags[b]++;
      walk(k + 1);
      flags[b]--;
      flags[a] -= 2;
    }
  }
  walk(0);
  return { count, min, z, mass, none };
}

let cases = 0,
  states = 0n;
for (const cyclic of [false, true])
  for (let n = cyclic ? 3 : 0; n <= 5; n++) {
    const length = cyclic ? n : n + 1;
    for (let code = 0; code < 3 ** length; code++) {
      const gaps = Array.from(
        { length },
        (_, i) => Math.floor(code / 3 ** i) % 3,
      );
      const loop = {
        cyclic,
        gaps,
        ends: Array.from({ length: n }, () => [1, 2]),
      };
      const expected = enumerate(loop, testScore),
        result = stacking(loop, testScore);
      assert.equal(result.states, expected.count);
      near(result.minimum, expected.min);
      near(result.logZ, Math.log(expected.z));
      near(result.free, -result.logZ);
      const profile = contactProfile(loop, testScore);
      near(profile.noCoaxProbability, expected.none / expected.z);
      const edges = expected.mass.flatMap((w, i) => (w ? [i] : []));
      assert.equal(profile.contacts.length, edges.length);
      profile.contacts.forEach(({ end, next, probability }, k) => {
        const i = edges[k];
        assert.equal(end, loop.ends[i]);
        assert.equal(next, loop.ends[(i + 1) % n]);
        near(probability, expected.mass[i] / expected.z);
      });
      cases++;
      states += expected.count;
    }
  }
console.log("Loops", cases, "enumerated states", states);

for (const [db, count] of [
  ["....", 1],
  ["(...)", 1],
  [".(...).", 4],
  ["(...)(...)", 2],
  ["(...).(...)", 3],
  ["(...)..(...)", 4],
  ["((...)(...))", 4],
  ["((...)(...)(...))", 7],
  ["(((...)(...))(...))", 16],
]) {
  const x = structure(db, 0, zero);
  assert.equal(x.states, BigInt(count));
  near(x.free, -Math.log(count));
}
assert.deepEqual(junctions(".((...)..(...).)."), [
  { cyclic: false, ends: [[2, 16]], gaps: [1, 1] },
  {
    cyclic: true,
    ends: [
      [16, 2],
      [3, 7],
      [10, 14],
    ],
    gaps: [0, 2, 1],
  },
]);
const many = structure("(...)".repeat(100), 0, zero);
assert.equal(many.states, 573147844013817084101n);
near(many.logZ, Math.log(Number(many.states)));
for (const e of [-10000, 10000])
  near(structure("(...)(...)", 0, () => e).free, Math.min(e, 0));

const candidates = [
  { db: "..........", baseline: 0 },
  { db: "(...)(...)", baseline: 0.5 },
];
const mix = ensemble(candidates, zero);
assert.equal(mix.states, 3n);
near(mix.minimum, 0);
const p = (2 * Math.exp(-0.5)) / (1 + 2 * Math.exp(-0.5));
near(mix.structures[1].probability, p);
assert.ok(p > 0.5 && mix.structures[1].free < 0);
near(mix.pairs.get("1,5"), p);
near(mix.pairs.get("6,10"), p);
near(mix.structures[0].probability, 1 - p);
near(mix.logZ, Math.log(1 + 2 * Math.exp(-0.5)));
const tie = ensemble(
  candidates.map((x) => ({ ...x, baseline: -1e20 })),
  zero,
);
near(tie.structures[1].probability, 2 / 3);
assert.throws(() => ensemble([], zero));
assert.throws(() => ensemble([...candidates, ...candidates], zero));
assert.throws(() => ensemble([...candidates, { db: ".", baseline: 0 }], zero));
assert.throws(() => structure("(...", 0, zero));
assert.throws(() => structure(".", Infinity, zero));
assert.throws(() => structure("(...).", 0, () => NaN));

const data = JSON.parse(readFileSync(new URL("results.json", import.meta.url)));
for (const field of ["reference", "standard"]) {
  const counts = data.rows.map((r) => {
    const db = field === "reference" ? r.db : r.standard[0].db;
    const actual = structure(db, 0, zero);
    const count = junctions(db).reduce(
      (a, l) => a * enumerate(l, zero).count,
      1n,
    );
    assert.equal(actual.states, count);
    near(actual.logZ, Math.log(Number(count)));
    return Number(count);
  });
  console.log(
    field,
    counts.length,
    counts.filter((c) => c > 1).length,
    Math.max(...counts),
  );
}

// Cross-check pair marginals by direct summation over all noncrossing
// topologies of length 12 with at least three bases inside each pair.
function* topologies(n) {
  if (!n) {
    yield "";
    return;
  }
  for (const s of topologies(n - 1)) yield "." + s;
  for (let m = 3; m <= n - 2; m++)
    for (const a of topologies(m))
      for (const b of topologies(n - m - 2)) yield "(" + a + ")" + b;
}
const all = Array.from(topologies(12), (db) => ({
  db,
  baseline: db.indexOf("(") / 7,
}));
const total = ensemble(all, testScore);
let z = 0,
  min = Infinity;
const masses = new Map();
for (const { db, baseline } of all) {
  let weight = Math.exp(-baseline),
    lowest = baseline;
  for (const l of junctions(db)) {
    const x = enumerate(l, testScore);
    weight *= x.z;
    lowest += x.min;
  }
  z += weight;
  min = Math.min(min, lowest);
  const stack = [];
  [...db].forEach((ch, k) => {
    if (ch === "(") stack.push(k + 1);
    if (ch === ")") {
      const key = stack.pop() + "," + (k + 1);
      masses.set(key, (masses.get(key) ?? 0) + weight);
    }
  });
}
near(total.minimum, min);
near(total.logZ, Math.log(z));
near(
  total.structures.reduce((s, x) => s + x.probability, 0),
  1,
);
assert.equal(total.pairs.size, masses.size);
for (const [key, value] of masses) near(total.pairs.get(key), value / z);
console.log("Topologies", all.length, "pair probabilities", masses.size);

if (process.argv[2]) {
  const raw = readFileSync(process.argv[2]);
  const { createHash } = await import("node:crypto");
  const source = JSON.parse(
    readFileSync(new URL("cortisol/cohort.json", import.meta.url)),
  );
  assert.equal(createHash("sha256").update(raw).digest("hex"), source.sha256);
  const lines = raw.toString("ascii").trimEnd().split(/\r?\n/);
  assert.equal(lines.shift(), "Sequence,Sequence_2d");
  assert.equal(lines.length, source.count);
  let multiple = 0,
    flush = 0,
    max = 0n;
  for (const line of lines) {
    const db = line.split(",")[1];
    assert.equal(db.length, 39);
    const loops = junctions(db);
    const count = loops.reduce((a, l) => a * enumerate(l, zero).count, 1n);
    assert.equal(structure(db, 0, zero).states, count);
    if (count > 1n) multiple++;
    if (count > max) max = count;
    if (loops.some((l) => l.cyclic && l.gaps.includes(0))) flush++;
  }
  assert.equal(flush, 464);
  console.log("CSr3", lines.length, multiple, max, "flush", flush);
}
