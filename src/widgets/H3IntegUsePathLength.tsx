"use client";
/**
 * 넓이·부피·거리(고3, 미적분II) — 움직인 거리와 곡선의 길이. "길이 = 짧은 선분 길이의 합".
 * - 곡선(파랑, 점선)을 n개의 짧은 선분(초록 꺾은선)으로 잇는다. 선분 하나의 길이는
 *   가로 Δx(청록)와 세로 Δy(주황)로 만든 직각삼각형의 빗변 √(Δx² + Δy²)(피타고라스 정리).
 * - n을 늘리면 꺾은선 길이의 합이 곡선의 길이(정적분 값)에 다가간다.
 * - preset "circle": 점 P(t) = (2cos t, 2sin t), 0 ≤ t ≤ π (반지름 2인 반원, 길이 2π)
 *   preset "power":  곡선 y = (2/3)x^{3/2}, 0 ≤ x ≤ 3 (길이 14/3)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  ParametricPlot,
  Point,
  Polygon,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  useReportState,
  withDefaults,
} from "@/widgets/kit";
import type { Vec2 } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "짧은 선분으로 곡선 길이 재기",
  description: "곡선을 짧은 선분으로 이어 그 길이를 더하고, 선분을 늘리면 곡선의 길이에 다가가는 것을 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - preset: "circle" | "power". 기본 "circle"
 * - n: 선분 개수(처음, 기본 3) / nMax: 기본 40
 * - showExact: 실제 길이와 차이(기본 true)
 * - lock: true | ["n", "piece"]. 기본 []
 *
 * onState: { preset, n, Ln, L }
 */
type Params = { preset?: string; n?: number; nMax?: number; showExact?: boolean; lock?: boolean | string[] };

export interface H3IntegUsePathLengthState {
  preset: string;
  n: number;
  Ln: number;
  L: number;
}

const PRESETS = {
  circle: {
    xy: (t: number): Vec2 => [2 * Math.cos(t), 2 * Math.sin(t)],
    t: [0, Math.PI] as [number, number],
    L: 2 * Math.PI,
    view: [-2.7, 2.7, -0.7, 2.7],
    tex: "P(t) = (2\\cos t,\\ 2\\sin t),\\ 0 \\le t \\le \\pi",
    exactTex: "\\int_{0}^{\\pi} \\sqrt{(-2\\sin t)^{2} + (2\\cos t)^{2}}\\,dt = 2\\pi",
  },
  power: {
    xy: (t: number): Vec2 => [t, (2 / 3) * Math.pow(Math.max(t, 0), 1.5)],
    t: [0, 3] as [number, number],
    L: 14 / 3,
    view: [-0.5, 3.6, -0.5, 3.9],
    tex: "y = \\tfrac{2}{3}x^{\\frac{3}{2}},\\ 0 \\le x \\le 3",
    exactTex: "\\int_{0}^{3} \\sqrt{1 + x}\\,dx = \\tfrac{14}{3}",
  },
};

export default function H3IntegUsePathLength({ params, onState }: WidgetProps<Params, H3IntegUsePathLengthState>) {
  const p = withDefaults(params, { preset: "circle", n: 3, nMax: 40, showExact: true, lock: [] as boolean | string[] });
  const preset = p.preset === "power" ? "power" : "circle";
  const P = PRESETS[preset];
  const lk = (k: string) => isLocked(p.lock, k);
  const nMax = Math.max(1, Math.round(p.nMax));
  const [n, setN] = useState(() => clamp(Math.round(p.n), 1, nMax));
  const [j0, setJ] = useState(1);
  const j = clamp(j0, 1, n);

  const pts: Vec2[] = Array.from({ length: n + 1 }, (_, i) => P.xy(P.t[0] + ((P.t[1] - P.t[0]) * i) / n));
  const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const Ln = lens.reduce((s, v) => s + v, 0);
  useReportState(onState, { preset, n, Ln: Math.round(Ln * 1e6) / 1e6, L: Math.round(P.L * 1e6) / 1e6 });

  const A = pts[j - 1];
  const B = pts[j];
  const C: Vec2 = [B[0], A[1]]; // 직각 꼭짓점
  const ddx = B[0] - A[0];
  const ddy = B[1] - A[1];
  const [xMin, xMax, yMin, yMax] = P.view;

  return (
    <WidgetFrame
      hint="선분의 개수를 늘려 보세요"
      readout={
        <>
          <Readout label="곡선">
            <Tex>{P.tex}</Tex>
          </Readout>
          <Readout label={`${j}번째 선분`}>
            <span className="inline-flex flex-wrap items-baseline gap-x-1">
              <span>√(</span>
              <span className="text-brand">
                <Tex>{`(${fmtNum(Math.abs(ddx), { digits: 3 })})^2`}</Tex>
              </span>
              <Tex>+</Tex>
              <span className="text-gold">
                <Tex>{`(${fmtNum(Math.abs(ddy), { digits: 3 })})^2`}</Tex>
              </span>
              <span>)</span>
              <Tex>{`\\approx ${fmtNum(lens[j - 1], { digits: 3 })}`}</Tex>
            </span>
          </Readout>
          <Readout label={`선분 ${n}개의 길이 합`} tone="geometry" emphasis>
            {fmtNum(Ln, { digits: 4 })}
          </Readout>
          {p.showExact && (
            <>
              <Readout tone="function">
                {/* 적분식이 길어 좁은 폭에서는 이름 아랫줄로 내려간다 */}
                <span className="flex flex-wrap items-baseline gap-x-1.5">
                  <span className="text-xs font-normal text-ink-faint">곡선의 길이</span>
                  <span className="max-[360px]:text-xs">
                    <Tex>{P.exactTex}</Tex> <Tex>{`\\approx ${fmtNum(P.L, { digits: 4 })}`}</Tex>
                  </span>
                </span>
              </Readout>
              <Readout label="곡선 − 선분 합" tone="bad">
                {fmtNum(P.L - Ln, { digits: 4 })}
              </Readout>
            </>
          )}
        </>
      }
      controls={
        <>
          {!lk("n") && <Slider label="선분의 개수 n" value={n} onChange={(v) => setN(Math.round(v))} min={1} max={nMax} step={1} tone="geometry" />}
          {!lk("piece") && n > 1 && <Slider label="살펴볼 선분" value={j} onChange={(v) => setJ(Math.round(v))} min={1} max={n} step={1} tone="ink" />}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} maxHeight={380} grid axes label={`곡선을 ${n}개의 선분으로 이은 그림. 선분 길이의 합 ${fmtNum(Ln, { digits: 3 })}`}>
        <ParametricPlot xy={P.xy} t={P.t} tone="function" weight={2.5} dashed />
        <Polygon points={pts} closed={false} fill={false} tone="geometry" weight={3} />
        {/* 살펴볼 선분의 직각삼각형 */}
        <Polygon points={[A, C, B]} tone="geometry" fillOpacity={0.12} fill weight={0.01} />
        <Segment from={A} to={C} tone="brand" weight={3.5} />
        <Segment from={C} to={B} tone="gold" weight={3.5} />
        <Segment from={A} to={B} tone="geometry" weight={4.5} />
        {pts.map((q, i) => (
          <Point key={i} x={q[0]} y={q[1]} tone="geometry" radius={n > 20 ? 2 : 3.5} />
        ))}
      </Stage>
    </WidgetFrame>
  );
}
