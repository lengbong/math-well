"use client";
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, WidgetFrame, clamp, gcd, isLocked, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "1을 만드는 짝",
  description: "분수에 어떤 수를 곱해야 딱 1이 되는지 막대로 찾아요. ÷(분모)로 한 몫을 만들고 ×(분자)로 늘려 1에 맞추면, 곱한 수가 뒤집은 분수(역수)예요.",
  strand: "number",
  lab: true,
};

/**
 * c/d × p/q 를 막대로: ① 보라 막대 c/d ② q로 똑같이 나눈 한 몫(파랑) ③ 그 몫을 p개 이어 붙인 막대(파랑)를 점선 1과 견준다.
 *
 * params
 * - c, d: 처음 분수. 기본 2, 5
 * - p, q: 곱하는 수 p/q. 기본 1, 1
 * - maxDen: c, d의 최댓값. 기본 10. 처음 분수는 그림 폭(3)을 넘지 않게 c ≤ 3d로 맞춘다
 * - maxMul: p, q의 최댓값. 기본 12
 * - lock: true | ["c", "d", "p", "q"]
 *
 * onState: { c, d, p, q, num, den, product: [분자, 분모](기약), isOne }
 *   num = c×p, den = d×q, isOne = (c×p = d×q)
 */
type Params = {
  c?: number;
  d?: number;
  p?: number;
  q?: number;
  maxDen?: number;
  maxMul?: number;
  lock?: boolean | string[];
};

export interface E6FracDivReciprocalState {
  c: number;
  d: number;
  p: number;
  q: number;
  num: number;
  den: number;
  product: [number, number];
  isOne: boolean;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(480);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((e) => {
      const x = Math.round(e[0].contentRect.width);
      if (x > 0) setW(x);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

const frac = (n: number, d: number) => (d === 1 ? `${n}` : `\\frac{${n}}{${d}}`);
const txt = (n: number, d: number) => (d === 1 ? `${n}` : `${n}/${d}`);
/** 수식 뒤에 붙일 조사만 */
const suf = (w: string, pair: Parameters<typeof josa>[1]) => josa(w, pair).slice(w.length);
const simp = (n: number, d: number): [number, number] => {
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
};

export default function E6FracDivReciprocal({ params, onState }: WidgetProps<Params, E6FracDivReciprocalState>) {
  const p0 = withDefaults(params, { c: 2, d: 5, p: 1, q: 1, maxDen: 10, maxMul: 12, lock: false as boolean | string[] });
  const maxDen = clamp(Math.round(p0.maxDen), 2, 12);
  const maxMul = clamp(Math.round(p0.maxMul), 2, 12);
  const [d, setDRaw] = useState(() => clamp(Math.round(p0.d), 1, maxDen));
  const [c, setC] = useState(() => clamp(Math.round(p0.c), 1, Math.min(maxDen, 3 * d)));
  // 처음 막대가 눈금(최대 3)을 넘지 않게: 분모를 줄이면 분자도 함께 줄인다
  const setD = (x: number) => {
    setDRaw(x);
    setC((y) => Math.min(y, 3 * x));
  };
  const [p, setP] = useState(() => clamp(Math.round(p0.p), 1, maxMul));
  const [q, setQ] = useState(() => clamp(Math.round(p0.q), 1, maxMul));
  const locked = (k: string) => isLocked(p0.lock, k);

  const num = c * p;
  const den = d * q;
  const product = simp(num, den);
  const isOne = num === den;
  useReportState(onState, { c, d, p, q, num, den, product, isOne });

  const [ref, W] = useWidth<HTMLDivElement>();

  return (
    <WidgetFrame
      hint={locked("p") && locked("q") ? undefined : "아래 파란 막대가 점선 1에 딱 닿게, 곱하는 수를 바꿔 보세요"}
      readout={
        <>
          <Readout tone={isOne ? "good" : "function"} emphasis={isOne}>
            <Tex>{`${frac(c, d)} \\times ${frac(p, q)} = ${frac(num, den)}${product[1] !== den ? ` = ${frac(product[0], product[1])}` : ""}`}</Tex>
          </Readout>
          {isOne ? (
            <Readout tone="good" emphasis>
              딱 1이에요! <Tex>{frac(c, d)}</Tex>
              {suf(txt(c, d), "과/와")} <Tex>{frac(p, q)}</Tex>
              {suf(txt(p, q), "은/는")} 곱해서 1이 되는 짝
            </Readout>
          ) : (
            <Readout tone="bad">{num < den ? "1보다 모자라요" : "1을 넘었어요"}</Readout>
          )}
        </>
      }
      controls={
        <>
          {(!locked("c") || !locked("d")) && (
            <div className="flex flex-wrap gap-x-3 gap-y-2">
              {!locked("c") && <Stepper label={<span className="text-strand-algebra">처음 분수의 분자</span>} ariaLabel="처음 분수의 분자" value={c} onChange={setC} min={1} max={Math.min(maxDen, 3 * d)} tone="algebra" />}
              {!locked("d") && <Stepper label={<span className="text-strand-algebra">처음 분수의 분모</span>} ariaLabel="처음 분수의 분모" value={d} onChange={setD} min={1} max={maxDen} tone="algebra" />}
            </div>
          )}
          {(!locked("p") || !locked("q")) && (
            <div className="flex flex-wrap gap-x-3 gap-y-2">
              {!locked("p") && <Stepper label={<span className="text-strand-function">곱하는 수의 분자</span>} ariaLabel="곱하는 수의 분자" value={p} onChange={setP} min={1} max={maxMul} tone="function" />}
              {!locked("q") && <Stepper label={<span className="text-strand-function">곱하는 수의 분모</span>} ariaLabel="곱하는 수의 분모" value={q} onChange={setQ} min={1} max={maxMul} tone="function" />}
            </div>
          )}
        </>
      }
    >
      <div ref={ref} className="w-full min-w-0">
        <Bars W={W} c={c} d={d} p={p} q={q} isOne={isOne} />
      </div>
    </WidgetFrame>
  );
}

function Bars({ W, c, d, p, q, isOne }: { W: number; c: number; d: number; p: number; q: number; isOne: boolean }) {
  const start = c / d;
  const part = start / q;
  const result = part * p;
  // 눈금 길이: 1, 처음 분수, 결과가 다 보이게(최대 3). 넘치면 끝에 화살표
  const L = clamp(Math.ceil(Math.max(1, start, result) - 1e-9), 1, 3);
  const x0 = 12;
  const lw = W - 24;
  const X = (t: number) => x0 + (Math.min(t, L) / L) * lw;
  const bh = 26;
  const rowA = 22;
  const rowB = rowA + bh + 26;
  const rowC = rowB + bh + 26;
  const axisY = rowC + bh + 10;
  const H = axisY + 24;
  const overflow = result > L + 1e-9;
  const showParts = q <= 24;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full select-none" role="img" aria-label={`${txt(c, d)}에 ${josa(txt(p, q), "을/를")} 곱하면 ${isOne ? "딱 1" : "1이 아님"}`}>
      {/* ① 처음 분수: 보라, 1/d 조각 c개 */}
      <text x={x0} y={rowA - 6} className="fill-strand-algebra text-[12px] font-semibold">
        ① 처음 수 {txt(c, d)}
      </text>
      <rect x={X(0)} y={rowA} width={X(L) - X(0)} height={bh} rx={4} className="fill-sunken" />
      {Array.from({ length: c }, (_, i) => (
        <rect key={i} x={X(i / d)} y={rowA} width={Math.max(0, X((i + 1) / d) - X(i / d))} height={bh} className="fill-strand-algebra stroke-surface" opacity={0.75} strokeWidth={1.5} />
      ))}

      {/* ② ÷ q: 처음 막대를 q몫으로, 한 몫만 진하게 */}
      <text x={x0} y={rowB - 6} className="fill-strand-function text-[12px] font-semibold">
        ② ÷ {q}: {q === 1 ? "나누지 않아요" : `${q}몫으로 똑같이 나눈 한 몫`}
      </text>
      <rect x={X(0)} y={rowB} width={X(L) - X(0)} height={bh} rx={4} className="fill-sunken" />
      <rect x={X(0)} y={rowB} width={X(start) - X(0)} height={bh} className="fill-strand-function-soft" />
      <rect x={X(0)} y={rowB} width={X(part) - X(0)} height={bh} className="fill-strand-function" opacity={0.85} />
      {showParts &&
        Array.from({ length: q - 1 }, (_, i) => {
          const x = X(((i + 1) * start) / q);
          return <line key={i} x1={x} x2={x} y1={rowB} y2={rowB + bh} className="stroke-strand-function" strokeWidth={1.2} />;
        })}

      {/* ③ × p: 한 몫을 p개 이어 붙이기 */}
      <text x={x0} y={rowC - 6} className="fill-strand-function text-[12px] font-semibold">
        ③ × {p}: 한 몫을 {p}개 이어 붙이기
      </text>
      <rect x={X(0)} y={rowC} width={X(L) - X(0)} height={bh} rx={4} className="fill-sunken" />
      {Array.from({ length: p }, (_, i) => {
        const s = i * part;
        if (s >= L) return null;
        return (
          <rect
            key={i}
            x={X(s)}
            y={rowC}
            width={Math.max(0, X((i + 1) * part) - X(s))}
            height={bh}
            className={`stroke-strand-function ${i % 2 ? "fill-strand-function-soft" : "fill-strand-function"}`}
            strokeWidth={1.2}
          />
        );
      })}
      {overflow && (
        <text x={X(L)} y={rowC - 6} textAnchor="end" className="fill-bad text-[12px] font-semibold">
          더 길어요 →
        </text>
      )}

      {/* 1 표시: 점선. 줄 이름 글자를 가리지 않게 막대 높이에서만 긋는다 */}
      {[
        [rowA - 2, rowA + bh + 2],
        [rowB - 2, rowB + bh + 2],
        [rowC - 2, axisY],
      ].map(([y1, y2], i) => (
        <line key={i} x1={X(1)} x2={X(1)} y1={y1} y2={y2} className={isOne ? "stroke-good" : "stroke-ink-soft"} strokeWidth={isOne ? 2.5 : 1.5} strokeDasharray="5 4" />
      ))}

      {/* 축 */}
      <line x1={X(0)} x2={X(L)} y1={axisY} y2={axisY} className="stroke-ink-soft" strokeWidth={1.5} />
      {Array.from({ length: L * d + 1 }, (_, k) => {
        const x = X(k / d);
        const whole = k % d === 0;
        return <line key={k} x1={x} x2={x} y1={axisY - (whole ? 6 : 3)} y2={axisY + (whole ? 6 : 3)} className="stroke-ink-soft" strokeWidth={whole ? 1.5 : 1} />;
      })}
      {Array.from({ length: L + 1 }, (_, i) => (
        <text key={i} x={X(i)} y={axisY + 19} textAnchor={i === 0 ? "start" : i === L ? "end" : "middle"} className={i === 1 ? (isOne ? "fill-good text-[13px] font-bold" : "fill-ink text-[13px] font-bold") : "fill-ink-soft text-[12px]"}>
          {i}
        </text>
      ))}
    </svg>
  );
}
