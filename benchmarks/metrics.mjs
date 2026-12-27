import { sequenceIssue } from "../engines/shared/index.ts";
function keys(pairs, n) {
  const used = new Set();
  return new Set(
    pairs.map((pair) => {
      const [i, j] = pair;
      if (
        pair.length !== 2 ||
        !Number.isInteger(i) ||
        !Number.isInteger(j) ||
        i < 1 ||
        j > n ||
        i >= j ||
        used.has(i) ||
        used.has(j)
      )
        throw Error("Invalid pair");
      used.add(i);
      used.add(j);
      return i + ":" + j;
    }),
  );
}
export function score(pred, ref, n) {
  const p = keys(pred, n),
    r = keys(ref, n);
  const hits = [...p].filter((k) => r.has(k)).length,
    distance = p.size + r.size - 2 * hits;
  return {
    sensitivity: r.size ? hits / r.size : null,
    precision: p.size ? hits / p.size : null,
    f1: r.size + p.size ? (2 * hits) / (r.size + p.size) : null,
    distance,
    exact: Number(distance === 0),
  };
}
export function audit(sets) {
  const ids = new Set(),
    splits = new Map();
  for (const [split, rows] of Object.entries(sets))
    for (const r of rows) {
      if (
        !r.id ||
        ids.has(r.id) ||
        !r.family ||
        !r.source ||
        !r.complexity ||
        !r.context ||
        !["contact-proxy", "experimental"].includes(r.reference) ||
        sequenceIssue(r.seq, r.type, 300)
      )
        throw Error("Invalid record " + r.id);
      if (
        r.reference === "experimental" &&
        (!r.curator || !r.method || !r.conditions || !r.license)
      )
        throw Error("Missing experimental annotation metadata");
      ids.add(r.id);
      keys(r.pairs, r.seq.length);
      for (const key of [
        "seq:" + r.seq.replaceAll("U", "T"),
        "family:" + r.family,
        "source:" + r.source,
        ...(r.sha256 ? [r.sha256] : []),
      ]) {
        if (splits.has(key) && splits.get(key) !== split)
          throw Error("Split leakage at " + r.id);
        splits.set(key, split);
      }
    }
}
export function summarize(rows) {
  const groups = {};
  for (const r of rows) {
    for (const subset of ["all", r.complexity]) {
      const key = [r.reference, r.type, subset].join("/");
      (groups[key] ??= []).push(r);
    }
  }
  return Object.fromEntries(
    Object.entries(groups).map(([k, rs]) => {
      const valid = rs.filter((r) => !r.error),
        out = {
          count: rs.length,
          failed: rs.length - valid.length,
          families: new Set(rs.map((r) => r.family)).size,
        };
      for (const metric of [
        "sensitivity",
        "precision",
        "f1",
        "distance",
        "exact",
        "medianMs",
        "peakKiB",
      ]) {
        const data = valid.map((r) => r[metric]).filter(Number.isFinite);
        out[metric] = {
          n: data.length,
          mean: data.length ? data.reduce((a, b) => a + b) / data.length : null,
        };
      }
      return [k, out];
    }),
  );
}
