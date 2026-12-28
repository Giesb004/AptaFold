import { run } from "../../run.js";
import { sequenceIssue, parsePairs } from "../shared/index.ts";
import type { Request, Engine, Prediction } from "../shared/index.ts";
export const parameters = (type: string) =>
  type === "RNA" ? "Turner 2004" : "Mathews 2004";
const version = "2.8.0";
function validate(r: Request) {
  const issue = sequenceIssue(r.seq, r.type, 300);
  if (issue) return issue;
  if (
    Object.keys(r).some(
      (k) => !["seq", "type", "tempC", "saltM", "windowKcal"].includes(k),
    )
  )
    return "Unsupported calculation parameter";
  if (
    !Number.isFinite(r.tempC) ||
    r.tempC < 0 ||
    r.tempC > 80 ||
    !Number.isFinite(r.saltM) ||
    r.saltM < 0.01 ||
    r.saltM > 2
  )
    return "Use 0–80 °C and 0.01–2 M salt.";
  if (
    r.windowKcal !== undefined &&
    (!Number.isFinite(r.windowKcal) ||
      r.windowKcal < 0 ||
      r.windowKcal > 2 ||
      Math.round(r.windowKcal * 100) / 100 !== r.windowKcal)
  )
    return "Use an energy window of 0–2 kcal/mol with at most two decimal places.";
  return "";
}
export const vienna: Engine = {
  id: "ViennaRNA",
  version,
  capabilities: {
    chemistry: ["DNA", "RNA"],
    maxBases: 300,
    ensemble: true,
    probabilities: true,
    alternatives: true,
    maxWindowKcal: 2,
    magnesium: false,
    monovalentM: { min: 0.01, max: 2 },
    temperatureC: { min: 0, max: 80 },
    webAssembly: true,
  },
  validate,
  async predict(r, bytes) {
    const issue = validate(r);
    if (issue) throw Error(issue);
    const band = r.windowKcal !== undefined;
    const raw = (await run(
      bytes,
      [
        r.seq,
        Number(r.type === "DNA"),
        r.tempC,
        r.saltM,
        ...(band ? [Math.round(r.windowKcal * 100)] : []),
      ].join(" "),
    )) as Prediction;
    if (
      !Number.isFinite(raw.ensemble) ||
      raw.structures?.[0]?.kind !== "MFE" ||
      raw.structures[1]?.kind !== "Centroid" ||
      !raw.pairs
    )
      throw Error("Incomplete ViennaRNA result");
    for (const [key, p] of Object.entries(raw.pairs)) {
      const [i, j] = key.split("-").map(Number);
      if (
        !/^\d+-\d+$/.test(key) ||
        !(0 <= i && i < j && j < r.seq.length) ||
        !Number.isFinite(p) ||
        p < 0 ||
        p > 1
      )
        throw Error("Invalid pair probability");
    }
    // Wuchty enumerates the MFE too. Fail closed if a stale WASM returns Zuker data.
    const [mfe, centroid] = raw.structures;
    const alternatives = raw.structures.slice(2);
    if (
      band &&
      (!alternatives.some((s) => s.db === mfe.db) ||
        alternatives.some(
          (s) =>
            !Number.isFinite(s.e) ||
            s.e < mfe.e - 0.001 ||
            s.e > mfe.e + r.windowKcal + 0.001,
        ))
    )
      throw Error("Inconsistent energy window. Reload AptaFold and retry.");
    const top = band ? [mfe] : [mfe, centroid];
    const seen = new Set(top.map((v) => v.db));
    for (const s of alternatives.sort((a, b) => a.e - b.e)) {
      if (seen.has(s.db)) continue;
      seen.add(s.db);
      top.push(s);
      if (!band && top.length === 10) break;
    }
    if (band) {
      const match = top.find((s) => s.db === centroid.db);
      if (match && match !== mfe) match.kind = "Centroid";

      if (!match) top.push({ ...centroid, kind: "Centroid (outside window)" });
    }
    for (const s of top) {
      parsePairs(s.db, r.seq.length);
      if (!Number.isFinite(s.e)) throw Error("Invalid structure energy");
    }
    return {
      ...raw,
      structures: top,
      ...(band ? { centroidDb: centroid.db } : {}),
      provenance: {
        engine: "ViennaRNA",
        version,
        parameters: parameters(r.type),
        alternatives: band ? "Wuchty" : "Zuker",
        windowKcal: r.windowKcal,
        temperatureC: r.tempC,
        monovalentM: r.saltM,
        doi: "10.1186/1748-7188-6-26",
        limitations: [
          "Single linear strand",
          "No divalent ion correction",
          "Pair probabilities below 1e-6 omitted",
        ],
      },
    };
  },
};
