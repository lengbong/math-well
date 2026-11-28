"use client";
/**
 * 띠그래프·원그래프 만들기: 항목별 자료 수로 전체에 대한 백분율을 구해 띠(또는 원)를 나눈다.
 * - 띠·원의 경계를 끌면 한 항목에서 옆 항목으로 한 명씩 옮겨 간다(합계는 그대로).
 * - 표의 −/+로 자료 수를 바꾸면 합계가 바뀌고 모든 백분율이 다시 계산된다.
 * - 막대그래프로 바꿔 보면 같은 자료를 "양"으로 보는 그래프와 "비율"로 보는 그래프를 견줄 수 있다.
 *
 * params
 * - items: [{ name, count, tone? }] 항목(최대 6개). 기본 예시 4개
 * - view: "band" | "pie" | "bar". 기본 "band"
 * - views: 고를 수 있는 보기 목록. 기본 [view] (하나면 고르기 버튼이 없다)
 * - edit: "both" | "drag" | "table" | "none". 기본 "both"
 * - unit: 자료 단위. 기본 "명"
 * - title: 무엇을 조사했는지(그래프 위 제목)
 * - label: 띠 이름(비교할 때). 기본 ""
 * - compare: { label, items: [{ name, count }] } 아래에 견줄 띠(띠 보기에서만)
 * - ticks: 띠 아래 눈금자 / 원 둘레 눈금. 기본 true
 * - showPercent: 그래프 안에 백분율. 기본 true
 * - maxCount: 표에서 한 항목의 최댓값. 기본 40
 *
 * onState: { view, total, items: [{ name, count, percent }], counts: { [name]: count } }
 */
import { useState, type KeyboardEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Readout,
  Segmented,
  Stage,
  Stepper,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  tone as toneOf,
  useReportState,
  useStage,
  useStageDrag,
  withDefaults,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "띠그래프·원그래프",
  description: "자료 수를 바꾸거나 경계를 끌어 띠그래프·원그래프의 백분율이 어떻게 바뀌는지 봐요.",
  strand: "data",
  lab: true,
};

type View = "band" | "pie" | "bar";
export type GraphItem = { name: string; count: number; tone?: Tone };

export type BandPieGraphParams = {
  items?: GraphItem[];
  view?: View;
  views?: View[];
  edit?: "both" | "drag" | "table" | "none";
  unit?: string;
  title?: string;
  label?: string;
  compare?: { label: string; items: GraphItem[] };
  ticks?: boolean;
  showPercent?: boolean;
  maxCount?: number;
};

export interface BandPieGraphState {
  view: View;
  total: number;
  items: { name: string; count: number; percent: number }[];
  counts: Record<string, number>;
}

const TONES: Tone[] = ["data", "function", "number", "geometry", "algebra", "soft"];
const VIEW_NAME: Record<View, string> = { band: "띠그래프", pie: "원그래프", bar: "막대그래프" };

/** 백분율 글: 자연수면 그대로, 아니면 소수 첫째 자리까지 "약 …%" */
export function pctText(count: number, total: number) {
  if (total <= 0) return "0%";
  const v = (count / total) * 100;
  const r = Math.round(v * 10) / 10;
  return Math.abs(v - Math.round(v)) < 1e-9 ? `${Math.round(v)}%` : `약 ${fmtNum(r)}%`;
}

type Cat = { name: string; tone: Tone };

export default function BandPieGraph({ params, onState }: WidgetProps<BandPieGraphParams, BandPieGraphState>) {
  const p = withDefaults(params, {
    items: [
      { name: "떡볶이", count: 8 },
      { name: "짜장면", count: 6 },
      { name: "돈가스", count: 4 },
      { name: "카레", count: 2 },
    ] as GraphItem[],
    view: "band" as string,
    views: undefined as View[] | undefined,
    edit: "both" as string,
    unit: "명",
    title: "",
    label: "",
    compare: undefined as { label: string; items: GraphItem[] } | undefined,
    ticks: true,
    showPercent: true,
    maxCount: 40,
  });
  const cats: Cat[] = p.items.slice(0, 6).map((it, i) => ({ name: it.name, tone: it.tone ?? TONES[i % TONES.length] }));
  const v0: View = p.view === "pie" || p.view === "bar" ? p.view : "band";
  const views = (p.views ?? [v0]).filter((v): v is View => v === "band" || v === "pie" || v === "bar");
  const canDrag = p.edit === "both" || p.edit === "drag";
  const canTable = p.edit === "both" || p.edit === "table";

  const [counts, setCounts] = useState<number[]>(() => p.items.slice(0, 6).map((it) => Math.max(0, Math.round(it.count))));
  const [view, setView] = useState<View>(v0);
  const total = counts.reduce((a, b) => a + b, 0);

  useReportState(onState, {
    view,
    total,
    items: cats.map((c, i) => ({ name: c.name, count: counts[i], percent: total > 0 ? cleanFloat((counts[i] / total) * 100) : 0 })),
    counts: Object.fromEntries(cats.map((c, i) => [c.name, counts[i]])),
  });

  /** 경계 i(항목 i와 i+1 사이)를 누적 자료 수 cum으로 옮긴다. 합계는 그대로. */
  const setBoundary = (i: number, cum: number) => {
    setCounts((cs) => {
      const before = cs.slice(0, i).reduce((a, b) => a + b, 0);
      const pair = cs[i] + cs[i + 1];
      const left = clamp(Math.round(cum) - before, 0, pair);
      if (left === cs[i]) return cs;
      return cs.map((c, k) => (k === i ? left : k === i + 1 ? pair - left : c));
    });
  };
  const setCount = (i: number, v: number) => setCounts((cs) => (cs[i] === v ? cs : cs.map((c, k) => (k === i ? v : c))));

  const top = total > 0 ? counts.indexOf(Math.max(...counts)) : -1;

  return (
    <WidgetFrame
      title={p.title || undefined}
      hint={
        view === "bar"
          ? canTable || canDrag
            ? "막대를 위아래로 끌거나 표를 바꿔 보세요"
            : undefined
          : canDrag
            ? `${view === "band" ? "띠" : "원"}의 경계를 끌어 보세요`
            : canTable
              ? "표의 수를 바꿔 보세요"
              : undefined
      }
      readout={
        <>
          <Readout label="합계">
            {total}
            {p.unit}
          </Readout>
          {top >= 0 && (
            <Readout label="가장 많은 항목" tone={cats[top].tone} emphasis>
              {cats[top].name} {pctText(counts[top], total)}
            </Readout>
          )}
        </>
      }
      controls={
        views.length > 1 ? (
          <Segmented label="그래프 종류" value={view} onChange={setView} tone="data" options={views.map((v) => ({ value: v, label: VIEW_NAME[v] }))} />
        ) : undefined
      }
      footer={
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {cats.map((c, i) =>
            canTable ? (
              <Stepper
                key={c.name}
                label={
                  <span>
                    <span className={`mr-1 inline-block size-2.5 rounded-full ${toneOf(c.tone).bg}`} />
                    {c.name} · {pctText(counts[i], total)}
                  </span>
                }
                ariaLabel={`${c.name} ${p.unit} 수`}
                value={counts[i]}
                onChange={(v) => setCount(i, v)}
                min={0}
                max={p.maxCount}
                unit={p.unit}
                tone={c.tone}
              />
            ) : (
              <span key={c.name} className="inline-flex items-center gap-1.5 text-sm">
                <span className={`inline-block size-2.5 rounded-full ${toneOf(c.tone).bg}`} />
                <span className="text-ink">{c.name}</span>
                <span className="tabular-nums text-ink-soft">
                  {counts[i]}
                  {p.unit} · {pctText(counts[i], total)}
                </span>
              </span>
            ),
          )}
        </div>
      }
    >
      {view === "band" && (
        <BandStage
          cats={cats}
          counts={counts}
          total={total}
          unit={p.unit}
          label={p.label}
          compare={p.compare}
          ticks={p.ticks}
          showPercent={p.showPercent}
          canDrag={canDrag}
          setBoundary={setBoundary}
        />
      )}
      {view === "pie" && (
        <PieStage cats={cats} counts={counts} total={total} unit={p.unit} ticks={p.ticks} showPercent={p.showPercent} canDrag={canDrag} setBoundary={setBoundary} />
      )}
      {view === "bar" && <BarStage cats={cats} counts={counts} unit={p.unit} max={p.maxCount} canDrag={canTable || canDrag} setCount={setCount} />}
    </WidgetFrame>
  );
}

/* ───────── 공통: 경계 손잡이 ───────── */

function boundaryKeys(i: number, cum: number, setBoundary: (i: number, cum: number) => void) {
  return (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    setBoundary(i, cum + d);
  };
}

const cumulative = (counts: number[]) => {
  const out: number[] = [];
  let acc = 0;
  for (const c of counts) out.push((acc += c));
  return out;
};

/* ───────── 띠그래프 ───────── */

const BAND_H = 54;

function BandStage({
  cats,
  counts,
  total,
  unit,
  label,
  compare,
  ticks,
  showPercent,
  canDrag,
  setBoundary,
}: {
  cats: Cat[];
  counts: number[];
  total: number;
  unit: string;
  label: string;
  compare?: { label: string; items: GraphItem[] };
  ticks: boolean;
  showPercent: boolean;
  canDrag: boolean;
  setBoundary: (i: number, cum: number) => void;
}) {
  const hasCmp = !!compare && compare.items.length > 0;
  const height = 20 + BAND_H + (ticks ? 30 : 8) + (hasCmp ? 24 + BAND_H + 8 : 0) + 12;
  const desc = cats.map((c, i) => `${c.name} ${pctText(counts[i], total)}`).join(", ");
  return (
    <Stage xMin={0} xMax={100} yMin={0} yMax={1} height={height} padding={{ left: 14, right: 14, top: 12, bottom: 10 }} label={`띠그래프: ${desc}`}>
      <Band y={20} cats={cats} counts={counts} total={total} label={label} showPercent={showPercent} />
      {ticks && <Ruler y={20 + BAND_H} />}
      {hasCmp && (
        <Band
          y={20 + BAND_H + (ticks ? 30 : 8) + 24}
          cats={compare!.items.map((it, i) => ({ name: it.name, tone: it.tone ?? cats.find((c) => c.name === it.name)?.tone ?? TONES[i % TONES.length] }))}
          counts={compare!.items.map((it) => it.count)}
          total={compare!.items.reduce((a, b) => a + b.count, 0)}
          label={compare!.label}
          showPercent={showPercent}
        />
      )}
      {canDrag &&
        total > 0 &&
        cumulative(counts)
          .slice(0, -1)
          .map((cum, i) => <BandHandle key={i} i={i} cum={cum} total={total} unit={unit} name={`${cats[i].name}·${cats[i + 1].name} 경계`} setBoundary={setBoundary} />)}
    </Stage>
  );
}

function Band({ y, cats, counts, total, label, showPercent }: { y: number; cats: Cat[]; counts: number[]; total: number; label: string; showPercent: boolean }) {
  const s = useStage();
  const y0 = s.plot.top + y;
  const cum = cumulative(counts);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {label && (
        <text x={s.plot.left} y={y0 - 6} className="fill-ink-soft text-[12px] font-semibold">
          {label}
        </text>
      )}
      {cats.map((c, i) => {
        const a = total > 0 ? ((cum[i] - counts[i]) / total) * 100 : 0;
        const b = total > 0 ? (cum[i] / total) * 100 : 0;
        const x0 = s.sx(a);
        const w = s.sx(b) - x0;
        if (w <= 0) return null;
        const t = toneOf(c.tone);
        const pct = pctText(counts[i], total).replace("약 ", "");
        const nameFits = w >= Math.max(c.name.length * 12 + 6, 40);
        const pctFits = w >= pct.length * 7 + 6;
        return (
          <g key={c.name + i}>
            <rect x={x0} y={y0} width={w} height={BAND_H} className={`${t.fill} stroke-surface`} strokeWidth={1.5} opacity={0.85} />
            {showPercent && nameFits && (
              <text x={x0 + w / 2} y={y0 + BAND_H / 2 - 4} textAnchor="middle" className="fill-surface text-[12px] font-semibold">
                {c.name}
              </text>
            )}
            {showPercent && pctFits && (
              <text x={x0 + w / 2} y={y0 + BAND_H / 2 + (nameFits ? 13 : 5)} textAnchor="middle" className="fill-surface text-[12px]">
                {pct}
              </text>
            )}
          </g>
        );
      })}
      <rect x={s.plot.left} y={y0} width={s.plot.width} height={BAND_H} className="fill-none stroke-ink-soft" strokeWidth={1.5} />
    </g>
  );
}

function Ruler({ y }: { y: number }) {
  const s = useStage();
  const y0 = s.plot.top + y + 4;
  const every = s.plot.width >= 420 ? 10 : 20;
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {Array.from({ length: 101 }, (_, v) => v)
        .filter((v) => v % 5 === 0)
        .map((v) => (
          <line key={v} x1={s.sx(v)} x2={s.sx(v)} y1={y0} y2={y0 + (v % 10 === 0 ? 7 : 4)} className="stroke-ink-faint" strokeWidth={1} />
        ))}
      {Array.from({ length: 100 / every + 1 }, (_, k) => k * every).map((v) => (
        <text key={v} x={v === 100 ? s.sx(100) + 12 : s.sx(v)} y={y0 + 20} textAnchor={v === 100 ? "end" : "middle"} className="fill-ink-faint text-[10px]">
          {v === 100 ? "100(%)" : v}
        </text>
      ))}
    </g>
  );
}

function BandHandle({ i, cum, total, unit, name, setBoundary }: { i: number; cum: number; total: number; unit: string; name: string; setBoundary: (i: number, cum: number) => void }) {
  const s = useStage();
  const drag = useStageDrag<SVGRectElement>({
    onMove: ({ point }) => setBoundary(i, (point[0] / 100) * total),
  });
  const onKey = boundaryKeys(i, cum, setBoundary);
  const x = s.sx((cum / total) * 100);
  const y0 = s.plot.top + 20;
  return (
    <g>
      <rect x={x - 4} y={y0 - 6} width={8} height={BAND_H + 12} rx={4} className="fill-surface stroke-ink" strokeWidth={1.5} pointerEvents="none" />
      <line x1={x} x2={x} y1={y0 + BAND_H / 2 - 8} y2={y0 + BAND_H / 2 + 8} className="stroke-ink-soft" strokeWidth={1.5} pointerEvents="none" />
      <rect
        {...drag.bind}
        x={x - 22}
        y={y0 - 8}
        width={44}
        height={BAND_H + 16}
        fill="transparent"
        className="mw-draggable outline-none focus-visible:stroke-brand"
        strokeWidth={2}
        tabIndex={0}
        role="slider"
        aria-label={name}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={cum}
        aria-valuetext={`앞에서부터 ${cum}${unit}`}
        onKeyDown={onKey}
      />
    </g>
  );
}

/* ───────── 원그래프 ───────── */

function PieStage({
  cats,
  counts,
  total,
  unit,
  ticks,
  showPercent,
  canDrag,
  setBoundary,
}: {
  cats: Cat[];
  counts: number[];
  total: number;
  unit: string;
  ticks: boolean;
  showPercent: boolean;
  canDrag: boolean;
  setBoundary: (i: number, cum: number) => void;
}) {
  const desc = cats.map((c, i) => `${c.name} ${pctText(counts[i], total)}`).join(", ");
  return (
    <Stage xMin={-1.55} xMax={1.55} yMin={-1.3} yMax={1.3} maxHeight={340} label={`원그래프: ${desc}`}>
      <Pie cats={cats} counts={counts} total={total} ticks={ticks} showPercent={showPercent} />
      {canDrag &&
        total > 0 &&
        cumulative(counts)
          .slice(0, -1)
          .map((cum, i) => <PieHandle key={i} i={i} cum={cum} total={total} unit={unit} name={`${cats[i].name}·${cats[i + 1].name} 경계`} setBoundary={setBoundary} />)}
    </Stage>
  );
}

/** 위(12시)에서 시계 방향으로 frac(0~1)만큼 간 원 위의 점(SVG) */
function pieXY(s: ReturnType<typeof useStage>, frac: number, r: number): Vec2 {
  const a = frac * Math.PI * 2;
  return s.toSvg([r * Math.sin(a), r * Math.cos(a)]);
}

function Pie({ cats, counts, total, ticks, showPercent }: { cats: Cat[]; counts: number[]; total: number; ticks: boolean; showPercent: boolean }) {
  const s = useStage();
  const [cx, cy] = s.toSvg([0, 0]);
  const R = s.unitX;
  const cum = cumulative(counts);
  const parts = cats.map((c, i) => {
    const a = total > 0 ? (cum[i] - counts[i]) / total : 0;
    const b = total > 0 ? cum[i] / total : 0;
    return { c, i, a, b };
  });
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {parts.map(({ c, i, a, b }) => {
        if (b - a <= 0) return null;
        const t = toneOf(c.tone);
        if (b - a >= 1 - 1e-9) return <circle key={i} cx={cx} cy={cy} r={R} className={`${t.fill} stroke-surface`} strokeWidth={1.5} opacity={0.85} />;
        const [x0, y0] = pieXY(s, a, 1);
        const [x1, y1] = pieXY(s, b, 1);
        const large = b - a > 0.5 ? 1 : 0;
        return <path key={i} d={`M${cx} ${cy}L${x0} ${y0}A${R} ${R} 0 ${large} 1 ${x1} ${y1}Z`} className={`${t.fill} stroke-surface`} strokeWidth={1.5} opacity={0.85} />;
      })}
      <circle cx={cx} cy={cy} r={R} className="fill-none stroke-ink-soft" strokeWidth={1.5} />
      {ticks &&
        Array.from({ length: 100 }, (_, k) => {
          const [xa, ya] = pieXY(s, k / 100, 1);
          const [xb, yb] = pieXY(s, k / 100, k % 10 === 0 ? 1.08 : k % 5 === 0 ? 1.055 : 1.03);
          return <line key={k} x1={xa} y1={ya} x2={xb} y2={yb} className="stroke-ink-faint" strokeWidth={k % 10 === 0 ? 1.2 : 0.7} />;
        })}
      {showPercent &&
        parts.map(({ c, i, a, b }) => {
          const f = b - a;
          if (f <= 0) return null;
          const pct = pctText(counts[i], total).replace("약 ", "");
          const mid = (a + b) / 2;
          if (f >= 0.08) {
            const [lx, ly] = pieXY(s, mid, f >= 0.999 ? 0 : 0.6);
            const fitsName = f >= 0.12 && R * f * 3.5 > c.name.length * 11;
            return (
              <g key={i}>
                {fitsName && (
                  <text x={lx} y={ly - 3} textAnchor="middle" className="fill-surface text-[12px] font-semibold">
                    {c.name}
                  </text>
                )}
                <text x={lx} y={ly + (fitsName ? 13 : 4)} textAnchor="middle" className="fill-surface text-[12px]">
                  {pct}
                </text>
              </g>
            );
          }
          const [lx, ly] = pieXY(s, mid, 1.22);
          return (
            <text key={i} x={lx} y={ly + 4} textAnchor="middle" className={`${toneOf(c.tone).fill} text-[11px] font-semibold`}>
              {c.name} {pct}
            </text>
          );
        })}
    </g>
  );
}

function PieHandle({ i, cum, total, unit, name, setBoundary }: { i: number; cum: number; total: number; unit: string; name: string; setBoundary: (i: number, cum: number) => void }) {
  const s = useStage();
  const frac = cum / total;
  const drag = useStageDrag<SVGCircleElement>({
    onMove: ({ point }) => {
      let f = Math.atan2(point[0], point[1]) / (Math.PI * 2);
      if (f < 0) f += 1;
      // 12시 근처에서 0과 1이 갈라지지 않게 지금 위치에 가까운 쪽을 고른다
      const cands = [f - 1, f, f + 1];
      const best = cands.reduce((m, v) => (Math.abs(v - frac) < Math.abs(m - frac) ? v : m), f);
      setBoundary(i, best * total);
    },
  });
  const onKey = boundaryKeys(i, cum, setBoundary);
  const [x, y] = pieXY(s, frac, 1);
  const [cx, cy] = s.toSvg([0, 0]);
  return (
    <g>
      <line x1={cx} y1={cy} x2={x} y2={y} className="stroke-ink" strokeWidth={1.5} pointerEvents="none" />
      <circle cx={x} cy={y} r={drag.dragging ? 10 : 8} className="fill-surface stroke-ink" strokeWidth={2} pointerEvents="none" />
      <circle
        {...drag.bind}
        cx={x}
        cy={y}
        r={22}
        fill="transparent"
        className="mw-draggable outline-none focus-visible:stroke-brand"
        strokeWidth={2}
        tabIndex={0}
        role="slider"
        aria-label={name}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={cum}
        aria-valuetext={`12시부터 ${cum}${unit}`}
        onKeyDown={onKey}
      />
    </g>
  );
}

/* ───────── 막대그래프 ───────── */

function BarStage({ cats, counts, unit, max, canDrag, setCount }: { cats: Cat[]; counts: number[]; unit: string; max: number; canDrag: boolean; setCount: (i: number, v: number) => void }) {
  const top = Math.max(10, Math.ceil((Math.max(...counts) + 2) / 5) * 5);
  const desc = cats.map((c, i) => `${c.name} ${counts[i]}${unit}`).join(", ");
  return (
    <Stage xMin={0} xMax={cats.length} yMin={0} yMax={top} height={240} padding={{ left: 36, right: 10, top: 22, bottom: 28 }} label={`막대그래프: ${desc}`}>
      <BarAxis top={top} unit={unit} />
      {cats.map((c, i) => (
        <BarColumn key={c.name} i={i} cat={c} value={counts[i]} unit={unit} max={Math.min(max, top)} canDrag={canDrag} setCount={setCount} />
      ))}
    </Stage>
  );
}

function BarAxis({ top, unit }: { top: number; unit: string }) {
  const s = useStage();
  const step = top <= 10 ? 2 : top <= 25 ? 5 : 10;
  const vs: number[] = [];
  for (let v = 0; v <= top; v += step) vs.push(v);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {vs.map((v) => (
        <g key={v}>
          <line x1={s.plot.left} x2={s.plot.right} y1={s.sy(v)} y2={s.sy(v)} className="stroke-line" strokeWidth={v === 0 ? 1.5 : 0.75} />
          <text x={s.plot.left - 6} y={s.sy(v) + 4} textAnchor="end" className="fill-ink-faint text-[11px]">
            {v}
          </text>
        </g>
      ))}
      <text x={4} y={12} className="fill-ink-faint text-[11px]">
        ({unit})
      </text>
    </g>
  );
}

function BarColumn({ i, cat, value, unit, max, canDrag, setCount }: { i: number; cat: Cat; value: number; unit: string; max: number; canDrag: boolean; setCount: (i: number, v: number) => void }) {
  const s = useStage();
  const set = (y: number) => {
    const v = clamp(Math.round(y), 0, max);
    if (v !== value) setCount(i, v);
  };
  const drag = useStageDrag<SVGRectElement>({
    disabled: !canDrag,
    onStart: ({ point }) => set(point[1]),
    onMove: ({ point }) => set(point[1]),
  });
  const t = toneOf(cat.tone);
  const x0 = s.sx(i + 0.2);
  const w = s.unitX * 0.6;
  return (
    <g>
      <rect x={x0} y={s.sy(value)} width={w} height={s.sy(0) - s.sy(value)} rx={3} className={t.fill} opacity={0.85} pointerEvents="none" />
      <text x={x0 + w / 2} y={s.sy(value) - 6} textAnchor="middle" className="pointer-events-none fill-ink text-[12px] font-semibold">
        {value}
      </text>
      <text x={x0 + w / 2} y={s.plot.bottom + 18} textAnchor="middle" className="pointer-events-none fill-ink-soft text-[12px]">
        {cat.name}
      </text>
      {canDrag && (
        <rect
          {...drag.bind}
          x={s.sx(i)}
          y={s.plot.top - 10}
          width={s.unitX}
          height={s.plot.height + 10}
          fill="transparent"
          className="mw-draggable outline-none"
          tabIndex={0}
          role="slider"
          aria-label={`${cat.name} ${unit} 수`}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={value}
          onKeyDown={(e) => {
            const d = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -1 : 0;
            if (!d) return;
            e.preventDefault();
            set(value + d);
          }}
        />
      )}
    </g>
  );
}
