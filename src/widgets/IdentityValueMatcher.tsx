"use client";
/**
 * 항등식 값 맞추기: 좌변에 든 문자 a, b(, c)의 값을 바꾸면서, 여러 x에서 좌변과 우변의 값을 표로 견준다.
 * - 값이 어긋나면 몇몇 x에서만 같다(방정식). 계수가 모두 같아지는 순간 표의 모든 칸이 한꺼번에 같아진다(항등식).
 * - 좌변을 정리한 식을 우변과 나란히 보여 주어 "모든 x에서 같다 ⇔ 계수가 같다"를 알아채게 한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, WidgetFrame, clamp, texPoly, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "항등식 값 맞추기",
  description: "문자의 값을 바꿔 가며 여러 x에서 양변의 값을 견주어, 모든 x에서 같아지는 때를 찾아요.",
  strand: "algebra",
  lab: true,
};

/**
 * params (다항식의 계수는 모두 **높은 차수부터**)
 * - leftTex: 좌변을 쓴 KaTeX. 기본 "a(x-1) + b(x+1)"
 * - terms: 문자마다 곱해진 다항식. 기본 [[1, -1], [1, 1]] (a(x − 1), b(x + 1)). 3개까지
 * - names: 문자 이름. 기본 ["a", "b", "c"]
 * - fixed: 좌변에 더해진, 문자 없는 다항식. 기본 [0]
 * - right: 우변. 기본 [4, 2] (4x + 2)
 * - start: 문자의 처음 값. 기본 모두 1.  range: [최소, 최대]. 기본 [-5, 5]
 * - xs: 표에 넣어 볼 x 값들. 기본 [-2, -1, 0, 1, 2] (6개까지)
 */
type Params = { leftTex?: string; terms?: number[][]; names?: string[]; fixed?: number[]; right?: number[]; start?: number[]; range?: number[]; xs?: number[] };

export interface IdentityValueMatcherState {
  values: number[];
  /** 좌변을 정리한 식의 계수(높은 차수부터, 우변과 길이를 맞춤) */
  left: number[];
  right: number[];
  /** 표에서 양변의 값이 같은 x의 개수, 표의 x 개수 */
  matches: number;
  samples: number;
  identity: boolean;
}

const isPoly = (v: unknown): v is number[] => Array.isArray(v) && v.length > 0 && v.length <= 5 && v.every((n) => typeof n === "number" && Number.isFinite(n));
const asc = (d: number[]) => [...d].reverse();
const minus = (v: number) => String(v).replace("-", "−");

export default function IdentityValueMatcher({ params, onState }: WidgetProps<Params, IdentityValueMatcherState>) {
  const p = withDefaults(params, {
    leftTex: "a(x-1) + b(x+1)",
    terms: [[1, -1], [1, 1]] as number[][],
    names: ["a", "b", "c"],
    fixed: [0],
    right: [4, 2],
    start: undefined as number[] | undefined,
    range: [-5, 5] as number[],
    xs: [-2, -1, 0, 1, 2],
  });
  const good = Array.isArray(p.terms) && p.terms.length >= 1 && p.terms.length <= 3 && p.terms.every(isPoly) && isPoly(p.right) && isPoly(p.fixed);
  const terms = good ? p.terms : [[1, -1], [1, 1]];
  const right = good ? p.right : [4, 2];
  const fixed = good ? p.fixed : [0];
  const leftTex = good ? p.leftTex : "a(x-1) + b(x+1)";
  const lo = Math.min(p.range[0] ?? -5, p.range[1] ?? 5);
  const hi = Math.max(p.range[0] ?? -5, p.range[1] ?? 5);
  const xs = p.xs.filter((v) => typeof v === "number").slice(0, 6);

  const [values, setValues] = useState<number[]>(() => terms.map((_, i) => clamp(Math.round(p.start?.[i] ?? 1), lo, hi)));

  // 좌변 정리(오름차순)
  const len = Math.max(right.length, fixed.length, ...terms.map((t) => t.length));
  const L: number[] = new Array(len).fill(0);
  asc(fixed).forEach((c, i) => (L[i] += c));
  terms.forEach((t, k) => asc(t).forEach((c, i) => (L[i] += values[k] * c)));
  const Rr: number[] = new Array(len).fill(0);
  asc(right).forEach((c, i) => (Rr[i] = c));
  const at = (c: number[], x: number) => c.reduceRight((s, k) => s * x + k, 0);
  const rowsL = xs.map((x) => at(L, x));
  const rowsR = xs.map((x) => at(Rr, x));
  const matches = xs.filter((_, i) => rowsL[i] === rowsR[i]).length;
  const identity = L.every((c, i) => c === Rr[i]);
  useReportState(onState, { values, left: asc(L), right: asc(Rr), matches, samples: xs.length, identity });

  const cell = "h-10 min-w-9 whitespace-nowrap px-1 text-center align-middle";
  return (
    <WidgetFrame
      hint="문자의 값을 바꿔 표의 모든 칸을 같게 만들어 보세요"
      readout={
        <>
          <Readout label="좌변을 정리하면" tone={identity ? "good" : "algebra"} emphasis>
            <Tex>{texPoly(L)}</Tex>
          </Readout>
          <Readout label="우변" tone="ink">
            <Tex>{texPoly(Rr)}</Tex>
          </Readout>
          <Readout label="값이 같은 x" tone={identity ? "good" : matches ? "gold" : "bad"}>
            {`${xs.length}개 중 ${matches}개`}
          </Readout>
          {identity && (
            <Readout tone="good" emphasis>
              항등식이에요
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {terms.map((_, k) => (
            <Stepper
              key={k}
              label={<Tex>{`${p.names[k] ?? "a"}\\text{의 값}`}</Tex>}
              ariaLabel={`${p.names[k] ?? "a"}의 값`}
              value={values[k]}
              onChange={(v) => setValues(values.map((o, i) => (i === k ? v : o)))}
              min={lo}
              max={hi}
              tone="algebra"
              format={minus}
            />
          ))}
        </>
      }
      footer={
        <p className="text-ink">
          {identity
            ? "x의 차수별 계수가 양변에서 모두 같아요. 그래서 어떤 x를 넣어도 값이 같아요."
            : matches === 0
              ? "표의 어느 x에서도 양변의 값이 달라요."
              : "몇몇 x에서만 값이 같아요. 이대로는 그 x에서만 성립하는 방정식이에요."}
        </p>
      }
    >
      <div className="flex flex-col gap-2 py-2">
        <p className="overflow-x-auto px-2 text-center text-lg text-ink">
          <Tex>{`${leftTex} = ${texPoly(Rr)}`}</Tex>
        </p>
        <p className="text-center text-sm text-ink-soft">
          <Tex>{terms.map((_, k) => `${p.names[k] ?? "a"} = ${values[k]}`).join(",\\quad ")}</Tex>
        </p>
        <div className="overflow-x-auto">
          <table className="mx-auto border-separate border-spacing-x-1 border-spacing-y-1 text-base" aria-label="x마다 좌변과 우변의 값">
            <tbody>
              <tr>
                <th scope="row" className="pr-2 text-right text-sm font-normal text-ink-faint">
                  <Tex>x</Tex>
                </th>
                {xs.map((x) => (
                  <td key={x} className={`${cell} font-semibold text-ink`}>
                    {minus(x)}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="pr-2 text-right text-sm font-normal text-ink-faint">
                  좌변
                </th>
                {xs.map((x, i) => (
                  <td key={x} className={`${cell} rounded-lg ${rowsL[i] === rowsR[i] ? "bg-good-soft font-semibold text-good" : "bg-bad-soft text-bad"}`}>
                    {minus(rowsL[i])}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="pr-2 text-right text-sm font-normal text-ink-faint">
                  우변
                </th>
                {xs.map((x, i) => (
                  <td key={x} className={`${cell} rounded-lg bg-sunken text-ink`}>
                    {minus(rowsR[i])}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </WidgetFrame>
  );
}
