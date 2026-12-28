// Research only. Energies are dimensionless G/(RT), all at one temperature.
import { parsePairs } from "../shared/index.ts";

type Pair = readonly [number, number];
export type Junction = {
  cyclic: boolean;
  ends: readonly Pair[];
  gaps: readonly number[];
};
export type Term = "left" | "right" | "both" | "coax";
export type Score = (loop: Junction, index: number, term: Term) => number;

function finite(x: number) {
  if (!Number.isFinite(x)) throw RangeError("Expected finite reduced energy");
  return x;
}

// One-based pairs in strand order. The closing end faces into the loop.
export function junctions(db: string): Junction[] {
  if (!db.length) throw Error("Empty structure");
  const children = new Map<number, Pair[]>();
  const parents = [0];
  const pairs = new Map(parsePairs(db, db.length));
  for (let i = 1; i <= db.length; i++) {
    if (db[i - 1] === ")") parents.pop();
    if (db[i - 1] !== "(") continue;
    const parent = parents[parents.length - 1];
    if (!children.has(parent)) children.set(parent, []);
    children.get(parent)!.push([i, pairs.get(i)!]);
    parents.push(i);
  }
  if (!children.has(0)) return [{ cyclic: false, ends: [], gaps: [db.length] }];
  const result: Junction[] = [];
  for (const [i, branches] of children) {
    if (i && branches.length < 2) continue;
    const j = i ? pairs.get(i)! : db.length + 1;
    const gaps = branches.map(
      ([start], k) => start - (k ? branches[k - 1][1] : i) - 1,
    );
    gaps.push(j - branches[branches.length - 1][1] - 1);
    // For a cycle, gap k follows end k. For a path, gap k precedes end k.
    const ends: Pair[] = i ? [[j, i], ...branches] : branches;
    result.push({ cyclic: !!i, ends, gaps });
  }
  return result;
}

// Sum of Boltzmann weights relative to the minimum, kept in log space.
type Sum = { count: bigint; min: number; relative: number };
const unit: Sum = { count: 1n, min: 0, relative: 0 };
function merge(a: Sum | undefined, b: Sum): Sum {
  if (!a) return b;
  const min = Math.min(a.min, b.min);
  const x = a.relative - (a.min - min),
    y = b.relative - (b.min - min);
  return {
    count: a.count + b.count,
    min,
    relative: Math.max(x, y) + Math.log1p(Math.exp(-Math.abs(x - y))),
  };
}
function summary(s: Sum) {
  const free = finite(s.min - s.relative);
  return {
    logRelative: s.relative,
    states: s.count,
    minimum: s.min,
    free,
    logZ: -free,
  };
}

type Choice = Term | "none" | "incoming";
function fits(a: Choice, b: Choice, gap: number) {
  if (a === "coax" || b === "incoming") return a === "coax" && b === "incoming";
  return !(
    gap === 1 &&
    (a === "right" || a === "both") &&
    (b === "left" || b === "both")
  );
}

// Transfer over helix ends. A coaxial edge is charged only at its source.
export function stacking(loop: Junction, score: Score, allowCoax = true) {
  return transfer(loop, score, allowCoax);
}

// Conditional on this junction. Force one edge at a time to avoid subtracting
// almost equal partition functions for low-probability contacts.
export function contactProfile(loop: Junction, score: Score) {
  const full = stacking(loop, score);
  const none = stacking(loop, score, false);
  const probability = (logZ: number) => {
    const delta = logZ - full.logZ;
    if (!Number.isFinite(delta) || delta > 1e-9)
      throw Error("Invalid contact partition");
    return Math.exp(Math.min(0, delta));
  };
  const contacts = loop.ends.flatMap((end, i) => {
    const next = (i + 1) % loop.ends.length;
    if ((!loop.cyclic && !next) || loop.gaps[i + Number(!loop.cyclic)] !== 0)
      return [];
    const forced = transfer(loop, score, true, i);
    return [
      {
        end,
        next: loop.ends[next],
        ...forced,
        probability: probability(forced.logZ),
      },
    ];
  });
  return { full, none, noCoaxProbability: probability(none.logZ), contacts };
}

function transfer(
  loop: Junction,
  score: Score,
  allowCoax: boolean,
  forced?: number,
) {
  const { cyclic, ends, gaps } = loop,
    n = ends.length;
  if (
    (cyclic && n < 3) ||
    gaps.length !== n + (cyclic ? 0 : 1) ||
    !gaps.every((x) => Number.isSafeInteger(x) && x >= 0)
  )
    throw Error("Invalid junction");
  if (!n) return summary(unit);
  const options = ends.map((_, i) => {
    const l = cyclic ? gaps[(i + n - 1) % n] : gaps[i],
      r = gaps[cyclic ? i : i + 1];
    const states = new Map<Choice, number>([["none", 0]]);
    if (l) states.set("left", finite(score(loop, i, "left")));
    if (r) states.set("right", finite(score(loop, i, "right")));
    if (l && r) states.set("both", finite(score(loop, i, "both")));
    if (allowCoax && !r && (cyclic || i < n - 1))
      states.set("coax", finite(score(loop, i, "coax")));
    if (allowCoax && !l && (cyclic || i > 0)) states.set("incoming", 0);
    if (i === forced)
      return new Map<Choice, number>([["coax", states.get("coax")!]]);
    return states;
  });
  let total: Sum | undefined;
  for (const [first, cost] of options[0]) {
    let current = new Map<Choice, Sum>([[first, { ...unit, min: cost }]]);
    for (let i = 1; i < n; i++) {
      const next = new Map<Choice, Sum>();
      for (const [a, s] of current)
        for (const [b, e] of options[i]) {
          if (fits(a, b, gaps[cyclic ? i - 1 : i]))
            next.set(b, merge(next.get(b), { ...s, min: finite(s.min + e) }));
        }
      current = next;
    }
    for (const [last, s] of current)
      if (!cyclic || fits(last, first, gaps[n - 1])) total = merge(total, s);
  }
  return summary(total!);
}

export function structure(db: string, baseline: number, score: Score) {
  let sum = { ...unit, min: finite(baseline) };
  for (const loop of junctions(db)) {
    const s = stacking(loop, score);
    sum = {
      count: sum.count * s.states,
      min: finite(sum.min + s.minimum),
      relative: sum.relative + s.logRelative,
    };
  }
  return summary(sum);
}

// Conditional on the supplied unique pair sets. No folding or candidate search.
export function ensemble(
  candidates: readonly { db: string; baseline: number }[],
  score: Score,
) {
  if (!candidates.length) throw Error("Empty ensemble");
  const seen = new Set<string>();
  let total: Sum | undefined;
  const rows = candidates.map(({ db, baseline }) => {
    if (seen.has(db) || db.length !== candidates[0].db.length)
      throw Error("Duplicate or incompatible structure");
    seen.add(db);
    const s = structure(db, baseline, score);
    total = merge(total, {
      count: s.states,
      min: s.minimum,
      relative: s.logRelative,
    });
    return { db, ...s };
  });
  const result = summary(total!);
  const pairs = new Map<string, number>();
  const structures = rows.map((row) => {
    const probability = Math.exp(
      row.logRelative - result.logRelative - (row.minimum - result.minimum),
    );
    for (const [i, j] of parsePairs(row.db, row.db.length)) {
      const key = i + "," + j;
      pairs.set(key, (pairs.get(key) ?? 0) + probability);
    }
    return { ...row, probability };
  });
  return { ...result, structures, pairs };
}
