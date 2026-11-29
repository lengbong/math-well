"use client";
/**
 * 연립방정식 = 두 그림이 만나는 점(고1 여러 가지 방정식).
 * 식 ①(파랑)과 식 ②(분홍)를 좌표평면에 그린다. 점 P를 옮기며 두 식에 x, y를 넣은 값을 보고,
 * 두 식을 한꺼번에 만족하는 점(= 연립방정식의 해 = 두 그림의 교점)을 모두 찾는다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Circle, DragPoint, FunctionPlot, Line, Point, Readout, Stage, Tex, WidgetFrame, fmtCoord, fmtNum, roundTo, useReportState, withDefaults, type Vec2 } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "두 그림이 만나는 점",
  description: "직선·원·포물선 두 개를 그려 놓고 점을 옮겨, 두 식을 동시에 만족하는 점(연립방정식의 해)을 모두 찾아요.",
  strand: "algebra",
  lab: true,
};

type Curve =
  | { kind: "line"; a: number; b: number; c: number; tex?: string }
  | { kind: "circle"; r2: number; cx?: number; cy?: number; tex?: string }
  | { kind: "parabola"; f: number[]; tex?: string }
  | { kind: "linepair"; l1: [number, number, number]; l2: [number, number, number]; tex?: string };

/**
 * params
 * - curves: 그림 두 개. 각각
 *     { kind: "line", a, b, c }            ax + by = c
 *     { kind: "circle", r2, cx?, cy? }     (x − cx)² + (y − cy)² = r2
 *     { kind: "parabola", f: [오름차순] }  y = f(x)
 *     { kind: "linepair", l1: [a,b,c], l2: [a,b,c] }   (a₁x + b₁y − c₁)(a₂x + b₂y − c₂) = 0 (직선 두 개)
 *   tex: 식을 보여 줄 TeX
 *   기본: x − y = 1 과 x² + y² = 13
 * - view: [xMin, xMax, yMin, yMax]. 기본 [−6, 6, −6, 6]
 * - start: 점 P의 처음 위치. 기본 [0, 0]
 * - snap: 점이 붙는 간격. 기본 1
 * - total: 찾아야 할 해의 개수. 기본: 격자점 중 두 식을 만족하는 점의 수
 *
 * onState: { x, y, on: [식①, 식②], found: [[x, y], …](찾은 순), total, all }
 */
type Params = { curves?: Curve[]; view?: number[]; start?: number[]; snap?: number; total?: number };

export interface SystemCurvePointHuntState {
  x: number;
  y: number;
  on: [boolean, boolean];
  found: [number, number][];
  total: number;
  all: boolean;
}

const DEF: Curve[] = [
  { kind: "line", a: 1, b: -1, c: 1, tex: "x - y = 1" },
  { kind: "circle", r2: 13, tex: "x^2 + y^2 = 13" },
];
const evalPoly = (c: number[], x: number) => c.reduceRight((acc, k) => acc * x + k, 0);
const EPS = 1e-9;

/** [왼쪽 값, 오른쪽 값, 그 둘을 말로] */
function evalCurve(c: Curve, x: number, y: number): { lhs: number; rhs: number } {
  switch (c.kind) {
    case "line":
      return { lhs: c.a * x + c.b * y, rhs: c.c };
    case "circle":
      return { lhs: (x - (c.cx ?? 0)) ** 2 + (y - (c.cy ?? 0)) ** 2, rhs: c.r2 };
    case "parabola":
      return { lhs: y, rhs: evalPoly(c.f, x) };
    case "linepair":
      return { lhs: (c.l1[0] * x + c.l1[1] * y - c.l1[2]) * (c.l2[0] * x + c.l2[1] * y - c.l2[2]), rhs: 0 };
  }
}
const ok = (c: Curve, x: number, y: number) => {
  const { lhs, rhs } = evalCurve(c, x, y);
  return Math.abs(lhs - rhs) < EPS;
};

function LineOf({ a, b, c, tone }: { a: number; b: number; c: number; tone: "function" | "data" }) {
  const pts: [Vec2, Vec2] = b !== 0 ? [[0, c / b], [1, (c - a) / b]] : [[c / a, 0], [c / a, 1]];
  return <Line from={pts[0]} to={pts[1]} tone={tone} weight={2.5} />;
}

function Draw({ c, tone }: { c: Curve; tone: "function" | "data" }) {
  switch (c.kind) {
    case "line":
      return <LineOf a={c.a} b={c.b} c={c.c} tone={tone} />;
    case "circle":
      return <Circle center={[c.cx ?? 0, c.cy ?? 0]} r={Math.sqrt(c.r2)} tone={tone} weight={2.5} />;
    case "parabola":
      return <FunctionPlot f={(x) => evalPoly(c.f, x)} tone={tone} />;
    case "linepair":
      return (
        <>
          <LineOf a={c.l1[0]} b={c.l1[1]} c={c.l1[2]} tone={tone} />
          <LineOf a={c.l2[0]} b={c.l2[1]} c={c.l2[2]} tone={tone} />
        </>
      );
  }
}

const isCurve = (v: unknown): v is Curve => !!v && typeof v === "object" && "kind" in v;

export default function SystemCurvePointHunt({ params, onState }: WidgetProps<Params, SystemCurvePointHuntState>) {
  const p = withDefaults(params, { curves: DEF as Curve[], view: [-6, 6, -6, 6] as number[], start: [0, 0] as number[], snap: 1, total: undefined as number | undefined });
  const curves = Array.isArray(p.curves) && p.curves.length === 2 && p.curves.every(isCurve) ? p.curves : DEF;
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 ? p.view : [-6, 6, -6, 6];
  const snap = p.snap > 0 ? p.snap : 1;
  const sn = (v: number) => roundTo(v, snap);
  const [P, setP] = useState<Vec2>(() => [sn(p.start[0] ?? 0), sn(p.start[1] ?? 0)]);
  const [found, setFound] = useState<[number, number][]>([]);

  const on: [boolean, boolean] = [ok(curves[0], P[0], P[1]), ok(curves[1], P[0], P[1])];
  // 격자점 중 해의 개수
  let gridTotal = 0;
  for (let x = Math.ceil(xMin / snap) * snap; x <= xMax + EPS; x += snap)
    for (let y = Math.ceil(yMin / snap) * snap; y <= yMax + EPS; y += snap) if (ok(curves[0], sn(x), sn(y)) && ok(curves[1], sn(x), sn(y))) gridTotal++;
  const total = typeof p.total === "number" ? p.total : gridTotal;

  const move = (q: Vec2) => {
    const np: Vec2 = [sn(q[0]), sn(q[1])];
    setP(np);
    if (ok(curves[0], np[0], np[1]) && ok(curves[1], np[0], np[1])) setFound((fs) => (fs.some(([x, y]) => x === np[0] && y === np[1]) ? fs : [...fs, [np[0], np[1]]]));
  };
  const all = found.length >= total && total > 0;
  useReportState(onState, { x: P[0], y: P[1], on, found, total, all });

  const tones = ["function", "data"] as const;
  const line = (i: 0 | 1) => {
    const c = curves[i];
    const { lhs, rhs } = evalCurve(c, P[0], P[1]);
    const mark = on[i] ? "✓" : "✗";
    const tex = c.tex ?? "";
    return (
      <Readout key={i} label={i === 0 ? "식 ①" : "식 ②"} tone={on[i] ? "good" : undefined} emphasis={on[i]}>
        <span className={i === 0 ? "text-strand-function" : "text-strand-data"}>
          <Tex>{tex}</Tex>
        </span>
        <span className="ml-2 text-ink-soft">
          지금 {fmtNum(lhs)} {on[i] ? "=" : "≠"} {fmtNum(rhs)} {mark}
        </span>
      </Readout>
    );
  };

  return (
    <WidgetFrame
      hint="점 P를 옮겨 두 식을 모두 만족하는 점을 찾아보세요"
      readout={
        <>
          <Readout label="점 P">{fmtCoord(P)}</Readout>
          {line(0)}
          {line(1)}
          {on[0] && on[1] ? (
            <Readout tone="good" emphasis>
              두 식을 모두 만족해요! 해 {fmtCoord(P)}
            </Readout>
          ) : on[0] || on[1] ? (
            <Readout tone="soft">한 식만 만족해요. 두 그림이 만나는 곳을 찾아보세요</Readout>
          ) : null}
          <Readout label="찾은 해" tone={all ? "good" : undefined} emphasis={all}>
            {found.length ? found.map((q) => fmtCoord(q)).join(", ") : "아직 없어요"} ({found.length}/{total})
          </Readout>
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={460} label={`식 ①과 식 ②의 그림. 점 P ${fmtCoord(P)}`}>
        <Draw c={curves[0]} tone={tones[0]} />
        <Draw c={curves[1]} tone={tones[1]} />
        {found.map(([x, y]) => (
          <Point key={`${x},${y}`} x={x} y={y} tone="good" radius={8} />
        ))}
        <DragPoint x={P[0]} y={P[1]} label="점 P" tone="ink" snap={snap} onChange={move} bubble />
      </Stage>
    </WidgetFrame>
  );
}
