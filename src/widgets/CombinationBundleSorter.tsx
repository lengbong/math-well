"use client";
/**
 * 순서 지운 묶음 — 고1 조합.
 * 서로 다른 n개 중 r개를 바구니에 담는다. 바구니는 담은 순서를 따지지 않으므로,
 * 순서 있게 늘어놓은 줄(nPr개) 가운데 같은 것들로 이루어진 r!개가 한 묶음이 된다.
 * "순서 지우기"를 켜면 줄들이 묶음끼리 모여, 묶음 수 = nPr ÷ r! = nCr 이 눈에 보인다.
 *
 * params
 * - items: 뽑을 것들(최대 6). 기본 다섯 사람
 * - n: 처음에 쓰는 개수(기본 items 전부), nControl(기본 true)
 * - r: 바구니 크기(기본 2), rControl(기본 true)
 * - ordered: 순서 있게 늘어놓은 줄 목록을 보여 줄지(기본 true)
 * - merged: 처음부터 "순서 지우기"를 켜 둘지(기본 false), mergeToggle: 학생이 켜고 끌 수 있는지(기본 true)
 * - leftover: 바구니에 담지 않은 쪽도 보여 줄지(기본 false) — nCr = nC(n−r)
 * - shape: true면 뽑을 것을 원 위의 점으로 그리고, 묶음을 선분(2개)·다각형(3개 이상)으로 잇는다(점을 눌러도 담긴다)
 *
 * onState: { n, r, basket, found, foundCount, total, orderedTotal, perBundle, merged }
 *  - basket: 지금 바구니(담은 순서), found: 찾은 묶음(이름을 가나다순으로 "·"로 이은 글)
 *  - total = nCr, orderedTotal = nPr, perBundle = r!
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, Toggle, WidgetFrame, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "순서 지운 묶음",
  description: "순서 있게 늘어놓은 줄을 같은 묶음끼리 모아, 조합의 수가 순열 ÷ 순서의 수임을 봐요.",
  strand: "data",
  lab: true,
};

export type CombinationBundleParams = {
  items?: string[];
  n?: number;
  nControl?: boolean;
  r?: number;
  rControl?: boolean;
  ordered?: boolean;
  merged?: boolean;
  mergeToggle?: boolean;
  leftover?: boolean;
  shape?: boolean;
};

export interface CombinationBundleState {
  n: number;
  r: number;
  basket: string[];
  found: string[];
  foundCount: number;
  total: number;
  orderedTotal: number;
  perBundle: number;
  merged: boolean;
}

const MAX_ORDERED = 60;
const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));
const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));

/** 순서 있는 줄 모두(items의 순서를 따라) */
function arrangements(pool: string[], r: number): string[][] {
  if (r === 0) return [[]];
  const out: string[][] = [];
  for (const x of pool) for (const rest of arrangements(pool.filter((y) => y !== x), r - 1)) out.push([x, ...rest]);
  return out;
}
/** 묶음(순서 없는) 모두 */
function subsets(pool: string[], r: number): string[][] {
  if (r === 0) return [[]];
  if (pool.length < r) return [];
  const [h, ...t] = pool;
  return [...subsets(t, r - 1).map((s) => [h, ...s]), ...subsets(t, r)];
}

export default function CombinationBundleSorter({ params, onState }: WidgetProps<CombinationBundleParams, CombinationBundleState>) {
  const p = withDefaults(params, {
    items: ["지민", "서준", "하윤", "도윤", "수아"] as string[],
    n: undefined as number | undefined,
    nControl: true,
    r: 2,
    rControl: true,
    ordered: true,
    merged: false,
    mergeToggle: true,
    leftover: false,
    shape: false,
  });
  const items = p.items.slice(0, 6);
  const [n, setN] = useState(() => clampInt(p.n ?? items.length, 1, items.length));
  const [r, setR] = useState(() => clampInt(p.r, 1, clampInt(p.n ?? items.length, 1, items.length)));
  const [basket, setBasket] = useState<string[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [merged, setMerged] = useState(p.merged);
  const [last, setLast] = useState<{ key: string; fresh: boolean } | null>(null);

  const pool = items.slice(0, n);
  const rr = Math.min(r, n);
  const order = (xs: string[]) => [...xs].sort((a, b) => pool.indexOf(a) - pool.indexOf(b));
  const keyOf = (xs: string[]) => order(xs).join("·");
  const perBundle = fact(rr);
  const orderedTotal = fact(n) / fact(n - rr);
  const total = orderedTotal / perBundle;
  const full = basket.length === rr;
  const basketKey = full ? keyOf(basket) : null;

  useReportState(onState, { n, r: rr, basket, found, foundCount: found.length, total, orderedTotal, perBundle, merged });

  const clear = (all: boolean) => {
    setBasket([]);
    setLast(null);
    if (all) setFound([]);
  };
  const toggleItem = (it: string) => {
    if (basket.includes(it)) {
      setBasket(basket.filter((x) => x !== it));
      setLast(null);
      return;
    }
    if (full) return;
    const next = [...basket, it];
    setBasket(next);
    if (next.length === rr) {
      const key = keyOf(next);
      const fresh = !found.includes(key);
      if (fresh) setFound([...found, key]);
      setLast({ key, fresh });
    }
  };

  const showOrdered = p.ordered && orderedTotal <= MAX_ORDERED;
  /** 원 위 i번째 점(반지름 rad) */
  const ptOf = (i: number, rad = 80): [number, number] => {
    const t = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [Math.round((120 + rad * Math.cos(t)) * 10) / 10, Math.round((105 + rad * Math.sin(t)) * 10) / 10];
  };
  const rows = arrangements(pool, rr);
  const bundles = subsets(pool, rr);

  const chip = (arr: string[], i: number) => {
    const k = keyOf(arr);
    const isNow = basketKey === k;
    const isFound = found.includes(k);
    return (
      <span
        key={i}
        className={`whitespace-nowrap rounded-md border px-1.5 py-0.5 text-xs ${
          isNow ? "border-gold bg-gold-soft font-bold text-ink" : isFound ? "border-strand-data/40 bg-strand-data-soft font-semibold text-strand-data" : "border-line bg-surface text-ink-faint"
        }`}
      >
        {arr.join(" ")}
      </span>
    );
  };

  const formula = (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      <Tex>{`{}_{${n}}\\mathrm{C}_{${rr}}`}</Tex>
      <span className="text-ink-soft">=</span>
      <span className="font-bold text-strand-function">{orderedTotal}</span>
      <span className="text-ink-soft">÷</span>
      <span className="font-bold text-strand-data">{perBundle}</span>
      <span className="text-ink-soft">=</span>
      <span className="font-bold text-ink">{total}</span>
    </span>
  );

  return (
    <WidgetFrame
      hint={`${rr}개를 눌러 바구니에 담아 보세요`}
      readout={
        <>
          <Readout label="묶음의 수" tone="brand" emphasis>
            {formula}
          </Readout>
          <Readout label="찾은 묶음" tone={found.length === total ? "good" : undefined} emphasis={found.length === total}>
            {found.length} / {total}
          </Readout>
          {last && <span className={`text-xs ${last.fresh ? "text-good" : "text-ink-faint"}`}>{last.fresh ? "새 묶음이에요!" : "이미 찾은 묶음이에요. 담은 순서만 달라요."}</span>}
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
                    clear(true);
                  }}
                  min={2}
                  max={items.length}
                  unit="개"
                />
              )}
              {p.rControl && (
                <Stepper
                  label="바구니 크기"
                  ariaLabel="바구니에 담는 개수"
                  value={rr}
                  onChange={(v) => {
                    setR(v);
                    clear(true);
                  }}
                  min={1}
                  max={n}
                  unit="개"
                />
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <KitButton onClick={() => clear(false)} disabled={basket.length === 0}>
              바구니 비우기
            </KitButton>
            <KitButton variant="ghost" onClick={() => clear(true)} disabled={found.length === 0 && basket.length === 0}>
              처음부터
            </KitButton>
            {showOrdered && p.mergeToggle && <Toggle label="순서 지우기(같은 묶음끼리 모으기)" checked={merged} onChange={setMerged} tone="data" />}
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-3 px-1 py-2">
        {/* 뽑을 것 */}
        <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="뽑을 것">
          {pool.map((it) => {
            const on = basket.includes(it);
            return (
              <button
                key={it}
                type="button"
                aria-pressed={on}
                aria-label={on ? `${it}: 바구니에 있어요. 누르면 빼요` : `${it} 담기`}
                disabled={!on && full}
                onClick={() => toggleItem(it)}
                className={`min-h-11 min-w-11 touch-manipulation rounded-full border px-3 text-sm font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 disabled:opacity-50 ${
                  on ? "border-transparent bg-gold text-surface" : "border-line bg-surface text-ink shadow-card hover:bg-sunken"
                }`}
              >
                {it}
              </button>
            );
          })}
        </div>
        {/* 원 위의 점: 묶음 = 선분·다각형 */}
        {p.shape && (
          <svg viewBox="0 0 240 210" className="mx-auto block w-full" style={{ maxWidth: 300 }} role="group" aria-label={`원 위의 점 ${n}개. 찾은 ${rr === 2 ? "선분" : "도형"} ${found.length}개`}>
            <circle cx={120} cy={105} r={80} className="fill-none stroke-line" strokeWidth={1.5} />
            {found.map((k) => {
              const pts = k.split("·").map((x) => ptOf(pool.indexOf(x)));
              return rr === 2 ? (
                <line key={k} x1={pts[0][0]} y1={pts[0][1]} x2={pts[1][0]} y2={pts[1][1]} className="stroke-strand-data" strokeWidth={1.5} opacity={0.5} />
              ) : (
                <polygon key={k} points={pts.map((q) => q.join(",")).join(" ")} className="fill-strand-data-soft stroke-strand-data" fillOpacity={0.25} strokeWidth={1.2} opacity={0.6} />
              );
            })}
            {basket.length >= 2 &&
              (() => {
                const pts = order(basket).map((x) => ptOf(pool.indexOf(x)));
                return rr === 2 || basket.length === 2 ? (
                  <polyline points={pts.map((q) => q.join(",")).join(" ")} className="fill-none stroke-gold" strokeWidth={3.5} strokeLinejoin="round" />
                ) : (
                  <polygon points={pts.map((q) => q.join(",")).join(" ")} className="fill-gold-soft stroke-gold" strokeWidth={3.5} strokeLinejoin="round" fillOpacity={full ? 0.8 : 0.3} />
                );
              })()}
            {pool.map((it, i) => {
              const [x, y] = ptOf(i);
              const on = basket.includes(it);
              const [lx, ly] = ptOf(i, 102);
              const off = !on && full;
              return (
                <g
                  key={it}
                  role="button"
                  tabIndex={off ? -1 : 0}
                  aria-pressed={on}
                  aria-label={on ? `점 ${it}: 바구니에 있어요. 누르면 빼요` : `점 ${it} 담기`}
                  aria-disabled={off}
                  className="cursor-pointer outline-none [&:focus-visible>circle.mw-focus]:opacity-100"
                  onClick={() => toggleItem(it)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleItem(it);
                    }
                  }}
                >
                  <circle cx={x} cy={y} r={22} className="fill-transparent" />
                  <circle cx={x} cy={y} r={13} className="mw-focus fill-none stroke-brand opacity-0" strokeWidth={3} />
                  <circle cx={x} cy={y} r={on ? 8 : 6} className={on ? "fill-gold" : "fill-ink"} />
                  <text x={lx} y={ly + 5} textAnchor="middle" className={`text-[14px] font-bold ${on ? "fill-gold" : "fill-ink"}`}>
                    {it}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
        {/* 바구니 */}
        <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-1">
          <div
            className={`flex min-h-14 w-full flex-wrap items-center justify-center gap-1.5 rounded-b-3xl rounded-t-lg border-2 px-3 py-2 ${full ? "border-gold bg-gold-soft" : "border-dashed border-line bg-sunken"}`}
            aria-label={`바구니: ${basket.length ? basket.join(", ") : "비어 있음"}`}
            role="status"
          >
            {basket.length === 0 && <span className="text-xs text-ink-faint">바구니 ({rr}개까지)</span>}
            {basket.map((b) => (
              <span key={b} className="rounded-full bg-surface px-2.5 py-1 text-sm font-semibold text-ink shadow-card">
                {b}
              </span>
            ))}
          </div>
          {p.leftover && full && (
            <div className="text-xs text-ink-soft">
              남는 쪽: <b className="text-ink">{pool.filter((x) => !basket.includes(x)).join(", ") || "없음"}</b> — 담을 {rr}개를 고르면 남길 {n - rr}개도 저절로 정해져요.
            </div>
          )}
        </div>
        {/* 순서 있게 늘어놓은 줄 */}
        {showOrdered ? (
          <div className="rounded-lg bg-sunken/60 px-2 py-2">
            <div className="mb-1.5 text-xs text-ink-faint">
              순서 있게 늘어놓으면 <b className="text-strand-function">{orderedTotal}줄</b>
              {merged ? (
                <>
                  {" "}
                  → 같은 것끼리 모으면 한 묶음에 <b className="text-strand-data">{perBundle}줄</b>씩, 묶음 <b className="text-ink">{total}개</b>
                </>
              ) : (
                " (같은 사람들이면 순서만 다른 줄이 여럿 있어요)"
              )}
            </div>
            {merged ? (
              <div className="flex flex-col gap-1">
                {bundles.map((b) => {
                  const k = keyOf(b);
                  const inside = arrangements(b, rr);
                  return (
                    <div key={k} className="flex flex-wrap items-center gap-1">
                      <span
                        className={`flex flex-wrap gap-1 rounded-lg border-2 px-1 py-0.5 ${
                          basketKey === k ? "border-gold" : found.includes(k) ? "border-strand-data/50" : "border-dashed border-line"
                        }`}
                      >
                        {inside.map((a, i) => chip(a, i))}
                      </span>
                      <span className="text-xs text-ink-faint">{`→ 묶음 {${b.join(", ")}}`}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1">{rows.map((a, i) => chip(a, i))}</div>
            )}
          </div>
        ) : (
          p.ordered && (
            <div className="rounded-lg bg-sunken px-3 py-3 text-center text-xs text-ink-soft">
              순서 있게 늘어놓으면 {orderedTotal}줄이나 돼서 다 그리지 않았어요. 한 묶음 안의 순서는 {perBundle}가지예요.
            </div>
          )
        )}
      </div>
    </WidgetFrame>
  );
}
