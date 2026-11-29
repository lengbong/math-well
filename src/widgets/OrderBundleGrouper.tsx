"use client";
/**
 * 순서만 다른 것끼리 묶기 — 고1 조합.
 * 서로 다른 n개에서 r개를 뽑아 늘어놓은 것(순열)을 모두 펼쳐 놓고, 하나를 누르면 뽑힌 것이 같고 순서만 다른 것들이 한 묶음으로 모인다.
 * 묶음마다 r!개씩 들어가므로 묶음의 수(조합의 수)는 nPr ÷ r! 이 된다는 것을 손으로 확인한다.
 *
 * params
 * - items: 뽑을 대상의 이름(짧게). 기본 ["A","B","C","D","E","F"]
 * - n, r: 처음 값. 기본 4, 2. (늘어놓은 것이 60개를 넘지 않는 범위에서만 바꿀 수 있다)
 * - maxN: n의 최댓값(2~6). 기본 5
 * - lock: true | ["n","r"]
 * - bundleAll: "남은 것 모두 묶기" 버튼을 둘지. 기본 true
 *
 * onState: { n, r, perms, bundleSize, combos, bundled, left, allBundled }
 *  - perms = nPr, bundleSize = r!, combos = nCr, bundled = 지금까지 만든 묶음 수, left = 아직 묶지 않은 것의 수
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, WidgetFrame, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "순서만 다른 것끼리 묶기",
  description: "늘어놓은 것을 하나 누르면 순서만 다른 것들이 한 묶음으로 모여요. 묶음은 모두 몇 개가 될까요?",
  strand: "data",
  lab: true,
};

export type OrderBundleGrouperParams = {
  items?: string[];
  n?: number;
  r?: number;
  maxN?: number;
  lock?: boolean | string[];
  bundleAll?: boolean;
};

export interface OrderBundleGrouperState {
  n: number;
  r: number;
  perms: number;
  bundleSize: number;
  combos: number;
  bundled: number;
  left: number;
  allBundled: boolean;
}

const MAX_TILES = 60;
const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));
const nPr = (n: number, r: number) => {
  let v = 1;
  for (let i = 0; i < r; i++) v *= n - i;
  return v;
};
const fact = (r: number) => nPr(r, r);
/** n에서 고를 수 있는 r의 최댓값(늘어놓은 것이 MAX_TILES개 이하) */
const maxR = (n: number) => {
  let r = 1;
  while (r < n && nPr(n, r + 1) <= MAX_TILES) r++;
  return r;
};

/** 0..n-1에서 r개를 뽑아 늘어놓은 것 모두(사전 순) */
function arrangements(n: number, r: number): number[][] {
  const out: number[][] = [];
  const go = (path: number[]) => {
    if (path.length === r) return void out.push(path);
    for (let i = 0; i < n; i++) if (!path.includes(i)) go([...path, i]);
  };
  go([]);
  return out;
}
const keyOf = (a: number[]) => [...a].sort((x, y) => x - y).join(",");

const BUNDLE_BG = ["bg-strand-data-soft", "bg-strand-function-soft", "bg-strand-geometry-soft", "bg-strand-number-soft", "bg-strand-algebra-soft"];

export default function OrderBundleGrouper({ params, onState }: WidgetProps<OrderBundleGrouperParams, OrderBundleGrouperState>) {
  const p = withDefaults(params, {
    items: ["A", "B", "C", "D", "E", "F"] as string[],
    n: 4,
    r: 2,
    maxN: 5,
    lock: false as boolean | string[],
    bundleAll: true,
  });
  const items = p.items.slice(0, 6);
  const maxN = clampInt(p.maxN, 2, Math.max(2, items.length));
  const [n, setN] = useState(() => clampInt(p.n, 2, maxN));
  const [rRaw, setR] = useState(() => clampInt(p.r, 1, 6));
  const r = Math.min(rRaw, maxR(n));
  /** 만든 묶음(만든 순서대로). 값은 뽑힌 것들의 번호를 이은 열쇠 */
  const [done, setDone] = useState<string[]>([]);
  const [peek, setPeek] = useState<string | null>(null);

  const all = arrangements(n, r);
  const perms = all.length;
  const bundleSize = fact(r);
  const combos = perms / bundleSize;
  const bundles = done.filter((k) => all.some((a) => keyOf(a) === k));
  const pool = all.filter((a) => !bundles.includes(keyOf(a)));
  const allBundled = pool.length === 0;

  useReportState(onState, { n, r, perms, bundleSize, combos, bundled: bundles.length, left: pool.length, allBundled });

  const name = (a: number[]) => a.map((i) => items[i]).join("");
  const wide = items.some((s) => [...s].length > 1);
  const spoken = (a: number[]) => a.map((i) => items[i]).join(", ");
  const setName = (k: string) => `{${k.split(",").map((i) => items[Number(i)]).join(", ")}}`;
  const tileH = perms > 24 ? "h-9" : "h-10";
  const tileBase = `inline-flex ${tileH} min-w-10 items-center justify-center rounded-lg border px-2 text-sm font-semibold ${wide ? "tracking-normal" : "tracking-widest"}`;

  const reset = () => {
    setDone([]);
    setPeek(null);
  };

  return (
    <WidgetFrame
      hint="늘어놓은 것을 하나 눌러 보세요. 순서만 다른 것들이 따라와요"
      readout={
        <>
          <Readout label="늘어놓은 것" tone="data">
            {perms}개
          </Readout>
          <Readout label="한 묶음에">{bundles.length > 0 || r === 1 ? `${bundleSize}개씩` : "?"}</Readout>
          <Readout label="묶음" tone={allBundled ? "good" : undefined} emphasis={allBundled}>
            {allBundled ? `${perms} ÷ ${bundleSize} = ${combos}개` : `${bundles.length}개 (남은 것 ${pool.length}개)`}
          </Readout>
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "n") && (
            <Stepper
              label="전체"
              ariaLabel="전체 개수"
              value={n}
              onChange={(v) => {
                setN(v);
                reset();
              }}
              min={2}
              max={maxN}
              unit="개"
              tone="data"
            />
          )}
          {!isLocked(p.lock, "r") && (
            <Stepper
              label="뽑는 개수"
              value={r}
              onChange={(v) => {
                setR(v);
                reset();
              }}
              min={1}
              max={maxR(n)}
              unit="개"
              tone="function"
            />
          )}
          <div className="flex flex-wrap gap-2">
            {p.bundleAll && (
              <KitButton variant="secondary" disabled={allBundled} onClick={() => setDone([...bundles, ...[...new Set(pool.map(keyOf))]])}>
                남은 것 모두 묶기
              </KitButton>
            )}
            <KitButton variant="ghost" disabled={bundles.length === 0} onClick={reset}>
              다시 풀기
            </KitButton>
          </div>
        </>
      }
    >
      <div className="flex flex-col gap-3 p-1">
        <section aria-label="순서를 따져 늘어놓은 것">
          <p className="mb-1.5 text-xs text-ink-faint">
            {items.slice(0, n).join(", ")}에서 {r}개를 뽑아 <b className="text-ink-soft">순서대로</b> 늘어놓은 것
          </p>
          {pool.length > 0 ? (
            <div className="flex flex-wrap gap-1" onPointerLeave={() => setPeek(null)}>
              {pool.map((a) => {
                const k = keyOf(a);
                const hot = peek === k;
                return (
                  <button
                    key={a.join(",")}
                    type="button"
                    aria-label={`${spoken(a)} 순서. 순서만 다른 것끼리 묶기`}
                    onClick={() => {
                      setDone([...bundles, k]);
                      setPeek(null);
                    }}
                    onPointerEnter={() => setPeek(k)}
                    onFocus={() => setPeek(k)}
                    onBlur={() => setPeek(null)}
                    className={`${tileBase} touch-manipulation outline-none transition-colors focus-visible:ring-4 focus-visible:ring-strand-data/30 ${
                      hot ? "border-strand-data bg-strand-data-soft text-strand-data" : "border-line bg-surface text-ink hover:bg-sunken"
                    }`}
                  >
                    {name(a)}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="rounded-lg bg-sunken px-3 py-2 text-sm text-ink-soft">모두 묶었어요. 남은 것이 없어요.</p>
          )}
        </section>

        <section aria-label="순서만 다른 것끼리 모은 묶음" className="border-t border-dashed border-line pt-2.5">
          <p className="mb-1.5 text-xs text-ink-faint">
            뽑힌 것이 같은 것끼리 모은 묶음{bundles.length > 0 && ` — 묶음 하나가 '순서 없이 뽑는 경우' 하나예요`}
          </p>
          {bundles.length === 0 ? (
            <p className="rounded-lg border border-dashed border-line px-3 py-3 text-center text-sm text-ink-faint">아직 묶음이 없어요</p>
          ) : (
            <ul className="flex flex-wrap gap-1.5">
              {bundles.map((k, bi) => (
                <li key={k} className={`flex min-w-0 flex-wrap items-center gap-1 rounded-xl px-1.5 py-1 ${BUNDLE_BG[bi % BUNDLE_BG.length]}`}>
                  <span className="px-1 text-xs font-semibold text-ink-soft">{setName(k)}</span>
                  {all
                    .filter((a) => keyOf(a) === k)
                    .map((a) => (
                      <span key={a.join(",")} className={`inline-flex h-7 items-center rounded-md bg-surface px-1.5 text-xs font-semibold text-ink ${wide ? "" : "tracking-wider"}`}>
                        {name(a)}
                      </span>
                    ))}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </WidgetFrame>
  );
}
