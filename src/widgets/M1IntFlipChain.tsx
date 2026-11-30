"use client";
/**
 * 부호 뒤집기 사슬(중1 정수와 유리수의 곱셈).
 * 곱하는 수를 카드로 늘어놓고, 카드마다 부호를 바꿀 수 있다(양수 주황, 음수 파랑).
 * 방향 화살표가 → 로 출발해서 음수 카드를 지날 때마다 한 번씩 뒤집힌다.
 * 음수가 짝수 개면 제자리(+), 홀수 개면 반대(−)라는 것을 손으로 확인한다.
 * repeat를 주면 같은 수를 몇 번 곱할지(거듭제곱) 바꿀 수 있다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, clamp, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "부호 뒤집기 사슬",
  description: "음수를 하나 곱할 때마다 방향이 한 번 뒤집혀요. 여러 수의 곱의 부호를 음수의 개수로 정해 봐요.",
  strand: "number",
  lab: true,
};

type F = number | [number, number];

/**
 * params
 * - factors: 곱하는 수들. 정수 또는 [분자, 분모](부호는 분자에). 기본 [-1, -2, -3, 4]
 * - repeat: { min, max } 를 주면 factors[0]만 쓰고 "몇 번 곱할지"를 바꾼다(거듭제곱). 기본 없음
 * - count: repeat일 때 처음 개수. 기본 2
 * - lock: true(부호 못 바꿈) | ["signs","count"] | [0, 2](그 번호의 카드만 부호 잠금)
 */
export type M1IntFlipChainParams = {
  factors?: F[];
  repeat?: { min: number; max: number };
  count?: number;
  lock?: boolean | (string | number)[];
};

export interface M1IntFlipChainState {
  /** 지금 카드의 값(소수) */
  values: number[];
  /** 곱 = num/den(약분, den > 0) */
  num: number;
  den: number;
  product: number;
  negatives: number;
  sign: "+" | "-" | "0";
  count: number;
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a) || 1);
const norm = (f: F): [number, number] => (Array.isArray(f) ? [f[0] * Math.sign(f[1] || 1), Math.abs(f[1] || 1)] : [f, 1]);
const texOf = ([n, d]: [number, number], paren = true) => {
  const body = d === 1 ? `${Math.abs(n)}` : `\\frac{${Math.abs(n)}}{${d}}`;
  const s = n < 0 ? "-" : n > 0 ? "+" : "";
  if (!paren) return `${n < 0 ? "-" : ""}${body}`;
  return n === 0 ? "0" : d === 1 ? `(${s}${body})` : `\\left(${s}${body}\\right)`;
};

export default function M1IntFlipChain({ params, onState }: WidgetProps<M1IntFlipChainParams, M1IntFlipChainState>) {
  const p = withDefaults(params, {
    factors: [-1, -2, -3, 4] as F[],
    repeat: undefined as { min: number; max: number } | undefined,
    count: 2,
    lock: false as boolean | (string | number)[],
  });
  const base = p.factors.map(norm);
  const rep = p.repeat ? { min: Math.max(1, Math.round(p.repeat.min)), max: Math.min(10, Math.round(p.repeat.max)) } : null;
  const [signs, setSigns] = useState<number[]>(() => base.map(([n]) => (n < 0 ? -1 : 1)));
  const [count, setCount] = useState(() => (rep ? clamp(Math.round(p.count), rep.min, rep.max) : base.length));
  const lockArr = Array.isArray(p.lock) ? p.lock : [];
  const signLocked = (i: number) => p.lock === true || lockArr.includes("signs") || lockArr.includes(i);

  // 지금 카드들
  const cards: [number, number][] = rep
    ? Array.from({ length: count }, () => [Math.abs(base[0][0]) * signs[0], base[0][1]] as [number, number])
    : base.map(([n, d], i) => [Math.abs(n) * signs[i], d] as [number, number]);
  let num = 1;
  let den = 1;
  for (const [n, d] of cards) {
    num *= n;
    den *= d;
    const g = gcd(num, den);
    num /= g;
    den /= g;
  }
  num += 0;
  const negatives = cards.filter(([n]) => n < 0).length;
  const sign = num > 0 ? "+" : num < 0 ? "-" : "0";
  useReportState(onState, { values: cards.map(([n, d]) => n / d), num, den, product: num / den, negatives, sign, count: cards.length });

  const flip = (i: number) => setSigns((s) => s.map((v, j) => (j === i ? -v : v)));

  // 카드를 지난 뒤의 방향: +1 = →, −1 = ←
  const dirs: number[] = [];
  let dir = 1;
  for (const [n] of cards) {
    if (n < 0) dir = -dir;
    dirs.push(n === 0 ? 0 : dir);
  }
  const hasZero = cards.some(([n]) => n === 0);
  const eq = `${rep && count > 1 ? `${texOf(cards[0])}^{${count}}` : cards.map((c) => texOf(c)).join(" \\times ")} = ${texOf([num, den], false)}`;

  return (
    <WidgetFrame
      hint={rep ? "몇 번 곱할지 바꿔 보세요. 화살표는 음수 카드를 지날 때마다 뒤집혀요" : "카드의 부호를 바꿔 보세요. 화살표는 음수 카드를 지날 때마다 뒤집혀요"}
      readout={
        <>
          <Readout tone={sign === "+" ? "number" : sign === "-" ? "function" : "ink"}>
            <Tex>{eq}</Tex>
          </Readout>
          <Readout label="음수 카드">
            {negatives}개{negatives > 0 ? (negatives % 2 === 0 ? " (짝수)" : " (홀수)") : ""}
          </Readout>
          <Readout label="곱의 부호" tone={sign === "+" ? "number" : sign === "-" ? "function" : "ink"} emphasis>
            {hasZero ? "0 (0을 곱하면 0)" : sign === "+" ? "+ (제자리 →)" : "− (뒤집힘 ←)"}
          </Readout>
        </>
      }
      controls={
        rep && !(p.lock === true || lockArr.includes("count")) ? (
          <Stepper label="몇 번 곱할까" value={count} onChange={setCount} min={rep.min} max={rep.max} tone="algebra" />
        ) : undefined
      }
    >
      <ol className="flex flex-wrap items-stretch justify-center gap-x-1 gap-y-2 py-2 sm:gap-2" aria-label="곱하는 수 카드와 방향">
        <li className="flex min-w-0 flex-col items-center justify-end gap-1 sm:px-1">
          <span className="text-xs text-ink-faint">출발</span>
          <Arrow d={1} />
        </li>
        {cards.map((c, i) => {
          const neg = c[0] < 0;
          const idx = rep ? 0 : i;
          const locked = rep ? signLocked(0) || i > 0 : signLocked(i);
          return (
            <li key={i} className="flex min-w-0 flex-col items-center gap-1">
              <span className="text-xs text-ink-faint">{i === 0 ? "" : "×"}&nbsp;</span>
              <div
                className={`flex min-h-14 min-w-14 items-center justify-center rounded-xl border-2 px-2 text-lg ${
                  neg ? "border-strand-function bg-strand-function-soft text-strand-function" : c[0] === 0 ? "border-line bg-surface text-ink" : "border-strand-number bg-strand-number-soft text-strand-number"
                }`}
              >
                <Tex>{texOf(c)}</Tex>
              </div>
              {!locked ? (
                <KitButton onClick={() => flip(idx)} aria-label={`${i + 1}번째 수의 부호 바꾸기`}>
                  ±<span className="hidden sm:inline">&nbsp;부호</span>
                </KitButton>
              ) : (
                <span className="h-11" aria-hidden="true" />
              )}
              <Arrow d={dirs[i]} flipped={neg} />
            </li>
          );
        })}
      </ol>
    </WidgetFrame>
  );
}

function Arrow({ d, flipped = false }: { d: number; flipped?: boolean }) {
  if (d === 0) return <span className="text-sm font-semibold text-ink-soft">0</span>;
  return (
    <span className="flex flex-col items-center leading-none" aria-label={d > 0 ? "방향 오른쪽" : "방향 왼쪽"}>
      <svg viewBox="0 0 40 16" className="h-4 w-10" aria-hidden="true">
        {d > 0 ? (
          <path d="M3 8H33M27 3L35 8L27 13" className="fill-none stroke-strand-number" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M37 8H7M13 3L5 8L13 13" className="fill-none stroke-strand-function" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
      <span className={`mt-0.5 text-[11px] ${flipped ? "font-semibold text-strand-function" : "text-transparent"}`}>{flipped ? "뒤집기" : "·"}</span>
    </span>
  );
}
