"use client";
/**
 * 넓이로 보는 곱의 미분(고2 미적분I, 도함수).
 * 가로 f(x), 세로 g(x)인 직사각형의 넓이가 f(x)g(x). x가 h만큼 늘면 가로는 Δf, 세로는 Δg만큼 늘어
 * 넓이가 오른쪽 초록 띠(Δf × g) + 위쪽 보라 띠(f × Δg) + 귀퉁이 주황 조각(Δf × Δg)만큼 커진다.
 * h를 줄이면 귀퉁이 조각은 두 띠보다 훨씬 빨리 작아진다: 그래서 {f g}′ = f′g + f g′.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Label, Readout, Rect, Slider, Stage, Tex, WidgetFrame, clamp, cleanFloat, fmtNum, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "넓이로 보는 곱의 미분",
  description: "가로 f(x), 세로 g(x)인 직사각형에서 x가 조금 늘 때 넓이가 어떻게 늘어나는지 띠 두 개와 귀퉁이로 나눠 봐요.",
  strand: "function",
  lab: true,
};

type Preset = { f: (x: number) => number; g: (x: number) => number; df: (x: number) => number; dg: (x: number) => number; ftex: string; gtex: string; x: [number, number]; size: number };
const PRESETS: Record<string, Preset> = {
  // x · x = x²
  sq: { f: (x) => x, g: (x) => x, df: () => 1, dg: () => 1, ftex: "x", gtex: "x", x: [0.5, 3], size: 4.4 },
  // (x + 1) · 2x
  mix: { f: (x) => x + 1, g: (x) => 2 * x, df: () => 1, dg: () => 2, ftex: "x + 1", gtex: "2x", x: [0.5, 2], size: 5.6 },
};
const HS = [1, 0.5, 0.25, 0.1, 0.01];

/**
 * params
 * - pair: "sq"(f = g = x) | "mix"(f = x + 1, g = 2x). 기본 "sq"
 * - x: 처음 x. 기본 1.5(sq), 1(mix)
 * - step: 처음 h 단계(0~4: h = 1, 0.5, 0.25, 0.1, 0.01). 기본 0
 *
 * onState: { pair, x, h, strips, corner, rate }
 *   strips = 두 띠 넓이의 합 ÷ h, corner = 귀퉁이 넓이 ÷ h, rate = (늘어난 넓이) ÷ h
 */
type Params = { pair?: string; x?: number; step?: number };

export interface H2LimitProductAreaState {
  pair: string;
  x: number;
  h: number;
  strips: number;
  corner: number;
  rate: number;
}

const r4 = (v: number) => cleanFloat(Math.round(v * 1e4) / 1e4);

export default function H2LimitProductArea({ params, onState }: WidgetProps<Params, H2LimitProductAreaState>) {
  const r = withDefaults(params, { pair: "sq" as string, x: undefined as number | undefined, step: 0 });
  const key = PRESETS[r.pair] ? r.pair : "sq";
  const P = PRESETS[key];
  const [x, setX] = useState(() => clamp(Math.round((r.x ?? (key === "sq" ? 1.5 : 1)) * 2) / 2, P.x[0], P.x[1]));
  const [si, setSi] = useState(() => clamp(Math.round(r.step), 0, HS.length - 1));
  const h = HS[si];
  const F = P.f(x), G = P.g(x);
  const dF = cleanFloat(P.f(x + h) - F), dG = cleanFloat(P.g(x + h) - G);
  const right = dF * G, top = F * dG, corner = dF * dG;
  const strips = r4((right + top) / h);
  const cornerRate = r4(corner / h);
  const rate = r4((P.f(x + h) * P.g(x + h) - F * G) / h);
  useReportState(onState, { pair: key, x, h, strips, corner: cornerRate, rate });

  const exact = P.df(x) * G + F * P.dg(x);
  const pf = (t: string) => (t.includes(" ") ? `(${t})` : t);
  const tx = (v: number) => fmtNum(v, { digits: 4 }).replace(/−/g, "-");

  return (
    <WidgetFrame
      hint="'늘리는 양 h'를 오른쪽으로 옮겨 h를 줄여 보세요. 주황 귀퉁이는 띠보다 얼마나 빨리 작아지나요?"
      readout={
        <>
          <Readout label="넓이" tone="function">
            <Tex>{`f(x)\\,g(x) = ${pf(P.ftex)} \\times ${pf(P.gtex)}`}</Tex>
          </Readout>
          <Readout label="초록 띠 ÷ h" tone="geometry">
            <Tex>{`\\frac{\\Delta f \\times g}{h} = ${tx(right / h)}`}</Tex>
          </Readout>
          <Readout label="보라 띠 ÷ h" tone="algebra">
            <Tex>{`\\frac{f \\times \\Delta g}{h} = ${tx(top / h)}`}</Tex>
          </Readout>
          <Readout label="주황 귀퉁이 ÷ h" tone="gold" emphasis>
            <Tex>{`\\frac{\\Delta f \\times \\Delta g}{h} = ${tx(cornerRate)}`}</Tex>
          </Readout>
          <Readout label="늘어난 넓이 ÷ h">
            <Tex>{tx(rate)}</Tex>
          </Readout>
          <Readout label="h를 0에 다가가게 하면" tone="function">
            <Tex>{`f'g + fg' = ${tx(exact)}`}</Tex>
          </Readout>
        </>
      }
      controls={
        <>
          <Slider label={<Tex>x</Tex>} ariaLabel="x" value={x} onChange={setX} min={P.x[0]} max={P.x[1]} step={0.5} tone="function" />
          <Slider
            label="늘리는 양 h"
            value={si}
            onChange={(v) => setSi(Math.round(v))}
            min={0}
            max={HS.length - 1}
            step={1}
            format={(v) => `h = ${fmtNum(HS[Math.round(v)] ?? 1, { digits: 3 })}`}
            valueText={(v) => `h ${fmtNum(HS[Math.round(v)] ?? 1, { digits: 3 })}`}
            tone="gold"
          />
        </>
      }
    >
      <Stage xMin={-0.6} xMax={P.size + 0.3} yMin={-0.6} yMax={P.size + 0.3} maxHeight={380} label="가로 f(x), 세로 g(x)인 직사각형과 늘어난 띠">
        <Rect x={0} y={0} width={F} height={G} tone="function" fillOpacity={0.15} weight={2} />
        <Rect x={F} y={0} width={dF} height={G} tone="geometry" fillOpacity={0.45} weight={1.5} />
        <Rect x={0} y={G} width={F} height={dG} tone="algebra" fillOpacity={0.45} weight={1.5} />
        <Rect x={F} y={G} width={dF} height={dG} tone="gold" fillOpacity={0.7} weight={1.5} />
        <Label x={F / 2} y={0} place="s" tone="function" size={13}>{`f(x) = ${fmtNum(F)}`}</Label>
        <Label x={0} y={G / 2} place="w" tone="function" size={13}>{`g(x) = ${fmtNum(G)}`}</Label>
        <Label x={F + dF / 2} y={0} place="s" tone="geometry" size={12}>{`Δf`}</Label>
        <Label x={0} y={G + dG / 2} place="w" tone="algebra" size={12}>{`Δg`}</Label>
      </Stage>
    </WidgetFrame>
  );
}
