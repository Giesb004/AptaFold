export type Chemistry = "DNA" | "RNA";
export type Request = {
  seq: string;
  type: Chemistry;
  tempC: number;
  saltM: number;
  windowKcal?: number;
  magnesiumM?: number;
};
export type Provenance = {
  engine: string;
  version: string;
  parameters: string;
  temperatureC: number;
  monovalentM: number;
  magnesiumM?: number;
  alternatives: "Zuker" | "Wuchty";
  windowKcal?: number;
  doi: string;
  limitations: readonly string[];
};
export type Prediction = {
  provenance: Provenance;
  structures: { db: string; kind: string; e: number }[];
  centroidDb?: string;
  ensemble?: number;
  pairs?: Record<string, number>;
};
export interface Engine {
  id: string;
  version: string;
  capabilities: {
    chemistry: readonly Chemistry[];
    maxBases: number;
    ensemble: boolean;
    probabilities: boolean;
    alternatives: boolean;
    maxWindowKcal?: number;
    magnesium: boolean;
    // The conditions the engine accepts, so the interface can offer exactly
    // those and a stored project can be brought back inside them.
    monovalentM: { min: number; max: number };
    // Present only where the engine models divalent ions at all.
    magnesiumM?: { min: number; max: number };
    temperatureC: { min: number; max: number };
    // True when predict() needs a WebAssembly module handed to it.
    webAssembly: boolean;
  };
  validate: (request: Request) => string;
  // bytes carry a WebAssembly module for engines that need one; an engine
  // implemented in TypeScript ignores it.
  predict: (request: Request, bytes?: Uint8Array) => Promise<Prediction>;
}
export function sequenceIssue(seq: string, type: string, max: number) {
  if (
    !["RNA", "DNA"].includes(type) ||
    typeof seq !== "string" ||
    !seq.length ||
    seq.length > max
  )
    return "Enter 1–" + max + " nucleotides.";
  const bad = [
    ...new Set(
      [...seq].filter((b) => !(type === "DNA" ? "ACGT" : "ACGU").includes(b)),
    ),
  ];
  return bad.length ? "Unsupported " + type + " bases: " + bad.join(", ") : "";
}
export function parsePairs(db: string, n: number) {
  if (typeof db !== "string" || db.length !== n || /[^.()]/.test(db))
    throw Error("Invalid structure");
  const stack: number[] = [],
    pairs: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    if (db[i] === "(") stack.push(i + 1);
    if (db[i] === ")") {
      const j = stack.pop();
      if (!j) throw Error("Unbalanced structure");
      pairs.push([j, i + 1]);
    }
  }
  if (stack.length) throw Error("Unbalanced structure");
  return pairs;
}
