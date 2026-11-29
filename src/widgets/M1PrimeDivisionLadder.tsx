"use client";
/**
 * 나눗셈 사다리로 소인수분해: 지금 몫을 나누어떨어지게 하는 소수를 골라 한 칸씩 내려간다.
 * 나눈 소수(왼쪽 금색 동그라미)와 마지막 몫(아래 금색 동그라미)이 소인수분해 나무의 잎과 같다.
 * 나무를 "늘 가장 작은 소수 × 나머지"로 쪼갠 것을 세로로 적은 것이다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, isLocked, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "나눗셈 사다리",
  description: "나누어떨어지는 소수로 계속 나누어 내려가요. 왼쪽에 모인 소수와 마지막 몫을 곱하면 처음 수가 돼요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - n: 나눌 수. 기본 72
 * - min, max: n을 바꿀 수 있는 범위. 기본 4, 400
 * - primes: 고를 수 있는 소수 버튼. 기본 [2, 3, 5, 7, 11, 13]
 * - lock: true | ["n"]
 */
export type M1PrimeDivisionLadderParams = {
  n?: number;
  min?: number;
  max?: number;
  primes?: number[];
  lock?: boolean | string[];
};

export interface M1PrimeDivisionLadderState {
  n: number;
  /** 지금까지 나눈 소수(위에서부터) */
  divisors: number[];
  /** 지금 몫(맨 아래 수) */
  quotient: number;
  /** 몫이 소수가 되어 끝났는지 */
  done: boolean;
  /** 나누어떨어지지 않는 소수를 고른 횟수 */
  misses: number;
  /** [소수, 지수] 목록. 끝났을 때만 채운다 */
  powers: [number, number][];
}

const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
const smallestPrimeFactor = (n: number) => {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
};
const powersOf = (xs: number[]): [number, number][] => {
  const m = new Map<number, number>();
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => a[0] - b[0]);
};
const texPowers = (pw: [number, number][]) => pw.map(([b, e]) => (e === 1 ? `${b}` : `${b}^{${e}}`)).join(" \\times ");

const ROW = 46;
const W = 240;
const DX = 62; // 세로줄 x
const CX = 36; // 나눈 소수 동그라미 x

export default function M1PrimeDivisionLadder({ params, onState }: WidgetProps<M1PrimeDivisionLadderParams, M1PrimeDivisionLadderState>) {
  const p = withDefaults(params, { n: 72, min: 4, max: 400, primes: [2, 3, 5, 7, 11, 13], lock: false as boolean | string[] });
  const lo = Math.max(2, Math.round(p.min));
  const hi = Math.max(lo, Math.min(999, Math.round(p.max)));
  const primes = p.primes.filter(isPrime);
  const [n, setN] = useState(() => Math.min(hi, Math.max(lo, Math.round(p.n))));
  const [divs, setDivs] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);

  // 각 줄의 수: rows[0] = n, rows[i+1] = rows[i] / divs[i]
  const rows = [n];
  for (const d of divs) rows.push(rows[rows.length - 1] / d);
  const q = rows[rows.length - 1];
  const done = isPrime(q);
  const factors = done ? [...divs, q].sort((a, b) => a - b) : [];
  const powers = done ? powersOf(factors) : [];
  // 버튼의 소수로 더 나눌 수 없는 합성수 몫(예: 289 = 17 × 17)이면 가장 작은 소인수 버튼을 더해 막히지 않게 한다
  const buttons = !done && !primes.some((d) => q % d === 0) ? [...primes, smallestPrimeFactor(q)] : primes;

  useReportState(onState, { n, divisors: divs, quotient: q, done, misses, powers });

  const divide = (d: number) => {
    if (done) return;
    if (q % d !== 0) {
      setMisses(misses + 1);
      setMsg(`${josa(q, "은/는")} ${josa(d, "으로/로")} 나누어떨어지지 않아요. 다른 소수를 골라 보세요.`);
      return;
    }
    setDivs([...divs, d]);
    setMsg(null);
  };
  const undo = () => {
    setDivs(divs.slice(0, -1));
    setMsg(null);
  };
  const restart = () => {
    setDivs([]);
    setMsg(null);
  };
  const changeN = (v: number) => {
    setN(v);
    setDivs([]);
    setMisses(0);
    setMsg(null);
  };

  // 줄 i(0부터)의 수는 rows[i], 그 왼쪽에 divs[i]. 마지막 몫은 아래에 동그라미로.
  const nLines = divs.length;
  const H = 16 + (nLines + 1) * ROW + 8;
  const yOf = (i: number) => 16 + i * ROW + ROW / 2;

  return (
    <WidgetFrame
      hint="지금 몫을 나누어떨어지게 하는 소수를 눌러요"
      readout={
        done && divs.length === 0 ? (
          <Readout tone="good" emphasis>
            {josa(n, "은/는")} 소수
          </Readout>
        ) : done ? (
          <Readout tone="good" emphasis>
            <Tex>{`${n} = ${factors.join(" \\times ")}${powers.some(([, e]) => e > 1) ? ` = ${texPowers(powers)}` : ""}`}</Tex>
          </Readout>
        ) : (
          <>
            <Readout label="지금 몫" tone="number">
              {q}
            </Readout>
            <Readout label="나눈 소수">{divs.length ? divs.join(", ") : "아직 없어요"}</Readout>
          </>
        )
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {done ? (
            <p className="text-sm text-ink-soft">
              {divs.length === 0 ? (
                <>
                  <b className="text-ink">{josa(n, "은/는")}</b> 처음부터 소수라서 더 나눌 수 없어요. 다른 수로 바꿔 보세요.
                </>
              ) : (
                <>
                  몫 <b className="text-ink">{josa(q, "이/가")}</b> 소수가 되어 끝났어요. 왼쪽 금색 소수와 맨 아래 금색 몫을 모두 곱하면 {josa(n, "이/가")} 돼요.
                </>
              )}
            </p>
          ) : (
            <div className="flex flex-col gap-1.5">
              <span className="text-sm text-ink-soft">
                <b className="text-ink">{josa(q, "을/를")}</b> 어떤 소수로 나눌까요?
              </span>
              <div className="flex flex-wrap gap-2">
                {buttons.map((d) => (
                  <KitButton key={d} onClick={() => divide(d)} aria-label={`${josa(q, "을/를")} ${josa(d, "으로/로")} 나누기`}>
                    ÷ {d}
                  </KitButton>
                ))}
              </div>
              {msg && (
                <p className="text-sm text-bad" role="status">
                  {msg}
                </p>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
            {!isLocked(p.lock, "n") && <Stepper label="나눌 수" value={n} onChange={changeN} min={lo} max={hi} />}
            <KitButton variant="ghost" onClick={undo} disabled={divs.length === 0}>
              한 줄 지우기
            </KitButton>
            <KitButton variant="ghost" onClick={restart} disabled={divs.length === 0}>
              처음부터
            </KitButton>
          </div>
        </div>
      }
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mx-auto block h-auto w-full"
        style={{ maxWidth: 300 }}
        role="img"
        aria-label={`${n}의 나눗셈 사다리: ${divs.map((d, i) => `${rows[i]} 나누기 ${d}`).join(", ")}${divs.length ? ", " : ""}지금 몫 ${q}${done ? ", 소수" : ""}`}
      >
        {rows.map((v, i) => {
          const y = yOf(i);
          const isLast = i === rows.length - 1;
          const d = divs[i];
          const finalPrime = isLast && done && i > 0;
          return (
            <g key={i}>
              {d !== undefined && (
                <>
                  <circle cx={CX} cy={y} r={16} className="fill-gold-soft stroke-gold" strokeWidth={2.5} />
                  <text x={CX} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={700} className="fill-ink" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {d}
                  </text>
                  {/* ㄴ자 나눗셈 기호: 세로줄 + 수 아래 가로줄 */}
                  <path d={`M${DX} ${y - ROW / 2 + 4}L${DX} ${y + ROW / 2 - 4}L${W - 30} ${y + ROW / 2 - 4}`} className="fill-none stroke-ink-soft" strokeWidth={2} />
                </>
              )}
              {finalPrime ? (
                <>
                  <circle cx={DX + 30} cy={y} r={16 + Math.max(0, String(v).length - 2) * 3} className="fill-gold-soft stroke-gold" strokeWidth={2.5} />
                  <text x={DX + 30} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={700} className="fill-ink" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {v}
                  </text>
                </>
              ) : (
                <text
                  x={DX + 14}
                  y={y + 6}
                  fontSize={18}
                  fontWeight={isLast ? 700 : 600}
                  className={isLast ? "fill-ink" : "fill-ink-soft"}
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {v}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </WidgetFrame>
  );
}
