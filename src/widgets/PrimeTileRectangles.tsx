"use client";
/**
 * 타일로 직사각형 만들기: 정사각형 타일 n개를 남김없이 직사각형으로 늘어놓는 방법을 모두 보여 준다.
 * 가로·세로의 칸 수가 곧 n의 약수다. 소수는 한 줄로 늘어놓는 방법(1 × n) 하나뿐이다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, WidgetFrame, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "타일로 직사각형 만들기",
  description: "타일 개수를 바꾸며 직사각형을 몇 가지로 만들 수 있는지 세어 봐요. 한 가지뿐인 수는 무엇일까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - n: 처음 타일 개수. 기본 12
 * - min, max: 바꿀 수 있는 범위. 기본 1, 36
 * - lock: true | ["n"]
 */
export type PrimeTileRectanglesParams = {
  n?: number;
  min?: number;
  max?: number;
  lock?: boolean | string[];
};

export interface PrimeTileRectanglesState {
  n: number;
  divisors: number[];
  /** 서로 다른 직사각형 모양 수(돌려서 같은 것은 하나로) */
  shapes: number;
  kind: "one" | "prime" | "composite";
}

const divisorsOf = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);

const W = 340;
const LABEL_W = 58;

export default function PrimeTileRectangles({ params, onState }: WidgetProps<PrimeTileRectanglesParams, PrimeTileRectanglesState>) {
  const p = withDefaults(params, { n: 12, min: 1, max: 36, lock: false as boolean | string[] });
  const lo = Math.max(1, Math.round(p.min));
  const hi = Math.max(lo, Math.min(60, Math.round(p.max)));
  const [n, setN] = useState(() => Math.min(hi, Math.max(lo, Math.round(p.n))));

  const divs = divisorsOf(n);
  const pairs = divs.filter((r) => r * r <= n).map((r) => [r, n / r] as const);
  const kind: PrimeTileRectanglesState["kind"] = n === 1 ? "one" : divs.length === 2 ? "prime" : "composite";
  useReportState(onState, { n, divisors: divs, shapes: pairs.length, kind });

  // 가장 긴 1 × n 이 폭에 들어가도록 타일 크기를 정한다
  const tile = Math.max(6, Math.min(22, Math.floor((W - LABEL_W - 4) / n)));
  const GAP = 14;
  let y = 6;
  const rows = pairs.map(([r, c]) => {
    const top = y;
    y += r * tile + GAP;
    return { r, c, top };
  });
  const H = y - GAP + 8;

  return (
    <WidgetFrame
      hint="타일 개수를 바꿔 보세요"
      readout={
        <>
          <Readout label="타일" tone="number">
            {n}개
          </Readout>
          <Readout label="만들 수 있는 직사각형">{pairs.length}가지</Readout>
          <Readout label={`${n}의 약수`}>
            {divs.join(", ")} ({divs.length}개)
          </Readout>
          <Readout tone={kind === "prime" ? "good" : kind === "composite" ? "function" : "faint"} emphasis>
            {kind === "prime" ? "소수" : kind === "composite" ? "합성수" : "1: 소수도 합성수도 아니에요"}
          </Readout>
        </>
      }
      controls={!isLocked(p.lock, "n") && <Stepper label="타일 개수" value={n} onChange={setN} min={lo} max={hi} unit="개" />}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full" style={{ maxWidth: 520 }} role="img" aria-label={`타일 ${n}개로 만들 수 있는 직사각형: ${pairs.map(([r, c]) => `${r}줄 ${c}칸`).join(", ")}`}>
        {rows.map(({ r, c, top }) => (
          <g key={r}>
            <text x={0} y={top + Math.min(r * tile, 40) / 2 + 5} fontSize={14} fontWeight={600} className="fill-ink-soft" style={{ fontVariantNumeric: "tabular-nums" }}>
              {r} × {c}
            </text>
            {Array.from({ length: r * c }, (_, k) => (
              <rect
                key={k}
                x={LABEL_W + (k % c) * tile}
                y={top + Math.floor(k / c) * tile}
                width={tile - 1.5}
                height={tile - 1.5}
                rx={Math.min(3, tile / 5)}
                className={kind === "prime" ? "fill-good-soft stroke-good" : "fill-strand-number-soft stroke-strand-number"}
                strokeWidth={1}
              />
            ))}
          </g>
        ))}
      </svg>
      {pairs.length > 1 && <p className="px-2 pb-1 text-center text-xs text-ink-faint">돌려서 같아지는 모양(예: 2 × 3과 3 × 2)은 한 가지로 세요.</p>}
    </WidgetFrame>
  );
}
