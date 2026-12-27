import { readFileSync as read } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { resolveEngine } from "../../../engines/index.ts";
import { parsePairs } from "../../../engines/shared/index.ts";
import { score } from "../../metrics.mjs";
const hash = (data) => createHash("sha256").update(data).digest("hex");
const load = (p) => read(new URL(p, import.meta.url));
const cfg = JSON.parse(load("../../config.json"));
const engine = resolveEngine(cfg.engine),
  bytes = load("../../../public/" + cfg.asset);
assert.equal(engine.version, cfg.version);
assert.equal(hash(bytes), cfg.sha256);
const source = read(process.argv[2]);
assert.equal(
  hash(source),
  "fe32a49e54dc226a592c0e315f91cc01db902ec65073385437bf58eefc83c57f",
);
const [header, ...lines] = source.toString().trim().split(/\r?\n/);
assert.equal(header, "Sequence,Sequence_2d");
assert.equal(lines.length, 25000);
// Fixed selection by sequence alone. No structural labels or predictions used.
const chosen = lines
  .map((l, i) => ({ row: i + 1, key: hash(l.split(",")[0]) }))
  .sort((a, b) => (a.key < b.key ? -1 : 1))
  .slice(0, 100);
const rows = [];
for (const { row } of chosen) {
  const [seq, ref] = lines[row - 1].split(",");
  const req = { type: "DNA", seq, tempC: cfg.tempC, saltM: cfg.saltM };
  const base = await engine.predict(req, bytes);
  const mfe = base.structures[0].db;
  const metrics = score(
    parsePairs(mfe, seq.length),
    parsePairs(ref, seq.length),
    seq.length,
  );
  const standard = base.structures.some((s) => s.db === ref);
  const windows = [];
  for (const windowKcal of [1, 2]) {
    try {
      const result = await engine.predict({ ...req, windowKcal }, bytes);
      assert.equal(result.structures[0].db, mfe);
      assert.equal(result.ensemble, base.ensemble);
      assert.deepEqual(result.pairs, base.pairs);
      const band = result.structures.filter((s) => !s.kind.includes("outside"));
      windows.push({
        windowKcal,
        count: band.length,
        match: band.some((s) => s.db === ref),
        setHash: hash(
          band
            .map((s) => s.db)
            .sort()
            .join("\n"),
        ),
      });
    } catch (e) {
      if (!e.message.startsWith("Over 200 structures.")) throw e;
      windows.push({
        windowKcal,
        count: null,
        match: null,
        error: "limit exceeded",
      });
    }
  }
  rows.push({ row, mfeHash: hash(mfe), ...metrics, standard, windows });
}
console.log(
  JSON.stringify({ sourceSHA256: hash(source), config: cfg, rows }, null, 2),
);
