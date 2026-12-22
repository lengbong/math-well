"use client";
/**
 * 곡선 위를 걷는 점(고3 미적분II 매개변수·음함수의 미분법, 평면 위의 운동).
 * mode "param": 시각 t에 따라 움직이는 점 P(x(t), y(t)). P에서 주황 가로 화살표(dx/dt, 가로로 가는 빠르기)와
 *   보라 세로 화살표(dy/dt, 세로로 가는 빠르기)를 이으면 파란 속도 화살표가 되고, 그 방향이 접선이다.
 *   접선의 기울기 = 세로 빠르기 ÷ 가로 빠르기 = (dy/dt) ÷ (dx/dt).
 * mode "implicit": 원(타원) x²/a² + y²/b² = 1 위의 점 P를 끈다. 같은 x에 점이 두 개라 y = f(x) 꼴의 함수가 아니지만,
 *   P 근처만 보면 곡선이 매끄럽게 이어져서 접선의 기울기가 있다. 가로로 1 가면 곡선 위에 남으려면 세로로 얼마 가야 하는지(보라)를 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Circle,
  DragPoint,
  Label,
  Line,
  ParametricPlot,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  Vector,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  roundTo,
  texFrac,
  useReportState,
  withDefaults,
  type Vec2,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "곡선 위를 걷는 점",
  description: "시각 t에 따라 움직이는 점의 가로·세로 빠르기로 접선의 기울기를 구하고, 원처럼 함수가 아닌 곡선 위에서도 접선의 기울기를 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - mode: "param" | "implicit". 기본 "param"
 * - curve(param): "para"(x=2t, y=t²) | "ellipse"(x=3cos t, y=2sin t) | "cubic"(x=t², y=t³) | "cycloid"(x=t−sin t, y=1−cos t)
 *   | "throw"(x=3t, y=4t−t²). 기본 "para"
 * - t: 처음 t(π 곡선은 π의 배수가 아니라 실제 값). 기본: 곡선마다
 * - showSpeed: 속력 √((dx/dt)² + (dy/dt)²)을 보일지. 기본 false
 * - showAccel: 가속도 (d²x/dt², d²y/dt²)를 보일지(빨간 화살표). 기본 false
 * - a, b(implicit): x²/a² + y²/b² = 1. 기본 5, 5(원)
 * - start(implicit): 처음 P. 기본 [3, 4]
 *
 * onState(param): { mode, curve, t, x, y, dx, dy, slope, vertical, stopped, speed, ax, ay }
 *   slope = dy/dx(dx = 0이면 null), vertical = 접선이 세로(dx = 0, dy ≠ 0), stopped = dx = dy = 0
 * onState(implicit): { mode, a, b, x, y, slope, vertical, lattice }
 *   lattice = P의 두 좌표가 모두 정수
 */
type Params = { mode?: string; curve?: string; t?: number; showSpeed?: boolean; showAccel?: boolean; a?: number; b?: number; start?: number[] };

export interface H3DiffMethodCurveWalkerState {
  mode: string;
  curve?: string;
  t?: number;
  x: number;
  y: number;
  dx?: number;
  dy?: number;
  slope: number | null;
  vertical: boolean;
  stopped?: boolean;
  speed?: number;
  ax?: number;
  ay?: number;
  a?: number;
  b?: number;
  lattice?: boolean;
}

type Curve = {
  X: (t: number) => number;
  Y: (t: number) => number;
  dX: (t: number) => number;
  dY: (t: number) => number;
  ddX: (t: number) => number;
  ddY: (t: number) => number;
  t: [number, number, number];
  t0: number;
  pi: boolean;
  view: [number, number, number, number];
  texX: string;
  texY: string;
  /** 화살표 길이 배율(화면에서 보기 좋게) */
  k: number;
};
const PI = Math.PI;
const CURVES: Record<string, Curve> = {
  para: { X: (t) => 2 * t, Y: (t) => t * t, dX: () => 2, dY: (t) => 2 * t, ddX: () => 0, ddY: () => 2, t: [-2, 2, 0.25], t0: -1, pi: false, view: [-5, 5, -1.5, 5], texX: "2t", texY: "t^{2}", k: 0.5 },
  ellipse: { X: (t) => 3 * Math.cos(t), Y: (t) => 2 * Math.sin(t), dX: (t) => -3 * Math.sin(t), dY: (t) => 2 * Math.cos(t), ddX: (t) => -3 * Math.cos(t), ddY: (t) => -2 * Math.sin(t), t: [0, 2 * PI, PI / 12], t0: PI / 6, pi: true, view: [-4.5, 4.5, -3.2, 3.2], texX: "3\\cos t", texY: "2\\sin t", k: 0.5 },
  cubic: { X: (t) => t * t, Y: (t) => t ** 3, dX: (t) => 2 * t, dY: (t) => 3 * t * t, ddX: () => 2, ddY: (t) => 6 * t, t: [-1.5, 1.5, 0.25], t0: 1, pi: false, view: [-1.5, 3.5, -3.6, 3.6], texX: "t^{2}", texY: "t^{3}", k: 0.35 },
  cycloid: { X: (t) => t - Math.sin(t), Y: (t) => 1 - Math.cos(t), dX: (t) => 1 - Math.cos(t), dY: (t) => Math.sin(t), ddX: (t) => Math.sin(t), ddY: (t) => Math.cos(t), t: [0, 4 * PI, PI / 12], t0: PI / 2, pi: true, view: [-0.5, 13, -0.6, 3], texX: "t - \\sin t", texY: "1 - \\cos t", k: 0.6 },
  throw: { X: (t) => 3 * t, Y: (t) => 4 * t - t * t, dX: () => 3, dY: (t) => 4 - 2 * t, ddX: () => 0, ddY: () => -2, t: [0, 4, 0.25], t0: 1, pi: false, view: [-0.8, 13, -0.8, 5.2], texX: "3t", texY: "4t - t^{2}", k: 0.35 },
};

const r9 = (v: number) => cleanFloat(Math.round(v * 1e9) / 1e9);
/** π의 배수를 "π/3"처럼 */
function piText(t: number): string {
  const n = Math.round((t / PI) * 12);
  if (n === 0) return "0";
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
  const d = g(Math.abs(n), 12);
  const num = n / d, den = 12 / d;
  const head = num === 1 ? "" : num === -1 ? "-" : String(num);
  return den === 1 ? `${head}π` : `${head}π/${den}`;
}
function piTex(t: number): string {
  const s = piText(t);
  if (!s.includes("/")) return s.replace("π", "\\pi");
  const [a, b] = s.split("/");
  const top = a.replace("π", "") || "";
  return top === "-" ? `-\\frac{\\pi}{${b}}` : `\\frac{${top}\\pi}{${b}}`;
}
const tNum = (v: number) => (Number.isInteger(r9(v * 12)) ? texFrac(r9(v)) : fmtNum(v, { digits: 2 }).replace("−", "-"));

/** 타원 위의 정수 좌표 점 */
function latticePoints(a: number, b: number): Vec2[] {
  const out: Vec2[] = [];
  if (!Number.isInteger(a) || !Number.isInteger(b)) return out;
  for (let x = -a; x <= a; x++)
    for (let y = -b; y <= b; y++) if (x * x * b * b + y * y * a * a === a * a * b * b) out.push([x, y]);
  return out;
}

export default function H3DiffMethodCurveWalker({ params, onState }: WidgetProps<Params, H3DiffMethodCurveWalkerState>) {
  const p = withDefaults(params, {
    mode: "param" as string,
    curve: "para" as string,
    t: undefined as number | undefined,
    showSpeed: false,
    showAccel: false,
    a: 5,
    b: 5,
    start: [3, 4] as number[],
  });
  return p.mode === "implicit" ? (
    <Implicit a={p.a > 0 ? p.a : 5} b={p.b > 0 ? p.b : 5} start={p.start} onState={onState} />
  ) : (
    <Param name={CURVES[p.curve] ? p.curve : "para"} t0={p.t} showSpeed={p.showSpeed} showAccel={p.showAccel} onState={onState} />
  );
}

function Param({ name, t0, showSpeed, showAccel, onState }: { name: string; t0?: number; showSpeed: boolean; showAccel: boolean; onState?: (s: H3DiffMethodCurveWalkerState) => void }) {
  const C = CURVES[name];
  const [lo, hi, st] = C.t;
  const [t, setT] = useState(() => clamp(roundTo(t0 ?? C.t0, st, lo), lo, hi));
  const x = r9(C.X(t)), y = r9(C.Y(t));
  const dx = r9(C.dX(t)), dy = r9(C.dY(t));
  const ax = r9(C.ddX(t)), ay = r9(C.ddY(t));
  const stopped = dx === 0 && dy === 0;
  const vertical = dx === 0 && dy !== 0;
  const slope = dx === 0 ? null : r9(dy / dx);
  const speed = r9(Math.hypot(dx, dy));
  useReportState(onState, { mode: "param", curve: name, t: r9(t), x, y, dx, dy, slope, vertical, stopped, speed, ax, ay });

  const k = C.k;
  const P: Vec2 = [x, y];
  const H: Vec2 = [x + k * dx, y];
  const V: Vec2 = [x + k * dx, y + k * dy];
  const [xMin, xMax, yMin, yMax] = C.view;
  const tTex = C.pi ? piTex(t) : texFrac(t);
  const slopeTex = slope === null ? "" : Number.isInteger(slope * 12) ? texFrac(slope) : fmtNum(slope, { digits: 2 }).replace("−", "-");

  return (
    <WidgetFrame
      hint="t를 바꿔 점을 움직여 보세요. 주황(가로)과 보라(세로) 화살표를 이으면 파란 화살표가 돼요"
      readout={
        <>
          <Readout label="가로 빠르기 (주황)" tone="number">
            <Tex>{`\\frac{dx}{dt} = ${tNum(dx)}`}</Tex>
          </Readout>
          <Readout label="세로 빠르기 (보라)" tone="algebra">
            <Tex>{`\\frac{dy}{dt} = ${tNum(dy)}`}</Tex>
          </Readout>
          {slope !== null && (
            <Readout label="접선의 기울기 (파랑)" tone="function" emphasis>
              <Tex>{`\\frac{dy}{dx} = \\frac{${tNum(dy)}}{${tNum(dx)}} = ${slopeTex}`}</Tex>
            </Readout>
          )}
          {vertical && (
            <Readout tone="gold" emphasis>
              가로로는 멈추고 세로로만 움직여요 · 접선이 세로선이라 기울기가 없어요
            </Readout>
          )}
          {stopped && (
            <Readout tone="bad" emphasis>
              이 순간 점이 멈춰요 · 방향이 정해지지 않아요
            </Readout>
          )}
          {showSpeed && (
            <Readout label="속력 (파란 화살표의 길이)" tone="function">
              <Tex>{`\\sqrt{(${tNum(dx)})^{2} + (${tNum(dy)})^{2}} = ${Number.isInteger(speed) ? speed : fmtNum(speed, { digits: 2 })}`}</Tex>
            </Readout>
          )}
          {showAccel && (
            <Readout label="가속도 (빨강)" tone="bad">
              <Tex>{`\\left(\\frac{d^{2}x}{dt^{2}}, \\frac{d^{2}y}{dt^{2}}\\right) = (${tNum(ax)}, ${tNum(ay)})`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <Slider
          label={<span>시각 <Tex>t</Tex></span>}
          ariaLabel="시각 t"
          value={t}
          onChange={setT}
          min={lo}
          max={hi}
          step={st}
          format={(v) => (C.pi ? piText(v) : fmtNum(v))}
          valueText={(v) => `t = ${C.pi ? piText(v) : fmtNum(v)}`}
          tone="function"
        />
      }
    >
      <div className="mb-1 text-center text-sm text-ink">
        <Tex>{`x = ${C.texX},\\ y = ${C.texY}`}</Tex>
        <span className="ml-2 text-ink-soft">
          (<Tex>{`t = ${tTex}`}</Tex>)
        </span>
      </div>
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`점 ${josa(`P(${fmtNum(x)}, ${fmtNum(y)})`, "이/가")} 곡선 위를 움직여요`}>
        <ParametricPlot xy={(s) => [C.X(s), C.Y(s)]} t={[lo, hi]} tone="soft" weight={2} />
        <ParametricPlot xy={(s) => [C.X(s), C.Y(s)]} t={[lo, Math.max(lo + 1e-6, t)]} tone="geometry" weight={3} />
        {slope !== null && <Line from={P} to={[x + 1, y + slope]} tone="function" dashed weight={1.5} opacity={0.7} />}
        {vertical && <Line from={P} to={[x, y + 1]} tone="function" dashed weight={1.5} opacity={0.7} />}
        {!stopped && dx !== 0 && <Vector from={P} to={H} tone="number" weight={3} />}
        {!stopped && dy !== 0 && <Vector from={dx !== 0 ? H : P} to={dx !== 0 ? V : [x, y + k * dy]} tone="algebra" weight={3} />}
        {!stopped && <Vector from={P} to={V} tone="function" weight={3.5} />}
        {showAccel && (ax !== 0 || ay !== 0) && <Vector from={P} to={[x + k * ax, y + k * ay]} tone="bad" weight={2.5} dashed />}
        <Point x={x} y={y} tone="ink" radius={6} />
        <Label x={x} y={y} place="nw" weight="bold">P</Label>
      </Stage>
    </WidgetFrame>
  );
}

function Implicit({ a, b, start, onState }: { a: number; b: number; start: number[]; onState?: (s: H3DiffMethodCurveWalkerState) => void }) {
  const lattice = latticePoints(a, b);
  // 멈출 자리: 5°마다 + 정수 좌표 점(정수 점과 1.5° 안의 5° 자리는 뺀다)
  const latAng = lattice.map(([x, y]) => Math.atan2(y / b, x / a));
  const stops: number[] = [...latAng];
  for (let d = -175; d <= 180; d += 5) {
    const r = (d * PI) / 180;
    if (!latAng.some((q) => Math.abs(Math.atan2(Math.sin(r - q), Math.cos(r - q))) < (1.5 * PI) / 180)) stops.push(r);
  }
  stops.sort((u, v) => u - v);
  const at = (ang: number): Vec2 => {
    const li = latAng.findIndex((q) => Math.abs(q - ang) < 1e-12);
    return li >= 0 ? lattice[li] : [r9(a * Math.cos(ang)), r9(b * Math.sin(ang))];
  };
  const nearest = (pt: Vec2) => {
    const ang = Math.atan2(pt[1] / b, pt[0] / a);
    let bi = 0, bd = Infinity;
    stops.forEach((q, i) => {
      const d = Math.abs(Math.atan2(Math.sin(ang - q), Math.cos(ang - q)));
      if (d < bd) { bd = d; bi = i; }
    });
    return bi;
  };
  const [idx, setIdx] = useState(() => nearest([start[0] ?? 3, start[1] ?? 4]));
  const [x, y] = at(stops[idx]);
  const vertical = y === 0;
  const slope = vertical ? null : r9((-b * b * x) / (a * a * y));
  const isLattice = Number.isInteger(x) && Number.isInteger(y);
  useReportState(onState, { mode: "implicit", a, b, x, y, slope, vertical, lattice: isLattice });

  const constrain = Object.assign((pt: Vec2) => at(stops[nearest(pt)]), {
    along: (pt: Vec2, dir: 1 | -1) => at(stops[(nearest(pt) + dir + stops.length) % stops.length]),
  });
  const m = Math.max(a, b) + 1.2;
  const circle = a === b;
  const exact = isLattice && slope !== null;
  const sTex = slope === null ? "" : exact ? texFrac(slope) : fmtNum(slope, { digits: 2 }).replace("−", "-");
  const other: Vec2 = [x, -y];
  const tri = slope !== null && Math.abs(slope) <= 3;
  const dirX = x > 0 ? -1 : 1; // 원 안쪽 방향으로 삼각형을 그린다(잘 보이게)

  return (
    <WidgetFrame
      hint="점 P를 곡선을 따라 끌어 보세요(Tab 뒤 화살표 키도 돼요)"
      readout={
        <>
          <Readout label="P" tone="ink">
            <Tex>{`(${tNum(x)}, ${tNum(y)})`}</Tex>
          </Readout>
          {slope !== null && (
            <Readout label="접선의 기울기 (파랑)" tone="function" emphasis>
              <Tex>{circle ? `-\\frac{x}{y} = -\\frac{${tNum(x)}}{${tNum(y)}} = ${sTex}` : `${sTex}`}</Tex>
            </Readout>
          )}
          {vertical && (
            <Readout tone="gold" emphasis>
              y = 0인 점이라 접선이 세로선이에요 · 기울기가 없어요
            </Readout>
          )}
        </>
      }
    >
      <div className="mb-1 text-center text-sm text-ink">
        <Tex>{circle ? `x^{2} + y^{2} = ${a * a}` : `\\frac{x^{2}}{${a * a}} + \\frac{y^{2}}{${b * b}} = 1`}</Tex>
      </div>
      <Stage xMin={-m} xMax={m} yMin={-Math.max(b, 1) - 1.2} yMax={Math.max(b, 1) + 1.2} grid axes label="곡선 위의 점 P와 접선">
        <ParametricPlot xy={(s) => [a * Math.cos(s), b * Math.sin(s)]} t={[0, 2 * PI]} tone="geometry" weight={3} />
        {lattice.map(([lx, ly]) => (
          <Point key={`${lx},${ly}`} x={lx} y={ly} tone="faint" radius={3} />
        ))}
        {circle && <Segment from={[0, 0]} to={[x, y]} tone="geometry" dashed weight={1.5} opacity={0.6} />}
        {y !== 0 && <Segment from={[x, y]} to={other} tone="faint" dashed weight={1.5} />}
        {y !== 0 && <Circle center={other} r={0.18} tone="faint" />}
        {slope !== null && <Line from={[x, y]} to={[x + 1, y + slope]} tone="function" weight={2} />}
        {vertical && <Line from={[x, y]} to={[x, y + 1]} tone="function" weight={2} />}
        {tri && slope !== null && (
          <>
            <Vector from={[x, y]} to={[x + dirX, y]} tone="number" weight={3} headSize={8} />
            <Vector from={[x + dirX, y]} to={[x + dirX, y + dirX * slope]} tone="algebra" weight={3} headSize={8} />
          </>
        )}
        <DragPoint x={x} y={y} label="곡선 위의 점 P" constrain={constrain} onChange={(pt) => setIdx(nearest(pt))} valueText={() => `P(${fmtNum(x)}, ${fmtNum(y)})`} />
        <Label x={x} y={y} place={y >= 0 ? "ne" : "se"} weight="bold">P</Label>
      </Stage>
    </WidgetFrame>
  );
}
