// Step 1 re-test, after the 1x1 internal loop fix: how far apart are the free
// parameter set and ViennaRNA/Mathews 2004 on the published DNA constructs,
// and which energy term drives each disagreement.
// node benchmarks/core/free-vs-vienna.mjs <dna_mathews2004.par> [tempC]
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { at, validate } from "../../engines/aptafold-core/free/index.ts";
import { freeDna } from "../../engines/aptafold-core/free/model.ts";
import { dna, evaluate, parameters } from "../../engines/aptafold-core/dna.ts";
import { fold } from "../../engines/aptafold-core/fold.ts";

const tempC = Number(process.argv[3] ?? 25);
const set = validate(
  JSON.parse(
    readFileSync("engines/aptafold-core/free/dna-santalucia.json", "utf8"),
  ),
);
const tables = at(set, tempC);
const vp = await parameters(readFileSync(process.argv[2]), tempC, 1);

const refs = JSON.parse(
  readFileSync("benchmarks/literature/references.json", "utf8"),
);
const list = (Array.isArray(refs) ? refs : Object.values(refs).flat()).filter(
  (r) => r.seq && r.seq.length <= 100 && !/[^ACGT]/.test(r.seq) && r.stems,
);

const toDb = (len, stems) => {
  const a = Array(len).fill(".");
  for (const [i, j, n] of stems)
    for (let k = 0; k < n; k++) (a[i - 1 + k] = "("), (a[j - 1 - k] = ")");
  return a.join("");
};
const pairs = (db) => {
  const st = [],
    out = new Set();
  for (let i = 0; i < db.length; i++)
    if (db[i] === "(") st.push(i);
    else if (db[i] === ")") out.add(st.pop() + ":" + i);
  return out;
};
const f1 = (A, B) => {
  const s = [...A].filter((x) => B.has(x)).length;
  return A.size + B.size ? (2 * s / (A.size + B.size)) : 1;
};
const classes = ["hairpin", "stack", "bulge", "internal", "multi", "exterior"];

const wobble = (seq, db) => {
  const st = [];
  let n = 0;
  for (let i = 0; i < db.length; i++)
    if (db[i] === "(") st.push(i);
    else if (db[i] === ")") {
      const j = st.pop();
      const pair = seq[j] + seq[i];
      if (pair === "GT" || pair === "TG") n++;
    }
  return n;
};
let gtVienna = 0,
  gtFree = 0;
let identical = 0,
  freeSum = 0,
  viennaSum = 0,
  agreeSum = 0,
  n = 0,
  unevaluable = 0;
const blame = Object.fromEntries(classes.map((c) => [c, 0]));
const rows = [];

for (const r of list) {
  const published = pairs(toDb(r.seq.length, r.stems));
  const fm = freeDna(r.seq, tables);
  const vm = dna(r.seq, vp);
  const fDb = fold(fm).db;
  const vDb = fold(vm).db;
  gtVienna += wobble(r.seq, vDb);
  gtFree += wobble(r.seq, fDb);
  const same = fDb === vDb;
  if (same) identical++;
  const fF1 = f1(pairs(fDb), published);
  const vF1 = f1(pairs(vDb), published);
  freeSum += fF1;
  viennaSum += vF1;
  agreeSum += f1(pairs(fDb), pairs(vDb));
  n++;

  let dominant = same ? "-" : "?";
  let gap = 0;
  if (!same) {
    // Why does each model pick its own structure over the other's? Compare the
    // term-by-term preference of the two models; the class where they disagree
    // most is the one that flips the choice. A structure one model cannot score
    // (free pairs Watson-Crick only) is reported instead of guessed at.
    let fOwn, fOther, vOwn, vOther;
    try {
      fOwn = evaluate(fm, fDb).termsCenti;
      fOther = evaluate(fm, vDb).termsCenti;
      vOwn = evaluate(vm, vDb).termsCenti;
      vOther = evaluate(vm, fDb).termsCenti;
    } catch {
      // The free set has no canonical G-T parameters, so it cannot score a
      // structure containing wobble pairs. Report that as its own category
      // rather than as an unexplained failure.
      unevaluable++;
      const gt = wobble(r.seq, vDb);
      rows.push([
        r.id,
        r.seq.length,
        "differs",
        fF1.toFixed(3),
        vF1.toFixed(3),
        gt ? `G-T x${gt}` : "unscorable",
        "",
      ]);
      continue;
    }
    for (const c of classes) {
      // free prefers its own structure by this much in class c, minus the same
      // quantity for ViennaRNA.
      const d =
        (fOwn[c] - fOther[c]) / 100 - (vOther[c] - vOwn[c]) / 100;
      if (Math.abs(d) > Math.abs(gap)) (gap = d), (dominant = c);
    }
    blame[dominant] = (blame[dominant] ?? 0) + 1;
  }
  rows.push([
    r.id,
    r.seq.length,
    same ? "same" : "differs",
    fF1.toFixed(3),
    vF1.toFixed(3),
    dominant,
    same ? "" : gap.toFixed(2),
  ]);
}

console.log(`# ${tempC} C, 1 M monovalent, ${n} constructs`);
console.log("id\tnt\tverdict\tfreeF1\tviennaF1\tterm\tkcal");
for (const row of rows) console.log(row.join("\t"));
console.log(
  JSON.stringify({
    tempC,
    constructs: n,
    identicalStructures: identical,
    meanF1: {
      free: +(freeSum / n).toFixed(4),
      vienna: +(viennaSum / n).toFixed(4),
    },
    meanAgreementBetweenSets: +(agreeSum / n).toFixed(4),
    wobblePairsPredicted: { vienna: gtVienna, free: gtFree },
    dominantTerm: blame,
    unevaluable,
  }),
);
assert.equal(n, list.length);
