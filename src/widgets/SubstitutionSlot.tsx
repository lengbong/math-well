"use client";
/**
 * 대입법 끼워 넣기: ① y = (x에 대한 식)을 ②의 y 자리에 통째로 끼워 넣는다.
 * ②에서 어느 문자 자리에 넣을지는 학생이 직접 누른다. 넣고 나면 미지수가 하나뿐인 일차방정식이 되고,
 * 괄호 풀기 → 정리 → ①에 다시 대입의 순서로 해를 구한다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Tex, WidgetFrame, cleanFloat, texFrac, texParen, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "대입법 끼워 넣기",
  description: "한 식을 다른 식의 문자 자리에 통째로 끼워 넣어 미지수를 하나로 줄여요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - solvedFor: ①이 어느 문자에 대해 풀려 있는지. "y"(기본) | "x"
 * - k, c: ① — solvedFor가 "y"면 y = kx + c, "x"면 x = ky + c. 기본 2, 1
 * - eq: ② [a, b, d] — ax + by = d (정수). 기본 [3, 1, 11]
 *
 * onState: { stage, substituted, solved, x, y, mistakes }
 *   stage 0 = 자리 고르기, 1 = 끼워 넣음, 2 = 괄호 풂, 3 = 한 미지수 구함, 4 = 나머지도 구함(solved)
 */
type Params = { solvedFor?: "x" | "y"; k?: number; c?: number; eq?: [number, number, number] };
export interface SubstitutionState {
  stage: number;
  substituted: boolean;
  solved: boolean;
  x: number | null;
  y: number | null;
  mistakes: number;
}

/** [계수, 문자("" = 상수)] 목록 → KaTeX */
function poly(terms: [number, string][]): string {
  let out = "";
  for (const [k, v] of terms) {
    if (k === 0) continue;
    const a = Math.abs(k);
    const body = v ? `${a === 1 ? "" : texFrac(a)}${v}` : texFrac(a);
    out += out ? ` ${k < 0 ? "-" : "+"} ${body}` : `${k < 0 ? "-" : ""}${body}`;
  }
  return out || "0";
}

export default function SubstitutionSlot({ params, onState }: WidgetProps<Params, SubstitutionState>) {
  const p = withDefaults(params, { solvedFor: "y" as string, k: 2, c: 1, eq: [3, 1, 11] as number[] });
  const okEq = p.eq.length === 3 && p.eq.every((v) => Number.isInteger(v));
  const v0 = p.solvedFor === "x" ? "x" : "y";
  const coefOf = (eq: number[], v: string) => (v === "x" ? eq[0] : eq[1]);
  const o0 = v0 === "x" ? "y" : "x";
  const good = okEq && Number.isInteger(p.k) && Number.isInteger(p.c) && p.k !== 0 && coefOf(p.eq, v0) !== 0 && coefOf(p.eq, o0) + coefOf(p.eq, v0) * p.k !== 0;
  const v = good ? v0 : "y";
  const o = v === "x" ? "y" : "x";
  const k = good ? p.k : 2;
  const c = good ? p.c : 1;
  const eq = good ? p.eq : [3, 1, 11];
  const T = coefOf(eq, v); // 끼워 넣을 문자의 계수
  const O = coefOf(eq, o);
  const D = eq[2];

  const [stage, setStage] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [miss, setMiss] = useState(false);

  const K = O + T * k;
  const oVal = cleanFloat((D - T * c) / K);
  const vVal = cleanFloat(k * oVal + c);
  const X = v === "x" ? vVal : oVal;
  const Y = v === "y" ? vVal : oVal;
  const solved = stage >= 4;
  useReportState(onState, { stage, substituted: stage >= 1, solved, x: solved ? X : null, y: solved ? Y : null, mistakes });

  const exprTex = poly([[k, o], [c, ""]]);
  const oneTex = `${v} = ${exprTex}`;
  const twoTex = poly([[eq[0], "x"], [eq[1], "y"]]) + ` = ${D}`;
  const tap = (which: string) => {
    if (which === v) {
      setStage(1);
      setMiss(false);
    } else {
      setMistakes((m) => m + 1);
      setMiss(true);
    }
  };

  // ②를 조각으로: 첫 항, 둘째 항(부호 포함)
  const pieces: { varName: "x" | "y"; coef: number }[] = [
    { varName: "x", coef: eq[0] },
    { varName: "y", coef: eq[1] },
  ];
  const shown = pieces.filter((t) => t.coef !== 0);
  const pieceTex = (t: { varName: string; coef: number }, lead: boolean, inner?: string) => {
    const a = Math.abs(t.coef);
    const body = inner ? `${a === 1 ? "" : a}(${inner})` : `${a === 1 ? "" : a}${t.varName}`;
    return `${t.coef < 0 ? "-" : lead ? "" : "+"}${lead ? "" : "\\,"}${body}`;
  };

  let main: ReactNode;
  if (stage === 0) {
    main = (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {shown.map((t, i) => (
          <button
            key={t.varName}
            type="button"
            onClick={() => tap(t.varName)}
            aria-label={`②의 ${t.varName} 자리에 ①을 넣기`}
            className="min-h-11 min-w-11 touch-manipulation rounded-xl border-2 border-dashed border-strand-algebra bg-surface px-3 text-xl font-semibold text-ink outline-none transition hover:bg-strand-algebra-soft focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95"
          >
            <Tex>{pieceTex(t, i === 0)}</Tex>
          </button>
        ))}
        <span className="text-xl font-semibold text-ink">
          <Tex>{`= ${D}`}</Tex>
        </span>
      </div>
    );
  } else if (stage === 1) {
    main = (
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-xl font-semibold text-ink">
        {shown.map((t, i) =>
          t.varName === v ? (
            <span key={t.varName} className="rounded-xl bg-gold-soft px-2 py-1.5 ring-2 ring-gold">
              <Tex>{pieceTex(t, i === 0, exprTex)}</Tex>
            </span>
          ) : (
            <span key={t.varName}>
              <Tex>{pieceTex(t, i === 0)}</Tex>
            </span>
          ),
        )}
        <Tex>{`= ${D}`}</Tex>
      </div>
    );
  } else {
    const expanded = `${poly([[O, o], [T * k, o], [T * c, ""]])} = ${D}`;
    const combined = `${poly([[K, o]])} = ${texFrac(D - T * c)}`;
    main = (
      <div className="flex flex-col items-center gap-1.5 text-ink">
        <span className={stage === 2 ? "text-xl font-semibold" : "text-base text-ink-faint"}>
          <Tex>{expanded}</Tex>
        </span>
        {stage >= 3 && (
          <span className={stage === 3 ? "text-xl font-semibold" : "text-base text-ink-faint"}>
            <Tex>{`${combined} \\;\\Rightarrow\\; ${o} = ${texFrac(oVal)}`}</Tex>
          </span>
        )}
        {stage >= 4 && (
          <span className="rounded-card bg-good-soft px-3 py-1.5 text-xl font-semibold text-good">
            <Tex>{`${v} = ${k === 1 ? "" : k === -1 ? "-" : `${k} \\times `}${texParen(oVal, { frac: true })}${c === 0 ? "" : ` ${c < 0 ? "-" : "+"} ${Math.abs(c)}`} = ${texFrac(vVal)}`}</Tex>
          </span>
        )}
      </div>
    );
  }

  const NEXT = ["", "괄호 풀기", "정리해서 풀기", "①에 대입하기"];
  const NOTE = [
    `①은 ${v}를 ${o}에 대한 식으로 나타낸 거예요. ②에서 ①을 끼워 넣을 자리를 눌러 보세요.`,
    `${v} 자리에 ①의 식이 괄호째 들어갔어요. 이제 ②에는 ${o}만 남았어요.`,
    "분배법칙으로 괄호를 풀었어요.",
    `동류항을 정리하고 양변을 ${o}의 계수로 나눴어요.`,
    `구한 ${o}의 값을 ①에 넣어 ${v}도 구했어요.`,
  ];

  return (
    <WidgetFrame
      hint={stage === 0 ? "②에서 ①을 넣을 문자를 눌러 보세요" : undefined}
      readout={
        <>
          <Readout label="미지수의 개수" tone={stage >= 1 ? "good" : undefined} emphasis={stage >= 1}>
            {stage === 0 ? "②에 2개" : "1개로 줄었어요"}
          </Readout>
          {solved && (
            <Readout tone="good" emphasis>
              해 <Tex>{`x = ${texFrac(X)},\\ y = ${texFrac(Y)}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex flex-wrap gap-2">
          {stage >= 1 && stage <= 3 && (
            <KitButton variant="primary" tone="algebra" onClick={() => setStage(stage + 1)}>
              {NEXT[stage]}
            </KitButton>
          )}
          <KitButton
            variant="ghost"
            onClick={() => {
              setStage((s) => Math.max(0, s - 1));
              setMiss(false);
            }}
            disabled={stage === 0}
          >
            되돌리기
          </KitButton>
          <KitButton
            variant="ghost"
            onClick={() => {
              setStage(0);
              setMiss(false);
            }}
            disabled={stage === 0}
          >
            처음으로
          </KitButton>
        </div>
      }
      footer={
        <p className="text-ink">
          {miss && stage === 0 ? `①은 "${v} = …" 꼴이에요. ${v}와 같은 식이니까 ${v}가 있는 자리에만 넣을 수 있어요.` : NOTE[stage]}
        </p>
      }
    >
      <div className="flex flex-col items-center gap-3 px-1 py-4">
        <div className="flex items-center gap-3">
          <span className="text-sm text-ink-faint">①</span>
          <span className="rounded-xl bg-gold-soft px-3 py-1.5 text-xl font-semibold text-ink ring-2 ring-gold">
            <Tex>{oneTex}</Tex>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-ink-faint">②</span>
          <span className={`text-xl font-semibold ${stage === 0 ? "sr-only" : "text-ink-faint"}`}>
            <Tex>{twoTex}</Tex>
          </span>
          {stage === 0 && main}
        </div>
        {stage >= 1 && (
          <>
            <span className="text-ink-faint" aria-hidden="true">
              ↓
            </span>
            {main}
          </>
        )}
      </div>
    </WidgetFrame>
  );
}
