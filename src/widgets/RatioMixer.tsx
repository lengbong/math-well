"use client";
/**
 * 비율 섞기: 두 재료(기본은 주스 원액과 물)의 양을 바꾸면
 * 잔의 색·진하기, 비, 비율, 백분율, 같은 비율의 다른 짝이 즉시 바뀐다.
 *
 * 비 a : b 에서 오른쪽(b)이 기준량, 왼쪽(a)이 비교하는 양이다. 비율 = a ÷ b.
 */
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";

export const meta: WidgetMeta = {
  title: "비율 섞기",
  description: "원액과 물의 양을 바꾸며 맛과 비·비율·백분율이 어떻게 변하는지 봐요.",
  strand: "function",
  lab: true,
};

type Show = "ratio" | "terms" | "rate" | "percent" | "pairs";

export interface RatioMixerParams {
  /** 처음 원액(비교하는 양) 양. 기본 2 */
  a?: number;
  /** 처음 물(기준량) 양. 기본 3 */
  b?: number;
  /** 각 재료의 최댓값. 기본 12 */
  max?: number;
  /** 재료 이름. 기본 { a: "원액", b: "물" } */
  labels?: { a?: string; b?: string };
  /** 단위. 기본 "컵" */
  unit?: string;
  /** 보여 줄 읽기 값. 기본 전부. 잔과 진하기는 항상 보인다. */
  show?: Show[];
  /** 한쪽 양을 고정 */
  lockA?: boolean;
  lockB?: boolean;
  /** 옆에 놓을 견본 잔(같은 맛인지 비교) */
  compare?: { a: number; b: number };
}

export interface RatioMixerState {
  a: number;
  b: number;
  /** 비율 a ÷ b */
  rate: number;
  /** 백분율(비율 × 100) */
  percent: number;
  /** 가장 간단한 자연수의 비 */
  simplest: [number, number];
  /** 견본 잔과 비율이 같은지(견본이 없으면 null) */
  matchesCompare: boolean | null;
}

const ALL: Show[] = ["ratio", "terms", "rate", "percent", "pairs"];
const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;
/** 소수 표기: 딱 떨어지면 그대로, 아니면 "약 0.67" */
const approx = (v: number, d = 2) => (round(v, d) === v ? `${v}` : `약 ${round(v, d)}`);

/** 원액 비중(0~1) → 잔 색. 토큰 두 개를 섞는다. */
const juiceColor = (share: number) =>
  `color-mix(in oklab, var(--color-strand-number) ${Math.round(share * 100)}%, var(--color-brand-soft))`;

function tasteWord(rate: number) {
  if (rate >= 2) return "아주 진해요";
  if (rate >= 1) return "진한 편이에요";
  if (rate >= 0.5) return "적당해요";
  if (rate >= 0.25) return "연한 편이에요";
  return "거의 물맛이에요";
}

/** 슬라이더 모양(토큰 색). React 19가 <head>로 올리고 한 번만 넣는다. */
const RANGE_CSS = `
.mw-range{appearance:none;-webkit-appearance:none;background:transparent}
.mw-range::-webkit-slider-runnable-track{height:8px;border-radius:999px;background:linear-gradient(to right,var(--fill) var(--p),var(--color-sunken) var(--p))}
.mw-range::-moz-range-track{height:8px;border-radius:999px;background:linear-gradient(to right,var(--fill) var(--p),var(--color-sunken) var(--p))}
.mw-range::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-9px;border-radius:999px;background:var(--color-surface);border:3px solid var(--fill);box-shadow:var(--shadow-card)}
.mw-range::-moz-range-thumb{width:20px;height:20px;border-radius:999px;background:var(--color-surface);border:3px solid var(--fill)}
.mw-range:focus-visible{outline:2px solid var(--color-brand);outline-offset:2px;border-radius:999px}
.mw-range-juice{--fill:var(--color-strand-number)}
.mw-range-water{--fill:var(--color-strand-function)}
`;

export default function RatioMixer({ params, onState }: WidgetProps<RatioMixerParams, RatioMixerState>) {
  const max = Math.max(2, Math.round(params?.max ?? 12));
  const la = params?.labels?.a ?? "원액";
  const lb = params?.labels?.b ?? "물";
  const unit = params?.unit ?? "컵";
  const show = new Set(params?.show ?? ALL);
  const cmp = params?.compare;

  const [a, setA] = useState(() => clamp(Math.round(params?.a ?? 2), 1, max));
  const [b, setB] = useState(() => clamp(Math.round(params?.b ?? 3), 1, max));

  const ca = cmp?.a;
  const cb = cmp?.b;
  const state = useMemo<RatioMixerState>(() => {
    const g = gcd(a, b);
    return {
      a,
      b,
      rate: a / b,
      percent: (a / b) * 100,
      simplest: [a / g, b / g],
      matchesCompare: ca !== undefined && cb !== undefined ? a * cb === b * ca : null,
    };
  }, [a, b, ca, cb]);

  // 부모가 매번 새 함수를 넘겨도 상태가 바뀔 때만 알린다
  const report = useRef(onState);
  useEffect(() => {
    report.current = onState;
  });
  useEffect(() => {
    report.current?.(state);
  }, [state]);

  const percentText = round(state.percent, 1) === state.percent ? `${state.percent}%` : `약 ${round(state.percent, 1)}%`;
  const vsCompare =
    cmp && (state.matchesCompare ? "견본 잔과 맛이 똑같아요." : a * cmp.b > b * cmp.a ? "견본 잔보다 진해요." : "견본 잔보다 연해요.");

  const [sa, sb] = state.simplest;
  const pairs = [1, 2, 3, 4]
    .map((k) => [sa * k, sb * k] as const)
    .filter(([x, y]) => !(x === a && y === b))
    .slice(0, 3);

  return (
    <div className="w-full select-none rounded-card border border-line bg-surface p-3 sm:p-4">
      <style href="mathwell-ratio-mixer" precedence="default">
        {RANGE_CSS}
      </style>
      <Scene a={a} b={b} max={max} la={la} lb={lb} cmp={cmp} setA={params?.lockA ? undefined : setA} setB={params?.lockB ? undefined : setB} />

      <p className="mt-1 text-center text-sm text-ink-soft" aria-live="polite">
        내 잔은 <b className="font-semibold text-ink">{tasteWord(state.rate)}</b>
        {vsCompare && <> · {vsCompare}</>}
      </p>

      <div className="mx-auto mt-3 grid max-w-xl gap-1 sm:grid-cols-2 sm:gap-x-4">
        <Amount label={la} unit={unit} value={a} max={max} locked={params?.lockA} onChange={setA} tone="juice" />
        <Amount label={lb} unit={unit} value={b} max={max} locked={params?.lockB} onChange={setB} tone="water" />
      </div>

      {(show.has("ratio") || show.has("rate") || show.has("percent")) && (
        <div className="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3" aria-live="polite">
          {show.has("ratio") && (
            <Readout title="비">
              <span className="text-xl font-semibold tabular-nums">
                {a} : {b}
              </span>
              <span className="block text-xs text-ink-soft">
                {lb}에 대한 {la}의 비
              </span>
            </Readout>
          )}
          {show.has("rate") && (
            <Readout title="비율">
              <span className="text-xl font-semibold tabular-nums">
                {a}/{b}
              </span>
              <span className="block text-xs text-ink-soft">= {approx(state.rate)}</span>
            </Readout>
          )}
          {show.has("percent") && (
            <Readout title="백분율">
              <span className="text-xl font-semibold tabular-nums">{percentText}</span>
              <span className="block text-xs text-ink-soft">비율 × 100</span>
            </Readout>
          )}
        </div>
      )}

      {show.has("terms") && (
        <p className="mt-2 text-sm text-ink-soft">
          기준량은 <b className="font-semibold text-brand-deep">{lb} {b}{unit}</b>, 비교하는 양은{" "}
          <b className="font-semibold text-strand-number">{la} {a}{unit}</b>이에요.
        </p>
      )}

      {show.has("pairs") && (
        <div className="mt-3">
          <p className="text-xs text-ink-faint">맛이 똑같은 다른 짝</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {pairs.map(([x, y]) => (
              <span key={`${x}:${y}`} className="rounded-full bg-sunken px-2.5 py-1 text-sm tabular-nums text-ink-soft">
                {x} : {y}
              </span>
            ))}
            {sa !== a && <span className="rounded-full bg-brand-soft px-2.5 py-1 text-sm tabular-nums text-brand-deep">가장 간단히 {sa} : {sb}</span>}
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────── 그림 ───────── */

const W = 360;
const CELL = 22;

function Scene({
  a,
  b,
  max,
  la,
  lb,
  cmp,
  setA,
  setB,
}: {
  a: number;
  b: number;
  max: number;
  la: string;
  lb: string;
  cmp?: { a: number; b: number };
  setA?: (n: number) => void;
  setB?: (n: number) => void;
}) {
  // 컵 줄: 한 줄에 최대 6칸, 넘으면 두 줄
  const perRow = Math.min(6, max);
  const rows = Math.ceil(max / perRow);
  const rowH = rows * (CELL + 4);
  const H = 24 + rowH * 2 + 24 + 8;
  const share = a / (a + b);
  const glassX = cmp ? 196 : 236;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full max-w-[30rem]" role="img" aria-label={`${la} ${a}, ${lb} ${b}을 섞은 잔`}>
      <CupRow y={20} label={la} n={a} max={max} perRow={perRow} kind="juice" onPick={setA} />
      <CupRow y={20 + rowH + 22} label={lb} n={b} max={max} perRow={perRow} kind="water" onPick={setB} />

      <Glass x={glassX} y={10} h={H - 20} share={share} fill={(a + b) / (2 * max)} caption="내 잔" />
      {cmp && (
        <Glass
          x={286}
          y={10}
          h={H - 20}
          share={cmp.a / (cmp.a + cmp.b)}
          fill={(cmp.a + cmp.b) / (2 * max)}
          caption={`견본 ${cmp.a}:${cmp.b}`}
          dashed
        />
      )}
    </svg>
  );
}

function CupRow({
  y,
  label,
  n,
  max,
  perRow,
  kind,
  onPick,
}: {
  y: number;
  label: string;
  n: number;
  max: number;
  perRow: number;
  kind: "juice" | "water";
  onPick?: (n: number) => void;
}) {
  return (
    <g>
      <text x={4} y={y - 6} className="fill-ink-soft text-[11px]">
        {label} {n}
      </text>
      {Array.from({ length: max }, (_, i) => {
        const col = i % perRow;
        const row = Math.floor(i / perRow);
        const on = i < n;
        const x = 4 + col * (CELL + 4);
        const cy = y + row * (CELL + 4);
        return (
          <rect
            key={i}
            x={x}
            y={cy}
            width={CELL}
            height={CELL}
            rx={5}
            onClick={onPick ? () => onPick(i + 1) : undefined}
            className={[
              "transition-colors duration-150",
              on ? (kind === "juice" ? "fill-strand-number" : "fill-strand-function") : "fill-sunken",
              onPick ? "cursor-pointer" : "",
            ].join(" ")}
            opacity={on && kind === "water" ? 0.55 : 1}
          />
        );
      })}
    </g>
  );
}

function Glass({
  x,
  y,
  h,
  share,
  fill,
  caption,
  dashed,
}: {
  x: number;
  y: number;
  h: number;
  share: number;
  fill: number;
  caption: string;
  dashed?: boolean;
}) {
  const id = useId();
  const w = 68;
  const inner = h - 22;
  const level = Math.max(0.08, Math.min(1, fill)) * (inner - 6);
  const top = y + inner - level;
  // 진하기 막대: 원액 비중 0~1
  return (
    <g>
      <clipPath id={id}>
        <path d={`M${x} ${y} L${x + w} ${y} L${x + w - 8} ${y + inner} L${x + 8} ${y + inner} Z`} />
      </clipPath>
      <rect x={x} y={top} width={w} height={level + 6} clipPath={`url(#${id})`} style={{ fill: juiceColor(share), transition: "y .2s, height .2s" }} />
      <path
        d={`M${x} ${y} L${x + 8} ${y + inner} L${x + w - 8} ${y + inner} L${x + w} ${y}`}
        className="fill-none stroke-ink-faint"
        strokeWidth={2}
        strokeDasharray={dashed ? "4 3" : undefined}
        strokeLinejoin="round"
      />
      <text x={x + w / 2} y={y + inner + 14} textAnchor="middle" className="fill-ink-soft text-[11px]">
        {caption}
      </text>
    </g>
  );
}

/* ───────── 조작 ───────── */

function Amount({
  label,
  unit,
  value,
  max,
  locked,
  onChange,
  tone,
}: {
  label: string;
  unit: string;
  value: number;
  max: number;
  locked?: boolean;
  onChange: (n: number) => void;
  tone: "juice" | "water";
}) {
  const id = useId();
  const set = (n: number) => onChange(clamp(n, 1, max));
  const btn =
    "grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-lg text-ink transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-40";
  return (
    <div>
      <div className="flex items-baseline justify-between px-1 text-sm">
        <label htmlFor={id} className="font-medium text-ink-soft">
          {label}
          {locked && <span className="ml-1 text-xs text-ink-faint">(고정)</span>}
        </label>
        <span className="tabular-nums font-semibold text-ink">
          {value}
          {unit}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} onClick={() => set(value - 1)} disabled={locked || value <= 1} aria-label={`${label} 한 ${unit} 빼기`}>
          −
        </button>
        <input
          id={id}
          type="range"
          min={1}
          max={max}
          step={1}
          value={value}
          disabled={locked}
          onChange={(e) => set(Number(e.target.value))}
          aria-valuetext={`${value}${unit}`}
          style={{ ["--p" as string]: `${((value - 1) / (max - 1)) * 100}%` }}
          className={`mw-range h-11 min-w-0 flex-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${tone === "juice" ? "mw-range-juice" : "mw-range-water"}`}
        />
        <button type="button" className={btn} onClick={() => set(value + 1)} disabled={locked || value >= max} aria-label={`${label} 한 ${unit} 더하기`}>
          +
        </button>
      </div>
    </div>
  );
}

function Readout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl bg-sunken px-3 py-2">
      <p className="text-xs text-ink-faint">{title}</p>
      {children}
    </div>
  );
}
