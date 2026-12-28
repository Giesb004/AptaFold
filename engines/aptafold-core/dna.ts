// Fixed-condition research model. No table data are distributed here.
import { monovalent, type Salt } from "./salt.ts";
import { junctions, stacking } from "./stacking.ts";
import type { Term } from "./stacking.ts";
import { parsePairs } from "../shared/index.ts";

export const parameterHash =
  "9031bd67d4f40e72e8b8bd8e6b973dc18bf100e8d9faf14e42ab7c814ad92103";
export type End = readonly [number, number];
// Indices in this module are zero-based. Return incremental energies in kcal/mol.
export type Interaction = (
  cyclic: boolean,
  end: End,
  kind: Term,
  next?: End,
) => number;
export const maxLength = 100;
const alphabet = ["CG", "GC", "GT", "TG", "AT", "TA"];

export async function parameters(
  bytes: Uint8Array,
  tempC: number,
  saltM: Salt,
) {
  const copy = new Uint8Array(bytes);
  const hash = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", copy)),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
  if (hash !== parameterHash)
    throw Error("Expected ViennaRNA 2.8.0 dna_mathews2004.par");
  const salt = monovalent(tempC, saltM);
  const file = new TextDecoder().decode(copy);
  function section(name: string, n: number) {
    const data = file
      .split("# " + name + "\n")[1]
      .split("#")[0]
      .replace(/\/\*.*?\*\//gs, "")
      .trim()
      .split(/\s+/)
      .map((x) => (x === "INF" ? Infinity : Number(x)));
    if (data.length !== n || data.some(Number.isNaN)) throw Error(name);
    return data;
  }
  const kelvin = tempC + 273.15,
    ratio = kelvin / 310.15;
  const scale = (g: number, h: number) =>
    g === Infinity ? Infinity : Math.trunc(h - (h - g) * ratio);
  function table(name: string, n: number) {
    const h = section(name + "_enthalpies", n);
    return section(name, n).map((g, i) => scale(g, h[i]));
  }
  const [u, uh, c, ch, b, bh] = section("ML_params", 6);
  const [asym, ah, cap] = section("NINIO", 3);
  const [, , weak, wh] = section("Misc", 4);
  return {
    hash,
    tempC,
    saltM,
    rt: 0.00198717 * kelvin,
    salt,
    unpaired: scale(u, uh) + salt.slope,
    close: scale(c, ch) + salt.intercept + salt.slope,
    branch: scale(b, bh) + salt.slope,
    asym: scale(asym, ah),
    cap,
    weak: scale(weak, wh),
    long: 107.856 * ratio,
    stack: table("stack", 49),
    hp: table("hairpin", 31),
    bulge: table("bulge", 31),
    internal: table("internal", 31),
    h: table("mismatch_hairpin", 175),
    generic: table("mismatch_internal", 175),
    one: table("mismatch_internal_1n", 175),
    two: table("mismatch_internal_23", 175),
    i11: table("int11", 49 * 25),
    i21: table("int21", 49 * 125),
    i22: table("int22", 36 * 256),
    ml: table("mismatch_multi", 175),
    ext: table("mismatch_exterior", 175),
    d5: table("dangle5", 35),
    d3: table("dangle3", 35),
  };
}
export type Tables = Awaited<ReturnType<typeof parameters>>;

export function dna(
  seq: string,
  p: Tables,
  interaction?: Interaction | "exclusive" | "junction-proxy",
) {
  if (
    interaction !== undefined &&
    typeof interaction !== "function" &&
    interaction !== "exclusive" &&
    interaction !== "junction-proxy"
  )
    throw Error("Unknown stacking model");
  const allowCoax = (cyclic: boolean) =>
    typeof interaction === "function" ||
    (cyclic && interaction === "junction-proxy");
  if (!seq.length || seq.length > maxLength || /[^ACGT]/.test(seq))
    throw Error("Expected 1–100 DNA bases");
  const n = seq.length;
  const bases = Array.from(seq, (c) => "NACGT".indexOf(c));
  const types = Array.from(seq, (a) =>
    Array.from(seq, (b) => alphabet.indexOf(a + b)),
  );
  const valid = (i: number, j: number) => j - i >= 4 && types[i][j] >= 0;
  const penalty = (t: number) => (t >= 2 ? p.weak : 0);
  const mm = (table: number[], t: number, a: number, b: number) =>
    table[25 * t + 5 * bases[a] + bases[b]];
  const size = (table: number[], k: number) =>
    k <= 30 ? table[k] : table[30] + Math.trunc(p.long * Math.log(k / 30));
  function hairpin(i: number, j: number) {
    const k = j - i - 1,
      t = types[i][j];
    return (
      p.salt.loop[k + 1] +
      size(p.hp, k) +
      (k === 3 ? penalty(t) : mm(p.h, t, i + 1, j - 1))
    );
  }
  function inner(i: number, j: number, k: number, l: number) {
    const count = k - i + j - l;
    if (count > 32) throw Error("Internal loop exceeds 30 bases");
    return (
      (count === 2 ? p.salt.stack : p.salt.loop[count]) + innerBase(i, j, k, l)
    );
  }
  function innerBase(i: number, j: number, k: number, l: number) {
    const a = k - i - 1,
      b = j - l - 1,
      s = a + b,
      t = types[i][j],
      v = types[l][k],
      z = 7 * t + v;
    if (!s) return p.stack[z];
    if (!a || !b)
      return p.bulge[s] + (s === 1 ? p.stack[z] : penalty(t) + penalty(v));
    const x = bases[i + 1],
      y = bases[j - 1],
      w = bases[k - 1],
      q = bases[l + 1];
    if (s === 2) return p.i11[z * 25 + x * 5 + y];
    if (s === 3)
      return a === 1
        ? p.i21[z * 125 + x * 25 + q * 5 + y]
        : p.i21[(7 * v + t) * 125 + q * 25 + x * 5 + w];
    if (a === 2 && b === 2)
      return p.i22[
        (6 * t + v) * 256 + (x - 1) * 64 + (w - 1) * 16 + (q - 1) * 4 + y - 1
      ];
    const table = Math.min(a, b) === 1 ? p.one : s === 5 ? p.two : p.generic;
    return (
      p.internal[s] +
      Math.min(p.cap, p.asym * Math.abs(a - b)) +
      mm(table, t, i + 1, j - 1) +
      mm(table, v, l + 1, k - 1)
    );
  }
  // For a closing pair i > j, the neighbors face into the junction.
  function end(i: number, j: number, cyclic: boolean) {
    const t = types[i][j],
      base = penalty(t) + (cyclic ? p.branch : 0);
    if (interaction) return base;
    if (i && j + 1 < n)
      return base + Math.min(0, mm(cyclic ? p.ml : p.ext, t, i - 1, j + 1));
    if (i) return base + Math.min(0, p.d5[t * 5 + bases[i - 1]]);
    if (j + 1 < n) return base + Math.min(0, p.d3[t * 5 + bases[j + 1]]);
    return base;
  }
  function extra(cyclic: boolean, e: End, term: Term, next?: End) {
    if (!interaction) throw Error("No microstate model supplied");
    let value: number;
    if (typeof interaction === "function")
      value = interaction(cyclic, e, term, next) * 100;
    else {
      const [i, j] = e,
        t = types[i][j];
      if (term === "coax") {
        if (!next || !allowCoax(cyclic))
          throw Error("Excluded coaxial contact");
        // Diagnostic duplex approximation. Both ends face away from the junction.
        // Put the closing pair first for either neighbor, matching the d3 convention.
        const [k, l] = next,
          a = types[j][i],
          b = types[l][k];
        value =
          p.stack[k > l ? 7 * b + a : 7 * a + b] -
          penalty(t) -
          penalty(types[k][l]);
      } else if (term === "both")
        value = mm(cyclic ? p.ml : p.ext, t, i - 1, j + 1);
      else if (term === "left") value = p.d5[t * 5 + bases[i - 1]];
      else value = p.d3[t * 5 + bases[j + 1]];
    }
    if (!Number.isFinite(value)) throw Error("Missing interaction energy");
    return value;
  }
  return {
    seq,
    p,
    n,
    valid,
    hairpin,
    inner,
    end,
    extra,
    allowCoax,
    micro: !!interaction,
    ionContrast: null as null | { monoM: number; mgM: number; perPair: number },
  };
}
// The contract that the recursions in fold.ts and evaluate() actually consume.
// Stating it structurally lets a second parameter set drive the same code:
// dna() supplies far more on `p`, and a narrower model such as the freely
// licensed DNA set supplies only what is listed here.
export type Model = {
  seq: string;
  n: number;
  p: { rt: number; close: number; unpaired: number; branch: number };
  valid: (i: number, j: number) => boolean;
  hairpin: (i: number, j: number) => number;
  inner: (i: number, j: number, k: number, l: number) => number;
  end: (i: number, j: number, cyclic: boolean) => number;
  extra: (cyclic: boolean, e: End, term: Term, next?: End) => number;
  allowCoax: (cyclic: boolean) => boolean;
  micro: boolean;
  ionContrast: null | { perPair: number };
};
export type ViennaModel = ReturnType<typeof dna>;

// Historical sensitivity analysis only. Fornace et al. (2020), SI S5–S8.
// Always contrast against the same 1 M reference, never a salt-adjusted fold.
export function pairContrast(
  model: ViennaModel,
  monoM: number,
  mgM: number,
): ViennaModel {
  if (model.p.saltM !== 1 || model.ionContrast)
    throw Error("Requires unmodified 1 M reference");
  if (
    !Number.isFinite(monoM) ||
    !Number.isFinite(mgM) ||
    monoM < 0.05 ||
    monoM > 1 ||
    mgM < 0 ||
    mgM > 0.2
  )
    throw Error("Unsupported ion contrast");
  const perPair =
    (-0.114 *
      Math.log(monoM + 3.3 * Math.sqrt(mgM)) *
      (model.p.tempC + 273.15)) /
    310.15;
  return { ...model, ionContrast: { monoM, mgM, perPair } };
}

// Fixed structure traversal, separate from the search grammar.
export function evaluate(m: Model, db: string) {
  if (db.length !== m.n) throw Error("Length mismatch");
  const children = new Map<number, End[]>();
  const parent = [-1],
    mates = new Map(parsePairs(db, m.n));
  for (let i = 0; i < db.length; i++) {
    if (db[i] === ")") parent.pop();
    if (db[i] !== "(") continue;
    const j = mates.get(i + 1)! - 1;
    if (!m.valid(i, j)) throw Error("Noncanonical pair or short hairpin");
    const root = parent[parent.length - 1];
    if (!children.has(root)) children.set(root, []);
    children.get(root)!.push([i, j]);
    parent.push(i);
  }
  const terms = {
    hairpin: 0,
    stack: 0,
    bulge: 0,
    internal: 0,
    multi: 0,
    exterior: 0,
    ionContrast: (m.ionContrast?.perPair ?? 0) * 100 * mates.size,
  };
  for (const [x, y] of mates) {
    const i = x - 1,
      j = y - 1,
      inside = children.get(i) ?? [];
    if (!inside.length) terms.hairpin += m.hairpin(i, j);
    if (inside.length === 1) {
      const [k, l] = inside[0],
        left = k - i - 1,
        right = j - l - 1;
      terms[left && right ? "internal" : left || right ? "bulge" : "stack"] +=
        m.inner(i, j, k, l);
    }
  }
  let states = 1n,
    minimum = 0,
    free = 0;
  for (const loop of junctions(db)) {
    const { cyclic, ends, gaps } = loop;
    let cost = cyclic
      ? m.p.close + m.p.unpaired * gaps.reduce((a, b) => a + b, 0)
      : 0;
    for (const [i, j] of ends) cost += m.end(i - 1, j - 1, cyclic);
    terms[cyclic ? "multi" : "exterior"] += cost;
    if (m.micro) {
      const oriented = ends.map(([a, b]): End => [a - 1, b - 1]);
      const s = stacking(
        loop,
        (_, i, kind) =>
          m.extra(
            cyclic,
            oriented[i],
            kind,
            kind === "coax" ? oriented[(i + 1) % ends.length] : undefined,
          ) /
          (100 * m.p.rt),
        m.allowCoax(cyclic),
      );
      states *= s.states;
      minimum += s.minimum * m.p.rt;
      free += s.free * m.p.rt;
    }
  }
  const baseline = Object.values(terms).reduce((a, b) => a + b, 0) / 100;
  return {
    termsCenti: terms,
    states,
    baseline,
    minimum: baseline + minimum,
    free: baseline + free,
  };
}
