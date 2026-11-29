"use client";
/**
 * 괄호에서 하나씩 고르기 — 고2 확률과 통계, 이항정리(그리고 독립시행의 확률).
 * (a+b)ⁿ = (a+b)(a+b)…(a+b)를 전개하면, 괄호 n개에서 a나 b를 하나씩 골라 곱한 것이 모두 더해진다.
 * aᵏbⁿ⁻ᵏ이 되는 고르기는 "n개 괄호 중 a를 고를 괄호 k개를 정하는 방법" = ₙCₖ가지라서 그 항의 계수가 ₙCₖ이다.
 * 고른 것을 기록하면 같은 항끼리 모여 계수가 채워지고, 파스칼의 삼각형과 나란히 볼 수 있다.
 * prob를 주면 a를 "성공(확률 p)", b를 "실패(확률 1−p)"로 보고, 고르기 하나의 확률 pᵏ(1−p)ⁿ⁻ᵏ을 보여 준다.
 *
 * params
 * - n: 괄호 수(기본 3, 1~6), nControl: n을 바꿀 수 있는지(기본 true)
 * - labels: 두 글자(기본 ["a", "b"]). 예: ["앞", "뒤"]
 * - prob: a 쪽의 확률(0~1). 주면 확률 모드
 * - pascal: 파스칼의 삼각형을 보일지(기본 false)
 * - collect: "이 고르기 기록" 단추와 계수 모으기를 보일지(기본 true)
 *
 * onState: { n, picks, k, found, foundCount, total, termFound, coef }
 *  - picks: 괄호마다 고른 것("a"/"b")을 이은 글, k: 고른 a의 개수
 *  - found: 기록한 고르기, total = 2ⁿ, termFound[k]: a를 k개 고른 기록 수, coef[k] = ₙCₖ
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "괄호에서 하나씩 고르기",
  description: "(a+b)ⁿ의 괄호마다 a나 b를 골라 곱하며, 각 항의 계수가 조합의 수가 되는 까닭을 알아봐요.",
  strand: "data",
  lab: true,
};

export type H2ProbBracketPickerParams = {
  n?: number;
  nControl?: boolean;
  labels?: string[];
  prob?: number;
  pascal?: boolean;
  collect?: boolean;
};

export interface H2ProbBracketPickerState {
  n: number;
  picks: string;
  k: number;
  found: string[];
  foundCount: number;
  total: number;
  termFound: number[];
  coef: number[];
}

const choose = (n: number, k: number): number => {
  if (k < 0 || k > n) return 0;
  let v = 1;
  for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i;
  return Math.round(v);
};
const A_TEXT = "text-strand-function";
const B_TEXT = "text-strand-number";

export default function H2ProbBracketPicker({ params, onState }: WidgetProps<H2ProbBracketPickerParams, H2ProbBracketPickerState>) {
  const p = withDefaults(params, {
    n: 3,
    nControl: true,
    labels: ["a", "b"] as string[],
    prob: undefined as number | undefined,
    pascal: false,
    collect: true,
  });
  const [la, lb] = [p.labels[0] ?? "a", p.labels[1] ?? "b"];
  const probMode = typeof p.prob === "number" && p.prob > 0 && p.prob < 1;
  const pa = probMode ? (p.prob as number) : 0;
  const [n, setN] = useState(() => Math.max(1, Math.min(6, Math.round(p.n))));
  const [pick, setPick] = useState<boolean[]>(() => Array(6).fill(true)); // true = a
  const [found, setFound] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ text: string; fresh: boolean } | null>(null);

  const row = pick.slice(0, n);
  const picks = row.map((x) => (x ? "a" : "b")).join("");
  const k = row.filter(Boolean).length;
  const total = 2 ** n;
  const coef = Array.from({ length: n + 1 }, (_, j) => choose(n, j));
  const termFound = Array.from({ length: n + 1 }, (_, j) => found.filter((f) => [...f].filter((c) => c === "a").length === j).length);

  useReportState(onState, { n, picks, k, found, foundCount: found.length, total, termFound, coef });

  const flip = (i: number) => {
    setPick((arr) => arr.map((v, j) => (j === i ? !v : v)));
    setMsg(null);
  };
  const record = () => {
    if (found.includes(picks)) {
      setMsg({ text: "이미 기록한 고르기예요.", fresh: false });
      return;
    }
    setFound([...found, picks]);
    setMsg({ text: "새 고르기를 기록했어요!", fresh: true });
  };

  // aᵏ bⁿ⁻ᵏ (글자 색 = 고른 쪽 색)
  const term = (ka: number, big = false) => {
    const kb = n - ka;
    const cls = big ? "text-lg" : "";
    return (
      <span className={`whitespace-nowrap font-bold ${cls}`}>
        {ka > 0 && (
          <span className={A_TEXT}>
            {la}
            {ka > 1 && <sup>{ka}</sup>}
          </span>
        )}
        {kb > 0 && (
          <span className={B_TEXT}>
            {la.length > 1 && ka > 0 ? " " : ""}
            {lb}
            {kb > 1 && <sup>{kb}</sup>}
          </span>
        )}
      </span>
    );
  };
  const probTex = (ka: number) => {
    const q = 1 - pa;
    const parts: string[] = [];
    if (ka > 0) parts.push(`\\left(${texFracOf(pa)}\\right)^{${ka}}`);
    if (n - ka > 0) parts.push(`\\left(${texFracOf(q)}\\right)^{${n - ka}}`);
    return parts.join("");
  };

  return (
    <WidgetFrame
      hint="괄호를 눌러 고를 것을 바꿔 보세요"
      readout={
        <>
          <Readout label="고른 것을 곱하면" tone="brand" emphasis>
            {term(k, true)}
          </Readout>
          {probMode && (
            <Readout label="이렇게 될 확률">
              <Tex>{`${probTex(k)} = ${texFracOf(pa ** k * (1 - pa) ** (n - k))}`}</Tex>
            </Readout>
          )}
          {p.collect && (
            <Readout label="기록한 고르기" tone={found.length === total ? "good" : undefined} emphasis={found.length === total}>
              {found.length} / {total}
            </Readout>
          )}
          {msg && <span className={`text-xs ${msg.fresh ? "text-good" : "text-ink-faint"}`}>{msg.text}</span>}
        </>
      }
      controls={
        <div className="flex w-full flex-wrap items-end gap-x-5 gap-y-2">
          {p.nControl && (
            <Stepper
              label="괄호 수"
              ariaLabel="괄호 수"
              value={n}
              onChange={(v) => {
                setN(v);
                setFound([]);
                setMsg(null);
              }}
              min={1}
              max={6}
              unit="개"
            />
          )}
          {p.collect && (
            <div className="flex flex-wrap gap-2">
              <KitButton variant="primary" onClick={record}>
                이 고르기 기록
              </KitButton>
              <KitButton
                variant="ghost"
                onClick={() => {
                  setFound([]);
                  setMsg(null);
                }}
                disabled={found.length === 0}
              >
                기록 지우기
              </KitButton>
            </div>
          )}
        </div>
      }
      footer={
        p.pascal && (
          <div className="flex flex-col items-center gap-1">
            <div className="text-xs text-ink-soft">파스칼의 삼각형: 위의 두 수를 더하면 아래 수가 돼요</div>
            <div className="flex flex-col items-center gap-1" aria-label="파스칼의 삼각형">
              {Array.from({ length: n + 1 }, (_, m) => (
                <div key={m} className="flex gap-1">
                  {Array.from({ length: m + 1 }, (_, j) => (
                    <span
                      key={j}
                      className={`flex h-7 min-w-8 items-center justify-center rounded-md border px-1 text-sm ${
                        m === n ? (m - j === k ? "border-gold bg-gold-soft font-bold text-ink" : "border-brand bg-brand-soft font-semibold text-ink") : "border-line bg-surface text-ink-soft"
                      }`}
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {choose(m, j)}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <div className="text-xs text-ink-faint">맨 아랫줄이 괄호 {n}개일 때의 계수예요.</div>
          </div>
        )
      }
    >
      <div className="flex flex-col gap-3 px-1 py-2">
        <div className="flex flex-wrap items-center justify-center gap-1" role="group" aria-label={`괄호 ${n}개`}>
          {row.map((isA, i) => (
            <button
              key={i}
              type="button"
              onClick={() => flip(i)}
              aria-label={`${i + 1}번째 괄호: ${isA ? la : lb}. 누르면 바꿔요`}
              className="flex h-14 touch-manipulation items-center rounded-xl border border-line bg-surface px-1.5 text-lg outline-none transition hover:bg-sunken focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95"
            >
              <span className="text-ink-faint">(</span>
              <span className={`mx-0.5 rounded-md px-1 py-0.5 font-bold ${isA ? `bg-strand-function-soft ${A_TEXT} ring-2 ring-strand-function` : "text-ink-faint"}`}>{la}</span>
              <span className="text-ink-faint">+</span>
              <span className={`mx-0.5 rounded-md px-1 py-0.5 font-bold ${!isA ? `bg-strand-number-soft ${B_TEXT} ring-2 ring-strand-number` : "text-ink-faint"}`}>{lb}</span>
              <span className="text-ink-faint">)</span>
            </button>
          ))}
        </div>
        <div className="text-center text-sm text-ink-soft">
          고른 것: {row.map((isA, i) => (
            <span key={i} className={`font-bold ${isA ? A_TEXT : B_TEXT}`}>
              {i > 0 && <span className="font-normal text-ink-faint"> × </span>}
              {isA ? la : lb}
            </span>
          ))}
          <span className="text-ink-faint"> = </span>
          {term(k)}
        </div>
        {p.collect && (
          <div className="rounded-lg bg-sunken px-2 py-2">
            <div className="mb-1 text-xs text-ink-faint">같은 항끼리 모으면 (기록한 수 / 모두)</div>
            <div className="flex flex-wrap items-baseline justify-center gap-x-1 gap-y-1">
              {coef
                .map((c, j) => ({ c, j }))
                .reverse()
                .map(({ c, j }, idx) => (
                  <span key={j} className="inline-flex items-baseline gap-x-1">
                    {idx > 0 && <span className="text-ink-faint">+</span>}
                    <span
                      className={`rounded-md border px-1.5 py-0.5 ${j === k ? "border-gold bg-gold-soft" : termFound[j] === c ? "border-good bg-good-soft" : "border-line bg-surface"}`}
                    >
                      <span className="mr-0.5 text-xs text-ink-soft" style={{ fontVariantNumeric: "tabular-nums" }}>
                        {termFound[j]}/{c}
                      </span>
                      {term(j)}
                    </span>
                  </span>
                ))}
            </div>
            <div className="mt-1 text-center text-xs text-ink-soft">
              <span className={A_TEXT}>{la}</span>
              {josa(la, "을/를").slice(la.length)} {k}개 고르는 방법 = 괄호 {n}개 중 {k}개를 고르는 방법 ={" "}
              <Tex>{`{}_{${n}}\\mathrm{C}_{${k}} = ${coef[k]}`}</Tex>
            </div>
          </div>
        )}
      </div>
    </WidgetFrame>
  );
}

function texFracOf(x: number): string {
  for (let d = 1; d <= 50000; d++) {
    const m = Math.round(x * d);
    if (Math.abs(m / d - x) < 1e-12) return d === 1 ? String(m) : `\\frac{${m}}{${d}}`;
  }
  return String(x);
}
