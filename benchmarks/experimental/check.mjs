// Independent score and integration check through the shipped WASM adapter.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolveEngine } from "../../engines/index.ts";
import { parsePairs } from "../../engines/shared/index.ts";
import { score } from "../metrics.mjs";
const get = (path) => readFileSync(new URL(path, import.meta.url));
const cfg = JSON.parse(get("../config.json"));
const bytes = get("../../public/" + cfg.asset);
const engine = resolveEngine(cfg.engine);
assert.equal(createHash("sha256").update(bytes).digest("hex"), cfg.sha256);
assert.equal(engine.version, "2.8.0");
const rows = JSON.parse(get("pilot.json")).rows;
const results = JSON.parse(get("results.json"));
assert.deepEqual(results.map((r) => r.id).sort(), ["1DB6", "2JWV", "7QB3"]);
for (const r of results) {
  const ref = rows.find((row) => row.id === r.id);
  assert.equal(ref.status, "diagnostic");
  const { seq, type } = ref;
  const output = await engine.predict(
    { seq, type, tempC: 25, saltM: 1, windowKcal: 1 },
    bytes,
  );
  assert.equal(output.structures[0].db, r.db);
  assert.equal(output.structures[0].e, r.mfeKcal);
  const band = output.structures.filter((s) => !s.kind.includes("outside"));
  assert.equal(band.length, r.count);
  const found = band.some(
    (s) => score(parsePairs(s.db, seq.length), ref.pairs, seq.length).exact,
  );
  for (const rank of Object.values(r.ranks)) assert.equal(rank !== null, found);
  function verify(expected, keep) {
    const actual = score(
      parsePairs(r.db, seq.length).filter(keep),
      ref.pairs.filter(keep),
      seq.length,
    );
    for (const [k, v] of Object.entries(actual))
      assert.equal(v, k === "exact" ? Number(expected[k]) : expected[k]);
  }
  verify(r.metrics, () => true);
  if (r.id === "1DB6")
    verify(r.mask4and18, (pair) => !pair.includes(4) && !pair.includes(18));
}
console.log("Pilot WASM, pairs and window membership verified");
