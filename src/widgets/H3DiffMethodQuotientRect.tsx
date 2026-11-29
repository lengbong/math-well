"use client";
/**
 * 넓이 = 가로 × 세로 직사각형(고3 미적분II 몫의 미분법).
 * 그림 언어: 분수 꼴 함수 q = f/g를 "넓이가 f, 가로가 g인 직사각형의 세로"로 본다.
 * x를 h만큼 늘리면 넓이가 Δf만큼 늘어나는데, 그 늘어난 넓이는 파란 오른쪽 띠(세로 q × Δg)와
 * 분홍 위쪽 띠(가로 g × Δq)와 아주 작은 모서리로 나뉜다. 그래서 Δq ≈ (Δf − q·Δg) ÷ g이고,
 * h → 0이면 q′ = (f′g − fg′) / g².
 * 세로가 줄어들면(Δq < 0) 위쪽 띠는 빨간 점선으로 "잘려 나간 띠"가 된다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Label, Polygon, Readout, Slider, Stage, Tex, WidgetFrame, clamp, cleanFloat, fmtNum, roundTo, texFrac, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "넓이 = 가로 × 세로 직사각형",
  description: "분수 꼴 함수 f/g를 넓이 f, 가로 g인 직사각형의 세로로 보고, x가 조금 늘 때 늘어난 넓이를 오른쪽 띠와 위쪽 띠로 나눠 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - num: 넓이 f(x)의 이름("1" | "x" | "x2" | "x+3"). 기본 "x2"
 * - den: 가로 g(x)의 이름("x" | "x+1" | "x2+1"). 기본 "x+1"
 * - x: 처음 x. 기본 1
 * - xRange: [최소, 최대, 간격]. 기본 [0.5, 3, 0.25]
 * - hIndex: 처음 h 번호(H_LIST: 0.5, 0.25, 0.1, 0.01). 기본 0
 *
 * onState: { x, h, f, g, q, df, dg, dq, rightStrip, topStrip, corner, slope, qStill }
 *   rightStrip = q·Δg, topStrip = g·Δq, corner = Δg·Δq (세 넓이의 합 = Δf).
 *   slope = h → 0일 때의 q′(x) = (f′g − fg′)/g². qStill = slope가 0(세로가 멈춤).
 */
type Params = { num?: string; den?: string; x?: number; xRange?: number[]; hIndex?: number };

export interface H3DiffMethodQuotientRectState {
  x: number;
  h: number;
  f: number;
  g: number;
  q: number;
  df: number;
  dg: number;
  dq: number;
  rightStrip: number;
  topStrip: number;
  corner: number;
  slope: number;
  qStill: boolean;
}

type Fn = { f: (v: number) => number; d: (v: number) => number; tex: string; dtex: string };
const NUM: Record<string, Fn> = {
  "1": { f: () => 1, d: () => 0, tex: "1", dtex: "0" },
  x: { f: (v) => v, d: () => 1, tex: "x", dtex: "1" },
  x2: { f: (v) => v * v, d: (v) => 2 * v, tex: "x^{2}", dtex: "2x" },
  "x+3": { f: (v) => v + 3, d: () => 1, tex: "x+3", dtex: "1" },
};
const DEN: Record<string, Fn> = {
  x: { f: (v) => v, d: () => 1, tex: "x", dtex: "1" },
  "x+1": { f: (v) => v + 1, d: () => 1, tex: "x+1", dtex: "1" },
  "x2+1": { f: (v) => v * v + 1, d: (v) => 2 * v, tex: "x^{2}+1", dtex: "2x" },
};
const H_LIST = [0.5, 0.25, 0.1, 0.01];
const r9 = (v: number) => cleanFloat(Math.round(v * 1e9) / 1e9);
const tx = (v: number) => fmtNum(v, { digits: 3 }).replace("−", "-");

export default function H3DiffMethodQuotientRect({ params, onState }: WidgetProps<Params, H3DiffMethodQuotientRectState>) {
  const p = withDefaults(params, {
    num: "x2" as string,
    den: "x+1" as string,
    x: 1,
    xRange: [0.5, 3, 0.25] as number[],
    hIndex: 0,
  });
  const F = NUM[p.num] ?? NUM.x2;
  const G = DEN[p.den] ?? DEN["x+1"];
  const [lo, hi, st] = p.xRange.length === 3 && p.xRange[1] > p.xRange[0] && p.xRange[2] > 0 ? p.xRange : [0.5, 3, 0.25];

  const [x, setX] = useState(() => clamp(roundTo(p.x, st, lo), lo, hi));
  const [hIdx, setHIdx] = useState(() => clamp(Math.round(p.hIndex), 0, H_LIST.length - 1));
  const h = H_LIST[hIdx];

  const f = F.f(x), g = G.f(x), q = f / g;
  const f2 = F.f(x + h), g2 = G.f(x + h), q2 = f2 / g2;
  const df = f2 - f, dg = g2 - g, dq = q2 - q;
  const rightStrip = q * dg, topStrip = g * dq, corner = dg * dq;
  const slope = r9((F.d(x) * g - f * G.d(x)) / (g * g));
  const qStill = Math.abs(slope) < 1e-9;

  useReportState(onState, {
    x, h, f: r9(f), g: r9(g), q: r9(q), df: r9(df), dg: r9(dg), dq: r9(dq),
    rightStrip: r9(rightStrip), topStrip: r9(topStrip), corner: r9(corner), slope, qStill,
  });

  const shrink = dq < 0;
  // 보이는 범위: 지금 x에서 h가 가장 클 때까지 들어가게(h를 바꿔도 그림 크기는 그대로)
  const hMax = H_LIST[0];
  const W = Math.max(g, G.f(x + hMax)) * 1.08;
  const H = Math.max(q, F.f(x + hMax) / G.f(x + hMax)) * 1.25;
  const qTex = F.tex === "1" ? `\\frac{1}{${G.tex}}` : `\\frac{${F.tex}}{${G.tex}}`;

  return (
    <WidgetFrame
      hint="x를 옮겨 보세요. 늘어난 넓이가 어느 띠로 가나요?"
      readout={
        <>
          <Readout label="넓이 f(x) (주황)" tone="number">
            <Tex>{`${F.tex} = ${tx(f)}`}</Tex>
          </Readout>
          <Readout label="가로 g(x) (초록)" tone="geometry">
            <Tex>{`${G.tex} = ${tx(g)}`}</Tex>
          </Readout>
          <Readout label="세로 q(x) (분홍)" tone="data">
            <Tex>{`${qTex} = ${tx(q)}`}</Tex>
          </Readout>
          <Readout label={shrink ? "늘어난 넓이 Δf = 파란 띠 − 잘린 빨간 띠 − 잘린 모서리" : "늘어난 넓이 Δf = 파란 띠 + 분홍 띠 + 모서리"} tone="ink">
            <Tex>{`${tx(df)} = ${tx(rightStrip)} ${topStrip < 0 ? "" : "+"} ${tx(topStrip)} ${corner < 0 ? "" : "+"} ${tx(corner)}`}</Tex>
          </Readout>
          {hIdx === H_LIST.length - 1 && (
            <Readout label="h → 0: 세로의 변화율" tone="gold" emphasis>
              <Tex>{`q'(${texFrac(x)}) = ${texFrac(slope)}`}</Tex>
            </Readout>
          )}
          {qStill && (
            <Readout tone="good" emphasis>
              늘어난 넓이가 모두 오른쪽 띠로 가서 세로가 (거의) 그대로예요
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Slider label={<Tex>x</Tex>} ariaLabel="x" value={x} onChange={setX} min={lo} max={hi} step={st} format={(v) => fmtNum(v)} tone="number" />
          <Slider
            label={<span>작은 변화 <Tex>h</Tex></span>}
            ariaLabel="작은 변화 h"
            value={hIdx}
            onChange={(v) => setHIdx(Math.round(v))}
            min={0}
            max={H_LIST.length - 1}
            step={1}
            format={(v) => fmtNum(H_LIST[Math.round(v)], { digits: 3 })}
            valueText={(v) => `h = ${H_LIST[Math.round(v)]}`}
            tone="number"
          />
        </>
      }
    >
      <Stage xMin={-0.3 * W} xMax={W} yMin={-0.22 * H} yMax={H} aspect={0.6} label={`넓이 ${fmtNum(f)}, 가로 ${fmtNum(g)}, 세로 ${fmtNum(q)}인 직사각형`}>
        {/* 처음 직사각형: 넓이 f */}
        <Polygon points={[[0, 0], [g, 0], [g, q], [0, q]]} tone="number" fillTone="number" fillOpacity={0.3} weight={2} />
        {/* 오른쪽 띠: 세로 q × Δg */}
        {dg > 0 && <Polygon points={[[g, 0], [g2, 0], [g2, q], [g, q]]} tone="function" fillTone="function" fillOpacity={0.45} weight={1.5} />}
        {/* 위쪽 띠: 가로 g × Δq */}
        {!shrink && dq > 0 && <Polygon points={[[0, q], [g, q], [g, q2], [0, q2]]} tone="data" fillTone="data" fillOpacity={0.45} weight={1.5} />}
        {shrink && <Polygon points={[[0, q2], [g, q2], [g, q], [0, q]]} tone="bad" fillTone="bad" fillOpacity={0.4} weight={2} dashed />}
        {/* 세로가 줄면 파란 띠의 위쪽 모서리도 잘려 나간다 */}
        {shrink && dg > 0 && <Polygon points={[[g, q2], [g2, q2], [g2, q], [g, q]]} tone="bad" fillTone="soft" fillOpacity={0.6} weight={1.5} dashed />}
        {/* 모서리 */}
        {dg > 0 && !shrink && dq > 0 && <Polygon points={[[g, q], [g2, q], [g2, q2], [g, q2]]} tone="soft" fillTone="soft" fillOpacity={0.5} weight={1} />}
        {/* 새 직사각형 테두리 */}
        <Polygon points={[[0, 0], [g2, 0], [g2, q2], [0, q2]]} tone="ink" fill={false} weight={1.5} dashed />
        {/* 가로·세로 표시 */}
        <Polygon points={[[0, 0], [g, 0]]} closed={false} fill={false} tone="geometry" weight={5} />
        <Polygon points={[[0, 0], [0, q]]} closed={false} fill={false} tone="data" weight={5} />
        <Label x={g / 2} y={0} place="s" tone="geometry" weight="bold">가로 g</Label>
        <Label x={0} y={q / 2} place="w" tone="data" weight="bold">세로 q</Label>
        <Label x={g / 2} y={q / 2} place="c" tone="number" weight="bold">넓이 f</Label>
      </Stage>
    </WidgetFrame>
  );
}
