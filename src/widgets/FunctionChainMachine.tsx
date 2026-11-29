"use client";
/**
 * 함수 기계 두 대를 이어 붙인다. 앞 기계에서 나온 수가 그대로 뒤 기계에 들어간다.
 * 순서를 바꾸면(g∘f ↔ f∘g) 같은 x에서도 결과가 달라진다.
 *
 * params
 * - f, g: 기계의 규칙. { kind: "linear", a, b }(ax + b) 또는 { kind: "quadratic", a, b, c }(ax² + bx + c).
 *         기본 f(x) = x + 3, g(x) = 2x
 * - order: "gf"(f 먼저 → g, 합성함수 g∘f. 기본) | "fg"(g 먼저 → f, 합성함수 f∘g)
 * - x: 처음 넣을 수. xRange: [최소, 최대]. 기본 1, [-5, 5]
 * - edit: 학생이 고칠 수 있는 계수. ["fa", "fb", "ga", "gb"] 가운데(일차식 기계의 a, b). 기본 []
 * - editRange: 고칠 수 있는 계수의 범위 [최소, 최대]. 기본 [-6, 6]
 * - formula: 합성함수의 식을 보일지. 기본 true
 * - target: 목표 합성함수의 계수 [상수항, x의 계수, x²의 계수, …]. 주면 표에 목표 줄이 생긴다
 * - lock: true | ["order", "x"]
 *
 * onState: { order, x, mid, out, f, g, composite, tried, matchesTarget }
 *   f, g, composite는 계수 배열 [상수항, x의 계수, …]. mid는 앞 기계에서 나온 수, out은 마지막에 나온 수.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stepper, Tex, WidgetFrame, clamp, cleanFloat, fmtFrac, isLocked, texFrac, texPoly, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "이어 붙인 함수 기계",
  description: "두 함수 기계를 이어 붙여 합성함수를 만들고, 순서를 바꾸면 결과가 어떻게 달라지는지 봐요.",
  strand: "function",
  lab: true,
};

type Rule = { kind?: string; a?: number; b?: number; c?: number };
type Params = {
  f?: Rule;
  g?: Rule;
  order?: "gf" | "fg";
  x?: number;
  xRange?: number[];
  edit?: string[];
  editRange?: number[];
  formula?: boolean;
  target?: number[];
  lock?: boolean | string[];
};

export interface FunctionChainMachineState {
  order: "gf" | "fg";
  x: number;
  mid: number;
  out: number;
  f: number[];
  g: number[];
  composite: number[];
  tried: number[];
  matchesTarget: boolean;
}

const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
const trim = (c: number[]) => {
  const out = c.map(cleanFloat);
  while (out.length > 1 && out[out.length - 1] === 0) out.pop();
  return out;
};
const coeffsOf = (r: Rule, d: number[]): number[] =>
  !r || typeof r !== "object" ? d : r.kind === "quadratic" ? [num(r.c, 0), num(r.b, 0), num(r.a, 1)] : r.kind === "linear" ? [num(r.b, 0), num(r.a, 1)] : d;
const evalPoly = (c: number[], x: number) => cleanFloat(c.reduceRight((acc, k) => acc * x + k, 0));
const mul = (p: number[], q: number[]) => {
  const out = new Array<number>(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => (out[i + j] += a * b)));
  return out;
};
/** outer(inner(x))의 계수 */
const compose = (outer: number[], inner: number[]) => {
  let pow = [1];
  let out = [0];
  for (const k of outer) {
    const term = pow.map((v) => v * k);
    out = Array.from({ length: Math.max(out.length, term.length) }, (_, i) => (out[i] ?? 0) + (term[i] ?? 0));
    pow = mul(pow, inner);
  }
  return trim(out);
};
const poly = (c: number[], variable = "x") => texPoly(trim(c), { variable, frac: true }) || "0";
/** 다른 식 안에 넣을 때: 항이 하나뿐인 "x"만 괄호 없이 */
const wrap = (tex: string) => (tex === "x" ? "x" : `(${tex})`);

const Arrow = () => (
  <svg viewBox="0 0 28 16" className="h-4 w-6 shrink-0 rotate-90 text-ink-faint sm:rotate-0" aria-hidden="true">
    <path d="M1 8h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M27 8l-8-5v10z" fill="currentColor" />
  </svg>
);

export default function FunctionChainMachine({ params, onState }: WidgetProps<Params, FunctionChainMachineState>) {
  const p = withDefaults(params, {
    f: { kind: "linear", a: 1, b: 3 } as Rule,
    g: { kind: "linear", a: 2, b: 0 } as Rule,
    order: "gf" as string,
    x: 1,
    xRange: [-5, 5] as number[],
    edit: [] as string[],
    editRange: [-6, 6] as number[],
    formula: true,
    target: undefined as number[] | undefined,
    lock: false as boolean | string[],
  });
  const lo = Math.round(num(p.xRange[0], -5));
  const hi = Math.max(lo + 1, Math.round(num(p.xRange[1], 5)));
  const eLo = Math.round(num(p.editRange[0], -6));
  const eHi = Math.max(eLo + 1, Math.round(num(p.editRange[1], 6)));
  const editable = (k: string) => Array.isArray(p.edit) && p.edit.includes(k);

  const [fc, setFc] = useState(() => coeffsOf(p.f, [3, 1]));
  const [gc, setGc] = useState(() => coeffsOf(p.g, [0, 2]));
  const [order, setOrder] = useState<"gf" | "fg">(p.order === "fg" ? "fg" : "gf");
  const [x, setX] = useState(() => clamp(Math.round(p.x), lo, hi));
  const [tried, setTried] = useState<number[]>(() => [clamp(Math.round(p.x), lo, hi)]);

  const first = order === "gf" ? { name: "f", c: fc } : { name: "g", c: gc };
  const second = order === "gf" ? { name: "g", c: gc } : { name: "f", c: fc };
  const mid = evalPoly(first.c, x);
  const out = evalPoly(second.c, mid);
  const composite = compose(second.c, first.c);
  const target = Array.isArray(p.target) && p.target.every((v) => typeof v === "number") ? trim(p.target) : null;
  const matchesTarget = !!target && target.length === composite.length && target.every((v, i) => Math.abs(v - composite[i]) < 1e-9);
  const sortedTried = [...tried].sort((a, b) => a - b);

  useReportState(onState, { order, x, mid, out, f: trim(fc), g: trim(gc), composite, tried: sortedTried, matchesTarget });

  const changeX = (v: number) => {
    setX(v);
    setTried((t) => (t.includes(v) ? t : [...t, v]));
  };
  const setCoef = (which: "f" | "g", idx: number, v: number) => (which === "f" ? setFc : setGc)((c) => c.map((k, i) => (i === idx ? v : k)));

  const compName = `(${second.name} \\circ ${first.name})`;
  // 뒤 기계의 x 자리에 앞 기계의 식을 넣은 꼴. 뒤 기계가 y = x이면 괄호만 남으니 벗긴다.
  const inner = poly(first.c);
  const rawSub = poly(second.c, wrap(inner));
  const substituted = rawSub === `(${inner})` ? inner : rawSub;
  const chip = "inline-flex min-h-10 min-w-11 items-center justify-center rounded-full px-3 text-base font-semibold";
  const box = "flex min-h-20 min-w-28 flex-col items-center justify-center gap-1 rounded-card border-2 px-3 py-2 text-center";
  const steppers = (["fa", "fb", "ga", "gb"] as const).filter((k) => editable(k) && (k[0] === "f" ? fc : gc).length <= 2);

  return (
    <WidgetFrame
      hint="x를 바꿔 넣고, 기계의 순서도 바꿔 보세요"
      readout={
        <>
          <Readout tone="function" emphasis>
            <Tex>{`${compName}(${texFrac(x)}) = ${second.name}(${first.name}(${texFrac(x)})) = ${second.name}(${texFrac(mid)}) = ${texFrac(out)}`}</Tex>
          </Readout>
          {p.formula && (
            <Readout label="합성함수" tone="function">
              <Tex>{`${compName}(x) = ${substituted}${substituted !== poly(composite) ? ` = ${poly(composite)}` : ""}`}</Tex>
            </Readout>
          )}
          {target && (matchesTarget ? <Readout tone="good" emphasis>목표와 같은 함수예요!</Readout> : <Readout label="목표">아직 달라요</Readout>)}
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "x") && <Stepper label={<Tex>x</Tex>} ariaLabel="넣는 수 x" value={x} onChange={changeX} min={lo} max={hi} tone="function" />}
          {!isLocked(p.lock, "order") && (
            <Segmented
              label="기계의 순서"
              value={order}
              onChange={setOrder}
              tone="function"
              options={[
                { value: "gf", label: <>f 먼저, 그다음 g</>, ariaLabel: "f 먼저, 그다음 g" },
                { value: "fg", label: <>g 먼저, 그다음 f</>, ariaLabel: "g 먼저, 그다음 f" },
              ]}
            />
          )}
          {steppers.map((k) => {
            const which = k[0] as "f" | "g";
            const idx = k[1] === "a" ? 1 : 0;
            const c = which === "f" ? fc : gc;
            const what = idx === 1 ? "x의 계수" : "상수항";
            return (
              <Stepper
                key={k}
                label={
                  <>
                    <Tex>{which}</Tex>의 {what}
                  </>
                }
                ariaLabel={`${which}의 ${what}`}
                value={c[idx] ?? 0}
                onChange={(v) => setCoef(which, idx, v)}
                min={eLo}
                max={eHi}
                tone="gold"
              />
            );
          })}
        </>
      }
      footer={
        <div className="w-0 min-w-full overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-center text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
            <caption className="sr-only">넣어 본 x와 두 기계를 차례로 지난 결과</caption>
            <tbody>
              <tr>
                <th scope="row" className="border border-line bg-sunken px-2 py-1.5 font-semibold text-ink">
                  <Tex>x</Tex>
                </th>
                {sortedTried.map((t) => (
                  <td key={t} className={`min-w-11 border border-line px-2 py-1.5 ${t === x ? "bg-gold-soft font-semibold text-ink" : "text-ink-soft"}`}>
                    {fmtFrac(t)}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="border border-line bg-sunken px-2 py-1.5 font-semibold text-ink">
                  <Tex>{`${first.name}(x)`}</Tex>
                </th>
                {sortedTried.map((t) => (
                  <td key={t} className="border border-line px-2 py-1.5 text-ink-soft">
                    {fmtFrac(evalPoly(first.c, t))}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="border border-line bg-sunken px-2 py-1.5 font-semibold text-ink">
                  <Tex>{`${second.name}(${first.name}(x))`}</Tex>
                </th>
                {sortedTried.map((t) => (
                  <td key={t} className="border border-line px-2 py-1.5 font-semibold text-ink">
                    {fmtFrac(evalPoly(composite, t))}
                  </td>
                ))}
              </tr>
              {target && (
                <tr>
                  <th scope="row" className="border border-line bg-sunken px-2 py-1.5 font-semibold text-ink">
                    목표 <Tex>{poly(target)}</Tex>
                  </th>
                  {sortedTried.map((t) => {
                    const same = Math.abs(evalPoly(target, t) - evalPoly(composite, t)) < 1e-9;
                    return (
                      <td key={t} className={`border border-line px-2 py-1.5 font-semibold ${same ? "bg-good-soft text-good" : "bg-bad-soft text-bad"}`}>
                        {fmtFrac(evalPoly(target, t))}
                      </td>
                    );
                  })}
                </tr>
              )}
            </tbody>
          </table>
        </div>
      }
    >
      <div
        className="flex flex-col items-center justify-center gap-1.5 px-1 py-4 sm:flex-row sm:gap-2.5"
        role="img"
        aria-label={`${fmtFrac(x)}을 ${first.name}에 넣으면 ${fmtFrac(mid)}, 그것을 ${second.name}에 넣으면 ${fmtFrac(out)}`}
      >
        <div className="flex items-center gap-2 sm:flex-col sm:gap-1">
          <span className="text-xs text-ink-faint">넣는 수</span>
          <span className={`${chip} bg-gold-soft text-ink`}>
            <Tex>{texFrac(x)}</Tex>
          </span>
        </div>
        <Arrow />
        <div className={`${box} ${first.name === "f" ? "border-strand-function bg-strand-function-soft" : "border-strand-algebra bg-strand-algebra-soft"}`}>
          <span className="text-xs text-ink-faint">먼저</span>
          <span className="text-sm font-semibold text-ink sm:text-base">
            <Tex>{`${first.name}(x) = ${poly(first.c)}`}</Tex>
          </span>
        </div>
        <Arrow />
        <div className="flex items-center gap-2 sm:flex-col sm:gap-1">
          <span className="text-xs text-ink-faint">
            <Tex>{`${first.name}(${texFrac(x)})`}</Tex>
          </span>
          <span className={`${chip} border border-line bg-surface text-ink`}>
            <Tex>{texFrac(mid)}</Tex>
          </span>
        </div>
        <Arrow />
        <div className={`${box} ${second.name === "f" ? "border-strand-function bg-strand-function-soft" : "border-strand-algebra bg-strand-algebra-soft"}`}>
          <span className="text-xs text-ink-faint">그다음</span>
          <span className="text-sm font-semibold text-ink sm:text-base">
            <Tex>{`${second.name}(x) = ${poly(second.c)}`}</Tex>
          </span>
        </div>
        <Arrow />
        <div className="flex items-center gap-2 sm:flex-col sm:gap-1">
          <span className="text-xs text-ink-faint">나오는 수</span>
          <span className={`${chip} bg-ink text-surface`}>
            <Tex>{texFrac(out)}</Tex>
          </span>
        </div>
      </div>
    </WidgetFrame>
  );
}
