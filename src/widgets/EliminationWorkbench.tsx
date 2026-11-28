"use client";
/**
 * 가감법 작업대: 연립방정식의 두 식에 각각 수를 곱한 뒤 더하거나 뺀다.
 * 결과 식이 바로바로 바뀌므로, 한 미지수의 계수의 절댓값이 같아지는 순간 그 미지수가 사라진다는 것을
 * 직접 찾아낸다. 사라지면 남은 일차방정식을 풀고, 처음 식에 대입해 나머지 미지수를 구한다.
 * picture를 켜면 x를 네모, y를 동그라미로 그려 '두 묶음을 견주어 같은 것을 덜어 낸다'는 뜻을 보여 준다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Stepper, Tex, WidgetFrame, clamp, cleanFloat, isLocked, texFrac, texParen, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "가감법 작업대",
  description: "두 식에 수를 곱하고 더하거나 빼서 미지수 하나를 없애요. 언제 사라지는지 찾아보세요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - eq1, eq2: [a, b, c] — ax + by = c (정수). 기본 [2, 1, 7], [1, 1, 5]
 * - m, n: ①, ②에 곱할 수의 처음 값(1 이상). 기본 1, 1
 * - op: "add"(①+②) | "sub"(①−②). 기본 "add"
 * - maxMul: 곱할 수의 최댓값. 기본 5
 * - picture: x를 네모, y를 동그라미로 그리기(계수가 0 이상이고 작을 때만 그려짐). 기본 false
 * - xName, yName, unit: 그림 설명에 쓸 이름. 예 "사과", "배", "원"
 * - lock: true | ["m", "n", "op"]
 *
 * onState: { m, n, op, result: [A, B, C], eliminated: "x" | "y" | "both" | null, stage, solved, x, y }
 *   stage 0 = 없애는 중, 1 = 남은 식을 풂, 2 = 대입까지 끝(solved). x, y는 solved일 때만 수
 */
type Eq = [number, number, number];
type Params = {
  eq1?: Eq;
  eq2?: Eq;
  m?: number;
  n?: number;
  op?: "add" | "sub";
  maxMul?: number;
  picture?: boolean;
  xName?: string;
  yName?: string;
  unit?: string;
  lock?: boolean | string[];
};
export interface EliminationState {
  m: number;
  n: number;
  op: "add" | "sub";
  result: Eq;
  eliminated: "x" | "y" | "both" | null;
  stage: number;
  solved: boolean;
  x: number | null;
  y: number | null;
}

const D1: Eq = [2, 1, 7];
const D2: Eq = [1, 1, 5];
const okEq = (e: unknown): e is Eq => Array.isArray(e) && e.length === 3 && e.every((v) => Number.isInteger(v));

const first = (k: number, v: string) => (k === 0 ? "" : k === 1 ? v : k === -1 ? `-${v}` : `${k}${v}`);
const later = (k: number, v: string, alone: boolean) =>
  k === 0 ? "" : alone ? first(k, v) : `${k < 0 ? "-" : "+"}\\,${Math.abs(k) === 1 ? "" : Math.abs(k)}${v}`;
const eqTex = (e: Eq) => `${first(e[0], "x")} ${later(e[1], "y", e[0] === 0)} = ${e[2]}`;

export default function EliminationWorkbench({ params, onState }: WidgetProps<Params, EliminationState>) {
  const p = withDefaults(params, {
    eq1: D1 as number[],
    eq2: D2 as number[],
    m: 1,
    n: 1,
    op: "add" as string,
    maxMul: 5,
    picture: false,
    xName: "",
    yName: "",
    unit: "",
    lock: false as boolean | string[],
  });
  const valid = okEq(p.eq1) && okEq(p.eq2) && p.eq1[0] * p.eq2[1] - p.eq1[1] * p.eq2[0] !== 0;
  const e1 = (valid ? p.eq1 : D1) as Eq;
  const e2 = (valid ? p.eq2 : D2) as Eq;
  const maxMul = Math.max(2, Math.round(p.maxMul));
  const mul = (v: number) => clamp(Math.round(v), 1, maxMul);
  const [m, setMRaw] = useState(() => mul(p.m));
  const [n, setNRaw] = useState(() => mul(p.n));
  const [op, setOpRaw] = useState<"add" | "sub">(p.op === "sub" ? "sub" : "add");
  const [stage, setStage] = useState(0);
  const locked = (k: string) => isLocked(p.lock, k);
  const setM = (v: number) => (setMRaw(mul(v)), setStage(0));
  const setN = (v: number) => (setNRaw(mul(v)), setStage(0));
  const setOp = (v: "add" | "sub") => (setOpRaw(v), setStage(0));

  const s1 = e1.map((v) => v * m) as Eq;
  const s2 = e2.map((v) => v * n) as Eq;
  const sg = op === "add" ? 1 : -1;
  const R = s1.map((v, i) => v + sg * s2[i]) as Eq;
  const eliminated = R[0] === 0 && R[1] === 0 ? "both" : R[0] === 0 ? "x" : R[1] === 0 ? "y" : null;
  const one = eliminated === "x" || eliminated === "y";

  // 남은 미지수와 그 값, 대입으로 구하는 나머지
  const keep = eliminated === "x" ? "y" : "x";
  const keepVal = one ? cleanFloat(R[2] / (eliminated === "x" ? R[1] : R[0])) : 0;
  // 대입할 식: 없앤 미지수의 계수가 0이 아닌 처음 식
  const gi = eliminated === "x" ? 0 : 1;
  const base = e1[gi] !== 0 ? e1 : e2;
  const baseName = base === e1 ? "①" : "②";
  const ki = eliminated === "x" ? 1 : 0;
  const goneVal = one ? cleanFloat((base[2] - base[ki] * keepVal) / base[gi]) : 0;
  const X = eliminated === "x" ? goneVal : keepVal;
  const Y = eliminated === "x" ? keepVal : goneVal;
  const solved = one && stage >= 2;

  useReportState(onState, { m, n, op, result: R, eliminated, stage: one ? stage : 0, solved, x: solved ? X : null, y: solved ? Y : null });

  const showPic = p.picture;
  const rowLabel = (name: string, k: number) => (k === 1 ? name : `${name} \\times ${k}`);
  const subLine =
    eliminated === "x"
      ? `${first(base[0], "x")} ${base[1] < 0 ? "-" : "+"} ${Math.abs(base[1]) === 1 ? "" : `${Math.abs(base[1])} \\times `}${texParen(keepVal, { frac: true })} = ${base[2]}`
      : `${Math.abs(base[0]) === 1 ? (base[0] < 0 ? "-" : "") : `${base[0]} \\times `}${texParen(keepVal, { frac: true })} ${later(base[1], "y", false)} = ${base[2]}`;

  return (
    <WidgetFrame
      hint="곱할 수와 더하기·빼기를 바꿔 미지수 하나를 없애 보세요"
      readout={
        <>
          <Readout label={op === "add" ? "두 식을 더하면" : "두 식을 빼면"} tone="algebra">
            <Tex>{eliminated === "both" ? `0 = ${R[2]}` : eqTex(R)}</Tex>
          </Readout>
          {one ? (
            <Readout tone="good" emphasis>
              <Tex>{eliminated!}</Tex>가 사라졌어요!
            </Readout>
          ) : eliminated === "both" ? (
            <Readout tone="gold" emphasis>
              x, y가 모두 사라졌어요
            </Readout>
          ) : (
            <Readout>아직 미지수가 2개예요</Readout>
          )}
          {solved && (
            <Readout tone="good" emphasis>
              해 <Tex>{`x = ${texFrac(X)},\\ y = ${texFrac(Y)}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!locked("m") && <Stepper label="①에 곱할 수" value={m} onChange={setM} min={1} max={maxMul} tone="algebra" />}
          {!locked("n") && <Stepper label="②에 곱할 수" value={n} onChange={setN} min={1} max={maxMul} tone="algebra" />}
          {!locked("op") && (
            <div className="flex flex-col gap-1">
              <span className="text-sm text-ink-soft">두 식을</span>
              <Segmented
                label="두 식을 더할지 뺄지"
                value={op}
                onChange={setOp}
                tone="algebra"
                options={[
                  { value: "add", label: "더하기", ariaLabel: "두 식 더하기" },
                  { value: "sub", label: "빼기", ariaLabel: "두 식 빼기" },
                ]}
              />
            </div>
          )}
        </>
      }
      footer={
        one ? (
          <div className="flex flex-col gap-2 text-ink">
            <div className="flex flex-wrap items-center gap-2">
              <KitButton tone="algebra" variant={stage === 0 ? "primary" : "secondary"} onClick={() => setStage(1)} disabled={stage >= 1}>
                남은 식 풀기
              </KitButton>
              <KitButton tone="algebra" variant={stage === 1 ? "primary" : "secondary"} onClick={() => setStage(2)} disabled={stage !== 1}>
                {baseName}에 대입하기
              </KitButton>
            </div>
            {stage >= 1 && (
              <p>
                <Tex>{`${eqTex(R)} \\;\\Rightarrow\\; ${keep} = ${texFrac(keepVal)}`}</Tex>
              </p>
            )}
            {stage >= 2 && (
              <p>
                {baseName}에 대입: <Tex>{`${subLine} \\;\\Rightarrow\\; ${eliminated} = ${texFrac(goneVal)}`}</Tex>
              </p>
            )}
          </div>
        ) : eliminated === "both" ? (
          <p>{R[2] === 0 ? "0 = 0이 되었어요. 두 식이 사실은 같은 식이라는 뜻이에요." : "미지수가 다 사라지면 풀 수 없어요. 곱할 수를 바꿔 보세요."}</p>
        ) : (
          <p>한 미지수의 계수가 위아래로 어떻게 되어야 그 미지수가 사라질까요?</p>
        )
      }
    >
      <div className="flex flex-col items-center gap-3 px-1 py-4">
        {showPic && (p.xName || p.yName) && (
          <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-ink-soft">
            <span className="inline-flex items-center gap-1">
              <XTok /> {p.xName} 1개 값 <Tex>x</Tex>
              {p.unit}
            </span>
            <span className="inline-flex items-center gap-1">
              <YTok /> {p.yName} 1개 값 <Tex>y</Tex>
              {p.unit}
            </span>
          </p>
        )}
        <div className="grid grid-cols-[auto_auto] items-center gap-x-3 gap-y-2 sm:gap-x-5" role="group" aria-label="곱한 두 식과 그 결과">
          <EqRow label={rowLabel("①", m)} eq={s1} pic={showPic} />
          <EqRow label={rowLabel("②", n)} eq={s2} pic={showPic} />
          <span className="text-right text-lg font-bold text-strand-algebra" aria-hidden="true">
            {op === "add" ? "+" : "−"}
          </span>
          <span className="h-0.5 w-full min-w-40 rounded bg-ink-soft" aria-hidden="true" />
          <EqRow label="" eq={R} pic={showPic} result gone={eliminated} />
        </div>
      </div>
    </WidgetFrame>
  );
}

const XTok = () => <span className="inline-block size-4 shrink-0 rounded-[4px] bg-strand-algebra" aria-hidden="true" />;
const YTok = () => <span className="inline-block size-4 shrink-0 rounded-full bg-strand-function" aria-hidden="true" />;

function EqRow({ label, eq, pic, result, gone }: { label: string; eq: Eq; pic: boolean; result?: boolean; gone?: "x" | "y" | "both" | null }) {
  const drawable = pic && eq[0] >= 0 && eq[1] >= 0 && eq[0] + eq[1] <= 14 && eq[0] + eq[1] > 0;
  const term = (k: number, v: "x" | "y", lead: boolean) => {
    if (k === 0) {
      if (!result) return null;
      return (
        <span className="rounded bg-good-soft px-1.5 text-good line-through decoration-2 opacity-80">
          <Tex>{`0${v}`}</Tex>
        </span>
      );
    }
    return <Tex>{lead ? first(k, v) : later(k, v, false)}</Tex>;
  };
  const xLead = true;
  const yLead = eq[0] === 0 && !result;
  return (
    <>
      <span className="text-right text-sm text-ink-faint">{label && <Tex>{label}</Tex>}</span>
      <div className={`flex flex-col gap-1 rounded-card px-3 py-1.5 ${result ? (gone === "x" || gone === "y" ? "bg-good-soft" : "bg-strand-algebra-soft") : "bg-sunken/60"}`}>
        <div className="flex flex-wrap items-baseline gap-x-2 text-lg font-semibold text-ink sm:text-xl" style={{ fontVariantNumeric: "tabular-nums" }}>
          {term(eq[0], "x", xLead)}
          {term(eq[1], "y", yLead)}
          {eq[0] === 0 && eq[1] === 0 && !result && <Tex>0</Tex>}
          <Tex>{`= ${eq[2]}`}</Tex>
        </div>
        {drawable && (
          <div className="flex flex-wrap items-center gap-1" aria-hidden="true">
            {Array.from({ length: eq[0] }, (_, i) => (
              <XTok key={`x${i}`} />
            ))}
            {Array.from({ length: eq[1] }, (_, i) => (
              <YTok key={`y${i}`} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
