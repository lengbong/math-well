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
  josa,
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
 * - chord: 접선 대신 곡선 위의 두 점 P, Q를 잇는 선분(현)을 보인다(볼록의 정의). Q 슬라이더가 생긴다. 기본 false
 * - q: 처음 Q의 x좌표(chord일 때). 기본: P에서 오른쪽으로 네 칸
 * - marks: 변곡점(분홍. 주황은 위로 볼록인 곡선의 색이라 쓰지 않는다)과 극점(검정)을 표시할지. 기본 false
 *
 * onState: { fn, x, y, d1, d2, concave: "up" | "down" | "flat", inflection, extremum: "max" | "min" | null }
 *   concave "up" = 아래로 볼록(f″ > 0), "down" = 위로 볼록(f″ < 0). inflection = P가 변곡점.
 *   extremum = P에서 f′ = 0이고 극대/극소인지.
 *   chord일 때 더: q(Q의 x좌표), chordSide: "below"(P와 Q 사이의 곡선이 선분보다 아래 = 아래로 볼록) | "above" | "mixed" | "none"(P = Q)
 */
type Params = { fn?: string; x?: number; slopeGraph?: boolean; colors?: boolean; marks?: boolean; chord?: boolean; q?: number };

export interface H3DiffMethodConcavityState {
  fn: string;
  x: number;
  y: number;
  d1: number;
  d2: number;
  concave: "up" | "down" | "flat";
  inflection: boolean;
  extremum: "max" | "min" | null;
  q?: number;
  chordSide?: "below" | "above" | "mixed" | "none";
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
  xexp: { f: (x) => x * Math.exp(-x), d1: (x) => (1 - x) * Math.exp(-x), d2: (x) => (x - 2) * Math.exp(-x), tex: "y = xe^{-x}", dom: [-0.5, 5, 0.25], x0: 0.5, y: [-0.9, 0.6], dy: [-0.4, 2.6], pi: false, infl: [2], ext: [{ x: 1, kind: "max" }] },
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
  const p = withDefaults(params, { fn: "cubic" as string, x: undefined as number | undefined, slopeGraph: true, colors: true, marks: false, chord: false, q: undefined as number | undefined });
  const name = FNS[p.fn] ? p.fn : "cubic";
  const F = FNS[name];
  const [lo, hi, st] = F.dom;
  const [x, setX] = useState(() => clamp(roundTo(p.x ?? F.x0, st, lo), lo, hi));
  const [qx, setQx] = useState(() => clamp(roundTo(p.q ?? (p.x ?? F.x0) + 4 * st, st, lo), lo, hi));
  const qy = r9(F.f(qx));
  const y = r9(F.f(x));
  const d1 = r9(F.d1(x));
  const d2 = r9(F.d2(x));
  const concave = d2 > 0 ? "up" : d2 < 0 ? "down" : "flat";
  const inflection = F.infl.some((q) => near(q, x));
  const ex = F.ext.find((e) => near(e.x, x));
  const extremum = ex ? ex.kind : null;
  // 현 PQ: 두 점 사이에서 곡선이 선분보다 아래인지 위인지(간격 st의 1/8마다 본다)
  let chordSide: "below" | "above" | "mixed" | "none" = "none";
  if (p.chord && !near(x, qx)) {
    const [a, b] = x < qx ? [x, qx] : [qx, x];
    let below = false, above = false;
    for (let t = a + st / 8; t < b - 1e-9; t += st / 8) {
      const gap = F.f(t) - (y + ((qy - y) * (t - x)) / (qx - x));
      if (gap < -1e-9) below = true;
      else if (gap > 1e-9) above = true;
    }
    chordSide = below && above ? "mixed" : below ? "below" : above ? "above" : "none";
  }
  useReportState(onState, p.chord ? { fn: name, x: r9(x), y, d1, d2, concave, inflection, extremum, q: r9(qx), chordSide } : { fn: name, x: r9(x), y, d1, d2, concave, inflection, extremum });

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

  // P와 Q 사이에 변곡점이 끼어 있으면, 곡선이 선분의 한쪽에만 있어도 그 구간이 한 방향으로 볼록한 것은 아니다
  const [ca, cb] = x < qx ? [x, qx] : [qx, x];
  const chordCross = p.chord && F.infl.some((t) => t > ca + 1e-7 && t < cb - 1e-7);
  const chordStatus =
    chordCross && (chordSide === "below" || chordSide === "above")
      ? `P와 Q 사이의 곡선이 선분 PQ보다 ${chordSide === "below" ? "아래" : "위"}에 있지만, 그 사이에 볼록한 방향이 바뀌는 곳이 끼어 있어요`
      : chordSide === "below"
        ? "P와 Q 사이의 곡선이 선분 PQ보다 아래에 있어요 · 아래로 볼록(컵 ∪)"
        : chordSide === "above"
          ? "P와 Q 사이의 곡선이 선분 PQ보다 위에 있어요 · 위로 볼록(뚜껑 ∩)"
          : chordSide === "mixed"
            ? "P와 Q 사이에서 곡선이 선분 PQ를 넘나들어요 · 볼록한 방향이 바뀌는 곳이 끼어 있어요"
            : "P와 Q를 서로 다른 곳에 놓아 보세요";
  const qs = F.pi ? piText(qx) : fmtNum(qx);

  return (
    <WidgetFrame
      hint={p.chord ? "점 P와 Q를 옮기며 그 사이의 곡선이 분홍 선분 PQ보다 위에 있는지 아래에 있는지 보세요" : "점 P를 옮기며 파란 접선이 어느 쪽으로 도는지 보세요"}
      readout={
        p.chord ? (
          <Readout tone={chordCross ? "ink" : chordSide === "below" ? "geometry" : chordSide === "above" ? "number" : "ink"} emphasis>
            {chordStatus}
          </Readout>
        ) : (
        <>
          <Readout label="접선의 기울기" tone="function">
            <Tex>{`f'(x) = ${sx(d1)}`}</Tex>
          </Readout>
          <Readout label="기울기의 변화율" tone="algebra">
            <Tex>{`f''(x) = ${sx(d2)}`}</Tex>
          </Readout>
          <Readout tone={inflection ? "data" : concave === "up" ? "geometry" : concave === "down" ? "number" : "ink"} emphasis>
            {status}
          </Readout>
        </>
        )
      }
      controls={
        <>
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
        {p.chord && (
          <Slider
            label="점 Q의 x좌표"
            value={qx}
            onChange={setQx}
            min={lo}
            max={hi}
            step={st}
            format={(v) => (F.pi ? piText(v) : fmtNum(v))}
            valueText={(v) => `x = ${F.pi ? piText(v) : fmtNum(v)}`}
            tone="data"
          />
        )}
        </>
      }
    >
      <div className="mb-1 text-center text-sm text-ink">
        <Tex>{F.tex}</Tex>
        {!p.chord && <span className="ml-2 text-ink-soft">(x = {xs})</span>}
      </div>
      <Stage xMin={lo - pad} xMax={hi + pad} yMin={F.y[0]} yMax={F.y[1]} aspect={0.5} grid axes label={p.chord ? `곡선 위의 두 점 P(${xs}, ${fmtNum(y)}), ${josa(`Q(${qs}, ${fmtNum(qy)})`, "과/와")} 선분 PQ` : `곡선 위의 점 ${josa(`P(${xs}, ${fmtNum(y)})`, "과/와")} 접선`}>
        {p.colors ? (
          <>
            <FunctionPlot f={up} domain={[lo, hi]} tone="geometry" weight={3.5} />
            <FunctionPlot f={down} domain={[lo, hi]} tone="number" weight={3.5} />
          </>
        ) : (
          <FunctionPlot f={F.f} domain={[lo, hi]} tone="ink" weight={3} />
        )}
        {p.chord ? (
          !near(x, qx) && <Segment from={[x, y]} to={[qx, qy]} tone="data" weight={2.5} />
        ) : (
          <Line from={[x, y]} to={[x + 1, y + d1]} tone="function" weight={2} />
        )}
        {p.marks && F.infl.map((q) => <Point key={`i${q}`} x={q} y={F.f(q)} tone="data" radius={5} />)}
        {p.marks && F.ext.map((e) => <Point key={`e${e.x}`} x={e.x} y={F.f(e.x)} tone="ink" radius={4} hollow />)}
        <Point x={x} y={y} tone="function" radius={6} />
        <Label x={x} y={y} place={p.chord ? (x <= qx ? "nw" : "ne") : d1 > 0 ? "nw" : "ne"} weight="bold">P</Label>
        {p.chord && (
          <>
            <Point x={qx} y={qy} tone="data" radius={6} />
            <Label x={qx} y={qy} place={x <= qx ? "ne" : "nw"} weight="bold">Q</Label>
          </>
        )}
      </Stage>
      {p.slopeGraph && (
        <div className="mt-2">
          <p className="mb-0.5 text-center text-xs text-ink-soft">
            아래: 기울기 그래프 <Tex>{"y = f'(x)"}</Tex> (보라)
          </p>
          <Stage xMin={lo - pad} xMax={hi + pad} yMin={F.dy[0]} yMax={F.dy[1]} aspect={0.28} grid axes={{ format: (v, ax) => (ax === "x" && d1 < 0 && near(v, x) ? "" : fmtNum(v)) }} label="기울기 f′(x)의 그래프">
            {/* 점이 x축 바로 아래에 오면 그 자리 눈금 숫자를 가리므로, 그 숫자 하나는 쓰지 않는다(위 그림에 같은 눈금이 있다) */}
            <FunctionPlot f={F.d1} domain={[lo, hi]} tone="algebra" weight={2.5} />
            <Segment from={[x, 0]} to={[x, d1]} tone="function" dashed weight={1.5} />
            <Point x={x} y={d1} tone="algebra" radius={5} />
          </Stage>
        </div>
      )}
    </WidgetFrame>
  );
}
