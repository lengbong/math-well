"use client";
/**
 * 제곱해서 a가 되는 수 찾기(중3 제곱근).
 * 수직선 위의 점 x를 끌면 x²이 바로 보인다. 제곱해서 목표 수가 되는 x를 찾으면 깃발이 꽂힌다.
 * 양수 쪽에서 하나를 찾은 아이가 음수 쪽에도 하나 더 있다는 것을 스스로 알아채게 한다.
 * 목표가 2처럼 제곱수가 아니면 눈금 위에서는 끝내 찾을 수 없다 → 새로운 수(√2)가 필요하다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Label,
  NumberLine,
  NumberLinePoint,
  Point,
  Readout,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  fmtParen,
  roundTo,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "제곱해서 그 수가 되는 수",
  description: "수직선 위의 점을 움직여 제곱해서 목표 수가 되는 수를 모두 찾아요. 몇 개나 있을까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - target: 목표(제곱해서 이 수가 되는 x를 찾는다). 기본 9
 * - min, max: 수직선 범위. 기본 -5, 5
 * - step: 점이 움직이는 간격. 기본 0.5
 * - start: 점의 처음 위치. 기본 0
 *
 * onState: { target, x, square, found, both }
 *   found = 지금까지 찾은 x들(작은 것부터), both = 양수와 음수를 모두 찾았는지
 */
type Params = { target?: number; min?: number; max?: number; step?: number; start?: number };
export type SquareRootHunterState = { target: number; x: number; square: number; found: number[]; both: boolean };

/** 수 뒤 조사 '이/가': 마지막 숫자를 읽은 소리에 받침이 있으면 '이' */
const iga = (t: string) => `${t}${"013678".includes(t.slice(-1)) ? "이" : "가"}`;

export default function SquareRootHunter({ params, onState }: WidgetProps<Params, SquareRootHunterState>) {
  const P = withDefaults(params, { target: 9, min: -5, max: 5, step: 0.5, start: 0 });
  const step = P.step > 0 ? P.step : 0.5;
  const [x, setX] = useState(() => clamp(roundTo(P.start, step), P.min, P.max));
  const [found, setFound] = useState<number[]>([]);

  const square = cleanFloat(x * x);
  const hit = Math.abs(square - P.target) < 1e-9;
  const move = (v: number) => {
    setX(v);
    if (Math.abs(cleanFloat(v * v) - P.target) < 1e-9) setFound((f) => (f.includes(v) ? f : [...f, v].sort((p, q) => p - q)));
  };
  const both = found.some((v) => v > 0) && found.some((v) => v < 0);
  useReportState(onState, { target: P.target, x, square, found, both });

  const cmp = hit ? "같아요" : square < P.target ? `${fmtNum(P.target)}보다 작아요` : `${fmtNum(P.target)}보다 커요`;
  const subdivisions = Math.max(1, Math.round(1 / step));

  return (
    <WidgetFrame
      hint={`점을 끌어 제곱해서 ${iga(fmtNum(P.target))} 되는 수를 모두 찾아보세요`}
      readout={
        <>
          <Readout label="제곱" tone={hit ? "good" : "number"} emphasis>
            {`${fmtParen(x)}² = ${fmtNum(square)}`}
          </Readout>
          <Readout tone={hit ? "good" : "soft"}>{cmp}</Readout>
          <Readout label="찾은 수" tone="good">
            {found.length ? found.map((v) => fmtNum(v)).join(", ") : "아직 없어요"}
          </Readout>
        </>
      }
    >
      <NumberLine min={P.min} max={P.max} subdivisions={subdivisions <= 10 ? subdivisions : 1} above={72} label={`수직선. 점 x는 ${fmtNum(x)}`}>
        {found.map((v) => (
          <g key={v}>
            <Point x={v} y={0} tone="good" radius={7} />
            <Label x={v} y={40} place="n" tone="good" weight="bold">
              {`${fmtParen(v)}² = ${fmtNum(P.target)}`}
            </Label>
          </g>
        ))}
        <NumberLinePoint value={x} onChange={move} label="점 x" step={step} min={P.min} max={P.max} tone="number" showValue={(v) => `x = ${fmtNum(v)}`} />
      </NumberLine>
    </WidgetFrame>
  );
}
