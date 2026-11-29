"use client";
/**
 * 두 조건 우리(닭과 토끼): 두 종류의 수 x, y를 바꾸며 두 조건(전체 수, 합계)을 함께 맞춘다.
 * - swap: 전체 수는 지킨 채 한 마리씩 바꿔 치기 → 바꿀 때마다 합계가 일정하게 변하는 것을 본다.
 * - free: x, y를 따로 바꾼다 → 조건 하나만으로는 답이 여럿이고, 둘 다 맞는 것은 하나뿐임을 본다.
 * theme "animal"은 다리가 달린 동물로, "token"은 값이 적힌 패로 그린다(동전, 입장권 등).
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Slider, Stage, Stepper, Tex, WidgetFrame, clamp, fmtNum, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "닭과 토끼 우리",
  description: "두 종류의 수를 바꾸며 '전체 수'와 '합계' 두 조건을 한꺼번에 맞춰요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - nameA, nameB: 두 종류의 이름. 기본 "닭", "토끼"
 * - perA, perB: 하나마다 세는 양(다리 수, 값). 기본 2, 4
 * - total: 전체 수의 목표(x + y). 기본 10
 * - sum: 합계의 목표(perA·x + perB·y). 기본 28
 * - countLabel, sumLabel: 두 조건의 이름. 기본 "머리", "다리"
 * - countUnit, sumUnit: 단위. 기본 "마리", "개"
 * - theme: "animal" | "token". 기본 "animal"
 * - mode: "swap"(전체 수 고정, B의 수만 바꿈) | "free"(둘 다 바꿈). 기본 "swap"
 * - a, b: 처음 수. swap에서는 b만 쓰고 a = total − b. 기본 total, 0 (free는 1, 1)
 * - max: free 모드에서 한 종류의 최댓값. 기본 total
 *
 * onState: { a, b, count, sum, countOk, sumOk, solved }
 */
type Params = {
  nameA?: string;
  nameB?: string;
  perA?: number;
  perB?: number;
  total?: number;
  sum?: number;
  countLabel?: string;
  sumLabel?: string;
  countUnit?: string;
  sumUnit?: string;
  theme?: "animal" | "token";
  mode?: "swap" | "free";
  a?: number;
  b?: number;
  max?: number;
};
export interface TwoConditionState {
  a: number;
  b: number;
  count: number;
  sum: number;
  countOk: boolean;
  sumOk: boolean;
  solved: boolean;
}

export default function TwoConditionCage({ params, onState }: WidgetProps<Params, TwoConditionState>) {
  const p = withDefaults(params, {
    nameA: "닭",
    nameB: "토끼",
    perA: 2,
    perB: 4,
    total: 10,
    sum: 28,
    countLabel: "머리",
    sumLabel: "다리",
    countUnit: "마리",
    sumUnit: "개",
    theme: "animal" as string,
    mode: "swap" as string,
    a: undefined as number | undefined,
    b: undefined as number | undefined,
    max: undefined as number | undefined,
  });
  const total = Math.max(2, Math.round(p.total));
  const swap = p.mode !== "free";
  const max = Math.max(1, Math.round(p.max ?? total));
  const [b, setB] = useState(() => clamp(Math.round(p.b ?? (swap ? 0 : 1)), 0, swap ? total : max));
  const [aFree, setA] = useState(() => clamp(Math.round(p.a ?? 1), 0, max));
  const a = swap ? total - b : aFree;

  const count = a + b;
  const sum = p.perA * a + p.perB * b;
  const countOk = count === total;
  const sumOk = sum === p.sum;
  const solved = countOk && sumOk;
  useReportState(onState, { a, b, count, sum, countOk, sumOk, solved });

  const cap = swap ? total : max * 2;
  const cols = cap <= 12 ? 6 : cap <= 24 ? 8 : 12;
  const rows = Math.ceil(cap / cols);
  const mark = (ok: boolean) => (ok ? "✓" : "✗");
  const mulTex = (k: number, v: number) => (k === 1 ? `${v}` : `${k} \\times ${v}`);

  return (
    <WidgetFrame
      hint={swap ? `${p.nameB}의 수를 바꿔 보세요. 전체 수는 그대로예요` : `${p.nameA}, ${p.nameB}의 수를 따로 바꿔 보세요`}
      readout={
        <>
          <Readout label={`${p.countLabel} ${mark(countOk)}`} tone={countOk ? "good" : "bad"} emphasis={countOk}>
            <Tex>{`${a} + ${b} = ${count}`}</Tex>
            <span className="ml-1.5 text-xs font-normal text-ink-faint">
              목표 {fmtNum(total)}
              {p.countUnit}
            </span>
          </Readout>
          <Readout label={`${p.sumLabel} ${mark(sumOk)}`} tone={sumOk ? "good" : "bad"} emphasis={sumOk}>
            <Tex>{`${mulTex(p.perA, a)} + ${mulTex(p.perB, b)} = ${sum}`}</Tex>
            <span className="ml-1.5 text-xs font-normal text-ink-faint">
              목표 {fmtNum(p.sum)}
              {p.sumUnit}
            </span>
          </Readout>
          {solved ? (
            <Readout tone="good" emphasis>
              두 조건이 모두 맞아요!
            </Readout>
          ) : (
            countOk &&
            !sumOk && (
              <Readout>
                {p.sumLabel}: {fmtNum(Math.abs(sum - p.sum))}
                {p.sumUnit} {sum > p.sum ? "많아요" : "모자라요"}
              </Readout>
            )
          )}
        </>
      }
      controls={
        swap ? (
          <Slider label={`${p.nameB}의 수`} value={b} onChange={(v) => setB(clamp(Math.round(v), 0, total))} min={0} max={total} step={1} unit={p.countUnit} tone="function" />
        ) : (
          <>
            <Stepper label={`${p.nameA}의 수 x`} value={a} onChange={(v) => setA(clamp(Math.round(v), 0, max))} min={0} max={max} unit={p.countUnit} tone="number" />
            <Stepper label={`${p.nameB}의 수 y`} value={b} onChange={(v) => setB(clamp(Math.round(v), 0, max))} min={0} max={max} unit={p.countUnit} tone="function" />
          </>
        )
      }
    >
      <Stage
        xMin={0}
        xMax={cols}
        yMin={0}
        yMax={rows}
        maxHeight={rows * 64}
        padding={6}
        label={`${p.nameA} ${a}${p.countUnit}, ${p.nameB} ${b}${p.countUnit}. ${p.sumLabel} 합계 ${sum}${p.sumUnit}`}
      >
        <Herd a={a} b={b} cols={cols} rows={rows} perA={p.perA} perB={p.perB} animal={p.theme !== "token"} />
      </Stage>
    </WidgetFrame>
  );
}

function Herd({ a, b, cols, rows, perA, perB, animal }: { a: number; b: number; cols: number; rows: number; perA: number; perB: number; animal: boolean }) {
  const s = useStage();
  const u = Math.min(s.unitX, s.unitY);
  const items = [...Array.from({ length: a }, () => "A" as const), ...Array.from({ length: b }, () => "B" as const)].slice(0, cols * rows);
  return (
    <g aria-hidden="true">
      {items.map((kind, i) => {
        const cx = s.sx((i % cols) + 0.5);
        const cy = s.sy(rows - Math.floor(i / cols) - 0.5);
        const isA = kind === "A";
        const per = isA ? perA : perB;
        if (!animal) {
          const w = u * 0.84, h = u * 0.56;
          return (
            <g key={i}>
              <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={isA ? h / 2 : 5} className={isA ? "fill-strand-number-soft stroke-strand-number" : "fill-strand-function-soft stroke-strand-function"} strokeWidth={1.5} />
              <text x={cx} y={cy + u * 0.09} textAnchor="middle" fontSize={Math.max(9, u * (String(per).length > 3 ? 0.2 : 0.26))} fontWeight={700} className="fill-ink">
                {fmtNum(per)}
              </text>
            </g>
          );
        }
        const r = u * 0.2;
        const by = cy - u * 0.06;
        const legs = Math.min(per, 6);
        const legW = (r * 1.5) / Math.max(legs - 1, 1);
        return (
          <g key={i} className={isA ? "stroke-strand-number" : "stroke-strand-function"}>
            {Array.from({ length: legs }, (_, j) => {
              const lx = legs === 1 ? cx : cx - r * 0.75 + j * legW;
              return <path key={j} d={`M${lx} ${by + r * 0.7}V${by + r * 1.75}`} strokeWidth={Math.max(1.6, u * 0.045)} strokeLinecap="round" />;
            })}
            {isA ? (
              <>
                <path d={`M${cx + r * 0.9} ${by - r * 0.2}l${r * 0.55} ${r * 0.2}l${-r * 0.55} ${r * 0.25}z`} className="fill-gold" strokeWidth={0} />
                <path d={`M${cx - r * 0.2} ${by - r * 0.95}q${r * 0.2} ${-r * 0.55} ${r * 0.4} 0`} className="fill-bad" strokeWidth={0} />
                <circle cx={cx} cy={by} r={r} className="fill-strand-number-soft" strokeWidth={1.5} />
              </>
            ) : (
              <>
                <ellipse cx={cx - r * 0.4} cy={by - r * 1.25} rx={r * 0.24} ry={r * 0.7} className="fill-strand-function-soft" strokeWidth={1.5} />
                <ellipse cx={cx + r * 0.4} cy={by - r * 1.25} rx={r * 0.24} ry={r * 0.7} className="fill-strand-function-soft" strokeWidth={1.5} />
                <circle cx={cx} cy={by} r={r} className="fill-strand-function-soft" strokeWidth={1.5} />
              </>
            )}
            <circle cx={cx + (isA ? r * 0.35 : -r * 0.3)} cy={by - r * 0.2} r={Math.max(1.2, r * 0.11)} className="fill-ink" strokeWidth={0} />
            {!isA && <circle cx={cx + r * 0.3} cy={by - r * 0.2} r={Math.max(1.2, r * 0.11)} className="fill-ink" strokeWidth={0} />}
          </g>
        );
      })}
    </g>
  );
}
