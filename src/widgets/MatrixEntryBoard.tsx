"use client";
/**
 * 행렬의 성분 판 — 고1 행렬의 뜻과 덧셈·뺄셈·실수배.
 * 행렬의 칸(성분)을 누르면 몇 행 몇 열인지, 그리고 같은 자리의 성분끼리 어떻게 계산되는지 보여 준다.
 * 고친 성분 하나가 결과의 같은 자리 하나만 바꾼다는 것을 직접 확인한다. (행과 열은 각각 2 이하)
 *
 * params
 * - a, b: 행렬(행의 배열). 기본 a = [[2,1],[0,3]], b = [[1,4],[2,1]]. b는 a와 같은 꼴로 맞춘다
 * - op: "none"(행렬 하나만) | "add" | "sub" | "scale". 기본 "add"
 * - ops: 학생이 고를 수 있는 계산 목록(둘 이상이면 고르는 단추가 생긴다). 기본 [op]
 * - k: 실수배의 실수. 기본 2. kMin, kMax: 범위(기본 −3, 4)
 * - edit: 성분을 바꿀 수 있는 것. ["a"], ["b"], ["a","b"], ["k"] … 기본 []
 * - min, max: 성분의 범위. 기본 −9, 9
 * - aName, bName, cName: 행렬 위에 붙이는 이름. 기본 "A", "B", 결과는 식(A + B 등)
 * - rowNames, colNames: 표처럼 읽을 때의 행·열 이름(선택)
 *
 * onState: { op, k, a, b, result, rows, cols, sel }
 *  - result: op에 따른 계산 결과(none이면 a), sel: 고른 칸 { m: "a"|"b"|"c", i, j }(0부터) 또는 null
 */
import { useState, type KeyboardEvent, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stepper, WidgetFrame, fmtNum, fmtParen, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "행렬의 성분 판",
  description: "칸을 눌러 몇 행 몇 열인지 읽고, 같은 자리끼리 더하고 빼고 실수배해 봐요.",
  strand: "algebra",
  lab: true,
};

export type MatrixEntryOp = "none" | "add" | "sub" | "scale";

export type MatrixEntryBoardParams = {
  a?: number[][];
  b?: number[][];
  op?: MatrixEntryOp;
  ops?: MatrixEntryOp[];
  k?: number;
  kMin?: number;
  kMax?: number;
  edit?: string[];
  min?: number;
  max?: number;
  aName?: string;
  bName?: string;
  cName?: string;
  rowNames?: string[];
  colNames?: string[];
};

type Which = "a" | "b" | "c";

export interface MatrixEntryBoardState {
  op: MatrixEntryOp;
  k: number;
  a: number[][];
  b: number[][];
  result: number[][];
  rows: number;
  cols: number;
  sel: { m: Which; i: number; j: number } | null;
}

const OPS: MatrixEntryOp[] = ["none", "add", "sub", "scale"];
const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));

/** 행렬을 2×2 이하의 반듯한 꼴로 */
function tidy(m: unknown, rows?: number, cols?: number): number[][] {
  const src = Array.isArray(m) ? (m as unknown[]).filter(Array.isArray) : [];
  const R = rows ?? clampInt(src.length || 2, 1, 2);
  const C = cols ?? clampInt((src[0] as unknown[] | undefined)?.length || 2, 1, 2);
  return Array.from({ length: R }, (_, i) => Array.from({ length: C }, (_, j) => Number((src[i] as unknown[] | undefined)?.[j]) || 0));
}

function Paren({ side }: { side: "l" | "r" }) {
  return <span aria-hidden="true" className={`w-2 shrink-0 self-stretch border-ink-soft ${side === "l" ? "rounded-l-[100%] border-l-2" : "rounded-r-[100%] border-r-2"}`} />;
}

export default function MatrixEntryBoard({ params, onState }: WidgetProps<MatrixEntryBoardParams, MatrixEntryBoardState>) {
  const p = withDefaults(params, {
    a: [
      [2, 1],
      [0, 3],
    ] as number[][],
    b: [
      [1, 4],
      [2, 1],
    ] as number[][],
    op: "add" as string,
    ops: undefined as MatrixEntryOp[] | undefined,
    k: 2,
    kMin: -3,
    kMax: 4,
    edit: [] as string[],
    min: -9,
    max: 9,
    aName: "A",
    bName: "B",
    cName: undefined as string | undefined,
    rowNames: undefined as string[] | undefined,
    colNames: undefined as string[] | undefined,
  });
  const firstOp = (OPS.includes(p.op as MatrixEntryOp) ? p.op : "add") as MatrixEntryOp;
  const ops = (p.ops ?? []).filter((o) => OPS.includes(o));
  const [op, setOp] = useState<MatrixEntryOp>(ops.length && !ops.includes(firstOp) ? ops[0] : firstOp);
  const [a, setA] = useState(() => tidy(p.a));
  const rows = a.length;
  const cols = a[0].length;
  const [b, setB] = useState(() => tidy(p.b, rows, cols));
  const [k, setK] = useState(() => clampInt(p.k, p.kMin, p.kMax));
  const [sel, setSel] = useState<{ m: Which; i: number; j: number } | null>(null);

  const calc = (x: number, y: number) => (op === "add" ? x + y : op === "sub" ? x - y : op === "scale" ? k * x : x);
  const result = a.map((row, i) => row.map((x, j) => calc(x, b[i][j])));
  const useB = op === "add" || op === "sub";
  const shown = sel && (sel.m === "a" || (sel.m === "b" && useB) || (sel.m === "c" && op !== "none")) ? sel : null;

  useReportState(onState, { op, k, a, b, result, rows, cols, sel: shown });

  const canEdit = (m: Which) => m !== "c" && p.edit.includes(m);
  const change = (m: Which, i: number, j: number, v: number) => {
    const set = m === "a" ? setA : setB;
    set((mat) => mat.map((row, r) => row.map((x, c) => (r === i && c === j ? clampInt(v, p.min, p.max) : x))));
  };
  const valueOf = (m: Which, i: number, j: number) => (m === "a" ? a : m === "b" ? b : result)[i][j];

  const opText = op === "add" ? `${p.aName} + ${p.bName}` : op === "sub" ? `${p.aName} − ${p.bName}` : op === "scale" ? `${fmtNum(k)}${p.aName}` : p.aName;
  const cName = p.cName ?? opText;
  const posName = (i: number, j: number) => `(${i + 1}, ${j + 1})`;

  const matrix = (m: Which, title: string, tone: string) => {
    const mat = m === "a" ? a : m === "b" ? b : result;
    const editable = canEdit(m);
    return (
      <div className="flex min-w-0 flex-col items-center gap-1">
        <span className={`text-sm font-semibold ${tone}`}>{title}</span>
        {p.colNames && (
          <div className="grid gap-1 px-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {Array.from({ length: cols }, (_, j) => (
              <span key={j} className="w-10 truncate text-center text-[11px] text-ink-faint sm:w-11">
                {p.colNames?.[j] ?? ""}
              </span>
            ))}
          </div>
        )}
        <div className="flex items-stretch gap-1" role="group" aria-label={`행렬 ${title}`}>
          <Paren side="l" />
          <div className="grid gap-1 py-0.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {mat.map((row, i) =>
              row.map((v, j) => {
                const here = shown?.i === i && shown.j === j;
                const picked = here && shown?.m === m;
                const line = !here && shown && op === "none" && (shown.i === i || shown.j === j);
                const onKey = (e: KeyboardEvent) => {
                  if (!editable) return;
                  const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
                  if (!d) return;
                  e.preventDefault();
                  setSel({ m, i, j });
                  change(m, i, j, v + d);
                };
                return (
                  <button
                    key={`${i}-${j}`}
                    type="button"
                    aria-pressed={picked}
                    aria-label={`${title}의 ${posName(i, j)} 성분 ${fmtNum(v)}${editable ? ". 위아래 화살표로 값을 바꿔요" : ""}`}
                    onClick={() => setSel(picked ? null : { m, i, j })}
                    onKeyDown={onKey}
                    className={`grid size-10 touch-manipulation place-items-center rounded-lg border text-base font-semibold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-strand-algebra/30 sm:size-11 ${
                      picked
                        ? "border-strand-algebra bg-strand-algebra text-surface"
                        : here
                          ? "border-strand-algebra bg-strand-algebra-soft text-strand-algebra"
                          : line
                            ? "border-line bg-sunken text-ink"
                            : `bg-surface text-ink hover:bg-sunken ${editable ? "border-dashed border-ink-faint" : "border-line"}`
                    }`}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {fmtNum(v)}
                  </button>
                );
              }),
            )}
          </div>
          <Paren side="r" />
        </div>
      </div>
    );
  };

  const sign = (s: ReactNode) => <span className="self-center pt-6 text-lg font-semibold text-ink-soft">{s}</span>;

  let readout: ReactNode;
  if (!shown) {
    readout = (
      <>
        <Readout label="꼴" tone="algebra">
          {rows}×{cols} 행렬
        </Readout>
        <span className="text-xs text-ink-faint">칸을 누르면 그 자리의 계산이 보여요</span>
      </>
    );
  } else {
    const { i, j } = shown;
    const x = a[i][j];
    const y = b[i][j];
    const expr =
      op === "add"
        ? `${fmtNum(x)} + ${fmtParen(y)} = ${fmtNum(result[i][j])}`
        : op === "sub"
          ? `${fmtNum(x)} − ${fmtParen(y)} = ${fmtNum(result[i][j])}`
          : op === "scale"
            ? `${fmtNum(k)} × ${fmtParen(x)} = ${fmtNum(result[i][j])}`
            : fmtNum(x);
    readout = (
      <>
        <Readout label="자리">
          {i + 1}행 {j + 1}열
        </Readout>
        <Readout label={`${posName(i, j)} 성분`} tone="algebra" emphasis>
          {expr}
        </Readout>
      </>
    );
  }

  const editSel = shown && canEdit(shown.m) ? shown : null;
  const anyEdit = p.edit.includes("a") || (p.edit.includes("b") && (useB || ops.some((o) => o === "add" || o === "sub")));
  const editK = p.edit.includes("k") && op === "scale";

  return (
    <WidgetFrame
      hint={anyEdit ? "점선 칸을 누르고 값을 바꿔 보세요" : "칸을 눌러 보세요"}
      readout={readout}
      controls={
        (ops.length > 1 || anyEdit || editK) && (
          <>
            {ops.length > 1 && (
              <Segmented
                label="계산 고르기"
                value={op}
                onChange={setOp}
                tone="algebra"
                options={ops.map((o) => ({
                  value: o,
                  label: o === "add" ? `${p.aName} + ${p.bName}` : o === "sub" ? `${p.aName} − ${p.bName}` : o === "scale" ? `k${p.aName}` : p.aName,
                }))}
              />
            )}
            {editK && <Stepper label="실수 k" ariaLabel="실수 k" value={k} onChange={setK} min={p.kMin} max={p.kMax} tone="function" />}
            {anyEdit && (
              <Stepper
                label={editSel ? `${editSel.m === "a" ? p.aName : p.bName}의 ${posName(editSel.i, editSel.j)} 성분` : "고른 성분"}
                ariaLabel="고른 성분의 값"
                value={editSel ? valueOf(editSel.m, editSel.i, editSel.j) : 0}
                onChange={(v) => editSel && change(editSel.m, editSel.i, editSel.j, v)}
                min={p.min}
                max={p.max}
                disabled={!editSel}
                format={(v) => (editSel ? fmtNum(v) : "–")}
                tone="algebra"
              />
            )}
          </>
        )
      }
    >
      <div className="flex flex-wrap items-start justify-center gap-x-2 gap-y-3 px-1 py-2">
        {p.rowNames && (
          <div className="flex flex-col gap-1 self-end pb-1" aria-hidden="true">
            {Array.from({ length: rows }, (_, i) => (
              <span key={i} className="flex h-10 max-w-16 items-center justify-end truncate text-xs text-ink-faint sm:h-11">
                {p.rowNames?.[i] ?? ""}
              </span>
            ))}
          </div>
        )}
        {op === "scale" && (
          <>
            <div className="flex flex-col items-center gap-1 self-end pb-2">
              <span className="grid h-10 min-w-9 place-items-center rounded-lg bg-strand-function-soft px-2 text-base font-semibold text-strand-function sm:h-11">{fmtNum(k)}</span>
            </div>
            {sign("×")}
          </>
        )}
        {matrix("a", p.aName, "text-ink")}
        {useB && (
          <>
            {sign(op === "add" ? "+" : "−")}
            {matrix("b", p.bName, "text-ink")}
          </>
        )}
        {op !== "none" && (
          <div className="flex items-start gap-2">
            {sign("=")}
            {matrix("c", cName, "text-strand-algebra")}
          </div>
        )}
      </div>
    </WidgetFrame>
  );
}
