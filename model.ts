import { defaultEngine, engineFor, parameterName } from "./engines";
export const params = (d: { engine?: string; type: string }) =>
  parameterName(engineFor(d.engine), d.type);
import {
  sequenceIssue,
  type Provenance,
  type Request,
  type Prediction,
} from "./engines/shared";
import { colors, bounds, layout, bonds, type Point } from "./figure";
// Fentanyl aptamer E2-5-1, Motif-SELEX, JACS Au 2025 (10.1021/jacsau.5c01357).
export const demo = "GGGACGACCAAAATGGGAGCATTGGTCGTTGTAAAACTGCTTGGTCGTCCC";
export type Draft = {
  name: string;
  seq: string;
  type: string;
  temp: string;
  salt: string;
  // Divalent ions, as a string so the field behaves like the others while
  // being typed. Absent in projects saved before it existed; read as "0".
  mg?: string;
  windowKcal?: number;
  // Which prediction engine this aptamer was, or will be, folded with.
  engine?: string;
  db: string;
  meta: Record<string, string>;
};
export const initial: Draft = {
  name: "E2-5-1",
  seq: demo,
  type: "DNA",
  temp: "25",
  salt: "1",
  mg: "0",
  engine: defaultEngine.id,
  db: "",
  meta: {},
};
export type Structure = { db: string; e?: number; kind: string };
export type Apt = Draft & {
  ctFile?: string;
  provenance?: Provenance;
  structures: Structure[];
  centroidDb?: string;
  ensemble?: number;
  pairs?: Record<string, number>;
  index: number;
  points: Point[];
  colors: Record<number, string>;
  labels: { i: number; label: string; color: string; dx: number; dy: number }[];
  layouts: Record<string, Point[]>;
};
export const style = {
  mode: "Nucleotide",
  palette: colors,
  nodes: false,
  // The chain reads as a chain only when it is drawn.
  backbone: true,
  width: 1.2,
  size: 17,
};
export type Project = { list: Apt[]; style: typeof style };
function request(d: Draft): Request {
  // An engine that does not model divalent ions rejects the key outright, so
  // it is sent only where the capability says it is read.
  const { magnesiumM } = engineOf(d).capabilities;
  return {
    seq: d.seq,
    type: d.type as Request["type"],
    tempC: String(d.temp ?? "").trim() ? Number(d.temp) : NaN,
    saltM: Number(d.salt),
    windowKcal: d.windowKcal,
    ...(magnesiumM ? { magnesiumM: Number(d.mg ?? "0") } : {}),
  };
}
export const engineOf = (d: { engine?: string }) => engineFor(d.engine);
// A project saved under another engine can hold a temperature or a salt
// concentration this one will not accept. Bring those back inside the range
// rather than leaving the aptamer stuck on an error nobody asked for.
export function fit<T extends Draft>(d: T): T {
  const { monovalentM, temperatureC, magnesiumM } = engineOf(d).capabilities;
  const clamp = (value: string, { min, max }: { min: number; max: number }) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return value;
    return String(Math.min(max, Math.max(min, n)));
  };
  return {
    ...d,
    temp: clamp(d.temp, temperatureC),
    salt: clamp(d.salt, monovalentM),
    mg: magnesiumM ? clamp(d.mg ?? "0", magnesiumM) : d.mg,
  };
}

export function check(d: Draft) {
  if (!d.db) return engineOf(d).validate(request(d));
  const issue = sequenceIssue(d.seq, d.type, engineOf(d).capabilities.maxBases);
  if (issue) return issue;
  if (d.db) {
    if (d.db.length !== d.seq.length)
      return "Dot-bracket length must match sequence length.";
    try {
      bonds(d.db);
    } catch {
      return "Use only dots and balanced parentheses.";
    }
  }
  return "";
}
export async function predict(d: Draft): Promise<Apt> {
  if (check(d)) throw Error(check(d));
  let result: Prediction | { structures: Structure[] } = {
    structures: [{ kind: "Manual", db: d.db }],
  };
  if (!d.db)
    result = await new Promise<Prediction>((resolve, reject) => {
      const worker = new Worker(new URL("./fold.worker.js", import.meta.url), {
        type: "module",
      });
      const finish = () => {
        clearTimeout(timer);
        worker.terminate();
      };
      const timer = setTimeout(() => {
        finish();
        reject(Error("Calculation timed out"));
      }, 60000);
      worker.onmessage = ({ data }) => {
        finish();
        data.error ? reject(Error(data.error)) : resolve(data);
      };
      worker.onerror = () => {
        finish();
        reject(Error("Could not load " + engineOf(d).id));
      };
      worker.postMessage({
        // Only an engine built on WebAssembly needs a module alongside it,
        // and it is fetched here rather than up front so that choosing
        // AptaFold Core never downloads it.
        url: engineOf(d).capabilities.webAssembly
          ? new URL("fold.wasm", document.baseURI).href
          : undefined,
        engine: engineOf(d).id,
        request: request(d),
      });
    });
  const top: Structure[] = result.structures;
  for (const s of top) {
    if (s.db.length !== d.seq.length) throw Error("Invalid prediction length");
    bonds(s.db);
  }
  const { name, seq, type, temp, salt, mg, db, meta, engine } = d;
  return {
    name,
    seq,
    type,
    temp,
    salt,
    mg,
    windowKcal: d.db ? undefined : d.windowKcal,
    engine,
    db,
    meta,
    ...result,
    structures: top,
    index: 0,
    points: layout(top[0].db),
    colors: {},
    labels: [],
    layouts: {},
  };
}
export type Agreement = {
  shared: Set<string>;
  missing: [number, number][];
  precision: number;
  recall: number;
  f1: number;
  distance: number;
  exact: boolean;
  predicted: number;
  reference: number;
};

// Compare two structures by the pairs they make. Nothing here reads a
// coordinate, so the same pairs laid out differently score as identical, which
// is the whole point: a figure mirrored or rotated is not a disagreement.
export function agreement(db: string, ref: string): Agreement {
  const mine = bonds(db),
    theirs = bonds(ref);
  const key = ([i, j]: [number, number]) => i + "-" + j;
  const wanted = new Set(theirs.map(key));
  const shared = new Set(mine.map(key).filter((k) => wanted.has(k)));
  const hits = shared.size,
    total = mine.length + theirs.length;
  return {
    shared,
    missing: theirs.filter((p) => !shared.has(key(p))),
    precision: mine.length ? hits / mine.length : 0,
    recall: theirs.length ? hits / theirs.length : 0,
    f1: total ? (2 * hits) / total : 0,
    distance: total - 2 * hits,
    exact: total === 2 * hits,
    predicted: mine.length,
    reference: theirs.length,
  };
}

export function box(a: Apt) {
  const pts = [...a.points];
  for (const { i, label, dx, dy } of a.labels)
    for (const sign of [-1, 1])
      pts.push({
        x: a.points[i].x + dx + sign * label.length * 5,
        y: a.points[i].y + dy,
      });
  return bounds(pts);
}
