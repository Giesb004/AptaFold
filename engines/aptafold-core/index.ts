import { at, validate as validateSet } from "./free/index.ts";
import { freeDna, freeSalt, maxLength } from "./free/model.ts";
import { fold } from "./fold.ts";
import { evaluate } from "./dna.ts";
import { sequenceIssue, parsePairs } from "../shared/index.ts";
import type { Request, Engine, Prediction } from "../shared/index.ts";
import table from "./free/dna-santalucia.json" with { type: "json" };

const version = "0.1.0";
const set = validateSet(table as never);

function validate(r: Request) {
  const issue = sequenceIssue(r.seq, r.type, maxLength);
  if (issue) return issue;
  if (r.type !== "DNA")
    return "AptaFold Core predicts DNA only. Switch the sequence to DNA.";
  if (
    Object.keys(r).some(
      (k) =>
        !["seq", "type", "tempC", "saltM", "magnesiumM", "windowKcal"].includes(
          k,
        ),
    )
  )
    return "Unsupported calculation parameter";
  // The key is present but unset on every request; only a real value is a problem.
  if (r.windowKcal !== undefined)
    return "AptaFold Core does not enumerate an energy window.";
  if (!Number.isFinite(r.tempC) || r.tempC < 0 || r.tempC > 80)
    return "Use 0–80 °C.";
  if (!Number.isFinite(r.saltM) || r.saltM < 0.05 || r.saltM > 1)
    return "Use 0.05–1 M monovalent salt.";
  const mg = r.magnesiumM ?? 0;
  if (!Number.isFinite(mg) || mg < 0 || mg > 0.2)
    return "Use 0–0.2 M magnesium.";
  return "";
}

// Pairs above one half cannot conflict with one another, so taking them all
// gives a nested structure without a second search.
function centroid(probabilities: Float64Array[], n: number) {
  const db = Array(n).fill(".");
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      if (probabilities[i][j] > 0.5) (db[i] = "("), (db[j] = ")");
  return db.join("");
}

export const core: Engine = {
  id: "AptaFold Core",
  version,
  capabilities: {
    chemistry: ["DNA"],
    maxBases: maxLength,
    ensemble: true,
    probabilities: true,
    alternatives: true,
    magnesium: true,
    monovalentM: { min: 0.05, max: 1 },
    magnesiumM: { min: 0, max: 0.2 },
    temperatureC: { min: 0, max: 80 },
    webAssembly: false,
  },
  validate,
  async predict(r): Promise<Prediction> {
    const issue = validate(r);
    if (issue) throw Error(issue);
    const mg = r.magnesiumM ?? 0;
    const tables = at(set, r.tempC);
    const plain = freeDna(r.seq, tables);
    const model =
      r.saltM === 1 && mg === 0 ? plain : freeSalt(plain, r.saltM, mg);
    const got = fold(model);

    const structures = [{ db: got.db, kind: "MFE", e: got.mfe }];
    const centroidDb = centroid(got.probabilities, r.seq.length);
    if (centroidDb !== got.db) {
      const e = evaluate(model, centroidDb).minimum;
      structures.push({
        db: centroidDb,
        kind: "Centroid",
        // Barred by the model, so it carries no energy to report.
        e: Number.isFinite(e) ? e : NaN,
      });
    }
    // Zuker alternatives: for each pair the sequence could make, the cheapest
    // structure that makes it. Kept within five kcal/mol of the minimum,
    // because past that they are noise rather than competing folds.
    const seen = new Set(structures.map((s) => s.db));
    for (const a of got.alternatives(8, 5)) {
      if (seen.has(a.db)) continue;
      seen.add(a.db);
      structures.push({ db: a.db, kind: "Alternative", e: a.e });
    }
    const pairs: Record<string, number> = {};
    for (let i = 0; i < r.seq.length; i++)
      for (let j = i + 1; j < r.seq.length; j++)
        if (got.probabilities[i][j] > 1e-6)
          pairs[i + "-" + j] = got.probabilities[i][j];

    for (const s of structures) parsePairs(s.db, r.seq.length);
    if (!Number.isFinite(got.mfe) || !Number.isFinite(got.ensemble))
      throw Error("Incomplete AptaFold Core result");

    return {
      structures,
      centroidDb,
      ensemble: got.ensemble,
      pairs,
      provenance: {
        engine: "AptaFold Core",
        version,
        parameters: "SantaLucia unified DNA, freely licensed set",
        alternatives: "Zuker",
        temperatureC: r.tempC,
        monovalentM: r.saltM,
        magnesiumM: mg,
        doi: "10.1146/annurev.biophys.32.110601.141800",
        limitations: [
          "Single linear strand, 1–" + maxLength + " nucleotides",
          "DNA only",
          "G·T pairs confined to helix interiors",
          "No coaxial stacking",
          "Ensemble sums over dangling-end states as well as structures",
          "Alternatives are Zuker suboptimals, not a Wuchty enumeration",
          "Loop layer not independently cross-checked",
        ],
      },
    };
  },
};
