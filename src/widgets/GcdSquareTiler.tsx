"use client";
/**
 * 정사각형 타일 깔기: 가로 W, 세로 H인 직사각형 바닥에 한 변이 s인 정사각형 타일을 빈틈없이 깔 수 있는지 본다.
 * 딱 맞는 s는 W와 H의 공약수이고, 가장 큰 s가 최대공약수다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { useSvgFit } from "@/widgets/M1SvgFit";
import { Readout, Slider, WidgetFrame, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "정사각형 타일 깔기",
  description: "타일 크기를 바꾸며 직사각형 바닥에 빈틈없이 깔리는 크기를 찾아요. 가장 큰 타일은 몇 cm일까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - W, H: 바닥의 가로·세로(cm). 기본 24, 18
 * - s: 처음 타일 한 변. 기본 4
 * - lock: true | ["s"]
 */
export type GcdSquareTilerParams = {
  W?: number;
  H?: number;
  s?: number;
  lock?: boolean | string[];
};

export interface GcdSquareTilerState {
  W: number;
  H: number;
  s: number;
  /** 빈틈없이 딱 맞는지 */
  fits: boolean;
  /** 딱 맞을 때 타일 장수(아니면 0) */
  tiles: number;
  /** 지금까지 찾은 딱 맞는 크기들(작은 수부터) */
  found: number[];
}

const VW = 360;

export default function GcdSquareTiler({ params, onState }: WidgetProps<GcdSquareTilerParams, GcdSquareTilerState>) {
  const p = withDefaults(params, { W: 24, H: 18, s: 4, lock: false as boolean | string[] });
  const W = Math.max(2, Math.round(p.W));
  const H = Math.max(2, Math.round(p.H));
  const sMax = Math.min(W, H);
  const [s, setS] = useState(() => Math.min(sMax, Math.max(1, Math.round(p.s))));
  const [found, setFound] = useState<number[]>([]);

  const fits = W % s === 0 && H % s === 0;
  if (fits && !found.includes(s)) setFound([...found, s].sort((a, b) => a - b));
  const nx = Math.floor(W / s);
  const ny = Math.floor(H / s);
  useReportState(onState, { W, H, s, fits, tiles: fits ? nx * ny : 0, found });

  const { ref: svgRef, fs } = useSvgFit(VW);
  const k = (VW - 40) / W; // cm → px
  const ox = 20;
  const oy = 12;
  const VH = H * k + oy + 30;

  return (
    <WidgetFrame
      hint="타일 크기를 바꿔 보세요"
      readout={
        <>
          <Readout label="가로">
            {W} ÷ {s} = {nx}
            {W % s ? ` … ${W % s}` : ""}
          </Readout>
          <Readout label="세로">
            {H} ÷ {s} = {ny}
            {H % s ? ` … ${H % s}` : ""}
          </Readout>
          {fits ? (
            <Readout tone="good" emphasis>
              딱 맞아요! 타일 {nx * ny}장
            </Readout>
          ) : (
            <Readout tone="bad" emphasis>
              빈틈이 생겨요
            </Readout>
          )}
          {found.length > 0 && <Readout label="딱 맞은 크기">{found.map((f) => `${f}cm`).join(", ")}</Readout>}
        </>
      }
      controls={!isLocked(p.lock, "s") && <Slider label="타일 한 변" value={s} onChange={setS} min={1} max={sMax} step={1} unit="cm" marks tone="number" />}
    >
      <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} className="mx-auto block h-auto w-full" style={{ maxWidth: 520 }} role="img" aria-label={`가로 ${W}cm, 세로 ${H}cm 바닥에 한 변 ${s}cm 타일 ${fits ? "딱 맞게" : "빈틈 있게"} 깔기`}>
        {/* 바닥(남는 곳이 보이도록 빈틈 색) */}
        <rect x={ox} y={oy} width={W * k} height={H * k} className={fits ? "fill-surface" : "fill-bad-soft"} />
        {Array.from({ length: nx * ny }, (_, i) => (
          <rect
            key={i}
            x={ox + (i % nx) * s * k + 1}
            y={oy + Math.floor(i / nx) * s * k + 1}
            width={s * k - 2}
            height={s * k - 2}
            rx={Math.min(4, s * k * 0.12)}
            className={fits ? "fill-good-soft stroke-good" : "fill-strand-number-soft stroke-strand-number"}
            strokeWidth={1.2}
          />
        ))}
        <rect x={ox} y={oy} width={W * k} height={H * k} className="fill-none stroke-ink" strokeWidth={2} />
        <text x={ox + (W * k) / 2} y={oy + H * k + 20} textAnchor="middle" fontSize={fs(13)} className="fill-ink-soft">
          가로 {W}cm
        </text>
        <text x={ox - 6} y={oy + (H * k) / 2} textAnchor="middle" fontSize={fs(13)} className="fill-ink-soft" transform={`rotate(-90 ${ox - 6} ${oy + (H * k) / 2})`}>
          세로 {H}cm
        </text>
      </svg>
    </WidgetFrame>
  );
}
