// Freely licensed DNA parameter set. Unlike dna.ts this module ships its own
// tables: every number is redistributable under MIT or BSD-3 terms. See the
// provenance block in dna-santalucia.json and docs/licensing.md. The set is
// NOT Mathews 2004 and NOT NUPACK dna04; it is coarser than both.
export type Pair = readonly [number, number]; // [dH kcal/mol, dS cal/(mol K)]
export type FreeSet = {
  format: string;
  reference: { monovalentM: number; temperatureC: number };
  tables: {
    stack: Record<string, Pair>;
    init: Record<string, Pair>;
    internalMismatch: Record<string, Pair>;
    terminalMismatch: Record<string, Pair>;
    danglingEnd: Record<string, Pair>;
    hairpinLoop: Record<string, Pair>;
    bulgeLoop: Record<string, Pair>;
    internalLoop: Record<string, Pair>;
    multibranch: { close: number; branch: number; unpaired: number; tight: number };
    specialHairpin: Record<string, Pair>;
    constants: { closingA: number; asymmetry: number };
  };
};

const format = "aptafold-free-dna-1";
const steps = [
  "AA/TT", "AT/TA", "TA/AT", "CA/GT", "GT/CA",
  "CT/GA", "GA/CT", "CG/GC", "GC/CG", "GG/CC",
] as const;
const loops = ["hairpinLoop", "bulgeLoop", "internalLoop"] as const;

// A duplex key "XY/ZW" denotes the same stack as "WZ/YX". The shipped tables
// keep one orientation only, so every lookup tries both.
export function mirror(key: string) {
  const [top, bottom] = key.split("/");
  if (top?.length !== 2 || bottom?.length !== 2) return undefined;
  return bottom[1] + bottom[0] + "/" + top[1] + top[0];
}

export function validate(set: FreeSet) {
  if (set.format !== format) throw Error("Expected " + format);
  const t = set.tables;
  for (const key of steps)
    if (!(key in t.stack)) throw Error("Missing stack " + key);
  if (Object.keys(t.stack).length !== steps.length) throw Error("stack size");
  for (const name of loops) {
    const table = t[name];
    for (let k = 1; k <= 30; k++)
      if (!(String(k) in table)) throw Error(name + " length " + k);
    if (Object.keys(table).length !== 30) throw Error(name + " size");
  }
  for (const key of ["close", "branch", "unpaired", "tight"] as const)
    if (!Number.isFinite(t.multibranch[key]))
      throw Error("multibranch " + key);
  for (const key of ["closingA", "asymmetry"] as const)
    if (!Number.isFinite(t.constants[key])) throw Error("constants " + key);
  for (const [name, table] of Object.entries(t))
    if (name !== "multibranch" && name !== "constants")
      for (const [key, value] of Object.entries(table as Record<string, Pair>)) {
        if (!Array.isArray(value) || value.length !== 2)
          throw Error(name + " " + key + " is not [dH, dS]");
        if (!value.every(Number.isFinite))
          throw Error(name + " " + key + " is not finite");
        const other = mirror(key);
        if (other && other !== key && other in (table as object))
          throw Error(name + " keeps both " + key + " and " + other);
      }
  return set;
}

// dG(T) = dH - T dS / 1000, with dH and dS held constant. Outside the measured
// range this is an extrapolation: no heat-capacity term is applied.
export function at(set: FreeSet, tempC: number) {
  if (!Number.isFinite(tempC) || tempC < 0 || tempC > 100)
    throw Error("Expected 0-100 C");
  const kelvin = tempC + 273.15;
  const convert = (table: Record<string, Pair>) =>
    Object.fromEntries(
      Object.entries(table).map(([k, [h, s]]) => [k, h - (kelvin * s) / 1000]),
    );
  const t = set.tables;
  const tables = {
    stack: convert(t.stack),
    init: convert(t.init),
    internalMismatch: convert(t.internalMismatch),
    terminalMismatch: convert(t.terminalMismatch),
    danglingEnd: convert(t.danglingEnd),
    hairpinLoop: convert(t.hairpinLoop),
    bulgeLoop: convert(t.bulgeLoop),
    internalLoop: convert(t.internalLoop),
    specialHairpin: convert(t.specialHairpin),
    // Plain kcal/mol upstream, with no enthalpy, so these do not move with
    // temperature. Passed through unchanged rather than silently scaled.
    constants: { ...t.constants },
    multibranch: { ...t.multibranch },
  };
  const look = (name: keyof typeof tables, key: string) => {
    const table = tables[name] as Record<string, number>;
    const other = mirror(key);
    const value = table[key] ?? (other === undefined ? undefined : table[other]);
    if (value === undefined) throw Error("No " + name + " for " + key);
    return value;
  };
  return {
    tempC,
    kelvin,
    rt: 0.00198717 * kelvin,
    monovalentM: set.reference.monovalentM,
    tables,
    look,
    // The multibranch term carries no enthalpy upstream, so it does not move
    // with temperature. Callers that need a temperature-dependent junction
    // must supply their own term instead of this one.
    multibranch: { ...t.multibranch, temperatureDependent: false },
  };
}

export type FreeTables = ReturnType<typeof at>;

export async function load(bytes: Uint8Array, tempC: number) {
  const set = JSON.parse(new TextDecoder().decode(bytes)) as FreeSet;
  return at(validate(set), tempC);
}
