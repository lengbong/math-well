"use client";
/**
 * 절댓값 부등식 띠(고1): |x − c| < r 는 "c에서 거리가 r보다 가까운 수".
 * 중심 c와 거리 r을 끌면 해가 c − r과 c + r 사이(또는 바깥)로 따라 움직인다.
 * 부등호를 뒤집으면 안쪽 구간이 바깥쪽 두 조각으로 바뀌는 것을 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  JumpArrow,
  NumberLine,
  NumberLineInterval,
  NumberLinePoint,
  Readout,
  Segmented,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  isLocked,
  roundTo,
  texFrac,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "절댓값 부등식 띠",
  description: "중심에서 거리가 얼마보다 가까운(먼) 수를 수직선에서 찾아 절댓값이 있는 부등식의 해를 읽어요.",
  strand: "algebra",
  lab: true,
};

type Rel = "<" | "<=" | ">" | ">=";
/**
 * params
 * - c: 중심. 기본 1
 * - r: 거리(1 이상). 기본 2
 * - rel: "<" | "<=" | ">" | ">=". 기본 "<"
 * - min, max: 수직선 범위. 기본 −7, 9
 * - lock: true | ["c", "r", "rel"]
 *
 * onState: { c, r, rel, lo, hi, inside, closed }  (lo = c − r, hi = c + r, inside = 해가 두 수 사이인지)
 */
type Params = { c?: number; r?: number; rel?: Rel; min?: number; max?: number; lock?: boolean | string[] };
export interface AbsoluteInequalityBandState {
  c: number;
  r: number;
  rel: Rel;
  lo: number;
  hi: number;
  inside: boolean;
  closed: boolean;
}

const RELS: Rel[] = ["<", "<=", ">", ">="];
const REL_TEX: Record<Rel, string> = { "<": "<", "<=": "\\le", ">": ">", ">=": "\\ge" };
const REL_TEXT: Record<Rel, string> = { "<": "<", "<=": "≤", ">": ">", ">=": "≥" };
const REL_NAME: Record<Rel, string> = { "<": "보다 작다", "<=": "보다 작거나 같다", ">": "보다 크다", ">=": "보다 크거나 같다" };

export default function AbsoluteInequalityBand({ params, onState }: WidgetProps<Params, AbsoluteInequalityBandState>) {
  const p = withDefaults(params, { c: 1, r: 2, rel: "<" as string, min: -7, max: 9, lock: false as boolean | string[] });
  const min = Math.min(p.min, p.max - 4);
  const max = Math.max(p.max, p.min + 4);
  const locked = (k: string) => isLocked(p.lock, k);
  const [c, setC] = useState(() => clamp(roundTo(p.c, 1), min + 1, max - 1));
  const [r, setR] = useState(() => Math.max(1, roundTo(Math.abs(p.r), 1)));
  const [rel, setRel] = useState<Rel>(RELS.includes(p.rel as Rel) ? (p.rel as Rel) : "<");

  const lo = cleanFloat(c - r), hi = cleanFloat(c + r);
  const inside = rel === "<" || rel === "<=";
  const closed = rel === "<=" || rel === ">=";
  useReportState(onState, { c, r, rel, lo, hi, inside, closed });

  const inner = c === 0 ? "x" : `x ${c > 0 ? "-" : "+"} ${texFrac(Math.abs(c))}`;
  const lt = closed ? "\\le" : "<", gt = closed ? "\\ge" : ">";
  const solution = inside ? `${texFrac(lo)} ${lt} x ${lt} ${texFrac(hi)}` : `x ${lt} ${texFrac(lo)}\\ \\text{또는}\\ x ${gt} ${texFrac(hi)}`;
  // 거리 r 손잡이는 중심의 오른쪽 끝. 수직선 안에 머물게 한다
  const rMax = Math.max(1, Math.min(max - c, c - min));

  return (
    <WidgetFrame
      title={<Tex>{`|${inner}| ${REL_TEX[rel]} ${texFrac(r)}`}</Tex>}
      hint="가운데 점과 오른쪽 끝 점을 끌어 보세요"
      readout={
        <>
          <Readout label="뜻">
            {fmtNum(c)}에서 거리가 {r}
            {REL_NAME[rel]}
          </Readout>
          <Readout label="해" tone="algebra" emphasis>
            <Tex>{solution}</Tex>
          </Readout>
        </>
      }
      controls={
        !locked("rel") && (
          <div className="flex flex-col gap-1">
            <span className="text-sm text-ink-soft">부등호</span>
            <Segmented label="부등호" value={rel} onChange={setRel} tone="algebra" options={RELS.map((v) => ({ value: v, label: REL_TEXT[v], ariaLabel: REL_NAME[v] }))} />
          </div>
        )
      }
    >
      <NumberLine min={min} max={max} above={84} label={`${min}부터 ${max}까지의 수직선`}>
        {inside ? (
          <NumberLineInterval from={lo} to={hi} includeFrom={closed} includeTo={closed} tone="algebra" lift={0} />
        ) : (
          <>
            <NumberLineInterval from={-Infinity} to={lo} includeTo={closed} tone="algebra" lift={0} />
            <NumberLineInterval from={hi} to={Infinity} includeFrom={closed} tone="algebra" lift={0} />
          </>
        )}
        <JumpArrow from={c} to={hi} label={String(r)} tone="gold" />
        <JumpArrow from={c} to={lo} label={String(r)} tone="gold" />
        <NumberLinePoint value={lo} label="왼쪽 끝" tone="algebra" hollow={!closed} showValue={false} />
        <NumberLinePoint value={c} onChange={locked("c") ? undefined : (v) => setC(clamp(roundTo(v, 1), min + r, max - r))} label="중심" tone="ink" showValue={false} min={min + r} max={max - r} />
        <NumberLinePoint
          value={hi}
          onChange={locked("r") ? undefined : (v) => setR(clamp(roundTo(v - c, 1), 1, rMax))}
          label="오른쪽 끝(거리)"
          tone="gold"
          showValue={false}
          min={c + 1}
          max={c + rMax}
        />
      </NumberLine>
    </WidgetFrame>
  );
}
