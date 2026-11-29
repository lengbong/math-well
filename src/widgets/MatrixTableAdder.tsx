"use client";
/**
 * 판매표 더하기 — 고1 행렬과 그 덧셈·뺄셈·실수배.
 * 이름표가 붙은 표(가게 × 메뉴)를 "행렬"로 바꿔 보고, 같은 자리(같은 행, 같은 열)끼리 더하고 빼고 몇 배 해 본다.
 * 칸을 누르면 세 표의 같은 자리가 함께 빛나고, 그 자리의 계산이 아래에 나온다.
 *
 * params
 * - a, b: 두 행렬(같은 꼴). 기본 2×2
 * - rowNames, colNames: 표의 행·열 이름(표 보기에서만 보인다)
 * - aName, bName, resultName: 표 보기의 제목(예: "1월", "2월", "두 달 합계")
 * - op: "add" | "sub" | "scale" | "none"(A 하나만 보기) 처음 연산. opChoice: 연산을 바꿀 수 있는지(기본 true)
 * - ops: 고를 수 있는 연산 목록(기본 셋 다)
 * - k: 실수배의 수(기본 2), kMin/kMax(기본 −3..3)
 * - view: "table" | "matrix" 처음 보기, viewToggle(기본 true)
 * - editable: 고칠 수 있는 행렬(["a"], ["b"], ["a","b"]). 기본 없음. 고르면 아래에 −/+ 가 나온다
 * - min/max: 고칠 때 성분 범위(기본 −9..20)
 * - target: 목표 행렬. 주면 결과 옆에 놓고 자리마다 맞는지 표시한다
 * - bLetter: B 대신 쓸 글자(예: "X")
 * - indexLabels: 행렬 보기에서 "1행", "1열" 같은 길잡이 글을 붙일지(기본 false)
 *
 * onState: { a, b, op, k, result, view, selected, matchTarget }
 *  - selected: { mat: "a" | "b" | "r", i, j } 또는 null(행·열 번호는 0부터)
 *  - matchTarget: target이 있을 때 result가 target과 같은지(없으면 null)
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stepper, Tex, Toggle, WidgetFrame, fmtNum, fmtParen, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "판매표 더하기",
  description: "표를 행렬로 바꾸고, 같은 자리끼리 더하고 빼고 몇 배 해 봐요.",
  strand: "algebra",
  lab: true,
};

export type MatrixOp = "add" | "sub" | "scale" | "none";
type Mat = number[][];
type Sel = { mat: "a" | "b" | "r"; i: number; j: number };

export type MatrixTableParams = {
  a?: Mat;
  b?: Mat;
  rowNames?: string[];
  colNames?: string[];
  aName?: string;
  bName?: string;
  resultName?: string;
  op?: MatrixOp;
  opChoice?: boolean;
  ops?: MatrixOp[];
  k?: number;
  kMin?: number;
  kMax?: number;
  view?: "table" | "matrix";
  viewToggle?: boolean;
  editable?: string[];
  min?: number;
  max?: number;
  target?: Mat;
  bLetter?: string;
  indexLabels?: boolean;
};

export interface MatrixTableState {
  a: Mat;
  b: Mat;
  op: MatrixOp;
  k: number;
  result: Mat;
  view: "table" | "matrix";
  selected: Sel | null;
  matchTarget: boolean | null;
}

const clone = (m: Mat) => m.map((r) => [...r]);
const sameMat = (x: Mat, y: Mat) => x.length === y.length && x.every((r, i) => r.length === y[i].length && r.every((v, j) => v === y[i][j]));

/* 행렬마다 색: A 분홍, B 파랑, 결과 청록 */
const TONE = {
  a: { text: "text-strand-data", soft: "bg-strand-data-soft", border: "border-strand-data/40" },
  b: { text: "text-strand-function", soft: "bg-strand-function-soft", border: "border-strand-function/40" },
  r: { text: "text-brand", soft: "bg-brand-soft", border: "border-brand/40" },
  t: { text: "text-ink-soft", soft: "bg-sunken", border: "border-line" },
} as const;

function Panel({
  title,
  m,
  kind,
  view,
  rowNames,
  colNames,
  sel,
  onPick,
  editable,
  marks,
  cellLabel,
  indexLabels,
}: {
  title: ReactNode;
  m: Mat;
  kind: "a" | "b" | "r" | "t";
  view: "table" | "matrix";
  rowNames: string[];
  colNames: string[];
  sel: Sel | null;
  onPick?: (i: number, j: number) => void;
  editable?: boolean;
  marks?: boolean[][];
  cellLabel: (i: number, j: number) => string;
  indexLabels?: boolean;
}) {
  const t = TONE[kind];
  const R = m.length;
  const C = m[0]?.length ?? 0;
  const table = view === "table";
  const cell = (i: number, j: number) => {
    const on = !!sel && sel.i === i && sel.j === j;
    const mine = on && sel?.mat === kind;
    const mark = marks?.[i]?.[j];
    const cls = `relative flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md border text-base font-bold outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 ${t.text} ${
      on ? `border-gold bg-gold-soft ${mine ? "ring-2 ring-gold" : ""}` : `${t.border} ${table ? t.soft : "bg-surface"}`
    } ${editable ? "border-dashed" : ""}`;
    const inner = (
      <>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmtNum(m[i][j])}</span>
        {mark != null && (
          <span className={`absolute -top-1.5 -right-1.5 grid size-4 place-items-center rounded-full text-[10px] text-surface ${mark ? "bg-good" : "bg-bad"}`} aria-hidden="true">
            {mark ? "✓" : "✗"}
          </span>
        )}
      </>
    );
    return onPick ? (
      <button key={j} type="button" aria-pressed={on} aria-label={cellLabel(i, j)} onClick={() => onPick(i, j)} className={`${cls} active:scale-95`}>
        {inner}
      </button>
    ) : (
      <div key={j} className={cls} aria-label={cellLabel(i, j)} role="img">
        {inner}
      </div>
    );
  };
  return (
    <div className="flex min-w-0 flex-col items-center gap-1">
      <div className={`text-center text-xs font-semibold ${t.text}`}>{title}</div>
      {table ? (
        <div className="grid gap-0.5" style={{ gridTemplateColumns: `auto repeat(${C}, minmax(2.75rem, auto))` }}>
          <div />
          {colNames.slice(0, C).map((c) => (
            <div key={c} className="px-1 text-center text-[11px] leading-tight text-ink-soft">
              {c}
            </div>
          ))}
          {m.map((row, i) => (
            <div key={i} className="contents">
              <div className="flex items-center pr-1 text-right text-[11px] leading-tight text-ink-soft">{rowNames[i]}</div>
              {row.map((_, j) => cell(i, j))}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-end gap-1">
          {/* 행 번호(가로줄) */}
          {indexLabels && (
            <div className="flex flex-col gap-1 py-1" aria-hidden="true">
              {Array.from({ length: R }, (_, i) => (
                <span key={i} className={`flex min-h-11 items-center text-[11px] font-semibold ${sel?.i === i ? "text-gold" : "text-ink-faint"}`}>
                  {i + 1}행
                </span>
              ))}
            </div>
          )}
          <div className="flex flex-col">
            {/* 열 번호(세로줄) */}
            {indexLabels && (
              <div className="grid gap-1 px-3" style={{ gridTemplateColumns: `repeat(${C}, minmax(2.75rem, auto))` }} aria-hidden="true">
                {Array.from({ length: C }, (_, j) => (
                  <span key={j} className={`text-center text-[11px] font-semibold ${sel?.j === j ? "text-gold" : "text-ink-faint"}`}>
                    {j + 1}열
                  </span>
                ))}
              </div>
            )}
            <div className="flex items-stretch">
              {/* 괄호 ( ) */}
              <div className="w-2 rounded-l-[12px] border-l-2 border-ink" aria-hidden="true" />
              <div className="grid gap-1 px-1 py-1" style={{ gridTemplateColumns: `repeat(${C}, minmax(2.75rem, auto))` }}>
                {Array.from({ length: R }, (_, i) => Array.from({ length: C }, (_, j) => cell(i, j)))}
              </div>
              <div className="w-2 rounded-r-[12px] border-r-2 border-ink" aria-hidden="true" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MatrixTableAdder({ params, onState }: WidgetProps<MatrixTableParams, MatrixTableState>) {
  const p = withDefaults(params, {
    a: [
      [3, 5],
      [2, 4],
    ] as Mat,
    b: [
      [1, 2],
      [4, 0],
    ] as Mat,
    rowNames: ["1호점", "2호점", "3호점"] as string[],
    colNames: ["떡볶이", "김밥", "순대"] as string[],
    aName: "A",
    bName: "B",
    resultName: undefined as string | undefined,
    op: "add" as string,
    opChoice: true,
    ops: ["add", "sub", "scale"] as string[],
    k: 2,
    kMin: -3,
    kMax: 3,
    view: "table" as string,
    viewToggle: true,
    editable: [] as string[],
    min: -9,
    max: 20,
    target: undefined as Mat | undefined,
    bLetter: "B",
    indexLabels: false,
  });
  const [a, setA] = useState<Mat>(() => clone(p.a));
  const [b, setB] = useState<Mat>(() => clone(p.b));
  const [op, setOp] = useState<MatrixOp>(p.op === "sub" || p.op === "scale" || p.op === "none" ? p.op : "add");
  const [k, setK] = useState(p.k);
  const [view, setView] = useState<"table" | "matrix">(p.view === "matrix" ? "matrix" : "table");
  const [sel, setSel] = useState<Sel | null>(null);

  const R = a.length;
  const C = a[0]?.length ?? 0;
  const result: Mat = a.map((row, i) => row.map((v, j) => (op === "add" ? v + b[i][j] : op === "sub" ? v - b[i][j] : op === "scale" ? k * v : v)));
  const target = p.target && p.target.length === R && p.target.every((r) => r.length === C) ? p.target : null;
  const matchTarget = target ? sameMat(result, target) : null;
  const B = p.bLetter;

  useReportState(onState, { a, b, op, k, result, view, selected: sel, matchTarget });

  const canEdit = (m: "a" | "b") => p.editable.includes(m) && !(m === "b" && (op === "scale" || op === "none"));
  const opTex = op === "add" ? `A+${B}` : op === "sub" ? `A-${B}` : `${k}A`;
  const opSym = op === "add" ? "+" : op === "sub" ? "−" : "";
  const table = view === "table";
  const rName = p.resultName ?? (op === "add" ? "합" : op === "sub" ? "차" : `${k}배`);
  const titleOf = (m: "a" | "b" | "r") =>
    table ? (
      <span>
        {m === "a" ? p.aName : m === "b" ? p.bName : rName}
        <span className="ml-1 font-normal text-ink-faint">
          (<Tex>{m === "a" ? "A" : m === "b" ? B : opTex}</Tex>)
        </span>
      </span>
    ) : (
      <Tex>{m === "a" ? "A" : m === "b" ? B : opTex}</Tex>
    );
  const pos = (i: number, j: number) => `${i + 1}행 ${j + 1}열`;
  const pick = (mat: "a" | "b" | "r") => (i: number, j: number) => setSel(sel && sel.mat === mat && sel.i === i && sel.j === j ? null : { mat, i, j });

  const marks = target ? result.map((row, i) => row.map((v, j) => v === target[i][j])) : undefined;

  const explain =
    sel && sel.i < R && sel.j < C && op === "none" ? (
      <span className="inline-flex flex-wrap items-baseline gap-x-1">
        <span className="text-ink-soft">
          ({sel.i + 1}, {sel.j + 1}) 성분 = 제{sel.i + 1}행 제{sel.j + 1}열의 수:
        </span>
        <b className={TONE.a.text}>{fmtNum(a[sel.i][sel.j])}</b>
      </span>
    ) : sel && sel.i < R && sel.j < C ? (
      <span className="inline-flex flex-wrap items-baseline gap-x-1">
        <span className="text-ink-soft">
          ({sel.i + 1}, {sel.j + 1}) 성분:
        </span>
        {op === "scale" ? (
          <>
            <b className="text-ink">{fmtNum(k)}</b>
            <span>×</span>
            <b className={TONE.a.text}>{fmtParen(a[sel.i][sel.j])}</b>
          </>
        ) : (
          <>
            <b className={TONE.a.text}>{fmtNum(a[sel.i][sel.j])}</b>
            <span>{opSym}</span>
            <b className={TONE.b.text}>{fmtParen(b[sel.i][sel.j])}</b>
          </>
        )}
        <span>=</span>
        <b className={TONE.r.text}>{fmtNum(result[sel.i][sel.j])}</b>
      </span>
    ) : null;

  const editMat = sel && sel.mat !== "r" && canEdit(sel.mat) ? sel.mat : null;
  const editVal = editMat && sel ? (editMat === "a" ? a : b)[sel.i][sel.j] : 0;
  const setEdit = (v: number) => {
    if (!editMat || !sel) return;
    const upd = (m: Mat) => m.map((row, i) => row.map((x, j) => (i === sel.i && j === sel.j ? v : x)));
    if (editMat === "a") setA(upd(a));
    else setB(upd(b));
  };
  const editableList = (["a", "b"] as const).filter(canEdit);

  return (
    <WidgetFrame
      hint={editableList.length ? "고칠 칸을 누르고 아래 −/+로 바꿔 보세요" : op === "none" ? "칸을 눌러 몇째 행, 몇째 열인지 보세요" : "칸을 눌러 같은 자리를 찾아보세요"}
      readout={
        <>
          <Readout label="꼴">
            {R}×{C} 행렬
          </Readout>
          {explain ? <Readout tone="brand" emphasis>{explain}</Readout> : <span className="text-xs text-ink-faint">칸을 누르면 그 자리의 계산이 나와요</span>}
          {sel && <Readout label="자리">{pos(sel.i, sel.j)}</Readout>}
          {matchTarget != null && (
            <Readout label="목표" tone={matchTarget ? "good" : undefined} emphasis={matchTarget}>
              {matchTarget ? "모두 같아요" : `${result.flat().filter((v, t) => v === target!.flat()[t]).length} / ${R * C}칸 같아요`}
            </Readout>
          )}
        </>
      }
      controls={
        (p.opChoice || p.viewToggle || op === "scale" || editMat) && (
          <div className="flex w-full flex-col gap-3">
            {p.opChoice && p.ops.length > 1 && (
              <Segmented
                label="연산"
                value={op}
                onChange={(v) => setOp(v)}
                options={(p.ops as MatrixOp[]).map((o) => ({
                  value: o,
                  label: o === "add" ? `더하기 A+${B}` : o === "sub" ? `빼기 A−${B}` : "실수배 kA",
                }))}
              />
            )}
            <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
              {op === "scale" && <Stepper label="몇 배(k)" ariaLabel="k의 값" value={k} onChange={setK} min={p.kMin} max={p.kMax} tone="ink" />}
              {editMat && sel && (
                <Stepper
                  label={`${editMat === "a" ? "A" : B}의 (${sel.i + 1}, ${sel.j + 1}) 성분`}
                  ariaLabel={`${editMat === "a" ? "A" : B}의 ${pos(sel.i, sel.j)} 성분`}
                  value={editVal}
                  onChange={setEdit}
                  min={p.min}
                  max={p.max}
                  tone={editMat === "a" ? "data" : "function"}
                />
              )}
              {p.viewToggle && <Toggle label="행렬로 보기" checked={view === "matrix"} onChange={(v) => setView(v ? "matrix" : "table")} tone="algebra" />}
            </div>
          </div>
        )
      }
    >
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-3 px-1 py-2">
        {op === "scale" && <span className="text-xl font-bold text-ink">{fmtNum(k)} ×</span>}
        <Panel
          title={titleOf("a")}
          m={a}
          kind="a"
          view={view}
          rowNames={p.rowNames}
          colNames={p.colNames}
          sel={sel}
          onPick={pick("a")}
          editable={canEdit("a")}
          indexLabels={p.indexLabels}
          cellLabel={(i, j) => `A의 ${pos(i, j)}: ${fmtNum(a[i][j])}`}
        />
        {op !== "scale" && op !== "none" && (
          <>
            <span className="text-xl font-bold text-ink-soft" aria-hidden="true">
              {opSym}
            </span>
            <Panel
              title={titleOf("b")}
              m={b}
              kind="b"
              view={view}
              rowNames={p.rowNames}
              colNames={p.colNames}
              sel={sel}
              onPick={pick("b")}
              editable={canEdit("b")}
              cellLabel={(i, j) => `${B}의 ${pos(i, j)}: ${fmtNum(b[i][j])}`}
            />
          </>
        )}
        {op !== "none" && (
          <span className="text-xl font-bold text-ink-soft" aria-hidden="true">
            =
          </span>
        )}
        {op !== "none" && <Panel
          title={titleOf("r")}
          m={result}
          kind="r"
          view={view}
          rowNames={p.rowNames}
          colNames={p.colNames}
          sel={sel}
          onPick={pick("r")}
          marks={marks}
          cellLabel={(i, j) => `${opTex}의 ${pos(i, j)}: ${fmtNum(result[i][j])}`}
        />}
        {target && (
          <div className="flex items-center gap-2 border-l border-line pl-3">
            <Panel
              title={table ? "목표" : <span>목표</span>}
              m={target}
              kind="t"
              view={view}
              rowNames={p.rowNames}
              colNames={p.colNames}
              sel={sel}
              cellLabel={(i, j) => `목표의 ${pos(i, j)}: ${fmtNum(target[i][j])}`}
            />
          </div>
        )}
      </div>
    </WidgetFrame>
  );
}
