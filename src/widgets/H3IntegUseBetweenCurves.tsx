"use client";
/**
 * 넓이·부피·거리(고3, 미적분II) — 두 곡선 사이의 넓이. "막대 길이 = 위 − 아래".
 * - 위 곡선(파랑)과 아래 곡선(보라) 사이를 n개의 초록 막대로 자른다. 막대 하나의 길이(금색)는
 *   막대 가운데에서 잰 (위 곡선의 값) − (아래 곡선의 값), 폭(청록)은 Δx.
 * - "함께 옮기기" c로 두 곡선을 똑같이 올리고 내려도(x축 아래로 내려가도) 막대 길이와 넓이는 그대로다.
 * - preset "line-parabola": 위 y = mx + c, 아래 y = x² + c, 교점 x = 0, m, 넓이 m³/6
 *   preset "sqrt-square":   위 y = √x + c, 아래 y = x² + c, 교점 x = 0, 1, 넓이 1/3
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
  Label,
  Point,
  Readout,
  Rect,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  isLocked,
  roundTo,
  texFrac,
  useReportState,
  withDefaults,
} from "@/widgets/kit";
import { ColorTex, texNice } from "./H3IntegUseStripSum";

export const meta: WidgetMeta = {
  title: "두 곡선 사이를 막대로",
  description: "두 곡선 사이를 막대로 잘라, 막대 길이 = 위 − 아래를 더하면 넓이가 되는 것을 봐요. 두 곡선을 함께 옮겨도 넓이는 그대로예요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - preset: "line-parabola" | "sqrt-square". 기본 "line-parabola"
 * - m: 직선의 기울기(line-parabola). 기본 1 / mRange: [0.5, 3.5, 0.5]
 * - c: 두 곡선을 함께 옮긴 양. 기본 0 / cRange: [-4, 2, 0.5]
 * - n: 막대 개수. 기본 8 / nMax: 40
 * - lock: true | ["m", "c", "n"]. 기본 []
 * - showArea: 막대 합과 넓이 값을 보여 준다. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-1, 4, -5, 13]
 *
 * onState: { preset, m, c, n, a, b, approx, area }
 */
type Params = {
  preset?: string;
  m?: number;
  mRange?: number[];
  c?: number;
  cRange?: number[];
  n?: number;
  nMax?: number;
  lock?: boolean | string[];
  showArea?: boolean;
  view?: number[];
};

export interface H3IntegUseBetweenCurvesState {
  preset: string;
  m: number;
  c: number;
  n: number;
  a: number;
  b: number;
  approx: number;
  area: number;
}

export default function H3IntegUseBetweenCurves({ params, onState }: WidgetProps<Params, H3IntegUseBetweenCurvesState>) {
  const p = withDefaults(params, {
    preset: "line-parabola",
    m: 1,
    mRange: [0.5, 3.5, 0.5] as number[],
    c: 0,
    cRange: [-4, 2, 0.5] as number[],
    n: 8,
    nMax: 40,
    lock: [] as boolean | string[],
    showArea: true,
    view: [-1, 4, -5, 13] as number[],
  });
  const preset = p.preset === "sqrt-square" ? "sqrt-square" : "line-parabola";
  const lk = (k: string) => isLocked(p.lock, k);
  const mR = p.mRange.length === 3 && p.mRange[1] > p.mRange[0] && p.mRange[2] > 0 ? p.mRange : [0.5, 3.5, 0.5];
  const cR = p.cRange.length === 3 && p.cRange[1] > p.cRange[0] && p.cRange[2] > 0 ? p.cRange : [-4, 2, 0.5];
  const nMax = Math.max(1, Math.round(p.nMax));

  const [m, setM] = useState(() => cleanFloat(clamp(roundTo(p.m, mR[2], 0), mR[0], mR[1])));
  const [c, setC] = useState(() => cleanFloat(clamp(roundTo(p.c, cR[2], 0), cR[0], cR[1])));
  const [n, setN] = useState(() => clamp(Math.round(p.n), 1, nMax));

  const top = preset === "line-parabola" ? (x: number) => m * x + c : (x: number) => (x >= 0 ? Math.sqrt(x) + c : NaN);
  const bot = (x: number) => x * x + c;
  const a = 0;
  const b = preset === "line-parabola" ? m : 1;
  const area = preset === "line-parabola" ? (m * m * m) / 6 : 1 / 3;
  const dx = (b - a) / n;
  const mids = Array.from({ length: n }, (_, i) => a + (i + 0.5) * dx);
  const approx = mids.reduce((s, x) => s + (top(x) - bot(x)) * dx, 0);
  const r6 = (v: number) => Math.round(v * 1e6) / 1e6;
  useReportState(onState, { preset, m, c, n, a, b, approx: r6(approx), area: r6(area) });

  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-1, 4, -5, 13];
  const cTex = c === 0 ? "" : ` ${c > 0 ? "+" : "-"} ${texFrac(Math.abs(c))}`;
  const topTex = preset === "line-parabola" ? `y = ${m === 1 ? "" : texFrac(m)}x${cTex}` : `y = \\sqrt{x}${cTex}`;
  const botTex = `y = x^{2}${cTex}`;
  const diffTex = preset === "line-parabola" ? `${m === 1 ? "" : texFrac(m)}x - x^{2}` : `\\sqrt{x} - x^{2}`;
  const km = Math.floor(n / 2); // 표시할 막대(가운데쯤)
  const xm = mids[km];

  return (
    <WidgetFrame
      hint={lk("c") ? "슬라이더를 움직여 보세요" : "두 곡선을 함께 위아래로 옮겨 보세요"}
      readout={
        <>
          <Readout label="위 곡선" tone="function">
            <Tex>{topTex}</Tex>
          </Readout>
          <Readout label="아래 곡선" tone="algebra">
            <Tex>{botTex}</Tex>
          </Readout>
          <Readout label="만나는 곳">
            <Tex>{`x = 0,\\ x = ${texFrac(b)}`}</Tex>
          </Readout>
          <Readout label="막대 하나의 길이">
            <span className="inline-flex flex-wrap items-baseline gap-x-1">
              <ColorTex t="function">{"(\\text{위})"}</ColorTex>
              <Tex>-</Tex>
              <ColorTex t="algebra">{"(\\text{아래})"}</ColorTex>
              <Tex>=</Tex>
              <ColorTex t="gold">{diffTex}</ColorTex>
            </span>
          </Readout>
          {p.showArea && (
            <>
              <Readout label={`막대 ${n}개의 넓이 합`} tone="geometry" emphasis>
                {fmtNum(approx, { digits: 4 })}
              </Readout>
              <Readout label="넓이" tone="function" emphasis>
                <Tex>{`\\int_{0}^{${texFrac(b)}} (${diffTex})\\,dx = ${texNice(area)}`}</Tex>
              </Readout>
            </>
          )}
        </>
      }
      controls={
        <>
          {preset === "line-parabola" && !lk("m") && (
            <Slider label="직선의 기울기 m" value={m} onChange={setM} min={mR[0]} max={mR[1]} step={mR[2]} tone="function" format={(v) => fmtNum(v)} />
          )}
          {!lk("c") && <Slider label="두 곡선 함께 옮기기" value={c} onChange={setC} min={cR[0]} max={cR[1]} step={cR[2]} tone="ink" format={(v) => fmtNum(v)} />}
          {!lk("n") && <Slider label="막대 개수 n" value={n} onChange={(v) => setN(Math.round(v))} min={1} max={nMax} step={1} tone="geometry" />}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={0.75} grid axes label={`위 곡선 ${topTex}, 아래 곡선 ${botTex} 사이를 ${n}개의 막대로 자른 그림`}>
        {mids.map((x, i) => (
          <Rect key={i} x={x - dx / 2} y={bot(x)} width={dx} height={top(x) - bot(x)} tone="geometry" fillOpacity={0.3} weight={n > 30 ? 0.5 : 1.1} />
        ))}
        <FunctionPlot f={bot} tone="algebra" weight={2.75} />
        <FunctionPlot f={top} tone="function" weight={2.75} />
        <Point x={a} y={top(a)} tone="ink" radius={3.5} />
        <Point x={b} y={top(b)} tone="ink" radius={3.5} />
        {n <= 20 && xm != null && (
          <>
            <Segment from={[xm, bot(xm)]} to={[xm, top(xm)]} tone="gold" weight={4} />
            <Label x={xm} y={(bot(xm) + top(xm)) / 2} place="e" tone="gold" size={12} weight="bold" gap={6}>
              위 − 아래
            </Label>
            <Segment from={[xm - dx / 2, bot(xm)]} to={[xm + dx / 2, bot(xm)]} tone="brand" weight={3.5} />
            <Label x={xm} y={bot(xm)} place="s" tone="brand" size={13} tex="\Delta x" />
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}
