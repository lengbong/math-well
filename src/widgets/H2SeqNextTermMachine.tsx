"use client";
/**
 * 다음 항 기계 — 고2 대수 수열의 귀납적 정의.
 * 첫째항을 넣고 '다음 항 만들기'를 누를 때마다, 기계가 바로 앞의 항에 규칙을 써서 다음 항을 내놓는다.
 * 나온 항은 다시 기계에 들어간다. 규칙: a(n+1) = p·a(n) + q, 또는 "fib"이면 a(n+2) = a(n+1) + a(n).
 * 색: 첫째항 주황, 곱하는 수 p 보라, 더하는 수 q 파랑.
 *
 * params
 * - a1(기본 1), a1Min/a1Max(−5..10), a2(fib의 둘째항, 기본 1)
 * - rule: "lin" | "fib" (기본 "lin"), p(기본 2), pMin/pMax(1..3), q(기본 1), qMin/qMax(−5..5)
 * - lock: true 또는 ["a1","p","q"] 중 일부, maxTerms(기본 8), start(처음에 보이는 항 수, 기본 1)
 *
 * onState: { rule, a1, p, q, terms, count }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, fmtNum, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "다음 항 기계",
  description: "앞의 항을 기계에 넣어 다음 항을 만들며, 첫째항과 규칙만으로 수열이 정해지는 것을 봐요.",
  strand: "algebra",
  lab: true,
};

export type H2SeqMachineParams = {
  a1?: number;
  a1Min?: number;
  a1Max?: number;
  a2?: number;
  rule?: "lin" | "fib";
  p?: number;
  pMin?: number;
  pMax?: number;
  q?: number;
  qMin?: number;
  qMax?: number;
  lock?: boolean | string[];
  maxTerms?: number;
  start?: number;
};

export interface H2SeqMachineState {
  rule: "lin" | "fib";
  a1: number;
  p: number;
  q: number;
  terms: number[];
  count: number;
}

const A = "text-gold";
const PT = "text-strand-algebra";
const QT = "text-strand-function";
const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));
const signed = (v: number) => (v < 0 ? `− ${fmtNum(-v)}` : `+ ${fmtNum(v)}`);

export default function H2SeqNextTermMachine({ params, onState }: WidgetProps<H2SeqMachineParams, H2SeqMachineState>) {
  const o = withDefaults(params, {
    a1: 1,
    a1Min: -5,
    a1Max: 10,
    a2: 1,
    rule: "lin" as "lin" | "fib",
    p: 2,
    pMin: 1,
    pMax: 3,
    q: 1,
    qMin: -5,
    qMax: 5,
    lock: false as boolean | string[],
    maxTerms: 8,
    start: 1,
  });
  const fib = o.rule === "fib";
  const [a1, setA1] = useState(() => clampInt(o.a1, o.a1Min, o.a1Max));
  const [p, setP] = useState(() => clampInt(o.p, o.pMin, o.pMax));
  const [q, setQ] = useState(() => clampInt(o.q, o.qMin, o.qMax));
  const [count, setCount] = useState(() => clampInt(o.start, fib ? 2 : 1, o.maxTerms));

  const terms: number[] = [];
  for (let i = 0; i < count; i++) {
    if (i === 0) terms.push(a1);
    else if (fib) terms.push(i === 1 ? o.a2 : terms[i - 1] + terms[i - 2]);
    else terms.push(p * terms[i - 1] + q);
  }
  useReportState(onState, { rule: o.rule as "lin" | "fib", a1, p, q, terms, count });

  const ruleNode = fib ? (
    <Tex>{"a_{n+2} = a_{n+1} + a_n"}</Tex>
  ) : (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      <Tex>{"a_{n+1} ="}</Tex>
      {p !== 1 && <b className={PT}>{p}</b>}
      <Tex>{"a_n"}</Tex>
      {q !== 0 && <b className={QT}>{signed(q)}</b>}
    </span>
  );
  const step = (i: number) => (fib ? `${fmtNum(terms[i - 2])} + ${fmtNum(terms[i - 1])}` : `${p !== 1 ? `${p} × ` : ""}${terms[i - 1] < 0 && p !== 1 ? `(${fmtNum(terms[i - 1])})` : fmtNum(terms[i - 1])} ${q !== 0 ? signed(q) : ""}`.trim());
  const full = count >= o.maxTerms;
  const reset = () => setCount(fib ? 2 : 1);

  return (
    <WidgetFrame
      hint="'다음 항 만들기'를 눌러 보세요. 나온 항이 다시 기계로 들어가요"
      readout={
        <>
          <Readout label="규칙" tone="algebra">
            {ruleNode}
          </Readout>
          <Readout label="첫째항" tone="number">
            <span className="inline-flex items-baseline gap-x-1">
              <Tex>{"a_1 ="}</Tex>
              <b className={A}>{fmtNum(a1)}</b>
              {fib && (
                <>
                  <span>,</span>
                  <Tex>{`a_2 = ${o.a2}`}</Tex>
                </>
              )}
            </span>
          </Readout>
          <Readout label="지금까지" tone="brand" emphasis>
            <Tex>{`a_{${count}} = ${terms[count - 1]}`}</Tex>
          </Readout>
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <KitButton variant="primary" onClick={() => setCount(Math.min(o.maxTerms, count + 1))} disabled={full}>
              다음 항 만들기
            </KitButton>
            <KitButton variant="ghost" onClick={reset} disabled={count <= (fib ? 2 : 1)}>
              처음부터
            </KitButton>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {!isLocked(o.lock, "a1") && (
              <Stepper label={<span className={A}>첫째항</span>} ariaLabel="첫째항" value={a1} onChange={setA1} min={o.a1Min} max={o.a1Max} tone="gold" />
            )}
            {!fib && !isLocked(o.lock, "p") && <Stepper label={<span className={PT}>곱하는 수</span>} ariaLabel="곱하는 수" value={p} onChange={setP} min={o.pMin} max={o.pMax} tone="algebra" />}
            {!fib && !isLocked(o.lock, "q") && <Stepper label={<span className={QT}>더하는 수</span>} ariaLabel="더하는 수" value={q} onChange={setQ} min={o.qMin} max={o.qMax} tone="function" />}
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-3 px-2 py-3">
        {/* 기계 */}
        <div className="mx-auto flex max-w-full items-center gap-2 rounded-xl border-2 border-strand-algebra bg-strand-algebra-soft px-3 py-2 text-sm">
          <span className="text-ink-soft">기계:</span>
          <span className="font-semibold text-ink">{fib ? "앞의 두 항을 더해요" : <>앞의 항 {p !== 1 && <b className={PT}>× {p}</b>} {q !== 0 && <b className={QT}>{signed(q)}</b>}</>}</span>
        </div>
        {/* 항의 줄 */}
        <ol className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2" aria-label="만든 항">
          {terms.map((v, i) => (
            <li key={i} className="flex items-center gap-1">
              {i > 0 && (i > 1 || !fib) && (
                <span className="flex flex-col items-center text-[10px] leading-tight text-strand-algebra">
                  <span className="whitespace-nowrap">{step(i)}</span>
                  <span aria-hidden>→</span>
                </span>
              )}
              {i === 1 && fib && <span className="text-ink-faint">,</span>}
              <span
                className={`flex min-w-12 flex-col items-center rounded-lg border-2 px-2 py-1 ${i === 0 ? "border-gold bg-gold-soft" : i === count - 1 ? "border-brand bg-brand-soft" : "border-line bg-surface"}`}
              >
                <span className="text-[10px] text-ink-faint">
                  <Tex>{`a_{${i + 1}}`}</Tex>
                </span>
                <b className="text-base text-ink" style={{ fontVariantNumeric: "tabular-nums" }}>
                  {fmtNum(v)}
                </b>
              </span>
            </li>
          ))}
          {!full && (
            <li className="flex items-center gap-1 text-ink-faint" aria-hidden>
              <span>→</span>
              <span className="rounded-lg border-2 border-dashed border-line px-3 py-2">?</span>
            </li>
          )}
        </ol>
      </div>
    </WidgetFrame>
  );
}
