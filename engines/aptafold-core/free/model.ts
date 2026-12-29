// Energy model on the freely licensed parameter set. Produces the same Model
// shape that fold.ts and evaluate() already consume, so the existing Zuker and
// McCaskill recursions run unchanged with no ViennaRNA tables present.
//
// The loop rules follow seqfold 0.10.2 src/core/fold.rs, the MIT reference
// implementation these tables belong to, so the numbers are used as their
// authors use them. Differences from the ViennaRNA-based model in dna.ts are
// listed in benchmarks/core/free.md.
import { mirror, type FreeTables } from "./index.ts";
import type { Term } from "../stacking.ts";
import type { End } from "../dna.ts";

export const maxLength = 100;
const watson: Record<string, string> = { A: "T", T: "A", C: "G", G: "C" };

// A fitted correction to the hairpin loop term, off by default. offset shifts
// every hairpin, steepness adds offset + steepness * R * T * ln(len / ref) so
// the length dependence can be made steeper than the tabulated series allows.
// These are NOT published values: they are fitted, and anything using them must
// say so. See benchmarks/experimental/free-melting.md.
export type HairpinShape = {
  offset: number;
  steepness: number;
  ref?: number;
};

// G-T is not Watson-Crick. SantaLucia's formalism treats it as a mismatch,
// and the stacking data for it live in the internal mismatch table, where all
// 20 combinations with a G-T pair are present. Admitting it as a pair type is
// therefore a modelling choice, not an extrapolation, except at helix ends:
// see end() and hairpin() below. Set wobble false to fold Watson-Crick only.
export type FreeOptions = {
  wobble?: boolean;
  // Keep G-T strictly inside a helix: never closing a hairpin, bulge,
  // internal loop or multiloop, and never at a helix end. The stacking data
  // reach that far and no further, so beyond it the model is bounded rather
  // than extrapolated. Switch off only to study the effect.
  wobbleInHelixOnly?: boolean;
  // Whether a base next to a helix end may stack on it. Off reproduces the
  // model as it stood before dangling ends were read at all.
  dangles?: "stacked" | "none";
};

export function freeDna(
  seq: string,
  f: FreeTables,
  shape?: HairpinShape,
  options?: FreeOptions,
) {
  const wobble = options?.wobble ?? true;
  const confine = options?.wobbleInHelixOnly ?? true;
  const dangles = options?.dangles ?? "stacked";
  if (dangles !== "stacked" && dangles !== "none")
    throw Error("Expected dangles stacked or none");
  if (!seq.length || seq.length > maxLength || /[^ACGT]/.test(seq))
    throw Error("Expected 1-" + maxLength + " DNA bases");
  if (shape) {
    if (!Number.isFinite(shape.offset) || !Number.isFinite(shape.steepness))
      throw Error("Hairpin shape needs finite offset and steepness");
    if (shape.ref !== undefined && !(shape.ref >= 3))
      throw Error("Hairpin shape reference length must be at least 3");
  }
  const n = seq.length;
  const t = f.tables;
  // Energies cross into fold.ts in hundredths of a kcal/mol, as integers.
  const cents = (kcal: number) => Math.round(kcal * 100);

  const get = (name: keyof typeof t, k: string) => {
    const table = t[name] as Record<string, number>;
    const other = mirror(k);
    return table[k] ?? (other === undefined ? undefined : table[other]);
  };
  const need = (name: keyof typeof t, k: string) => {
    const v = get(name, k);
    if (v === undefined) throw Error("No " + name + " for " + k);
    return v;
  };
  const quad = (a: number, b: number, c: number, d: number) =>
    seq[a] + seq[b] + "/" + seq[c] + seq[d];

  // Direct lookup, never mirrored. In the mismatch tables the first pair is
  // the closing pair of the helix and the second is the unpaired mismatch, so
  // the two roles are not interchangeable: mirroring "GA/TT" lands on "TT/AG",
  // which describes a Watson-Crick closing pair carrying a G-T mismatch, a
  // different measurement. Mirroring stays valid in stack(), where both pairs
  // sit inside the helix and the stack reads the same from either strand.
  const exact = (name: keyof typeof t, k: string) =>
    (t[name] as Record<string, number>)[k];

  // Terminal mismatch stabilisation. Absent for every G-T closing pair: the
  // published table covers Watson-Crick closing pairs only. No contribution is
  // assigned rather than borrowing a value measured for something else.
  const terminal = (a: number, b: number, c: number, d: number) =>
    exact("terminalMismatch", quad(a, b, c, d)) ?? 0;

  // A mismatch stacked on a closing pair. Never falls back to the canonical
  // table: two bases that would pair are still unpaired inside a loop, so they
  // earn no stacking. seqfold's 1x1 branch reaches the canonical value through
  // stack_e and skips the mismatched bases entirely, which makes a fabricated
  // 1x1 loop cheaper than a continuous helix. Not followed here.
  const mismatch = (a: number, b: number, c: number, d: number) =>
    exact("internalMismatch", quad(a, b, c, d)) ?? 0;

  const canPair = (a: string, b: string) =>
    watson[a] === b || (wobble && ((a === "G" && b === "T") || (a === "T" && b === "G")));
  const valid = (i: number, j: number) => j - i >= 4 && canPair(seq[i], seq[j]);
  // A G-T pair with nothing measured for it in this position. Returning an
  // infinite cost removes the structure from both the recursion and the
  // evaluator, so the two stay in step and the enumeration check still holds.
  const isWobble = (i: number, j: number) =>
    confine && seq[i] !== watson[seq[j]];
  const barred = Number.POSITIVE_INFINITY;

  // A stack resolves through the nearest-neighbour table, falling back to the
  // internal mismatch table when one of the two pairs is not Watson-Crick.
  const stack = (a: number, b: number, c: number, d: number) => {
    const k = quad(a, b, c, d);
    const v = get("stack", k) ?? get("internalMismatch", k);
    if (v === undefined) throw Error("No stack or mismatch for " + k);
    return v;
  };

  // Jacobson-Stockmayer extrapolation above the tabulated length of 30.
  const jacobson = (name: keyof typeof t, len: number) => {
    const base = need(name, "30");
    return base + 2.44 * 1.9872e-3 * f.kelvin * Math.log(len / 30);
  };
  const loop = (name: keyof typeof t, len: number) =>
    len <= 30 ? need(name, String(len)) : jacobson(name, len);

  function hairpin(i: number, j: number) {
    if (isWobble(i, j)) return barred;
    const len = j - i - 1;
    if (len < 3) return Infinity;
    let g = loop("hairpinLoop", len);
    if (shape)
      g +=
        shape.offset +
        shape.steepness *
          1.9872e-3 *
          f.kelvin *
          Math.log(len / (shape.ref ?? 3));
    const special = get("specialHairpin", seq.slice(i, j + 1));
    if (special !== undefined) g += special;
    if (len > 3) g += terminal(i, i + 1, j, j - 1);
    // Hardcoded upstream, not a tabulated value. See free.md.
    else if (seq[i] === "A" || seq[j] === "A") g += t.constants.closingA;
    return cents(g);
  }

  function inner(i: number, j: number, k: number, l: number) {
    const left = k - i - 1,
      right = j - l - 1;
    if (left === 0 && right === 0) return cents(stack(i, k, j, l));
    // Past this line the pair bounds a bulge or an internal loop, so a wobble
    // would sit at a helix end.
    if (isWobble(i, j) || isWobble(k, l)) return barred;
    if (left === 0 || right === 0) {
      const len = Math.max(left, right);
      let g = loop("bulgeLoop", len);
      if (len === 1) g += stack(i, k, j, l);
      if ([i, k, j, l].some((x) => seq[x] === "A")) g += t.constants.closingA;
      return cents(g);
    }
    if (left === 1 && right === 1)
      // The single mismatched pair (i+1, j-1) stacked on each closing pair.
      return cents(mismatch(i, i + 1, j, j - 1) + mismatch(k - 1, k, l + 1, l));
    return cents(
      loop("internalLoop", left + right) +
        t.constants.asymmetry * Math.abs(left - right) +
        terminal(i, i + 1, j, j - 1) +
        terminal(k - 1, k, l + 1, l),
    );
  }

  // Terminal penalty on every helix end that is not G-C, plus the per-branch
  // cost of a multibranch loop. SantaLucia measured the penalty for a terminal
  // A-T; charging the same amount for a terminal G-T is an extension, taken
  // because leaving a wobble end free would make it costless, and it matches
  // the terminal non-GC convention ViennaRNA uses. Flagged, not measured.
  function end(i: number, j: number, cyclic: boolean) {
    // Every branch of a multiloop or of the exterior loop is a helix end. The
    // pair arrives oriented so that i - 1 and j + 1 both face the loop: a
    // branch is passed as (5', 3') and a closing pair reversed.
    if (isWobble(i, j)) return barred;
    const gc =
      (seq[i] === "G" && seq[j] === "C") || (seq[i] === "C" && seq[j] === "G");
    const penalty = gc ? 0 : need("init", "init_A/T");
    return cents(penalty) + (cyclic ? cents(t.multibranch.branch) : 0);
  }

  // A base at a helix end, stacked on it rather than merely unpaired. The
  // recursions offer this as a state of the loop: the base is consumed by one
  // helix and by one only, so a dangle is credited exactly where an unpaired
  // base sits, and a junction packed tight against its helices gets none. That
  // is the measured geometry, and it is why these do not simply hang off
  // end(), which cannot see whether the neighbour is free.
  //
  // One base on one strand is a dangling end, which Bommarito et al. measured.
  // One on each strand is a terminal mismatch, which is what that table was
  // measured on; the hairpin and internal loops use the same table for the
  // mirror geometry, with the two unpaired bases inside the loop instead.
  // Nothing is ever charged: a base that would destabilise need not stack.
  function extra(cyclic: boolean, e: End, term: Term, next?: End): number {
    void cyclic;
    if (term === "coax" || next)
      throw Error("No coaxial stacking on the free set");
    const [i, j] = e;
    // Read with the closing pair first, which is column one in both tables.
    const key =
      term === "both"
        ? quad(j, j + 1, i, i - 1)
        : term === "left"
          ? seq[i - 1] + seq[i] + "/." + seq[j]
          : "." + seq[i] + "/" + seq[j + 1] + seq[j];
    const table = term === "both" ? "terminalMismatch" : "danglingEnd";
    return cents(Math.min(0, exact(table, key) ?? 0));
  }

  return {
    seq,
    n,
    shape: shape ?? null,
    wobble,
    wobbleInHelixOnly: confine,
    dangles,
    p: {
      rt: f.rt,
      tempC: f.tempC,
      saltM: f.monovalentM,
      // close + branch * branches + unpaired * bases. The upstream `tight`
      // case for zero unpaired bases is dropped: it is not linear in the loop
      // contents and the recursions in fold.ts assume linearity.
      close: cents(t.multibranch.close),
      unpaired: cents(t.multibranch.unpaired),
      branch: cents(t.multibranch.branch),
    },
    valid,
    hairpin,
    inner,
    end,
    extra,
    allowCoax: () => false,
    micro: dangles !== "none",
    ionContrast: null as null | { monoM: number; mgM: number; perPair: number },
  };
}

export type FreeModel = ReturnType<typeof freeDna>;

// Monovalent and magnesium handling, as a shift per base pair on the 1 M NaCl
// reference the set is reported at. This is the relation given by Fornace et
// al. supplement S1.2 over the SantaLucia 1998 salt coefficient, and it is the
// whole of the published mixed-ion treatment: no free-versus-total magnesium,
// no site binding, no effect on junction geometry.
export function freeSalt(model: FreeModel, monoM: number, mgM: number) {
  if (model.ionContrast) throw Error("Ion model already applied");
  if (
    !Number.isFinite(monoM) ||
    !Number.isFinite(mgM) ||
    monoM < 0.05 ||
    monoM > 1 ||
    mgM < 0 ||
    mgM > 0.2
  )
    throw Error("Expected 0.05-1 M monovalent and 0-0.2 M magnesium");
  const perPair =
    (-0.114 * Math.log(monoM + 3.3 * Math.sqrt(mgM)) * (model.p.tempC + 273.15)) /
    310.15;
  return { ...model, ionContrast: { monoM, mgM, perPair } };
}
