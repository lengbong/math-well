"use client";
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, Toggle, WidgetFrame, clamp, gcd, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "분수로 덜어 내기",
  description: "나누는 분수만큼씩 몇 번 덜어 낼 수 있는지 세며, (분수)÷(분수)의 몫을 눈으로 봐요.",
  strand: "number",
  lab: true,
};

/**
 * (a/b) ÷ (c/d): a/b 안에 c/d가 몇 번 들어가는지. c/d 컵으로 몇 번 덜어 내는지 센다.
 *
 * params
 * - a, b: 나누어지는 수. 기본 3, 4
 * - c, d: 나누는 수. 기본 1, 8
 * - copies: 처음 덜어 낸 횟수. 기본 0
 * - maxDen: 분모 최댓값. 기본 12
 * - maxValue: 나누어지는 수의 최댓값(1~3). 기본 2
 * - common: "같은 크기 조각(통분) 보기"를 처음부터 켤지. 기본 false
 * - name, unit: 무엇을 덜어 내는지·단위. 기본 "물", "L"
 * - lock: true | ["a", "b", "c", "d", "copies", "common"]
 *
 * onState: { a, b, c, d, copies, exact, over, quotient: [분자, 분모](기약), lastPart: [분자, 분모] | null }
 *   exact = copies × c/d 가 a/b와 같음, over = 넘침
 *   lastPart = 한 번 넘쳤을 때 마지막 컵에 실제로 들어간 몫(컵의 몇 분의 몇)
 */
type Params = {
  a?: number;
  b?: number;
  c?: number;
  d?: number;
  copies?: number;
  maxDen?: number;
  maxValue?: number;
  common?: boolean;
  name?: string;
  unit?: string;
  lock?: boolean | string[];
};

export interface FractionMeasurerState {
  a: number;
  b: number;
  c: number;
  d: number;
  copies: number;
  exact: boolean;
  over: boolean;
  quotient: [number, number];
  lastPart: [number, number] | null;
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

const frac = (n: number, d: number) => (d === 1 || n === 0 ? `${n}` : `\\frac{${n}}{${d}}`);
const simp = (n: number, d: number): [number, number] => {
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
};
const lcm = (x: number, y: number) => (x * y) / (gcd(x, y) || 1);

export default function FractionMeasurer({ params, onState }: WidgetProps<Params, FractionMeasurerState>) {
  const p = withDefaults(params, {
    a: 3,
    b: 4,
    c: 1,
    d: 8,
    copies: 0,
    maxDen: 12,
    maxValue: 2,
    common: false,
    name: "물",
    unit: "L",
    lock: false as boolean | string[],
  });
  const maxDen = clamp(Math.round(p.maxDen), 2, 12);
  const maxValue = clamp(Math.round(p.maxValue), 1, 3);
  const locked = (k: string) => isLocked(p.lock, k);
  const [b, setBRaw] = useState(() => clamp(Math.round(p.b), 1, maxDen));
  const [a, setARaw] = useState(() => clamp(Math.round(p.a), 1, b * maxValue));
  const [d, setDRaw] = useState(() => clamp(Math.round(p.d), 1, maxDen));
  const [c, setCRaw] = useState(() => clamp(Math.round(p.c), 1, d * maxValue));
  const [showCommon, setShowCommon] = useState(p.common);

  // 수직선 길이: 나누어지는 수 + 한 컵이 넘칠 자리
  const D = a / b;
  const v = c / d;
  const [copiesRaw, setCopies] = useState(() => clamp(Math.round(p.copies), 0, 40));
  // 횟수가 잠겨 있으면 그 횟수만큼의 컵이 다 보이도록 늘린다
  const L = Math.min(6, Math.max(1, Math.ceil(D + v - 1e-9), locked("copies") ? Math.ceil(copiesRaw * v - 1e-9) : 0));
  const maxCopies = Math.max(1, Math.min(40, Math.floor(L / v + 1e-9)));
  const copies = Math.min(copiesRaw, maxCopies);

  const setB = (x: number) => {
    setBRaw(x);
    setARaw((y) => Math.min(y, x * maxValue));
  };
  const setD = (x: number) => {
    setDRaw(x);
    setCRaw((y) => Math.min(y, x * maxValue));
  };

  // 정수 비교: copies × c/d 와 a/b  →  copies·c·b 와 a·d
  const lhs = copies * c * b;
  const rhs = a * d;
  const exact = lhs === rhs;
  const over = lhs > rhs;
  const quotient = simp(a * d, b * c);
  // 한 번 넘쳤을 때: 마지막 컵에 들어간 양 = (a/b − (copies−1)c/d) ÷ (c/d) = (a·d − (copies−1)·b·c) / (b·c)
  const overOnce = over && (copies - 1) * c * b < rhs;
  const lastPart = overOnce ? simp(a * d - (copies - 1) * b * c, b * c) : null;

  useReportState(onState, { a, b, c, d, copies, exact, over, quotient, lastPart });

  const [ref, W] = useWidth<HTMLDivElement>();
  const Lc = lcm(b, d);

  return (
    <WidgetFrame
      hint={locked("copies") ? undefined : `${d === 1 ? c : `${c}/${d}`}${p.unit} 컵으로 몇 번 덜어 낼 수 있을까요?`}
      readout={
        <>
          <Readout label={`${copies}번 덜어 냄`} tone="function">
            <Tex>{`${frac(c, d)} \\times ${copies} = ${frac(copies * c, d)}`}</Tex>
          </Readout>
          {exact ? (
            <Readout tone="good" emphasis>
              딱 맞아요! <Tex>{`${frac(a, b)} \\div ${frac(c, d)} = ${copies}`}</Tex>
            </Readout>
          ) : overOnce && lastPart ? (
            <Readout tone="gold" emphasis>
              넘쳤어요. 마지막 컵은 <Tex>{frac(lastPart[0], lastPart[1])}</Tex>만 찼어요
            </Readout>
          ) : over ? (
            <Readout tone="bad" emphasis>
              {locked("copies") ? "컵이 너무 커요" : "너무 많이 덜어 냈어요"}
            </Readout>
          ) : locked("copies") ? (
            <Readout tone="bad" emphasis>
              {copies}번으로는 모자라요. 컵이 너무 작아요
            </Readout>
          ) : (
            <Readout>
              아직 <Tex>{frac(a, b)}</Tex>
              {p.unit}보다 적어요
            </Readout>
          )}
          {showCommon && (
            <Readout label={`같은 크기 조각(1/${Lc})으로`} tone="number">
              {a * (Lc / b)}조각 안에 {c * (Lc / d)}조각이 몇 번?
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!locked("copies") && (
            <Stepper label="덜어 낸 횟수" value={copies} onChange={setCopies} min={0} max={maxCopies} unit="번" tone="function" />
          )}
          {!locked("common") && <Toggle label="같은 크기 조각으로 보기" checked={showCommon} onChange={setShowCommon} tone="number" />}
          {(!locked("a") || !locked("b")) && (
            <div className="flex flex-wrap gap-x-3 gap-y-2">
              {!locked("a") && <Stepper label={<span className="text-strand-number">나누어지는 수 분자</span>} ariaLabel="나누어지는 수 분자" value={a} onChange={setARaw} min={1} max={b * maxValue} tone="number" />}
              {!locked("b") && <Stepper label={<span className="text-strand-number">나누어지는 수 분모</span>} ariaLabel="나누어지는 수 분모" value={b} onChange={setB} min={1} max={maxDen} tone="number" />}
            </div>
          )}
          {(!locked("c") || !locked("d")) && (
            <div className="flex flex-wrap gap-x-3 gap-y-2">
              {!locked("c") && <Stepper label={<span className="text-strand-function">나누는 수 분자</span>} ariaLabel="나누는 수 분자" value={c} onChange={setCRaw} min={1} max={d * maxValue} tone="function" />}
              {!locked("d") && <Stepper label={<span className="text-strand-function">나누는 수 분모</span>} ariaLabel="나누는 수 분모" value={d} onChange={setD} min={1} max={maxDen} tone="function" />}
            </div>
          )}
        </>
      }
    >
      <div ref={ref} className="w-full min-w-0">
        <Line W={W} L={L} a={a} b={b} c={c} d={d} copies={copies} common={showCommon ? Lc : 0} name={p.name} unit={p.unit} />
      </div>
    </WidgetFrame>
  );
}

function Line({ W, L, a, b, c, d, copies, common, name, unit }: { W: number; L: number; a: number; b: number; c: number; d: number; copies: number; common: number; name: string; unit: string }) {
  const x0 = 14;
  const lw = W - 28;
  const X = (t: number) => x0 + (t / L) * lw;
  const D = a / b;
  const v = c / d;
  const cupY = 22;
  const cupH = 26;
  const barY = 62;
  const barH = 28;
  const axisY = barY + barH + 8;
  const H = axisY + 30;
  const eps = 1e-9;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full select-none" role="img" aria-label={`${name} ${a}/${b}${unit}에서 ${c}/${d}${unit}씩 ${copies}번 덜어 냄`}>
      <text x={x0} y={14} className="fill-ink-soft text-[11px]">
        {d === 1 ? c : `${c}/${d}`}
        {unit} 컵{copies === 0 ? " 하나의 크기" : ""}
      </text>
      {/* 아직 한 번도 안 덜었을 때: 컵 하나의 크기를 흐리게 보여 준다 */}
      {copies === 0 && (
        <g opacity={0.55}>
          <rect x={X(0) + 1} y={cupY} width={Math.max(0, X(v) - X(0) - 2)} height={cupH} rx={4} className="fill-strand-function-soft stroke-strand-function" strokeWidth={1.5} strokeDasharray="4 3" />
        </g>
      )}
      {/* 덜어 낸 컵들 */}
      {Array.from({ length: copies }, (_, i) => {
        const s = i * v;
        const e = (i + 1) * v;
        const inEnd = Math.min(e, D);
        const xs = X(s);
        const wIn = s < D - eps ? X(inEnd) - xs : 0;
        const wOut = e > D + eps ? X(e) - X(Math.max(s, D)) : 0;
        const label = X(e) - xs > 16;
        return (
          <g key={i}>
            {wIn > 0 && <rect x={xs + 1} y={cupY} width={Math.max(0, wIn - 2)} height={cupH} rx={4} className={i % 2 ? "fill-strand-function" : "fill-strand-function-soft"} />}
            {wIn > 0 && <rect x={xs + 1} y={cupY} width={Math.max(0, wIn - 2)} height={cupH} rx={4} className="fill-none stroke-strand-function" strokeWidth={1.5} />}
            {wOut > 0 && (
              <rect x={X(Math.max(s, D)) + 1} y={cupY} width={Math.max(0, wOut - 2)} height={cupH} rx={4} className="fill-none stroke-bad" strokeWidth={1.5} strokeDasharray="4 3" />
            )}
            {label && (
              <text x={(xs + X(e)) / 2} y={cupY + cupH / 2 + 4} textAnchor="middle" className={i % 2 && wIn > 0 && e <= D + eps ? "fill-surface text-[11px] font-semibold" : "fill-ink text-[11px] font-semibold"}>
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
      {/* 나누어지는 양 */}
      <rect x={X(0)} y={barY} width={X(L) - X(0)} height={barH} rx={4} className="fill-sunken" />
      <rect x={X(0)} y={barY} width={X(D) - X(0)} height={barH} rx={4} className="fill-strand-number" opacity={0.8} />
      <text x={X(D / 2)} y={barY + barH / 2 + 4} textAnchor="middle" className="fill-surface text-[12px] font-semibold">
        {name} {b === 1 ? a : `${a}/${b}`}
        {unit}
      </text>
      {/* 같은 크기 조각 선 */}
      {common > 0 &&
        Array.from({ length: common * L - 1 }, (_, k) => {
          const x = X((k + 1) / common);
          return <line key={k} x1={x} x2={x} y1={cupY - 4} y2={barY + barH} className="stroke-ink-faint" strokeWidth={1} strokeDasharray="2 3" />;
        })}
      {/* 축 */}
      <line x1={X(0)} x2={X(L)} y1={axisY} y2={axisY} className="stroke-ink-soft" strokeWidth={1.5} />
      {Array.from({ length: L * d + 1 }, (_, k) => {
        const x = X(k / d);
        const whole = k % d === 0;
        return <line key={k} x1={x} x2={x} y1={axisY - (whole ? 6 : 3)} y2={axisY + (whole ? 6 : 3)} className="stroke-ink-soft" strokeWidth={whole ? 1.5 : 1} />;
      })}
      {Array.from({ length: L + 1 }, (_, i) => (
        <text key={i} x={X(i)} y={axisY + 20} textAnchor="middle" className="fill-ink-soft text-[12px]">
          {i}
        </text>
      ))}
    </svg>
  );
}
