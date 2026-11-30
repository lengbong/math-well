"use client";
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, WidgetFrame, clamp, gcd, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "분수 똑같이 나누기",
  description: "분수만큼의 양을 여러 사람에게 똑같이 나눠요. 조각이 모자라면 한 조각을 더 잘게 잘라요.",
  strand: "number",
  lab: true,
};

/**
 * a/b 만큼(막대 여러 개 가능)을 n명이 똑같이 나눈다. 한 조각을 k개로 다시 자르면 a×k / b×k 가 된다.
 *
 * params
 * - a, b: 나눌 양 a/b. 기본 3, 4. 자연수 a는 b=1로
 * - n: 사람 수(2~6). 기본 2
 * - k: 처음에 한 조각을 몇 개로 자를지(1~8). 기본 1
 * - maxWhole: 막대(1 크기) 최대 개수(1~4). 기본 3
 * - maxDen: 분모 b 최댓값. 기본 8
 * - name: 무엇을 나누는지. 기본 "피자"
 * - unit: 단위. 기본 "판"
 * - aLabel, bLabel: 조절 이름. 기본 "분자", "분모". 자연수를 나눌 때(b=1 잠금) aLabel을 "피자 판 수"처럼 바꾼다
 * - lock: true | ["a", "b", "n", "k"]
 *
 * onState: { a, b, n, k, pieces, shareable, share }
 *   pieces = a×k(칠한 작은 조각 수), shareable = pieces가 n으로 나누어떨어지는지,
 *   share = 한 사람 몫 [분자, 분모](기약분수, 나눌 수 없으면 null)
 */
type Params = {
  a?: number;
  b?: number;
  n?: number;
  k?: number;
  maxWhole?: number;
  maxDen?: number;
  name?: string;
  unit?: string;
  aLabel?: string;
  bLabel?: string;
  lock?: boolean | string[];
};

export interface FractionSharerState {
  a: number;
  b: number;
  n: number;
  k: number;
  pieces: number;
  shareable: boolean;
  share: [number, number] | null;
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

const PERSON = [
  "fill-strand-number",
  "fill-strand-function",
  "fill-strand-geometry",
  "fill-strand-algebra",
  "fill-strand-data",
  "fill-brand",
] as const;
const PERSON_TEXT = ["text-strand-number", "text-strand-function", "text-strand-geometry", "text-strand-algebra", "text-strand-data", "text-brand"] as const;
const frac = (n: number, d: number) => (d === 1 ? `${n}` : `\\frac{${n}}{${d}}`);

export default function FractionSharer({ params, onState }: WidgetProps<Params, FractionSharerState>) {
  const p = withDefaults(params, {
    a: 3,
    b: 4,
    n: 2,
    k: 1,
    maxWhole: 3,
    maxDen: 8,
    name: "피자",
    unit: "판",
    aLabel: "분자",
    bLabel: "분모",
    lock: false as boolean | string[],
  });
  const maxWhole = clamp(Math.round(p.maxWhole), 1, 4);
  const maxDen = clamp(Math.round(p.maxDen), 1, 10);
  const [b, setBRaw] = useState(() => clamp(Math.round(p.b), 1, maxDen));
  const [a, setA] = useState(() => clamp(Math.round(p.a), 1, b * maxWhole));
  const [n, setN] = useState(() => clamp(Math.round(p.n), 2, 6));
  const [k, setK] = useState(() => clamp(Math.round(p.k), 1, 8));
  const locked = (key: string) => isLocked(p.lock, key);
  const setB = (v: number) => {
    setBRaw(v);
    setA((x) => Math.min(x, v * maxWhole));
  };

  const pieces = a * k;
  const shareable = pieces % n === 0;
  const each = Math.floor(pieces / n);
  const left = pieces - each * n;
  const smallDen = b * k;
  const g = gcd(each, smallDen) || 1;
  const share: [number, number] | null = shareable ? [each / g, smallDen / g] : null;
  useReportState(onState, { a, b, n, k, pieces, shareable, share });

  const [ref, W] = useWidth<HTMLDivElement>();
  const bars = Math.max(1, Math.ceil(a / b));

  return (
    <WidgetFrame
      hint={locked("k") ? undefined : "똑같이 안 나뉘면, 한 조각을 몇 개로 더 잘라 볼까요?"}
      readout={
        <>
          <Readout label="나눌 양">
            <Tex>{k > 1 ? `${frac(a, b)} = ${frac(pieces, smallDen)}` : frac(a, b)}</Tex>
            <span className="ml-1 text-xs font-normal text-ink-soft">
              (<Tex>{frac(1, smallDen)}</Tex>{p.unit} 조각 {pieces}개)
            </span>
          </Readout>
          {shareable ? (
            <Readout label="한 사람 몫" tone="good" emphasis>
              {pieces}조각 ÷ {n} = {each}조각 → <Tex>{frac(each, smallDen)}</Tex>
              {g > 1 && (
                <>
                  {" "}
                  <Tex>{`= ${frac(share![0], share![1])}`}</Tex>
                </>
              )}
              {p.unit && <span className="ml-0.5 text-xs font-normal">{p.unit}</span>}
            </Readout>
          ) : (
            <Readout tone="bad" emphasis>
              {pieces}조각을 {n}명이 똑같이 나눌 수 없어요 ({left}조각 남아요)
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!locked("k") && <Stepper label="한 조각을 몇 개로 자를까" value={k} onChange={setK} min={1} max={8} tone="gold" />}
          {!locked("n") && <Stepper label="사람 수" value={n} onChange={setN} min={2} max={6} unit="명" />}
          {!locked("a") && <Stepper label={p.aLabel} value={a} onChange={setA} min={1} max={b * maxWhole} tone="number" />}
          {!locked("b") && <Stepper label={p.bLabel} value={b} onChange={setB} min={1} max={maxDen} tone="number" />}
        </>
      }
      footer={
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {Array.from({ length: n }, (_, i) => (
            <span key={i} className={`text-sm font-medium ${PERSON_TEXT[i]}`}>
              ● {i + 1}번 {Math.min(each, pieces)}조각
            </span>
          ))}
          {left > 0 && <span className="text-sm font-medium text-bad">● 남은 {left}조각</span>}
        </div>
      }
    >
      <div ref={ref} className="w-full min-w-0">
        <Bars W={W} bars={bars} a={a} b={b} k={k} n={n} each={each} name={p.name} unit={p.unit} />
      </div>
    </WidgetFrame>
  );
}

function Bars({ W, bars, a, b, k, n, each, name, unit }: { W: number; bars: number; a: number; b: number; k: number; n: number; each: number; name: string; unit: string }) {
  const x0 = 6;
  const bw = W - 12;
  const bh = 40;
  const gap = 14;
  const top = 6;
  const H = top + bars * (bh + gap) + 4;
  const per = b * k; // 막대 하나의 작은 조각 수
  const pw = bw / per;
  const total = a * k;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full select-none" role="img" aria-label={`${name} ${a}/${b}${unit}만큼을 ${n}명이 나눔`}>
      {Array.from({ length: bars }, (_, bi) => {
        const y = top + bi * (bh + gap);
        return (
          <g key={bi}>
            <rect x={x0} y={y} width={bw} height={bh} rx={5} className="fill-sunken" />
            {Array.from({ length: per }, (_, pi) => {
              const idx = bi * per + pi;
              if (idx >= total) return null;
              const who = Math.floor(idx / Math.max(each, 1));
              if (each > 0 && who < n) return <rect key={pi} x={x0 + pi * pw} y={y} width={pw} height={bh} className={PERSON[who]} opacity={0.8} />;
              // 남은 조각: 옅은 바탕 + 점선 테두리
              return (
                <g key={pi}>
                  <rect x={x0 + pi * pw} y={y} width={pw} height={bh} className="fill-bad-soft" />
                  <rect x={x0 + pi * pw + 2} y={y + 2} width={Math.max(0, pw - 4)} height={bh - 4} className="fill-none stroke-bad" strokeWidth={2} strokeDasharray="4 3" />
                </g>
              );
            })}
            {/* 작은 조각 선(가늘게), 처음 조각 선(굵게) */}
            {Array.from({ length: per - 1 }, (_, li) => {
              const isMain = (li + 1) % k === 0;
              const x = x0 + (li + 1) * pw;
              return (
                <line key={li} x1={x} x2={x} y1={y} y2={y + bh} className={isMain ? "stroke-ink-soft" : "stroke-surface"} strokeWidth={isMain ? 2 : 1.2} />
              );
            })}
            <rect x={x0} y={y} width={bw} height={bh} rx={5} className="fill-none stroke-ink-soft" strokeWidth={1.5} />
            <text x={x0 + 4} y={y + bh + 11} className="fill-ink-soft text-[11px]">
              1{unit}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
