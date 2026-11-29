"use client";
/**
 * 또는·그리고 차림판 — 고1 합의 법칙과 곱의 법칙.
 * "또는(하나만 골라요)"이면 두 무리를 한 줄로 이어 붙여 세고(더하기),
 * "그리고(하나씩 골라요)"이면 두 무리를 가로·세로로 펼친 표의 칸을 센다(곱하기).
 * 셋째 무리가 있으면 표가 그 가짓수만큼 여러 장 생긴다.
 *
 * params
 * - groups: [{ name, items }] 무리 목록(2~3개). 무리마다 색이 정해진다(분홍·파랑·초록)
 * - counts: 처음에 쓰는 가짓수(무리별). 기본은 items 전부
 * - mode: "or" | "and" 처음 방식. 기본 "or"
 * - modeChoice: 방식을 학생이 바꿀 수 있는지. 기본 true
 * - editable: 가짓수를 바꿀 수 있는지. 기본 true
 * - orWord / andWord: 방식 버튼 글(기본 "또는: 하나만 골라요", "그리고: 하나씩 골라요")
 * - cell: 표 칸에 적을 것. "pair"(짝, 기본) · "concat"(이어 쓰기: a와 x → ax) · "product"(두 수의 곱: 약수 표)
 *
 * onState: { mode, counts, total, picked }
 *  - total: 지금 방식으로 센 경우의 수, picked: 눌러 본 경우(이름 목록) 또는 null
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Stepper, WidgetFrame, useReportState, withDefaults, type Tone } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "또는·그리고 차림판",
  description: "하나만 고르면 한 줄로 이어 붙여 더하고, 하나씩 고르면 표로 펼쳐 곱해요.",
  strand: "data",
  lab: true,
};

export type SumProductGroup = { name: string; items: string[] };
export type SumProductMode = "or" | "and";

export type SumProductParams = {
  groups?: SumProductGroup[];
  counts?: number[];
  mode?: SumProductMode;
  modeChoice?: boolean;
  editable?: boolean;
  orWord?: string;
  cell?: "pair" | "concat" | "product";
  andWord?: string;
};

export interface SumProductMenuState {
  mode: SumProductMode;
  counts: number[];
  total: number;
  picked: string[] | null;
}

const G_TONES: Tone[] = ["data", "function", "geometry"];
/* Tailwind가 찾을 수 있게 통째로 적는다 */
const CHIP = [
  "bg-strand-data-soft text-strand-data border-strand-data/40",
  "bg-strand-function-soft text-strand-function border-strand-function/40",
  "bg-strand-geometry-soft text-strand-geometry border-strand-geometry/40",
];
const SOLID = ["bg-strand-data text-surface", "bg-strand-function text-surface", "bg-strand-geometry text-surface"];
const TEXT = ["text-strand-data", "text-strand-function", "text-strand-geometry"];
const BAR = ["bg-strand-data", "bg-strand-function", "bg-strand-geometry"];

const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));

export default function SumProductMenuBoard({ params, onState }: WidgetProps<SumProductParams, SumProductMenuState>) {
  const p = withDefaults(params, {
    groups: [
      { name: "김밥", items: ["참치", "치즈", "야채", "소고기", "멸치", "새우"] },
      { name: "라면", items: ["매운", "순한", "짜장", "해물", "카레", "떡"] },
    ] as SumProductGroup[],
    counts: undefined as number[] | undefined,
    mode: "or" as string,
    modeChoice: true,
    editable: true,
    orWord: "또는: 하나만 골라요",
    andWord: "그리고: 하나씩 골라요",
    cell: "pair" as string,
  });
  const groups = p.groups.slice(0, 3);
  const [counts, setCounts] = useState<number[]>(() =>
    groups.map((g, i) => clampInt(p.counts?.[i] ?? g.items.length, 1, g.items.length)),
  );
  const [mode, setMode] = useState<SumProductMode>(p.mode === "and" ? "and" : "or");
  /** 누른 경우: or 모드면 [무리, 항목], and 모드면 항목 번호들 */
  const [pick, setPick] = useState<{ mode: SumProductMode; idx: number[] } | null>(null);

  const used = groups.map((g, i) => g.items.slice(0, counts[i]));
  const total = mode === "or" ? counts.reduce((a, b) => a + b, 0) : counts.reduce((a, b) => a * b, 1);
  const cur = pick && pick.mode === mode ? pick.idx : null;

  const picked: string[] | null = (() => {
    if (!cur) return null;
    if (mode === "or") {
      const [gi, ii] = cur;
      return used[gi]?.[ii] != null ? [`${groups[gi].name}: ${used[gi][ii]}`] : null;
    }
    const out = cur.map((ii, gi) => (used[gi]?.[ii] != null ? `${used[gi][ii]} ${groups[gi].name}` : null));
    if (!out.every((x) => x != null)) return null;
    if (p.cell === "product" && groups.length === 2) return [`${used[0][cur[0]]} × ${used[1][cur[1]]} = ${Number(used[0][cur[0]]) * Number(used[1][cur[1]])}`];
    if (p.cell === "concat" && groups.length === 2) return [`${used[0][cur[0]]}${used[1][cur[1]]}`];
    return out as string[];
  })();

  useReportState(onState, { mode, counts, total, picked });

  const setCount = (i: number, v: number) => {
    setCounts((c) => c.map((x, k) => (k === i ? v : x)));
    setPick(null);
  };

  /* ── 수식 줄(색 맞추기) ── */
  const formula = (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      {counts.map((c, i) => (
        <span key={i} className="inline-flex items-baseline gap-x-1">
          {i > 0 && <span className="text-ink-soft">{mode === "or" ? "+" : "×"}</span>}
          <span className={`font-bold ${TEXT[i]}`}>{c}</span>
        </span>
      ))}
      <span className="text-ink-soft">=</span>
      <span className="font-bold text-ink">{total}</span>
      <span className="text-ink-soft">가지</span>
    </span>
  );

  /* ── 또는: 한 줄로 이어 붙이기 ── */
  const orView = (
    <div className="flex flex-col gap-2 px-1 py-2">
      <div className="text-center text-xs text-ink-faint">모두 한 줄로 이어 붙였어요. 이 중에서 딱 하나만 골라요.</div>
      <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label={`하나만 고르기: 모두 ${total}가지`}>
        {used.map((items, gi) =>
          items.map((it, ii) => {
            const on = !!cur && cur[0] === gi && cur[1] === ii;
            const no = used.slice(0, gi).reduce((a, x) => a + x.length, 0) + ii + 1;
            return (
              <button
                key={`${gi}-${ii}`}
                type="button"
                aria-pressed={on}
                aria-label={`${no}번째: ${it} ${groups[gi].name}`}
                onClick={() => setPick(on ? null : { mode: "or", idx: [gi, ii] })}
                className={`flex min-h-11 min-w-11 touch-manipulation flex-col items-center justify-center rounded-lg border px-2 py-1 text-sm font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 ${
                  on ? `${SOLID[gi]} border-transparent ring-2 ring-gold` : CHIP[gi]
                }`}
              >
                <span className="text-[10px] font-normal leading-none opacity-80">{no}</span>
                <span className="leading-tight">{it}</span>
              </button>
            );
          }),
        )}
      </div>
      {/* 길이 막대: 무리마다 칸 수만큼 */}
      <div className="mx-auto flex w-full max-w-md items-center gap-0.5 px-2" aria-hidden="true">
        {used.map((items, gi) => (
          <div key={gi} className="flex min-w-0 flex-col items-center gap-0.5" style={{ flex: items.length }}>
            <div className={`h-2 w-full rounded-full ${BAR[gi]}`} />
            <span className={`text-xs font-semibold ${TEXT[gi]}`}>
              {groups[gi].name} {items.length}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  /* ── 그리고: 표로 펼치기 ── */
  const [g0, g1, g2] = used;
  const sheets = groups.length >= 3 ? g2.map((it, k) => ({ label: it, k })) : [{ label: null as string | null, k: -1 }];
  const cols = g1?.length ?? 1;
  const cellText = groups.length >= 3 ? "text-[11px]" : cols >= 5 ? "text-[11px]" : "text-[13px]";
  /* 칸이 넉넉하면 칸 안에 짝을 글로, 좁으면 색 점으로 */
  const pairText = groups.length < 3 && cols <= 3;
  const cellMode = groups.length >= 3 ? "pair" : p.cell;
  const andView = (
    <div className="flex flex-col gap-2 px-1 py-2">
      <div className="text-center text-xs text-ink-faint">
        왼쪽에 {groups[0].name}, 위에 {groups[1]?.name}
        {groups.length >= 3 ? `, 표 한 장마다 ${groups[2].name} 하나` : ""}. 칸 하나가 경우 하나예요.
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {sheets.map(({ label, k }) => (
          <div key={k} className="min-w-0" style={{ width: groups.length >= 3 ? "min(100%, 15rem)" : "min(100%, 26rem)" }}>
            {label != null && (
              <div className={`mb-1 rounded-md px-2 py-0.5 text-center text-xs font-semibold ${CHIP[2]} border`}>
                {groups[2].name}: {label}
              </div>
            )}
            <div
              className="grid gap-0.5"
              style={{ gridTemplateColumns: `minmax(0, 0.9fr) repeat(${cols}, minmax(0, 1fr))` }}
              role="group"
              aria-label={`${label != null ? `${groups[2].name} ${label}의 표: ` : ""}${groups[0].name} ${g0.length}가지 × ${groups[1].name} ${cols}가지`}
            >
              <div />
              {g1.map((c) => (
                <div key={c} className={`flex min-h-7 min-w-0 items-center justify-center rounded-md px-0.5 text-center font-semibold leading-tight ${cellText} ${CHIP[1]} border`}>
                  {c}
                </div>
              ))}
              {g0.map((r, ri) => (
                <div key={r} className="contents">
                  <div className={`flex min-h-9 min-w-0 items-center justify-center rounded-md px-0.5 text-center font-semibold leading-tight ${cellText} ${CHIP[0]} border`}>
                    {r}
                  </div>
                  {g1.map((c, ci) => {
                    const idx = groups.length >= 3 ? [ri, ci, k] : [ri, ci];
                    const on = !!cur && cur.every((v, t) => v === idx[t]);
                    const name =
                      cellMode === "product"
                        ? `${r} × ${c} = ${Number(r) * Number(c)}`
                        : cellMode === "concat"
                          ? `${r}${c}`
                          : `${r} ${groups[0].name}, ${c} ${groups[1].name}${label != null ? `, ${label} ${groups[2].name}` : ""}`;
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={on}
                        aria-label={name}
                        onClick={() => setPick(on ? null : { mode: "and", idx })}
                        className={`relative flex min-h-9 min-w-0 touch-manipulation items-center justify-center overflow-hidden rounded-md border outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 ${
                          on ? "border-gold bg-gold-soft ring-2 ring-gold" : "border-line bg-surface hover:bg-sunken"
                        }`}
                      >
                        {/* 칸 안의 두(세) 색 점: 어느 줄·어느 칸에서 왔는지 */}
                        {cellMode === "product" ? (
                          <span className="text-[13px] font-bold text-ink" aria-hidden="true" style={{ fontVariantNumeric: "tabular-nums" }}>
                            {Number(r) * Number(c)}
                          </span>
                        ) : cellMode === "concat" ? (
                          <span className="text-[13px] font-bold" aria-hidden="true">
                            <span className={TEXT[0]}>{r}</span>
                            <span className={TEXT[1]}>{c}</span>
                          </span>
                        ) : pairText ? (
                          <span className="px-0.5 text-center text-[12px] font-semibold leading-tight" aria-hidden="true">
                            <span className={TEXT[0]}>{r}</span>
                            <span className="text-ink-faint">·</span>
                            <span className={TEXT[1]}>{c}</span>
                          </span>
                        ) : (
                          <span className="flex items-center gap-0.5" aria-hidden="true">
                            <span className={`size-2 rounded-full ${BAR[0]}`} />
                            <span className={`size-2 rounded-full ${BAR[1]}`} />
                            {label != null && <span className={`size-2 rounded-full ${BAR[2]}`} />}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <WidgetFrame
      hint={mode === "or" ? "하나를 눌러 보세요" : "표의 칸을 눌러 어떤 짝인지 보세요"}
      readout={
        <>
          <Readout label={mode === "or" ? "하나만 고르기" : "하나씩 고르기"} tone="brand" emphasis>
            {formula}
          </Readout>
          {picked && <Readout label="고른 경우">{picked.join(" + ")}</Readout>}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {p.modeChoice && (
            <Segmented
              label="고르는 방식"
              value={mode}
              onChange={(v) => setMode(v)}
              options={[
                { value: "or" as SumProductMode, label: p.orWord },
                { value: "and" as SumProductMode, label: p.andWord },
              ]}
            />
          )}
          {p.editable && (
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {groups.map((g, i) => (
                <Stepper
                  key={g.name}
                  label={g.name}
                  ariaLabel={`${g.name} 가짓수`}
                  value={counts[i]}
                  onChange={(v) => setCount(i, v)}
                  min={1}
                  max={g.items.length}
                  unit="가지"
                  tone={G_TONES[i]}
                />
              ))}
            </div>
          )}
          {!p.editable && pick && (
            <KitButton variant="ghost" onClick={() => setPick(null)}>
              고른 것 지우기
            </KitButton>
          )}
        </div>
      }
    >
      {mode === "or" ? orView : andView}
    </WidgetFrame>
  );
}
