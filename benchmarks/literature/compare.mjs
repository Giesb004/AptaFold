import { readFileSync as read } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { resolveEngine } from "../../engines/index.ts";
import { parsePairs } from "../../engines/shared/index.ts";
import { score } from "../metrics.mjs";
const get = (path) => read(new URL(path, import.meta.url));
const cfg = JSON.parse(get("../config.json")),
  engine = resolveEngine(cfg.engine),
  bytes = get("../../public/" + cfg.asset);
assert.equal(engine.version, cfg.version);
assert.equal(createHash("sha256").update(bytes).digest("hex"), cfg.sha256);
const records = JSON.parse(get("references.json")),
  parent = records.find((r) => r.id === "Apt5");
for (const start of [1, 5, 9, 13, 17]) {
  const end = start + 23;
  records.push({
    ...parent,
    id: "Apt5." + start + "-" + end,
    fig: "2C",
    seq: parent.seq.slice(start - 1, end),
    stems:
      start === 1
        ? [[2, 10, 2]]
        : start <= 9
          ? []
          : [
              [22 - start, 36 - start, 2],
              [25 - start, 33 - start, 2],
            ],
  });
}
assert.equal(new Set(records.map((r) => r.seq)).size, records.length);
assert.equal(new Set(records.map((r) => r.id)).size, records.length);
const rows = [];
for (const r of records) {
  const { seq, id } = r,
    letters = Array(seq.length).fill(".");
  const pairs = [];
  for (const [a, b, n] of r.stems)
    for (let k = 0; k < n; k++) {
      const i = a + k,
        j = b - k;
      assert(
        ["CG", "GC", "AT", "TA", "GT", "TG"].includes(seq[i - 1] + seq[j - 1]),
        id + " " + i + " " + j,
      );
      letters[i - 1] = "(";
      letters[j - 1] = ")";
      pairs.push([i, j]);
    }
  const db = letters.join("");
  assert.equal(score(parsePairs(db, seq.length), pairs, seq.length).exact, 1);
  const evaluate = async (saltM, tempC = cfg.tempC, windowKcal) => {
    const result = await engine.predict(
      { seq, type: "DNA", tempC, saltM, windowKcal },
      bytes,
    );
    return result.structures.map((s) => {
      const p = parsePairs(s.db, seq.length),
        m = score(p, pairs, seq.length);
      const diff = (a, b) =>
        a.filter(([i, j]) => !b.some(([x, y]) => x === i && y === j));
      return { ...s, ...m, missing: diff(pairs, p), extra: diff(p, pairs) };
    });
  };
  const windows = [];
  for (const windowKcal of [1, 2]) {
    try {
      const band = (await evaluate(cfg.saltM, cfg.tempC, windowKcal)).filter(
        (s) => !s.kind.includes("outside"),
      );
      windows.push({
        windowKcal,
        count: band.length,
        match: band.some((s) => s.exact),
        distance: Math.min(...band.map((s) => s.distance)),
      });
    } catch (e) {
      if (!e.message.startsWith("Over 200 structures.")) throw e;
      windows.push({
        windowKcal,
        error: "limit exceeded",
        count: null,
        match: null,
        distance: null,
      });
    }
  }
  rows.push({
    windows,
    ...(r.tempC
      ? { reportedTemperature: await evaluate(cfg.saltM, r.tempC) }
      : {}),
    ...r,
    db,
    referencePairs: pairs.length,
    standard: await evaluate(cfg.saltM),
    ...(r.saltM ? { monovalentOnly: await evaluate(r.saltM) } : {}),
  });
}
console.log(
  JSON.stringify(
    {
      reference: "published computational predictions, not experimental",
      engine: engine.id,
      version: engine.version,
      sha256: cfg.sha256,
      tempC: cfg.tempC,
      saltM: cfg.saltM,
      parameters: "Mathews 2004",
      rows,
    },
    null,
    2,
  ),
);
