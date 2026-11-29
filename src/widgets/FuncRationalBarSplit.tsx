"use client";
/**
 * 분수 막대로 보는 유리식(고1 유리식의 계산).
 * - diff: 1을 x칸으로 나눈 한 칸(파랑)에서 x + 1칸으로 나눈 한 칸(초록)을 빼면, 1을 x(x + 1)칸으로 나눈 딱 한 칸(주황)이 남는다.
 *   1/x − 1/(x + 1) = 1/(x(x + 1))
 * - sum: 0과 1 사이에 1, 1/2, 1/3, …을 찍으면 이웃한 두 점 사이 조각이 1/(k(k + 1))이다. 조각 N개를 모으면 1 − 1/(N + 1).
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, WidgetFrame, clamp, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "분수 막대로 보는 유리식",
  description: "1/x에서 1/(x+1)을 빼면 막대에 무엇이 남는지 보고, 그런 조각을 여러 개 모으면 합이 어떻게 되는지 막대 위에서 확인해요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - mode: "diff" | "sum". 기본 "diff"
 * - x: diff에서 처음 x(1~6). 기본 2
 * - n: sum에서 처음 모은 조각 수(1~12). 기본 1
 * - lock: true면 x·n을 바꿀 수 없다
 *
 * onState: { mode, x, n, value: [분자, 분모] }  — diff: 1/(x(x+1)), sum: n/(n+1)
 */
type Params = { mode?: string; x?: number; n?: number; lock?: boolean | string[] };

export interface FuncRationalBarSplitState {
  mode: string;
  x: number;
  n: number;
  value: number[];
}

const W = 360;
const L = 320;
const X0 = 20;

export default function FuncRationalBarSplit({ params, onState }: WidgetProps<Params, FuncRationalBarSplitState>) {
  const p = withDefaults(params, { mode: "diff" as string, x: 2, n: 1, lock: false as boolean | string[] });
  const mode = p.mode === "sum" ? "sum" : "diff";
  const [x, setX] = useState(() => clamp(Math.round(p.x), 1, 6));
  const [n, setN] = useState(() => clamp(Math.round(p.n), 1, 12));
  const locked = p.lock === true;
  const value = mode === "diff" ? [1, x * (x + 1)] : [n, n + 1];
  useReportState(onState, { mode, x, n, value });

  return mode === "diff" ? (
    <WidgetFrame
      hint="x를 바꿔 보며 주황 조각이 몇 칸짜리인지 세어 보세요"
      readout={
        <>
          <Readout tone="function">
            <Tex>{`\\frac{1}{${x}}`}</Tex>
          </Readout>
          <Readout tone="geometry">
            <Tex>{`-\\ \\frac{1}{${x + 1}}`}</Tex>
          </Readout>
          <Readout tone="gold" emphasis>
            <Tex>{`= \\frac{1}{${x}\\times ${x + 1}} = \\frac{1}{${x * (x + 1)}}`}</Tex>
          </Readout>
        </>
      }
      controls={!locked && <Stepper label={<Tex>x</Tex>} ariaLabel="x" value={x} onChange={setX} min={1} max={6} tone="function" />}
    >
      <DiffBars x={x} />
    </WidgetFrame>
  ) : (
    <WidgetFrame
      hint="조각 수를 늘리며 남은 회색 조각이 어떻게 되는지 보세요"
      readout={
        <>
          <Readout label={`조각 ${n}개의 합`} tone="gold" emphasis>
            <Tex>{`1 - \\frac{1}{${n + 1}} = \\frac{${n}}{${n + 1}}`}</Tex>
          </Readout>
          <Readout label="남은 회색 조각">
            <Tex>{`\\frac{1}{${n + 1}}`}</Tex>
          </Readout>
        </>
      }
      controls={!locked && <Stepper label="모은 조각 수" value={n} onChange={setN} min={1} max={12} tone="gold" />}
      footer={
        <div className="overflow-x-auto">
          <Tex>{n <= 3 ? `${Array.from({ length: n }, (_, i) => `\\frac{1}{${i + 1}\\times ${i + 2}}`).join(" + ")} = \\frac{${n}}{${n + 1}}` : `\\frac{1}{1\\times 2} + \\frac{1}{2\\times 3} + \\cdots + \\frac{1}{${n}\\times ${n + 1}} = \\frac{${n}}{${n + 1}}`}</Tex>
        </div>
      }
    >
      <SumBar n={n} />
    </WidgetFrame>
  );
}

function DiffBars({ x }: { x: number }) {
  const m = x * (x + 1);
  const a = L / x;
  const b = L / (x + 1);
  const rows = [26, 80, 134, 188];
  const H = 220;
  const cells = (count: number, y: number, fillIdx: number, fillCls: string) =>
    Array.from({ length: count }, (_, i) => (
      <rect key={i} x={X0 + (L / count) * i} y={y} width={L / count} height={26} className={`${i === fillIdx ? fillCls : "fill-surface"} stroke-ink-faint`} strokeWidth={1} />
    ));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="mx-auto block max-w-[560px]" role="img" aria-label={`1을 ${x}칸으로 나눈 한 칸에서 ${x + 1}칸으로 나눈 한 칸을 빼면 ${m}칸으로 나눈 한 칸이 남아요`}>
      <text x={X0} y={rows[0] - 6} className="fill-strand-function" fontSize={13} fontWeight={600}>
        1을 {x}칸으로 나눈 한 칸
      </text>
      {cells(x, rows[0], 0, "fill-strand-function")}
      <text x={X0} y={rows[1] - 6} className="fill-strand-geometry" fontSize={13} fontWeight={600}>
        1을 {x + 1}칸으로 나눈 한 칸
      </text>
      {cells(x + 1, rows[1], 0, "fill-strand-geometry")}
      <text x={X0} y={rows[2] - 6} className="fill-gold" fontSize={13} fontWeight={600}>
        파랑 − 초록 = 남는 주황 조각
      </text>
      <rect x={X0} y={rows[2]} width={L} height={26} className="fill-sunken stroke-line" strokeWidth={1} />
      <rect x={X0} y={rows[2]} width={b} height={26} className="fill-strand-geometry" opacity={0.85} />
      <rect x={X0 + b} y={rows[2]} width={a - b} height={26} className="fill-gold stroke-ink" strokeWidth={1} />
      <rect x={X0} y={rows[2]} width={a} height={26} className="fill-none stroke-strand-function" strokeWidth={2.5} />
      <text x={X0} y={rows[3] - 6} className="fill-ink-soft" fontSize={13} fontWeight={600}>
        1을 {m}칸으로 나누면 딱 한 칸
      </text>
      {cells(m, rows[3], x, "fill-gold")}
      <line x1={X0 + b} y1={rows[2] + 26} x2={X0 + b} y2={rows[3]} className="stroke-gold" strokeWidth={1.5} strokeDasharray="4 3" />
      <line x1={X0 + a} y1={rows[2] + 26} x2={X0 + a} y2={rows[3]} className="stroke-gold" strokeWidth={1.5} strokeDasharray="4 3" />
    </svg>
  );
}

function SumBar({ n }: { n: number }) {
  const H = 120;
  const y = 40;
  const pos = (v: number) => X0 + L * v;
  const pieces = Array.from({ length: n }, (_, i) => i + 1); // 조각 k: 1/(k+1) ~ 1/k
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="mx-auto block max-w-[560px]" role="img" aria-label={`0부터 1까지 막대에서 조각 ${n}개를 모으면 1 빼기 ${n + 1}분의 1이에요`}>
      <rect x={pos(0)} y={y} width={L} height={30} className="fill-sunken stroke-line" strokeWidth={1} />
      {pieces.map((k) => (
        <rect
          key={k}
          x={pos(1 / (k + 1))}
          y={y}
          width={pos(1 / k) - pos(1 / (k + 1))}
          height={30}
          className={`${k % 2 ? "fill-gold" : "fill-gold-soft"} stroke-ink-faint`}
          strokeWidth={1}
        />
      ))}
      {/* 눈금 1, 1/2, 1/3, … */}
      {Array.from({ length: Math.min(n + 1, 13) }, (_, i) => i + 1).map((k) => (
        <g key={k}>
          <line x1={pos(1 / k)} y1={y - 6} x2={pos(1 / k)} y2={y + 36} className="stroke-ink-soft" strokeWidth={1} />
          {k <= 4 && (
            <text x={pos(1 / k)} y={y - 10} textAnchor="middle" fontSize={12} className="fill-ink-soft">
              {k === 1 ? "1" : `1/${k}`}
            </text>
          )}
        </g>
      ))}
      <text x={pos(0)} y={y - 10} textAnchor="middle" fontSize={12} className="fill-ink-soft">
        0
      </text>
      {/* 모은 부분 괄호 */}
      <path d={`M${pos(1 / (n + 1))} ${y + 44}v6H${pos(1)}v-6`} className="stroke-gold" strokeWidth={2} fill="none" />
      <text x={(pos(1 / (n + 1)) + pos(1)) / 2} y={y + 66} textAnchor="middle" fontSize={13} fontWeight={600} className="fill-gold">
        모은 조각 {n}개
      </text>
      {pieces.slice(0, 3).map((k) => (
        <text key={k} x={(pos(1 / (k + 1)) + pos(1 / k)) / 2} y={y + 20} textAnchor="middle" fontSize={11} className="fill-ink">
          {`1/${k * (k + 1)}`}
        </text>
      ))}
    </svg>
  );
}
