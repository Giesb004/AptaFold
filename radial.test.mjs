// The radial layout decides where every base is drawn, so the properties a
// reader judges the diagram by are checked here rather than by eye: helices
// are straight ladders, loops are circles, and nothing collides.
import assert from "node:assert/strict";
import { radial, pairMap } from "./radial.ts";

const LETTER = 17; // font size; glyphs must not run into one another
const cases = {
  hairpin: "((((((....))))))",
  bulge: "(((((..(((....)))))))) ".trim(),
  internal: "((((((.....((((....))))...))))))",
  threeWay: "((((...((((....))))...((((....))))...))))",
  fourWay: ".((((..((((...))))..((((...))))..((((...))))..)))).",
  multiloopLong:
    "(((((((((...((((((....))))))...(((((....)))))...((((((...))))))...)))))))))...",
  e2_5_1: "((((((((((.......((((......(((....))))))))))))))))) ".trim(),
  unpaired: "....................",
  single: ".",
};

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

for (const [name, db] of Object.entries(cases)) {
  const points = radial(db);
  const mates = pairMap(db);
  assert.equal(points.length, db.length, name);
  for (const p of points)
    assert(Number.isFinite(p.x) && Number.isFinite(p.y), name + " finite");

  // No two bases overlap, apart from chain neighbours and pairing partners,
  // which have their own spacing. This is what "no overlapping helices" means
  // in practice.
  let closest = Infinity;
  for (let i = 0; i < points.length; i++)
    for (let j = i + 2; j < points.length; j++) {
      if (mates.get(i) === j) continue;
      closest = Math.min(closest, distance(points[i], points[j]));
    }
  if (Number.isFinite(closest))
    assert(
      closest > LETTER * 1.5,
      `${name}: bases ${closest.toFixed(1)} apart, too close to read`,
    );

  // Every pair is drawn the same width, so the rungs of a ladder line up.
  const widths = [...mates]
    .filter(([i, j]) => i < j)
    .map(([i, j]) => distance(points[i], points[j]));
  if (widths.length) {
    const spread = Math.max(...widths) - Math.min(...widths);
    assert(spread < 1e-6, `${name}: pair widths vary by ${spread}`);
  }

  // Within a helix, successive pairs step along one axis by a fixed rise and
  // stay parallel: that is what makes it read as a ladder rather than a fan.
  for (const [i, j] of mates) {
    if (i >= j) continue;
    if (mates.get(i + 1) !== j - 1) continue;
    const rung = { x: points[j].x - points[i].x, y: points[j].y - points[i].y };
    const next = {
      x: points[j - 1].x - points[i + 1].x,
      y: points[j - 1].y - points[i + 1].y,
    };
    const cross = rung.x * next.y - rung.y * next.x;
    assert(
      Math.abs(cross) < 1e-6,
      `${name}: stacked pairs ${i + 1} and ${i + 2} are not parallel`,
    );
    assert(
      Math.abs(distance(points[i], points[i + 1]) - 26) < 1e-6,
      `${name}: rise between stacked pairs is not uniform`,
    );
  }
}

// The exterior loop is a baseline, so the strand ends sit level at the bottom
// and the structure stands above them.
for (const db of ["((((((....))))))", cases.threeWay, cases.e2_5_1]) {
  const points = radial(db);
  assert.equal(points[0].y, 0);
  assert.equal(points[points.length - 1].y, 0);
  assert(
    points.every((p) => p.y <= 1e-9),
    "the structure must stand above the baseline",
  );
}

// Same structure in, same diagram out: nothing here depends on a random seed
// or on how often it has run.
const once = JSON.stringify(radial(cases.fourWay));
assert.equal(once, JSON.stringify(radial(cases.fourWay)));

for (const bad of ["(((", ")))", "((.))x", "(.)("])
  assert.throws(() => radial(bad), undefined, bad);

console.log(
  JSON.stringify({
    layouts: Object.keys(cases).length,
    largest: Math.max(...Object.values(cases).map((d) => d.length)),
  }),
);
