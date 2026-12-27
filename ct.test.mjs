import { parseCT } from "./ct.ts";
import assert from "node:assert/strict";
export function fixture(seq, partners, title = "example") {
  return (
    [
      seq.length + " " + title,
      ...[...seq].map((c, i) =>
        [
          i + 1,
          c,
          i,
          i === seq.length - 1 ? 0 : i + 2,
          partners[i],
          i + 1,
          0,
          0,
        ].join(" "),
      ),
    ].join("\r\n") + "\r\n"
  );
}
const hairpin = fixture(
  "GGGAAACCC",
  [9, 8, 7, 0, 0, 0, 3, 2, 1],
  "ENERGY = -1.20 test fixture",
);
assert.equal(parseCT(hairpin).structures[0].db, "(((...)))");
assert.equal(parseCT(hairpin).structures[0].e, -1.2);
assert.throws(() => parseCT(fixture("ACGT", [3, 4, 1, 2])), /Crossing/);
assert.throws(() => parseCT(fixture("ACGU", [4, 0, 0, 0])), /reciprocal/);
assert.throws(
  () => parseCT(hairpin.split("\r\n").slice(0, 6).join("\n")),
  /Missing/,
);
assert.throws(
  () => parseCT(hairpin + hairpin.replace("1 G", "1 A")),
  /same strand/,
);
assert.throws(() => parseCT(fixture("ATU", [0, 0, 0])), /both/);
assert.throws(() => parseCT(fixture("AT", [0, 5])), /Invalid/);
assert.throws(
  () => parseCT(hairpin.replace("1 G 0 2", "1 G 0 0")),
  /continuous/,
);
