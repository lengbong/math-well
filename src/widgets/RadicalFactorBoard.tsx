"use client";
/**
 * 근호 안의 소인수 타일(중3 근호를 포함한 식의 곱셈과 나눗셈).
 * 근호 안의 수를 소인수 타일로 펼쳐 둔다. 같은 소인수 두 개(짝)를 누르면 근호 밖으로 하나가 나오고(√(p²×q) = p√q),
 * 근호 밖의 수를 누르면 짝이 되어 근호 안으로 들어간다. 두 근호를 하나로 합치면 타일이 한 근호 안에 모이고(√a×√b = √ab),
 * 나눗셈에서는 분자·분모의 같은 타일을 지운다(√a÷√b = √(a/b)). 어림값은 어떤 조작을 해도 그대로다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Tex, WidgetFrame, fmtNum, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "근호 안의 소인수 타일",
  description: "근호 안의 소인수를 짝지어 밖으로 꺼내고, 두 근호를 하나로 합쳐요. 값은 그대로일까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - mode: "simplify"(기본. 근호 하나) | "multiply"(두 근호의 곱) | "divide"(두 근호의 나눗셈)
 * - n, coef: simplify의 근호 안 수와 근호 밖 수. 기본 12, 1  (coef√n)
 * - left, right: multiply의 두 식 [근호 밖, 근호 안]. 기본 [1, 6], [1, 15]
 * - top, bottom: divide의 나뉠 수·나누는 수의 근호 안 수. 기본 30, 6
 *
 * onState: { mode, merged, coef, inside, bottom, simplest }
 *   merged = 하나의 근호로 합쳤는지(simplify는 늘 true). merged일 때 coef√(inside/bottom), 아니면 coef = inside = bottom = 0.
 *   simplest = 합쳤고, 분모가 없고, 근호 안에 제곱인 인수가 남지 않았는지
 */
type Mode = "simplify" | "multiply" | "divide";
type Params = { mode?: Mode; n?: number; coef?: number; left?: number[]; right?: number[]; top?: number; bottom?: number };
export type RadicalFactorBoardState = { mode: Mode; merged: boolean; coef: number; inside: number; bottom: number; simplest: boolean };

type Group = { coef: number[]; top: number[]; bottom: number[] };

const factor = (v: number) => {
  const out: number[] = [];
  let m = Math.max(1, Math.round(Math.abs(v)));
  for (let p = 2; p * p <= m; p++) {
    while (m % p === 0) {
      out.push(p);
      m /= p;
    }
  }
  if (m > 1) out.push(m);
  return out;
};
const prod = (xs: number[]) => xs.reduce((s, x) => s * x, 1);
const without = (xs: number[], p: number, k = 1) => {
  const r = [...xs];
  for (let i = 0; i < k; i++) r.splice(r.indexOf(p), 1);
  return r;
};
const count = (xs: number[], p: number) => xs.filter((x) => x === p).length;
const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);
const squarefree = (v: number) => {
  for (let p = 2; p * p <= v; p++) if (v % (p * p) === 0) return false;
  return true;
};

const groupTex = (g: Group) => {
  const C = prod(g.coef), T = prod(g.top), B = prod(g.bottom);
  if (T === 1 && B === 1) return `${C}`;
  const inner = B === 1 ? `${T}` : `\\dfrac{${T}}{${B}}`;
  return `${C === 1 ? "" : C}\\sqrt{${inner}}`;
};
const groupValue = (g: Group) => prod(g.coef) * Math.sqrt(prod(g.top) / prod(g.bottom));

const TILE: Record<number, string> = {
  2: "bg-strand-number-soft text-strand-number border-strand-number",
  3: "bg-strand-algebra-soft text-strand-algebra border-strand-algebra",
  5: "bg-strand-function-soft text-strand-function border-strand-function",
  7: "bg-strand-geometry-soft text-strand-geometry border-strand-geometry",
};
const tileClass = (p: number) => TILE[p] ?? "bg-strand-data-soft text-strand-data border-strand-data";

function initial(mode: Mode, P: { n: number; coef: number; left: number[]; right: number[]; top: number; bottom: number }): Group[] {
  const g = (c: number, n: number): Group => ({ coef: factor(c), top: factor(n), bottom: [] });
  if (mode === "multiply") return [g(P.left[0] ?? 1, P.left[1] ?? 6), g(P.right[0] ?? 1, P.right[1] ?? 15)];
  if (mode === "divide") return [g(1, P.top), g(1, P.bottom)];
  return [g(P.coef, P.n)];
}

export default function RadicalFactorBoard({ params, onState }: WidgetProps<Params, RadicalFactorBoardState>) {
  const P = withDefaults(params, { mode: "simplify" as string, n: 12, coef: 1, left: [1, 6] as number[], right: [1, 15] as number[], top: 30, bottom: 6 });
  const mode: Mode = P.mode === "multiply" || P.mode === "divide" ? P.mode : "simplify";
  const [groups, setGroups] = useState<Group[]>(() => initial(mode, P));
  const [msg, setMsg] = useState<string | null>(null);
  const merged = groups.length === 1;

  const g0 = groups[0];
  const C = merged ? prod(g0.coef) : 0;
  const T = merged ? prod(g0.top) : 0;
  const B = merged ? prod(g0.bottom) : 0;
  const simplest = merged && B === 1 && squarefree(T);
  useReportState(onState, { mode, merged, coef: C, inside: T, bottom: B, simplest });

  const op = mode === "divide" ? "\\div" : "\\times";
  const exprTex = merged ? groupTex(g0) : groups.map(groupTex).join(` ${op} `);
  const value = merged ? groupValue(g0) : mode === "divide" ? groupValue(groups[0]) / groupValue(groups[1]) : groupValue(groups[0]) * groupValue(groups[1]);

  const update = (gi: number, g: Group, note: string | null = null) => {
    setGroups((gs) => gs.map((x, i) => (i === gi ? g : x)));
    setMsg(note);
  };
  const tapTop = (gi: number, p: number) => {
    const g = groups[gi];
    if (g.bottom.includes(p)) return update(gi, { ...g, top: without(g.top, p), bottom: without(g.bottom, p) });
    if (mode === "divide" && !merged) return setMsg("먼저 두 근호를 하나로 합쳐 보세요");
    if (count(g.top, p) >= 2) return update(gi, { ...g, coef: sorted([...g.coef, p]), top: without(g.top, p, 2) });
    setMsg(`${p}의 짝이 근호 안에 없어요`);
  };
  const tapBottom = (gi: number, p: number) => {
    const g = groups[gi];
    if (g.top.includes(p)) return update(gi, { ...g, top: without(g.top, p), bottom: without(g.bottom, p) });
    setMsg(`분자에 ${p}${"013678".includes(String(p).slice(-1)) ? "이" : "가"} 없어서 지울 수 없어요`);
  };
  const tapCoef = (gi: number, p: number) => {
    const g = groups[gi];
    if (mode === "divide" && !merged) return setMsg("먼저 두 근호를 하나로 합쳐 보세요");
    update(gi, { ...g, coef: without(g.coef, p), top: sorted([...g.top, p, p]) });
  };
  const merge = () => {
    if (merged) return;
    const [a, b] = groups;
    setGroups(
      mode === "divide"
        ? [{ coef: [], top: a.top, bottom: b.top }]
        : [{ coef: sorted([...a.coef, ...b.coef]), top: sorted([...a.top, ...b.top]), bottom: [] }],
    );
    setMsg(null);
  };
  const reset = () => {
    setGroups(initial(mode, P));
    setMsg(null);
  };

  const tile = (p: number, key: string, onClick: () => void, label: string, outside = false) => (
    <button
      key={key}
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`min-h-11 min-w-11 touch-manipulation rounded-lg border-2 px-1 text-lg font-bold outline-none focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 ${outside ? "border-ink bg-surface text-ink" : tileClass(p)}`}
      style={{ fontVariantNumeric: "tabular-nums" }}
    >
      {p}
    </button>
  );

  const renderGroup = (g: Group, gi: number) => (
    <div key={gi} className="flex items-center gap-1.5">
      {g.coef.length > 0 && (
        <div className="flex flex-wrap items-center gap-1" aria-label="근호 밖">
          {g.coef.map((p, i) => tile(p, `c${i}`, () => tapCoef(gi, p), `근호 밖의 ${p}, 눌러서 근호 안으로`, true))}
        </div>
      )}
      <div className="flex items-stretch">
        <svg viewBox="0 0 20 40" preserveAspectRatio="none" className="w-5 shrink-0 self-stretch text-ink" aria-hidden="true">
          <path d="M1 25 L5 22 L10.5 38.5 L19.5 1" fill="none" stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <div className="flex min-w-11 flex-col items-center border-t-2 border-ink px-1.5 pt-1.5 pb-1">
          <div className="flex max-w-[15rem] flex-wrap justify-center gap-1">
            {g.top.length ? g.top.map((p, i) => tile(p, `t${i}`, () => tapTop(gi, p), `근호 안의 ${p}`)) : <span className="px-2 py-2 text-lg font-bold text-ink-faint">1</span>}
          </div>
          {g.bottom.length > 0 && (
            <>
              <div className="my-1 h-0.5 w-full bg-ink" />
              <div className="flex max-w-[15rem] flex-wrap justify-center gap-1">{g.bottom.map((p, i) => tile(p, `b${i}`, () => tapBottom(gi, p), `분모의 ${p}`))}</div>
            </>
          )}
          {g.bottom.length === 0 && mode === "divide" && merged && <div className="sr-only">분모가 모두 지워졌어요</div>}
        </div>
      </div>
    </div>
  );

  const hint =
    mode === "simplify"
      ? "같은 수 두 개가 있는 타일을 누르면 근호 밖으로 나와요. 밖의 수를 누르면 안으로 들어가요"
      : merged
        ? mode === "divide"
          ? "분자와 분모에 같은 타일이 있으면 눌러서 지워요. 그다음 짝을 밖으로 꺼내요"
          : "짝이 있는 타일을 눌러 근호 밖으로 꺼내 보세요"
        : "두 근호를 하나로 합쳐 보세요";

  return (
    <WidgetFrame
      hint={hint}
      readout={
        <>
          <Readout tone="number" emphasis>
            <Tex>{exprTex}</Tex>
          </Readout>
          <Readout label="어림값" tone="ink">
            {fmtNum(value, { digits: 4 })}
          </Readout>
          {simplest && mode !== "simplify" ? <Readout tone="good">가장 간단한 꼴이에요</Readout> : null}
          {simplest && mode === "simplify" ? <Readout tone="good">근호 안에 짝이 남지 않았어요</Readout> : null}
          {msg && <Readout tone="bad">{msg}</Readout>}
        </>
      }
      controls={
        <>
          {!merged && (
            <KitButton variant="primary" tone="number" onClick={merge}>
              하나의 근호로 합치기
            </KitButton>
          )}
          <KitButton variant="ghost" onClick={reset}>
            처음으로
          </KitButton>
        </>
      }
    >
      <div className="flex min-h-24 flex-wrap items-center justify-center gap-x-3 gap-y-2 py-2" role="group" aria-label="근호 안의 소인수 타일">
        {groups.map((g, gi) => (
          <div key={gi} className="flex items-center gap-3">
            {gi > 0 && <span className="text-2xl text-ink-soft">{mode === "divide" ? "÷" : "×"}</span>}
            {renderGroup(g, gi)}
          </div>
        ))}
      </div>
    </WidgetFrame>
  );
}
