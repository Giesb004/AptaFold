// Radial loop layout, in the manner of RNAplot, forna and VARNA. Every helix
// is a straight ladder and every loop is a circle sized so that consecutive
// bases sit a backbone step apart. Nothing here relaxes or simulates: each
// position follows from the structure in one pass, so the same dot-bracket
// always draws the same diagram.
export type Point = { x: number; y: number };

// Along the chain, across a base pair, and between stacked pairs in a helix.
const BACKBONE = 26;
const PAIR = 34;
const RISE = 26;
const TAU = 2 * Math.PI;

export function pairMap(db: string) {
  const open: number[] = [];
  const mates = new Map<number, number>();
  for (let i = 0; i < db.length; i++) {
    if (db[i] === "(") open.push(i);
    else if (db[i] === ")") {
      const j = open.pop();
      if (j === undefined) throw Error("Unbalanced structure");
      mates.set(i, j);
      mates.set(j, i);
    } else if (db[i] !== ".") throw Error("Unsupported structure character");
  }
  if (open.length) throw Error("Unbalanced structure");
  return mates;
}

// Chords d1..dm laid end to end around a circle close exactly when the angles
// they subtend sum to a full turn. That sum falls as the radius grows, so one
// bisection finds the radius. A loop whose chords cannot reach all the way
// round even at the tightest radius keeps that radius and shares out the
// remainder, which keeps a degenerate loop drawable instead of throwing.
function loopRadius(chords: number[]) {
  const smallest = Math.max(...chords) / 2;
  const turn = (r: number) =>
    chords.reduce((sum, d) => sum + 2 * Math.asin(Math.min(1, d / (2 * r))), 0);
  if (turn(smallest) <= TAU) return smallest;
  let low = smallest,
    high = smallest * 2;
  while (turn(high) > TAU) high *= 2;
  for (let k = 0; k < 60; k++) {
    const mid = (low + high) / 2;
    if (turn(mid) > TAU) low = mid;
    else high = mid;
  }
  return high;
}

export function radial(db: string): Point[] {
  const n = db.length;
  const mates = pairMap(db);
  const pos: Point[] = Array.from({ length: n }, () => ({ x: 0, y: 0 }));

  // A helix, given where its outermost pair sits and which way it grows.
  function helix(i: number, j: number, a: Point, b: Point, dir: Point) {
    pos[i] = a;
    pos[j] = b;
    let x = i,
      y = j,
      pa = a,
      pb = b;
    while (mates.get(x + 1) === y - 1) {
      x++;
      y--;
      pa = { x: pa.x + dir.x * RISE, y: pa.y + dir.y * RISE };
      pb = { x: pb.x + dir.x * RISE, y: pb.y + dir.y * RISE };
      pos[x] = pa;
      pos[y] = pb;
    }
    loop(x, y, pa, pb, dir);
  }

  // The loop closed by the innermost pair of a helix: a hairpin, a bulge, an
  // internal loop or a multiloop, all laid out the same way.
  function loop(i: number, j: number, a: Point, b: Point, dir: Point) {
    const order: number[] = [i];
    const chords: number[] = [];
    const branches: [number, number][] = [];
    for (let x = i + 1; x < j; ) {
      const y = mates.get(x);
      if (y === undefined) {
        chords.push(BACKBONE);
        order.push(x);
        x++;
      } else {
        chords.push(BACKBONE);
        order.push(x);
        chords.push(PAIR);
        order.push(y);
        branches.push([x, y]);
        x = y + 1;
      }
    }
    if (order.length === 1) return;
    chords.push(BACKBONE);
    order.push(j);
    chords.push(PAIR); // closing pair, back to the start

    const r = loopRadius(chords);
    const angles = chords.map(
      (d) => 2 * Math.asin(Math.min(1, d / (2 * r))),
    );
    const short = TAU - angles.reduce((p, q) => p + q, 0);
    if (short > 0) for (let k = 0; k < angles.length; k++) angles[k] += short / angles.length;

    // The centre sits on the far side of the closing pair, so the loop opens
    // away from the helix that carries it.
    const height = Math.sqrt(Math.max(0, r * r - (PAIR / 2) ** 2));
    const centre = {
      x: (a.x + b.x) / 2 + dir.x * height,
      y: (a.y + b.y) / 2 + dir.y * height,
    };
    const start = Math.atan2(a.y - centre.y, a.x - centre.x);
    const end = Math.atan2(b.y - centre.y, b.x - centre.x);
    let gap = (end - start) % TAU;
    if (gap > Math.PI) gap -= TAU;
    if (gap < -Math.PI) gap += TAU;
    // Travel the long way round, so the closing pair is the chord left out.
    const way = gap < 0 ? 1 : -1;

    let phi = start;
    for (let k = 1; k < order.length; k++) {
      phi += way * angles[k - 1];
      pos[order[k]] = {
        x: centre.x + r * Math.cos(phi),
        y: centre.y + r * Math.sin(phi),
      };
    }
    for (const [x, y] of branches) {
      const mid = {
        x: (pos[x].x + pos[y].x) / 2,
        y: (pos[x].y + pos[y].y) / 2,
      };
      const len = Math.hypot(mid.x - centre.x, mid.y - centre.y) || 1;
      helix(x, y, pos[x], pos[y], {
        x: (mid.x - centre.x) / len,
        y: (mid.y - centre.y) / len,
      });
    }
  }

  // The exterior loop runs along a baseline with its helices standing up from
  // it, which puts 5' and 3' at the bottom the way published aptamer figures
  // draw them.
  let cursor = 0;
  for (let i = 0; i < n; ) {
    const j = mates.get(i);
    if (j === undefined) {
      pos[i] = { x: cursor, y: 0 };
      cursor += BACKBONE;
      i++;
    } else {
      helix(
        i,
        j,
        { x: cursor, y: 0 },
        { x: cursor + PAIR, y: 0 },
        { x: 0, y: -1 },
      );
      cursor += PAIR + BACKBONE;
      i = j + 1;
    }
  }
  return pos;
}
