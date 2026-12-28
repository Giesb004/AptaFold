import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { parameters, dna, evaluate } from "../../engines/aptafold-core/dna.ts";
import { fold } from "../../engines/aptafold-core/fold.ts";
import { parsePairs } from "../../engines/shared/index.ts";
import { score } from "../metrics.mjs";
const read = (name) =>
  readFileSync(new URL("../literature/" + name, import.meta.url), "utf8");
const sources = new Map(
  JSON.parse(read("results.json")).rows.map((r) => [r.id, r]),
);
const controls = new Map(
  read("phase2.csv")
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const [key, , d, , , , energy] = line.split(",");
      return [key + "/" + d, Number(energy) / 100];
    }),
);
const { temp, salt, rows } = JSON.parse(
  readFileSync(process.argv[3], "utf8").split("\n")[0],
);
assert.equal(temp, 25);
assert.equal(salt, 1);
const p = await parameters(readFileSync(process.argv[2]), temp, salt);
const modes = ["baseline", "exclusive", "junction-proxy"];
const data = [];
for (const { group, key, seq, ref, mfe } of rows) {
  const source = sources.get(key);
  if (group === "A") {
    assert.equal(source.seq, seq);
    assert.equal(source.db, ref);
  }
  const results = modes.map((mode, index) => {
    const model = dna(seq, p, index ? mode : undefined);
    const v = fold(model),
      fixed = evaluate(model, ref);
    const metrics = score(
      parsePairs(v.db, seq.length),
      parsePairs(ref, seq.length),
      seq.length,
    );
    const nll = fixed.free / p.rt + v.logZ;
    assert.ok(
      nll >= -1e-8 &&
        v.ensemble <= v.structureFree + 1e-8 &&
        metrics.f1 !== null,
    );
    if (!index) assert.equal(v.mfe, mfe);
    const native = controls.get(key + "/" + [2, 1, 3][index]);
    if (group === "A") assert.ok(Number.isFinite(native));
    return {
      db: v.db,
      mfe: v.mfe,
      logZ: v.logZ,
      nll,
      exact: metrics.exact,
      f1: metrics.f1,
      native,
    };
  });
  const [, off, on] = results;
  assert.ok(on.mfe <= off.mfe + 1e-8 && on.logZ >= off.logZ - 1e-8);
  data.push({ group, key, doi: source?.doi, results });
}
const a = data.filter((r) => r.group === "A"),
  b = data.filter((r) => r.group === "B100");
assert.equal(a.length, 31);
assert.equal(b.length, 100);
const mean = (rows, f) => rows.reduce((s, r) => s + f(r), 0) / rows.length;
const count = (rows, f) => rows.filter(f).length;
function summary(rows) {
  const scores = modes.map((mode, i) => {
    const v = rows.map((r) => r.results[i]);
    return {
      mode,
      exact: count(v, (r) => r.exact),
      f1: mean(v, (r) => r.f1),
      meanNll: mean(v, (r) => r.nll),
      sameNativeEnergy:
        rows[0].group === "A" ? count(v, (r) => r.native === r.mfe) : undefined,
    };
  });
  return {
    n: rows.length,
    scores,
    changed: count(rows, ({ results: r }) => r[1].db !== r[2].db),
    lower: count(rows, ({ results: r }) => r[2].mfe < r[1].mfe),
    meanContactProbability: mean(
      rows,
      ({ results: r }) => -Math.expm1(r[1].logZ - r[2].logZ),
    ),
  };
}
const papers = Object.groupBy(a, (r) => r.doi);
assert.equal(Object.keys(papers).length, 9);
console.log(
  JSON.stringify(
    {
      temp,
      salt,
      A: summary(a),
      withoutE2: summary(a.filter((r) => r.doi !== "10.1021/jacsau.5c01357")),
      B100: summary(b),
      papers: Object.fromEntries(
        Object.entries(papers).map(([k, v]) => [k, summary(v)]),
      ),
      nativeDifferences: a.flatMap(({ key, results }) =>
        results.flatMap(({ native, mfe, db }, i) =>
          native === mfe ? [] : [{ key, mode: modes[i], native, mfe, db }],
        ),
      ),
    },
    (_, v) => (typeof v === "number" ? Number(v.toFixed(8)) : v),
    2,
  ),
);
