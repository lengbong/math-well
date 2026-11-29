"use client";
/**
 * 합의 제곱 타일(고1 근과 계수의 관계): 한 변이 α + β인 정사각형을 타일로 나눠
 *   split    : (α + β)² = α²(초록) + β²(분홍) + αβ(보라) 두 장  →  α² + β² = (α + β)² − 2αβ
 *   pinwheel : (α + β)² = αβ 네 장(바람개비) + 가운데 (α − β)²   →  (α − β)² = (α + β)² − 4αβ
 * 칸을 셀 수 있게 1×1 눈금을 긋는다. "αβ 걷어내기"를 켜면 보라 타일이 빠지고 남은 칸 수가 나온다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Tex, Toggle, WidgetFrame, clamp, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "합의 제곱 타일",
  description: "한 변이 α + β인 정사각형을 α², β², αβ 타일로 나눠 α² + β²와 (α − β)²을 합과 곱으로 구해요.",
  strand: "algebra",
  lab: true,
};

type Mode = "split" | "pinwheel";

export type RootPairSquareTilesParams = {
  mode?: Mode;
  alpha?: number;
  beta?: number;
  /** α, β의 최댓값. 기본 5 */
  max?: number;
  /** 처음부터 αβ 타일을 걷어 낸 상태 */
  removed?: boolean;
  lock?: boolean | string[];
};

export interface RootPairSquareTilesState {
  mode: Mode;
  alpha: number;
  beta: number;
  sum: number;
  product: number;
  removed: boolean;
  /** 걷어 낸 뒤 남은 칸 수(split: α²+β², pinwheel: (α−β)²) */
  left: number;
}

const U = 30; // 한 칸 px(viewBox 단위)
const PAD = 26;

type Tile = { x: number; y: number; w: number; h: number; kind: "aa" | "bb" | "ab" | "center" };

const CLS: Record<Tile["kind"], { fill: string; stroke: string; text: string }> = {
  aa: { fill: "fill-strand-geometry-soft", stroke: "stroke-strand-geometry", text: "fill-strand-geometry" },
  bb: { fill: "fill-strand-data-soft", stroke: "stroke-strand-data", text: "fill-strand-data" },
  ab: { fill: "fill-strand-algebra-soft", stroke: "stroke-strand-algebra", text: "fill-strand-algebra" },
  center: { fill: "fill-gold-soft", stroke: "stroke-gold", text: "fill-gold" },
};

export default function RootPairSquareTiles({ params, onState }: WidgetProps<RootPairSquareTilesParams, RootPairSquareTilesState>) {
  const p = withDefaults(params, { mode: "split" as string, alpha: 2, beta: 3, max: 5, removed: false, lock: false as boolean | string[] });
  const mode: Mode = p.mode === "pinwheel" ? "pinwheel" : "split";
  const M = clamp(Math.round(p.max), 2, 6);
  const [alpha, setAlpha] = useState(() => clamp(Math.round(p.alpha), 1, M));
  const [beta, setBeta] = useState(() => clamp(Math.round(p.beta), 1, M));
  const [removed, setRemoved] = useState(p.removed);
  const S = alpha + beta;
  const sum = S;
  const product = alpha * beta;
  const left = mode === "split" ? alpha * alpha + beta * beta : (alpha - beta) ** 2;
  useReportState(onState, { mode, alpha, beta, sum, product, removed, left });

  // 타일(수학 좌표: 왼쪽 위가 0, 아래로 +)
  let tiles: Tile[];
  if (mode === "split") {
    tiles = [
      { x: 0, y: 0, w: alpha, h: alpha, kind: "aa" },
      { x: alpha, y: 0, w: beta, h: alpha, kind: "ab" },
      { x: 0, y: alpha, w: alpha, h: beta, kind: "ab" },
      { x: alpha, y: alpha, w: beta, h: beta, kind: "bb" },
    ];
  } else {
    const lo = Math.min(alpha, beta);
    const hi = Math.max(alpha, beta);
    tiles = [
      { x: 0, y: 0, w: alpha, h: beta, kind: "ab" },
      { x: alpha, y: 0, w: beta, h: alpha, kind: "ab" },
      { x: beta, y: alpha, w: alpha, h: beta, kind: "ab" },
      { x: 0, y: beta, w: beta, h: alpha, kind: "ab" },
    ];
    if (hi > lo) tiles.push({ x: lo, y: lo, w: hi - lo, h: hi - lo, kind: "center" });
  }

  // 지금 정사각형에 맞춘 viewBox(칸이 늘 크게 보이게)
  const V = Math.max(S, 6);
  const W = V * U + PAD * 2;
  const H = V * U + PAD * 2;
  const ox = PAD + ((V - S) * U) / 2;
  const oy = PAD + ((V - S) * U) / 2;
  const X = (v: number) => ox + v * U;
  const Y = (v: number) => oy + v * U;

  const tileLabel = (t: Tile) => {
    if (t.kind === "aa") return { main: "α²", n: alpha * alpha };
    if (t.kind === "bb") return { main: "β²", n: beta * beta };
    if (t.kind === "ab") return { main: "αβ", n: product };
    return { main: "(α−β)²", n: (alpha - beta) ** 2 };
  };

  const eq =
    mode === "split"
      ? removed
        ? `\\alpha^{2} + \\beta^{2} = (\\alpha + \\beta)^{2} - 2\\alpha\\beta = ${S * S} - ${2 * product} = ${left}`
        : `(\\alpha + \\beta)^{2} = \\alpha^{2} + \\beta^{2} + 2\\alpha\\beta = ${alpha * alpha} + ${beta * beta} + ${2 * product}`
      : removed
        ? `(\\alpha - \\beta)^{2} = (\\alpha + \\beta)^{2} - 4\\alpha\\beta = ${S * S} - ${4 * product} = ${left}`
        : `(\\alpha + \\beta)^{2} = 4\\alpha\\beta + (\\alpha - \\beta)^{2} = ${4 * product} + ${(alpha - beta) ** 2}`;

  return (
    <WidgetFrame
      hint="칸을 세어 보세요"
      readout={
        <>
          <Readout label="합 α + β" tone="function">
            {S}
          </Readout>
          <Readout label="곱 αβ" tone="algebra">
            {product}
          </Readout>
          <Readout label="큰 정사각형" tone="ink">
            {S} × {S} = {S * S}칸
          </Readout>
          <div className="w-full min-w-0 overflow-x-auto text-sm">
            <Tex>{eq}</Tex>
          </div>
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "alpha") && <Stepper label="α" ariaLabel="α" value={alpha} onChange={setAlpha} min={1} max={M} tone="geometry" />}
          {!isLocked(p.lock, "beta") && <Stepper label="β" ariaLabel="β" value={beta} onChange={setBeta} min={1} max={M} tone="data" />}
          <Toggle label={mode === "split" ? "αβ 두 장 걷어내기" : "αβ 네 장 걷어내기"} checked={removed} onChange={setRemoved} tone="algebra" />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="mx-auto block max-w-[340px]" role="img" aria-label={`한 변이 ${S}인 정사각형을 타일로 나눈 그림. ${removed ? `보라 타일을 걷어 내고 ${left}칸이 남아요.` : ""}`}>
        {/* 1×1 눈금 */}
        {Array.from({ length: S + 1 }, (_, i) => (
          <g key={i}>
            <line x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(S)} className="stroke-line" strokeWidth={1} />
            <line x1={X(0)} y1={Y(i)} x2={X(S)} y2={Y(i)} className="stroke-line" strokeWidth={1} />
          </g>
        ))}
        {tiles.map((t, i) => {
          const c = CLS[t.kind];
          const gone = removed && t.kind === "ab";
          const lab = tileLabel(t);
          const small = Math.min(t.w, t.h) * U < 34;
          return (
            <g key={i} opacity={gone ? 0.18 : 1}>
              <rect x={X(t.x) + 1} y={Y(t.y) + 1} width={t.w * U - 2} height={t.h * U - 2} rx={4} className={`${c.fill} ${c.stroke}`} strokeWidth={2} fillOpacity={0.75} strokeDasharray={gone ? "5 4" : undefined} />
              {/* 칸 눈금을 타일 위에도 */}
              {Array.from({ length: t.w - 1 }, (_, k) => (
                <line key={`v${k}`} x1={X(t.x + k + 1)} y1={Y(t.y) + 2} x2={X(t.x + k + 1)} y2={Y(t.y + t.h) - 2} className={c.stroke} strokeWidth={0.75} opacity={0.35} />
              ))}
              {Array.from({ length: t.h - 1 }, (_, k) => (
                <line key={`h${k}`} x1={X(t.x) + 2} y1={Y(t.y + k + 1)} x2={X(t.x + t.w) - 2} y2={Y(t.y + k + 1)} className={c.stroke} strokeWidth={0.75} opacity={0.35} />
              ))}
              {!small && (
                <text x={X(t.x + t.w / 2)} y={Y(t.y + t.h / 2) + 5} textAnchor="middle" fontSize={t.w * U < 60 ? 12 : 15} fontWeight={700} className={c.text}>
                  {lab.main}
                  {t.w * U >= 60 && ` = ${lab.n}`}
                </text>
              )}
            </g>
          );
        })}
        <rect x={X(0)} y={Y(0)} width={S * U} height={S * U} fill="none" className="stroke-ink" strokeWidth={2} />
        {/* 변 이름: 위쪽 α(초록) β(분홍) */}
        <SideMarks ox={ox} oy={oy} alpha={alpha} beta={beta} mode={mode} />
      </svg>
    </WidgetFrame>
  );
}

function SideMarks({ ox, oy, alpha, beta, mode }: { ox: number; oy: number; alpha: number; beta: number; mode: Mode }) {
  const seg = (x1: number, x2: number, y: number, cls: string, txt: string, key: string) => (
    <g key={key}>
      <line x1={x1 + 2} y1={y} x2={x2 - 2} y2={y} className={cls} strokeWidth={3} strokeLinecap="round" />
      <text x={(x1 + x2) / 2} y={y - 6} textAnchor="middle" fontSize={14} fontWeight={700} className={cls.replace("stroke-", "fill-")}>
        {txt}
      </text>
    </g>
  );
  const vseg = (y1: number, y2: number, x: number, cls: string, txt: string, key: string) => (
    <g key={key}>
      <line x1={x} y1={y1 + 2} x2={x} y2={y2 - 2} className={cls} strokeWidth={3} strokeLinecap="round" />
      <text x={x - 8} y={(y1 + y2) / 2 + 5} textAnchor="end" fontSize={14} fontWeight={700} className={cls.replace("stroke-", "fill-")}>
        {txt}
      </text>
    </g>
  );
  const top = oy - 6;
  const left = ox - 6;
  // split: 위 α β, 왼쪽 α β / pinwheel: 위 α β, 왼쪽 β α
  const first = mode === "split" ? alpha : beta;
  return (
    <g pointerEvents="none">
      {seg(ox, ox + alpha * U, top, "stroke-strand-geometry", "α", "ta")}
      {seg(ox + alpha * U, ox + (alpha + beta) * U, top, "stroke-strand-data", "β", "tb")}
      {mode === "split" ? (
        <>
          {vseg(oy, oy + first * U, left, "stroke-strand-geometry", "α", "la")}
          {vseg(oy + first * U, oy + (alpha + beta) * U, left, "stroke-strand-data", "β", "lb")}
        </>
      ) : (
        <>
          {vseg(oy, oy + beta * U, left, "stroke-strand-data", "β", "la")}
          {vseg(oy + beta * U, oy + (alpha + beta) * U, left, "stroke-strand-geometry", "α", "lb")}
        </>
      )}
    </g>
  );
}
