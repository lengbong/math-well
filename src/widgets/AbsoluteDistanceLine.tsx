"use client";
/**
 * 절댓값 막대: 수직선 위 점에서 0까지의 거리를 막대로 보여 준다.
 * - compare: 두 점 A, B를 끌며 절댓값(막대 길이)과 대소(오른쪽이 더 큼)를 함께 본다.
 *   음수끼리는 막대가 긴 쪽이 더 왼쪽, 곧 더 작다는 것을 알아챈다.
 * - mirror: 점 하나와 0에 대해 반대쪽 점(부호만 다른 수)을 함께 보여 준다. 절댓값이 같은 수는 두 개.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  NumberLine,
  NumberLinePoint,
  Readout,
  Tex,
  WidgetFrame,
  clamp,
  fmtFrac,
  isLocked,
  roundTo,
  texFrac,
  tone as toneOf,
  useReportState,
  useStage,
  withDefaults,
  type Tone,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "절댓값 막대",
  description: "점을 끌면 0까지의 거리가 막대로 보여요. 음수끼리는 어느 쪽이 더 클까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - mode: "compare"(두 점) | "mirror"(점과 그 반대쪽 점). 기본 "compare"
 * - a, b: 처음 위치. 기본 -5, 3
 * - min, max: 기본 -10, 10
 * - step: 1 또는 0.5 등. 기본 1
 * - lock: true | ["a","b"]
 */
export type AbsoluteDistanceLineParams = {
  mode?: "compare" | "mirror";
  a?: number;
  b?: number;
  min?: number;
  max?: number;
  step?: number;
  lock?: boolean | string[];
};

export type AbsoluteDistanceLineState =
  | { mode: "compare"; a: number; b: number; absA: number; absB: number; relation: "<" | "=" | ">" }
  | { mode: "mirror"; a: number; opposite: number; abs: number };

export default function AbsoluteDistanceLine({ params, onState }: WidgetProps<AbsoluteDistanceLineParams, AbsoluteDistanceLineState>) {
  const p = withDefaults(params, { mode: "compare" as string, a: -5, b: 3, min: -10, max: 10, step: 1, lock: false as boolean | string[] });
  const mode = p.mode === "mirror" ? "mirror" : "compare";
  const step = p.step > 0 ? p.step : 1;
  const min = Math.min(p.min, -1);
  const max = Math.max(p.max, 1);
  const snap = (v: number) => clamp(roundTo(v, step), min, max);
  const [a, setA] = useState(() => snap(p.a));
  const [b, setB] = useState(() => snap(p.b));
  const relation = a < b ? "<" : a > b ? ">" : "=";
  useReportState(
    onState,
    mode === "compare"
      ? { mode, a, b, absA: Math.abs(a), absB: Math.abs(b), relation }
      : { mode, a, opposite: a === 0 ? 0 : -a, abs: Math.abs(a) },
  );
  const fmt = (v: number) => (Number.isInteger(v) ? `${v}`.replace("-", "−") : fmtFrac(v));
  const span = max - min;
  const majorStep = span > 24 ? 5 : 1;
  const sub = majorStep === 1 && step < 1 ? Math.round(1 / step) : 1;

  if (mode === "mirror") {
    const o = a === 0 ? 0 : -a;
    // 색은 부호로: 양수 쪽 주황(number), 음수 쪽 파랑(function)
    const tA: Tone = a < 0 ? "function" : "number";
    const tO: Tone = a < 0 ? "number" : "function";
    return (
      <WidgetFrame
        hint="점 A를 끌어 보세요. 반대쪽 점은 저절로 따라와요"
        readout={
          <>
            <Readout tone={tA}>
              <Tex>{`|${texFrac(a)}| = ${texFrac(Math.abs(a))}`}</Tex>
            </Readout>
            {a !== 0 && (
              <Readout tone={tO}>
                <Tex>{`|${texFrac(o)}| = ${texFrac(Math.abs(a))}`}</Tex>
              </Readout>
            )}
            <Readout label="절댓값이 같은 수">{a === 0 ? "0 하나뿐" : `${fmt(Math.min(a, o))}, ${fmt(Math.max(a, o))} 두 개`}</Readout>
          </>
        }
      >
        <NumberLine min={min} max={max} step={majorStep} subdivisions={sub} above={84} label={`${min}부터 ${max}까지의 수직선`}>
          {a !== 0 && <DistBar from={0} to={o} lift={40} tone={tO} text={`${fmt(Math.abs(a))}`} />}
          <DistBar from={0} to={a} lift={40} tone={tA} text={`${fmt(Math.abs(a))}`} />
          {a !== 0 && <NumberLinePoint value={o} label="반대쪽 점" tone={tO} showValue={false} hollow />}
          <NumberLinePoint value={a} onChange={isLocked(p.lock, "a") ? undefined : setA} label="점 A" step={step} tone={tA} name="A" />
        </NumberLine>
      </WidgetFrame>
    );
  }

  const bothNeg = a < 0 && b < 0;
  return (
    <WidgetFrame
      hint="두 점을 끌어 보세요"
      readout={
        <>
          <Readout tone="ink">
            <Tex>{`${texFrac(a)} ${relation} ${texFrac(b)}`}</Tex>
          </Readout>
          <Readout label="A의 절댓값" tone="algebra">
            <Tex>{`|${texFrac(a)}| = ${texFrac(Math.abs(a))}`}</Tex>
          </Readout>
          <Readout label="B의 절댓값" tone="function">
            <Tex>{`|${texFrac(b)}| = ${texFrac(Math.abs(b))}`}</Tex>
          </Readout>
          {bothNeg && a !== b && (
            <Readout tone="gold" emphasis>
              둘 다 음수: 절댓값이 큰 {Math.abs(a) > Math.abs(b) ? "A" : "B"}가 더 작아요
            </Readout>
          )}
        </>
      }
    >
      <NumberLine min={min} max={max} step={majorStep} subdivisions={sub} above={96} label={`${min}부터 ${max}까지의 수직선`}>
        <DistBar from={0} to={a} lift={36} tone="algebra" text={`|A| = ${fmt(Math.abs(a))}`} />
        <DistBar from={0} to={b} lift={66} tone="function" text={`|B| = ${fmt(Math.abs(b))}`} />
        <NumberLinePoint value={a} onChange={isLocked(p.lock, "a") ? undefined : setA} label="점 A" step={step} tone="algebra" name="A" />
        <NumberLinePoint value={b} onChange={isLocked(p.lock, "b") ? undefined : setB} label="점 B" step={step} tone="function" name="B" />
      </NumberLine>
    </WidgetFrame>
  );
}

/** 0에서 점까지의 거리 막대(선 위 lift px 높이) + 길이 글자 */
function DistBar({ from, to, lift, tone, text }: { from: number; to: number; lift: number; tone: Tone; text: string }) {
  const s = useStage();
  const t = toneOf(tone);
  const x1 = s.sx(from);
  const x2 = s.sx(to);
  const y = s.sy(lift);
  if (Math.abs(x2 - x1) < 1) return null;
  const mid = (x1 + x2) / 2;
  return (
    <g pointerEvents="none" aria-hidden="true">
      <path d={`M${x2} ${s.sy(0) - 8}V${y}`} className={t.stroke} strokeWidth={1} strokeDasharray="3 3" opacity={0.7} />
      <path d={`M${x1} ${y - 6}V${y + 6}M${x2} ${y - 6}V${y + 6}`} className={t.stroke} strokeWidth={2} />
      <path d={`M${x1} ${y}H${x2}`} className={t.stroke} strokeWidth={5} strokeLinecap="butt" opacity={0.8} />
      <text x={mid} y={y - 9} textAnchor="middle" fontSize={13} fontWeight={700} className={`${t.fill} stroke-surface`} strokeWidth={3} paintOrder="stroke">
        {text}
      </text>
    </g>
  );
}
