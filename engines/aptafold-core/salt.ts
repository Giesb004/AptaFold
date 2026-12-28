// Monovalent research model (Yao et al. 2023, ViennaRNA 2.8.0 conventions).
// Lengths in angstrom, energies in hundredths of kcal/mol.
export type Salt = 0.05 | 0.1 | 0.147 | 0.15 | 1 | 1.021;

// Integral representations of K0(x) and E1(x) after t = exp(u) for E1.
// On the supported grid x >= 0.48. Both tails beyond u=6 are negligible.
function integral(x: number, kernel: (u: number) => number) {
  let sum = 0;
  const steps = 512,
    h = 6 / steps;
  for (let i = 0; i <= steps; i++) {
    const weight = i === 0 || i === steps ? 1 : i % 2 ? 4 : 2;
    sum += weight * Math.exp(-x * kernel(i * h));
  }
  return (sum * h) / 3;
}
const nearest = (x: number) => Math.sign(x) * Math.round(Math.abs(x)) || 0;
export function monovalent(tempC: number, saltM: Salt) {
  if (
    saltM === 0.1
      ? !Number.isInteger(tempC) || tempC < 20 || tempC > 80
      : ![25, 37].includes(tempC) ||
        ![0.05, 0.147, 0.15, 1, 1.021].includes(saltM)
  )
    throw Error("Unsupported conditions");
  const T = tempC + 273.15,
    rt = 0.198717 * T;
  const epsilon =
    5321 / T + 233.76 + T * (-0.9297 + T * (0.001417 - 0.0000008292 * T));
  const bj = 167100.052 / (T * epsilon);
  const screening = (mol: number) => Math.sqrt(bj * mol) / 8.1284;
  const ref = screening(1.021),
    cur = screening(saltM);
  const factor = (length: number) =>
    (rt * bj * length) / Math.max(length, bj) ** 2;
  const rise = Math.fround(3.4),
    backbone = Math.fround(6.76);
  const stack = nearest(
    2 *
      factor(rise) *
      (integral(20 * cur, Math.cosh) - integral(20 * ref, Math.cosh)),
  );
  function loopKernel(x: number) {
    const u = x / (2 * Math.PI);
    const small = (4 * u ** 4) / 9 - (Math.PI * u ** 3) / 3 + 2 * u * u - x / 2;
    const large = -Math.log(u) - 1.96351;
    // Terms independent of salt cancel in the difference.
    return (
      Math.log(x) +
      large +
      (small - large) / (1 + u ** 6) -
      Math.expm1(-x) / x +
      integral(x, Math.exp)
    );
  }
  const raw = Array.from({ length: 101 }, (_, n) => {
    if (!n) return 0;
    const length = n * backbone;
    return (
      n *
      factor(backbone) *
      (loopKernel(cur * length) - loopKernel(ref * length))
    );
  });
  // Least-squares linearization over 6..24 backbone links.
  let mean = 0,
    slope = 0,
    variance = 0;
  for (let n = 6; n <= 24; n++) {
    mean += raw[n] / 19;
    slope += (n - 15) * raw[n];
    variance += (n - 15) ** 2;
  }
  slope /= variance;
  return {
    stack,
    loop: raw.map(nearest),
    slope: nearest(slope),
    intercept: nearest(mean - 15 * slope),
  };
}
