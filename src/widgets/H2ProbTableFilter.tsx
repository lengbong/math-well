"use client";
/**
 * 한 줄만 남기는 표 — 고2 확률과 통계, 조건부확률과 사건의 독립.
 * 사람(점)을 두 기준으로 나눈 2×2 표. "B가 일어났다"는 정보를 받으면 B가 아닌 줄을 지우고 B인 줄만 남긴다.
 * 그 줄이 새 '전체'가 되어 P(A|B) = n(A∩B) ÷ n(B). 곱셈정리 P(A∩B) = P(B)·P(A|B)와,
 * 줄을 남겨도 A의 비율이 그대로이면(P(A|B) = P(A)) 독립이라는 것을 표에서 바로 본다.
 *
 * params
 * - rows: [B인 줄 이름, B가 아닌 줄 이름]. 기본 ["B: 안경을 씀", "Bᶜ: 안경을 안 씀"]
 * - cols: [A인 칸 이름, A가 아닌 칸 이름]. 기본 ["A: 지각한 적 있음", "Aᶜ: 없음"]
 * - counts: [n(A∩B), n(Aᶜ∩B), n(A∩Bᶜ), n(Aᶜ∩Bᶜ)] (줄 순서대로). 기본 [6, 4, 9, 11]
 * - edit: −/+로 바꿀 수 있는 칸 번호(0~3). 기본 []
 * - filter: 처음 보는 범위 "all" | "B" | "A". 기본 "all"
 * - filters: 고를 수 있는 범위(기본 ["all", "B"])
 * - independence: 독립인지 비교하는 줄을 보일지(기본 false)
 * - unit: 점 하나의 이름(기본 "명")
 *
 * onState: { counts, filter, N, nA, nB, nAB, independent }
 *  - independent: n(A∩B)·N = n(A)·n(B) (P(A|B) = P(A)와 같은 뜻)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stepper, Tex, WidgetFrame, gcd, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "한 줄만 남기는 표",
  description: "조건이 주어지면 표에서 그 줄만 남겨 새 전체로 보고, 조건부확률과 사건의 독립을 알아봐요.",
  strand: "data",
  lab: true,
};

type Filter = "all" | "B" | "A";
export type H2ProbTableFilterParams = {
  rows?: string[];
  cols?: string[];
  counts?: number[];
  edit?: number[];
  filter?: string;
  filters?: string[];
  independence?: boolean;
  unit?: string;
};

export interface H2ProbTableFilterState {
  counts: number[];
  filter: Filter;
  N: number;
  nA: number;
  nB: number;
  nAB: number;
  independent: boolean;
}

/** "B: 1반" → "1반" (칸 이름을 쉬운 말로) */
const tail = (name: string) => (name.includes(":") ? name.slice(name.indexOf(":") + 1).trim() : name);
const FILTER_NAME: Record<Filter, string> = { all: "전체 보기", B: "B인 줄만 남기기", A: "A인 칸만 남기기" };
const fr = (k: number, t: number) => {
  if (t === 0) return "?";
  if (k === 0) return "0";
  if (k === t) return "1";
  const g = gcd(k, t);
  return g === 1 ? `\\frac{${k}}{${t}}` : `\\frac{${k}}{${t}}=\\frac{${k / g}}{${t / g}}`;
};

export default function H2ProbTableFilter({ params, onState }: WidgetProps<H2ProbTableFilterParams, H2ProbTableFilterState>) {
  const p = withDefaults(params, {
    rows: ["B: 안경을 씀", "Bᶜ: 안경을 안 씀"] as string[],
    cols: ["A: 지각한 적 있음", "Aᶜ: 없음"] as string[],
    counts: [6, 4, 9, 11] as number[],
    edit: [] as number[],
    filter: "all",
    filters: ["all", "B"] as string[],
    independence: false,
    unit: "명",
  });
  const filters = p.filters.filter((f): f is Filter => f in FILTER_NAME);
  const [counts, setCounts] = useState<number[]>(() => [0, 1, 2, 3].map((i) => Math.max(0, Math.round(p.counts[i] ?? 0))));
  const [filter, setFilter] = useState<Filter>(p.filter in FILTER_NAME ? (p.filter as Filter) : "all");

  const [ab, nab, anb, nanb] = counts;
  const N = ab + nab + anb + nanb;
  const nA = ab + anb;
  const nB = ab + nab;
  const nAB = ab;
  const independent = N > 0 && nAB * N === nA * nB;

  useReportState(onState, { counts, filter, N, nA, nB, nAB, independent });

  // 칸 번호: 0 = A∩B, 1 = Aᶜ∩B, 2 = A∩Bᶜ, 3 = Aᶜ∩Bᶜ
  const kept = (i: number) => filter === "all" || (filter === "B" ? i < 2 : i % 2 === 0);
  const cellTone = (i: number) => (i === 0 ? { fill: "fill-gold", text: "text-gold", soft: "bg-gold-soft", border: "border-gold" } : i === 1 ? { fill: "fill-strand-data", text: "text-strand-data", soft: "bg-strand-data-soft", border: "border-strand-data" } : i === 2 ? { fill: "fill-strand-function", text: "text-strand-function", soft: "bg-strand-function-soft", border: "border-strand-function" } : { fill: "fill-ink-faint", text: "text-ink-soft", soft: "bg-sunken", border: "border-line" });

  const cell = (i: number) => {
    const t = cellTone(i);
    const on = kept(i);
    return (
      <td key={i} className="p-0 align-top">
        <div className={`flex h-full min-h-20 min-w-0 flex-col gap-1 rounded-lg border-2 p-1.5 transition ${on ? `${t.border} ${t.soft}` : "border-dashed border-line bg-surface opacity-30"}`} aria-label={`${counts[i]}${p.unit}${on ? "" : " (지운 칸)"}`}>
          <div className="flex flex-wrap gap-0.5" aria-hidden>
            {Array.from({ length: Math.min(counts[i], 40) }, (_, k) => (
              <svg key={k} viewBox="0 0 10 10" width="10" height="10">
                <circle cx="5" cy="5" r="4.2" className={t.fill} />
              </svg>
            ))}
          </div>
          <div className={`mt-auto text-sm font-bold ${on ? t.text : "text-ink-faint line-through"}`}>
            {counts[i]}
            {p.unit}
          </div>
        </div>
      </td>
    );
  };

  const keptN = filter === "all" ? N : filter === "B" ? nB : nA;

  return (
    <WidgetFrame
      hint={filter === "all" ? "'B인 줄만 남기기'를 눌러 보세요" : "남은 칸이 새 '전체'예요"}
      readout={
        <>
          {filter === "B" ? (
            <Readout label="P(A | B)" tone="brand" emphasis>
              <span className="inline-flex items-baseline gap-x-1">
                <span className="text-xs text-ink-soft">
                  <span className="text-gold">금색</span> ÷ 남은 줄
                </span>
                <Tex>{fr(nAB, nB)}</Tex>
              </span>
            </Readout>
          ) : filter === "A" ? (
            <Readout label="P(B | A)" tone="brand" emphasis>
              <span className="inline-flex items-baseline gap-x-1">
                <span className="text-xs text-ink-soft">
                  <span className="text-gold">금색</span> ÷ 남은 칸
                </span>
                <Tex>{fr(nAB, nA)}</Tex>
              </span>
            </Readout>
          ) : (
            <Readout label="P(A∩B)">
              <span className="inline-flex items-baseline gap-x-1">
                <span className="text-xs text-ink-soft">
                  <span className="text-gold">금색</span> ÷ 전체
                </span>
                <Tex>{fr(nAB, N)}</Tex>
              </span>
            </Readout>
          )}
          <Readout label="P(A)">
            <Tex>{fr(nA, N)}</Tex>
          </Readout>
          <Readout label="P(B)">
            <Tex>{fr(nB, N)}</Tex>
          </Readout>
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {filters.length > 1 && (
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-xs font-semibold text-ink-soft">보는 범위</span>
              <Segmented label="보는 범위" value={filter} onChange={setFilter} options={filters.map((f) => ({ value: f, label: FILTER_NAME[f] }))} />
            </div>
          )}
          {p.edit.length > 0 && (
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {p.edit
                .filter((i) => i >= 0 && i < 4)
                .map((i) => (
                  <Stepper
                    key={i}
                    label={<span className={cellTone(i).text}>{`${tail(p.rows[i < 2 ? 0 : 1])} · ${tail(p.cols[i % 2])}`}</span>}
                    ariaLabel={`${p.rows[i < 2 ? 0 : 1].split(":")[0]} ${p.cols[i % 2].split(":")[0]} 칸`}
                    value={counts[i]}
                    onChange={(v) => setCounts((c) => c.map((x, k) => (k === i ? v : x)))}
                    min={0}
                    max={30}
                    unit={p.unit}
                  />
                ))}
            </div>
          )}
        </div>
      }
      footer={
        p.independence && (
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span>
                B인 줄에서 A의 비율 <Tex>{fr(nAB, nB)}</Tex>
              </span>
              <span>
                B가 아닌 줄에서 A의 비율 <Tex>{fr(anb, anb + nanb)}</Tex>
              </span>
              <span>
                전체에서 A의 비율 <Tex>{fr(nA, N)}</Tex>
              </span>
            </div>
            <div className={independent ? "font-semibold text-good" : "text-ink-soft"}>
              {independent ? "세 비율이 모두 같아요. B가 일어나도 A의 확률이 그대로 → A와 B는 서로 독립이에요." : "비율이 달라요. B가 일어났다는 정보가 A의 확률을 바꿔요 → 종속이에요."}
            </div>
          </div>
        )
      }
    >
      <div className="px-1 py-2">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[17rem] table-fixed border-separate border-spacing-1.5 text-xs" aria-label="두 기준으로 나눈 표">
            <thead>
              <tr>
                <th className="w-[26%]" />
                <th className="font-semibold text-strand-function">{p.cols[0]}</th>
                <th className="font-semibold text-ink-soft">{p.cols[1]}</th>
                <th className="w-[14%] font-normal text-ink-faint">합</th>
              </tr>
            </thead>
            <tbody>
              {[0, 1].map((r) => {
                const on = filter !== "B" || r === 0;
                return (
                  <tr key={r}>
                    <th className={`text-left font-semibold ${r === 0 ? "text-strand-data" : "text-ink-soft"} ${on ? "" : "opacity-30 line-through"}`}>{p.rows[r]}</th>
                    {cell(r * 2)}
                    {cell(r * 2 + 1)}
                    <td className={`text-center font-semibold text-ink-soft ${on ? "" : "opacity-30"}`}>{counts[r * 2] + counts[r * 2 + 1]}</td>
                  </tr>
                );
              })}
              <tr>
                <th className="text-left font-normal text-ink-faint">합</th>
                <td className={`text-center font-semibold text-ink-soft ${filter === "B" ? "opacity-30" : ""}`}>{nA}</td>
                <td className={`text-center font-semibold text-ink-soft ${filter !== "all" ? "opacity-30" : ""}`}>{nab + nanb}</td>
                <td className="text-center font-bold text-ink">{N}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-1 text-center text-xs text-ink-soft">
          {filter === "all" ? `전체 ${josa(`${N}${p.unit}`, "이/가")} 모두 보여요.` : `남은 ${keptN}${p.unit}만 새 전체로 봐요. 지운 칸은 이제 셈에 넣지 않아요.`}
        </div>
      </div>
    </WidgetFrame>
  );
}
