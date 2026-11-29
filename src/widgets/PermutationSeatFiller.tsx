"use client";
/**
 * 자리 채우기 칸 — 고1 순열.
 * 서로 다른 n개 중 r개를 골라 칸(자리)에 차례로 앉힌다. 칸마다 "아직 앉지 않은 것"의 수가 그 칸의 가짓수이고,
 * 칸을 다 채우는 방법의 수는 그 가짓수들의 곱 n × (n−1) × … (r개) 이다.
 * 다 채운 줄은 저절로 모여서, 작은 경우에는 모든 줄을 손으로 다 찾아볼 수 있다.
 *
 * params
 * - items: 늘어놓을 것들(최대 6). 기본 다섯 사람
 * - n: 처음에 쓰는 개수(기본 items 전부), nControl: n을 바꿀 수 있는지(기본 true)
 * - r: 칸 수(기본 3), rControl: r을 바꿀 수 있는지(기본 true)
 * - seatNames: 칸 이름(예: ["회장", "부회장"]). 기본 "첫째 칸", "둘째 칸", …
 * - collect: 다 채운 줄을 모아 보여 줄지(기본 true, 경우가 30개 넘으면 모으기만 하고 다 그리지는 않는다)
 * - factorial: n!과 나란히 놓아 보는 줄을 보여 줄지(기본 false)
 *
 * onState: { n, r, seats, filled, factors, total, found, foundCount, complete }
 *  - seats: 칸마다 앉은 것(없으면 null), factors: 칸마다의 가짓수 [n, n−1, …], total = nPr
 *  - found: 모은 줄(이름을 "-"로 이은 글), complete: 칸을 다 채웠는지
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "자리 채우기 칸",
  description: "칸을 하나씩 채우며 남은 가짓수를 곱해, 순서 있게 늘어놓는 경우의 수를 세어요.",
  strand: "data",
  lab: true,
};

export type PermutationSeatParams = {
  items?: string[];
  n?: number;
  nControl?: boolean;
  r?: number;
  rControl?: boolean;
  seatNames?: string[];
  collect?: boolean;
  factorial?: boolean;
};

export interface PermutationSeatState {
  n: number;
  r: number;
  seats: (string | null)[];
  filled: number;
  factors: number[];
  total: number;
  found: string[];
  foundCount: number;
  complete: boolean;
}

/* 칸마다 색: 칸 아래 가짓수와 수식의 곱하는 수가 같은 색 */
const SEAT_TEXT = ["text-strand-data", "text-strand-function", "text-strand-geometry", "text-strand-number", "text-strand-algebra", "text-brand"];
const SEAT_BORDER = ["border-strand-data", "border-strand-function", "border-strand-geometry", "border-strand-number", "border-strand-algebra", "border-brand"];
const SEAT_SOFT = ["bg-strand-data-soft", "bg-strand-function-soft", "bg-strand-geometry-soft", "bg-strand-number-soft", "bg-strand-algebra-soft", "bg-brand-soft"];
const ORD = ["첫째", "둘째", "셋째", "넷째", "다섯째", "여섯째"];
const MAX_LIST = 30;

const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));
const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));

export default function PermutationSeatFiller({ params, onState }: WidgetProps<PermutationSeatParams, PermutationSeatState>) {
  const p = withDefaults(params, {
    items: ["지민", "서준", "하윤", "도윤", "수아"] as string[],
    n: undefined as number | undefined,
    nControl: true,
    r: 3,
    rControl: true,
    seatNames: undefined as string[] | undefined,
    collect: true,
    factorial: false,
  });
  const items = p.items.slice(0, 6);
  const [n, setN] = useState(() => clampInt(p.n ?? items.length, 1, items.length));
  const [r, setR] = useState(() => clampInt(p.r, 1, Math.min(6, clampInt(p.n ?? items.length, 1, items.length))));
  const [seats, setSeats] = useState<(string | null)[]>(() => Array(6).fill(null));
  const [found, setFound] = useState<string[]>([]);
  const [last, setLast] = useState<{ key: string; fresh: boolean } | null>(null);

  const pool = items.slice(0, n);
  const rr = Math.min(r, n);
  const row = seats.slice(0, rr);
  const filled = row.filter((x) => x != null).length;
  const complete = filled === rr;
  const factors = Array.from({ length: rr }, (_, i) => n - i);
  const total = factors.reduce((a, b) => a * b, 1);
  const seatName = (i: number) => p.seatNames?.[i] ?? `${ORD[i]} 칸`;
  const nextSeat = row.findIndex((x) => x == null);

  useReportState(onState, {
    n,
    r: rr,
    seats: row,
    filled,
    factors,
    total,
    found,
    foundCount: found.length,
    complete,
  });

  const reset = (keepFound = false) => {
    setSeats(Array(6).fill(null));
    setLast(null);
    if (!keepFound) setFound([]);
  };

  const place = (it: string) => {
    if (nextSeat < 0 || row.includes(it)) return;
    const next = [...seats];
    next[nextSeat] = it;
    setSeats(next);
    const nr = next.slice(0, rr);
    if (nr.every((x) => x != null)) {
      const key = nr.join("-");
      const fresh = !found.includes(key);
      if (fresh) setFound([...found, key]);
      setLast({ key, fresh });
    }
  };
  const unseat = (i: number) => {
    if (row[i] == null) return;
    const next = [...seats];
    next[i] = null;
    setSeats(next);
    setLast(null);
  };

  // 수식: nPr = n × (n−1) × … = total (칸 색과 같은 색)
  const formula = (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      <Tex>{`{}_{${n}}\\mathrm{P}_{${rr}}`}</Tex>
      <span className="text-ink-soft">=</span>
      {factors.map((f, i) => (
        <span key={i} className="inline-flex items-baseline gap-x-1">
          {i > 0 && <span className="text-ink-soft">×</span>}
          <span className={`font-bold ${SEAT_TEXT[i]}`}>{f}</span>
        </span>
      ))}
      {rr > 1 && (
        <>
          <span className="text-ink-soft">=</span>
          <span className="font-bold text-ink">{total}</span>
        </>
      )}
    </span>
  );

  return (
    <WidgetFrame
      hint={complete ? "칸을 누르면 비워져요" : "아래에서 하나를 눌러 빈 칸에 앉혀 보세요"}
      readout={
        <>
          <Readout label="모든 경우" tone="brand" emphasis>
            {formula}
          </Readout>
          {p.collect && (
            <Readout label="찾은 줄" tone={found.length === total ? "good" : undefined} emphasis={found.length === total}>
              {found.length} / {total}
            </Readout>
          )}
          {last && <span className={`text-xs ${last.fresh ? "text-good" : "text-ink-faint"}`}>{last.fresh ? "새 줄을 찾았어요!" : "이미 찾은 줄이에요."}</span>}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {(p.nControl || p.rControl) && (
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {p.nControl && (
                <Stepper
                  label="전체"
                  ariaLabel="전체 개수"
                  value={n}
                  onChange={(v) => {
                    setN(v);
                    if (r > v) setR(v);
                    reset();
                  }}
                  min={1}
                  max={items.length}
                  unit="개"
                  tone="brand"
                />
              )}
              {p.rControl && (
                <Stepper
                  label="칸 수"
                  ariaLabel="칸 수"
                  value={rr}
                  onChange={(v) => {
                    setR(v);
                    reset();
                  }}
                  min={1}
                  max={n}
                  unit="칸"
                  tone="brand"
                />
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <KitButton onClick={() => reset(true)} disabled={filled === 0}>
              칸 비우기
            </KitButton>
            {p.collect && (
              <KitButton variant="ghost" onClick={() => reset(false)} disabled={found.length === 0 && filled === 0}>
                처음부터
              </KitButton>
            )}
          </div>
        </div>
      }
      footer={
        p.factorial && (
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-baseline gap-x-1 text-base">
              <Tex>{`${n}!`}</Tex>
              <span>=</span>
              {Array.from({ length: n }, (_, i) => (
                <span key={i} className="inline-flex items-baseline gap-x-1">
                  {i > 0 && <span className={i < rr ? "text-ink-soft" : "text-ink-faint"}>×</span>}
                  <span className={i < rr ? `font-bold ${SEAT_TEXT[i]}` : "text-ink-faint line-through"}>{n - i}</span>
                </span>
              ))}
              <span>=</span>
              <b className="text-ink">{fact(n)}</b>
            </div>
            {rr < n ? (
              <div className="text-xs">
                칸이 {rr}개뿐이라 앞의 {rr}개만 곱해요. 줄 그은 {n - rr}개의 곱 <Tex>{`(${n}-${rr})!=${fact(n - rr)}`}</Tex>로 나누면 같아요:{" "}
                <Tex>{`\\frac{${n}!}{${n - rr}!}=\\frac{${fact(n)}}{${fact(n - rr)}}=${total}`}</Tex>
              </div>
            ) : (
              <div className="text-xs">칸이 {n}개 모두이면 끝의 1까지 곱해요. 이것을 {n}의 계승이라고 하고 <Tex>{`${n}!`}</Tex>로 써요.</div>
            )}
          </div>
        )
      }
    >
      <div className="flex flex-col gap-3 px-1 py-2">
        {/* 칸 */}
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={`칸 ${rr}개`}>
          {row.map((who, i) => {
            const isNext = i === nextSeat;
            const left = n - i;
            return (
              <div key={i} className="flex w-[4.6rem] min-w-0 flex-col items-center gap-1">
                <span className={`text-xs font-semibold ${SEAT_TEXT[i]}`}>{seatName(i)}</span>
                <button
                  type="button"
                  aria-label={who ? `${seatName(i)}: ${who}. 누르면 비워요` : `${seatName(i)}: 비어 있음`}
                  disabled={who == null}
                  onClick={() => unseat(i)}
                  className={`flex h-14 w-full touch-manipulation items-center justify-center rounded-xl border-2 px-0.5 text-center leading-tight font-bold ${who && who.length > 3 ? "text-xs" : "text-base"} outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 disabled:cursor-default ${SEAT_BORDER[i]} ${
                    who ? `${SEAT_SOFT[i]} text-ink` : isNext ? "border-dashed bg-surface text-ink-faint" : "border-dashed bg-surface text-ink-faint opacity-60"
                  }`}
                >
                  {who ?? "?"}
                </button>
                <span className={`text-sm font-bold ${SEAT_TEXT[i]}`} style={{ fontVariantNumeric: "tabular-nums" }}>
                  {left}가지
                </span>
                <span className="text-center text-[10px] leading-tight text-ink-faint">{i === 0 ? `${n}개 중 하나` : `앞에서 ${i}개를 쓰고 남은 ${left}개 중`}</span>
              </div>
            );
          })}
        </div>
        {/* 앉힐 것들 */}
        <div className="flex flex-wrap justify-center gap-1.5 border-t border-line pt-3" role="group" aria-label="앉힐 것">
          {pool.map((it) => {
            const seated = row.includes(it);
            return (
              <button
                key={it}
                type="button"
                disabled={seated || complete}
                aria-label={seated ? `${it}: 이미 앉았어요` : `${it} 앉히기`}
                onClick={() => place(it)}
                className={`min-h-11 min-w-11 touch-manipulation rounded-full border px-3 text-sm font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 disabled:cursor-default ${
                  seated ? "border-line bg-sunken text-ink-faint line-through" : "border-line bg-surface text-ink shadow-card hover:bg-sunken disabled:opacity-60"
                }`}
              >
                {it}
              </button>
            );
          })}
        </div>
        {/* 모은 줄 */}
        {p.collect && found.length > 0 && (
          <div className="rounded-lg bg-sunken px-2 py-2">
            <div className="mb-1 text-xs text-ink-faint">찾은 줄 {found.length}개{found.length > MAX_LIST ? ` (앞의 ${MAX_LIST}개만 보여요)` : ""}</div>
            <div className="flex flex-wrap gap-1">
              {found.slice(0, MAX_LIST).map((k) => (
                <span key={k} className={`rounded-md border px-1.5 py-0.5 text-xs ${last?.key === k ? "border-gold bg-gold-soft font-semibold text-ink" : "border-line bg-surface text-ink-soft"}`}>
                  {k.split("-").join(" · ")}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </WidgetFrame>
  );
}
