"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Toggle, WidgetFrame, clamp, gcd, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "배수 판",
  description: "수 판에서 두 수만큼씩 건너뛰며 배수와 공배수가 어디에 모이는지 봐요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - a: 첫째 건너뛰기 수(1~maxStep). 기본 3
 * - b: 둘째 건너뛰기 수. 없으면(기본) 한 수의 배수만
 * - max: 수 판 끝 수(10의 배수, 20~100). 기본 60
 * - maxStep: a, b의 최댓값. 기본 12
 * - showB: b를 처음부터 켤지(b가 있을 때). 기본 true
 * - lock: true | ["a", "b"]
 *
 * onState: { a, b, max, multiplesA, common, lcm }
 *   b가 꺼져 있으면 b·common·lcm은 null. multiplesA·common은 판 안의 것만.
 *   lcm은 판 밖이어도 실제 최소공배수.
 */
type Params = { a?: number; b?: number; max?: number; maxStep?: number; showB?: boolean; lock?: boolean | string[] };

export interface MultipleBoardState {
  a: number;
  b: number | null;
  max: number;
  multiplesA: number[];
  common: number[] | null;
  lcm: number | null;
}

const j = (n: number, withB: string, noB: string) => `${n}${[0, 1, 3, 6, 7, 8].includes(n % 10) ? withB : noB}`;

export default function MultipleBoard({ params, onState }: WidgetProps<Params, MultipleBoardState>) {
  const p = withDefaults(params, {
    a: 3,
    b: undefined as number | undefined,
    max: 60,
    maxStep: 12,
    showB: true,
    lock: false as boolean | string[],
  });
  const max = clamp(Math.round(p.max / 10) * 10, 20, 100);
  const maxStep = clamp(Math.round(p.maxStep), 2, 20);
  const hasB = typeof p.b === "number";
  const [a, setA] = useState(() => clamp(Math.round(p.a), 1, maxStep));
  const [b, setB] = useState(() => clamp(Math.round((p.b as number) ?? 4), 1, maxStep));
  const [onB, setOnB] = useState(hasB && p.showB);
  const locked = (k: string) => isLocked(p.lock, k);

  const nums = Array.from({ length: max }, (_, i) => i + 1);
  const multiplesA = nums.filter((x) => x % a === 0);
  const common = onB ? nums.filter((x) => x % a === 0 && x % b === 0) : null;
  const lcm = onB ? (a * b) / gcd(a, b) : null;

  useReportState(onState, { a, b: onB ? b : null, max, multiplesA, common, lcm });

  const shown = (xs: number[]) => (xs.length > 6 ? `${xs.slice(0, 6).join(", ")}, …` : xs.length ? xs.join(", ") : "없어요");

  return (
    <WidgetFrame
      hint="건너뛰는 수를 바꿔 보세요"
      readout={
        <>
          <Readout label={`${a}의 배수`} tone="number">
            {shown(multiplesA)}
          </Readout>
          {onB && (
            <Readout label={`${b}의 배수`} tone="function">
              {shown(nums.filter((x) => x % b === 0))}
            </Readout>
          )}
          {onB && common && (
            <Readout label="공배수" tone="good" emphasis>
              {common.length ? shown(common) : `${max}까지는 없어요`}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!locked("a") && <Stepper label={<span className="text-strand-number">첫째 수</span>} ariaLabel="첫째 수" value={a} onChange={setA} min={1} max={maxStep} tone="number" />}
          {hasB && !locked("b") && onB && (
            <Stepper label={<span className="text-strand-function">둘째 수</span>} ariaLabel="둘째 수" value={b} onChange={setB} min={1} max={maxStep} tone="function" />
          )}
          {hasB && !locked("b") && <Toggle label="둘째 수도 보기" checked={onB} onChange={setOnB} tone="function" />}
        </>
      }
      footer={
        onB && common && common.length > 0 ? (
          <span>
            {j(a, "과", "와")} {b}의 공배수 가운데 가장 작은 수는 <b className="font-semibold text-good">{common[0]}</b>
            {[0, 1, 3, 6, 7, 8].includes(common[0] % 10) ? "이에요" : "예요"}. 다른 공배수들과 견주어 보세요.
          </span>
        ) : undefined
      }
    >
      <Board max={max} a={a} b={onB ? b : null} />
    </WidgetFrame>
  );
}

function Board({ max, a, b }: { max: number; a: number; b: number | null }) {
  const cols = 10;
  const rows = max / cols;
  const C = 34;
  const W = cols * C + 4;
  const H = rows * C + 4;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="mx-auto block h-auto w-full max-w-[26rem] select-none"
      role="img"
      aria-label={`1부터 ${max}까지 수 판. ${a}의 배수${b ? `와 ${b}의 배수` : ""}에 표시`}
    >
      {Array.from({ length: max }, (_, i) => {
        const x0 = i + 1;
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = 2 + col * C;
        const y = 2 + row * C;
        const inA = x0 % a === 0;
        const inB = b != null && x0 % b === 0;
        const both = inA && inB;
        return (
          <g key={i}>
            <rect
              x={x + 1}
              y={y + 1}
              width={C - 2}
              height={C - 2}
              rx={6}
              className={both ? "fill-good" : inA ? "fill-strand-number-soft" : "fill-sunken"}
            />
            {inB && !both && (
              <rect x={x + 3} y={y + 3} width={C - 6} height={C - 6} rx={5} className="fill-none stroke-strand-function" strokeWidth={2.5} />
            )}
            {inA && !both && <circle cx={x + C - 8} cy={y + 8} r={3.5} className="fill-strand-number" />}
            <text
              x={x + C / 2}
              y={y + C / 2 + 5}
              textAnchor="middle"
              className={both ? "fill-surface text-[14px] font-semibold" : inA || inB ? "fill-ink text-[14px] font-semibold" : "fill-ink-faint text-[13px]"}
            >
              {x0}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
