"use client";
/**
 * 컵과 뚜껑(고3 미적분II 이계도함수와 오목·볼록).
 * 그림 언어: 아래로 볼록 = 물을 담는 컵 ∪(초록), 위로 볼록 = 엎어 놓은 컵·뚜껑 ∩(주황).
 * 점 P를 곡선을 따라 옮기면 파란 접선이 돈다. 초록 구간에서는 접선이 반시계 방향으로 돌고(기울기가 커짐),
 * 주황 구간에서는 시계 방향으로 돈다(기울기가 작아짐). 아래 보라 그래프는 기울기 f′(x)의 그래프라서,
 * 초록 구간에서 올라가고 주황 구간에서 내려간다. 기울기가 커지는지는 f″(x)의 부호로 안다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  roundTo,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "컵과 뚜껑",
  description: "곡선 위의 점을 옮기며 접선이 도는 방향과 기울기 그래프를 보고, 그래프가 아래로 볼록(컵)인지 위로 볼록(뚜껑)인지와 변곡점을 찾아요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - fn: "cubic"(x³ − 3x² + 1) | "quartic"(x⁴/4 − 3x²/2) | "x4"(x⁴) | "sin"(sin x, 0 ≤ x ≤ 2π)
 *   | "xexp"(x·e^(−x)) | "x-2sin"(x − 2sin x, 0 ≤ x ≤ 2π). 기본 "cubic"
 * - x: 처음 P의 x좌표. 기본: 함수마다
 * - slopeGraph: 아래에 기울기 그래프(f′)를 그릴지. 기본 true
 * - colors: 볼록 방향에 따라 곡선을 초록·주황으로 칠할지. 기본 true
 * - marks: 변곡점(금색)과 극점(검정)을 표시할지. 기본 false
 *
 * onState: { fn, x, y, d1, d2, concave: "up" | "down" | "flat", inflection, extremum: "max" | "min" | null }
 *   concave "up" = 아래로 볼록(f″ > 0), "down" = 위로 볼록(f″ < 0). inflection = P가 변곡점.
 *   extremum = P에서 f′ = 0이고 극대/극소인지.
 */
type Params = { fn?: string; x?: number; slopeGraph?: boolean; colors?: boolean; marks?: boolean };

export interface H3DiffMethodConcavityState {
  fn: string;
  x: number;
  y: number;
  d1: number;
  d2: number;
  concave: "up" | "down" | "flat";
  inflection: boolean;
  extremum: "max" | "min" | null;
}

type Fn = {
  f: (x: number) => number;
  d1: (x: number) => number;
  d2: (x: number) => number;
  tex: string;
  dom: [number, number, number];
  x0: number;
  y: [number, number];
  dy: [number, number];
  pi: boolean;
  infl: number[];
  ext: { x: number; kind: "max" | "min" }[];
};
const PI = Math.PI;
const FNS: Record<string, Fn> = {
  cubic: { f: (x) => x ** 3 - 3 * x * x + 1, d1: (x) => 3 * x * x - 6 * x, d2: (x) => 6 * x - 6, tex: "y = x^{3} - 3x^{2} + 1", dom: [-1, 3, 0.25], x0: -0.5, y: [-4, 2.5], dy: [-4, 10], pi: false, infl: [1], ext: [{ x: 0, kind: "max" }, { x: 2, kind: "min" }] },
  quartic: { f: (x) => x ** 4 / 4 - 1.5 * x * x, d1: (x) => x ** 3 - 3 * x, d2: (x) => 3 * x * x - 3, tex: "y = \\frac{1}{4}x^{4} - \\frac{3}{2}x^{2}", dom: [-2.5, 2.5, 0.25], x0: -2, y: [-3, 1.5], dy: [-9, 9], pi: false, infl: [-1, 1], ext: [{ x: -Math.sqrt(3), kind: "min" }, { x: 0, kind: "max" }, { x: Math.sqrt(3), kind: "min" }] },
  x4: { f: (x) => x ** 4, d1: (x) => 4 * x ** 3, d2: (x) => 12 * x * x, tex: "y = x^{4}", dom: [-1.5, 1.5, 0.25], x0: -1, y: [-0.6, 5.2], dy: [-14, 14], pi: false, infl: [], ext: [{ x: 0, kind: "min" }] },
  sin: { f: Math.sin, d1: Math.cos, d2: (x) => -Math.sin(x), tex: "y = \\sin x", dom: [0, 2 * PI, PI / 12], x0: PI / 6, y: [-1.5, 1.5], dy: [-1.5, 1.5], pi: true, infl: [PI], ext: [{ x: PI / 2, kind: "max" }, { x: 1.5 * PI, kind: "min" }] },
  xexp: { f: (x) => x * Math.exp(-x), d1: (x) => (1 - x) * Math.exp(-x), d2: (x) => (x - 2) * Math.exp(-x), tex: "y = xe^{-x}", dom: [-0.5, 5, 0.25], x0: 0.5, y: [-0.9, 0.6], dy: [-0.4, 1.8], pi: false, infl: [2], ext: [{ x: 1, kind: "max" }] },
  "x-2sin": { f: (x) => x - 2 * Math.sin(x), d1: (x) => 1 - 2 * Math.cos(x), d2: (x) => 2 * Math.sin(x), tex: "y = x - 2\\sin x", dom: [0, 2 * PI, PI / 12], x0: PI / 6, y: [-1.2, 7.5], dy: [-1.5, 3.5], pi: true, infl: [PI], ext: [{ x: PI / 3, kind: "min" }, { x: (5 * PI) / 3, kind: "max" }] },
};

const r9 = (v: number) => cleanFloat(Math.round(v * 1e9) / 1e9);
function piText(t: number): string {
  const n = Math.round((t / PI) * 12);
  if (n === 0) return "0";
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
  const d = g(Math.abs(n), 12);
  const num = n / d, den = 12 / d;
  const head = num === 1 ? "" : String(num);
  return den === 1 ? `${head}π` : `${head}π/${den}`;
}
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7;
const sx = (v: number) => fmtNum(v, { digits: 2 }).replace("−", "-");

export default function H3DiffMethodConcavity({ params, onState }: WidgetProps<Params, H3DiffMethodConcavityState>) {
  const p = withDefaults(params, { fn: "cubic" as string, x: undefined as number | undefined, slopeGraph: true, colors: true, marks: false });
  const name = FNS[p.fn] ? p.fn : "cubic";
  const F = FNS[name];
  const [lo, hi, st] = F.dom;
  const [x, setX] = useState(() => clamp(roundTo(p.x ?? F.x0, st, lo), lo, hi));
  const y = r9(F.f(x));
  const d1 = r9(F.d1(x));
  const d2 = r9(F.d2(x));
  const concave = d2 > 0 ? "up" : d2 < 0 ? "down" : "flat";
  const inflection = F.infl.some((q) => near(q, x));
  const ex = F.ext.find((e) => near(e.x, x));
  const extremum = ex ? ex.kind : null;
  useReportState(onState, { fn: name, x: r9(x), y, d1, d2, concave, inflection, extremum });

  const up = (t: number) => (F.d2(t) >= -1e-12 ? F.f(t) : NaN);
  const down = (t: number) => (F.d2(t) <= 1e-12 ? F.f(t) : NaN);
  const xs = F.pi ? piText(x) : fmtNum(x);
  const pad = (hi - lo) * 0.04;

  let status = "";
  if (inflection) status = "변곡점이에요 · 볼록한 방향이 여기서 바뀌어요";
  else if (concave === "up") status = "아래로 볼록(컵 ∪) · 접선이 반시계 방향으로 돌아요 · 기울기가 커져요";
  else if (concave === "down") status = "위로 볼록(뚜껑 ∩) · 접선이 시계 방향으로 돌아요 · 기울기가 작아져요";
  else if (near(x, lo) || near(x, hi)) status = "구간의 끝이에요";
  else status = "f″ = 0이지만 볼록한 방향은 바뀌지 않아요";

  return (
    <WidgetFrame
      hint="점 P를 옮기며 파란 접선이 어느 쪽으로 도는지 보세요"
      readout={
        <>
          <Readout label="접선의 기울기" tone="function">
            <Tex>{`f'(x) = ${sx(d1)}`}</Tex>
          </Readout>
          <Readout label="기울기의 변화율" tone="algebra">
            <Tex>{`f''(x) = ${sx(d2)}`}</Tex>
          </Readout>
          <Readout tone={inflection ? "gold" : concave === "up" ? "geometry" : concave === "down" ? "number" : "ink"} emphasis>
            {status}
          </Readout>
        </>
      }
      controls={
        <Slider
          label="점 P의 x좌표"
          value={x}
          onChange={setX}
          min={lo}
          max={hi}
          step={st}
          format={(v) => (F.pi ? piText(v) : fmtNum(v))}
          valueText={(v) => `x = ${F.pi ? piText(v) : fmtNum(v)}`}
          tone="function"
        />
      }
    >
      <div className="mb-1 text-center text-sm text-ink">
        <Tex>{F.tex}</Tex>
        <span className="ml-2 text-ink-soft">(x = {xs})</span>
      </div>
      <Stage xMin={lo - pad} xMax={hi + pad} yMin={F.y[0]} yMax={F.y[1]} aspect={0.5} grid axes label={`곡선 위의 점 P(${xs}, ${fmtNum(y)})와 접선`}>
        {p.colors ? (
          <>
            <FunctionPlot f={up} domain={[lo, hi]} tone="geometry" weight={3.5} />
            <FunctionPlot f={down} domain={[lo, hi]} tone="number" weight={3.5} />
          </>
        ) : (
          <FunctionPlot f={F.f} domain={[lo, hi]} tone="ink" weight={3} />
        )}
        <Line from={[x, y]} to={[x + 1, y + d1]} tone="function" weight={2} />
        {p.marks && F.infl.map((q) => <Point key={`i${q}`} x={q} y={F.f(q)} tone="gold" radius={5} />)}
        {p.marks && F.ext.map((e) => <Point key={`e${e.x}`} x={e.x} y={F.f(e.x)} tone="ink" radius={4} hollow />)}
        <Point x={x} y={y} tone="function" radius={6} />
        <Label x={x} y={y} place={d1 > 0 ? "nw" : "ne"} weight="bold">P</Label>
      </Stage>
      {p.slopeGraph && (
        <div className="mt-2">
          <p className="mb-0.5 text-center text-xs text-ink-soft">
            아래: 기울기 그래프 <Tex>{"y = f'(x)"}</Tex> (보라)
          </p>
          <Stage xMin={lo - pad} xMax={hi + pad} yMin={F.dy[0]} yMax={F.dy[1]} aspect={0.28} grid axes label="기울기 f′(x)의 그래프">
            <FunctionPlot f={F.d1} domain={[lo, hi]} tone="algebra" weight={2.5} />
            <Segment from={[x, 0]} to={[x, d1]} tone="function" dashed weight={1.5} />
            <Point x={x} y={d1} tone="algebra" radius={5} />
          </Stage>
        </div>
      )}
    </WidgetFrame>
  );
}
