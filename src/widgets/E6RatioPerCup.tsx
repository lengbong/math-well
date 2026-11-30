"use client";
/**
 * 물 1컵마다 원액 몇 컵? — 비율(비교하는 양 ÷ 기준량)을 "기준량 1마다의 양"으로 보여 준다.
 * 원액(주황) 컵마다 물컵 수만큼 조각을 내고, 물(파랑) 컵마다 한 조각씩 나눠 얹는다.
 * 물컵 하나 위에 쌓인 주황 높이 = 원액 ÷ 물 = 비율. 높이가 같으면 맛(진하기)이 같다.
 *
 * params
 * - a: 원액(비교하는 양) 컵 수. 기본 2
 * - b: 물(기준량) 컵 수. 기본 3
 * - max: 각 재료의 최댓값(2~9). 기본 6
 * - compare: { a, b } 견본 잔의 높이를 점선으로
 * - lock: true 또는 ["a", "b"]
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Readout,
  Stepper,
  WidgetFrame,
  clamp,
  fmtNum,
  gcd,
  isLocked,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "물 1컵마다 원액 몇 컵?",
  description:
    "원액을 물컵마다 똑같이 나눠 얹어, 비율이 '기준량 1마다의 양'이라는 것을 봐요.",
  strand: "function",
  lab: true,
};

type Params = {
  a?: number;
  b?: number;
  max?: number;
  compare?: { a: number; b: number };
  lock?: boolean | string[];
};

export interface E6RatioPerCupState {
  a: number;
  b: number;
  /** 비율 a ÷ b = 물 1컵 위에 얹힌 원액 */
  rate: number;
  /** 견본과 비율이 같은지(견본이 없으면 null) */
  matchesCompare: boolean | null;
}

/** a/b를 기약분수 글자로. 나누어떨어지면 자연수 */
function fracText(a: number, b: number) {
  const g = gcd(a, b);
  const n = a / g;
  const d = b / g;
  return d === 1 ? `${n}` : `${n}/${d}`;
}
const decText = (v: number) =>
  Math.abs(v * 100 - Math.round(v * 100)) < 1e-9
    ? fmtNum(v)
    : `약 ${fmtNum(Math.round(v * 100) / 100)}`;

const W = 360;
const CUP = 34;

export default function E6RatioPerCup({
  params,
  onState,
}: WidgetProps<Params, E6RatioPerCupState>) {
  const p = withDefaults(params, {
    a: 2,
    b: 3,
    max: 6,
    compare: undefined as { a: number; b: number } | undefined,
    lock: false as boolean | string[],
  });
  const max = clamp(Math.round(p.max), 2, 9);
  const [a, setA] = useState(() => clamp(Math.round(p.a), 1, max));
  const [b, setB] = useState(() => clamp(Math.round(p.b), 1, max));
  const cmp = p.compare;
  const rate = a / b;
  const cmpRate = cmp ? cmp.a / cmp.b : null;
  const matches = cmp ? a * cmp.b === b * cmp.a : null;
  useReportState(onState, { a, b, rate, matchesCompare: matches });

  const lockA = isLocked(p.lock, "a");
  const lockB = isLocked(p.lock, "b");

  const vsCmp =
    cmp &&
    (matches
      ? "견본과 높이가 같아요 → 맛이 같아요"
      : a * cmp.b > b * cmp.a
        ? "견본보다 높아요 → 더 진해요"
        : "견본보다 낮아요 → 더 연해요");

  return (
    <WidgetFrame
      hint={
        lockA && lockB
          ? undefined
          : "컵 수를 바꿔 보세요. 물컵 위 주황 높이가 어떻게 되나요?"
      }
      readout={
        <>
          <Readout label="비">
            {a} : {b}
          </Readout>
          <Readout label="물 1컵마다 원액" tone="number" emphasis>
            {fracText(a, b)}컵
            {fracText(a, b).includes("/") ? ` (${decText(rate)})` : ""}
          </Readout>
          <Readout label="비율 = 원액 ÷ 물">
            {a} ÷ {b} = {fracText(a, b)}
          </Readout>
          {vsCmp && <Readout label="견본과 견주면">{vsCmp}</Readout>}
        </>
      }
      controls={
        (!lockA || !lockB) && (
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {!lockA && (
              <Stepper
                label="원액(비교하는 양)"
                value={a}
                onChange={setA}
                min={1}
                max={max}
                unit="컵"
                tone="number"
              />
            )}
            {!lockB && (
              <Stepper
                label="물(기준량)"
                value={b}
                onChange={setB}
                min={1}
                max={max}
                unit="컵"
                tone="function"
              />
            )}
          </div>
        )
      }
    >
      <Drawing
        a={a}
        b={b}
        cmpRate={cmpRate}
        cmpText={cmp ? `${cmp.a}:${cmp.b}` : ""}
      />
    </WidgetFrame>
  );
}

function Drawing({
  a,
  b,
  cmpRate,
  cmpText,
}: {
  a: number;
  b: number;
  cmpRate: number | null;
  cmpText: string;
}) {
  const gap = 8;
  const slice = CUP / b;
  const cw = Math.min(
    CUP,
    (W - 90 - (Math.max(a, b) - 1) * gap) / Math.max(a, b),
  );
  const rowX = (n: number) => (W - 84 - (n * cw + (n - 1) * gap)) / 2;

  // 위: 원액 컵(조각선), 가운데: 물컵 위에 쌓인 조각, 아래: 물컵
  const juiceY = 22;
  const stackTop = juiceY + CUP + 34;
  const tallest = Math.max(a / b, 1, cmpRate ?? 0);
  const baseY = stackTop + tallest * CUP + 6;
  const H = baseY + CUP + 26;
  const jx = rowX(a);
  const wx = rowX(b);
  const oneY = baseY - CUP;
  const cmpY = cmpRate !== null ? baseY - cmpRate * CUP : null;
  const lineL = Math.min(wx, jx) - 4;
  const lineR = W - 70;
  // 두 기준선이 가까우면 이름표를 위아래로 벌려 겹치지 않게 한다
  const near = cmpY !== null && Math.abs(cmpY - oneY) < 16;
  const cmpBelow = cmpY !== null && cmpY > oneY;
  const oneLabelY = near ? (cmpBelow ? oneY - 3 : oneY + 13) : oneY + 4;
  const cmpLabelY = cmpY === null ? 0 : near ? (cmpBelow ? cmpY + 13 : cmpY - 3) : cmpY + 4;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="mx-auto block h-auto w-full max-w-[28rem]"
      role="img"
      aria-label={`원액 ${a}컵을 물 ${b}컵에 똑같이 나누면 물 1컵마다 원액 ${fracText(a, b)}컵이에요`}
    >
      <text x={6} y={13} className="fill-ink-soft text-[13px]">
        원액 {a}컵 · 한 컵을 {b}조각으로
      </text>
      {Array.from({ length: a }, (_, j) => (
        <g key={j}>
          <rect
            x={jx + j * (cw + gap)}
            y={juiceY}
            width={cw}
            height={CUP}
            rx={4}
            className="fill-strand-number"
            opacity={j % 2 ? 0.6 : 1}
          />
          {Array.from({ length: b - 1 }, (_, k) => (
            <line
              key={k}
              x1={jx + j * (cw + gap)}
              x2={jx + j * (cw + gap) + cw}
              y1={juiceY + (k + 1) * slice}
              y2={juiceY + (k + 1) * slice}
              className="stroke-surface"
              strokeWidth={1.5}
            />
          ))}
        </g>
      ))}
      <text
        x={W / 2}
        y={juiceY + CUP + 20}
        textAnchor="middle"
        className="fill-ink-faint text-[13px]"
      >
        ↓ 물컵마다 한 조각씩 ↓
      </text>

      {/* 1컵 높이 기준선 */}
      <line
        x1={lineL}
        x2={lineR}
        y1={oneY}
        y2={oneY}
        className="stroke-ink-faint"
        strokeDasharray="3 3"
        strokeWidth={1}
      />
      <text x={lineR + 4} y={oneLabelY} className="fill-ink-faint text-[13px]">
        1컵
      </text>
      {cmpY !== null && (
        <>
          <line
            x1={lineL}
            x2={lineR}
            y1={cmpY}
            y2={cmpY}
            className="stroke-brand"
            strokeDasharray="6 3"
            strokeWidth={1.5}
          />
          <text
            x={lineR + 4}
            y={cmpLabelY}
            className="fill-brand text-[13px] font-semibold"
          >
            견본 {cmpText}
          </text>
        </>
      )}

      {Array.from({ length: b }, (_, k) => {
        const x = wx + k * (cw + gap);
        return (
          <g key={k}>
            {Array.from({ length: a }, (_, j) => (
              <rect
                key={j}
                x={x + 2}
                y={baseY - (j + 1) * slice}
                width={cw - 4}
                height={slice}
                className="fill-strand-number stroke-surface"
                strokeWidth={1}
                opacity={j % 2 ? 0.6 : 1}
              />
            ))}
            <rect
              x={x}
              y={baseY}
              width={cw}
              height={CUP}
              rx={4}
              className="fill-strand-function"
              opacity={0.55}
            />
          </g>
        );
      })}
      <text x={6} y={H - 8} className="fill-ink-soft text-[13px]">
        물 {b}컵 · 한 컵 위에 원액 {fracText(a, b)}컵
      </text>
    </svg>
  );
}
