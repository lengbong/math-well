"use client";
/**
 * 범위 수직선(중1 정수와 유리수): 이상·이하·초과·미만.
 * 양 끝 점을 끌어 범위를 정하고, 끝마다 "포함"을 켜고 끈다.
 * 포함하면 꽉 찬 점(●), 포함하지 않으면 빈 점(○). 범위 안에 든 정수에 초록 점이 찍히고 개수를 센다.
 * 말(−2 이상 3 미만)과 부등호(−2 ≤ x < 3)가 그림과 함께 바뀐다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  NumberLine,
  NumberLineInterval,
  NumberLinePoint,
  Readout,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  isLocked,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "범위 수직선",
  description: "양 끝을 끌고 '포함'을 켜고 끄며 이상·이하·초과·미만을 수직선과 부등호로 나타내요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - from, to: 처음 양 끝. 기본 -2, 3
 * - includeFrom, includeTo: 처음 포함 여부. 기본 true, false
 * - min, max: 수직선 범위. 기본 -6, 6
 * - lock: true | ["from","to","includeFrom","includeTo"]
 */
export type M1IntRangeLineParams = {
  from?: number;
  to?: number;
  includeFrom?: boolean;
  includeTo?: boolean;
  min?: number;
  max?: number;
  lock?: boolean | string[];
};

export interface M1IntRangeLineState {
  from: number;
  to: number;
  includeFrom: boolean;
  includeTo: boolean;
  /** 범위에 든 정수(작은 것부터) */
  integers: number[];
  count: number;
}

const MINUS = "−";
const show = (v: number) => (v < 0 ? `${MINUS}${-v}` : `${v}`);

export default function M1IntRangeLine({ params, onState }: WidgetProps<M1IntRangeLineParams, M1IntRangeLineState>) {
  const p = withDefaults(params, {
    from: -2,
    to: 3,
    includeFrom: true,
    includeTo: false,
    min: -6,
    max: 6,
    lock: false as boolean | string[],
  });
  const min = Math.min(Math.round(p.min), -1);
  const max = Math.max(Math.round(p.max), 1);
  const [from, setFromRaw] = useState(() => clamp(Math.round(Math.min(p.from, p.to)), min, max - 1));
  const [to, setToRaw] = useState(() => clamp(Math.round(Math.max(p.from, p.to)), min + 1, max));
  const [incF, setIncF] = useState(p.includeFrom);
  const [incT, setIncT] = useState(p.includeTo);
  const setFrom = (v: number) => setFromRaw(clamp(v, min, to - 1));
  const setTo = (v: number) => setToRaw(clamp(v, from + 1, max));

  const integers: number[] = [];
  for (let k = from; k <= to; k++) if ((k > from || incF) && (k < to || incT)) integers.push(k);
  useReportState(onState, { from, to, includeFrom: incF, includeTo: incT, integers, count: integers.length });

  const words = `${show(from)} ${incF ? "이상" : "초과"} ${show(to)} ${incT ? "이하" : "미만"}`;
  const tex = `${from} ${incF ? "\\le" : "<"} x ${incT ? "\\le" : "<"} ${to}`;
  const lk = (k: string) => isLocked(p.lock, k);

  return (
    <WidgetFrame
      hint="양 끝 점을 끌고, 끝을 포함할지 정해 보세요"
      readout={
        <>
          <Readout label="말로" tone="algebra">
            {words}
          </Readout>
          <Readout label="부등호로" tone="algebra">
            <Tex>{tex}</Tex>
          </Readout>
          <Readout label="범위 안의 정수" tone="good" emphasis>
            {integers.length ? `${integers.map(show).join(", ")} (${integers.length}개)` : "없음"}
          </Readout>
        </>
      }
      controls={
        (!lk("includeFrom") || !lk("includeTo")) && (
          <div className="flex w-full flex-wrap gap-2">
            {!lk("includeFrom") && <Toggle label={`왼쪽 끝 ${show(from)} 포함`} checked={incF} onChange={setIncF} tone="algebra" />}
            {!lk("includeTo") && <Toggle label={`오른쪽 끝 ${show(to)} 포함`} checked={incT} onChange={setIncT} tone="algebra" />}
          </div>
        )
      }
      footer={
        <p className="text-xs text-ink-soft">
          <span className="font-semibold text-strand-algebra">●</span> 꽉 찬 점 = 그 수를 <b>포함</b>(이상·이하) ·{" "}
          <span className="font-semibold text-strand-algebra">○</span> 빈 점 = 포함하지 <b>않음</b>(초과·미만)
        </p>
      }
    >
      <NumberLine min={min} max={max} above={86} label={`${min}부터 ${max}까지의 수직선, 범위 ${words}`}>
        <IntegerDots values={integers} />
        <NumberLineInterval from={from} to={to} includeFrom={incF} includeTo={incT} tone="algebra" lift={40} />
        <Guides from={from} to={to} />
        <NumberLinePoint value={from} onChange={lk("from") ? undefined : setFrom} label="왼쪽 끝" tone="algebra" showValue={false} min={min} max={max - 1} hollow={!incF} />
        <NumberLinePoint value={to} onChange={lk("to") ? undefined : setTo} label="오른쪽 끝" tone="algebra" showValue={false} min={min + 1} max={max} hollow={!incT} />
      </NumberLine>
    </WidgetFrame>
  );
}

/** 범위 안 정수에 초록 점 */
function IntegerDots({ values }: { values: number[] }) {
  const s = useStage();
  return (
    <g aria-hidden="true" pointerEvents="none">
      {values.map((v) => (
        <circle key={v} cx={s.sx(v)} cy={s.sy(14)} r={4.5} className="fill-good" />
      ))}
    </g>
  );
}

/** 끝 점에서 위의 범위 띠까지 점선 */
function Guides({ from, to }: { from: number; to: number }) {
  const s = useStage();
  return (
    <g aria-hidden="true" pointerEvents="none">
      {[from, to].map((v, i) => (
        <path key={i} d={`M${s.sx(v)} ${s.sy(0) - 8}V${s.sy(40)}`} className="stroke-strand-algebra" strokeWidth={1} strokeDasharray="3 3" opacity={0.6} />
      ))}
    </g>
  );
}
