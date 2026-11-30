"use client";
/**
 * 정적분과 급수(고3, 미적분II). "급수를 막대 그림으로 읽기".
 * - 위에 목표 급수 lim Σ (폭)·f(시작 + 폭·k/n) 이 적혀 있다.
 * - 학생은 구간의 왼쪽 끝 a(보라)와 오른쪽 끝 b(보라)를 옮긴다. 그 구간을 n등분한 막대(초록)와
 *   그 막대 넓이의 합을 Σ로 쓴 식(주황 높이 × 청록 폭)이 바로 바뀐다.
 * - 내 식이 목표 식과 같아지면(폭 b − a, 시작점 a가 모두 맞으면) 그 급수 = ∫_a^b f(x)dx 로 읽힌다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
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
  texFrac,
  withDefaults,
  useReportState,
} from "@/widgets/kit";
import { BarPiece, ColorTex, INTEG_FNS, SigmaFormula, dxTex, fnOf, texNice, xkTex } from "./H3IntegUseStripSum";

export const meta: WidgetMeta = {
  title: "급수를 막대로 읽기",
  description: "구간의 양 끝을 옮겨 내 막대 넓이의 합이 목표 급수와 같아지게 하고, 그 급수가 어떤 정적분인지 읽어요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - fn: "x" | "x2" | "x3" | "sqrt" | "recip". 기본 "x2"
 * - targetA, targetB: 목표 급수가 나타내는 구간. 기본 1, 3
 * - a, b: 처음 구간. 기본 0, 1
 * - range: [min, max] 슬라이더 범위. 기본 [0, 5]
 * - step: 슬라이더 간격. 기본 0.5
 * - n: 그림의 막대 개수. 기본 6
 * - view: [xMin, xMax, yMin, yMax]. 기본 자동
 *
 * onState: { fn, a, b, ta, tb, widthOk, startOk, match, value }
 */
type Params = {
  fn?: string;
  targetA?: number;
  targetB?: number;
  a?: number;
  b?: number;
  range?: number[];
  step?: number;
  n?: number;
  view?: number[];
};

export interface H3IntegUseSeriesReaderState {
  fn: string;
  a: number;
  b: number;
  ta: number;
  tb: number;
  widthOk: boolean;
  startOk: boolean;
  match: boolean;
  value: number;
}

const eq = (u: number, v: number) => Math.abs(u - v) < 1e-9;

export default function H3IntegUseSeriesReader({ params, onState }: WidgetProps<Params, H3IntegUseSeriesReaderState>) {
  const p = withDefaults(params, {
    fn: "x2",
    targetA: 1,
    targetB: 3,
    a: 0,
    b: 1,
    range: [0, 5] as number[],
    step: 0.5,
    n: 6,
    view: undefined as number[] | undefined,
  });
  const fnKey = p.fn in INTEG_FNS ? p.fn : "x2";
  const F = fnOf(fnKey);
  const st = p.step > 0 ? p.step : 0.5;
  const R = p.range.length === 2 && p.range[1] > p.range[0] ? p.range : [0, 5];
  const lo = F.open ? Math.max(R[0], F.min + st) : Math.max(R[0], F.min);
  const hi = R[1];
  const snap = (v: number) => cleanFloat(clamp(roundTo(v, st, 0), lo, hi));
  const n = clamp(Math.round(p.n), 1, 40);

  const [a, setA] = useState(() => snap(Math.min(p.a, hi - st)));
  const [b, setB] = useState(() => Math.max(snap(p.b), cleanFloat(snap(Math.min(p.a, hi - st)) + st)));
  const ta = p.targetA;
  const tb = p.targetB;
  const widthOk = eq(b - a, tb - ta);
  const startOk = eq(a, ta);
  const match = widthOk && startOk;
  const value = F.F(b) - F.F(a);
  useReportState(onState, { fn: fnKey, a, b, ta, tb, widthOk, startOk, match, value: Math.round(value * 1e6) / 1e6 });

  // 보기 범위
  let fMax = 0;
  for (let i = 0; i <= 80; i++) {
    const v = F.f(lo + ((hi - lo) * i) / 80);
    if (Number.isFinite(v)) fMax = Math.max(fMax, v);
  }
  const span = hi - lo;
  const auto = [Math.min(0, lo) - span * 0.06, hi + span * 0.06, -fMax * 0.12, fMax * 1.12];
  const [xMin, xMax, yMin, yMax] = p.view && p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : auto;

  const dx = (b - a) / n;
  const ks = Array.from({ length: n }, (_, i) => i + 1);
  const tw = cleanFloat(tb - ta);
  const txk = xkTex(ta, tw);
  const yBar = yMin + (yMax - yMin) * 0.05;

  return (
    <WidgetFrame
      hint="보라 슬라이더로 구간의 양 끝을 옮겨 보세요"
      readout={
        <>
          <Readout label="목표 급수">
            <span className="inline-flex flex-wrap items-baseline gap-x-1">
              <Tex>{"\\lim_{n\\to\\infty}\\sum_{k=1}^{n}"}</Tex>
              <ColorTex t="brand">{dxTex(tw)}</ColorTex>
              <ColorTex t="gold">{F.at(txk.tex, txk.simple)}</ColorTex>
            </span>
          </Readout>
          <Readout label="내 막대 넓이의 합">
            <SigmaFormula fn={F} a={a} b={b} lim widthFirst />
          </Readout>
          <Readout label="폭" tone={widthOk ? "good" : "brand"} emphasis={widthOk}>
            <Tex>{`b - a = ${texFrac(cleanFloat(b - a))}`}</Tex>
            <span className="ml-1 text-xs">{widthOk ? "목표와 같아요" : "목표와 달라요"}</span>
          </Readout>
          <Readout label="시작점" tone={startOk ? "good" : "algebra"} emphasis={startOk}>
            <Tex>{`a = ${texFrac(a)}`}</Tex>
            <span className="ml-1 text-xs">{startOk ? "목표와 같아요" : "목표와 달라요"}</span>
          </Readout>
          {match && (
            <Readout label="읽어 낸 정적분" tone="function" emphasis>
              <Tex>{`\\int_{${texFrac(a)}}^{${texFrac(b)}} ${F.tex}\\,dx = ${texNice(value)}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Slider label="왼쪽 끝 a" value={a} onChange={(v) => setA(cleanFloat(Math.min(v, b - st)))} min={lo} max={hi - st} step={st} tone="algebra" format={(v) => fmtNum(v)} />
          <Slider label="오른쪽 끝 b" value={b} onChange={(v) => setB(cleanFloat(Math.max(v, a + st)))} min={lo + st} max={hi} step={st} tone="algebra" format={(v) => fmtNum(v)} />
        </>
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        aspect={0.6}
        grid
        axes
        label={`곡선 y = ${F.tex.replace(/[\\{}]/g, "")}, 구간 ${fmtNum(a)}부터 ${fmtNum(b)}까지를 ${n}개의 막대로 자른 그림`}
      >
        {ks.map((k) => (
          <BarPiece key={k} f={F.f} xl={a + (k - 1) * dx} xr={a + k * dx} h={F.f(a + k * dx)} />
        ))}
        <FunctionPlot f={F.f} weight={2.75} />
        {/* 구간: 보라 양 끝, 청록 폭 */}
        <Segment from={[a, yMin]} to={[a, yMax]} tone="algebra" weight={2} dashed />
        <Segment from={[b, yMin]} to={[b, yMax]} tone="algebra" weight={2} dashed />
        <Segment from={[a, yBar]} to={[b, yBar]} tone="brand" weight={3.5} />
      </Stage>
    </WidgetFrame>
  );
}
