"use client";
/**
 * 분모의 유리화(중3 근호를 포함한 식의 곱셈과 나눗셈).
 * 분자와 분모에 같은 √k를 곱해 본다. 어림값은 언제나 그대로이고, 분모의 근호는 b×k가 제곱수가 될 때만 사라진다.
 * √8처럼 분모가 크면 √8 대신 √2만 곱해도 된다는 것을 스스로 찾게 한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, WidgetFrame, clamp, fmtNum, gcd, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "분모의 근호 없애기",
  description: "분자와 분모에 같은 근호를 곱해 분모를 유리수로 만들어요. 어떤 수를 곱해야 할까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - a, c: 분자 a√c (c = 1이면 분자는 a). 기본 1, 1
 * - d, b: 분모 d√b. 기본 1, 2
 * - maxK: 곱할 √k의 k 최댓값. 기본 12
 *
 * onState: { k, rational, minimalK, best, num, rad, den }
 *   rational = 분모가 유리수가 됐는지, minimalK = 분모를 유리수로 만드는 가장 작은 k,
 *   best = rational이고 k가 minimalK인지. rational이면 결과 = num√rad / den(기약), 아니면 num = rad = den = 0
 */
type Params = { a?: number; c?: number; d?: number; b?: number; maxK?: number };
export type RootDenominatorClearerState = { k: number; rational: boolean; minimalK: number; best: boolean; num: number; rad: number; den: number };

/** √n = o√i (i는 제곱인 인수가 없다) */
const simp = (n: number): [number, number] => {
  let o = 1, i = n;
  for (let p = 2; p * p <= i; p++) {
    while (i % (p * p) === 0) {
      i /= p * p;
      o *= p;
    }
  }
  return [o, i];
};
const term = (coef: number, rad: number) => (rad === 1 ? `${coef}` : `${coef === 1 ? "" : coef}\\sqrt{${rad}}`);
const frac = (top: string, bottom: string) => `\\dfrac{${top}}{${bottom}}`;

export default function RootDenominatorClearer({ params, onState }: WidgetProps<Params, RootDenominatorClearerState>) {
  const P = withDefaults(params, { a: 1, c: 1, d: 1, b: 2, maxK: 12 });
  const a = Math.max(1, Math.round(P.a)), c = Math.max(1, Math.round(P.c));
  const d = Math.max(1, Math.round(P.d)), b = Math.max(2, Math.round(P.b));
  const maxK = clamp(Math.round(P.maxK), 2, 20);
  const [k, setK] = useState(1);

  const [o1, i1] = simp(c * k);
  const [o2, i2] = simp(b * k);
  const rational = i2 === 1;
  const minimalK = simp(b)[1];
  const N = a * o1, D = d * o2;
  const g = gcd(N, D) || 1;
  const num = rational ? N / g : 0, den = rational ? D / g : 0, rad = rational ? i1 : 0;
  useReportState(onState, { k, rational, minimalK, best: rational && k === minimalK, num, rad, den });

  const start = frac(term(a, c), term(d, b));
  const lines: string[] = [start];
  if (k > 1) {
    const kk = `\\sqrt{${k}}`;
    lines.push(frac(`${term(a, c)} \\times ${kk}`, `${term(d, b)} \\times ${kk}`));
    lines.push(frac(term(a, c * k), term(d, b * k)));
    const simpler = frac(term(N, i1), term(D, i2));
    if (simpler !== lines[lines.length - 1]) lines.push(simpler);
    if (rational && g > 1) lines.push(den === 1 ? term(num, rad) : frac(term(num, rad), `${den}`));
  }
  const rest = lines.slice(1);
  const tex = rest.length
    ? `\\begin{aligned} ${start} &= ${rest[0]}${rest
        .slice(1)
        .map((l) => ` \\\\[4pt] &= ${l}`)
        .join("")} \\end{aligned}`
    : start;
  const value = (a * Math.sqrt(c)) / (d * Math.sqrt(b));

  return (
    <WidgetFrame
      hint="분자와 분모에 똑같이 곱할 근호를 골라 보세요"
      readout={
        <>
          <Readout label="어림값" tone="ink">
            {fmtNum(value, { digits: 4 })}
          </Readout>
          {k === 1 ? (
            <Readout tone="soft">아직 아무것도 곱하지 않았어요</Readout>
          ) : rational ? (
            <Readout tone="good" emphasis>
              분모가 유리수가 됐어요
            </Readout>
          ) : (
            <Readout tone="bad">분모에 아직 근호가 있어요</Readout>
          )}
        </>
      }
      controls={<Stepper label="곱할 수" value={k} onChange={setK} min={1} max={maxK} format={(v) => (v === 1 ? "없음" : `√${v}`)} tone="number" />}
    >
      <div className="py-1" aria-live="polite">
        <Tex block>{tex}</Tex>
      </div>
    </WidgetFrame>
  );
}
