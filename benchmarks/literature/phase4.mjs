// Fixed CSV schema. The generated identifiers, DOIs and dot-brackets contain no commas.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolveEngine } from "../../engines/index.ts";
const get = (path) => readFileSync(new URL(path, import.meta.url));
const config = JSON.parse(get("../config.json"));
const engine = resolveEngine(config.engine);
const bytes = get("../../public/" + config.asset);
assert.equal(createHash("sha256").update(bytes).digest("hex"), config.sha256);
assert.equal(engine.version, "2.8.0");
assert.equal(engine.capabilities.magnesium, false);
const refs = JSON.parse(get("results.json")).rows;
const lines = get("phase4.csv").toString().trimEnd().split(/\r?\n/);
assert.equal(
  lines.shift(),
  "id,doi,tempC,saltM,db,exact,f1,mfe,R,B,gap,ensemble,centroid",
);
assert.equal(lines.length, 124);
assert.equal(refs.length, 31);
for (const ref of refs) {
  for (const tempC of [25, 37]) {
    for (const saltM of [1, 0.147]) {
      const row = lines.shift().split(",");
      assert.equal(row.length, 13);
      assert.deepEqual(row.slice(0, 4), [
        ref.id,
        ref.doi,
        String(tempC),
        String(saltM),
      ]);
      const input = { seq: ref.seq, type: "DNA", tempC, saltM };
      assert.ok(engine.validate({ ...input, magnesiumM: 0.001 }));
      const output = await engine.predict(input, bytes);
      assert.equal(output.structures[0].db, row[4]);
      assert.equal(Math.round(output.structures[0].e * 100), Number(row[7]));
      assert.ok(Math.abs(output.ensemble - Number(row[11])) < 0.0001);
      assert.equal(output.structures[1].db, row[12]);
    }
  }
}
console.log("124 native/WASM comparisons passed");
