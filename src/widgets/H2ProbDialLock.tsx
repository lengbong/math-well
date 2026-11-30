"use client";
/**
 * 번호 자물쇠 — 고2 확률과 통계, 중복순열.
 * 칸(다이얼)마다 같은 기호 묶음이 통째로 들어 있어서, 앞 칸에서 무엇을 골랐든 다음 칸도 n가지 그대로다.
 * 그래서 r칸 자물쇠의 번호는 n × n × … (r번) = nⁿ… 가지. "같은 것 다시 쓰기"를 끄면 순열(n, n−1, …)과 비교된다.
 * r = 2이면 모든 번호를 n×n 판으로 깔아 두어, 기록한 번호가 판을 채워 가는 모습이 보인다.
 *
 * params
 * - symbols: 다이얼에 새긴 기호(최대 10). 기본 ["1", "2", "3"]
 * - n: 처음에 쓰는 기호 수(기본 symbols 전부), nControl: n을 바꿀 수 있는지(기본 true)
 * - r: 칸 수(기본 2, 최대 5), rControl: r을 바꿀 수 있는지(기본 true)
 * - repeat: 같은 기호를 다시 써도 되는지(기본 true), repeatControl: 이것을 바꾸는 스위치를 보일지(기본 false)
 * - collect: "이 번호 기록" 단추와 기록 판을 보일지(기본 true)
 *
 * onState: { n, r, repeat, code, factors, total, found, foundCount, valid }
 *  - code: 지금 맞춘 번호(기호 배열), factors: 칸마다의 가짓수, total: 모든 번호의 수
 *  - found: 기록한 번호(기호를 이어 쓴 글), valid: 지금 번호가 규칙(repeat)에 맞는지
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, Toggle, WidgetFrame, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "번호 자물쇠",
  description: "칸마다 같은 숫자를 다시 쓸 수 있는 자물쇠로 중복순열의 수 n의 r제곱을 알아봐요.",
  strand: "data",
  lab: true,
};

export type H2ProbDialLockParams = {
  symbols?: string[];
  n?: number;
  nControl?: boolean;
  r?: number;
  rControl?: boolean;
  repeat?: boolean;
  repeatControl?: boolean;
  collect?: boolean;
};

export interface H2ProbDialLockState {
  n: number;
  r: number;
  repeat: boolean;
  code: string[];
  factors: number[];
  total: number;
  found: string[];
  foundCount: number;
  valid: boolean;
}

const ORD = ["첫째", "둘째", "셋째", "넷째", "다섯째"];
const SLOT_TEXT = ["text-strand-data", "text-strand-function", "text-strand-geometry", "text-strand-number", "text-strand-algebra"];
const SLOT_BORDER = ["border-strand-data", "border-strand-function", "border-strand-geometry", "border-strand-number", "border-strand-algebra"];
const SLOT_SOFT = ["bg-strand-data-soft", "bg-strand-function-soft", "bg-strand-geometry-soft", "bg-strand-number-soft", "bg-strand-algebra-soft"];
const MAX_LIST = 40;
const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));

export default function H2ProbDialLock({ params, onState }: WidgetProps<H2ProbDialLockParams, H2ProbDialLockState>) {
  const p = withDefaults(params, {
    symbols: ["1", "2", "3"] as string[],
    n: undefined as number | undefined,
    nControl: true,
    r: 2,
    rControl: true,
    repeat: true,
    repeatControl: false,
    collect: true,
  });
  const symbols = p.symbols.slice(0, 10);
  const [n, setN] = useState(() => clampInt(p.n ?? symbols.length, 1, symbols.length));
  const [r, setR] = useState(() => clampInt(p.r, 1, 5));
  const [repeat, setRepeat] = useState(p.repeat);
  const [dial, setDial] = useState<number[]>(() => Array(5).fill(0));
  const [found, setFound] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ text: string; tone: "good" | "faint" | "bad" } | null>(null);

  const pool = symbols.slice(0, n);
  const code = dial.slice(0, r).map((d) => pool[Math.min(d, n - 1)]);
  const valid = repeat || new Set(code).size === code.length;
  const factors = Array.from({ length: r }, (_, i) => (repeat ? n : Math.max(0, n - i)));
  const total = factors.reduce((a, b) => a * b, 1);
  const key = code.join("");

  useReportState(onState, { n, r, repeat, code, factors, total, found, foundCount: found.length, valid });

  const clearAll = () => {
    setFound([]);
    setMsg(null);
  };
  const turn = (i: number, d: 1 | -1) => {
    setDial((arr) => arr.map((v, k) => (k === i ? (Math.min(v, n - 1) + d + n) % n : v)));
    setMsg(null);
  };
  const record = () => {
    if (!valid) {
      setMsg({ text: "같은 숫자를 두 번 쓸 수 없는 규칙이에요.", tone: "bad" });
      return;
    }
    if (found.includes(key)) {
      setMsg({ text: "이미 기록한 번호예요.", tone: "faint" });
      return;
    }
    setFound([...found, key]);
    setMsg({ text: "새 번호를 기록했어요!", tone: "good" });
  };

  const formula = (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      {factors.map((f, i) => (
        <span key={i} className="inline-flex items-baseline gap-x-1">
          {i > 0 && <span className="text-ink-soft">×</span>}
          <span className={`font-bold ${SLOT_TEXT[i]}`}>{f}</span>
        </span>
      ))}
      {repeat && r > 1 && (
        <>
          <span className="text-ink-soft">=</span>
          <Tex>{`${n}^{${r}}`}</Tex>
        </>
      )}
      <span className="text-ink-soft">=</span>
      <span className="font-bold text-ink">{total}</span>
    </span>
  );

  // r = 2일 때 n×n 판: 줄 = 첫째 칸, 열 = 둘째 칸
  const board = p.collect && r === 2 && n <= 6;

  return (
    <WidgetFrame
      hint="▲▼로 칸마다 숫자를 돌려 보세요"
      readout={
        <>
          <Readout label="모든 번호" tone="brand" emphasis>
            {formula}
          </Readout>
          {p.collect && (
            <Readout label="기록한 번호" tone={found.length === total ? "good" : undefined} emphasis={found.length === total}>
              {found.length} / {total}
            </Readout>
          )}
          {msg && <span className={`text-xs ${msg.tone === "good" ? "text-good" : msg.tone === "bad" ? "text-bad" : "text-ink-faint"}`}>{msg.text}</span>}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {(p.nControl || p.rControl || p.repeatControl) && (
            <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
              {p.nControl && (
                <Stepper
                  label="숫자 수"
                  ariaLabel="다이얼 숫자 수"
                  value={n}
                  onChange={(v) => {
                    setN(v);
                    setDial(Array(5).fill(0));
                    clearAll();
                  }}
                  min={1}
                  max={symbols.length}
                  unit="개"
                />
              )}
              {p.rControl && (
                <Stepper
                  label="칸 수"
                  ariaLabel="칸 수"
                  value={r}
                  onChange={(v) => {
                    setR(v);
                    clearAll();
                  }}
                  min={1}
                  max={5}
                  unit="칸"
                />
              )}
              {p.repeatControl && (
                <Toggle
                  label="같은 숫자 다시 쓰기"
                  checked={repeat}
                  onChange={(v) => {
                    setRepeat(v);
                    clearAll();
                  }}
                />
              )}
            </div>
          )}
          {p.collect && (
            <div className="flex flex-wrap gap-2">
              <KitButton variant="primary" onClick={record}>
                이 번호 기록
              </KitButton>
              <KitButton variant="ghost" onClick={clearAll} disabled={found.length === 0}>
                기록 지우기
              </KitButton>
            </div>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-3 px-1 py-2">
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={`자물쇠 칸 ${r}개`}>
          {code.map((sym, i) => {
            const clash = !repeat && code.indexOf(sym) !== i;
            return (
              <div key={i} className="flex w-[4.4rem] min-w-0 flex-col items-center gap-1">
                <span className={`text-xs font-semibold ${SLOT_TEXT[i]}`}>{ORD[i]} 칸</span>
                <button
                  type="button"
                  aria-label={`${ORD[i]} 칸 올리기`}
                  onClick={() => turn(i, 1)}
                  className="flex h-9 w-full touch-manipulation items-center justify-center rounded-t-xl border border-line bg-surface text-ink-soft outline-none hover:bg-sunken focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95"
                >
                  ▲
                </button>
                <div
                  aria-live="off"
                  aria-label={`${ORD[i]} 칸: ${sym}`}
                  className={`flex h-14 w-full items-center justify-center border-2 text-2xl font-bold text-ink ${SLOT_BORDER[i]} ${clash ? "bg-bad-soft" : SLOT_SOFT[i]}`}
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {sym}
                </div>
                <button
                  type="button"
                  aria-label={`${ORD[i]} 칸 내리기`}
                  onClick={() => turn(i, -1)}
                  className="flex h-9 w-full touch-manipulation items-center justify-center rounded-b-xl border border-line bg-surface text-ink-soft outline-none hover:bg-sunken focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95"
                >
                  ▼
                </button>
                <span className={`text-sm font-bold ${SLOT_TEXT[i]}`}>{factors[i]}가지</span>
                <span className="text-center text-[11px] leading-tight text-ink-faint">
                  {repeat ? `${n}개 모두` : i === 0 ? `${n}개 중 하나` : `앞에서 쓴 ${i}개 빼고`}
                </span>
              </div>
            );
          })}
        </div>
        <div className="text-center text-xs text-ink-faint">
          다이얼 숫자: {pool.join(", ")} {repeat ? "· 칸마다 모두 다시 나와요" : "· 앞 칸에서 쓴 숫자는 못 써요"}
        </div>
        {board && (
          <div className="overflow-x-auto">
            <table className="mx-auto border-separate border-spacing-1 text-sm" aria-label="두 칸 번호 판">
              <thead>
                <tr>
                  <th className="px-1 text-[11px] font-normal text-ink-faint">
                    <span className={SLOT_TEXT[0]}>첫째</span>＼<span className={SLOT_TEXT[1]}>둘째</span>
                  </th>
                  {pool.map((s) => (
                    <th key={s} className={`w-9 font-bold ${SLOT_TEXT[1]}`}>
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pool.map((a) => (
                  <tr key={a}>
                    <th className={`font-bold ${SLOT_TEXT[0]}`}>{a}</th>
                    {pool.map((b) => {
                      const k = a + b;
                      const banned = !repeat && a === b;
                      const got = found.includes(k);
                      const now = k === key;
                      return (
                        <td
                          key={b}
                          className={`h-9 w-9 rounded-md border text-center ${banned ? "border-line bg-sunken text-ink-faint line-through" : got ? "border-good bg-good-soft font-semibold text-ink" : "border-line bg-surface text-ink-faint"} ${now ? "ring-2 ring-gold" : ""}`}
                        >
                          {k}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {p.collect && !board && found.length > 0 && (
          <div className="rounded-lg bg-sunken px-2 py-2">
            <div className="mb-1 text-xs text-ink-faint">
              기록한 번호 {found.length}개{found.length > MAX_LIST ? ` (앞의 ${MAX_LIST}개만 보여요)` : ""}
            </div>
            <div className="flex flex-wrap gap-1">
              {found.slice(0, MAX_LIST).map((k) => (
                <span key={k} className={`rounded-md border px-1.5 py-0.5 text-xs ${k === key ? "border-gold bg-gold-soft font-semibold text-ink" : "border-line bg-surface text-ink-soft"}`}>
                  {k}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </WidgetFrame>
  );
}
