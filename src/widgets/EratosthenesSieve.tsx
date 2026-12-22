"use client";
/**
 * 에라토스테네스의 체: 남은 수 가운데 하나를 누르면 그 수를 소수로 동그라미 치고, 그 배수를 모두 지운다.
 * 조작하다 보면 "남은 수 가운데 가장 작은 수는 늘 소수", "p × p가 끝을 넘으면 남은 수는 모두 소수"를 알아챈다.
 */
import { useMemo, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, WidgetFrame, isLocked, useReportState, withDefaults, josa } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "에라토스테네스의 체",
  description: "소수를 하나 고를 때마다 그 배수가 지워져요. 끝까지 남는 수는 무엇일까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - max: 어디까지 늘어놓을지(10~120). 기본 100
 * - cols: 한 줄에 몇 개(6 또는 10). 기본 10
 * - lock: true | ["cols"] — 줄 바꾸기 단추 숨김
 */
export type EratosthenesSieveParams = {
  max?: number;
  cols?: number;
  lock?: boolean | string[];
};

export interface EratosthenesSieveState {
  max: number;
  /** 동그라미 친 소수(고른 순서) */
  circled: number[];
  /** 지워진 수(합성수)의 개수 */
  crossedCount: number;
  /** 아직 동그라미도, 지우지도 않은 2 이상의 수 */
  remaining: number[];
  /** max 이하의 소수를 모두 동그라미 쳤는지 */
  allPrimesCircled: boolean;
}

const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
/** 수 뒤 조사: 한자어 수 읽기의 끝소리에 받침이 있는지(일·삼·육·칠·팔·십·백) */
const hasBatchim = (n: number) => {
  const d = n % 10;
  if (d !== 0) return [1, 3, 6, 7, 8].includes(d);
  return n !== 0; // 십, 백
};
const eun = (n: number) => `${n}${hasBatchim(n) ? "은" : "는"}`;
const eul = (n: number) => `${n}${hasBatchim(n) ? "을" : "를"}`;
const ga = (n: number) => `${n}${hasBatchim(n) ? "이" : "가"}`;
const smallestFactor = (n: number) => {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
};

/** 소수마다 다른 색(2, 3, 5, 7은 갈래 색, 나머지는 금색). 클래스는 통째로 적는다. */
const PRIME_STYLE: Record<number, { chip: string; bar: string; text: string }> = {
  2: { chip: "bg-strand-function-soft", bar: "bg-strand-function", text: "text-strand-function" },
  3: { chip: "bg-strand-algebra-soft", bar: "bg-strand-algebra", text: "text-strand-algebra" },
  5: { chip: "bg-strand-geometry-soft", bar: "bg-strand-geometry", text: "text-strand-geometry" },
  7: { chip: "bg-strand-data-soft", bar: "bg-strand-data", text: "text-strand-data" },
};
const OTHER = { chip: "bg-gold-soft", bar: "bg-gold", text: "text-gold" };
const styleOf = (p: number) => PRIME_STYLE[p] ?? OTHER;

export default function EratosthenesSieve({ params, onState }: WidgetProps<EratosthenesSieveParams, EratosthenesSieveState>) {
  const p = withDefaults(params, { max: 100, cols: 10, lock: false as boolean | string[] });
  const max = Math.min(120, Math.max(10, Math.round(p.max)));
  const [cols, setCols] = useState(p.cols === 6 ? 6 : 10);
  /** 동그라미 친 순서. 지워진 수는 여기서 계산한다(되돌리기가 쉽다). */
  const [circled, setCircled] = useState<number[]>([]);
  const [msg, setMsg] = useState<{ text: string; tone: "info" | "warn" | "good" } | null>(null);
  const [last, setLast] = useState<number | null>(null);

  /** crossedBy[n] = n을 처음 지운 소수 */
  const crossedBy = useMemo(() => {
    const by = new Map<number, number>();
    for (const q of circled) for (let m = 2 * q; m <= max; m += q) if (!by.has(m)) by.set(m, q);
    return by;
  }, [circled, max]);

  const circledSet = new Set(circled);
  const remaining: number[] = [];
  for (let n = 2; n <= max; n++) if (!circledSet.has(n) && !crossedBy.has(n)) remaining.push(n);
  const primeCount = Array.from({ length: max }, (_, i) => i + 1).filter(isPrime).length;
  const allPrimesCircled = circled.length === primeCount && remaining.length === 0;
  const next = remaining[0];
  /** 다음 남은 수를 제곱해도 끝을 넘으면, 남은 수는 모두 소수 */
  const restArePrime = next !== undefined && next * next > max;

  useReportState(onState, { max, circled, crossedCount: crossedBy.size, remaining, allPrimesCircled });

  const tap = (n: number) => {
    if (n === 1) {
      setMsg({ text: "1의 약수는 1 하나뿐이에요. 약수가 꼭 2개인 소수도, 3개 이상인 합성수도 아니라서 체에 넣지 않아요.", tone: "info" });
      return;
    }
    if (circledSet.has(n)) {
      setMsg({ text: `${eun(n)} 이미 소수로 골랐고, ${n}의 배수는 모두 지웠어요.`, tone: "info" });
      return;
    }
    const by = crossedBy.get(n);
    if (by !== undefined) {
      setMsg({ text: `${n} = ${by} × ${n / by}. ${by}의 배수라서 지워졌어요. 1과 ${n} 말고도 약수 ${ga(by)} 있으니 합성수예요.`, tone: "info" });
      return;
    }
    if (!isPrime(n)) {
      const d = smallestFactor(n);
      setMsg({
        text: `${eun(n)} 아직 남아 있지만 ${n} = ${d} × ${josa(n / d, "이라/라")}서 소수가 아니에요. 남은 수 가운데 가장 작은 수부터 골라 보세요.`,
        tone: "warn",
      });
      return;
    }
    const newly: number[] = [];
    for (let m = 2 * n; m <= max; m += n) if (!crossedBy.has(m)) newly.push(m);
    setCircled([...circled, n]);
    setLast(n);
    setMsg({
      text: newly.length
        ? `${eul(n)} 동그라미 치고, 아직 남아 있던 ${n}의 배수 ${newly.length}개를 지웠어요.`
        : `${eul(n)} 동그라미 쳤어요. ${n}의 배수는 이미 다 지워져 있었어요.`,
      tone: "good",
    });
  };

  const circleRest = () => {
    setCircled([...circled, ...remaining]);
    setLast(null);
    setMsg({ text: `${next} × ${next} = ${eun(next * next)} ${max}보다 커요. 그래서 남은 수는 더 작은 소수의 배수가 아니에요 — 모두 소수예요.`, tone: "good" });
  };
  const undo = () => {
    const c = circled.slice(0, -1);
    setCircled(c);
    setLast(c.length ? c[c.length - 1] : null);
    setMsg(null);
  };
  const reset = () => {
    setCircled([]);
    setLast(null);
    setMsg(null);
  };

  const cells = Array.from({ length: max }, (_, i) => i + 1);

  return (
    <WidgetFrame
      hint="남은 수를 눌러 소수로 고르면 그 배수가 지워져요"
      readout={
        <>
          <Readout label="찾은 소수" tone="number">
            {circled.length}개
          </Readout>
          <Readout label="지운 합성수">{crossedBy.size}개</Readout>
          <Readout label="남은 수">{remaining.length}개</Readout>
          {next !== undefined && <Readout label="남은 수 중 가장 작은 수">{next}</Readout>}
          {allPrimesCircled && (
            <Readout tone="good" emphasis>
              {max}까지의 소수는 모두 {primeCount}개예요!
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {msg && (
            <p
              role="status"
              className={`rounded-xl px-3 py-2 text-sm ${msg.tone === "warn" ? "bg-bad-soft text-ink" : msg.tone === "good" ? "bg-good-soft text-ink" : "bg-sunken text-ink"}`}
            >
              {msg.text}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {remaining.length > 0 && (
              <KitButton variant="primary" onClick={circleRest} disabled={!restArePrime} aria-label="남은 수를 모두 소수로 동그라미 치기">
                남은 수 모두 동그라미
              </KitButton>
            )}
            <KitButton variant="ghost" onClick={undo} disabled={!circled.length}>
              되돌리기
            </KitButton>
            <KitButton variant="ghost" onClick={reset} disabled={!circled.length}>
              처음부터
            </KitButton>
            {!isLocked(p.lock, "cols") && (
              <Segmented
                label="한 줄에 놓을 수의 개수"
                value={cols}
                onChange={setCols}
                options={[
                  { value: 10, label: "한 줄에 10개" },
                  { value: 6, label: "한 줄에 6개" },
                ]}
              />
            )}
          </div>
          {remaining.length > 0 && !restArePrime && circled.length > 0 && (
            <p className="text-xs text-ink-faint">‘남은 수 모두 동그라미’는 남은 가장 작은 수를 두 번 곱한 값이 {max}보다 커질 때 쓸 수 있어요.</p>
          )}
        </div>
      }
    >
      {/* 좁은 틀(왜? 안)에서도 칸이 서로 겹치지 않게: 너비는 열에 맞추고, 더 좁으면 틈과 글자를 줄인다 */}
      <div className="@container">
      <div
        role="group"
        aria-label={`1부터 ${max}까지의 수`}
        className="mx-auto grid gap-1 p-1 @max-[230px]:gap-px @max-[230px]:p-0"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: cols === 6 ? 420 : 560 }}
      >
        {cells.map((n) => {
          const isC = circledSet.has(n);
          const by = crossedBy.get(n);
          const st = isC ? styleOf(n) : by !== undefined ? styleOf(by) : null;
          const fresh = by !== undefined && by === last;
          const state = n === 1 ? "소수도 합성수도 아님" : isC ? "소수" : by !== undefined ? `${by}의 배수로 지워짐` : "남은 수";
          return (
            <button
              key={n}
              type="button"
              onClick={() => tap(n)}
              aria-label={`${n}, ${state}`}
              className={`relative flex aspect-square min-h-7 w-full min-w-0 touch-manipulation items-center justify-center rounded-lg text-[13px] font-medium outline-none transition-colors focus-visible:ring-4 focus-visible:ring-brand/30 sm:text-sm @max-[230px]:text-[10px] ${
                n === 1
                  ? "bg-sunken text-ink-faint"
                  : isC
                    ? `${st!.chip} font-bold ${st!.text} ring-2 ring-current`
                    : by !== undefined
                      ? `${fresh ? st!.chip : "bg-surface"} text-ink-faint`
                      : "border border-line bg-surface text-ink hover:bg-sunken"
              }`}
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              <span className={by !== undefined ? "line-through decoration-2 opacity-60" : undefined}>{n}</span>
              {by !== undefined && <span aria-hidden="true" className={`absolute inset-x-1.5 bottom-1 h-1 rounded-full ${st!.bar} opacity-70`} />}
            </button>
          );
        })}
      </div>
      </div>
    </WidgetFrame>
  );
}
