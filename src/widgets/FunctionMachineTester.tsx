"use client";
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stepper, Tex, WidgetFrame, clamp, cleanFloat, fmtFrac, isLocked, texFrac, texLinear, useReportState, withDefaults, josa } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "함수 기계 시험기",
  description: "기계에 x를 넣어 y가 몇 개 나오는지 모아 보며, 하나씩만 나오는 관계(함수)를 가려내요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - rules: 기계 목록. 각 항목은
 *     { kind: "linear", a, b }      y = ax + b            (함수)
 *     { kind: "inverse", k }        y = k/x               (함수)
 *     { kind: "remainder", m }      x를 m으로 나눈 나머지   (함수)
 *     { kind: "divisorCount" }      x의 약수의 개수         (함수)
 *     { kind: "divisors" }          x의 약수               (함수 아님)
 *     { kind: "absolute" }          절댓값이 x인 수         (함수 아님)
 *     { kind: "lessThan" }          x보다 작은 자연수       (함수 아님)
 *   기본: [linear 2x, divisors]
 * - rule: 처음 고를 기계 번호(0부터). 기본 0
 * - x: 처음 넣을 수. xRange: [최소, 최대]. 기본 1, [1, 8]. (최대 12)
 * - notation: true면 y 대신 f(x) 표기로 읽어 준다(함수인 기계에서만). 기본 false
 * - hidden: true면 기계의 규칙을 가린다(수수께끼 기계). 기본 false
 * - lock: true | ["rule", "x"]
 *
 * onState: { rule, kind, x, outputs: number[], count, value: number|null, tried: number[], triedCount, isFunction }
 *   value는 y가 딱 하나일 때 그 값. tried는 지금 기계에 넣어 본 x들(작은 수부터).
 */
type Rule = { kind: string; a?: number; b?: number; k?: number; m?: number };
type Params = { rules?: Rule[]; rule?: number; x?: number; xRange?: [number, number]; notation?: boolean; hidden?: boolean; lock?: boolean | string[] };

export interface FunctionMachineTesterState {
  rule: number;
  kind: string;
  x: number;
  outputs: number[];
  count: number;
  value: number | null;
  tried: number[];
  triedCount: number;
  isFunction: boolean;
}

const KINDS = ["linear", "inverse", "remainder", "divisorCount", "divisors", "absolute", "lessThan"];
const FUNCTION_KINDS = ["linear", "inverse", "remainder", "divisorCount"];
const DEFAULT_RULES: Rule[] = [{ kind: "linear", a: 2, b: 0 }, { kind: "divisors" }];

const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
const divisorsOf = (n: number) => (n >= 1 ? Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0) : []);

function outputsOf(r: Rule, x: number): number[] {
  switch (r.kind) {
    case "linear":
      return [cleanFloat(num(r.a, 1) * x + num(r.b, 0))];
    case "inverse":
      return x === 0 ? [] : [cleanFloat(num(r.k, 12) / x)];
    case "remainder": {
      const m = Math.max(2, Math.round(num(r.m, 3)));
      return [((x % m) + m) % m];
    }
    case "divisorCount":
      return [divisorsOf(x).length];
    case "divisors":
      return divisorsOf(x);
    case "absolute":
      return x < 0 ? [] : x === 0 ? [0] : [-x, x];
    case "lessThan":
      return x > 1 ? Array.from({ length: x - 1 }, (_, i) => i + 1) : [];
    default:
      return [];
  }
}

function ruleLabel(r: Rule): ReactNode {
  switch (r.kind) {
    case "linear":
      return <Tex>{texLinear(num(r.a, 1), num(r.b, 0), { frac: true })}</Tex>;
    case "inverse":
      return <Tex>{`y = \\frac{${texFrac(num(r.k, 12))}}{x}`}</Tex>;
    case "remainder":
      return (
        <>
          <Tex>x</Tex>를 {josa(Math.max(2, Math.round(num(r.m, 3))), "으로/로")} 나눈 나머지
        </>
      );
    case "divisorCount":
      return (
        <>
          <Tex>x</Tex>의 약수의 개수
        </>
      );
    case "divisors":
      return (
        <>
          <Tex>x</Tex>의 약수
        </>
      );
    case "absolute":
      return (
        <>
          절댓값이 <Tex>x</Tex>인 수
        </>
      );
    default:
      return (
        <>
          <Tex>x</Tex>보다 작은 자연수
        </>
      );
  }
}

const Arrow = () => (
  <svg viewBox="0 0 28 16" className="h-4 w-5 shrink-0 text-ink-faint sm:w-7" aria-hidden="true">
    <path d="M1 8h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M27 8l-8-5v10z" fill="currentColor" />
  </svg>
);

export default function FunctionMachineTester({ params, onState }: WidgetProps<Params, FunctionMachineTesterState>) {
  const p = withDefaults(params, {
    rules: DEFAULT_RULES as Rule[],
    rule: 0,
    x: 1,
    xRange: [1, 8] as number[],
    notation: false,
    hidden: false,
    lock: false as boolean | string[],
  });
  const rules = p.rules.filter((r) => r && typeof r === "object" && KINDS.includes(r.kind));
  const list = rules.length ? rules : DEFAULT_RULES;
  const lo = Math.round(num(p.xRange[0], 1));
  const hi = clamp(Math.round(num(p.xRange[1], 8)), lo + 1, 12);

  const [ri, setRi] = useState(() => clamp(Math.round(p.rule), 0, list.length - 1));
  const [x, setX] = useState(() => clamp(Math.round(p.x), lo, hi));
  // 기계마다 넣어 본 x들
  const [triedBy, setTriedBy] = useState<Record<number, number[]>>(() => ({ [clamp(Math.round(p.rule), 0, list.length - 1)]: [clamp(Math.round(p.x), lo, hi)] }));

  const rule = list[ri];
  const outputs = outputsOf(rule, x);
  const tried = [...(triedBy[ri] ?? [])].sort((u, v) => u - v);
  const isFunction = FUNCTION_KINDS.includes(rule.kind);
  const value = outputs.length === 1 ? outputs[0] : null;
  const fx = p.notation && isFunction;

  const remember = (r: number, v: number) => setTriedBy((t) => ((t[r] ?? []).includes(v) ? t : { ...t, [r]: [...(t[r] ?? []), v] }));
  const changeX = (v: number) => {
    setX(v);
    remember(ri, v);
  };
  const changeRule = (r: number) => {
    setRi(r);
    remember(r, x);
  };

  useReportState(onState, { rule: ri, kind: rule.kind, x, outputs, count: outputs.length, value, tried, triedCount: tried.length, isFunction });

  const broken = tried.filter((t) => outputsOf(rule, t).length !== 1);
  const chip = "inline-flex min-h-10 min-w-10 items-center justify-center rounded-full px-2.5 text-base font-semibold";

  return (
    <WidgetFrame
      hint="x를 바꿔 넣으며 y가 몇 개 나오는지 보세요"
      readout={
        <>
          {fx && value != null ? (
            <Readout tone="function" emphasis>
              <Tex>{`f(${x}) = ${texFrac(value)}`}</Tex>
            </Readout>
          ) : (
            <Readout label={`x = ${fmtFrac(x)}일 때 y의 값`} tone={outputs.length === 1 ? "function" : "bad"} emphasis>
              {outputs.length === 0 ? "없어요" : `${outputs.length}개`}
            </Readout>
          )}
          {tried.length >= 3 &&
            (broken.length ? (
              <Readout label="넣어 본 수 가운데" tone="bad">
                y가 하나로 정해지지 않는 x가 있어요
              </Readout>
            ) : (
              <Readout label="넣어 본 수는" tone="good">
                모두 y가 하나씩 정해졌어요
              </Readout>
            ))}
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "x") && <Stepper label={<Tex>x</Tex>} ariaLabel="넣는 수 x" value={x} onChange={changeX} min={lo} max={hi} tone="function" />}
          {list.length > 1 && !isLocked(p.lock, "rule") && (
            <Segmented
              label="기계 고르기"
              value={ri}
              onChange={changeRule}
              tone="function"
              options={list.map((r, i) => ({ value: i, label: p.hidden ? `기계 ${i + 1}` : ruleLabel(r), ariaLabel: `기계 ${i + 1}` }))}
            />
          )}
        </>
      }
      footer={
        <div className="w-0 min-w-full overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-center text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
            <caption className="sr-only">지금까지 넣어 본 x와 나온 y</caption>
            <tbody>
              <tr>
                <th scope="row" className="w-12 border border-line bg-sunken px-2 py-1.5 font-semibold text-ink">
                  <Tex>x</Tex>
                </th>
                {tried.map((t) => (
                  <td key={t} className={`min-w-11 border border-line px-2 py-1.5 ${t === x ? "bg-gold-soft font-semibold text-ink" : "text-ink-soft"}`}>
                    {fmtFrac(t)}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="border border-line bg-sunken px-2 py-1.5 font-semibold text-ink">
                  <Tex>{fx ? "f(x)" : "y"}</Tex>
                </th>
                {tried.map((t) => {
                  const o = outputsOf(rule, t);
                  return (
                    <td key={t} className={`border border-line px-2 py-1.5 ${o.length === 1 ? "text-ink" : "bg-bad-soft font-semibold text-bad"}`}>
                      {o.length ? o.map((v) => fmtFrac(v)).join(", ") : "없음"}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      }
    >
      <div className="flex items-center justify-center gap-1.5 px-1 py-4 sm:gap-3" role="img" aria-label={`기계에 ${josa(x, "을/를")} 넣으면 ${outputs.length ? outputs.join(", ") : "아무것도 안"} 나와요`}>
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs text-ink-faint">넣는 수</span>
          <span className={`${chip} bg-gold-soft text-ink`}>
            <Tex>{texFrac(x)}</Tex>
          </span>
        </div>
        <Arrow />
        <div className="flex min-h-24 min-w-24 max-w-44 max-[360px]:min-w-20 flex-col items-center justify-center gap-1 rounded-card border-2 border-strand-function bg-strand-function-soft px-3 py-2 text-center">
          <span className="text-xs text-ink-faint">{list.length > 1 ? `기계 ${ri + 1}` : "기계"}</span>
          <span className="text-sm font-semibold text-ink sm:text-base">{p.hidden ? "?" : ruleLabel(rule)}</span>
        </div>
        <Arrow />
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs text-ink-faint">나오는 수</span>
          <div className="flex max-w-28 flex-wrap justify-center gap-1 sm:max-w-40">
            {outputs.length === 0 ? (
              <span className={`${chip} border border-dashed border-bad text-sm text-bad`}>없음</span>
            ) : (
              outputs.map((v) => (
                <span key={v} className={`${chip} ${outputs.length === 1 ? "bg-strand-function text-surface" : "bg-bad-soft text-bad"}`}>
                  <Tex>{texFrac(v)}</Tex>
                </span>
              ))
            )}
          </div>
        </div>
      </div>
    </WidgetFrame>
  );
}
