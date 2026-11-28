"use client";
/**
 * 확률의 곱셈을 넓이로 보기 — 중2 확률의 계산.
 * 서로 영향을 주지 않는 두 사건 A, B를 정사각형의 가로(A)와 세로(B)로 나눈다.
 * 가로 m칸 중 a칸이 A, 세로 n칸 중 b칸이 B이면, 똑같이 일어나는 경우 m×n칸 가운데
 * 둘 다 일어나는 칸은 a×b칸 — 그래서 확률을 곱한다. "적어도 하나"는 전체에서 "둘 다 아님"을 뺀 것.
 *
 * params
 * - m, n: A·B 쪽의 전체 경우의 수(1~8). 기본 4, 3
 * - a, b: A·B가 일어나는 경우의 수. 기본 1, 1
 * - aName, bName: 사건 이름. 기본 "A", "B"
 * - aLabel, bLabel: 축에 붙일 설명. 기본 "첫 번째", "두 번째"
 * - view: 처음에 볼 영역 "both" | "aOnly" | "bOnly" | "neither" | "atLeast". 기본 "both"
 * - views: 고를 수 있는 영역 목록. 기본 전부
 * - lock: true 또는 ["a","b","m","n","view"] 가운데 잠글 것
 *
 * onState: { m, n, a, b, total, both, aOnly, bOnly, neither, atLeast, view }  (모두 칸 수)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stepper, Tex, WidgetFrame, gcd, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "확률 곱셈 정사각형",
  description: "두 사건의 확률을 정사각형의 가로와 세로로 놓고, 둘 다 일어날 확률이 왜 곱인지 넓이로 알아봐요.",
  strand: "data",
  lab: true,
};

export type AreaView = "both" | "aOnly" | "bOnly" | "neither" | "atLeast";

export type ProbabilityAreaSquareParams = {
  m?: number;
  n?: number;
  a?: number;
  b?: number;
  aName?: string;
  bName?: string;
  aLabel?: string;
  bLabel?: string;
  view?: AreaView;
  views?: AreaView[];
  lock?: boolean | string[];
};

export interface ProbabilityAreaSquareState {
  m: number;
  n: number;
  a: number;
  b: number;
  total: number;
  both: number;
  aOnly: number;
  bOnly: number;
  neither: number;
  atLeast: number;
  view: AreaView;
}

const ALL_VIEWS: AreaView[] = ["both", "aOnly", "bOnly", "neither", "atLeast"];
const ci = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));

const texF = (k: number, t: number) => `\\frac{${k}}{${t}}`;
const texReduced = (k: number, t: number) => {
  if (k === 0) return "0";
  if (k === t) return "1";
  const g = gcd(k, t);
  return g === 1 ? texF(k, t) : `${texF(k, t)}=${texF(k / g, t / g)}`;
};

export default function ProbabilityAreaSquare({ params, onState }: WidgetProps<ProbabilityAreaSquareParams, ProbabilityAreaSquareState>) {
  const p = withDefaults(params, {
    m: 4,
    n: 3,
    a: 1,
    b: 1,
    aName: "A",
    bName: "B",
    aLabel: "첫 번째",
    bLabel: "두 번째",
    view: "both" as string,
    views: ALL_VIEWS as string[],
    lock: false as boolean | string[],
  });
  const [m, setM] = useState(() => ci(p.m, 1, 8));
  const [n, setN] = useState(() => ci(p.n, 1, 8));
  const [aRaw, setA] = useState(() => ci(p.a, 0, 8));
  const [bRaw, setB] = useState(() => ci(p.b, 0, 8));
  const a = Math.min(aRaw, m);
  const b = Math.min(bRaw, n);
  const views = p.views.filter((v): v is AreaView => (ALL_VIEWS as string[]).includes(v));
  const [view, setView] = useState<AreaView>(() => ((ALL_VIEWS as string[]).includes(p.view) ? (p.view as AreaView) : "both"));

  const total = m * n;
  const both = a * b;
  const aOnly = a * (n - b);
  const bOnly = (m - a) * b;
  const neither = (m - a) * (n - b);
  const atLeast = total - neither;

  useReportState(onState, { m, n, a, b, total, both, aOnly, bOnly, neither, atLeast, view });

  const A = p.aName;
  const B = p.bName;
  const viewNames: Record<AreaView, string> = {
    both: "둘 다",
    aOnly: `${A}만`,
    bOnly: `${B}만`,
    neither: "둘 다 아님",
    atLeast: "적어도 하나",
  };
  const lockA = isLocked(p.lock, "a");
  const lockB = isLocked(p.lock, "b");

  /* 그림 */
  const W = 340;
  const L = 62;
  const T = 58;
  const S = 250;
  const H = T + S + 14;
  const cw = S / m;
  const ch = S / n;
  const inView = (inA: boolean, inB: boolean) =>
    view === "both" ? inA && inB : view === "aOnly" ? inA && !inB : view === "bOnly" ? !inA && inB : view === "neither" ? !inA && !inB : inA || inB;
  const cellClass = (inA: boolean, inB: boolean) =>
    inA && inB ? "fill-strand-algebra" : inA ? "fill-strand-data" : inB ? "fill-strand-function" : "fill-ink-faint";

  const k = { both, aOnly, bOnly, neither, atLeast }[view];
  const formula =
    view === "both"
      ? `${texF(a, m)}\\times${texF(b, n)}=${texReduced(both, total)}`
      : view === "aOnly"
        ? `${texF(a, m)}\\times${texF(n - b, n)}=${texReduced(aOnly, total)}`
        : view === "bOnly"
          ? `${texF(m - a, m)}\\times${texF(b, n)}=${texReduced(bOnly, total)}`
          : view === "neither"
            ? `${texF(m - a, m)}\\times${texF(n - b, n)}=${texReduced(neither, total)}`
            : `1-${texF(m - a, m)}\\times${texF(n - b, n)}=${texReduced(atLeast, total)}`;

  return (
    <WidgetFrame
      hint={lockA && lockB ? undefined : "칸을 누르거나 단추로 칸 수를 바꿔 보세요"}
      readout={
        <>
          <Readout label={viewNames[view]} tone="algebra" emphasis>
            {total}칸 중 {k}칸
          </Readout>
          <Readout label="확률">
            <Tex>{formula}</Tex>
          </Readout>
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {views.length > 1 && !isLocked(p.lock, "view") && (
            <Segmented
              label="볼 영역"
              value={view}
              onChange={(v) => setView(v as AreaView)}
              tone="algebra"
              options={views.map((v) => ({ value: v, label: viewNames[v] }))}
            />
          )}
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {!lockA && <Stepper label={`${A} 칸`} ariaLabel={`${A} 칸 수`} value={a} onChange={setA} min={0} max={m} unit="칸" tone="data" />}
            {!isLocked(p.lock, "m") && <Stepper label="가로 전체" ariaLabel="가로 전체 칸 수" value={m} onChange={setM} min={1} max={8} unit="칸" tone="data" />}
            {!lockB && <Stepper label={`${B} 칸`} ariaLabel={`${B} 칸 수`} value={b} onChange={setB} min={0} max={n} unit="칸" tone="function" />}
            {!isLocked(p.lock, "n") && <Stepper label="세로 전체" ariaLabel="세로 전체 칸 수" value={n} onChange={setN} min={1} max={8} unit="칸" tone="function" />}
          </div>
        </div>
      }
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mx-auto block w-full"
        style={{ maxWidth: 440 }}
        role="img"
        aria-label={`가로 ${m}칸 중 ${a}칸이 ${A}, 세로 ${n}칸 중 ${b}칸이 ${B}인 정사각형. ${viewNames[view]}: ${total}칸 중 ${k}칸`}
      >
        {/* 가로: A */}
        <text x={L + S / 2} y={13} textAnchor="middle" className="fill-ink-faint" style={{ fontSize: 11 }}>
          {p.aLabel} ({m}가지)
        </text>
        {a > 0 && (
          <>
            <path d={`M${L + 1} ${T - 8}v-7H${L + a * cw - 1}v7`} className="fill-none stroke-strand-data" strokeWidth={2} />
            <text x={Math.max(L + (a * cw) / 2, L + 22)} y={T - 22} textAnchor="middle" className="fill-strand-data font-semibold" style={{ fontSize: 12 }}>
              {A} {a}/{m}
            </text>
          </>
        )}
        {/* 세로: B */}
        <text x={12} y={T + S / 2} textAnchor="middle" className="fill-ink-faint" style={{ fontSize: 11 }} transform={`rotate(-90 12 ${T + S / 2})`}>
          {p.bLabel} ({n}가지)
        </text>
        {b > 0 && (
          <>
            <path d={`M${L - 8} ${T + 1}h-7V${T + b * ch - 1}h7`} className="fill-none stroke-strand-function" strokeWidth={2} />
            <text x={L - 19} y={T + (b * ch) / 2 - 3} textAnchor="end" className="fill-strand-function font-semibold" style={{ fontSize: 12 }}>
              {B}
            </text>
            <text x={L - 19} y={T + (b * ch) / 2 + 11} textAnchor="end" className="fill-strand-function font-semibold" style={{ fontSize: 12 }}>
              {b}/{n}
            </text>
          </>
        )}
        {/* 칸 */}
        {Array.from({ length: n }, (_, r) =>
          Array.from({ length: m }, (_, c) => {
            const inA = c < a;
            const inB = r < b;
            const hot = inView(inA, inB);
            return (
              <rect
                key={`${r}-${c}`}
                x={L + c * cw + 1.5}
                y={T + r * ch + 1.5}
                width={cw - 3}
                height={ch - 3}
                rx={4}
                className={`${cellClass(inA, inB)} ${lockA && lockB ? "" : "cursor-pointer"}`}
                opacity={hot ? 0.9 : inA || inB ? 0.22 : 0.12}
                onClick={() => {
                  if (!lockA) setA(c + 1);
                  if (!lockB) setB(r + 1);
                }}
              />
            );
          }),
        )}
        <rect x={L} y={T} width={S} height={S} rx={6} className="pointer-events-none fill-none stroke-ink-soft" strokeWidth={1.5} />
        {/* 경계선 */}
        {a > 0 && a < m && <line x1={L + a * cw} x2={L + a * cw} y1={T - 4} y2={T + S} className="pointer-events-none stroke-strand-data" strokeWidth={2} strokeDasharray="5 4" />}
        {b > 0 && b < n && <line y1={T + b * ch} y2={T + b * ch} x1={L - 4} x2={L + S} className="pointer-events-none stroke-strand-function" strokeWidth={2} strokeDasharray="5 4" />}
      </svg>
    </WidgetFrame>
  );
}
