"use client";
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, WidgetFrame, clamp, gcd, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "분수 막대 다시 자르기",
  description: "칠한 양은 그대로 두고 막대를 자르는 조각 수(분모)만 바꿔, 크기가 같은 분수·약분·통분을 봐요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - fractions: [[분자, 분모], …] 막대 1~2개. 기본 [[2, 3]]. 진분수 또는 1.
 * - dens: 처음 분모(막대마다). 기본 각 분수의 분모
 * - maxDen: 분모 최댓값. 기본 24
 * - lock: true | ["0", "1"] (막대 번호)
 *
 * onState: { bars: [{ num, den, exact, lowest }], sameDen, common, compare }
 *   num: 칠한 부분이 조각에 딱 맞으면 그 조각 수, 아니면 null
 *   exact: 딱 맞는지 / lowest: 기약분수인지(딱 맞고 분모가 가장 작을 때)
 *   sameDen: 두 막대의 분모가 같은지 / common: 분모가 같고 둘 다 딱 맞는지(통분 완료)
 *   compare: common일 때 첫째와 둘째의 크기 비교 "<" | "=" | ">", 아니면 null
 */
type Params = { fractions?: number[][]; dens?: number[]; maxDen?: number; lock?: boolean | string[] };

export interface FractionBarState {
  num: number | null;
  den: number;
  exact: boolean;
  lowest: boolean;
}
export interface FractionRefinerState {
  bars: FractionBarState[];
  sameDen: boolean;
  common: boolean;
  compare: "<" | "=" | ">" | null;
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

const TONES = [
  { fill: "fill-strand-number", soft: "fill-strand-number-soft", text: "text-strand-number", tone: "number" as const },
  { fill: "fill-strand-function", soft: "fill-strand-function-soft", text: "text-strand-function", tone: "function" as const },
];

export default function FractionRefiner({ params, onState }: WidgetProps<Params, FractionRefinerState>) {
  const p = withDefaults(params, {
    fractions: [[2, 3]] as number[][],
    dens: undefined as number[] | undefined,
    maxDen: 24,
    lock: false as boolean | string[],
  });
  const maxDen = clamp(Math.round(p.maxDen), 2, 48);
  const given = p.fractions.slice(0, 2).map(([a, b]) => {
    const den = clamp(Math.round(b ?? 1), 1, maxDen);
    const num = clamp(Math.round(a ?? 0), 0, den);
    return [num, den] as const;
  });
  const base = given.map(([a, b]) => {
    const g = gcd(a, b) || 1;
    return [a / g, b / g] as const; // 기약분수
  });
  const [dens, setDens] = useState<number[]>(() =>
    given.map(([, b], i) => clamp(Math.round(p.dens?.[i] ?? b), 1, maxDen)),
  );

  const bars: FractionBarState[] = base.map(([pn, pd], i) => {
    const den = dens[i];
    const exact = den % pd === 0;
    return { num: exact ? (den / pd) * pn : null, den, exact, lowest: exact && den === pd };
  });
  const sameDen = bars.length === 2 && bars[0].den === bars[1].den;
  const common = sameDen && bars.every((b) => b.exact);
  const compare: FractionRefinerState["compare"] = common
    ? bars[0].num! < bars[1].num!
      ? "<"
      : bars[0].num! > bars[1].num!
        ? ">"
        : "="
    : null;

  useReportState(onState, { bars, sameDen, common, compare });

  const [ref, W] = useWidth<HTMLDivElement>();
  const locked = (i: number) => isLocked(p.lock, String(i));

  /** 처음 분수에서 분모·분자에 무엇을 했는지 */
  const relation = (i: number) => {
    const b0 = given[i][1];
    const d = bars[i].den;
    if (!bars[i].exact || d === b0) return null;
    if (d % b0 === 0) return `\\times ${d / b0}`;
    if (b0 % d === 0) return `\\div ${b0 / d}`;
    return null;
  };

  return (
    <WidgetFrame
      hint="칠한 양은 그대로예요. 조각 수만 바꿔 보세요"
      readout={
        <>
          {bars.map((b, i) => {
            const rel = relation(i);
            const [a0, b0] = given[i];
            return (
              <Readout key={i} tone={b.exact ? TONES[i].tone : "bad"} emphasis={!b.exact}>
                {b.exact ? (
                  <>
                    <Tex>{b.den === b0 ? `\\frac{${a0}}{${b0}}` : `\\frac{${a0}}{${b0}} = \\frac{${b.num}}{${b.den}}`}</Tex>
                    {rel && <span className="ml-1 text-xs font-normal text-ink-soft">(분모·분자 <Tex>{rel}</Tex>)</span>}
                    {b.lowest && b.den !== b0 && <span className="ml-1 text-xs font-normal text-good">기약분수</span>}
                  </>
                ) : (
                  <>{b.den}조각으로는 칠한 부분이 딱 맞지 않아요</>
                )}
              </Readout>
            );
          })}
          {bars.length === 2 &&
            (common ? (
              <Readout tone="good" emphasis>
                분모가 같아요 → <Tex>{`\\frac{${bars[0].num}}{${bars[0].den}} ${compare} \\frac{${bars[1].num}}{${bars[1].den}}`}</Tex>
              </Readout>
            ) : (
              <Readout>조각 크기가 달라서 바로 견주기 어려워요</Readout>
            ))}
        </>
      }
      controls={bars.map(
        (b, i) =>
          !locked(i) && (
            <Stepper
              key={i}
              label={<span className={TONES[i].text}>{bars.length === 2 ? `${i === 0 ? "위" : "아래"} 막대 조각 수` : "조각 수(분모)"}</span>}
              ariaLabel={`${i + 1}번 막대 조각 수`}
              value={b.den}
              onChange={(v) => setDens((ds) => ds.map((x, k) => (k === i ? v : x)))}
              min={1}
              max={maxDen}
              tone={TONES[i].tone}
            />
          ),
      )}
    >
      <div ref={ref} className="w-full min-w-0">
        {base.map(([pn, pd], i) => (
          <Bar key={i} W={W} value={pn / pd} den={bars[i].den} exact={bars[i].exact} t={TONES[i]} />
        ))}
      </div>
    </WidgetFrame>
  );
}

function Bar({ W, value, den, exact, t }: { W: number; value: number; den: number; exact: boolean; t: (typeof TONES)[number] }) {
  const H = 58;
  const x0 = 6;
  const bw = W - 12;
  const y0 = 8;
  const bh = 34;
  const piece = bw / den;
  const fillW = value * bw;
  const shaded = Math.round(value * den * 1000) / 1000;
  // 경계가 걸친 조각
  const cut = exact ? -1 : Math.floor(value * den);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full select-none" role="img" aria-label={`막대를 ${den}조각으로 자름${exact ? `, ${shaded}조각 칠함` : ", 칠한 부분이 조각에 맞지 않음"}`}>
      <rect x={x0} y={y0} width={bw} height={bh} rx={4} className={t.soft} />
      <rect x={x0} y={y0} width={fillW} height={bh} rx={4} className={t.fill} opacity={0.85} />
      {cut >= 0 && (
        <rect x={x0 + cut * piece + 1} y={y0 + 1} width={piece - 2} height={bh - 2} className="fill-none stroke-bad" strokeWidth={2.5} strokeDasharray="5 3" />
      )}
      {Array.from({ length: den - 1 }, (_, k) => (
        <line key={k} x1={x0 + (k + 1) * piece} x2={x0 + (k + 1) * piece} y1={y0} y2={y0 + bh} className="stroke-surface" strokeWidth={den > 30 ? 1 : 2} />
      ))}
      <rect x={x0} y={y0} width={bw} height={bh} rx={4} className="fill-none stroke-ink-soft" strokeWidth={1.5} />
      <text x={x0} y={y0 + bh + 14} className="fill-ink-faint text-[11px]">
        0
      </text>
      <text x={x0 + bw} y={y0 + bh + 14} textAnchor="end" className="fill-ink-faint text-[11px]">
        1
      </text>
      <text x={x0 + bw / 2} y={y0 + bh + 14} textAnchor="middle" className="fill-ink-soft text-[11px]">
        {den}조각 중 {exact ? `${shaded}조각` : "딱 맞지 않음"}
      </text>
    </svg>
  );
}
