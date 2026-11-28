"use client";
/**
 * 소인수분해로 약수 표 만들기: n = p^a × q^b 일 때, 가로에 q의 거듭제곱, 세로에 p의 거듭제곱을 놓고 곱하면
 * 칸 하나하나가 n의 약수다. 표의 칸 수 (a+1)(b+1)이 곧 약수의 개수.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, Toggle, WidgetFrame, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "소인수로 약수 표 만들기",
  description: "지수를 바꾸며 약수 표가 어떻게 커지는지 봐요. 약수의 개수를 곱셈 한 번으로 셀 수 있을까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - p, q: 서로 다른 두 소수. 기본 2, 3
 * - a, b: 처음 지수. 기본 2, 1
 * - maxExp: 지수의 최댓값. 기본 4
 * - squares: 제곱수 칸 강조 토글을 처음부터 켤지. 기본 false
 * - lock: true | ["a","b","squares"]
 */
export type PrimePowerDivisorTableParams = {
  p?: number;
  q?: number;
  a?: number;
  b?: number;
  maxExp?: number;
  squares?: boolean;
  lock?: boolean | string[];
};

export interface PrimePowerDivisorTableState {
  p: number;
  q: number;
  a: number;
  b: number;
  n: number;
  /** 약수의 개수 */
  count: number;
  /** n이 제곱수인지 */
  isSquare: boolean;
}

/** 수 뒤 조사(은/는): 한자어 수 읽기의 끝소리(일·삼·육·칠·팔·십·백·만은 받침) */
const eun = (n: number) => {
  const d = n % 10;
  const bat = d !== 0 ? [1, 3, 6, 7, 8].includes(d) : n % 100 !== 0 ? true : n % 1000 !== 0 ? true : n % 10000 !== 0 ? false : true;
  return `${n}${bat ? "은" : "는"}`;
};
const pw = (base: number, e: number) => (e === 0 ? "1" : e === 1 ? `${base}` : `${base}^{${e}}`);

export default function PrimePowerDivisorTable({ params, onState }: WidgetProps<PrimePowerDivisorTableParams, PrimePowerDivisorTableState>) {
  const P = withDefaults(params, { p: 2, q: 3, a: 2, b: 1, maxExp: 4, squares: false, lock: false as boolean | string[] });
  const maxExp = Math.max(1, Math.min(6, Math.round(P.maxExp)));
  const p = P.p;
  const q = P.q;
  const [a, setA] = useState(() => Math.min(maxExp, Math.max(0, Math.round(P.a))));
  const [b, setB] = useState(() => Math.min(maxExp, Math.max(0, Math.round(P.b))));
  const [sq, setSq] = useState(P.squares);
  const n = p ** a * q ** b;
  const count = (a + 1) * (b + 1);
  const isSquare = a % 2 === 0 && b % 2 === 0;
  useReportState(onState, { p, q, a, b, n, count, isSquare });

  const nTex = a === 0 && b === 0 ? "1" : [a > 0 ? pw(p, a) : "", b > 0 ? pw(q, b) : ""].filter(Boolean).join(" \\times ");

  return (
    <WidgetFrame
      hint="지수를 바꾸면 표가 늘었다 줄었다 해요"
      readout={
        <>
          <Readout tone="number">
            <Tex>{`${nTex}${a + b > 1 ? ` = ${n}` : ""}`}</Tex>
          </Readout>
          <Readout label="약수의 개수">
            <Tex>{`(${a}+1) \\times (${b}+1) = ${count}`}</Tex>
          </Readout>
          {sq && <Readout tone={isSquare ? "good" : "faint"}>{isSquare ? `${eun(n)} 제곱수예요` : "제곱수가 아니에요"}</Readout>}
        </>
      }
      controls={
        <>
          {!isLocked(P.lock, "a") && <Stepper label={<Tex>{`${p}\\text{의 지수}`}</Tex>} ariaLabel={`${p}의 지수`} value={a} onChange={setA} min={0} max={maxExp} />}
          {!isLocked(P.lock, "b") && <Stepper label={<Tex>{`${q}\\text{의 지수}`}</Tex>} ariaLabel={`${q}의 지수`} value={b} onChange={setB} min={0} max={maxExp} />}
          {!isLocked(P.lock, "squares") && <Toggle label="제곱수인 약수 칠하기" checked={sq} onChange={setSq} tone="good" />}
        </>
      }
    >
      <div className="overflow-x-auto p-1">
        <table className="mx-auto border-separate border-spacing-1 text-center text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
          <caption className="sr-only">
            {n}의 약수 표: 세로는 {p}의 거듭제곱, 가로는 {q}의 거듭제곱
          </caption>
          <thead>
            <tr>
              <th className="px-1 text-xs font-normal text-ink-faint">×</th>
              {Array.from({ length: b + 1 }, (_, j) => (
                <th key={j} scope="col" className="min-w-11 rounded-lg bg-strand-function-soft px-1.5 py-1 font-semibold text-strand-function">
                  <Tex>{pw(q, j)}</Tex>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: a + 1 }, (_, i) => (
              <tr key={i}>
                <th scope="row" className="min-w-11 rounded-lg bg-strand-algebra-soft px-1.5 py-1 font-semibold text-strand-algebra">
                  <Tex>{pw(p, i)}</Tex>
                </th>
                {Array.from({ length: b + 1 }, (_, j) => {
                  const v = p ** i * q ** j;
                  const s = sq && i % 2 === 0 && j % 2 === 0;
                  return (
                    <td
                      key={j}
                      className={`min-w-11 rounded-lg border px-1.5 py-1.5 font-semibold ${s ? "border-good bg-good-soft text-good" : "border-line bg-surface text-ink"}`}
                    >
                      {v}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WidgetFrame>
  );
}
