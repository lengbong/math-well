"use client";
/**
 * 백분율 모눈: 기준량을 언제나 100칸짜리 모눈 하나로 놓는다.
 * count 모드: 기준량 N개(학생 등) 가운데 몇 개를 고르면, 한 개가 100 ÷ N칸씩 차지해 모눈이 칠해진다.
 * amount 모드: 기준량(가격 등)을 100칸으로 나눠 1칸 = 1%의 양을 보고, 칸 수(%)를 바꿔 비교하는 양을 구한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Slider, Stepper, WidgetFrame, clamp, fmtNum, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "백분율 모눈",
  description: "기준량을 100칸 모눈으로 놓고, 비교하는 양이 몇 칸인지 보며 백분율을 구해요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - mode: "count" | "amount". 기본 "count"
 * - base: 기준량. count는 1~50개, amount는 양(예: 20000). 기본 count 20 / amount 20000
 * - part: count 모드 처음 고른 개수. 기본 7
 * - percent: amount 모드 처음 %. 기본 10
 * - percentStep: amount 모드 % 간격. 기본 5
 * - unit: 단위. 기본 count "명" / amount "원"
 * - partLabel / restLabel: 칠한 쪽·남은 쪽 이름. 기본 "비교하는 양" / "나머지"
 * - itemLabel: count 모드 한 개의 이름(화면 낭독). 기본 "학생"
 * - baseMin, baseMax: count 모드 기준량 단추 범위. 기본 1, 50
 * - lock: true 또는 ["base", "part", "percent"]
 */
type Params = {
  mode?: string;
  base?: number;
  part?: number;
  percent?: number;
  percentStep?: number;
  unit?: string;
  partLabel?: string;
  restLabel?: string;
  itemLabel?: string;
  baseMin?: number;
  baseMax?: number;
  lock?: boolean | string[];
};

export interface PercentGridState {
  mode: "count" | "amount";
  /** 기준량 */
  base: number;
  /** 비교하는 양 */
  part: number;
  /** 백분율(%) */
  percent: number;
}

const won = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v).toLocaleString("ko-KR") : fmtNum(v, { digits: 2 }));

export default function PercentGrid({ params, onState }: WidgetProps<Params, PercentGridState>) {
  const p = withDefaults(params, {
    mode: "count",
    base: undefined as number | undefined,
    part: 7,
    percent: 10,
    percentStep: 5,
    unit: undefined as string | undefined,
    partLabel: "비교하는 양",
    restLabel: "나머지",
    itemLabel: "학생",
    baseMin: 1,
    baseMax: 50,
    lock: false as boolean | string[],
  });
  const amount = p.mode === "amount";
  const unit = p.unit ?? (amount ? "원" : "명");
  const bMin = clamp(Math.round(p.baseMin), 1, 50);
  const bMax = clamp(Math.round(p.baseMax), bMin, 50);
  const [base, setBaseRaw] = useState(() => (amount ? Math.max(1, p.base ?? 20000) : clamp(Math.round(p.base ?? 20), bMin, bMax)));
  const [part, setPart] = useState(() => clamp(Math.round(p.part), 0, base));
  const [pct, setPct] = useState(() => clamp(p.percent, 0, 100));

  const setBase = (v: number) => {
    setBaseRaw(v);
    setPart((k) => Math.min(k, v));
  };

  const percent = amount ? pct : (part / base) * 100;
  const partAmount = amount ? (base * pct) / 100 : part;
  useReportState(onState, { mode: amount ? "amount" : "count", base, part: partAmount, percent });

  const cells = percent; // 칠할 칸 수(소수 가능)
  const perItem = 100 / base;
  const pctText = Math.abs(percent - Math.round(percent * 10) / 10) < 1e-9 ? fmtNum(percent, { digits: 1 }) : `약 ${fmtNum(Math.round(percent * 10) / 10, { digits: 1 })}`;

  const lockBase = isLocked(p.lock, "base");
  const lockPart = isLocked(p.lock, "part");
  const lockPct = isLocked(p.lock, "percent");

  return (
    <WidgetFrame
      hint={amount ? "칸 수를 바꿔 보세요. 1칸이 1%예요" : lockPart ? undefined : "위의 동그라미를 눌러 골라 보세요"}
      readout={
        amount ? (
          <>
            <Readout label="기준량(100칸)">
              {won(base)}
              {unit}
            </Readout>
            <Readout label="1칸 = 1%">
              {won(base / 100)}
              {unit}
            </Readout>
            <Readout label={`${p.partLabel} (${fmtNum(pct, { digits: 1 })}칸)`} tone="data" emphasis>
              {won(partAmount)}
              {unit}
            </Readout>
            <Readout label={p.restLabel}>
              {won(base - partAmount)}
              {unit}
            </Readout>
          </>
        ) : (
          <>
            <Readout label="비">
              {part} : {base}
            </Readout>
            <Readout label="비율">
              {part}/{base} = {fmtNum(part / base, { digits: 3 })}
              {Math.abs(part / base - Math.round((part / base) * 1000) / 1000) > 1e-9 ? "…" : ""}
            </Readout>
            <Readout label="한 개가 차지하는 칸">
              {fmtNum(perItem, { digits: 2 })}
              {Math.abs(perItem - Math.round(perItem * 100) / 100) > 1e-9 ? "…" : ""}칸
            </Readout>
            <Readout label="백분율" tone="data" emphasis>
              {pctText}%
            </Readout>
          </>
        )
      }
      controls={
        amount
          ? !lockPct && (
              <Slider label="칠한 칸 수(%)" value={pct} onChange={setPct} min={0} max={100} step={p.percentStep} unit="%" tone="data" />
            )
          : (!lockBase || !lockPart) && (
              <div className="flex flex-wrap gap-x-6 gap-y-3">
                {!lockBase && <Stepper label="기준량" value={base} onChange={setBase} min={bMin} max={bMax} unit={unit} />}
                {!lockPart && <Stepper label="비교하는 양" value={part} onChange={setPart} min={0} max={base} unit={unit} tone="data" />}
              </div>
            )
      }
    >
      <GridDrawing
        amount={amount}
        base={base}
        part={part}
        cells={cells}
        onPick={amount || lockPart ? undefined : (k) => setPart(k === part ? k - 1 : k)}
        itemLabel={p.itemLabel}
        unit={unit}
      />
    </WidgetFrame>
  );
}

/* ───────── 그림 ───────── */

const W = 360;
const CELL = 24;
const GRID = CELL * 10;

function GridDrawing({
  amount,
  base,
  part,
  cells,
  onPick,
  itemLabel,
  unit,
}: {
  amount: boolean;
  base: number;
  part: number;
  cells: number;
  onPick?: (k: number) => void;
  itemLabel: string;
  unit: string;
}) {
  // 위쪽: 기준량 개수만큼 동그라미(count 모드)
  const perRow = 10;
  const dotR = 9;
  const dotGap = 34;
  const dotRows = amount ? 0 : Math.ceil(base / perRow);
  const dotsH = amount ? 0 : dotRows * dotGap + 16;
  const gx = (W - GRID) / 2;
  const gy = dotsH + 10;
  const H = gy + GRID + 12;
  const perItem = 100 / base;

  // 모눈 칸 j(0~99)는 [j, j+1) 구간. 항목 i는 [i·perItem, (i+1)·perItem) 구간 → 칸 안에서 겹치는 만큼 색칠
  const pieces: { x: number; y: number; w: number; alt: boolean }[] = [];
  for (let j = 0; j < 100; j++) {
    const lo = j;
    const hi = Math.min(j + 1, cells);
    if (hi <= lo) break;
    if (amount) {
      pieces.push({ x: 0, y: j, w: hi - lo, alt: false });
      continue;
    }
    // 이 칸에 걸치는 항목들
    const first = Math.floor(lo / perItem);
    for (let i = first; i * perItem < hi; i++) {
      const a = Math.max(lo, i * perItem);
      const b = Math.min(hi, (i + 1) * perItem);
      if (b - a > 1e-9) pieces.push({ x: a - lo, y: j, w: b - a, alt: i % 2 === 1 });
    }
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full max-w-[28rem]" role="img" aria-label={`100칸 모눈 가운데 ${fmtNum(cells, { digits: 1 })}칸이 칠해져 있어요`}>
      {!amount && (
        <g>
          <text x={6} y={12} className="fill-ink-soft text-[13px]">
            기준량 {base}
            {unit}
          </text>
          {Array.from({ length: base }, (_, i) => {
            const cx = (W - (perRow - 1) * dotGap) / 2 + (i % perRow) * dotGap;
            const cy = 16 + dotGap / 2 + Math.floor(i / perRow) * dotGap - 4;
            const on = i < part;
            return (
              <g
                key={i}
                onClick={onPick ? () => onPick(i + 1) : undefined}
                className={onPick ? "cursor-pointer" : undefined}
                role={onPick ? "button" : undefined}
                tabIndex={onPick ? 0 : undefined}
                aria-label={onPick ? `${itemLabel} ${i + 1}${on ? "까지 골랐어요" : "까지 고르기"}` : undefined}
                onKeyDown={
                  onPick
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onPick(i + 1);
                        }
                      }
                    : undefined
                }
                style={{ touchAction: "manipulation" }}
              >
                <rect x={cx - dotGap / 2} y={cy - dotGap / 2} width={dotGap} height={dotGap} className="fill-transparent" />
                <circle cx={cx} cy={cy} r={dotR} className={on ? (i % 2 ? "fill-strand-data/60" : "fill-strand-data") : "fill-sunken stroke-line"} strokeWidth={1} />
              </g>
            );
          })}
        </g>
      )}
      <rect x={gx} y={gy} width={GRID} height={GRID} className="fill-surface stroke-ink-faint" strokeWidth={1} />
      {pieces.map((pc, i) => {
        const col = pc.y % 10;
        const row = Math.floor(pc.y / 10);
        return (
          <rect
            key={i}
            x={gx + col * CELL + pc.x * CELL}
            y={gy + row * CELL}
            width={pc.w * CELL}
            height={CELL}
            className={pc.alt ? "fill-strand-data/55" : "fill-strand-data"}
          />
        );
      })}
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <path d={`M${gx + (i + 1) * CELL} ${gy}V${gy + GRID}`} className="stroke-line" strokeWidth={i === 4 ? 1.4 : 0.8} />
          <path d={`M${gx} ${gy + (i + 1) * CELL}H${gx + GRID}`} className="stroke-line" strokeWidth={i === 4 ? 1.4 : 0.8} />
        </g>
      ))}
      <rect x={gx} y={gy} width={GRID} height={GRID} className="fill-none stroke-ink-soft" strokeWidth={1.4} />
    </svg>
  );
}
