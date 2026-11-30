"use client";
/**
 * 사각형 나누기(고3 부분적분법).
 * 가로축에 f(x), 세로축에 g(x)를 놓고 x가 a에서 b까지 갈 때 점 (f(x), g(x))가 그리는 곡선을 본다.
 * 곡선은 원점과 (f(b), g(b))를 꼭짓점으로 하는 주황 사각형을 두 조각으로 나눈다.
 *   초록(곡선 왼쪽) = ∫ f(x)g′(x) dx   ← 구하려는 것
 *   파랑(곡선 아래) = ∫ f′(x)g(x) dx   ← 바꿔서 생긴 것
 *   초록 + 파랑 = 주황 사각형 f(b)g(b) − f(a)g(a)  (이 위젯의 보기는 모두 f(a) = 0)
 * 초록이 어려우면 사각형에서 파랑을 빼서 구한다. 이것이 부분적분법이다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Label,
  ParametricPlot,
  Point,
  Polygon,
  Readout,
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
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "사각형 나누기",
  description: "점 (f(x), g(x))가 그리는 곡선이 사각형을 초록과 파랑으로 나눠요. 초록 + 파랑 = 사각형이라는 것이 부분적분법이에요.",
  strand: "function",
  lab: true,
};

interface Preset {
  a: number;
  bMax: number;
  bMin: number;
  f: (x: number) => number;
  g: (x: number) => number;
  /** 초록 ∫_a^b f g′ dx, 파랑 ∫_a^b f′ g dx */
  green: (b: number) => number;
  blue: (b: number) => number;
  fTex: string;
  gTex: string;
  greenTex: string;
  blueTex: string;
  view: number[];
  /** 0.1 간격에 없는 끝값(예: π/2). 슬라이더의 오른쪽 끝이 이 값이 된다 */
  bEnd?: { value: number; text: string };
}

const PRESETS: Record<string, Preset> = {
  xex: {
    a: 0,
    bMin: 0.2,
    bMax: 2,
    f: (x) => x,
    g: (x) => Math.exp(x),
    green: (b) => (b - 1) * Math.exp(b) + 1,
    blue: (b) => Math.exp(b) - 1,
    fTex: "x",
    gTex: "e^{x}",
    greenTex: "\\int_{0}^{b} x\\,e^{x}\\,dx",
    blueTex: "\\int_{0}^{b} 1\\cdot e^{x}\\,dx",
    view: [-0.25, 2.3, -0.6, 8],
  },
  xcos: {
    a: 0,
    bMin: 0.1,
    bMax: 1.5,
    f: (x) => x,
    g: (x) => Math.sin(x),
    green: (b) => b * Math.sin(b) + Math.cos(b) - 1,
    blue: (b) => 1 - Math.cos(b),
    fTex: "x",
    gTex: "\\sin x",
    greenTex: "\\int_{0}^{b} x\\cos x\\,dx",
    blueTex: "\\int_{0}^{b} 1\\cdot\\sin x\\,dx",
    view: [-0.15, 1.95, -0.12, 1.15],
    bEnd: { value: Math.PI / 2, text: "π/2" },
  },
};

/**
 * params
 * - preset: "xex"(f = x, g = eˣ) | "xcos"(f = x, g = sin x). 기본 "xex"
 * - b: 처음 b. 기본 0.5 (0.1 간격. xcos는 오른쪽 끝이 π/2라서 1.5 다음이 π/2)
 * - numbers: 넓이 값을 보일지. 기본 true
 *
 * onState: { preset, b, green, blue, rect }  (넓이는 소수 넷째 자리까지)
 */
type Params = { preset?: string; b?: number; numbers?: boolean };

export interface H3IntegPartsAreaState {
  preset: string;
  b: number;
  green: number;
  blue: number;
  rect: number;
}

const r4 = (v: number) => Math.round(v * 1e4) / 1e4;

export default function H3IntegPartsArea({ params, onState }: WidgetProps<Params, H3IntegPartsAreaState>) {
  const p = withDefaults(params, { preset: "xex" as string, b: 0.5, numbers: true });
  const key = p.preset in PRESETS ? p.preset : "xex";
  const P = PRESETS[key];
  const bTop = P.bEnd ? P.bEnd.value : P.bMax;
  // 0.1 간격으로 맞추되, 마지막 눈금(bMax)을 넘으면 끝값(bEnd)에 붙인다
  const snapB = (v: number) => (P.bEnd && v > (P.bMax + P.bEnd.value) / 2 ? P.bEnd.value : clamp(cleanFloat(roundTo(v, 0.1)), P.bMin, P.bMax));
  const fmtB = (v: number) => (P.bEnd && Math.abs(v - P.bEnd.value) < 1e-9 ? P.bEnd.text : fmtNum(v));
  const [b, setB] = useState(() => snapB(p.b));

  const ub = P.f(b), vb = P.g(b);
  const va = P.g(P.a);
  const green = P.green(b), blue = P.blue(b);
  const rect = ub * vb - P.f(P.a) * va;
  useReportState(onState, { preset: key, b, green: r4(green), blue: r4(blue), rect: r4(rect) });

  // 곡선 위 점들
  const N = 60;
  const curve: Vec2[] = Array.from({ length: N + 1 }, (_, i) => {
    const x = P.a + ((b - P.a) * i) / N;
    return [P.f(x), P.g(x)];
  });
  const greenPoly: Vec2[] = [[0, va], ...curve, [0, vb]];
  const bluePoly: Vec2[] = [[P.f(P.a), 0], ...curve, [ub, 0]];
  const [xMin, xMax, yMin, yMax] = P.view;

  return (
    <WidgetFrame
      hint="b를 바꿔 보세요. 초록과 파랑을 합치면 언제나 주황 사각형이에요"
      readout={
        <>
          <Readout label="초록" tone="geometry">
            <Tex>{p.numbers ? `${P.greenTex} = ${fmtNum(green, { digits: 3 })}` : P.greenTex}</Tex>
          </Readout>
          <Readout label="파랑" tone="function">
            <Tex>{p.numbers ? `${P.blueTex} = ${fmtNum(blue, { digits: 3 })}` : P.blueTex}</Tex>
          </Readout>
          <Readout label="주황 사각형" tone="gold">
            <Tex>{p.numbers ? `f(b)\\,g(b) = ${fmtNum(rect, { digits: 3 })}` : "f(b)\\,g(b)"}</Tex>
          </Readout>
        </>
      }
      controls={<Slider label={<Tex>b</Tex>} ariaLabel="b" value={b} onChange={(v) => setB(snapB(v))} min={P.bMin} max={bTop} step={0.1} format={fmtB} valueText={(v) => `b = ${fmtB(v)}`} tone="gold" />}
    >
      <p className="mb-1 text-sm text-ink-soft">
        가로 <Tex>{`f(x) = ${P.fTex}`}</Tex>, 세로 <Tex>{`g(x) = ${P.gTex}`}</Tex>, <Tex>{`x`}</Tex>는 <Tex>{`${P.a}`}</Tex>에서 <Tex>b</Tex>까지
      </p>
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        aspect={0.8}
        grid
        axes={{ xLabel: "f(x)", yLabel: "g(x)" }}
        label="가로축 f(x), 세로축 g(x)인 평면에서 곡선이 사각형을 초록과 파랑으로 나눈 그림"
      >
        <Polygon points={bluePoly} tone="function" fillTone="function" fillOpacity={0.3} weight={0} />
        <Polygon points={greenPoly} tone="geometry" fillTone="geometry" fillOpacity={0.35} weight={0} />
        <Polygon points={[[0, 0], [ub, 0], [ub, vb], [0, vb]]} tone="gold" fill={false} weight={2.5} dashed />
        <ParametricPlot xy={(x) => [P.f(x), P.g(x)]} t={[P.a, b]} tone="ink" weight={3} />
        <Point x={ub} y={vb} tone="gold" radius={6} />
        <Label x={ub} y={vb} place="ne" tex={`(f(b),\\, g(b))`} />
      </Stage>
    </WidgetFrame>
  );
}
