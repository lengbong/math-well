"use client";
/**
 * 분모를 10의 거듭제곱으로: 분수의 분모를 소인수 카드로 펼쳐 놓고, 분자와 분모에 2나 5를 똑같이 곱해
 * 2와 5의 짝(=10)을 맞춘다. 짝이 다 맞으면 분모가 10, 100, 1000…이 되어 바로 유한소수로 읽힌다.
 * 분모에 2, 5 말고 다른 소인수가 있으면 약분으로 없애지 않는 한 아무리 곱해도 안 된다는 것을 알아채게 한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, clamp, gcd, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "분모를 10의 거듭제곱으로",
  description: "분자와 분모에 2나 5를 곱해 분모를 10, 100, 1000…으로 만들어요. 언제 되고 언제 안 될까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - num, den: 분자, 분모. 기본 3, 40
 * - maxNum, maxDen: 스테퍼 최댓값. 기본 60, 60
 * - lock: true | ["num", "den"]
 */
type Params = { num?: number; den?: number; maxNum?: number; maxDen?: number; lock?: boolean | string[] };

export interface DenominatorPowerOfTenMakerState {
  /** 처음 분수 */
  baseNum: number;
  baseDen: number;
  /** 지금 분수(약분·곱하기를 한 뒤) */
  num: number;
  den: number;
  /** 약분했는지 */
  reduced: boolean;
  /** 아직 약분할 수 있는지 */
  reducible: boolean;
  /** 곱한 2의 개수, 5의 개수 */
  twos: number;
  fives: number;
  /** 지금 분모가 10의 거듭제곱(10, 100, …)인지 */
  isPowerOfTen: boolean;
  /** 지금 분모에 2, 5가 아닌 소인수가 있는지 */
  hasOther: boolean;
}

function primeList(n: number): number[] {
  const out: number[] = [];
  let m = n;
  for (let p = 2; p * p <= m; p++)
    while (m % p === 0) {
      out.push(p);
      m /= p;
    }
  if (m > 1) out.push(m);
  return out;
}

/** 수 뒤 조사: 한자어 수 읽기의 끝소리(영·일·삼·육·칠·팔·십…은 받침) */
const hasBatchim = (n: number) => (n % 10 !== 0 ? [1, 3, 6, 7, 8].includes(n % 10) : true);

const LIMIT = 10_000_000;

export default function DenominatorPowerOfTenMaker({ params, onState }: WidgetProps<Params, DenominatorPowerOfTenMakerState>) {
  const P = withDefaults(params, { num: 3, den: 40, maxNum: 60, maxDen: 60, lock: false as boolean | string[] });
  const [n0, setN0] = useState(() => clamp(Math.round(P.num), 1, Math.max(P.maxNum, P.num)));
  const [d0, setD0] = useState(() => clamp(Math.round(P.den), 2, Math.max(P.maxDen, P.den)));
  const [reduced, setReduced] = useState(false);
  const [twos, setTwos] = useState(0);
  const [fives, setFives] = useState(0);

  const g = gcd(n0, d0);
  const reducible = g > 1 && !reduced;
  const p = reduced ? n0 / g : n0;
  const q = reduced ? d0 / g : d0;
  const mult = 2 ** twos * 5 ** fives;
  const num = p * mult;
  const den = q * mult;

  const baseFactors = primeList(q);
  const others = baseFactors.filter((f) => f !== 2 && f !== 5);
  const cnt2 = baseFactors.filter((f) => f === 2).length + twos;
  const cnt5 = baseFactors.filter((f) => f === 5).length + fives;
  const pairs = Math.min(cnt2, cnt5);
  const isPowerOfTen = others.length === 0 && cnt2 === cnt5 && cnt2 > 0;
  const hasOther = others.length > 0;
  useReportState(onState, { baseNum: n0, baseDen: d0, num, den, reduced, reducible, twos, fives, isPowerOfTen, hasOther });

  const reset = () => {
    setReduced(false);
    setTwos(0);
    setFives(0);
  };
  const changeN = (v: number) => {
    setN0(v);
    reset();
  };
  const changeD = (v: number) => {
    setD0(v);
    reset();
  };

  // 유한소수 표기(분모가 10^k일 때)
  let decimal = "";
  if (isPowerOfTen) {
    const s = String(num).padStart(cnt2 + 1, "0");
    decimal = `${s.slice(0, s.length - cnt2)}.${s.slice(s.length - cnt2)}`;
  }

  const otherSet = [...new Set(others)];
  const otherNames = otherSet.join(", ");
  const lastOther = otherSet[otherSet.length - 1] ?? 0;
  const oIGa = hasBatchim(lastOther) ? "이" : "가";
  const oEunNeun = hasBatchim(lastOther) ? "은" : "는";
  let message: string;
  if (q === 1) message = "분모가 1이에요. 정수라서 더 할 일이 없어요.";
  else if (isPowerOfTen) message = `분모가 ${den.toLocaleString("ko-KR")}${hasBatchim(den) ? "이" : "가"} 됐어요. 소수로 바로 읽을 수 있어요.`;
  else if (hasOther && reducible) message = `분모에 ${otherNames}${oIGa} 있어요. 먼저 약분할 수 있는지 살펴보세요.`;
  else if (hasOther) message = `분모에 ${otherNames}${oIGa} 남아 있어요. 2나 5를 아무리 곱해도 ${otherNames}${oEunNeun} 없어지지 않아요.`;
  else if (cnt2 > cnt5) message = `2가 ${cnt2 - cnt5}개 짝이 없어요. 무엇을 곱하면 짝이 생길까요?`;
  else message = `5가 ${cnt5 - cnt2}개 짝이 없어요. 무엇을 곱하면 짝이 생길까요?`;

  const tok = "flex size-10 items-center justify-center rounded-lg border text-base font-semibold";
  const lonely2 = cnt2 - pairs;
  const lonely5 = cnt5 - pairs;

  return (
    <WidgetFrame
      hint="분자와 분모에 같은 수를 곱해 2와 5의 짝을 맞춰요"
      readout={
        <>
          <Readout tone="number">
            <Tex>{`\\dfrac{${n0}}{${d0}}${num !== n0 || den !== d0 ? ` = \\dfrac{${num}}{${den}}` : ""}${isPowerOfTen ? ` = ${decimal}` : ""}`}</Tex>
          </Readout>
          {isPowerOfTen && <Readout tone="good">유한소수</Readout>}
          {mult > 1 && (
            <Readout label="곱한 수">
              <Tex>{[twos ? (twos > 1 ? `2^{${twos}}` : "2") : "", fives ? (fives > 1 ? `5^{${fives}}` : "5") : ""].filter(Boolean).join(" \\times ")}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(P.lock, "num") && <Stepper label="분자" value={n0} onChange={changeN} min={1} max={Math.max(P.maxNum, P.num)} tone="number" />}
          {!isLocked(P.lock, "den") && <Stepper label="분모" value={d0} onChange={changeD} min={2} max={Math.max(P.maxDen, P.den)} tone="number" />}
          <KitButton tone="function" disabled={den * 2 > LIMIT} onClick={() => setTwos(twos + 1)}>
            분자·분모에 ×2
          </KitButton>
          <KitButton tone="geometry" disabled={den * 5 > LIMIT} onClick={() => setFives(fives + 1)}>
            분자·분모에 ×5
          </KitButton>
          <KitButton disabled={!reducible} onClick={() => setReduced(true)}>
            약분하기
          </KitButton>
          <KitButton variant="ghost" disabled={!reduced && mult === 1} onClick={reset}>
            처음부터
          </KitButton>
        </>
      }
    >
      <div className="space-y-3 p-1">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex flex-col items-center px-2 text-2xl font-semibold text-ink" style={{ fontVariantNumeric: "tabular-nums" }} aria-label={`지금 분수 ${den}분의 ${num}`}>
            <span>{num.toLocaleString("ko-KR")}</span>
            <span className="my-0.5 h-0.5 w-full min-w-10 rounded bg-ink" />
            <span>{den.toLocaleString("ko-KR")}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-xs text-ink-faint">분모 {den.toLocaleString("ko-KR")}의 소인수</p>
            <ul className="flex flex-wrap items-center gap-1.5" aria-label="분모의 소인수 카드">
              {Array.from({ length: pairs }, (_, i) => (
                <li key={`p${i}`} className="flex items-center gap-0.5 rounded-xl border border-good bg-good-soft p-1" aria-label="2와 5의 짝, 10">
                  <span className={`${tok} border-strand-function bg-surface text-strand-function`}>2</span>
                  <span className={`${tok} border-strand-geometry bg-surface text-strand-geometry`}>5</span>
                  <span className="px-1 text-xs font-semibold text-good">=10</span>
                </li>
              ))}
              {Array.from({ length: lonely2 }, (_, i) => (
                <li key={`a${i}`} className={`${tok} border-dashed border-strand-function bg-strand-function-soft text-strand-function`} aria-label="짝 없는 2">
                  2
                </li>
              ))}
              {Array.from({ length: lonely5 }, (_, i) => (
                <li key={`b${i}`} className={`${tok} border-dashed border-strand-geometry bg-strand-geometry-soft text-strand-geometry`} aria-label="짝 없는 5">
                  5
                </li>
              ))}
              {others.map((f, i) => (
                <li key={`o${i}`} className={`${tok} border-bad bg-bad-soft text-bad`} aria-label={`2도 5도 아닌 소인수 ${f}`}>
                  {f}
                </li>
              ))}
              {q === 1 && mult === 1 && <li className="text-sm text-ink-faint">(소인수 없음)</li>}
            </ul>
          </div>
        </div>
        <p className={`text-sm ${isPowerOfTen ? "font-medium text-good" : hasOther && !reducible ? "font-medium text-bad" : "text-ink-soft"}`}>{message}</p>
      </div>
    </WidgetFrame>
  );
}
