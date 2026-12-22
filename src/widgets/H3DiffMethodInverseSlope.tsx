"use client";
/**
 * 거울에 비친 기울기(고3 미적분II 역함수의 미분법).
 * 그림 언어: 역함수의 그래프 = 직선 y = x 거울에 비친 그래프.
 * 점 P(a, b)에서 접선의 기울기 삼각형은 "가로 1(주황), 세로 m(보라)"인데, 거울에 비치면 가로와 세로가 서로 바뀌어
 * 거울 쪽 점 Q(b, a)에서는 "가로 m(보라), 세로 1(주황)"이 된다. 그래서 역함수의 기울기는 1/m.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
  Label,
  Line,
  ParametricPlot,
  Point,
  Polygon,
  Segment,
  Readout,
  Slider,
  Stage,
  Tex,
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
  title: "거울에 비친 기울기",
  description: "함수의 그래프 위의 점에서 기울기 삼각형을 그리고, 직선 y = x에 비친 역함수 쪽에서는 가로와 세로가 바뀌어 기울기가 역수가 되는 것을 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - fn: "x3+x"(f(x) = x³ + x) | "cube"(x³) | "exp"(eˣ, 역함수 ln x). 기본 "x3+x"
 * - a: 처음 P의 x좌표. 기본 0
 * - aRange: [최소, 최대, 간격]. 기본: 함수마다
 *
 * onState: { fn, a, b, m, inv }  P = (a, b = f(a)), m = f′(a), inv = (f⁻¹)′(b) = 1/m (m = 0이면 null)
 */
type Params = { fn?: string; a?: number; aRange?: number[] };

export interface H3DiffMethodInverseSlopeState {
  fn: string;
  a: number;
  b: number;
  m: number;
  inv: number | null;
}

type Fn = { f: (x: number) => number; d: (x: number) => number; tex: string; invTex: string; range: [number, number, number]; view: [number, number] };
const FNS: Record<string, Fn> = {
  "x3+x": { f: (x) => x ** 3 + x, d: (x) => 3 * x * x + 1, tex: "f(x) = x^{3} + x", invTex: "f^{-1}", range: [-1, 1.25, 0.25], view: [-3.6, 3.6] },
  cube: { f: (x) => x ** 3, d: (x) => 3 * x * x, tex: "f(x) = x^{3}", invTex: "f^{-1}(x) = \\sqrt[3]{x}", range: [-1.25, 1.25, 0.25], view: [-2.4, 2.4] },
  exp: { f: Math.exp, d: Math.exp, tex: "f(x) = e^{x}", invTex: "f^{-1}(x) = \\ln x", range: [-2, 1, 0.25], view: [-2.6, 3.4] },
};
const r9 = (v: number) => cleanFloat(Math.round(v * 1e9) / 1e9);
const num = (v: number) => (Number.isInteger(r9(v * 64)) ? texFrac(r9(v), { maxDen: 64 }) : fmtNum(v, { digits: 2 }).replace("−", "-"));

export default function H3DiffMethodInverseSlope({ params, onState }: WidgetProps<Params, H3DiffMethodInverseSlopeState>) {
  const p = withDefaults(params, { fn: "x3+x" as string, a: 0, aRange: undefined as number[] | undefined });
  const name = FNS[p.fn] ? p.fn : "x3+x";
  const F = FNS[name];
  const [lo, hi, st] = p.aRange && p.aRange.length === 3 && p.aRange[1] > p.aRange[0] && p.aRange[2] > 0 ? p.aRange : F.range;
  const [a, setA] = useState(() => clamp(roundTo(p.a, st, lo), lo, hi));
  const b = r9(F.f(a));
  const m = r9(F.d(a));
  const inv = m === 0 ? null : r9(1 / m);
  useReportState(onState, { fn: name, a, b, m, inv });

  const [vMin, vMax] = F.view;
  // 기울기 삼각형 크기: 세로가 너무 길지 않게
  const s = Math.min(1, 1.2 / Math.max(Math.abs(m), 0.001));
  const P: Vec2 = [a, b];
  const Q: Vec2 = [b, a];
  const pH: Vec2 = [a + s, b];
  const pV: Vec2 = [a + s, b + s * m];
  const qV: Vec2 = [b, a + s];
  const qH: Vec2 = [b + s * m, a + s];

  return (
    <WidgetFrame
      hint="점 P를 옮겨 보세요. 거울에 비친 삼각형은 가로와 세로가 바뀌어요"
      readout={
        <>
          <Readout label="P에서 f의 기울기" tone="function">
            <Tex>{`f'(${num(a)}) = \\frac{${num(m)}}{1} = ${num(m)}`}</Tex>
          </Readout>
          {inv !== null ? (
            <Readout label="Q에서 역함수의 기울기" tone="geometry" emphasis>
              <Tex>{`(f^{-1})'(${num(b)}) = \\frac{1}{${num(m)}} = ${num(inv)}`}</Tex>
            </Readout>
          ) : (
            <Readout tone="gold" emphasis>
              P의 접선이 가로선이라, 거울 쪽 Q의 접선은 세로선이에요 · 기울기가 없어요
            </Readout>
          )}
        </>
      }
      controls={
        <Slider label="점 P의 x좌표" value={a} onChange={setA} min={lo} max={hi} step={st} format={(v) => fmtNum(v)} tone="function" />
      }
    >
      <div className="mb-1 text-center text-sm text-ink">
        <Tex>{F.tex}</Tex>
        <span className="mx-2 text-ink-faint">·</span>
        <span className="text-strand-geometry">
          <Tex>{F.invTex}</Tex>
        </span>
      </div>
      <Stage xMin={vMin} xMax={vMax} yMin={vMin} yMax={vMax} grid axes label={`${josa(`P(${fmtNum(a)}, ${fmtNum(b)})`, "과/와")} 거울에 비친 Q(${fmtNum(b)}, ${fmtNum(a)})`}>
        <Line from={[0, 0]} to={[1, 1]} tone="faint" dashed weight={1.5} />
        <FunctionPlot f={F.f} tone="function" />
        <ParametricPlot xy={(t) => [F.f(t), t]} t={[vMin - 1, vMax + 1]} tone="geometry" weight={2.5} />
        {/* 접선 */}
        <Line from={P} to={[a + 1, b + m]} tone="function" weight={1.5} opacity={0.6} />
        {m !== 0 ? <Line from={Q} to={[b + m, a + 1]} tone="geometry" weight={1.5} opacity={0.6} /> : <Line from={Q} to={[b, a + 1]} tone="geometry" weight={1.5} opacity={0.6} />}
        {/* 기울기 삼각형: P 쪽(가로 주황, 세로 보라) */}
        <Polygon points={[P, pH, pV]} tone="function" fillTone="function" fillOpacity={0.12} weight={0} />
        <Polygon points={[P, pH]} closed={false} fill={false} tone="number" weight={4} />
        {m !== 0 && <Polygon points={[pH, pV]} closed={false} fill={false} tone="algebra" weight={4} />}
        {/* Q 쪽(세로 주황, 가로 보라) */}
        <Polygon points={[Q, qV, qH]} tone="geometry" fillTone="geometry" fillOpacity={0.12} weight={0} />
        <Polygon points={[Q, qV]} closed={false} fill={false} tone="number" weight={4} />
        {m !== 0 && <Polygon points={[qV, qH]} closed={false} fill={false} tone="algebra" weight={4} />}
        {/* 대응 점선 */}
        <Segment from={P} to={Q} tone="faint" dashed weight={1.2} />
        <Point x={a} y={b} tone="function" radius={6} />
        <Point x={b} y={a} tone="geometry" radius={6} />
        <Label x={a} y={b} place="nw" tone="function" weight="bold">P</Label>
        <Label x={b} y={a} place="se" tone="geometry" weight="bold">Q</Label>
      </Stage>
    </WidgetFrame>
  );
}
