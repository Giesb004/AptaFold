import { evaluate } from "./dna.ts";
import type { Model } from "./dna.ts";

// B encloses a pair, X is exterior. M0/M1/M2 require at least 0/1/2 branches.
type Kind = "B" | "X" | "M0" | "M1" | "M2";
type Cell = {
  i: number;
  j: number;
  kind: Kind;
  min: number;
  log: number;
  outside: number;
  // Cheapest completion of everything this cell does not cover, and the
  // production that achieved it. Together with min they give the best
  // structure that uses this cell at all.
  outMin: number;
  from: { parent: Cell; siblings: Cell[] } | null;
  trace: Cell[];
};
type Emit = (cost: number, a?: Cell, b?: Cell, c?: Cell) => void;
function add(x: number, y: number) {
  if (x === -Infinity) return y;
  if (y === -Infinity) return x;
  return Math.max(x, y) + Math.log1p(Math.exp(-Math.abs(x - y)));
}

export function fold(m: Model) {
  const { n, p, micro } = m,
    rt = p.rt * 100;
  const tables: Record<Kind, Cell[]> = { B: [], X: [], M0: [], M1: [], M2: [] };
  const cells: Cell[] = [];
  const index = (i: number, j: number) => i * n + j;
  const get = (kind: Kind, i: number, j: number) => tables[kind][index(i, j)];
  const options = micro ? [0, 1] : [0];

  function paired(i: number, j: number, emit: Emit) {
    emit(m.hairpin(i, j));
    for (let k = i + 1; k <= Math.min(i + 31, j - 5); k++) {
      const low = Math.max(k + 4, j - 1 - (30 - (k - i - 1)));
      for (let l = low; l < j; l++) {
        const child = get("B", k, l);
        if (child) emit(m.inner(i, j, k, l), child);
      }
    }
    if (j - i < 11) return;
    const close = p.close + m.end(j, i, true);
    // Left of the closing end (j,i) is j-1, right is i+1.
    for (const left of options)
      for (const right of options) {
        const rest = get("M2", i + 1 + right, j - 1 - left);
        if (!rest) continue;
        const extra =
          left || right
            ? m.extra(
                true,
                [j, i],
                left && right ? "both" : left ? "left" : "right",
              )
            : 0;
        emit(close + (left + right) * p.unpaired + extra, rest);
      }
    if (!m.allowCoax(true)) return;
    // The closing end may instead consume the first or the last helix.
    for (let k = i + 5; k <= j - 6; k++) {
      const first = get("B", i + 1, k),
        rest = get("M1", k + 1, j - 1);
      if (first && rest)
        emit(
          close +
            m.end(i + 1, k, true) +
            m.extra(true, [j, i], "coax", [i + 1, k]),
          first,
          rest,
        );
      const last = get("B", k + 1, j - 1),
        prefix = get("M1", i + 1, k);
      if (last && prefix)
        emit(
          close +
            m.end(k + 1, j - 1, true) +
            m.extra(true, [k + 1, j - 1], "coax", [j, i]),
          prefix,
          last,
        );
    }
  }

  function segment(kind: Exclude<Kind, "B">, i: number, j: number, emit: Emit) {
    const cycle = kind !== "X",
      u = cycle ? p.unpaired : 0;
    const any = cycle ? "M0" : "X",
      after = kind === "M2" ? "M1" : any;
    if (i === j) {
      if (kind === any) emit(u);
      return;
    }
    const skip = get(kind, i + 1, j);
    if (skip) emit(u, skip);
    for (const left of options) {
      const k = i + left;
      for (let l = k + 4; l <= j; l++) {
        const helix = get("B", k, l);
        if (!helix) continue;
        const base = m.end(k, l, cycle);
        for (const right of options) {
          if (l + right > j) continue;
          const suffix =
            l + right < j ? get(after, l + right + 1, j) : undefined;
          if (!suffix && after === "M1") continue;
          const extra =
            left || right
              ? m.extra(
                  cycle,
                  [k, l],
                  left && right ? "both" : left ? "left" : "right",
                )
              : 0;
          emit(base + u * (left + right) + extra, helix, suffix);
        }
        if (left || !m.allowCoax(cycle)) continue;
        for (let b = l + 5; b <= j; b++) {
          const next = get("B", l + 1, b);
          if (!next) continue;
          emit(
            base +
              m.end(l + 1, b, cycle) +
              m.extra(cycle, [k, l], "coax", [l + 1, b]),
            helix,
            next,
            b < j ? get(any, b + 1, j) : undefined,
          );
        }
      }
    }
  }

  function edges(cell: Cell, emit: Emit) {
    const { kind, i, j } = cell;
    if (kind === "B" && m.ionContrast) {
      // Each pair introduces exactly one B cell, in both passes.
      const shift = m.ionContrast.perPair * 100;
      paired(i, j, (cost, a, b, c) => emit(cost + shift, a, b, c));
    } else if (kind === "B") paired(i, j, emit);
    else segment(kind, i, j, emit);
  }
  function inside(kind: Kind, i: number, j: number) {
    const cell: Cell = {
      kind,
      i,
      j,
      min: Infinity,
      log: -Infinity,
      outside: -Infinity,
      outMin: Infinity,
      from: null,
      trace: [],
    };
    edges(cell, (cost, a, b, c) => {
      const energy = cost + (a?.min ?? 0) + (b?.min ?? 0) + (c?.min ?? 0);
      if (energy < cell.min) {
        cell.min = energy;
        cell.trace = a ? (b ? (c ? [a, b, c] : [a, b]) : [a]) : [];
      }
      cell.log = add(
        cell.log,
        -cost / rt + (a?.log ?? 0) + (b?.log ?? 0) + (c?.log ?? 0),
      );
    });
    if (cell.min !== Infinity) {
      if (!Number.isFinite(cell.log))
        throw Error("Nonfinite partition function");
      tables[kind][index(i, j)] = cell;
      cells.push(cell);
    }
  }
  for (let len = 1; len <= n; len++) {
    for (let i = 0; i + len <= n; i++) {
      const j = i + len - 1;
      if (m.valid(i, j)) inside("B", i, j);
      inside("M0", i, j);
      if (len >= 5) inside("M1", i, j);
      if (len >= 10) inside("M2", i, j);
      if (j === n - 1) inside("X", i, j);
    }
  }
  const root = get("X", 0, n - 1);
  const result = Array(n).fill(".");
  function traceInto(cell: Cell, into: string[]) {
    if (cell.kind === "B") {
      into[cell.i] = "(";
      into[cell.j] = ")";
    }
    for (const child of cell.trace) traceInto(child, into);
  }
  traceInto(root, result);
  const db = result.join(""),
    mfe = root.min / 100;
  const fixed = evaluate(m, db);
  if (Math.abs(fixed.minimum - mfe) > 1e-8)
    throw Error("Traceback energy mismatch");
  // Reverse the same productions. Recompute edges to avoid storing the whole forest.
  root.outside = 0;
  const probabilities = Array.from({ length: n }, () => new Float64Array(n));
  for (let k = cells.length - 1; k >= 0; k--) {
    const cell = cells[k];
    if (cell.outside === -Infinity) continue;
    if (cell.kind === "B") {
      const prob = Math.exp(cell.outside + cell.log - root.log);
      if (!Number.isFinite(prob) || prob > 1 + 1e-8)
        throw Error("Invalid pair probability");
      probabilities[cell.i][cell.j] = probabilities[cell.j][cell.i] = Math.min(
        1,
        prob,
      );
    }
    edges(cell, (cost, a, b, c) => {
      const x = cell.outside - cost / rt;
      if (a) a.outside = add(a.outside, x + (b?.log ?? 0) + (c?.log ?? 0));
      if (b) b.outside = add(b.outside, x + (a?.log ?? 0) + (c?.log ?? 0));
      if (c) c.outside = add(c.outside, x + (a?.log ?? 0) + (b?.log ?? 0));
    });
  }
  const unpaired = probabilities.map((row) => {
    const v = 1 - row.reduce((a, b) => a + b, 0);
    if (!Number.isFinite(v) || v < -1e-8)
      throw Error("Probability normalization failed");
    return Math.max(0, v);
  });
  // The same reverse sweep as the partition function, carrying a minimum
  // instead of a sum. A cell's outMin plus its min is the energy of the best
  // structure that uses it, which is what a Zuker alternative asks for.
  root.outMin = 0;
  for (let k = cells.length - 1; k >= 0; k--) {
    const cell = cells[k];
    if (cell.outMin === Infinity) continue;
    edges(cell, (cost, a, b, c) => {
      const relax = (child?: Cell, one?: Cell, two?: Cell) => {
        if (!child) return;
        const energy = cell.outMin + cost + (one?.min ?? 0) + (two?.min ?? 0);
        if (energy < child.outMin) {
          child.outMin = energy;
          child.from = {
            parent: cell,
            siblings: [one, two].filter((x): x is Cell => !!x),
          };
        }
      };
      relax(a, b, c);
      relax(b, a, c);
      relax(c, a, b);
    });
  }

  // For every pair the structure could make, the cheapest structure making it.
  // Distinct pairs often lead to the same structure, so the list is deduplicated
  // and the minimum itself heads it.
  function alternatives(limit: number, windowKcal: number) {
    const found = new Map<string, number>([[db, mfe]]);
    const ranked = cells
      .filter((c) => c.kind === "B" && c.outMin !== Infinity)
      .map((c) => ({ cell: c, e: (c.outMin + c.min) / 100 }))
      .filter((v) => v.e <= mfe + windowKcal + 1e-9)
      .sort((x, y) => x.e - y.e);
    for (const { cell, e } of ranked) {
      if (found.size > limit) break;
      const into: string[] = Array(n).fill(".");
      traceInto(cell, into);
      for (let c: Cell = cell; c.from; c = c.from.parent) {
        for (const sibling of c.from.siblings) traceInto(sibling, into);
        // The ancestor carries a pair of its own whenever it encloses one, and
        // a stacking production has no sibling to carry it instead.
        const { parent } = c.from;
        if (parent.kind === "B") {
          into[parent.i] = "(";
          into[parent.j] = ")";
        }
      }
      const text = into.join("");
      if (found.has(text)) continue;
      // The reconstruction must carry the energy the sweep predicted for it.
      const check = evaluate(m, text).minimum;
      if (Math.abs(check - e) > 1e-8)
        throw Error("Alternative structure energy mismatch");
      found.set(text, e);
    }
    return [...found]
      .map(([text, e]) => ({ db: text, e }))
      .sort((x, y) => x.e - y.e)
      .slice(0, limit + 1);
  }

  return {
    db,
    mfe,
    alternatives,
    structureFree: fixed.free,
    ensemble: -p.rt * root.log,
    logZ: root.log,
    probabilities,
    unpaired,
  };
}
