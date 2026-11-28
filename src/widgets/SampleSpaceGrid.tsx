"use client";
/**
 * 경우의 표 — 중2 경우의 수·확률.
 * 두 가지를 함께 할 때(주사위 2개, 동전 2개 …) 일어나는 모든 경우를 표의 칸으로 늘어놓는다.
 * 칸을 눌러 사건을 칠하면 경우의 수와 확률(칠한 칸 ÷ 전체 칸)이 바로 보인다.
 * 사건을 두 개(A, B) 칠하면 겹치는 칸이 드러나, "또는"일 때 언제 더해도 되는지 알 수 있다.
 *
 * params
 * - rows, cols: 세로·가로에 놓을 결과 이름. 기본 둘 다 1~6
 * - rowName, colName: 기본 "주사위 A", "주사위 B"
 * - cellLabel: 칸에 적을 것. "pair"(순서쌍) | "sum"(합) | "product"(곱) | "concat"(이어 쓰기) | "none". 기본 "pair"
 * - labelChoices: 학생이 고를 수 있는 cellLabel 목록(둘 이상이면 고르는 단추가 생김)
 * - events: 칠할 사건의 수 1 | 2. 기본 1
 * - eventNames: 사건 이름. 기본 ["사건 A", "사건 B"]
 * - initialA, initialB: 처음에 칠해 둘 칸 번호(행×열수+열, 0부터)
 * - lockA: true면 사건 A는 고칠 수 없다(문제에서 주어진 사건)
 * - showProbability: 확률을 보일지(경우의 수 단원에서는 false). 기본 true
 * - showComplement: "일어나지 않을" 쪽도 보일지. 기본 false
 * - run: 실제로 던져 보는 단추를 보일지. 기본 false
 * - headerSelect: 줄·칸 머리를 눌러 한 줄을 통째로 칠할 수 있는지. 기본 true
 *
 * onState: { rows, cols, total, a, b, aCount, bCount, bothCount, unionCount, trials, hitsA, hitsB }
 *  - a, b: 칠한 칸 번호(오름차순). 실험 결과(trials, hits)는 운에 달렸으니 퍼즐 목표에 쓰지 않는다.
 */
import { useState, type CSSProperties } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, WidgetFrame, gcd, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "경우의 표",
  description: "주사위 두 개의 36가지 경우를 표로 펼쳐 놓고, 사건을 칠해 경우의 수와 확률을 알아봐요.",
  strand: "data",
  lab: true,
};

type CellLabel = "pair" | "sum" | "product" | "concat" | "none";

export type SampleSpaceGridParams = {
  rows?: string[];
  cols?: string[];
  rowName?: string;
  colName?: string;
  cellLabel?: CellLabel;
  labelChoices?: CellLabel[];
  events?: number;
  eventNames?: string[];
  initialA?: number[];
  initialB?: number[];
  lockA?: boolean;
  showProbability?: boolean;
  showComplement?: boolean;
  run?: boolean;
  headerSelect?: boolean;
};

export interface SampleSpaceGridState {
  rows: number;
  cols: number;
  total: number;
  a: number[];
  b: number[];
  aCount: number;
  bCount: number;
  bothCount: number;
  unionCount: number;
  trials: number;
  hitsA: number;
  hitsB: number;
}

const SIX = ["1", "2", "3", "4", "5", "6"];
const LABEL_NAMES: Record<CellLabel, string> = { pair: "순서쌍", sum: "합", product: "곱", concat: "나란히", none: "비우기" };

const frac = (k: number, t: number) => {
  if (t <= 0) return "0";
  if (k === 0) return "0";
  if (k === t) return "1";
  const g = gcd(k, t);
  return g === 1 ? `${k}/${t}` : `${k}/${t} = ${k / g}/${t / g}`;
};

export default function SampleSpaceGrid({ params, onState }: WidgetProps<SampleSpaceGridParams, SampleSpaceGridState>) {
  const p = withDefaults(params, {
    rows: SIX as string[],
    cols: SIX as string[],
    rowName: "주사위 A",
    colName: "주사위 B",
    cellLabel: "pair" as string,
    labelChoices: [] as string[],
    events: 1,
    eventNames: ["사건 A", "사건 B"] as string[],
    initialA: [] as number[],
    initialB: [] as number[],
    lockA: false,
    showProbability: true,
    showComplement: false,
    run: false,
    headerSelect: true,
  });
  const rows = p.rows.slice(0, 6);
  const cols = p.cols.slice(0, 6);
  const R = rows.length;
  const C = cols.length;
  const total = R * C;
  const two = p.events >= 2;
  const nameA = p.eventNames[0] ?? "사건 A";
  const nameB = p.eventNames[1] ?? "사건 B";
  const valid = (xs: number[]) => xs.filter((i) => Number.isInteger(i) && i >= 0 && i < total);

  const [a, setA] = useState<boolean[]>(() => {
    const s = new Set(valid(p.initialA));
    return Array.from({ length: total }, (_, i) => s.has(i));
  });
  const [b, setB] = useState<boolean[]>(() => {
    const s = new Set(valid(p.initialB));
    return Array.from({ length: total }, (_, i) => s.has(i));
  });
  const [layer, setLayer] = useState<0 | 1>(p.lockA && two ? 1 : 0);
  const [labelMode, setLabelMode] = useState<CellLabel>(p.cellLabel as CellLabel);
  const [hits, setHits] = useState<number[]>(() => Array.from({ length: total }, () => 0));
  const [last, setLast] = useState<number | null>(null);

  const idx = (arr: boolean[]) => arr.flatMap((v, i) => (v ? [i] : []));
  const aIdx = idx(a);
  const bIdx = two ? idx(b) : [];
  const bothCount = two ? a.filter((v, i) => v && b[i]).length : 0;
  const unionCount = a.filter((v, i) => v || (two && b[i])).length;
  const trials = hits.reduce((x, y) => x + y, 0);
  const hitsA = hits.reduce((x, y, i) => x + (a[i] ? y : 0), 0);
  const hitsB = two ? hits.reduce((x, y, i) => x + (b[i] ? y : 0), 0) : 0;

  useReportState(onState, {
    rows: R,
    cols: C,
    total,
    a: aIdx,
    b: bIdx,
    aCount: aIdx.length,
    bCount: bIdx.length,
    bothCount,
    unionCount,
    trials,
    hitsA,
    hitsB,
  });

  const canEdit = (l: 0 | 1) => !(l === 0 && p.lockA);
  const current = layer === 1 && two ? b : a;
  const setCurrent = layer === 1 && two ? setB : setA;
  const editable = canEdit(layer);

  const toggle = (i: number) => {
    if (!editable) return;
    setCurrent((arr) => arr.map((v, k) => (k === i ? !v : v)));
  };
  const toggleLine = (cells: number[]) => {
    if (!editable) return;
    const all = cells.every((i) => current[i]);
    setCurrent((arr) => arr.map((v, k) => (cells.includes(k) ? !all : v)));
  };
  const clearLayer = () => editable && setCurrent((arr) => arr.map(() => false));

  const throwTimes = (n: number) => {
    const add = Array.from({ length: total }, () => 0);
    let l = 0;
    for (let k = 0; k < n; k++) {
      l = Math.floor(Math.random() * R) * C + Math.floor(Math.random() * C);
      add[l]++;
    }
    setHits((h) => h.map((x, i) => x + add[i]));
    setLast(l);
  };

  const num = (s: string) => Number(s);
  const cellText = (r: number, c: number) => {
    switch (labelMode) {
      case "sum":
        return String(num(rows[r]) + num(cols[c]));
      case "product":
        return String(num(rows[r]) * num(cols[c]));
      case "concat":
        return `${rows[r]}${cols[c]}`;
      case "none":
        return "";
      default:
        return `${rows[r]},${cols[c]}`;
    }
  };

  const labelChoices = p.labelChoices.filter((x): x is CellLabel => x in LABEL_NAMES);
  const pieceWord = "가지";
  const main = two ? unionCount : aIdx.length;

  const cellStyle = (i: number): { cls: string; style?: CSSProperties } => {
    const inA = a[i];
    const inB = two && b[i];
    if (inA && inB)
      return {
        cls: "text-surface border-transparent",
        style: { background: "linear-gradient(135deg, var(--color-strand-data) 0 50%, var(--color-strand-function) 50% 100%)" },
      };
    if (inA) return { cls: "bg-strand-data text-surface border-transparent" };
    if (inB) return { cls: "bg-strand-function text-surface border-transparent" };
    return { cls: "bg-surface text-ink-soft border-line hover:bg-sunken" };
  };

  const headBtn = "flex items-center justify-center rounded-lg text-sm font-semibold text-ink min-h-9";

  return (
    <WidgetFrame
      hint={editable ? "칸을 눌러 칠해 보세요" : undefined}
      readout={
        <>
          {!two && (
            <Readout label="칠한 칸" tone="data" emphasis>
              {aIdx.length}
              {pieceWord}
              {p.showProbability && <> → 확률 {frac(aIdx.length, total)}</>}
            </Readout>
          )}
          {two && (
            <>
              <Readout label={nameA} tone="data">
                {aIdx.length}
                {p.showProbability ? `/${total}` : pieceWord}
              </Readout>
              <Readout label={nameB} tone="function">
                {bIdx.length}
                {p.showProbability ? `/${total}` : pieceWord}
              </Readout>
              <Readout label="겹치는 칸" tone={bothCount > 0 ? "bad" : undefined}>
                {bothCount}칸
              </Readout>
              <Readout label={`${nameA} 또는 ${nameB}`} tone="good" emphasis>
                {unionCount}
                {pieceWord}
                {p.showProbability && <> → 확률 {frac(unionCount, total)}</>}
              </Readout>
            </>
          )}
          {p.showComplement && (
            <Readout label="칠하지 않은 칸">
              {total - main}
              {pieceWord}
              {p.showProbability && <> → {frac(total - main, total)}</>}
            </Readout>
          )}
          {!p.showComplement && <Readout label="전체">{`${R} × ${C} = ${total}${pieceWord}`}</Readout>}
          {p.run && trials > 0 && (
            <Readout label="실험">
              {trials}번 중 {two ? `${nameA} ` : ""}
              {hitsA}번 (상대도수 {(Math.round((hitsA / trials) * 1000) / 1000).toString()})
            </Readout>
          )}
        </>
      }
      controls={
        (two || labelChoices.length > 1 || p.run || editable) && (
          <div className="flex w-full flex-col gap-3">
            {two && (
              <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                <span>칠할 사건</span>
                <Segmented
                  label="칠할 사건"
                  value={layer}
                  onChange={(v) => setLayer(v as 0 | 1)}
                  tone={layer === 0 ? "data" : "function"}
                  options={[
                    { value: 0, label: nameA, disabled: p.lockA },
                    { value: 1, label: nameB },
                  ]}
                />
              </div>
            )}
            {labelChoices.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                <span>칸에 적을 것</span>
                <Segmented
                  label="칸에 적을 것"
                  value={labelMode}
                  onChange={(v) => setLabelMode(v as CellLabel)}
                  options={labelChoices.map((c) => ({ value: c, label: LABEL_NAMES[c] }))}
                />
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {p.run && (
                <>
                  <KitButton variant="primary" tone="data" onClick={() => throwTimes(1)}>
                    한 번 던지기
                  </KitButton>
                  <KitButton onClick={() => throwTimes(100)}>100번</KitButton>
                  <KitButton onClick={() => throwTimes(1000)}>1000번</KitButton>
                  <KitButton
                    variant="ghost"
                    disabled={trials === 0}
                    onClick={() => {
                      setHits((h) => h.map(() => 0));
                      setLast(null);
                    }}
                  >
                    기록 지우기
                  </KitButton>
                </>
              )}
              {editable && (
                <KitButton variant="ghost" onClick={clearLayer} disabled={current.every((v) => !v)}>
                  {two ? `${layer === 0 ? nameA : nameB} 지우기` : "칠한 칸 지우기"}
                </KitButton>
              )}
            </div>
          </div>
        )
      }
    >
      <div className="mx-auto w-full" style={{ maxWidth: Math.min(480, 76 * (C + 1)) }}>
        <div className="mb-1 pl-[14%] text-center text-xs font-medium text-ink-faint">{p.colName} →</div>
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `minmax(0, 0.8fr) repeat(${C}, minmax(0, 1fr))` }}
          role="group"
          aria-label={`${p.rowName}와 ${p.colName}의 모든 경우 ${total}가지`}
        >
          <div className="flex items-end justify-center pb-0.5 text-center text-[10px] leading-tight text-ink-faint">{p.rowName} ↓</div>
          {cols.map((c, ci) =>
            p.headerSelect && editable ? (
              <button
                key={c + ci}
                type="button"
                className={`${headBtn} bg-sunken hover:bg-line`}
                aria-label={`${p.colName} ${c} 줄 모두 칠하기`}
                onClick={() => toggleLine(rows.map((_, ri) => ri * C + ci))}
              >
                {c}
              </button>
            ) : (
              <div key={c + ci} className={`${headBtn} bg-sunken`}>
                {c}
              </div>
            ),
          )}
          {rows.map((r, ri) => (
            <div key={r + ri} className="contents">
              {p.headerSelect && editable ? (
                <button
                  type="button"
                  className={`${headBtn} bg-sunken hover:bg-line`}
                  aria-label={`${p.rowName} ${r} 줄 모두 칠하기`}
                  onClick={() => toggleLine(cols.map((_, ci) => ri * C + ci))}
                >
                  {r}
                </button>
              ) : (
                <div className={`${headBtn} bg-sunken`}>{r}</div>
              )}
              {cols.map((c, ci) => {
                const i = ri * C + ci;
                const st = cellStyle(i);
                const inA = a[i];
                const inB = two && b[i];
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={current[i]}
                    aria-label={`${p.rowName} ${r}, ${p.colName} ${c}${inA ? `, ${nameA}` : ""}${inB ? `, ${nameB}` : ""}`}
                    disabled={!editable}
                    onClick={() => toggle(i)}
                    className={`relative flex aspect-square min-h-9 touch-manipulation flex-col items-center justify-center rounded-lg border text-[13px] font-semibold tabular-nums outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 disabled:cursor-default ${st.cls} ${
                      last === i ? "ring-2 ring-gold" : ""
                    }`}
                    style={st.style}
                  >
                    <span>{cellText(ri, ci)}</span>
                    {p.run && trials > 0 && <span className="text-[10px] leading-none font-normal opacity-80">{hits[i]}번</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </WidgetFrame>
  );
}
