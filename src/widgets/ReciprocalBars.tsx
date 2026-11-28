"use client";
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, clamp, gcd, isLocked, useReportState, withDefaults, josa } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "한 통 가득 구하기",
  description: "통의 c/d를 채운 양에서 한 칸, 그리고 한 통 가득의 양을 차례로 구하며 ÷(c/d) = ×(d/c)를 봐요.",
  strand: "number",
  lab: true,
};

/**
 * (a/b) ÷ (c/d): 통의 c/d를 채운 양이 a/b일 때, 통 하나(1)를 가득 채우는 양.
 *   ① c칸 = a/b  ② 1칸 = a/b ÷ c  ③ d칸(가득) = a/b ÷ c × d = a/b × d/c
 *
 * params
 * - a, b: 채운 양. 기본 3, 4
 * - c, d: 통에서 채운 부분(c ≤ d). 기본 2, 5
 * - stage: 처음 단계 0|1|2. 기본 0
 * - maxDen: 분모 최댓값. 기본 10
 * - name, unit, container: 기본 "설탕", "kg", "통"
 * - lock: true | ["a", "b", "c", "d", "stage"]
 *
 * onState: { a, b, c, d, stage, perPart: [분자, 분모], perOne: [분자, 분모] } (기약분수)
 */
type Params = {
  a?: number;
  b?: number;
  c?: number;
  d?: number;
  stage?: number;
  maxDen?: number;
  name?: string;
  unit?: string;
  container?: string;
  lock?: boolean | string[];
};

export interface ReciprocalBarsState {
  a: number;
  b: number;
  c: number;
  d: number;
  stage: number;
  perPart: [number, number];
  perOne: [number, number];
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

const frac = (n: number | string, d: number | string) => (d === 1 ? `${n}` : `\\frac{${n}}{${d}}`);
const simp = (n: number, d: number): [number, number] => {
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
};

export default function ReciprocalBars({ params, onState }: WidgetProps<Params, ReciprocalBarsState>) {
  const p = withDefaults(params, {
    a: 3,
    b: 4,
    c: 2,
    d: 5,
    stage: 0,
    maxDen: 10,
    name: "설탕",
    unit: "kg",
    container: "통",
    lock: false as boolean | string[],
  });
  const maxDen = clamp(Math.round(p.maxDen), 2, 12);
  const [a, setA] = useState(() => clamp(Math.round(p.a), 1, 20));
  const [b, setB] = useState(() => clamp(Math.round(p.b), 1, maxDen));
  const [d, setDRaw] = useState(() => clamp(Math.round(p.d), 1, maxDen));
  const [c, setC] = useState(() => clamp(Math.round(p.c), 1, d));
  const [stage, setStage] = useState(() => clamp(Math.round(p.stage), 0, 2));
  const locked = (k: string) => isLocked(p.lock, k);
  const setD = (v: number) => {
    setDRaw(v);
    setC((x) => Math.min(x, v));
  };

  const perPart = simp(a, b * c);
  const perOne = simp(a * d, b * c);
  useReportState(onState, { a, b, c, d, stage, perPart, perOne });

  const [ref, W] = useWidth<HTMLDivElement>();
  const ab = frac(a, b);
  const C = `\\,\\text{${p.container}}`;
  // 단계별 식 조각: 칩 하나에 너무 긴 수식이 들어가면 좁은 화면에서 넘치므로 나눠 보여 준다
  const parts: string[] =
    stage === 0
      ? [`${frac(c, d)}${C} = ${ab}`]
      : stage === 1
        ? [
            `${frac(1, d)}${C} = ${ab} \\div ${c}`,
            `= ${frac(a, `${b} \\times ${c}`)}`,
            ...(perPart[0] !== a || perPart[1] !== b * c ? [`= ${frac(perPart[0], perPart[1])}`] : []),
          ]
        : [`1${C} = ${ab} \\div ${c} \\times ${d}`, `= ${ab} \\times ${frac(d, c)}`, `= ${frac(perOne[0], perOne[1])}`];

  return (
    <WidgetFrame
      hint={locked("stage") ? undefined : "단계를 하나씩 눌러 보세요"}
      readout={
        <>
          {parts.map((t, i) => {
            const last = i === parts.length - 1;
            return (
              <Readout key={i} tone={stage === 2 && last ? "good" : "number"} emphasis={stage === 2 && last}>
                <Tex>{t}</Tex>
                {stage > 0 && last && <span className="ml-0.5 text-xs font-normal">{p.unit}</span>}
              </Readout>
            );
          })}
        </>
      }
      controls={
        <>
          {!locked("stage") && (
            <div className="flex w-full min-w-0 flex-col gap-1">
              <span className="text-sm text-ink-soft">단계</span>
              <div role="group" aria-label="단계" className="flex flex-wrap gap-2">
                {[`① ${c}칸에 ${a}/${b}`, "② 1칸에는?", `③ ${d}칸 가득이면?`].map((label, i) => (
                  <KitButton key={i} variant={stage === i ? "primary" : "secondary"} tone="number" aria-pressed={stage === i} onClick={() => setStage(i)}>
                    {label}
                  </KitButton>
                ))}
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-x-3 gap-y-2">
            {!locked("a") && <Stepper label={<span className="text-strand-number">양의 분자</span>} ariaLabel="양의 분자" value={a} onChange={setA} min={1} max={20} tone="number" />}
            {!locked("b") && <Stepper label={<span className="text-strand-number">양의 분모</span>} ariaLabel="양의 분모" value={b} onChange={setB} min={1} max={maxDen} tone="number" />}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-2">
            {!locked("c") && <Stepper label={<span className="text-strand-algebra">채운 칸 수</span>} ariaLabel="채운 칸 수" value={c} onChange={setC} min={1} max={d} tone="algebra" />}
            {!locked("d") && <Stepper label={<span className="text-strand-algebra">{p.container} 칸 수</span>} ariaLabel={`${p.container} 칸 수`} value={d} onChange={setD} min={1} max={maxDen} tone="algebra" />}
          </div>
        </>
      }
    >
      <div ref={ref} className="w-full min-w-0">
        <Container W={W} a={a} b={b} c={c} d={d} stage={stage} perPart={perPart} perOne={perOne} name={p.name} unit={p.unit} container={p.container} />
      </div>
    </WidgetFrame>
  );
}

const NUM = { fill: "fill-strand-number", stroke: "stroke-strand-number" };
const ALG = { fill: "fill-strand-algebra", stroke: "stroke-strand-algebra" };

function Container({
  W,
  a,
  b,
  c,
  d,
  stage,
  perPart,
  perOne,
  name,
  unit,
  container,
}: {
  W: number;
  a: number;
  b: number;
  c: number;
  d: number;
  stage: number;
  perPart: [number, number];
  perOne: [number, number];
  name: string;
  unit: string;
  container: string;
}) {
  const x0 = 10;
  const bw = W - 20;
  const top = 46;
  const bh = 54;
  const cw = bw / d;
  const H = top + bh + 52;
  const X = (i: number) => x0 + i * cw;
  const fracTxt = (n: number, dd: number) => (dd === 1 ? `${n}` : `${n}/${dd}`);

  // 위쪽 괄호: 무엇의 양인지
  const brace = (from: number, to: number, y: number, text: string, cls: { fill: string; stroke: string }, down = false) => {
    const xa = X(from) + 2;
    const xb = X(to) - 2;
    const dy = down ? -6 : 6;
    return (
      <g>
        <path d={`M${xa} ${y + dy} L${xa} ${y} L${xb} ${y} L${xb} ${y + dy}`} className={`fill-none ${cls.stroke}`} strokeWidth={2} />
        <text x={Math.min(Math.max((xa + xb) / 2, 50), W - 50)} y={down ? y + 16 : y - 6} textAnchor="middle" className={`${cls.fill} text-[12px] font-semibold`}>
          {text}
        </text>
      </g>
    );
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full select-none" role="img" aria-label={`${josa(container, "을/를")} ${d}칸으로 나누어 ${c}칸에 ${name} ${a}/${b}${unit}`}>
      {/* 통 */}
      <rect x={x0} y={top} width={bw} height={bh} rx={6} className="fill-sunken" />
      {Array.from({ length: d }, (_, i) => {
        const filled = i < c;
        const hl = stage === 1 ? i === 0 : stage === 2;
        return (
          <g key={i}>
            {filled && <rect x={X(i)} y={top} width={cw} height={bh} className="fill-strand-number" opacity={0.75} />}
            {!filled && stage === 2 && <rect x={X(i)} y={top} width={cw} height={bh} className="fill-strand-number-soft" />}
            {hl && <rect x={X(i) + 2} y={top + 2} width={cw - 4} height={bh - 4} rx={4} className="fill-none stroke-strand-algebra" strokeWidth={2.5} strokeDasharray={filled ? undefined : "5 3"} />}
            {stage >= 1 && cw > 40 && (
              <text x={X(i) + cw / 2} y={top + bh / 2 + 4} textAnchor="middle" className={filled ? "fill-surface text-[11px] font-semibold" : "fill-strand-number text-[11px] font-semibold"}>
                {fracTxt(perPart[0], perPart[1])}
              </text>
            )}
          </g>
        );
      })}
      {Array.from({ length: d - 1 }, (_, i) => (
        <line key={i} x1={X(i + 1)} x2={X(i + 1)} y1={top} y2={top + bh} className="stroke-surface" strokeWidth={2} />
      ))}
      <rect x={x0} y={top} width={bw} height={bh} rx={6} className="fill-none stroke-ink-soft" strokeWidth={2} />
      {/* 위: 채운 부분 = a/b */}
      {brace(0, c, top - 8, `${c}칸 = ${name} ${fracTxt(a, b)}${unit}`, NUM)}
      {/* 아래: 단계별 */}
      {stage === 1 && brace(0, 1, top + bh + 10, `1칸 = ${fracTxt(perPart[0], perPart[1])}${unit}`, ALG, true)}
      {stage === 2 && brace(0, d, top + bh + 10, `${d}칸(한 ${container}) = ${fracTxt(perOne[0], perOne[1])}${unit}`, ALG, true)}
    </svg>
  );
}
