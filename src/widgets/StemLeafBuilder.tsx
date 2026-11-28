"use client";
/**
 * 줄기와 잎·도수분포표 만들기: 흩어진 자료 카드를 하나씩 골라 알맞은 줄(줄기 또는 계급)을 눌러 넣는다.
 * 잘못 넣으면 들어가지 않고 왜 아닌지 짧게 알려 준다(특히 계급의 경계값: '이상'은 넣고 '미만'은 넣지 않는다).
 *
 * params
 * - data: 자료(0 이상의 정수). 기본: 1분 줄넘기 기록 20개
 * - mode: "stem"(줄기와 잎 그림) | "table"(도수분포표). 기본 "stem"
 * - classWidth: 계급의 크기(table). 기본 10
 * - classStart: 첫 계급의 시작(table). 기본: 가장 작은 값 이하의 classWidth 배수
 * - unit: 자료 단위. 기본 "회"
 * - countUnit: 도수 단위. 기본 "명"
 * - autoFill: "나머지 한꺼번에 넣기" 버튼. 기본 true
 * - prefill: 처음부터 넣어 둘 자료 수(앞에서부터). 기본 0
 *
 * onState: { mode, total, placed, mistakes, done, rows: [{ label, from, to, count }] }
 */
import { useId, useMemo, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, WidgetFrame, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "줄기와 잎·도수분포표 만들기",
  description: "흩어진 자료를 하나씩 알맞은 줄기나 계급에 넣어 분포를 정리해요.",
  strand: "data",
  lab: true,
};

type Mode = "stem" | "table";

export interface StemLeafRow {
  label: string;
  /** 이 줄에 들어가는 값의 범위: from 이상 to 미만 */
  from: number;
  to: number;
  count: number;
}

export interface StemLeafState {
  mode: Mode;
  total: number;
  placed: number;
  mistakes: number;
  done: boolean;
  rows: StemLeafRow[];
}

type Params = {
  data?: number[];
  mode?: string;
  classWidth?: number;
  classStart?: number;
  unit?: string;
  countUnit?: string;
  autoFill?: boolean;
  prefill?: number;
};

export const JUMP_ROPE = [67, 72, 58, 80, 64, 75, 91, 69, 70, 83, 61, 77, 72, 86, 60, 79, 54, 73, 88, 65];

interface RowDef {
  key: number;
  from: number;
  to: number;
  label: string;
}

export default function StemLeafBuilder({ params, onState }: WidgetProps<Params, StemLeafState>) {
  const p = withDefaults(params, {
    data: JUMP_ROPE as number[],
    mode: "stem" as string,
    classWidth: 10,
    classStart: undefined as number | undefined,
    unit: "회",
    countUnit: "명",
    autoFill: true,
    prefill: 0,
  });
  const mode: Mode = p.mode === "table" ? "table" : "stem";
  const data = useMemo(() => p.data.map((v) => Math.max(0, Math.round(v))), [p.data]);
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const w = Math.max(1, Math.round(p.classWidth));

  const rows = useMemo<RowDef[]>(() => {
    const out: RowDef[] = [];
    if (mode === "stem") {
      for (let st = Math.floor(lo / 10); st <= Math.floor(hi / 10); st++) out.push({ key: st, from: st * 10, to: st * 10 + 10, label: String(st) });
    } else {
      const start = p.classStart ?? Math.floor(lo / w) * w;
      for (let a = start, k = 0; a <= hi; a += w, k++) out.push({ key: k, from: a, to: a + w, label: `${a} 이상 ~ ${a + w} 미만` });
    }
    return out;
  }, [mode, lo, hi, w, p.classStart]);

  const initPlaced = () => new Set(Array.from({ length: Math.min(data.length, Math.max(0, p.prefill)) }, (_, i) => i));
  const [placed, setPlaced] = useState<Set<number>>(initPlaced);
  const [sel, setSel] = useState<number | null>(() => firstFree(initPlaced(), data.length));
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [lastRow, setLastRow] = useState<number | null>(null);
  const unit = p.unit;
  const cu = p.countUnit;
  const headId = useId();

  const rowOf = (v: number) => rows.findIndex((r) => v >= r.from && v < r.to);
  const counts = rows.map((_, ri) => [...placed].filter((i) => rowOf(data[i]) === ri).length);
  const done = placed.size === data.length;

  useReportState(onState, {
    mode,
    total: data.length,
    placed: placed.size,
    mistakes,
    done,
    rows: rows.map((r, ri) => ({ label: r.label, from: r.from, to: r.to, count: counts[ri] })),
  });

  const put = (ri: number) => {
    if (sel == null) return;
    const v = data[sel];
    const r = rows[ri];
    if (rowOf(v) !== ri) {
      setMistakes((m) => m + 1);
      let text: string;
      if (mode === "stem") text = `${v}의 십의 자리 숫자를 다시 보세요. 줄기 ${r.label}에는 ${r.from}부터 ${r.to - 1}까지만 들어가요.`;
      else if (v === r.to) text = `${v}${josa(v, "은", "는")} 이 계급에 들어가지 않아요. '${r.to} 미만'은 ${r.to}${josa(r.to, "을", "를")} 넣지 않는다는 뜻이에요.`;
      else text = `${v}${josa(v, "은", "는")} ${r.from} 이상 ${r.to} 미만이 아니에요.`;
      setMsg({ tone: "bad", text });
      return;
    }
    const next = new Set(placed);
    next.add(sel);
    setPlaced(next);
    setLastRow(ri);
    setMsg({ tone: "good", text: mode === "stem" ? `${v} → 줄기 ${Math.floor(v / 10)}, 잎 ${v % 10}` : `${v} → ${r.label}` });
    setSel(firstFree(next, data.length, sel));
  };

  const fillAll = () => {
    const all = new Set(data.map((_, i) => i));
    setPlaced(all);
    setSel(null);
    setMsg({ tone: "good", text: "나머지 자료를 모두 넣었어요." });
  };
  const reset = () => {
    const s0 = initPlaced();
    setPlaced(s0);
    setSel(firstFree(s0, data.length));
    setMistakes(0);
    setMsg(null);
    setLastRow(null);
  };

  const big = (counts.length ? Math.max(...counts) : 0) || 1;
  const leavesOf = (ri: number) =>
    [...placed]
      .filter((i) => rowOf(data[i]) === ri)
      .map((i) => data[i] - rows[ri].from)
      .sort((a, b) => a - b);

  const selV = sel != null ? data[sel] : null;

  return (
    <WidgetFrame
      hint="자료 카드를 고른 뒤, 들어갈 줄을 누르세요"
      readout={
        <>
          <Readout label="넣은 자료" tone={done ? "good" : undefined} emphasis={done}>
            {placed.size} / {data.length}
          </Readout>
          {msg && (
            <span className={`text-sm ${msg.tone === "bad" ? "text-bad" : "text-good"}`} role={msg.tone === "bad" ? "alert" : undefined}>
              {msg.text}
            </span>
          )}
          {!msg && selV != null && (
            <span className="text-sm text-ink-soft">
              <b className="text-ink">{selV}</b>
              {unit ? `${unit}${josa(unit, "은", "는")}` : josa(selV, "은", "는")} 어느 줄에 들어갈까요?
            </span>
          )}
        </>
      }
      controls={
        <div className="flex flex-wrap gap-2">
          {p.autoFill && !done && placed.size >= Math.min(3, data.length) && (
            <KitButton onClick={fillAll}>나머지 한꺼번에 넣기</KitButton>
          )}
          <KitButton variant="ghost" onClick={reset} disabled={placed.size === Math.min(data.length, Math.max(0, p.prefill)) && mistakes === 0}>
            처음부터
          </KitButton>
        </div>
      }
    >
      <div className="px-1 pt-1">
        {/* 자료 카드 */}
        <div role="group" aria-label="아직 넣지 않은 자료" className="flex flex-wrap gap-1.5">
          {data.map((v, i) => {
            const isPlaced = placed.has(i);
            const on = sel === i;
            return (
              <button
                key={i}
                type="button"
                disabled={isPlaced}
                aria-pressed={on}
                aria-label={`자료 ${v}${unit}${isPlaced ? " (넣었음)" : ""}`}
                onClick={() => {
                  setSel(i);
                  setMsg(null);
                }}
                className={`min-h-11 min-w-11 rounded-xl border px-2 text-base tabular-nums outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 ${
                  isPlaced
                    ? "border-transparent bg-sunken text-ink-faint line-through decoration-ink-faint/60"
                    : on
                      ? "border-strand-data bg-strand-data-soft font-semibold text-strand-data shadow-card"
                      : "border-line bg-surface text-ink hover:bg-sunken"
                }`}
                style={{ touchAction: "manipulation" }}
              >
                {v}
              </button>
            );
          })}
        </div>

        {/* 줄기와 잎 / 도수분포표 */}
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-sm" aria-labelledby={headId}>
            <caption id={headId} className="sr-only">
              {mode === "stem" ? "줄기와 잎 그림" : "도수분포표"}
            </caption>
            <thead>
              <tr className="border-b-2 border-ink-soft text-ink-soft">
                {mode === "stem" ? (
                  <>
                    <th scope="col" className="w-16 py-1.5 text-center font-medium">줄기</th>
                    <th scope="col" className="border-l-2 border-ink-soft py-1.5 pl-3 text-left font-medium">잎</th>
                  </>
                ) : (
                  <>
                    <th scope="col" className="py-1.5 text-left font-medium">
                      {/* 계급 이름에는 단위 */}
                      계급({unit})
                    </th>
                    <th scope="col" className="py-1.5 text-left font-medium">자료</th>
                    <th scope="col" className="w-20 py-1.5 text-right font-medium">도수({cu})</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => {
                const flash = lastRow === ri;
                const cls = `min-h-11 w-full rounded-lg px-2 text-left outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 ${
                  sel != null ? "cursor-pointer hover:bg-brand-soft" : "cursor-default"
                } ${flash ? "bg-strand-data-soft/60" : ""}`;
                const aria = `${mode === "stem" ? `줄기 ${r.label}` : r.label}에 넣기${sel != null ? `: ${data[sel]}` : ""}`;
                return (
                  // 줄 아무 데나 눌러도 넣어진다(키보드는 줄 안의 버튼으로)
                  <tr key={r.key} className={`border-b border-line ${sel != null ? "cursor-pointer" : ""}`} onClick={(e) => {
                      if (!(e.target as HTMLElement).closest("button")) put(ri);
                    }}
                  >
                    {mode === "stem" ? (
                      <>
                        <td className="py-0.5 text-center text-base font-semibold tabular-nums text-ink">{r.label}</td>
                        <td className="border-l-2 border-ink-soft py-0.5 pl-1">
                          <button type="button" className={`${cls} flex items-center`} onClick={() => put(ri)} disabled={sel == null} aria-label={aria}>
                            <span className="text-base tracking-[0.35em] tabular-nums text-ink">{leavesOf(ri).join(" ")}</span>
                            {!leavesOf(ri).length && <span className="text-xs text-ink-faint">(빈 줄)</span>}
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-0.5 pr-2 whitespace-nowrap">
                          <button type="button" className={`${cls} whitespace-nowrap tabular-nums text-ink`} onClick={() => put(ri)} disabled={sel == null} aria-label={aria}>
                            {r.from} 이상 ~ {r.to} 미만
                          </button>
                        </td>
                        <td className="py-0.5" aria-hidden="true">
                          <span className="flex flex-wrap gap-[3px]">
                            {Array.from({ length: counts[ri] }, (_, k) => (
                              <span key={k} className="inline-block h-4 rounded-sm bg-strand-data" style={{ width: `${Math.max(6, 60 / big)}px` }} />
                            ))}
                          </span>
                        </td>
                        <td className="py-0.5 text-right text-base font-semibold tabular-nums text-ink">{counts[ri]}</td>
                      </>
                    )}
                  </tr>
                );
              })}
              {mode === "table" && (
                <tr className="border-t-2 border-ink-soft">
                  <th scope="row" className="py-1.5 pl-2 text-left font-medium text-ink-soft">합계</th>
                  <td />
                  <td className="py-1.5 text-right text-base font-semibold tabular-nums text-ink">{placed.size}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {mode === "stem" && rows.length > 0 && (
          <p className="mt-1.5 text-right text-xs text-ink-faint">
            ({rows[0].label} | {lo % 10}
            {josa(lo % 10, "은", "는")} {rows[0].from + (lo % 10)}
            {unit})
          </p>
        )}
      </div>
    </WidgetFrame>
  );
}

/**
 * 조사 고르기: 마지막 소리에 받침이 있으면 a(은/을), 없으면 b(는/를).
 * 숫자는 끝자리로 읽는다(2·4·5·9로 끝나면 받침 없음, 0으로 끝나면 십·백… 이라 받침 있음).
 */
function josa(w: number | string, a: string, b: string): string {
  if (typeof w === "number") return [2, 4, 5, 9].includes(Math.abs(Math.round(w)) % 10) ? b : a;
  const c = w.charCodeAt(w.length - 1);
  if (c >= 0xac00 && c <= 0xd7a3) return (c - 0xac00) % 28 ? a : b;
  return a;
}

function firstFree(placed: Set<number>, n: number, after = -1): number | null {
  for (let k = 1; k <= n; k++) {
    const i = (after + k) % n;
    if (!placed.has(i)) return i;
  }
  return null;
}
