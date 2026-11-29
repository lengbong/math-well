"use client";
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stepper, Tex, WidgetFrame, clamp, gcd, isLocked, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "케이크 두 번 자르기",
  description: "남은 케이크(주황)를 다시 똑같이 잘라 그중 몇 층(보라)을 먹어요. '~의 몇 분의 몇'이 왜 분자끼리·분모끼리 곱하는지 봐요.",
  strand: "number",
  lab: true,
};

/**
 * '(a/b)의 (c/d)' = 케이크 한 판을 세로로 b조각 내어 a조각(주황)이 남고,
 * 남은 주황 부분만 가로로 d층으로 다시 잘라 c층(보라)을 먹는다.
 * ③에서 가로 선을 판 전체로 늘리면 한 판이 b × d칸, 보라가 a × c칸이 된다.
 *
 * params
 * - a, b: 처음 분수(남은 양). 기본 3, 4
 * - c, d: 남은 것 가운데 먹은 양. 기본 2, 3
 * - stage: 처음 보이는 단계 1 | 2 | 3. 기본 1
 * - maxDen: 분모 최댓값(2~10). 기본 8
 * - lock: true | ["a", "b", "c", "d", "stage"]
 *
 * onState: { a, b, c, d, stage, num, den, simple }  (num = a×c, den = b×d, simple = 기약분수)
 */
type Params = { a?: number; b?: number; c?: number; d?: number; stage?: number; maxDen?: number; lock?: boolean | string[] };

export interface E6BasicNumCakeCutterState {
  a: number;
  b: number;
  c: number;
  d: number;
  stage: 1 | 2 | 3;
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
/** 그림 글자용 분수(분모가 1이면 자연수로) */
const plain = (n: number, d: number) => (d === 1 ? `${n}` : `${n}/${d}`);
const STAGES = [
  { value: 1 as const, label: "① 남은 케이크" },
  { value: 2 as const, label: "② 그중 또 자르기" },
  { value: 3 as const, label: "③ 한 판을 칸으로" },
];

export default function E6BasicNumCakeCutter({ params, onState }: WidgetProps<Params, E6BasicNumCakeCutterState>) {
  const p = withDefaults(params, { a: 3, b: 4, c: 2, d: 3, stage: 1, maxDen: 8, lock: false as boolean | string[] });
  const maxDen = clamp(Math.round(p.maxDen), 2, 10);
  const [b, setBRaw] = useState(() => clamp(Math.round(p.b), 1, maxDen));
  const [a, setA] = useState(() => clamp(Math.round(p.a), 0, b));
  const [d, setDRaw] = useState(() => clamp(Math.round(p.d), 1, maxDen));
  const [c, setC] = useState(() => clamp(Math.round(p.c), 0, d));
  const [stage, setStage] = useState<1 | 2 | 3>(() => clamp(Math.round(p.stage), 1, 3) as 1 | 2 | 3);
  const locked = (k: string) => isLocked(p.lock, k);

  const setB = (v: number) => {
    setBRaw(v);
    setA((x) => Math.min(x, v));
  };
  const setD = (v: number) => {
    setDRaw(v);
    setC((x) => Math.min(x, v));
  };

  const num = a * c;
  const den = b * d;
  const g = gcd(num, den) || 1;
  const simple: [number, number] = [num / g, den / g];
  useReportState(onState, { a, b, c, d, stage, num, den, simple });

  const [ref, W] = useWidth<HTMLDivElement>();

  const readout =
    stage === 1 ? (
      <Readout tone="number" emphasis>
        남은 케이크: 한 판의 <Tex>{frac(a, b)}</Tex>
      </Readout>
    ) : stage === 2 ? (
      <>
        <Readout tone="number">
          남은 것 <Tex>{frac(a, b)}</Tex>
        </Readout>
        <Readout tone="algebra" emphasis>
          먹은 것: 남은 것의 <Tex>{frac(c, d)}</Tex>
        </Readout>
      </>
    ) : (
      <>
        <Readout label="한 판을 나눈 칸">
          {b} × {d} = {den}칸
        </Readout>
        <Readout label="보라 칸" tone="algebra">
          {a} × {c} = {num}칸
        </Readout>
        <Readout tone="algebra" emphasis>
          <Tex>{`${frac(a, b)} \\times ${frac(c, d)} = ${frac(num, den)}${g > 1 && num > 0 ? ` = ${frac(simple[0], simple[1])}` : ""}`}</Tex>
        </Readout>
      </>
    );

  return (
    <WidgetFrame
      hint="①→②→③ 차례로 눌러 보세요. 조각 수를 바꿔도 돼요"
      readout={readout}
      controls={
        <>
          {!locked("stage") && <Segmented label="자르는 단계" options={STAGES} value={stage} onChange={setStage} />}
          <div className="flex flex-wrap gap-x-3 gap-y-2">
            {!locked("a") && (
              <Stepper label={<span className="text-strand-number">남은 조각</span>} ariaLabel="남은 조각" value={a} onChange={setA} min={0} max={b} tone="number" />
            )}
            {!locked("b") && (
              <Stepper label={<span className="text-strand-number">한 판을 자른 조각</span>} ariaLabel="한 판을 자른 조각" value={b} onChange={setB} min={1} max={maxDen} tone="number" />
            )}
          </div>
          {stage >= 2 && (
            <div className="flex flex-wrap gap-x-3 gap-y-2">
              {!locked("c") && (
                <Stepper label={<span className="text-strand-algebra">먹은 층</span>} ariaLabel="먹은 층" value={c} onChange={setC} min={0} max={d} tone="algebra" />
              )}
              {!locked("d") && (
                <Stepper label={<span className="text-strand-algebra">남은 것을 나눈 층</span>} ariaLabel="남은 것을 나눈 층" value={d} onChange={setD} min={1} max={maxDen} tone="algebra" />
              )}
            </div>
          )}
        </>
      }
    >
      <div ref={ref} className="w-full min-w-0">
        <Cake W={W} a={a} b={b} c={c} d={d} stage={stage} />
      </div>
    </WidgetFrame>
  );
}

function Cake({ W, a, b, c, d, stage }: { W: number; a: number; b: number; c: number; d: number; stage: 1 | 2 | 3 }) {
  const padT = 26;
  const padB = 10;
  const side = Math.max(140, Math.min(W - 70, 280));
  const x0 = Math.max(8, (W - side) / 2);
  const y0 = padT;
  const H = padT + side + padB;
  const strip = side / b;
  const keepW = a * strip; // 남은(주황) 너비
  const layer = side / d;
  const eatH = c * layer; // 먹은(보라) 높이, 아래에서부터
  const label =
    stage === 1
      ? `케이크 한 판을 ${b}조각으로 잘라 ${a}조각이 남음`
      : stage === 2
        ? `남은 ${josa(plain(a, b), "을/를")} ${d}층으로 잘라 ${c}층을 먹음`
        : `한 판이 ${b * d}칸, 먹은 칸 ${a * c}칸`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full select-none" role="img" aria-label={label}>
      {/* 판 전체(이미 먹고 없는 부분은 흐리게) */}
      <rect x={x0} y={y0} width={side} height={side} rx={6} className="fill-sunken" />
      {/* 남은 케이크: 주황 */}
      {a > 0 && <rect x={x0} y={y0} width={keepW} height={side} className={stage === 1 ? "fill-strand-number" : "fill-strand-number-soft"} opacity={stage === 1 ? 0.85 : 1} />}
      {/* 먹은 부분: 남은 것의 아래 c층, 보라 */}
      {stage >= 2 && a > 0 && c > 0 && <rect x={x0} y={y0 + side - eatH} width={keepW} height={eatH} className="fill-strand-algebra" opacity={0.8} />}
      {/* 세로 자른 선 */}
      {Array.from({ length: b - 1 }, (_, k) => (
        <line key={`v${k}`} x1={x0 + (k + 1) * strip} x2={x0 + (k + 1) * strip} y1={y0} y2={y0 + side} className="stroke-surface" strokeWidth={2.5} />
      ))}
      {/* 가로 자른 선: ②에서는 남은 부분에만, ③에서는 판 전체로 */}
      {stage >= 2 &&
        Array.from({ length: d - 1 }, (_, k) => {
          const y = y0 + (k + 1) * layer;
          return (
            <g key={`h${k}`}>
              {a > 0 && <line x1={x0} x2={x0 + keepW} y1={y} y2={y} className="stroke-surface" strokeWidth={2.5} />}
              {stage === 3 && a < b && (
                <line x1={x0 + keepW} x2={x0 + side} y1={y} y2={y} className="stroke-ink-faint" strokeWidth={1.5} strokeDasharray="5 4" />
              )}
            </g>
          );
        })}
      {/* 판 테두리 */}
      <rect x={x0} y={y0} width={side} height={side} rx={6} className="fill-none stroke-ink" strokeWidth={2} />
      {/* 남은 부분 테두리 */}
      {a > 0 && <rect x={x0} y={y0} width={keepW} height={side} className="fill-none stroke-strand-number" strokeWidth={3} />}
      {/* 이름표 */}
      {a > 0 && (
        <text x={x0 + keepW / 2} y={y0 - 8} textAnchor="middle" className="fill-strand-number text-[12px] font-semibold">
          남은 {plain(a, b)}
        </text>
      )}
      {a < b && stage === 1 && (
        <text x={x0 + keepW + (side - keepW) / 2} y={y0 + side / 2 + 4} textAnchor="middle" className="fill-ink-faint text-[11px]">
          이미 먹음
        </text>
      )}
      {stage >= 2 && a > 0 && c > 0 && (
        <text
          x={x0 + keepW / 2}
          y={y0 + side - eatH / 2 + 4}
          textAnchor="middle"
          className="fill-surface stroke-strand-algebra text-[12px] font-semibold"
          style={{ paintOrder: "stroke" }}
          strokeWidth={3}
        >
          먹은 {plain(c, d)}
        </text>
      )}
    </svg>
  );
}
