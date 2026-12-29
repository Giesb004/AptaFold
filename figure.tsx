import React from "react";
import { rotate, NucleobaseMock } from "@rnacanvas/layout";
import { parseDotBracket, Stems } from "@rnacanvas/base-pairs";
export type { Point } from "./radial";
import type { Point } from "./radial";
export function bonds(db: string): [number, number][] {
  return [
    ...parseDotBracket(
      [...db].map((_, i) => i),
      db,
    ),
  ];
}
const base = (centerPoint: Point) => new NucleobaseMock({ centerPoint });
export { radial as layout } from "./radial";
export function turn(points: Point[], sel: number[]) {
  const b = points.map(base);
  rotate(
    b.filter((_, i) => !sel.length || sel.includes(i)),
    Math.PI / 12,
  );
  return b.map((x) => x.getCenterPoint());
}
export function stem(db: string, i: number) {
  return (
    new Stems(
      [...db].map((_, j) => j),
      bonds(db),
    )
      .get()
      .map((s) => s.flat())
      .find((s) => s.includes(i)) || [i]
  );
}
export const colors = {
  A: "#007963",
  G: "#b45b00",
  C: "#0068b4",
  U: "#823fc0",
  T: "#c32e58",
};
export function bounds(points: Point[]) {
  const x = points.map((p) => p.x),
    y = points.map((p) => p.y);
  const l = Math.min(...x),
    t = Math.min(...y),
    w = Math.max(...x) - l,
    h = Math.max(...y) - t;
  return { x: l + w / 2, y: t + h / 2, w: w + 84, h: h + 110 };
}
// Colours for a comparison against a reference structure. Blue for a pair both
// agree on, amber for one only this structure makes, grey and dashed for one
// only the reference makes. Blue against amber stays legible without relying on
// red and green being told apart.
export const agree = "#0068b4",
  only = "#b45b00",
  absent = "#6b7785";

export function Drawing({
  a,
  style,
  sel = [],
  mini = false,
  compare = null,
}: any) {
  const { points: p, seq, labels, structures, index } = a,
    pairs = bonds(structures[index].db);
  const { size, width, mode, backbone, nodes } = style;
  const line = (i, j, back = false, paint?: string, dash = false) => {
    let { x, y } = p[i],
      dx = p[j].x - x,
      dy = p[j].y - y,
      k = mini
        ? 0
        : Math.min(0.49, (nodes ? 11 : size * 0.63) / Math.hypot(dx, dy));
    return (
      <line
        key={(dash ? "r" : "") + i}
        x1={x + k * dx}
        y1={y + k * dy}
        x2={x + (1 - k) * dx}
        y2={y + (1 - k) * dy}
        stroke={paint ?? (mini ? "#0068b4" : back ? "#9ca8af" : "black")}
        strokeWidth={mini ? 10 : back ? 1 : width}
        strokeDasharray={dash ? "5 4" : undefined}
      />
    );
  };
  return (
    <g
      fontFamily="ui-monospace, SFMono-Regular, Consolas, monospace"
      textAnchor="middle"
      fontSize={size}
      fill="black"
    >
      {(backbone || mini) && p.slice(1).map((_, i) => line(i, i + 1, true))}
      <g>
        {pairs.map(([i, j]) =>
          line(
            i,
            j,
            false,
            compare ? (compare.shared.has(i + "-" + j) ? agree : only) : undefined,
          ),
        )}
      </g>
      {compare && (
        <g>{compare.missing.map(([i, j]) => line(i, j, false, absent, true))}</g>
      )}
      {!mini &&
        p.map(({ x, y }, i) => {
          const pair = pairs.find((v) => v.includes(i)),
            prob = pair && a.pairs?.[pair.join("-")];
          let color =
            a.colors[i] ||
            (mode === "Nucleotide"
              ? (style.palette ?? colors)[seq[i]]
              : mode === "Probability" && pair && a.pairs
                ? "hsl(" + Math.round(220 * (prob || 0)) + " 72% 44%)"
                : "black");
          return (
            <g key={i} transform={"translate(" + x + " " + y + ")"} data-i={i}>
              <title>
                {seq[i]}
                {i + 1}
                {pair ? " · paired with " + (pair[0] + pair[1] - i + 1) : ""}
                {prob != null ? " · P = " + prob.toFixed(4) : ""}
              </title>
              <circle r={10.8} fill={nodes ? color : "transparent"} />
              {sel.includes(i) && (
                <circle
                  className="selection"
                  r="12"
                  stroke="#0068b4"
                  fill="#00a5df33"
                />
              )}
              <text y={size * 0.35} fill={nodes ? "white" : color}>
                {seq[i]}
              </text>
              {(i === 0 || i === seq.length - 1) && (
                <text
                  y="29"
                  fontSize="14"
                  fontWeight="bold"
                  x={i === 0 ? -8 : 8}
                >
                  {i === 0 ? "5′" : "3′"}
                </text>
              )}
            </g>
          );
        })}
      {!mini &&
        labels.map(({ i, label, color, dx, dy }, j) => (
          <g key={j} stroke={color}>
            <line
              x1={p[i].x}
              y1={p[i].y - 10}
              x2={p[i].x + dx}
              y2={p[i].y + dy + 5}
            />
            <text
              x={p[i].x + dx}
              y={p[i].y + dy}
              fontSize={14}
              stroke="none"
              fill={color}
            >
              {label}
            </text>
          </g>
        ))}
    </g>
  );
}
