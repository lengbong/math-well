"use client";
/**
 * 버스 시간표: 두 버스가 0분에 함께 떠나서 각각 a분, b분마다 출발한다.
 * 두 줄의 출발 시각(배수)이 겹치는 곳이 공배수이고, 0분 다음 처음 겹치는 곳이 최소공배수다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { useSvgFit } from "@/widgets/M1SvgFit";
import { Readout, Stepper, WidgetFrame, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "버스 시간표",
  description: "두 버스의 배차 간격을 바꾸며 다시 함께 출발하는 시각을 찾아요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - a, b: 두 버스의 배차 간격(분). 기본 6, 8
 * - span: 시간표 길이(분). 기본 60
 * - lock: true | ["a","b"]
 */
export type LcmBusTimelineParams = {
  a?: number;
  b?: number;
  span?: number;
  lock?: boolean | string[];
};

export interface LcmBusTimelineState {
  a: number;
  b: number;
  /** 시간표 안에서 함께 출발하는 시각(0 제외) */
  together: number[];
  /** 0분 다음 처음 함께 출발하는 시각 = 최소공배수 */
  lcm: number;
}

const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
const VW = 380;
const L = 24;
const R = VW - 16;

export default function LcmBusTimeline({ params, onState }: WidgetProps<LcmBusTimelineParams, LcmBusTimelineState>) {
  const p = withDefaults(params, { a: 6, b: 8, span: 60, lock: false as boolean | string[] });
  const span = Math.max(20, Math.min(180, Math.round(p.span)));
  const [a, setA] = useState(() => Math.max(2, Math.min(20, Math.round(p.a))));
  const [b, setB] = useState(() => Math.max(2, Math.min(20, Math.round(p.b))));
  const lcm = (a / gcd(a, b)) * b;
  const together: number[] = [];
  for (let t = lcm; t <= span; t += lcm) together.push(t);
  useReportState(onState, { a, b, together, lcm });
  const { ref: svgRef, fs } = useSvgFit(VW);

  const x = (t: number) => L + ((R - L) * t) / span;
  const YA = 34;
  const YB = 88;
  const YAX = 124;
  const times = (d: number) => Array.from({ length: Math.floor(span / d) + 1 }, (_, i) => i * d);
  const labelStep = span <= 60 ? 10 : span <= 120 ? 20 : 30;

  return (
    <WidgetFrame
      hint="배차 간격을 바꿔 보세요"
      readout={
        <>
          <Readout label="가 버스" tone="algebra">
            {a}분마다
          </Readout>
          <Readout label="나 버스" tone="function">
            {b}분마다
          </Readout>
          {together.length ? (
            <Readout tone="gold" emphasis>
              함께 출발: {together.map((t) => `${t}분`).join(", ")}
            </Readout>
          ) : (
            <Readout tone="bad">{span}분 안에는 다시 함께 출발하지 않아요</Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "a") && <Stepper label="가 버스 간격" value={a} onChange={setA} min={2} max={20} unit="분" tone="algebra" />}
          {!isLocked(p.lock, "b") && <Stepper label="나 버스 간격" value={b} onChange={setB} min={2} max={20} unit="분" tone="function" />}
        </>
      }
    >
      <svg ref={svgRef} viewBox={`0 0 ${VW} 150`} className="mx-auto block h-auto w-full" style={{ maxWidth: 600 }} role="img" aria-label={`가 버스 ${a}분마다, 나 버스 ${b}분마다. 함께 출발하는 시각 ${[0, ...together].join(", ")}분`}>
        {/* 함께 출발하는 시각: 세로 띠 */}
        {[0, ...together].map((t) => (
          <rect key={`t${t}`} x={x(t) - 7} y={14} width={14} height={YAX - 14} rx={7} className="fill-gold-soft" />
        ))}
        <text x={L - 4} y={YA - 14} fontSize={fs(12)} fontWeight={600} className="fill-strand-algebra">
          가 버스
        </text>
        <text x={L - 4} y={YB - 14} fontSize={fs(12)} fontWeight={600} className="fill-strand-function">
          나 버스
        </text>
        <path d={`M${L} ${YA}H${R}`} className="stroke-line" strokeWidth={1.5} />
        <path d={`M${L} ${YB}H${R}`} className="stroke-line" strokeWidth={1.5} />
        {times(a).map((t) => (
          <circle key={`a${t}`} cx={x(t)} cy={YA} r={5} className="fill-strand-algebra" />
        ))}
        {times(b).map((t) => (
          <circle key={`b${t}`} cx={x(t)} cy={YB} r={5} className="fill-strand-function" />
        ))}
        {/* 시간 축 */}
        <path d={`M${L} ${YAX}H${R}`} className="stroke-ink-soft" strokeWidth={1.5} />
        {times(labelStep).map((t) => (
          <g key={`x${t}`}>
            <path d={`M${x(t)} ${YAX - 4}V${YAX + 4}`} className="stroke-ink-soft" strokeWidth={1.2} />
            {!together.some((c) => Math.abs(x(c) - x(t)) < 20) && (
              <text x={x(t)} y={YAX + 18} textAnchor="middle" fontSize={fs(11)} className="fill-ink-faint">
                {t}
              </text>
            )}
          </g>
        ))}
        {together.map((t) => (
          <text key={`l${t}`} x={x(t)} y={YAX + 18} textAnchor="middle" fontSize={fs(12)} fontWeight={700} className="fill-gold">
            {t}
          </text>
        ))}
      </svg>
    </WidgetFrame>
  );
}
