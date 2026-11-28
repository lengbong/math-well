"use client";
/**
 * 원주 가두기: 원 안쪽과 바깥쪽에 정다각형을 그려, 원주가 두 둘레 사이에 갇힌다는 것을 본다.
 * 변을 늘릴수록 두 둘레가 원주에 바짝 다가간다(아르키메데스는 정96각형까지 계산했다).
 *
 * 지름 = 1로 두면 둘레 = 지름의 몇 배:
 *   안쪽 정n각형 둘레 ÷ 지름 = n · sin(180°/n),  바깥쪽 = n · tan(180°/n)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stage, Toggle, WidgetFrame, isLocked, tone, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "원주 가두기",
  description: "원 안팎에 정다각형을 그려 원주가 지름의 몇 배쯤인지 좁혀 가요.",
  strand: "geometry",
  lab: true,
};

const NS = [4, 6, 8, 12, 24, 48, 96] as const;

export interface CircumferenceBoundsParams {
  /** 안쪽 정다각형 변의 수. 기본 6 */
  inner?: number;
  /** 바깥쪽 정다각형 변의 수. 기본 4 */
  outer?: number;
  /** 고를 수 있는 변의 수. 기본 [4, 6, 8, 12, 24, 48, 96] */
  choices?: number[];
  /** 반지름 선(안쪽 다각형의 꼭짓점까지) 보이기. 기본 true */
  spokes?: boolean;
  /** 잠금: "inner", "outer" */
  lock?: boolean | string[];
}

export interface CircumferenceBoundsState {
  inner: number;
  outer: number;
  /** 안쪽 둘레 ÷ 지름 */
  innerRatio: number;
  /** 바깥 둘레 ÷ 지름 */
  outerRatio: number;
}

const ratioIn = (n: number) => n * Math.sin(Math.PI / n);
const ratioOut = (n: number) => n * Math.tan(Math.PI / n);
const f3 = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? `${Math.round(v)}` : v.toFixed(3));

export default function CircumferenceBounds({ params, onState }: WidgetProps<CircumferenceBoundsParams, CircumferenceBoundsState>) {
  const p = withDefaults(params as Record<string, unknown> | undefined, {
    inner: 6,
    outer: 4,
    choices: [...NS] as number[],
    spokes: true,
    lock: false as boolean | string[],
  });
  const choices = p.choices.filter((n) => Number.isInteger(n) && n >= 3 && n <= 200);
  const [inner, setInner] = useState(p.inner);
  const [outer, setOuter] = useState(p.outer);
  const [showIn, setShowIn] = useState(true);
  const [showOut, setShowOut] = useState(true);
  const ri = ratioIn(inner), ro = ratioOut(outer);

  useReportState(onState, { inner, outer, innerRatio: Math.round(ri * 1e5) / 1e5, outerRatio: Math.round(ro * 1e5) / 1e5 });

  return (
    <WidgetFrame
      hint="변의 수를 바꿔 보세요"
      readout={
        <>
          <Readout label={`안쪽 정${inner}각형 둘레`} tone="function">
            지름의 {f3(ri)}배
          </Readout>
          <Readout label={`바깥쪽 정${outer}각형 둘레`} tone="data">
            지름의 {f3(ro)}배
          </Readout>
          <Readout label="원주는" tone="geometry" emphasis>
            지름의 {f3(ri)}배보다 길고 {f3(ro)}배보다 짧아요
          </Readout>
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {!isLocked(p.lock, "inner") && (
            <div className="flex w-full flex-wrap items-center gap-2 [contain:inline-size]">
              <Toggle label="안쪽" checked={showIn} onChange={setShowIn} tone="function" />
              <Segmented label="안쪽 정다각형 변의 수" value={inner} onChange={setInner} tone="function" options={choices.map((n) => ({ value: n, label: `${n}`, ariaLabel: `정${n}각형` }))} />
            </div>
          )}
          {!isLocked(p.lock, "outer") && (
            <div className="flex w-full flex-wrap items-center gap-2 [contain:inline-size]">
              <Toggle label="바깥쪽" checked={showOut} onChange={setShowOut} tone="data" />
              <Segmented label="바깥쪽 정다각형 변의 수" value={outer} onChange={setOuter} tone="data" options={choices.map((n) => ({ value: n, label: `${n}`, ariaLabel: `정${n}각형` }))} />
            </div>
          )}
        </div>
      }
    >
      <Stage xMin={-1.45} xMax={1.45} yMin={-1.3} yMax={1.3} maxHeight={340} padding={4} label={`원과 안쪽 정${inner}각형, 바깥쪽 정${outer}각형`}>
        <Drawing inner={inner} outer={outer} showIn={showIn || isLocked(p.lock, "inner")} showOut={showOut || isLocked(p.lock, "outer")} spokes={p.spokes} />
      </Stage>
    </WidgetFrame>
  );
}

function Drawing({ inner, outer, showIn, showOut, spokes }: { inner: number; outer: number; showIn: boolean; showOut: boolean; spokes: boolean }) {
  const s = useStage();
  const poly = (n: number, R: number, rot: number) =>
    Array.from({ length: n }, (_, k) => {
      const a = rot + (2 * Math.PI * k) / n;
      return s.toSvg([R * Math.cos(a), R * Math.sin(a)]);
    });
  // 바깥 다각형은 변의 가운데가 원에 닿도록: 꼭짓점 거리 = 1 / cos(180°/n)
  const rotIn = Math.PI / 2;
  const rotOut = Math.PI / 2 + Math.PI / outer;
  const pin = poly(inner, 1, rotIn);
  const pout = poly(outer, 1 / Math.cos(Math.PI / outer), rotOut);
  const [cx, cy] = s.toSvg([0, 0]);
  const R = s.unitX;
  const fn = tone("function"), da = tone("data"), ge = tone("geometry");
  const d = (pts: [number, number][]) => pts.map((q, i) => `${i ? "L" : "M"}${q[0]} ${q[1]}`).join("") + "Z";
  return (
    <g>
      {showOut && <path d={d(pout)} className={`${da.fillSoft} ${da.stroke}`} fillOpacity={0.5} strokeWidth={2} strokeLinejoin="round" />}
      <circle cx={cx} cy={cy} r={R} className={`fill-surface ${ge.stroke}`} strokeWidth={3} />
      {showIn && (
        <>
          <path d={d(pin)} className={`${fn.fillSoft} ${fn.stroke}`} fillOpacity={0.6} strokeWidth={2} strokeLinejoin="round" />
          {spokes && inner <= 12 && pin.map((q, i) => <line key={i} x1={cx} y1={cy} x2={q[0]} y2={q[1]} className={fn.stroke} strokeWidth={1} opacity={0.5} />)}
        </>
      )}
      {/* 지름 */}
      <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} className="stroke-ink" strokeWidth={1.5} strokeDasharray="5 4" />
      <circle cx={cx} cy={cy} r={3} className="fill-ink" />
      <text x={cx} y={cy - 7} textAnchor="middle" fontSize={12} className="fill-ink stroke-surface" strokeWidth={3} paintOrder="stroke">
        지름
      </text>
    </g>
  );
}
