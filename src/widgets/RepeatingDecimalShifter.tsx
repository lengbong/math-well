"use client";
/**
 * 순환소수 꼬리 맞추기: 순환소수 x에 10, 100, 1000…을 곱한 두 식을 소수점에 맞춰 위아래로 놓는다.
 * 두 식의 소수점 아래(꼬리)가 완전히 같아지도록 배수를 고르면, 빼는 순간 끝없는 꼬리가 사라지고 정수만 남는다.
 * 어떤 배수를 골라야 꼬리가 맞는지(순환마디 길이만큼 차이 나게, 순환하지 않는 부분은 소수점 앞으로)를 스스로 찾게 한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, WidgetFrame, clamp, gcd, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "순환소수 꼬리 맞추기",
  description: "순환소수에 10, 100, 1000…을 곱한 두 식의 꼬리를 똑같이 맞춰서 빼요. 끝없는 꼬리가 사라질까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - whole: 정수 부분. 기본 0
 * - pre: 순환하지 않는 소수 부분(숫자 글). 기본 ""
 * - rep: 순환마디(숫자 글). 기본 "3"
 * - m, n: 위 식·아래 식에 곱한 10의 개수(10^m, 10^n). 기본 1, 0
 * - maxPow: m의 최댓값. 기본 4
 * - lock: true | ["m", "n"]
 */
type Params = { whole?: number; pre?: string; rep?: string; m?: number; n?: number; maxPow?: number; lock?: boolean | string[] };

export interface RepeatingDecimalShifterState {
  /** 위 식은 10^m 배, 아래 식은 10^n 배 */
  m: number;
  n: number;
  /** 두 식의 소수점 아래가 완전히 같은지 */
  aligned: boolean;
  /** 꼬리가 맞았을 때: (10^m − 10^n)x = numerator, 아니면 0 */
  numerator: number;
  /** 10^m − 10^n */
  denominator: number;
  /** 기약분수(꼬리가 맞았을 때만, 아니면 0) */
  reducedNum: number;
  reducedDen: number;
}

const SHOW = 9;
/** 수 뒤 "이에요/예요": 한자어 수 읽기의 끝소리 */
const ieyo = (n: number) => `${n}${n % 10 !== 0 ? ([1, 3, 6, 7, 8].includes(n % 10) ? "이에요" : "예요") : "이에요"}`;

export default function RepeatingDecimalShifter({ params, onState }: WidgetProps<Params, RepeatingDecimalShifterState>) {
  const P = withDefaults(params, { whole: 0, pre: "", rep: "3", m: 1, n: 0, maxPow: 4, lock: false as boolean | string[] });
  const pre = P.pre.replace(/\D/g, "");
  const rep = P.rep.replace(/\D/g, "") || "3";
  const whole = Math.max(0, Math.round(P.whole));
  const maxPow = clamp(Math.round(P.maxPow), 1, 6);
  const [m, setM] = useState(() => clamp(Math.round(P.m), 1, maxPow));
  const [nRaw, setN] = useState(() => clamp(Math.round(P.n), 0, maxPow - 1));
  const n = Math.min(nRaw, m - 1);

  /** x의 소수 k번째 자리 숫자(k ≥ 1) */
  const digit = (k: number) => (k <= pre.length ? pre[k - 1] : rep[(k - 1 - pre.length) % rep.length]);
  const intPart = (s: number) => {
    let t = String(whole);
    for (let k = 1; k <= s; k++) t += digit(k);
    return Number(t);
  };
  const tail = (s: number) => Array.from({ length: SHOW }, (_, i) => digit(i + 1 + s));

  let aligned = true;
  for (let k = 1; k <= 60; k++) if (digit(k + m) !== digit(k + n)) aligned = false;

  const A = intPart(m);
  const B = intPart(n);
  const denominator = 10 ** m - 10 ** n;
  const numerator = aligned ? A - B : 0;
  const g = aligned ? gcd(numerator, denominator) || 1 : 1;
  const reducedNum = aligned ? numerator / g : 0;
  const reducedDen = aligned ? denominator / g : 0;
  useReportState(onState, { m, n, aligned, numerator, denominator, reducedNum, reducedDen });

  const dotted = rep.length === 1 ? `\\dot{${rep}}` : `\\dot{${rep[0]}}${rep.slice(1, -1)}\\dot{${rep[rep.length - 1]}}`;
  const xTex = `x = ${whole}.${pre}${dotted}`;
  const coef = (s: number) => (s === 0 ? "" : String(10 ** s));
  const tA = tail(m);
  const tB = tail(n);

  const row = (label: string, int: number, t: string[], other: string[]) => (
    <tr>
      <th scope="row" className="pr-2 text-right font-sans text-sm font-medium whitespace-nowrap text-ink-soft">
        <Tex>{label}</Tex>
      </th>
      <td className="text-right">{int}</td>
      <td>.</td>
      <td className="text-left whitespace-nowrap">
        {t.map((c, i) => (
          <span key={i} className={`inline-block w-[1ch] text-center ${aligned ? "text-good" : c === other[i] ? "text-ink-faint" : "rounded-sm bg-bad-soft text-bad"}`}>
            {c}
          </span>
        ))}
        <span className={aligned ? "text-good" : "text-ink-faint"}>…</span>
      </td>
    </tr>
  );

  const fracTex =
    reducedDen === 1 ? `${reducedNum}` : `\\dfrac{${numerator}}{${denominator}}${g > 1 ? ` = \\dfrac{${reducedNum}}{${reducedDen}}` : ""}`;

  return (
    <WidgetFrame
      hint="두 식의 소수점 아래가 똑같아지게 배수를 골라요"
      readout={
        <>
          <Readout tone="number">
            <Tex>{xTex}</Tex>
          </Readout>
          {aligned ? (
            <Readout tone="good" emphasis>
              <Tex>{`x = ${fracTex}`}</Tex>
            </Readout>
          ) : (
            <Readout tone="bad">꼬리가 아직 달라요</Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(P.lock, "m") && (
            <Stepper
              label="위 식의 배수"
              value={m}
              onChange={(v) => {
                setM(v);
                if (nRaw > v - 1) setN(v - 1);
              }}
              min={1}
              max={maxPow}
              format={(v) => `${10 ** v}배`}
              tone="number"
            />
          )}
          {!isLocked(P.lock, "n") && <Stepper label="아래 식의 배수" value={n} onChange={setN} min={0} max={m - 1} format={(v) => `${10 ** v}배`} tone="number" />}
        </>
      }
    >
      <div className="overflow-x-auto p-1">
        <table className="mx-auto border-separate border-spacing-y-1 font-mono text-lg font-semibold text-ink sm:text-xl" style={{ fontVariantNumeric: "tabular-nums" }}>
          <caption className="sr-only">x에 10의 거듭제곱을 곱한 두 식을 소수점에 맞춰 놓고 뺀 것</caption>
          <tbody>
            {row(`${coef(m)}x =`, A, tA, tB)}
            {row(`${coef(n)}x =`, B, tB, tA)}
            <tr aria-hidden="true">
              <td colSpan={4} className="p-0">
                <div className="flex items-center gap-1">
                  <span className="font-sans text-base text-ink-soft">−</span>
                  <span className="h-0.5 flex-1 rounded bg-ink" />
                </div>
              </td>
            </tr>
            <tr>
              <th scope="row" className="pr-2 text-right font-sans text-sm font-medium whitespace-nowrap text-ink-soft">
                <Tex>{`${denominator}x =`}</Tex>
              </th>
              <td className={`text-right ${aligned ? "text-good" : "text-ink-faint"}`}>{aligned ? numerator : "?"}</td>
              <td />
              <td className="text-left font-sans text-sm font-normal whitespace-nowrap text-ink-faint">{aligned ? "꼬리가 사라졌어요" : "꼬리가 남아요"}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className={`px-1 pb-1 text-sm ${aligned ? "font-medium text-good" : "text-ink-soft"}`}>
        {aligned
          ? `소수점 아래가 똑같아서 빼면 0이에요. 정수 부분만 빼면 ${A} − ${B} = ${ieyo(numerator)}.`
          : "빨간 자리의 숫자가 서로 달라요. 이대로 빼면 소수점 아래가 끝없이 남아요."}
      </p>
    </WidgetFrame>
  );
}
