import { readFileSync as read } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { cpus } from "node:os";
import { resolveEngine } from "../engines/index.ts";
import { parsePairs } from "../engines/shared/index.ts";
import { audit, score, summarize } from "./metrics.mjs";
const load = (name) => read(new URL(name, import.meta.url));
const hash = (data) => createHash("sha256").update(data).digest("hex");
const cfg = JSON.parse(load("config.json"));
const engine = resolveEngine(cfg.engine);
const bytes = load("../public/" + cfg.asset);
if (hash(bytes) !== cfg.sha256 || engine.version !== cfg.version)
  throw Error("Unpinned engine");
if (process.argv[2] === "--case") {
  const r = JSON.parse(load(process.argv[3] + ".json")).find(
    (row) => row.id === process.argv[4],
  );
  const start = performance.now();
  const result = await engine.predict(
    { seq: r.seq, type: r.type, tempC: cfg.tempC, saltM: cfg.saltM },
    bytes,
  );
  const ms = performance.now() - start;
  const db = result.structures.find((s) => s.kind === cfg.target).db;
  console.log(
    JSON.stringify({
      ms,
      peakKiB: process.resourceUsage().maxRSS,
      db,
      provenance: result.provenance,
    }),
  );
} else {
  const split = process.argv[2] ?? "development";
  if (!["development", "heldout"].includes(split)) throw Error("Unknown split");
  const sets = {
    development: JSON.parse(load("development.json")),
    heldout: JSON.parse(load("heldout.json")),
  };
  audit(sets);
  const rows = sets[split].map((r) => {
    const { id, family, type, complexity, reference } = r;
    const info = { id, family, type, complexity, reference };
    try {
      const runs = Array.from({ length: cfg.repeats }, () => {
        const child = spawnSync(
          process.execPath,
          [fileURLToPath(import.meta.url), "--case", split, id],
          { encoding: "utf8", timeout: 60000 },
        );
        if (child.status !== 0)
          throw Error(child.error?.message || child.stderr || child.signal);
        return JSON.parse(child.stdout);
      });
      const { db, provenance } = runs[0];
      if (!runs.every((v) => v.db === db))
        throw Error("Nonrepeatable prediction");
      const times = runs.map((v) => v.ms).sort((a, b) => a - b);
      return {
        ...info,
        provenance,
        db,
        ...score(parsePairs(db, r.seq.length), r.pairs, r.seq.length),
        times,
        medianMs: times[Math.floor(times.length / 2)],
        peakKiB: Math.max(...runs.map((v) => v.peakKiB)),
      };
    } catch (e) {
      return { ...info, error: e.message };
    }
  });
  console.log(
    JSON.stringify(
      {
        split,
        config: cfg,
        datasetSHA256: hash(load(split + ".json")),
        node: process.version,
        cpu: cpus()[0]?.model,
        os: process.platform,
        summary: summarize(rows),
        rows,
      },
      null,
      2,
    ),
  );
  if (!rows.length || rows.some((r) => r.error)) process.exitCode = 1;
}
