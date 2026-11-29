"use client";
/**
 * 수량표 × 가격표 — 고1 행렬의 곱셈.
 * 왼쪽 행렬에서 행 하나, 오른쪽 행렬에서 열 하나를 고르면 짝지어 곱해 더한 값이 결과의 그 자리에 들어간다.
 * 표(누가 무엇을 몇 개 × 무엇이 어디서 얼마)로 읽으면 "행과 열을 짝지어 곱해 더한다"는 약속이 왜 자연스러운지 보인다.
 * 순서를 바꾸면(BA) 결과가 달라지는 것도 예로 확인한다. (행과 열은 각각 2 이하)
 *
 * params
 * - a, b: 행렬(행의 배열). 기본 a = [[2,1],[1,3]], b = [[3,4],[2,1]]
 * - aName, bName: 행렬 이름. 기본 "A", "B"
 * - rowNames: A의 행 이름, midNames: A의 열 = B의 행 이름, colNames: B의 열 이름(표로 읽을 때. 선택)
 * - cName: 결과 행렬 이름(표로 읽을 때. 기본은 두 이름을 이어 쓴 것)
 * - unit: 결과에 붙는 단위(예: "천 원")
 * - reveal: 결과를 처음부터 다 보여 줄지. 기본 false(행과 열을 골라 한 칸씩 채운다)
 * - edit: 성분을 바꿀 수 있는 행렬 ["a"], ["b"], ["a","b"]. 기본 []
 * - min, max: 성분의 범위. 기본 −5, 9
 * - swap: 곱하는 순서를 바꾸는 스위치를 둘지. 기본 false
 * - compare: AB와 BA를 나란히 견주어 보여 줄지(둘 다 정의될 때). 기본 false
 *
 * onState: { a, b, swapped, defined, product, ab, ba, commute, filled, filledCount, allFilled, sel }
 *  - product: 지금 보이는 순서의 곱(정의되지 않으면 null), ab·ba: 각각의 곱(정의되지 않으면 null)
 *  - commute: AB와 BA가 모두 정의되고 서로 같은지
 *  - filled: 결과의 칸마다 채웠는지, sel: 고른 { i: 행 | null, j: 열 | null }(0부터)
 */
import { useState, type KeyboardEvent, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Toggle, WidgetFrame, fmtNum, fmtParen, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "수량표 × 가격표",
  description: "행 하나와 열 하나를 골라 짝지어 곱해 더해요. 행렬의 곱셈이 왜 이렇게 정해졌는지 표로 알아봐요.",
  strand: "algebra",
  lab: true,
};

export type PriceQuantityMatrixParams = {
  a?: number[][];
  b?: number[][];
  aName?: string;
  bName?: string;
  rowNames?: string[];
  midNames?: string[];
  colNames?: string[];
  cName?: string;
  unit?: string;
  reveal?: boolean;
  edit?: string[];
  min?: number;
  max?: number;
  swap?: boolean;
  compare?: boolean;
};

export interface PriceQuantityMatrixState {
  a: number[][];
  b: number[][];
  swapped: boolean;
  defined: boolean;
  product: number[][] | null;
  ab: number[][] | null;
  ba: number[][] | null;
  commute: boolean;
  filled: boolean[][];
  filledCount: number;
  allFilled: boolean;
  sel: { i: number | null; j: number | null };
}

const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));

function tidy(m: unknown): number[][] {
  const src = Array.isArray(m) ? (m as unknown[]).filter(Array.isArray) : [];
  const R = clampInt(src.length || 2, 1, 2);
  const C = clampInt((src[0] as unknown[] | undefined)?.length || 2, 1, 2);
  return Array.from({ length: R }, (_, i) => Array.from({ length: C }, (_, j) => Number((src[i] as unknown[] | undefined)?.[j]) || 0));
}
const mul = (x: number[][], y: number[][]): number[][] | null =>
  x[0].length !== y.length ? null : x.map((row) => y[0].map((_, j) => row.reduce((s, v, t) => s + v * y[t][j], 0)));
const same = (x: number[][] | null, y: number[][] | null) => !!x && !!y && JSON.stringify(x) === JSON.stringify(y);

function Paren({ side }: { side: "l" | "r" }) {
  return <span aria-hidden="true" className={`w-2 shrink-0 self-stretch border-ink-soft ${side === "l" ? "rounded-l-[100%] border-l-2" : "rounded-r-[100%] border-r-2"}`} />;
}

const CELL = "grid h-10 w-9 place-items-center rounded-lg border text-base font-semibold sm:h-11 sm:w-11";
const PICK =
  "touch-manipulation rounded-lg border px-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-brand/30";

export default function PriceQuantityMatrix({ params, onState }: WidgetProps<PriceQuantityMatrixParams, PriceQuantityMatrixState>) {
  const p = withDefaults(params, {
    a: [
      [2, 1],
      [1, 3],
    ] as number[][],
    b: [
      [3, 4],
      [2, 1],
    ] as number[][],
    aName: "A",
    bName: "B",
    rowNames: undefined as string[] | undefined,
    midNames: undefined as string[] | undefined,
    colNames: undefined as string[] | undefined,
    cName: undefined as string | undefined,
    unit: "",
    reveal: false,
    edit: [] as string[],
    min: -5,
    max: 9,
    swap: false,
    compare: false,
  });
  const [a, setA] = useState(() => tidy(p.a));
  const [b, setB] = useState(() => tidy(p.b));
  const [swapped, setSwapped] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const [selI, setSelI] = useState<number | null>(null);
  const [selJ, setSelJ] = useState<number | null>(null);
  const [cell, setCell] = useState<{ m: "a" | "b"; i: number; j: number } | null>(null);

  const ab = mul(a, b);
  const ba = mul(b, a);
  const L = swapped ? b : a;
  const R = swapped ? a : b;
  const lKey = swapped ? "b" : "a";
  const rKey = swapped ? "a" : "b";
  const lName = swapped ? p.bName : p.aName;
  const rName = swapped ? p.aName : p.bName;
  const product = swapped ? ba : ab;
  const defined = !!product;
  const rowsN = L.length;
  const colsN = R[0].length;
  const inner = L[0].length;
  const tabled = !swapped && !!(p.rowNames || p.midNames || p.colNames);
  const rowName = (i: number) => (tabled && p.rowNames?.[i]) || `${i + 1}행`;
  const colName = (j: number) => (tabled && p.colNames?.[j]) || `${j + 1}열`;

  const i = defined && selI != null && selI < rowsN ? selI : null;
  const j = defined && selJ != null && selJ < colsN ? selJ : null;
  const filled = Array.from({ length: rowsN }, (_, r) => Array.from({ length: colsN }, (_, c) => defined && (p.reveal || done.includes(`${r},${c}`))));
  const filledCount = filled.flat().filter(Boolean).length;
  const allFilled = defined && filledCount === rowsN * colsN;

  useReportState(onState, {
    a,
    b,
    swapped,
    defined,
    product,
    ab,
    ba,
    commute: same(ab, ba),
    filled,
    filledCount,
    allFilled,
    sel: { i, j },
  });

  const pick = (ni: number | null, nj: number | null) => {
    setSelI(ni);
    setSelJ(nj);
    if (ni != null && nj != null && defined) setDone((d) => (d.includes(`${ni},${nj}`) ? d : [...d, `${ni},${nj}`]));
  };
  const canEdit = (m: "a" | "b") => p.edit.includes(m);
  const change = (m: "a" | "b", r: number, c: number, v: number) =>
    (m === "a" ? setA : setB)((mat) => mat.map((row, x) => row.map((old, y) => (x === r && y === c ? clampInt(v, p.min, p.max) : old))));
  const editSel = cell && canEdit(cell.m) ? cell : null;
  const anyEdit = canEdit("a") || canEdit("b");

  /** 왼쪽·오른쪽 행렬의 성분 칸 */
  const entry = (m: "a" | "b", side: "l" | "r", r: number, c: number, v: number, title: string) => {
    const hot = side === "l" ? i === r : j === c;
    const tone = side === "l" ? "border-strand-algebra bg-strand-algebra-soft text-strand-algebra" : "border-strand-function bg-strand-function-soft text-strand-function";
    const editable = canEdit(m);
    const picked = editSel?.m === m && editSel.i === r && editSel.j === c;
    const look = `${CELL} ${hot ? tone : "border-line bg-surface text-ink"} ${picked ? "ring-2 ring-ink" : ""}`;
    if (!editable)
      return (
        <span key={`${r}-${c}`} className={look} style={{ fontVariantNumeric: "tabular-nums" }}>
          {fmtNum(v)}
        </span>
      );
    const onKey = (e: KeyboardEvent) => {
      const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      setCell({ m, i: r, j: c });
      change(m, r, c, v + d);
    };
    return (
      <button
        key={`${r}-${c}`}
        type="button"
        aria-pressed={picked}
        aria-label={`${title}의 (${r + 1}, ${c + 1}) 성분 ${fmtNum(v)}. 위아래 화살표로 값을 바꿔요`}
        onClick={() => setCell(picked ? null : { m, i: r, j: c })}
        onKeyDown={onKey}
        className={`${look} touch-manipulation border-dashed outline-none focus-visible:ring-4 focus-visible:ring-brand/30 ${hot ? "" : "border-ink-faint hover:bg-sunken"}`}
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {fmtNum(v)}
      </button>
    );
  };

  const sign = (s: ReactNode) => <span className="self-end pb-2.5 text-lg font-semibold text-ink-soft sm:pb-3">{s}</span>;
  const midLabel = (t: number) => (tabled && p.midNames?.[t]) || "";

  const left = (
    <div className="flex min-w-0 items-end gap-1">
      <div className="flex flex-col gap-1 py-0.5" role="group" aria-label={`${lName}의 행 고르기`}>
        {L.map((_, r) => (
          <button
            key={r}
            type="button"
            aria-pressed={i === r}
            aria-label={`${lName}의 ${rowName(r)} 고르기`}
            disabled={!defined}
            onClick={() => pick(i === r ? null : r, j)}
            className={`${PICK} h-10 min-w-10 max-w-16 truncate sm:h-11 sm:min-w-11 ${
              i === r ? "border-strand-algebra bg-strand-algebra text-surface" : "border-line bg-sunken text-ink-soft hover:text-ink"
            }`}
          >
            {rowName(r)}
          </button>
        ))}
      </div>
      <div className="flex flex-col items-center gap-1">
        <span className="text-sm font-semibold text-ink">{lName}</span>
        {tabled && p.midNames && (
          <div className="flex gap-1">
            {L[0].map((_, t) => (
              <span key={t} className="w-9 truncate text-center text-[11px] text-ink-faint sm:w-11">
                {midLabel(t)}
              </span>
            ))}
          </div>
        )}
        <div className="flex items-stretch gap-1">
          <Paren side="l" />
          <div className="grid gap-1 py-0.5" style={{ gridTemplateColumns: `repeat(${L[0].length}, auto)` }}>
            {L.map((row, r) => row.map((v, c) => entry(lKey, "l", r, c, v, lName)))}
          </div>
          <Paren side="r" />
        </div>
      </div>
    </div>
  );

  const right = (
    <div className="flex min-w-0 flex-col items-start gap-1">
      <div className="flex items-end gap-1">
        {tabled && p.midNames && (
          <div className="flex flex-col gap-1 py-0.5" aria-hidden="true">
            {R.map((_, t) => (
              <span key={t} className="flex h-10 w-6 items-center justify-end truncate text-[11px] text-ink-faint sm:h-11">
                {midLabel(t)}
              </span>
            ))}
          </div>
        )}
        <div className="flex flex-col items-center gap-1">
          <span className="text-sm font-semibold text-ink">{rName}</span>
          <div className="flex gap-1 px-3" role="group" aria-label={`${rName}의 열 고르기`}>
            {R[0].map((_, c) => (
              <button
                key={c}
                type="button"
                aria-pressed={j === c}
                aria-label={`${rName}의 ${colName(c)} 고르기`}
                disabled={!defined}
                onClick={() => pick(i, j === c ? null : c)}
                className={`${PICK} h-11 w-9 truncate px-0.5 sm:w-11 ${
                  j === c ? "border-strand-function bg-strand-function text-surface" : "border-line bg-sunken text-ink-soft hover:text-ink"
                }`}
              >
                {colName(c)}
              </button>
            ))}
          </div>
          <div className="flex items-stretch gap-1">
            <Paren side="l" />
            <div className="grid gap-1 py-0.5" style={{ gridTemplateColumns: `repeat(${R[0].length}, auto)` }}>
              {R.map((row, r) => row.map((v, c) => entry(rKey, "r", r, c, v, rName)))}
            </div>
            <Paren side="r" />
          </div>
        </div>
      </div>
    </div>
  );

  const resultView = (mat: number[][], title: string, fill: boolean[][] | null, mark: boolean) => (
    <div className="flex min-w-0 flex-col items-center gap-1">
      <span className="text-sm font-semibold text-strand-geometry">{title}</span>
      {tabled && p.colNames && (
        <div className="flex gap-1 px-3">
          {mat[0].map((_, c) => (
            <span key={c} className="w-9 truncate text-center text-[11px] text-ink-faint sm:w-11">
              {colName(c)}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-stretch gap-1" role="group" aria-label={`${title}의 결과`}>
        <Paren side="l" />
        <div className="grid gap-1 py-0.5" style={{ gridTemplateColumns: `repeat(${mat[0].length}, auto)` }}>
          {mat.map((row, r) =>
            row.map((v, c) => {
              const here = mark && i === r && j === c;
              const on = !fill || fill[r][c];
              return on ? (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  disabled={!mark}
                  aria-label={`${title}의 (${r + 1}, ${c + 1}) 성분 ${fmtNum(v)}. 누르면 어떤 행과 열로 만들었는지 보여요`}
                  onClick={() => pick(r, c)}
                  className={`${CELL} touch-manipulation outline-none focus-visible:ring-4 focus-visible:ring-strand-geometry/30 ${
                    here ? "border-strand-geometry bg-strand-geometry text-surface" : "border-strand-geometry bg-strand-geometry-soft text-strand-geometry"
                  }`}
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {fmtNum(v)}
                </button>
              ) : (
                <span key={`${r}-${c}`} aria-label={`(${r + 1}, ${c + 1}) 성분은 아직 비어 있어요`} className={`${CELL} border-dashed border-ink-faint bg-surface text-ink-faint`}>
                  ?
                </span>
              );
            }),
          )}
        </div>
        <Paren side="r" />
      </div>
    </div>
  );

  let readout: ReactNode;
  if (!defined) {
    readout = (
      <Readout tone="bad" emphasis>
        {lName}의 열은 {inner}개, {rName}의 행은 {R.length}개라서 짝이 맞지 않아요. 곱할 수 없어요
      </Readout>
    );
  } else if (i != null && j != null) {
    const terms = L[i].map((v, t) => `${fmtParen(v)} × ${fmtParen(R[t][j])}`).join(" + ");
    readout = (
      <>
        <Readout label="자리">
          {tabled ? `${rowName(i)}, ${colName(j)}` : `${i + 1}행 ${j + 1}열`}
        </Readout>
        <Readout label={`${rowName(i)} × ${colName(j)}`} tone="geometry" emphasis>
          {terms} = {fmtNum(product![i][j])}
          {p.unit && ` ${p.unit}`}
        </Readout>
      </>
    );
  } else {
    readout = (
      <>
        {!p.reveal && (
          <Readout label="채운 칸" tone="geometry">
            {filledCount}/{rowsN * colsN}
          </Readout>
        )}
        <span className="text-xs text-ink-faint">
          {i != null ? `이제 ${rName}에서 열을 하나 골라 보세요` : j != null ? `이제 ${lName}에서 행을 하나 골라 보세요` : p.reveal ? "결과의 칸을 누르면 어느 행과 열로 만들었는지 보여요" : `${lName}에서 행 하나, ${rName}에서 열 하나를 골라 보세요`}
        </span>
      </>
    );
  }

  const both = p.compare && !!ab && !!ba;
  return (
    <WidgetFrame
      hint={anyEdit ? "점선 칸을 누르고 값을 바꿔 보세요" : "행 하나와 열 하나를 골라 보세요"}
      readout={
        <>
          {readout}
          {both && (
            <Readout label={`${p.aName}${p.bName}와 ${p.bName}${p.aName}`} tone={same(ab, ba) ? "good" : "bad"}>
              {same(ab, ba) ? "같아요" : "달라요"}
            </Readout>
          )}
        </>
      }
      controls={
        (p.swap || anyEdit) && (
          <>
            {p.swap && (
              <Toggle
                label="곱하는 순서 바꾸기"
                checked={swapped}
                onChange={(v) => {
                  setSwapped(v);
                  setDone([]);
                  setSelI(null);
                  setSelJ(null);
                }}
                tone="geometry"
              />
            )}
            {anyEdit && (
              <Stepper
                label={editSel ? `${editSel.m === "a" ? p.aName : p.bName}의 (${editSel.i + 1}, ${editSel.j + 1}) 성분` : "고른 성분(점선 칸)"}
                ariaLabel="고른 성분의 값"
                value={editSel ? (editSel.m === "a" ? a : b)[editSel.i][editSel.j] : 0}
                onChange={(v) => editSel && change(editSel.m, editSel.i, editSel.j, v)}
                min={p.min}
                max={p.max}
                disabled={!editSel}
                format={(v) => (editSel ? fmtNum(v) : "–")}
                tone="brand"
              />
            )}
          </>
        )
      }
    >
      <div className="flex flex-wrap items-end justify-center gap-x-2 gap-y-4 px-1 py-2">
        <div className="flex items-end gap-1">
          {left}
          {sign("×")}
          {right}
        </div>
        {product && (
          <div className="flex items-end gap-2">
            {sign("=")}
            {resultView(product, (!swapped && p.cName) || `${lName}${rName}`, filled, true)}
          </div>
        )}
        {both && (
          <div className="flex items-end gap-2 border-l border-dashed border-line pl-3">
            {resultView(swapped ? ab! : ba!, swapped ? `${p.aName}${p.bName}` : `${p.bName}${p.aName}`, null, false)}
          </div>
        )}
      </div>
    </WidgetFrame>
  );
}
