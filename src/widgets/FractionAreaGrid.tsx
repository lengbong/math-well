"use client";
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, Toggle, WidgetFrame, clamp, gcd, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "분수 곱셈 넓이판",
  description: "가로와 세로를 분수만큼 칠해 겹친 칸을 세며, 분수의 곱셈이 왜 분자끼리·분모끼리 곱하는지 봐요.",
  strand: "number",
  lab: true,
};

/**
 * 가로 a/b, 세로 c/d인 직사각형의 넓이 = (a/b) × (c/d). 넓이 1인 정사각형 하나가 b × d칸으로 나뉜다.
 *
 * params
 * - a, b: 가로 분수(곱해지는 수). 기본 2, 3
 * - c, d: 세로 분수(곱하는 수). 기본 3, 4
 * - maxX, maxY: 가로·세로 최대 길이(정사각형 개수, 1~3). 기본 1, 1. 자연수·가분수를 다룰 때 늘린다
 * - maxDen: 분모 최댓값. 기본 10
 * - showCells: 칸 세기 도움(작은 칸 크기 표시)을 처음부터 켤지. 기본 true
 * - lock: true | ["a", "b", "c", "d"]
 *
 * onState: { a, b, c, d, num, den, simple: [분자, 분모] }  (num = a×c, den = b×d)
 */
type Params = {
  a?: number;
  b?: number;
  c?: number;
  d?: number;
  maxX?: number;
  maxY?: number;
  maxDen?: number;
  showCells?: boolean;
  lock?: boolean | string[];
};

export interface FractionAreaGridState {
  a: number;
  b: number;
  c: number;
  d: number;
  num: number;
  den: number;
  simple: [number, number];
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

export default function FractionAreaGrid({ params, onState }: WidgetProps<Params, FractionAreaGridState>) {
  const p = withDefaults(params, {
    a: 2,
    b: 3,
    c: 3,
    d: 4,
    maxX: 1,
    maxY: 1,
    maxDen: 10,
    showCells: true,
    lock: false as boolean | string[],
  });
  const maxX = clamp(Math.round(p.maxX), 1, 3);
  const maxY = clamp(Math.round(p.maxY), 1, 3);
  const maxDen = clamp(Math.round(p.maxDen), 2, 12);
  const [b, setBRaw] = useState(() => clamp(Math.round(p.b), 1, maxDen));
  const [a, setA] = useState(() => clamp(Math.round(p.a), 0, b * maxX));
  const [d, setDRaw] = useState(() => clamp(Math.round(p.d), 1, maxDen));
  const [c, setC] = useState(() => clamp(Math.round(p.c), 0, d * maxY));
  const [cells, setCells] = useState(p.showCells);
  const locked = (k: string) => isLocked(p.lock, k);

  const setB = (v: number) => {
    setBRaw(v);
    setA((x) => Math.min(x, v * maxX));
  };
  const setD = (v: number) => {
    setDRaw(v);
    setC((x) => Math.min(x, v * maxY));
  };

  const num = a * c;
  const den = b * d;
  const g = gcd(num, den) || 1;
  const simple: [number, number] = [num / g, den / g];
  useReportState(onState, { a, b, c, d, num, den, simple });

  const [ref, W] = useWidth<HTMLDivElement>();

  return (
    <WidgetFrame
      hint="가로와 세로를 바꿔 보세요. 진하게 겹친 칸이 곱이에요"
      readout={
        <>
          <Readout tone="number">
            <Tex>{`${frac(a, b)} \\times ${frac(c, d)} = ${frac(num, den)}`}</Tex>
            {g > 1 && num > 0 && (
              <>
                {" "}
                <Tex>{`= ${frac(simple[0], simple[1])}`}</Tex>
              </>
            )}
          </Readout>
          {cells && (
            <>
              <Readout label="넓이 1을 나눈 칸">
                {b} × {d} = {den}칸
              </Readout>
              <Readout label="진한 칸">
                {a} × {c} = {num}칸
              </Readout>
            </>
          )}
        </>
      }
      controls={
        <>
          <div className="flex flex-wrap gap-x-3 gap-y-2">
            {!locked("a") && <Stepper label={<span className="text-strand-number">가로 분자</span>} ariaLabel="가로 분자" value={a} onChange={setA} min={0} max={b * maxX} tone="number" />}
            {!locked("b") && <Stepper label={<span className="text-strand-number">가로 분모</span>} ariaLabel="가로 분모" value={b} onChange={setB} min={1} max={maxDen} tone="number" />}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-2">
            {!locked("c") && <Stepper label={<span className="text-strand-function">세로 분자</span>} ariaLabel="세로 분자" value={c} onChange={setC} min={0} max={d * maxY} tone="function" />}
            {!locked("d") && <Stepper label={<span className="text-strand-function">세로 분모</span>} ariaLabel="세로 분모" value={d} onChange={setD} min={1} max={maxDen} tone="function" />}
          </div>
          <Toggle label="칸 세기 보기" checked={cells} onChange={setCells} />
        </>
      }
    >
      <div ref={ref} className="w-full min-w-0">
        <Grid W={W} a={a} b={b} c={c} d={d} maxX={maxX} maxY={maxY} />
      </div>
    </WidgetFrame>
  );
}

function Grid({ W, a, b, c, d, maxX, maxY }: { W: number; a: number; b: number; c: number; d: number; maxX: number; maxY: number }) {
  const padL = 34;
  const padB = 30;
  const padT = 8;
  const availW = Math.max(120, W - padL - 10);
  const unit = Math.min(availW / maxX, 300 / maxY, 280);
  const gw = unit * maxX;
  const gh = unit * maxY;
  const H = padT + gh + padB;
  const off = Math.max(0, (W - (padL + gw + 10)) / 2); // 가운데 정렬
  const X = (x: number) => off + padL + x * unit;
  const Y = (y: number) => padT + gh - y * unit;
  const wFrac = a / b;
  const hFrac = c / d;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full select-none" role="img" aria-label={`가로 ${a}/${b}, 세로 ${c}/${d}인 직사각형`}>
      {/* 바탕: 넓이 1인 정사각형들 */}
      {Array.from({ length: maxX * maxY }, (_, k) => {
        const i = k % maxX;
        const jj = Math.floor(k / maxX);
        return <rect key={k} x={X(i)} y={Y(jj + 1)} width={unit} height={unit} className="fill-surface" />;
      })}
      {/* 가로 분수 띠, 세로 분수 띠 */}
      <rect x={X(0)} y={Y(maxY)} width={wFrac * unit} height={gh} className="fill-strand-number-soft" />
      <rect x={X(0)} y={Y(hFrac)} width={gw} height={hFrac * unit} className="fill-strand-function-soft" opacity={0.9} />
      {/* 겹친 곳 */}
      <rect x={X(0)} y={Y(hFrac)} width={wFrac * unit} height={hFrac * unit} className="fill-strand-algebra" opacity={0.75} />
      {/* 작은 칸 선 */}
      {Array.from({ length: b * maxX - 1 }, (_, k) => {
        const x = X((k + 1) / b);
        return <line key={`v${k}`} x1={x} x2={x} y1={Y(maxY)} y2={Y(0)} className="stroke-ink-faint" strokeWidth={1} opacity={0.6} />;
      })}
      {Array.from({ length: d * maxY - 1 }, (_, k) => {
        const y = Y((k + 1) / d);
        return <line key={`h${k}`} x1={X(0)} x2={X(maxX)} y1={y} y2={y} className="stroke-ink-faint" strokeWidth={1} opacity={0.6} />;
      })}
      {/* 겹친 곳 안의 칸 선(세기 쉽게 흰 선) */}
      {Array.from({ length: b * maxX - 1 }, (_, k) => (k + 1) / b)
        .filter((x) => x < wFrac - 1e-9)
        .map((x, k) => (
          <line key={`ov${k}`} x1={X(x)} x2={X(x)} y1={Y(hFrac)} y2={Y(0)} className="stroke-surface" strokeWidth={1.5} />
        ))}
      {Array.from({ length: d * maxY - 1 }, (_, k) => (k + 1) / d)
        .filter((y) => y < hFrac - 1e-9)
        .map((y, k) => (
          <line key={`oh${k}`} x1={X(0)} x2={X(wFrac)} y1={Y(y)} y2={Y(y)} className="stroke-surface" strokeWidth={1.5} />
        ))}
      {/* 넓이 1 정사각형 테두리 */}
      {Array.from({ length: maxX * maxY }, (_, k) => {
        const i = k % maxX;
        const jj = Math.floor(k / maxX);
        return <rect key={`u${k}`} x={X(i)} y={Y(jj + 1)} width={unit} height={unit} className="fill-none stroke-ink" strokeWidth={2} />;
      })}
      {/* 직사각형 테두리 */}
      {a > 0 && c > 0 && <rect x={X(0)} y={Y(hFrac)} width={wFrac * unit} height={hFrac * unit} className="fill-none stroke-strand-algebra" strokeWidth={3} />}
      {/* 축 글자 */}
      {Array.from({ length: maxX + 1 }, (_, i) => (
        <text key={`xl${i}`} x={X(i)} y={Y(0) + 14} textAnchor="middle" className="fill-ink-faint text-[11px]">
          {i}
        </text>
      ))}
      {Array.from({ length: maxY + 1 }, (_, i) => (
        <text key={`yl${i}`} x={off + padL - 6} y={Y(i) + 4} textAnchor="end" className="fill-ink-faint text-[11px]">
          {i}
        </text>
      ))}
      <text x={X(wFrac / 2)} y={Y(0) + 26} textAnchor="middle" className="fill-strand-number text-[12px] font-semibold">
        가로 {b === 1 ? a : `${a}/${b}`}
      </text>
      <text
        x={off + padL - 20}
        y={Y(hFrac / 2)}
        textAnchor="middle"
        className="fill-strand-function text-[12px] font-semibold"
        transform={`rotate(-90 ${off + padL - 20} ${Y(hFrac / 2)})`}
      >
        세로 {d === 1 ? c : `${c}/${d}`}
      </text>
    </svg>
  );
}
