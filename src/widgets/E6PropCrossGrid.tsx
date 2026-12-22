"use client";
/**
 * 외항의 곱 = 내항의 곱, 왜? 비례식 a : b = (a×k) : (b×k)에서
 * 외항의 곱 a × (b×k)와 내항의 곱 b × (a×k)를 칸 그림(직사각형)으로 그린다.
 * 두 직사각형 모두 a × b 묶음이 k개 모인 것이라 칸 수가 같다. "몇 배"를 바꿔도 늘 같다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Tex, WidgetFrame, clamp, useReportState, withDefaults, josa } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "외항의 곱·내항의 곱 칸 그림",
  description: "비례식의 외항의 곱과 내항의 곱을 칸 그림으로 그려, 둘 다 같은 묶음 여러 개라서 같다는 것을 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - a, b: 앞의 비 a : b (1~6 자연수). 기본 3, 4
 * - k: 뒤의 비가 앞의 비의 몇 배인지 처음 값. 기본 2
 * - kMax: 고를 수 있는 가장 큰 배. 기본 4 (2~4)
 */
type Params = { a?: number; b?: number; k?: number; kMax?: number };

export interface E6PropCrossGridState {
  a: number;
  b: number;
  k: number;
  /** 외항의 곱 a × (b×k) */
  outer: number;
  /** 내항의 곱 b × (a×k) */
  inner: number;
}

export default function E6PropCrossGrid({ params, onState }: WidgetProps<Params, E6PropCrossGridState>) {
  const p = withDefaults(params, { a: 3, b: 4, k: 2, kMax: 4 });
  const a = clamp(Math.round(p.a), 1, 6);
  const b = clamp(Math.round(p.b), 1, 6);
  const kMax = clamp(Math.round(p.kMax), 2, 4);
  const [k, setK] = useState(() => clamp(Math.round(p.k), 1, kMax));
  const c = a * k;
  const d = b * k;
  const outer = a * d;
  const inner = b * c;
  useReportState(onState, { a, b, k, outer, inner });

  const O = "\\textcolor{#7c3aed}";
  const I = "\\textcolor{#2563eb}";

  return (
    <WidgetFrame
      hint="몇 배인지 바꿔 보세요. 두 칸 그림의 칸 수는?"
      readout={
        <>
          <Readout label="비례식">
            <Tex>{`${O}{${a}} : ${I}{${b}} = ${I}{${c}} : ${O}{${d}}`}</Tex>
          </Readout>
          <Readout label="외항의 곱" tone="algebra">
            <Tex>{`${a} \\times ${d} = ${outer}`}</Tex>
          </Readout>
          <Readout label="내항의 곱" tone="function">
            <Tex>{`${b} \\times ${c} = ${inner}`}</Tex>
          </Readout>
        </>
      }
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink-soft">
            뒤의 비 = 앞의 비의 몇 배?
          </span>
          <Segmented
            label="몇 배"
            value={k}
            onChange={setK}
            options={Array.from({ length: kMax }, (_, i) => ({ value: i + 1, label: `${i + 1}배` }))}
          />
        </div>
      }
      footer={
        <span>
          두 그림 모두 {a} × {b} 묶음(굵은 테두리)이 {k}개예요. 그래서 칸 수가 {a} × {b} × {k} = {josa(outer, "으로/로")} 같아요.
        </span>
      }
    >
      <Grids a={a} b={b} k={k} kMax={kMax} />
    </WidgetFrame>
  );
}

/* ───────── 그림 ───────── */

const W = 360;
const X0 = 8;

function Grids({ a, b, k, kMax }: { a: number; b: number; k: number; kMax: number }) {
  // 칸 크기는 가장 긴 줄(kMax배일 때)에 맞춰 고정해서, 배를 바꾸면 그림이 길어지는 것이 보이게 한다.
  const maxCols = Math.max(a, b) * kMax;
  const cell = Math.min(26, Math.floor((W - 2 * X0) / maxCols));
  const outerTop = 22;
  const innerTop = outerTop + a * cell + 40;
  const H = innerTop + b * cell + 10;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="mx-auto block h-auto w-full max-w-[34rem]"
      role="img"
      aria-label={`외항의 곱 ${a} 곱하기 ${josa(b * k, "은/는")} ${a}줄 ${b * k}칸, 내항의 곱 ${b} 곱하기 ${josa(a * k, "은/는")} ${b}줄 ${a * k}칸. 둘 다 ${a * b * k}칸`}
    >
      <Block
        top={outerTop}
        rows={a}
        unitCols={b}
        k={k}
        cell={cell}
        fill="fill-strand-algebra"
        soft="fill-strand-algebra-soft"
        stroke="stroke-strand-algebra"
        title={`외항의 곱: ${a}줄 × ${b * k}칸`}
        titleCls="fill-strand-algebra"
      />
      <Block
        top={innerTop}
        rows={b}
        unitCols={a}
        k={k}
        cell={cell}
        fill="fill-strand-function"
        soft="fill-strand-function-soft"
        stroke="stroke-strand-function"
        title={`내항의 곱: ${b}줄 × ${a * k}칸`}
        titleCls="fill-strand-function"
      />
    </svg>
  );
}

function Block({
  top,
  rows,
  unitCols,
  k,
  cell,
  fill,
  soft,
  stroke,
  title,
  titleCls,
}: {
  top: number;
  rows: number;
  unitCols: number;
  k: number;
  cell: number;
  fill: string;
  soft: string;
  stroke: string;
  title: string;
  titleCls: string;
}) {
  const bw = unitCols * cell;
  const bh = rows * cell;
  return (
    <g>
      <text x={X0} y={top - 7} className={`${titleCls} text-[12px] font-semibold`}>
        {title}
      </text>
      {Array.from({ length: k }, (_, g) => {
        const gx = X0 + g * bw;
        return (
          <g key={g}>
            {Array.from({ length: rows * unitCols }, (_, i) => {
              const r = Math.floor(i / unitCols);
              const cc = i % unitCols;
              return (
                <rect
                  key={i}
                  x={gx + cc * cell + 1}
                  y={top + r * cell + 1}
                  width={cell - 2}
                  height={cell - 2}
                  rx={2}
                  className={g % 2 === 0 ? fill : soft}
                  opacity={g % 2 === 0 ? 0.75 : 1}
                />
              );
            })}
            <rect x={gx} y={top} width={bw} height={bh} rx={3} className={`fill-none ${stroke}`} strokeWidth={2.5} />
            {cell >= 14 && (
              <text
                x={gx + bw / 2}
                y={top + bh / 2 + 4}
                textAnchor="middle"
                className="fill-ink text-[11px] font-semibold"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {rows * unitCols}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
