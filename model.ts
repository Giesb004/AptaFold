import { colors, bounds, layout, bonds, type Point } from "./figure";
export const demo = "GGGCAUAAGCCGACGAAAUGUCGGCAAACGGAUCUUCGAAGAUCCGAAAUGCCC";
export const params = (type: string) =>
  type === "RNA" ? "Turner 2004" : "Mathews 2004";
export type Draft = {
  name: string;
  seq: string;
  type: string;
  temp: string;
  salt: string;
  db: string;
  meta: Record<string, string>;
};
export const initial: Draft = {
  name: "Aptamer 1",
  seq: demo,
  type: "RNA",
  temp: "25",
  salt: "1",
  db: "",
  meta: {},
};
export type Structure = { db: string; e?: number; kind: string };
export type Apt = Draft & {
  ctFile?: string;
  structures: Structure[];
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
  backbone: false,
  width: 1.2,
  size: 17,
};
export type Project = { list: Apt[]; style: typeof style };
export function check(d: Draft) {
  if (!["RNA", "DNA"].includes(d.type) || !d.seq || d.seq.length > 300)
    return "Enter 1–300 nucleotides.";
  const bad = [
    ...new Set(
      [...d.seq].filter(
        (b) => !(d.type === "DNA" ? "ACGT" : "ACGU").includes(b),
      ),
    ),
  ];
  if (bad.length) return "Unsupported " + d.type + " bases: " + bad.join(", ");
  if (d.db) {
    if (d.db.length !== d.seq.length)
      return "Dot-bracket length must match sequence length.";
    try {
      bonds(d.db);
    } catch {
      return "Use only dots and balanced parentheses.";
    }
  } else if (
    !d.temp ||
    +d.temp < 0 ||
    +d.temp > 80 ||
    !(+d.salt >= 0.01 && +d.salt <= 2) ||
    !Number.isFinite(+d.temp)
  )
    return "Use 0–80 °C and 0.01–2 M salt.";
  return "";
}
export async function predict(d: Draft): Promise<Apt> {
  if (check(d)) throw Error(check(d));
  let result: any = { structures: [{ kind: "Manual", db: d.db }] };
  if (!d.db)
    result = await new Promise((resolve, reject) => {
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
        reject(Error("Could not load ViennaRNA"));
      };
      worker.postMessage({
        url: new URL("fold.wasm", document.baseURI).href,
        input: [d.seq, Number(d.type === "DNA"), +d.temp, +d.salt].join(" "),
      });
    });
  const top: Structure[] = result.structures;
  for (const s of top) {
    if (s.db.length !== d.seq.length) throw Error("Invalid prediction length");
    bonds(s.db);
  }
  const { name, seq, type, temp, salt, db, meta } = d;
  return {
    name,
    seq,
    type,
    temp,
    salt,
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
