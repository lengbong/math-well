"use client";
/**
 * 사탕과 칸막이 — 고2 확률과 통계, 중복조합.
 * 똑같은 사탕 r개를 n명에게 나누어 주는 방법을 −/+로 만든다(칸막이는 검은 막대). 나눈 결과는 늘 "사탕 r개와 칸막이 (n−1)개를 한 줄로
 * 늘어놓은 것"과 짝이 맞는다(칸막이 사이의 사탕 = 그 사람 몫). 그래서 나누는 방법의 수는
 * 자리 (n+r−1)개 중 칸막이 자리 (n−1)개(= 사탕 자리 r개)를 고르는 방법의 수 ₙHᵣ = ₙ₊ᵣ₋₁Cᵣ이다.
 *
 * params
 * - names: 받는 사람(또는 고를 종류) 이름(2~5). 기본 ["지우", "민호", "소라"]
 * - r: 사탕 수(기본 4, 최대 8), rControl: r을 바꿀 수 있는지(기본 false)
 * - item: 나누는 것 이름(기본 "사탕")
 * - min: 한 사람이 적어도 받는 개수(기본 0). 1이면 "적어도 하나씩"을 미리 나누어 둔 채로 시작한다
 * - collect: 다 나눈 방법을 모아 보여 줄지(기본 true)
 *
 * onState: { n, r, min, counts, sum, complete, found, foundCount, total, row }
 *  - counts: 사람마다 받은 개수, complete: 다 나누었는지(sum = r)
 *  - found: 모은 방법("2-1-1"), total = 조건(min)에 맞게 나누는 방법의 수, row: "●●|●|●" 꼴
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "사탕과 칸막이",
  description: "똑같은 사탕을 여러 명에게 나누는 방법을 사탕과 칸막이의 줄로 바꾸어 중복조합으로 세어요.",
  strand: "data",
  lab: true,
};

export type H2ProbCandyDividerParams = {
  names?: string[];
  r?: number;
  rControl?: boolean;
  item?: string;
  min?: number;
  collect?: boolean;
};

export interface H2ProbCandyDividerState {
  n: number;
  r: number;
  min: number;
  counts: number[];
  sum: number;
  complete: boolean;
  found: string[];
  foundCount: number;
  total: number;
  row: string;
}

const P_TEXT = ["text-strand-data", "text-strand-function", "text-strand-geometry", "text-strand-algebra", "text-brand"];
const P_FILL = ["fill-strand-data", "fill-strand-function", "fill-strand-geometry", "fill-strand-algebra", "fill-brand"];
const P_SOFT = ["bg-strand-data-soft", "bg-strand-function-soft", "bg-strand-geometry-soft", "bg-strand-algebra-soft", "bg-brand-soft"];
const P_TONE = ["data", "function", "geometry", "algebra", "brand"] as const;
const MAX_LIST = 40;

const choose = (n: number, k: number): number => {
  if (k < 0 || k > n) return 0;
  let v = 1;
  for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i;
  return Math.round(v);
};

export default function H2ProbCandyDivider({ params, onState }: WidgetProps<H2ProbCandyDividerParams, H2ProbCandyDividerState>) {
  const p = withDefaults(params, {
    names: ["지우", "민호", "소라"] as string[],
    r: 4,
    rControl: false,
    item: "사탕",
    min: 0,
    collect: true,
  });
  const names = p.names.slice(0, 5);
  const n = Math.max(2, names.length);
  const min = Math.max(0, Math.min(2, Math.round(p.min)));
  const [r, setR] = useState(() => Math.max(n * min, Math.min(8, Math.round(p.r))));
  const [counts, setCounts] = useState<number[]>(() => Array(n).fill(min));
  const [found, setFound] = useState<string[]>([]);
  const [last, setLast] = useState<{ key: string; fresh: boolean } | null>(null);

  const sum = counts.reduce((a, b) => a + b, 0);
  const left = r - sum;
  const complete = left === 0;
  const free = r - n * min; // 조건을 채우고 남아 자유롭게 나눌 개수
  const total = choose(n + free - 1, free);
  const extra = counts.map((c) => c - min); // 미리 나눈 것을 뺀, 자유롭게 나눈 몫
  const row = extra.map((c) => "●".repeat(c)).join("|");

  useReportState(onState, { n, r, min, counts, sum, complete, found, foundCount: found.length, total, row });

  const setOne = (i: number, v: number) => {
    const nc = counts.map((c, k) => (k === i ? v : c));
    setCounts(nc);
    if (nc.reduce((a, b) => a + b, 0) === r) {
      const key = nc.join("-");
      const fresh = !found.includes(key);
      if (fresh) setFound([...found, key]);
      setLast({ key, fresh });
    } else setLast(null);
  };
  const restart = () => {
    setCounts(Array(n).fill(min));
    setFound([]);
    setLast(null);
  };

  // 한 줄 그림: 사탕은 받는 사람 색, 칸막이는 회색. 자리 번호를 아래에
  const slots: { kind: "candy" | "bar"; who: number }[] = [];
  extra.forEach((c, i) => {
    for (let k = 0; k < c; k++) slots.push({ kind: "candy", who: i });
    if (i < n - 1) slots.push({ kind: "bar", who: i });
  });
  const W = 34;
  const svgW = Math.max(slots.length, 1) * W + 8;

  const formula = (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      <Tex>{`{}_{${n}}\\mathrm{H}_{${free}}`}</Tex>
      <span className="text-ink-soft">=</span>
      <Tex>{`{}_{${n + free - 1}}\\mathrm{C}_{${free}}`}</Tex>
      <span className="text-ink-soft">=</span>
      <span className="font-bold text-ink">{total}</span>
    </span>
  );

  return (
    <WidgetFrame
      hint={complete ? "다 나누었어요. −/+로 다른 방법을 만들어 보세요" : `${josa(p.item, "을/를")} 다 나누면 방법이 모여요`}
      readout={
        <>
          <Readout label="나누는 방법" tone="brand" emphasis>
            {formula}
          </Readout>
          {p.collect && (
            <Readout label="찾은 방법" tone={found.length === total ? "good" : undefined} emphasis={found.length === total}>
              {found.length} / {total}
            </Readout>
          )}
          {last && <span className={`text-xs ${last.fresh ? "text-good" : "text-ink-faint"}`}>{last.fresh ? "새 방법을 찾았어요!" : "이미 찾은 방법이에요."}</span>}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          <div className="grid grid-cols-1 gap-x-5 gap-y-2 min-[420px]:grid-cols-2">
            {names.map((nm, i) => (
              <div key={i} className="min-w-0">
                <Stepper
                  label={<span className={`font-semibold ${P_TEXT[i]}`}>{nm}</span>}
                  ariaLabel={`${nm} 개수`}
                  value={counts[i]}
                  onChange={(v) => setOne(i, v)}
                  min={min}
                  max={counts[i] + left}
                  unit="개"
                  tone={P_TONE[i]}
                />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-2">
            {p.rControl && (
              <Stepper
                label={`${p.item} 수`}
                ariaLabel={`${p.item} 수`}
                value={r}
                onChange={(v) => {
                  setR(v);
                  setCounts(Array(n).fill(min));
                  setFound([]);
                  setLast(null);
                }}
                min={Math.max(1, n * min)}
                max={8}
                unit="개"
              />
            )}
            {p.collect && (
              <KitButton variant="ghost" onClick={restart} disabled={found.length === 0 && sum === n * min}>
                처음부터
              </KitButton>
            )}
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-3 px-1 py-2">
        {/* 사람마다 받은 사탕 */}
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {names.map((nm, i) => (
            <div key={i} className={`min-w-0 rounded-xl px-1 py-2 text-center ${P_SOFT[i]}`}>
              <div className={`truncate text-xs font-semibold ${P_TEXT[i]}`}>{nm}</div>
              <div className="flex min-h-7 flex-wrap justify-center gap-0.5 pt-1" aria-label={`${nm}: ${counts[i]}개`}>
                {Array.from({ length: counts[i] }, (_, k) => (
                  <svg key={k} viewBox="0 0 20 20" width="18" height="18" aria-hidden>
                    <circle cx="10" cy="10" r="8" className={P_FILL[i]} />
                  </svg>
                ))}
              </div>
              <div className={`text-sm font-bold ${P_TEXT[i]}`}>{counts[i]}개</div>
            </div>
          ))}
        </div>
        <div className="text-center text-xs text-ink-faint">
          {left > 0 ? `아직 나누지 않은 ${p.item}: ${left}개` : `${p.item} ${r}개를 다 나누었어요`}
          {min > 0 && ` · 모두 먼저 ${min}개씩 받았어요`}
        </div>
        {/* 사탕과 칸막이의 줄 */}
        <div className="rounded-lg bg-sunken px-2 py-2">
          <div className="mb-1 text-xs text-ink-soft">
            {min > 0 ? `먼저 나눈 ${n * min}개를 빼고 ` : ""}한 줄로 보면: <b className="text-ink">{p.item}</b> {free}개와 <b className="text-ink">칸막이</b> {n - 1}개 = 자리 {free + n - 1}개
          </div>
          <div className="overflow-x-auto">
            <svg viewBox={`0 0 ${svgW} 54`} width="100%" style={{ maxWidth: svgW * 1.2, minWidth: Math.min(svgW, 300) }} role="img" aria-label={`줄: ${row || "비어 있음"}`}>
              {slots.map((s, k) => {
                const cx = 4 + k * W + W / 2;
                return (
                  <g key={k}>
                    {s.kind === "candy" ? (
                      <circle cx={cx} cy={20} r={11} className={P_FILL[s.who]} />
                    ) : (
                      <rect x={cx - 3} y={4} width={6} height={32} rx={2} className="fill-ink" />
                    )}
                    <text x={cx} y={50} textAnchor="middle" className="fill-ink-faint text-[11px]">
                      {k + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="text-xs text-ink-soft">
            칸막이 {n - 1}개가 몫 {n}개를 가르는 경계예요. 자리 {free + n - 1}개 중 {p.item} 자리 {free}개만 고르면 나누는 방법이 하나 정해져요.
          </div>
        </div>
        {p.collect && found.length > 0 && (
          <div className="rounded-lg bg-sunken px-2 py-2">
            <div className="mb-1 text-xs text-ink-faint">
              찾은 방법 {found.length}개 ({names.join(", ")} 순서){found.length > MAX_LIST ? ` · 앞의 ${MAX_LIST}개만 보여요` : ""}
            </div>
            <div className="flex flex-wrap gap-1">
              {found.slice(0, MAX_LIST).map((k) => (
                <span key={k} className={`rounded-md border px-1.5 py-0.5 text-xs ${last?.key === k ? "border-gold bg-gold-soft font-semibold text-ink" : "border-line bg-surface text-ink-soft"}`}>
                  {k.split("-").map((c, i) => (
                    <span key={i}>
                      {i > 0 && <span className="text-ink-faint">, </span>}
                      <span className={P_TEXT[i]}>{c}</span>
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </WidgetFrame>
  );
}
