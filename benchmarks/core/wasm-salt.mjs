import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { resolveEngine } from "../../engines/index.ts";
import { parameters, dna, evaluate } from "../../engines/aptafold-core/dna.ts";
import { fold } from "../../engines/aptafold-core/fold.ts";
const get = (name) => readFileSync(new URL(name, import.meta.url));
const cfg = JSON.parse(get("../config.json"));
const bytes = get("../../public/" + cfg.asset);
assert.equal(createHash("sha256").update(bytes).digest("hex"), cfg.sha256);
const engine = resolveEngine(cfg.engine);
const p = await parameters(readFileSync(process.argv[2]), 37, 0.05);
const row = JSON.parse(readFileSync(process.argv[3], "utf8").split("\n")[3]);
assert.equal(row.temp, 37);
assert.equal(row.salt, 0.05);
const ref = row.rows.find((r) => r.key === "s25_Kana6-1");
for (const n of [29, 30, 31, null]) {
  const seq = n ? "G" + "A".repeat(n) + "C" : ref.seq;
  const [i, j] = n ? [0, n + 1] : [5, 36];
  const model = dna(seq, p);
  const v = fold(model);
  const out = await engine.predict(
    { seq, type: "DNA", tempC: 37, saltM: 0.05 },
    bytes,
  );
  assert.equal(out.structures[0].e, v.mfe);
  const wasm = out.pairs[i + "-" + j] ?? null;
  const core = v.probabilities[i][j];
  if (n) {
    const energy = evaluate(model, "(" + ".".repeat(n) + ")").minimum;
    assert.ok(Math.abs(core - 1 / (1 + Math.exp(energy / p.rt))) < 1e-10);
  } else {
    const offset = (i * (2 * seq.length - i - 1)) / 2 + j - i - 1;
    assert.ok(Math.abs((wasm ?? 0) - ref.bpp[offset]) < 1e-6);
  }
  console.log(n ?? ref.key, i + 1, j + 1, core, wasm);
}
