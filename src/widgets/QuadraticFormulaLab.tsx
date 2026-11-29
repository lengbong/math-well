"use client";
/**
 * 근의 공식 실험실: ax² + bx + c = 0 의 계수를 바꾸며 근의 공식에 넣는 과정을 한 줄씩 본다.
 * - 근호 안의 수 b² − 4ac가 양수면 근이 2개, 0이면 1개(중근), 음수면 해가 없다.
 *   (그 이름(판별식)은 고등학교에서 배운다. 여기서는 근호 안의 수라고만 부른다.)
 * - 근호 안이 제곱수면 근이 유리수가 되어 인수분해로도 풀린다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, WidgetFrame, clamp, cleanFloat, gcd, isLocked, texFrac, texPoly, useReportState, withDefaults } from "@/widgets/kit";
import { sqrtParts, texPlusMinusRadical } from "./QuadraticSquareCompleter";

export const meta: WidgetMeta = {
  title: "근의 공식 실험실",
  description: "a, b, c를 바꾸며 근의 공식에 대입하고, 근호 안의 수에 따라 근이 몇 개인지 살펴봐요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - a, b, c: 계수(정수, a ≠ 0). 기본 2, 3, −2
 * - range: 계수의 범위 ±range. 기본 9
 * - lock: ["a", "b", "c"]
 */
type Params = { a?: number; b?: number; c?: number; range?: number; lock?: boolean | string[] };

export interface QuadraticFormulaLabState {
  a: number;
  b: number;
  c: number;
  /** 근호 안의 수 b² − 4ac */
  inside: number;
  /** 서로 다른 근의 개수(0, 1, 2) */
  count: number;
  /** 근(작은 것부터, 어림값) */
  roots: number[];
}

const par = (v: number) => (v < 0 ? `(${v})` : `${v}`);

export default function QuadraticFormulaLab({ params, onState }: WidgetProps<Params, QuadraticFormulaLabState>) {
  const P = withDefaults(params, { a: 2, b: 3, c: -2, range: 9, lock: false as boolean | string[] });
  const R = clamp(Math.round(P.range), 1, 20);
  const [a, setARaw] = useState(() => clamp(Math.round(P.a), -R, R) || 1);
  const [b, setB] = useState(() => clamp(Math.round(P.b), -R, R));
  const [c, setC] = useState(() => clamp(Math.round(P.c), -R, R));
  // a = 0이면 이차방정식이 아니므로 0을 건너뛴다
  const setA = (v: number) => setARaw(v === 0 ? (a > 0 ? -1 : 1) : v);

  const inside = b * b - 4 * a * c;
  const count = inside > 0 ? 2 : inside === 0 ? 1 : 0;
  const roots =
    inside < 0
      ? []
      : inside === 0
        ? [cleanFloat(-b / (2 * a))]
        : [(-b - Math.sqrt(inside)) / (2 * a), (-b + Math.sqrt(inside)) / (2 * a)].map(cleanFloat).sort((p, q) => p - q);
  useReportState(onState, { a, b, c, inside, count, roots });

  const minusB = b === 0 ? "" : `-${par(b)} `;
  const negB = b === 0 ? "" : `${-b} `;
  // 390폭에서 잘리지 않게 근호 안의 수를 먼저 따로 계산한다
  const rows: string[] = [
    `b^{2} - 4ac &= ${par(b)}^{2} - 4 \\times ${par(a)} \\times ${par(c)}`,
    `&= ${inside}`,
    `x &= \\frac{${minusB}\\pm \\sqrt{${inside}}}{2 \\times ${par(a)}}`,
    `&= \\frac{${negB}\\pm \\sqrt{${inside}}}{${2 * a}}`,
  ];
  let note: string;
  if (inside < 0) {
    rows.splice(2); // 음수의 제곱근은 없으므로 x의 줄은 쓰지 않는다
    note = "근호 안이 음수예요. 제곱해서 음수가 되는 수는 없으니 이 방정식은 해가 없어요.";
  } else if (inside === 0) {
    rows.push(`&= ${texFrac(-b / (2 * a))}`);
    note = "근호 안이 0이라 ±가 아무 일도 하지 않아요. 근이 하나뿐이에요(중근).";
  } else {
    const [k, m] = sqrtParts(inside);
    if (m === 1) {
      const r1 = cleanFloat((-b + k) / (2 * a));
      const r2 = cleanFloat((-b - k) / (2 * a));
      rows.push(`&= \\frac{${negB}\\pm ${k}}{${2 * a}}`);
      rows.push(`x &= ${texFrac(Math.max(r1, r2))} \\;\\text{또는}\\; x = ${texFrac(Math.min(r1, r2))}`);
      note = "근호 안이 제곱수라 근호가 사라졌어요. 이런 방정식은 인수분해로도 풀려요.";
    } else {
      if (k > 1) rows.push(`&= \\frac{${negB}\\pm ${k}\\sqrt{${m}}}{${2 * a}}`);
      // 분모가 음수이거나 더 약분되면 한 줄 더
      if (gcd(gcd(Math.abs(b), k), Math.abs(2 * a)) > 1 || a < 0) rows.push(`&= ${texPlusMinusRadical(-b, k, m, 2 * a)}`);
      note = "근호 안이 양수라 근이 2개예요.";
    }
  }

  const lk = (key: string) => isLocked(P.lock, key);
  const insideTone = inside > 0 ? "good" : inside === 0 ? "gold" : "bad";

  return (
    <WidgetFrame
      title={<Tex>{`${texPoly([c, b, a])} = 0`}</Tex>}
      hint="계수를 바꿔 보세요"
      readout={
        <>
          <Readout label="근호 안의 수" tone={insideTone} emphasis>
            <Tex>{`b^{2} - 4ac = ${inside}`}</Tex>
          </Readout>
          <Readout label="근의 개수" tone={insideTone}>
            {count === 0 ? "해가 없어요" : `${count}개`}
          </Readout>
        </>
      }
      controls={
        <>
          {!lk("a") && <Stepper label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={setA} min={-R} max={R} tone="algebra" />}
          {!lk("b") && <Stepper label={<Tex>b</Tex>} ariaLabel="b" value={b} onChange={setB} min={-R} max={R} tone="algebra" />}
          {!lk("c") && <Stepper label={<Tex>c</Tex>} ariaLabel="c" value={c} onChange={setC} min={-R} max={R} tone="algebra" />}
        </>
      }
      footer={
        <div>
          <Tex block>{`\\begin{aligned} ${rows.join(" \\\\ ")} \\end{aligned}`}</Tex>
          <p className={`text-center ${inside < 0 ? "text-bad" : "text-ink-soft"}`}>{note}</p>
        </div>
      }
    >
      <div className="px-2 py-3 text-center text-sm text-ink-soft">
        <Tex block>{"x = \\frac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}"}</Tex>
      </div>
    </WidgetFrame>
  );
}
