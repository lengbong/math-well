"use client";
/**
 * 순환소수 나눗셈 기계: 분수 a/b를 한 자리씩 나누어 소수로 바꾼다.
 * 자리마다 '몫의 숫자'와 '나머지'가 카드로 쌓이고, 아래에는 나올 수 있는 나머지 칸(0 ~ b−1)이 하나씩 채워진다.
 * 나머지가 0이면 끝나고(유한소수), 이미 나온 나머지가 또 나오면 그때부터 똑같이 되풀이된다(순환소수)는 것을 스스로 알아채게 한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, clamp, gcd, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "순환소수 나눗셈 기계",
  description: "분수를 한 자리씩 나누어 소수로 바꿔요. 나머지가 언제 다시 나오는지 지켜보세요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - num, den: 분자, 분모. 기본 1, 7
 * - maxNum, maxDen: 스테퍼의 최댓값. 기본 30, 20
 * - maxDigits: 소수 몇째 자리까지 구할 수 있는지. 기본 20
 * - start: 처음부터 구해 둔 자릿수. 기본 0
 * - showFactors: 기약분수와 분모의 소인수분해를 값 표시줄에 보일지. 기본 false
 * - lock: true | ["num", "den"]
 */
type Params = {
  num?: number;
  den?: number;
  maxNum?: number;
  maxDen?: number;
  maxDigits?: number;
  start?: number;
  showFactors?: boolean;
  lock?: boolean | string[];
};

export interface RepeatingDecimalDividerState {
  num: number;
  den: number;
  /** 지금까지 구한 소수 자릿수 */
  digits: number;
  /** 나머지가 0이 되어 끝났는지(유한소수로 확인됨) */
  terminated: boolean;
  /** 나머지가 되풀이되는 것이 확인됐는지 */
  repeating: boolean;
  /** 순환마디의 길이(확인됐을 때만, 아니면 0) */
  period: number;
  /** 순환하지 않는 소수 부분의 자릿수(확인됐을 때만) */
  preLength: number;
  /** 순환마디(확인됐을 때만) */
  repetend: string;
}

/** 수 뒤 조사: 한자어 수 읽기의 끝소리(영·일·삼·육·칠·팔·십…은 받침) */
const hasBatchim = (n: number) => (n % 10 !== 0 ? [1, 3, 6, 7, 8].includes(n % 10) : true);
const iGa = (n: number) => `${n}${hasBatchim(n) ? "이" : "가"}`;
const eulReul = (n: number) => `${n}${hasBatchim(n) ? "을" : "를"}`;
const euro = (n: number) => `${n}${hasBatchim(n) && ![1, 7, 8].includes(n % 10) ? "으로" : "로"}`;

/** 소인수분해: [[소수, 지수], …] */
function factorize(n: number): [number, number][] {
  const out: [number, number][] = [];
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    let e = 0;
    while (m % p === 0) {
      m /= p;
      e++;
    }
    if (e) out.push([p, e]);
  }
  if (m > 1) out.push([m, 1]);
  return out;
}

function divide(num: number, den: number, k: number) {
  const whole = Math.floor(num / den);
  let r = num % den;
  const rems = [r];
  const qs: number[] = [];
  let terminated = r === 0;
  let repeatFrom = -1;
  while (qs.length < k && !terminated && repeatFrom < 0) {
    const t = r * 10;
    qs.push(Math.floor(t / den));
    r = t % den;
    if (r === 0) terminated = true;
    else {
      const j = rems.indexOf(r);
      if (j >= 0) repeatFrom = j;
    }
    rems.push(r);
  }
  return { whole, rems, qs, terminated, repeatFrom };
}

export default function RepeatingDecimalDivider({ params, onState }: WidgetProps<Params, RepeatingDecimalDividerState>) {
  const P = withDefaults(params, { num: 1, den: 7, maxNum: 30, maxDen: 20, maxDigits: 20, start: 0, showFactors: false, lock: false as boolean | string[] });
  const maxDigits = clamp(Math.round(P.maxDigits), 1, 30);
  const [num, setNum] = useState(() => clamp(Math.round(P.num), 1, Math.max(P.maxNum, P.num)));
  const [den, setDen] = useState(() => clamp(Math.round(P.den), 2, Math.max(P.maxDen, P.den)));
  const [k, setK] = useState(() => clamp(Math.round(P.start), 0, maxDigits));

  const d = divide(num, den, k);
  const digits = d.qs.length;
  const repeating = d.repeatFrom >= 0;
  const period = repeating ? digits - d.repeatFrom : 0;
  const preLength = repeating ? d.repeatFrom : 0;
  const repetend = repeating ? d.qs.slice(d.repeatFrom).join("") : "";
  const finished = d.terminated || repeating;
  const lastRem = d.rems[d.rems.length - 1];
  useReportState(onState, { num, den, digits, terminated: d.terminated, repeating, period, preLength, repetend });

  const changeNum = (v: number) => {
    setNum(v);
    setK(0);
  };
  const changeDen = (v: number) => {
    setDen(v);
    setK(0);
  };

  // 소수 표기
  let decTex: string;
  if (repeating) {
    const pre = d.qs.slice(0, d.repeatFrom).join("");
    const rep = d.qs.slice(d.repeatFrom);
    const dotted = rep.length === 1 ? `\\dot{${rep[0]}}` : `\\dot{${rep[0]}}${rep.slice(1, -1).join("")}\\dot{${rep[rep.length - 1]}}`;
    decTex = `${d.whole}.${pre}${dotted}`;
  } else if (d.terminated) decTex = digits ? `${d.whole}.${d.qs.join("")}` : `${d.whole}`;
  else decTex = digits ? `${d.whole}.${d.qs.join("")}\\cdots` : `${d.whole}.\\,?`;

  const g = gcd(num, den);
  const rd = den / g;
  const factors = factorize(rd);
  const facTex = rd === 1 ? "1" : factors.map(([p, e]) => (e === 1 ? `${p}` : `${p}^{${e}}`)).join(" \\times ");
  const seen = new Set(d.rems);

  let message: string;
  if (d.terminated) message = digits ? `나머지가 0이 됐어요. 나눗셈이 끝났어요.` : "나누어떨어져요.";
  else if (repeating) message = `나머지 ${iGa(lastRem)} 또 나왔어요. 여기서부터는 똑같은 계산이 되풀이돼요.`;
  else if (k >= maxDigits) message = "여기까지만 구할 수 있어요. 아직 같은 나머지가 나오지 않았어요.";
  else message = `나머지 ${lastRem}에 0을 붙여 ${eulReul(lastRem * 10)} ${euro(den)} 나눌 차례예요.`;

  return (
    <WidgetFrame
      hint="‘한 자리 더’를 눌러 나눗셈을 이어 가요"
      readout={
        <>
          <Readout tone="number" emphasis={finished}>
            <Tex>{`\\dfrac{${num}}{${den}} = ${decTex}`}</Tex>
          </Readout>
          {d.terminated && <Readout tone="good">유한소수</Readout>}
          {repeating && (
            <Readout label="순환마디" tone="good">
              {repetend} ({period}자리)
            </Readout>
          )}
          {P.showFactors && (
            <Readout label={g > 1 ? "기약분수의 분모" : "분모"}>
              <Tex>{`${rd} = ${facTex}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(P.lock, "num") && <Stepper label="분자" value={num} onChange={changeNum} min={1} max={Math.max(P.maxNum, P.num)} tone="number" />}
          {!isLocked(P.lock, "den") && <Stepper label="분모" value={den} onChange={changeDen} min={2} max={Math.max(P.maxDen, P.den)} tone="number" />}
          <KitButton variant="primary" tone="number" disabled={finished || k >= maxDigits} onClick={() => setK(Math.min(maxDigits, digits + 1))}>
            한 자리 더
          </KitButton>
          <KitButton disabled={digits === 0 && k === 0} onClick={() => setK(0)}>
            처음부터
          </KitButton>
        </>
      }
    >
      <div className="space-y-3 p-1">
        <ol className="flex flex-wrap items-stretch gap-1.5" aria-label="자리마다 구한 몫의 숫자와 나머지">
          <li className="flex min-w-12 flex-col items-center justify-between rounded-lg border border-line bg-sunken/60 px-1.5 py-1">
            <span className="text-[11px] text-ink-faint">몫</span>
            <span className="text-xl font-semibold text-ink" style={{ fontVariantNumeric: "tabular-nums" }}>
              {d.whole}.
            </span>
            <span className="text-[11px] text-ink-faint">나머지</span>
            <RemBadge r={d.rems[0]} mark={repeating && d.repeatFrom === 0} zero={d.rems[0] === 0} />
          </li>
          {d.qs.map((q, i) => {
            const r = d.rems[i + 1];
            const inCycle = repeating && i >= d.repeatFrom;
            const isRepeatHit = repeating && (i + 1 === digits || i + 1 === d.repeatFrom);
            return (
              <li
                key={i}
                className={`flex min-w-11 flex-col items-center justify-between rounded-lg border px-1.5 py-1 ${
                  inCycle ? "border-strand-number bg-strand-number-soft" : "border-line bg-surface"
                }`}
              >
                <span className="text-[11px] text-ink-faint">{d.rems[i] * 10}÷{den}</span>
                <span className={`text-xl font-semibold ${inCycle ? "text-strand-number" : "text-ink"}`} style={{ fontVariantNumeric: "tabular-nums" }}>
                  {q}
                </span>
                <span className="text-[11px] text-ink-faint">나머지</span>
                <RemBadge r={r} mark={isRepeatHit} zero={r === 0} />
              </li>
            );
          })}
          {!finished && k < maxDigits && (
            <li className="flex min-w-11 flex-col items-center justify-center rounded-lg border border-dashed border-line px-1.5 py-1 text-lg text-ink-faint" aria-hidden="true">
              ?
            </li>
          )}
        </ol>

        <p className={`text-sm ${finished ? "font-medium text-good" : "text-ink-soft"}`}>{message}</p>

        <div>
          <p className="mb-1 text-xs text-ink-faint">
            {euro(den)} 나눌 때 나올 수 있는 나머지는 0부터 {den - 1}까지 {den}가지뿐이에요. 나온 나머지에 불이 켜져요.
          </p>
          <ul className="flex flex-wrap gap-1" aria-label="지금까지 나온 나머지">
            {Array.from({ length: den }, (_, r) => {
              const on = seen.has(r);
              const hit = repeating && r === lastRem;
              return (
                <li
                  key={r}
                  className={`flex size-7 items-center justify-center rounded-full border text-xs font-semibold ${
                    hit ? "border-good bg-good text-surface" : on ? (r === 0 ? "border-good bg-good-soft text-good" : "border-strand-number bg-strand-number-soft text-strand-number") : "border-line bg-surface text-ink-faint"
                  }`}
                  aria-label={`나머지 ${r}${on ? " 나옴" : ""}`}
                >
                  {r}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </WidgetFrame>
  );
}

function RemBadge({ r, mark, zero }: { r: number; mark: boolean; zero: boolean }) {
  return (
    <span
      className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-semibold ${
        zero ? "bg-good-soft text-good" : mark ? "bg-good text-surface" : "bg-sunken text-ink-soft"
      }`}
    >
      {r}
    </span>
  );
}
