"use client";
/**
 * i의 거듭제곱 사슬(고1 복소수): i를 n개 곱한 줄에서 i 두 개(= −1)씩, 다시 −1 두 개(= 1)씩 묶어
 * iⁿ이 i, −1, −i, 1 넷을 되풀이한다는 것을 알아챈다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, WidgetFrame, clamp, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "i의 거듭제곱 사슬",
  description: "i를 여러 번 곱한 줄에서 i 두 개씩 묶어 −1로 바꾸며 i의 거듭제곱이 네 개마다 되풀이되는 것을 봐요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - n: 처음 지수. 기본 2
 * - max: 지수의 최댓값. 기본 12 (최대 30)
 * - table: 아래에 i¹ ~ iⁿ의 값을 표로 보인다. 기본 true
 * - lock: true면 지수를 바꿀 수 없다
 *
 * onState: { n, re, im }  (iⁿ = re + im·i)
 */
type Params = { n?: number; max?: number; table?: boolean; lock?: boolean | string[] };

export interface ImaginaryPowerChainState {
  n: number;
  re: number;
  im: number;
}

const VALUES: { tex: string; re: number; im: number }[] = [
  { tex: "1", re: 1, im: 0 },
  { tex: "i", re: 0, im: 1 },
  { tex: "-1", re: -1, im: 0 },
  { tex: "-i", re: 0, im: -1 },
];

function Tile() {
  return (
    <span className="inline-flex h-8 w-7 items-center justify-center rounded-md border border-strand-number bg-strand-number-soft text-strand-number">
      <Tex>i</Tex>
    </span>
  );
}

/** i 두 개 묶음(= −1) */
function Pair() {
  return (
    <span className="inline-flex flex-col items-center gap-0.5 rounded-lg border border-dashed border-gold px-1 pt-1 pb-0.5">
      <span className="flex gap-0.5">
        <Tile />
        <Tile />
      </span>
      <span className="text-xs text-gold">
        <Tex>{"-1"}</Tex>
      </span>
    </span>
  );
}

export default function ImaginaryPowerChain({ params, onState }: WidgetProps<Params, ImaginaryPowerChainState>) {
  const P = withDefaults(params, { n: 2, max: 12, table: true, lock: false as boolean | string[] });
  const max = clamp(Math.round(P.max), 4, 30);
  const [n, setN] = useState(() => clamp(Math.round(P.n), 1, max));
  const v = VALUES[n % 4];
  useReportState(onState, { n, re: v.re, im: v.im });

  const fours = Math.floor(n / 4);
  const rest = n % 4;
  const steps: string[] = [`i^{${n}}`];
  if (fours > 0) steps.push(`${fours === 1 ? "i^{4}" : `(i^{4})^{${fours}}`}${rest === 0 ? "" : ` \\times i^{${rest}}`}`);
  if (fours > 0 && rest > 0) steps.push(`1 \\times ${rest === 1 ? "i" : `i^{${rest}}`}`);
  steps.push(v.tex);
  const line = steps.filter((s, k) => k === 0 || s !== steps[k - 1]).join(" = ");

  return (
    <WidgetFrame
      hint="지수를 바꿔 보세요"
      readout={
        <>
          <Readout label="i를 곱한 횟수">{n}번</Readout>
          <Readout tone="number" emphasis>
            <Tex>{line}</Tex>
          </Readout>
        </>
      }
      controls={
        !isLocked(P.lock, "n") && (
          <Stepper label={<Tex>n</Tex>} ariaLabel="지수 n" value={n} onChange={(x) => setN(clamp(x, 1, max))} min={1} max={max} tone="number" />
        )
      }
      footer={
        P.table ? (
          <div className="overflow-x-auto">
            <table className="mx-auto border-collapse text-center text-sm" aria-label="i의 거듭제곱 표">
              <tbody>
                <tr>
                  <th scope="row" className="px-2 py-1 font-normal text-ink-faint">
                    <Tex>n</Tex>
                  </th>
                  {Array.from({ length: n }, (_, k) => (
                    <td key={k} className={`min-w-9 border border-line px-1.5 py-1 ${(k + 1) % 4 === 0 ? "bg-gold-soft" : ""}`}>
                      {k + 1}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="px-2 py-1 font-normal text-ink-faint">
                    <Tex>{"i^{n}"}</Tex>
                  </th>
                  {Array.from({ length: n }, (_, k) => (
                    <td key={k} className={`min-w-9 border border-line px-1.5 py-1 ${(k + 1) % 4 === 0 ? "bg-gold-soft" : ""} ${k + 1 === n ? "font-semibold text-strand-number" : ""}`}>
                      <Tex>{VALUES[(k + 1) % 4].tex}</Tex>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : undefined
      }
    >
      <div className="flex min-h-28 flex-wrap items-end justify-center gap-x-2 gap-y-3 px-1 py-3" role="img" aria-label={`i를 ${n}개 곱한 줄. 네 개 묶음 ${fours}개, 남은 i ${rest}개`}>
        {Array.from({ length: fours }, (_, k) => (
          <span key={`f${k}`} className="inline-flex flex-col items-center gap-0.5 rounded-xl border border-good bg-good-soft/40 px-1 pt-1 pb-0.5">
            <span className="flex gap-1">
              <Pair />
              <Pair />
            </span>
            <span className="text-xs text-good">
              <Tex>{"(-1) \\times (-1) = 1"}</Tex>
            </span>
          </span>
        ))}
        {rest >= 2 && <Pair />}
        {rest % 2 === 1 && (
          <span className="inline-flex flex-col items-center gap-0.5 px-1 pt-1 pb-0.5">
            <Tile />
            <span className="text-xs text-strand-number">
              <Tex>i</Tex>
            </span>
          </span>
        )}
      </div>
    </WidgetFrame>
  );
}
