"use client";
/**
 * 주문표 × 가격표 — 고1 행렬의 곱셈.
 * 주문표(사람 × 메뉴)의 한 행과 가격표(메뉴 × 가격)의 한 열을 짝지어 ①끼리, ②끼리 곱해 더하면
 * 그 사람이 낼 돈 = 곱의 한 성분이 된다. 결과 칸을 누르면 쓰인 행과 열이 같은 번호로 빛난다.
 * 순서를 바꿔 곱해 보면(BA) 꼴이 달라지거나 값이 달라진다.
 *
 * params
 * - a, b: 곱할 두 행렬. 기본 주문표 2×2, 가격표 2×1
 * - aName, bName, pName: 표 보기 제목(기본 "주문표", "가격표", "낼 돈")
 * - aRowNames(사람), aColNames(메뉴 = B의 행 이름), bColNames(가격 종류)
 * - unit: 표 보기에서 결과 뒤에 붙일 말(예: "원")
 * - view: "table" | "matrix", viewToggle(기본 true)
 * - editable: 고칠 수 있는 행렬(["a"], ["b"], ["a","b"]), min/max(기본 −9..20), editStep(기본 1)
 * - fill: true면 결과 칸이 비어 있고 학생이 값을 써 넣는다(맞으면 ✓)
 * - orderToggle: AB / BA 순서를 바꿀 수 있는지(기본 false)
 * - compare: AB와 BA를 위아래로 함께 보여 준다(기본 false)
 *
 * onState: { a, b, ab, ba, order, focus, entries, fillCorrect, commute }
 *  - ab, ba: 곱(곱할 수 없으면 null). order: 지금 보이는 순서("AB" | "BA")
 *  - focus: { which: "ab" | "ba", i, j } 누른 결과 칸(0부터)
 *  - entries: fill 모드에서 써 넣은 값(빈칸 null), fillCorrect: 모두 맞게 썼는지
 *  - commute: AB와 BA를 둘 다 곱할 수 있고 서로 같은지
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stepper, Tex, Toggle, WidgetFrame, fmtNum, fmtParen, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "주문표 × 가격표",
  description: "한 행과 한 열을 짝지어 곱해 더하는 행렬의 곱셈을, 주문표와 가격표로 만져 봐요.",
  strand: "algebra",
  lab: true,
};

type Mat = number[][];
type Which = "ab" | "ba";
type Focus = { which: Which; i: number; j: number };

export type MatrixReceiptParams = {
  a?: Mat;
  b?: Mat;
  aName?: string;
  bName?: string;
  pName?: string;
  aRowNames?: string[];
  aColNames?: string[];
  bColNames?: string[];
  unit?: string;
  view?: "table" | "matrix";
  viewToggle?: boolean;
  editable?: string[];
  min?: number;
  max?: number;
  editStep?: number;
  fill?: boolean;
  orderToggle?: boolean;
  compare?: boolean;
};

export interface MatrixReceiptState {
  a: Mat;
  b: Mat;
  ab: Mat | null;
  ba: Mat | null;
  order: "AB" | "BA";
  focus: Focus | null;
  entries: (number | null)[][] | null;
  fillCorrect: boolean;
  commute: boolean;
}

const clone = (m: Mat) => m.map((r) => [...r]);
const mul = (x: Mat, y: Mat): Mat | null => {
  const n = x[0]?.length ?? 0;
  if (n !== y.length) return null;
  return x.map((row) => (y[0] ?? []).map((_, j) => row.reduce((s, v, k) => s + v * y[k][j], 0)));
};
const sameMat = (x: Mat | null, y: Mat | null) =>
  !!x && !!y && x.length === y.length && x.every((r, i) => r.length === y[i].length && r.every((v, j) => v === y[i][j]));

const TONE = {
  a: { text: "text-strand-data", soft: "bg-strand-data-soft", border: "border-strand-data/40", badge: "bg-strand-data" },
  b: { text: "text-strand-function", soft: "bg-strand-function-soft", border: "border-strand-function/40", badge: "bg-strand-function" },
  p: { text: "text-brand", soft: "bg-brand-soft", border: "border-brand/40", badge: "bg-brand" },
} as const;
const BADGE = ["①", "②", "③", "④"];

type Kind = keyof typeof TONE;

function Grid({
  title,
  m,
  kind,
  rowNames,
  colNames,
  hot,
  onPick,
  picked,
  editable,
  marks,
  blank,
  label,
}: {
  title: ReactNode;
  m: (number | null)[][];
  kind: Kind;
  rowNames?: string[];
  colNames?: string[];
  /** 칸마다 짝 번호(빛나는 칸) */
  hot?: (i: number, j: number) => number | null;
  onPick?: (i: number, j: number) => void;
  picked?: (i: number, j: number) => boolean;
  editable?: boolean;
  marks?: (boolean | null)[][];
  blank?: boolean;
  label: (i: number, j: number) => string;
}) {
  const t = TONE[kind];
  const C = m[0]?.length ?? 0;
  const table = !!rowNames && !!colNames;
  const cell = (i: number, j: number) => {
    const h = hot?.(i, j) ?? null;
    const on = picked?.(i, j) ?? false;
    const v = m[i][j];
    const mark = marks?.[i]?.[j];
    const cls = `relative flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md border px-1 text-base font-bold outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 ${t.text} ${
      on ? "border-gold bg-gold-soft ring-2 ring-gold" : h != null ? `border-gold bg-gold-soft` : `${t.border} ${table ? t.soft : "bg-surface"}`
    } ${editable ? "border-dashed" : ""} ${h == null && hot && !on ? "opacity-60" : ""}`;
    const inner = (
      <>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{v == null ? (blank ? "?" : "") : fmtNum(v)}</span>
        {h != null && (
          <span className={`absolute -top-2 -left-1.5 grid size-4 place-items-center rounded-full text-[10px] leading-none text-surface ${t.badge}`} aria-hidden="true">
            {h + 1}
          </span>
        )}
        {mark != null && (
          <span className={`absolute -top-1.5 -right-1.5 grid size-4 place-items-center rounded-full text-[10px] text-surface ${mark ? "bg-good" : "bg-bad"}`} aria-hidden="true">
            {mark ? "✓" : "✗"}
          </span>
        )}
      </>
    );
    return onPick ? (
      <button key={j} type="button" aria-pressed={on} aria-label={label(i, j)} onClick={() => onPick(i, j)} className={`${cls} active:scale-95`}>
        {inner}
      </button>
    ) : (
      <div key={j} role="img" aria-label={label(i, j)} className={cls}>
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
          {colNames!.slice(0, C).map((c) => (
            <div key={c} className="px-1 text-center text-[11px] leading-tight text-ink-soft">
              {c}
            </div>
          ))}
          {m.map((row, i) => (
            <div key={i} className="contents">
              <div className="flex items-center pr-1 text-right text-[11px] leading-tight text-ink-soft">{rowNames![i]}</div>
              {row.map((_, j) => cell(i, j))}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-stretch">
          <div className="w-2 rounded-l-[12px] border-l-2 border-ink" aria-hidden="true" />
          <div className="grid gap-1 px-1 py-1.5" style={{ gridTemplateColumns: `repeat(${C}, minmax(2.75rem, auto))` }}>
            {m.map((row, i) => row.map((_, j) => cell(i, j)))}
          </div>
          <div className="w-2 rounded-r-[12px] border-r-2 border-ink" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

export default function MatrixOrderReceipt({ params, onState }: WidgetProps<MatrixReceiptParams, MatrixReceiptState>) {
  const p = withDefaults(params, {
    a: [
      [2, 1],
      [1, 3],
    ] as Mat,
    b: [[3000], [2000]] as Mat,
    aName: "주문표",
    bName: "가격표",
    pName: "낼 돈",
    aRowNames: ["지민", "서준", "하윤"] as string[],
    aColNames: ["떡볶이", "김밥", "순대"] as string[],
    bColNames: ["가격"] as string[],
    unit: "",
    view: "table" as string,
    viewToggle: true,
    editable: [] as string[],
    min: -9,
    max: 20,
    editStep: 1,
    fill: false,
    orderToggle: false,
    compare: false,
  });
  const [a, setA] = useState<Mat>(() => clone(p.a));
  const [b, setB] = useState<Mat>(() => clone(p.b));
  const [view, setView] = useState<"table" | "matrix">(p.view === "matrix" ? "matrix" : "table");
  const [order, setOrder] = useState<"AB" | "BA">("AB");
  const [focus, setFocus] = useState<Focus | null>(p.fill ? null : { which: "ab", i: 0, j: 0 });
  const [edit, setEdit] = useState<{ mat: "a" | "b"; i: number; j: number } | null>(null);
  const ab = mul(a, b);
  const ba = mul(b, a);
  const [entries, setEntries] = useState<(number | null)[][] | null>(() => (p.fill && ab ? ab.map((r) => r.map(() => null)) : null));

  const fillCorrect = !!entries && !!ab && entries.every((r, i) => r.every((v, j) => v === ab[i][j]));
  const commute = sameMat(ab, ba);
  useReportState(onState, { a, b, ab, ba, order: p.compare ? "AB" : order, focus, entries, fillCorrect, commute });

  const story = view === "table" && !p.compare;
  const rows: Which[] = p.compare ? ["ab", "ba"] : [order === "AB" ? "ab" : "ba"];
  const canEdit = (m: "a" | "b") => p.editable.includes(m);
  const editVal = edit ? (edit.mat === "a" ? a : b)[edit.i]?.[edit.j] : undefined;
  const doEdit = (v: number) => {
    if (!edit) return;
    const upd = (m: Mat) => m.map((row, i) => row.map((x, j) => (i === edit.i && j === edit.j ? v : x)));
    if (edit.mat === "a") setA(upd(a));
    else setB(upd(b));
  };
  const pos = (i: number, j: number) => `${i + 1}행 ${j + 1}열`;

  const renderRow = (which: Which) => {
    const [L, Rm, lk, rk] = which === "ab" ? [a, b, "a" as const, "b" as const] : [b, a, "b" as const, "a" as const];
    const prod = which === "ab" ? ab : ba;
    const f = focus && focus.which === which && prod && focus.i < prod.length && focus.j < (prod[0]?.length ?? 0) ? focus : null;
    const letter = (k: "a" | "b") => (k === "a" ? "A" : "B");
    const useStory = story && which === "ab";
    const titleL = useStory ? (
      <span>
        {p.aName} <span className="font-normal text-ink-faint">(<Tex>A</Tex>)</span>
      </span>
    ) : (
      <Tex>{letter(lk)}</Tex>
    );
    const titleR = useStory ? (
      <span>
        {p.bName} <span className="font-normal text-ink-faint">(<Tex>B</Tex>)</span>
      </span>
    ) : (
      <Tex>{letter(rk)}</Tex>
    );
    const titleP = useStory ? (
      <span>
        {p.pName} <span className="font-normal text-ink-faint">(<Tex>AB</Tex>)</span>
      </span>
    ) : (
      <Tex>{which === "ab" ? "AB" : "BA"}</Tex>
    );
    const fillMode = which === "ab" && !!entries;
    const shown: (number | null)[][] | null = prod ? (fillMode ? entries : prod) : null;
    const marks = fillMode && prod ? entries!.map((r, i) => r.map((v, j) => (v == null ? null : v === prod[i][j]))) : p.compare && ab && ba ? (which === "ab" ? ab : ba).map((r, i) => r.map((v, j) => v === (which === "ab" ? ba : ab)[i][j])) : undefined;
    return (
      <div key={which} className="flex flex-wrap items-center justify-center gap-x-2 gap-y-3">
        <Grid
          title={titleL}
          m={L}
          kind={lk}
          rowNames={useStory ? p.aRowNames : undefined}
          colNames={useStory ? p.aColNames : undefined}
          hot={f ? (i, j) => (i === f.i ? j : null) : undefined}
          onPick={canEdit(lk) ? (i, j) => setEdit(edit && edit.mat === lk && edit.i === i && edit.j === j ? null : { mat: lk, i, j }) : undefined}
          picked={(i, j) => !!edit && edit.mat === lk && edit.i === i && edit.j === j}
          editable={canEdit(lk)}
          label={(i, j) => `${letter(lk)}의 ${pos(i, j)}: ${fmtNum(L[i][j])}`}
        />
        <span className="text-xl font-bold text-ink-soft" aria-hidden="true">
          ×
        </span>
        <Grid
          title={titleR}
          m={Rm}
          kind={rk}
          rowNames={useStory ? p.aColNames : undefined}
          colNames={useStory ? p.bColNames : undefined}
          hot={f ? (i, j) => (j === f.j ? i : null) : undefined}
          onPick={canEdit(rk) ? (i, j) => setEdit(edit && edit.mat === rk && edit.i === i && edit.j === j ? null : { mat: rk, i, j }) : undefined}
          picked={(i, j) => !!edit && edit.mat === rk && edit.i === i && edit.j === j}
          editable={canEdit(rk)}
          label={(i, j) => `${letter(rk)}의 ${pos(i, j)}: ${fmtNum(Rm[i][j])}`}
        />
        <span className="text-xl font-bold text-ink-soft" aria-hidden="true">
          =
        </span>
        {shown ? (
          <Grid
            title={titleP}
            m={shown}
            kind="p"
            rowNames={useStory ? p.aRowNames : undefined}
            colNames={useStory ? p.bColNames : undefined}
            onPick={(i, j) => setFocus(f && f.i === i && f.j === j ? null : { which, i, j })}
            picked={(i, j) => !!f && f.i === i && f.j === j}
            marks={marks}
            blank={fillMode}
            label={(i, j) => `${which === "ab" ? "AB" : "BA"}의 ${pos(i, j)}: ${shown[i][j] == null ? "비어 있음" : fmtNum(shown[i][j]!)}`}
          />
        ) : (
          <div className="max-w-[12rem] rounded-lg border border-dashed border-bad/50 bg-bad-soft px-3 py-2 text-center text-xs text-bad">
            곱할 수 없어요. 왼쪽 행렬의 열이 {L[0]?.length ?? 0}개, 오른쪽 행렬의 행이 {Rm.length}개라 짝이 맞지 않아요.
          </div>
        )}
      </div>
    );
  };

  /* 누른 칸의 계산: ①끼리 곱하고 ②끼리 곱해 더하기 */
  const f = focus;
  const fProd = f ? (f.which === "ab" ? ab : ba) : null;
  const [FL, FR, fl, fr] = f?.which === "ba" ? [b, a, "b" as const, "a" as const] : [a, b, "a" as const, "b" as const];
  const breakdown =
    f && fProd && f.i < fProd.length && f.j < (fProd[0]?.length ?? 0) ? (
      <span className="inline-flex flex-wrap items-baseline gap-x-1">
        <span className="text-ink-soft">
          ({f.i + 1}, {f.j + 1}) 성분:
        </span>
        {FL[f.i].map((v, k) => (
          <span key={k} className="inline-flex items-baseline gap-x-0.5">
            {k > 0 && <span className="mx-0.5 text-ink-soft">+</span>}
            <span className="text-[10px] text-ink-faint">{BADGE[k] ?? k + 1}</span>
            <b className={TONE[fl].text}>{fmtNum(v)}</b>
            <span className="text-ink-soft">×</span>
            <b className={TONE[fr].text}>{fmtParen(FR[k][f.j])}</b>
          </span>
        ))}
        {!(f.which === "ab" && entries) && (
          <>
            <span className="text-ink-soft">=</span>
            <b className="text-brand">{fmtNum(fProd[f.i][f.j])}</b>
            {story && f.which === "ab" && p.unit && <span className="text-ink-soft">{p.unit}</span>}
          </>
        )}
      </span>
    ) : null;

  const sizeOf = (m: Mat) => `${m.length}×${m[0]?.length ?? 0}`;
  const shapeLine = (which: Which) => {
    const [L, Rm] = which === "ab" ? [a, b] : [b, a];
    const ok = (L[0]?.length ?? 0) === Rm.length;
    return (
      <span className="inline-flex items-baseline">
        <span>({L.length}×</span>
        <b className={ok ? "text-good" : "text-bad"}>{L[0]?.length ?? 0}</b>
        <span>)(</span>
        <b className={ok ? "text-good" : "text-bad"}>{Rm.length}</b>
        <span>×{Rm[0]?.length ?? 0})</span>
        <span className="mx-1 text-ink-soft">→</span>
        <span>{ok ? sizeOf(mul(L, Rm)!) : "곱할 수 없음"}</span>
      </span>
    );
  };

  const fillCell = f && f.which === "ab" && entries && ab ? f : null;

  return (
    <WidgetFrame
      hint={entries ? "빈 결과 칸을 누르고 값을 써 넣어 보세요" : "결과 칸을 눌러 어느 행과 어느 열이 짝지어지는지 보세요"}
      readout={
        <>
          {breakdown ? <Readout tone="brand" emphasis>{breakdown}</Readout> : <span className="text-xs text-ink-faint">결과 칸을 누르면 계산이 나와요</span>}
          {rows.map((w) => (
            <Readout key={w} label={w === "ab" ? "AB의 꼴" : "BA의 꼴"}>
              {shapeLine(w)}
            </Readout>
          ))}
          {p.compare && ab && ba && (
            <Readout label="AB와 BA" tone={commute ? "good" : "bad"} emphasis>
              {commute ? "같아요" : "달라요"}
            </Readout>
          )}
          {entries && (
            <Readout label="써 넣은 칸" tone={fillCorrect ? "good" : undefined} emphasis={fillCorrect}>
              {entries.flat().filter((v, t) => v != null && v === ab!.flat()[t]).length} / {entries.flat().length} 맞음
            </Readout>
          )}
        </>
      }
      controls={
        (p.viewToggle || p.orderToggle || edit || fillCell) && (
          <div className="flex w-full flex-col gap-3">
            {p.orderToggle && !p.compare && (
              <Segmented
                label="곱하는 순서"
                value={order}
                onChange={(v) => {
                  setOrder(v);
                  setFocus({ which: v === "AB" ? "ab" : "ba", i: 0, j: 0 });
                }}
                options={[
                  { value: "AB" as const, label: "A × B" },
                  { value: "BA" as const, label: "B × A (순서 바꾸기)" },
                ]}
              />
            )}
            <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
              {edit && editVal != null && (
                <Stepper
                  label={`${edit.mat === "a" ? "A" : "B"}의 (${edit.i + 1}, ${edit.j + 1}) 성분`}
                  ariaLabel={`${edit.mat === "a" ? "A" : "B"}의 ${pos(edit.i, edit.j)} 성분`}
                  value={editVal}
                  onChange={doEdit}
                  min={p.min}
                  max={p.max}
                  step={p.editStep}
                  tone={edit.mat === "a" ? "data" : "function"}
                />
              )}
              {fillCell && (
                <label className="flex flex-col gap-1 text-sm text-ink-soft">
                  <span>
                    AB의 ({fillCell.i + 1}, {fillCell.j + 1}) 성분
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label={`AB의 ${pos(fillCell.i, fillCell.j)} 성분 써 넣기`}
                    value={entries![fillCell.i][fillCell.j] ?? ""}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/[,\s]/g, "").replace("−", "-");
                      const v = raw === "" || raw === "-" ? null : Number(raw);
                      if (v != null && !Number.isFinite(v)) return;
                      setEntries(entries!.map((r, i) => r.map((x, j) => (i === fillCell.i && j === fillCell.j ? v : x))));
                    }}
                    className="h-11 w-32 rounded-lg border border-line bg-surface px-3 text-lg font-semibold text-ink outline-none focus-visible:ring-4 focus-visible:ring-brand/30"
                  />
                </label>
              )}
              {p.viewToggle && !p.compare && (
                <Toggle label="행렬로 보기" checked={view === "matrix"} onChange={(v) => setView(v ? "matrix" : "table")} tone="algebra" />
              )}
            </div>
          </div>
        )
      }
    >
      <div className="flex flex-col gap-4 px-1 py-2">{rows.map(renderRow)}</div>
    </WidgetFrame>
  );
}
