"use client";
/**
 * 사분위수와 상자그림: 수직선 위 자료 점(같은 값은 위로 쌓임)을 좌우로 끌면
 * 최솟값·제1사분위수·제2사분위수(중앙값)·제3사분위수·최댓값과 상자그림이 바로 따라 바뀐다.
 * 여러 집단(groups)을 한 축 위에 나란히 그려 비교할 수도 있다.
 *
 * 사분위수 구하는 법(이 위젯과 레슨에서 쓰는 한 가지 방법):
 *   크기순으로 늘어놓고 중앙값을 제2사분위수로 한다. 변량의 개수가 홀수이면 중앙값을 빼고,
 *   짝수이면 그대로 반으로 나눈다. 아래쪽 절반의 중앙값이 제1사분위수, 위쪽 절반의 중앙값이 제3사분위수이다.
 *
 * params
 * - data: 자료(정수). 기본 [12, 18, 20, 23, 25, 27, 28, 30, 33, 36, 45]
 * - groups: 여러 집단 [{ name, data, locked? }]. 주면 data 대신 쓴다
 * - min, max: 수직선 범위(정수). 기본 0, 50
 * - unit: 단위. 기본 ""
 * - show: 보일 것 ["box", "marks"]. box=상자그림, marks=다섯 값 눈금과 숫자. 기본 둘 다
 * - dots: 자료 점을 보일지. 기본 true(false면 상자그림만, 끌 수 없음)
 * - split: 아래에 크기순 나열과 반으로 나누기를 보일지. 기본 true
 * - movable: 끌 수 있는 점의 번호(첫 집단, 0부터). 기본 전부
 * - editable: 점 더하기/빼기(첫 집단). 기본 false
 * - maxCount: editable일 때 점 개수 상한. 기본 15
 *
 * onState: { groups: [{ name, values(크기순), n, min, q1, q2, q3, max }], 그리고 첫 집단의 n, min, q1, q2, q3, max }
 */
import { useMemo, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Bubble,
  DragPoint,
  KitButton,
  Readout,
  Stage,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  onHorizontal,
  useReportState,
  useStage,
  useStageDrag,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "사분위수와 상자그림",
  description: "자료 점을 끌어 사분위수와 상자그림이 어떻게 바뀌는지 보고, 두 집단의 상자그림을 나란히 비교해요.",
  strand: "data",
  lab: true,
};

export interface FiveNumbers {
  n: number;
  min: number;
  q1: number;
  q2: number;
  q3: number;
  max: number;
}

export interface BoxGroupState extends FiveNumbers {
  name: string;
  values: number[];
}

export interface QuartileBoxState extends FiveNumbers {
  groups: BoxGroupState[];
}

type GroupParam = { name?: string; data: number[]; locked?: boolean };

type Params = {
  data?: number[];
  groups?: GroupParam[];
  min?: number;
  max?: number;
  unit?: string;
  show?: string[];
  dots?: boolean;
  split?: boolean;
  movable?: number[];
  editable?: boolean;
  maxCount?: number;
};

/** 크기순 자료의 중앙값 */
export function medianSorted(a: number[]): number {
  const n = a.length;
  if (!n) return NaN;
  return n % 2 ? a[(n - 1) / 2] : cleanFloat((a[n / 2 - 1] + a[n / 2]) / 2);
}

/** 아래쪽 절반과 위쪽 절반(개수가 홀수이면 중앙값을 뺀다) */
export function halves(sorted: number[]): { lower: number[]; upper: number[] } {
  const n = sorted.length;
  return { lower: sorted.slice(0, Math.floor(n / 2)), upper: sorted.slice(Math.ceil(n / 2)) };
}

/** 최솟값·사분위수·최댓값. 자료가 1개이면 모두 그 값 */
export function fiveNumbers(values: number[]): FiveNumbers {
  const a = [...values].sort((x, y) => x - y);
  const n = a.length;
  if (!n) return { n: 0, min: NaN, q1: NaN, q2: NaN, q3: NaN, max: NaN };
  if (n === 1) return { n, min: a[0], q1: a[0], q2: a[0], q3: a[0], max: a[0] };
  const { lower, upper } = halves(a);
  return { n, min: a[0], q1: medianSorted(lower), q2: medianSorted(a), q3: medianSorted(upper), max: a[n - 1] };
}

const ROW = 20; // 쌓인 점 한 줄의 px
const BOX_H = 30; // 상자 높이 px
const MARK_ROOM = 34; // 상자 위 숫자 두 줄
const GAP = 14;
const AXIS = 30;

interface Layout {
  base: number; // 점 맨 아래 줄 중심의 SVG y
  boxMid: number; // 상자 가운데 SVG y
  top: number;
  bottom: number;
}

export default function QuartileBoxPlotBuilder({ params, onState }: WidgetProps<Params, QuartileBoxState>) {
  const p = withDefaults(params, {
    data: [12, 18, 20, 23, 25, 27, 28, 30, 33, 36, 45] as number[],
    groups: undefined as GroupParam[] | undefined,
    min: 0,
    max: 50,
    unit: "",
    show: ["box", "marks"] as string[],
    dots: true,
    split: true,
    movable: undefined as number[] | undefined,
    editable: false,
    maxCount: 15,
  });
  const min = Math.round(p.min);
  const max = Math.max(min + 2, Math.round(p.max));
  const [defs] = useState<GroupParam[]>(() => (p.groups?.length ? p.groups : [{ name: "", data: p.data }]));
  const [vals, setVals] = useState<number[][]>(() => defs.map((g) => g.data.map((v) => clamp(Math.round(v), min, max))));
  const [movable] = useState(() => (p.movable ? new Set(p.movable) : null));
  const showBox = p.show.includes("box");
  const showMarks = p.show.includes("marks");
  const multi = defs.length > 1;
  const u = p.unit;

  const groups = useMemo<BoxGroupState[]>(
    () => vals.map((v, g) => ({ name: defs[g].name ?? "", values: [...v].sort((a, b) => a - b), ...fiveNumbers(v) })),
    [vals, defs],
  );
  const first = groups[0];
  useReportState(onState, { groups, n: first.n, min: first.min, q1: first.q1, q2: first.q2, q3: first.q3, max: first.max });

  const canMove = (g: number, i: number) => p.dots && !defs[g].locked && (g > 0 || !movable || movable.has(i));

  // 같은 값끼리 쌓는 높이(원래 번호 순)
  const stacks = useMemo(
    () =>
      vals.map((arr) => {
        const seen = new Map<number, number>();
        return arr.map((v) => {
          const k = seen.get(v) ?? 0;
          seen.set(v, k + 1);
          return k;
        });
      }),
    [vals],
  );

  // 세로 배치(px): 집단마다 [숫자 두 줄][상자][점 쌓기]
  let y = 6;
  const layout: Layout[] = vals.map((_, g) => {
    const tall = p.dots ? Math.max(3, ...stacks[g].map((k) => k + 1)) : 0;
    const top = y;
    const boxMid = y + (showMarks ? MARK_ROOM : 4) + BOX_H / 2;
    const base = boxMid + BOX_H / 2 + 8 + (tall - 0.5) * ROW;
    y = (p.dots ? base + ROW / 2 : boxMid + BOX_H / 2) + GAP;
    return { base, boxMid, top, bottom: y - GAP };
  });
  const axisY = y - GAP + 10;
  const height = Math.round(axisY + AXIS);
  const padLeft = multi ? 44 : 8;

  const setAt = (g: number, i: number, v: number) =>
    setVals((all) => (all[g][i] === v ? all : all.map((arr, h) => (h === g ? arr.map((x, j) => (j === i ? v : x)) : arr))));

  return (
    <WidgetFrame
      hint={p.dots ? "점을 좌우로 끌어 보세요(Tab → 화살표도 돼요)" : undefined}
      readout={
        multi ? (
          <div className="flex w-full flex-col gap-1.5">
            {groups.map((g, i) => (
              <div key={i} className="flex flex-wrap items-center gap-1.5">
                <span className="min-w-8 text-xs font-semibold text-ink">{g.name}</span>
                <FiveReadouts g={g} unit={u} compact />
              </div>
            ))}
          </div>
        ) : (
          <FiveReadouts g={first} unit={u} />
        )
      }
      controls={
        p.editable ? (
          <div className="flex flex-wrap gap-2">
            <KitButton
              onClick={() => setVals((all) => all.map((arr, g) => (g === 0 ? [...arr, clamp(Math.round(first.q2), min, max)] : arr)))}
              disabled={first.n >= p.maxCount}
              aria-label="자료 점 하나 더하기"
            >
              ＋ 점 더하기
            </KitButton>
            <KitButton onClick={() => setVals((all) => all.map((arr, g) => (g === 0 ? arr.slice(0, -1) : arr)))} disabled={first.n <= 4} aria-label="마지막에 더한 자료 점 빼기">
              − 점 빼기
            </KitButton>
          </div>
        ) : undefined
      }
      footer={p.split ? <SplitRows groups={groups} multi={multi} /> : undefined}
    >
      <Stage
        xMin={min - 0.8}
        xMax={max + 0.8}
        yMin={0}
        yMax={1}
        height={height}
        padding={{ top: 0, bottom: 0, left: padLeft, right: 8 }}
        label={groups
          .map((g) => `${g.name ? g.name + ": " : ""}최솟값 ${fmtNum(g.min)}, 제1사분위수 ${fmtNum(g.q1)}, 중앙값 ${fmtNum(g.q2)}, 제3사분위수 ${fmtNum(g.q3)}, 최댓값 ${fmtNum(g.max)}`)
          .join(". ")}
      >
        <AxisLine min={min} max={max} axisY={axisY} />
        {groups.map((g, gi) => (
          <g key={gi}>
            {multi && <GroupName name={g.name} y={layout[gi].boxMid} />}
            {showBox && <BoxPlot g={g} mid={layout[gi].boxMid} />}
            {showMarks && <FiveMarks g={g} mid={layout[gi].boxMid} showBox={showBox} axisY={axisY} />}
          </g>
        ))}
        {p.dots && (
          <>
            <g style={{ pointerEvents: "none" }}>
              {vals.map((arr, g) =>
                arr.map((v, i) => (
                  <Dot
                    key={`${g}-${i}`}
                    v={v}
                    py={layout[g].base - stacks[g][i] * ROW}
                    min={min}
                    max={max}
                    label={`${defs[g].name ? defs[g].name + " " : ""}자료 ${i + 1}`}
                    disabled={!canMove(g, i)}
                    unit={u}
                    onChange={(nv) => setAt(g, i, nv)}
                  />
                )),
              )}
            </g>
            <Grabber vals={vals} stacks={stacks} layout={layout} canMove={canMove} min={min} max={max} unit={u} onChange={setAt} />
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}

function FiveReadouts({ g, unit, compact }: { g: FiveNumbers; unit: string; compact?: boolean }) {
  const f = (v: number) => `${fmtNum(v)}${unit}`;
  if (compact)
    return (
      <span className="text-xs text-ink-soft" style={{ fontVariantNumeric: "tabular-nums" }}>
        최솟값 <b className="text-ink">{f(g.min)}</b> · 제1사분위수 <b className="text-strand-function">{f(g.q1)}</b> · 중앙값{" "}
        <b className="text-strand-data">{f(g.q2)}</b> · 제3사분위수 <b className="text-strand-function">{f(g.q3)}</b> · 최댓값{" "}
        <b className="text-ink">{f(g.max)}</b>
      </span>
    );
  return (
    <>
      <Readout label="최솟값">{f(g.min)}</Readout>
      <Readout label="제1사분위수" tone="function" emphasis>
        {f(g.q1)}
      </Readout>
      <Readout label="제2사분위수(중앙값)" tone="data" emphasis>
        {f(g.q2)}
      </Readout>
      <Readout label="제3사분위수" tone="function" emphasis>
        {f(g.q3)}
      </Readout>
      <Readout label="최댓값">{f(g.max)}</Readout>
    </>
  );
}

/* ───────── 그림 ───────── */

const halo = { stroke: "var(--color-surface)", strokeWidth: 3, paintOrder: "stroke" as const, fontVariantNumeric: "tabular-nums" as const };

function AxisLine({ min, max, axisY }: { min: number; max: number; axisY: number }) {
  const s = useStage();
  const span = max - min;
  const cand = [1, 2, 5, 10, 20, 25, 50, 100];
  const step = cand.find((c) => c * s.unitX >= 26) ?? 100;
  const minor = cand.find((c) => c * s.unitX >= 6) ?? step;
  const ts: number[] = [];
  for (let v = Math.ceil(min / minor) * minor; v <= max; v += minor) ts.push(v);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <path d={`M${s.sx(min - 0.5)} ${axisY}H${s.sx(max + 0.5)}`} className="stroke-ink-soft" strokeWidth={1.5} />
      {span > 0 &&
        ts.map((v) => {
          const big = v % step === 0;
          return (
            <g key={v}>
              <path d={`M${s.sx(v)} ${axisY}v${big ? 6 : 3}`} className="stroke-ink-soft" strokeWidth={1} />
              {big && (
                <text x={s.sx(v)} y={axisY + 19} textAnchor="middle" fontSize={11} className="fill-ink-soft" style={halo}>
                  {v}
                </text>
              )}
            </g>
          );
        })}
    </g>
  );
}

function GroupName({ name, y }: { name: string; y: number }) {
  const s = useStage();
  return (
    <text x={s.plot.left - 8} y={y + 4} textAnchor="end" fontSize={12} fontWeight={600} className="fill-ink-soft" aria-hidden="true">
      {name}
    </text>
  );
}

function BoxPlot({ g, mid }: { g: FiveNumbers; mid: number }) {
  const s = useStage();
  const [x0, x1, x2, x3, x4] = [g.min, g.q1, g.q2, g.q3, g.max].map(s.sx);
  const h = BOX_H / 2;
  const ease = { transition: "x 160ms ease-out, width 160ms ease-out" };
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <path d={`M${x0} ${mid}H${x1}M${x3} ${mid}H${x4}`} className="stroke-ink-soft" strokeWidth={2} />
      <path d={`M${x0} ${mid - h * 0.6}v${h * 1.2}M${x4} ${mid - h * 0.6}v${h * 1.2}`} className="stroke-ink-soft" strokeWidth={2} />
      <rect x={x1} y={mid - h} width={Math.max(0, x3 - x1)} height={BOX_H} rx={2} className="fill-strand-function-soft stroke-strand-function" strokeWidth={2} style={ease} />
      <path d={`M${x2} ${mid - h}v${BOX_H}`} className="stroke-strand-data" strokeWidth={3} />
    </g>
  );
}

/** 다섯 값의 숫자: 상자 위 두 줄에 번갈아(가까우면 겹치지 않게 위로 올린다) */
function FiveMarks({ g, mid, showBox, axisY }: { g: FiveNumbers; mid: number; showBox: boolean; axisY: number }) {
  const s = useStage();
  const items = [
    { v: g.min, cls: "fill-ink-soft" },
    { v: g.q1, cls: "fill-strand-function" },
    { v: g.q2, cls: "fill-strand-data" },
    { v: g.q3, cls: "fill-strand-function" },
    { v: g.max, cls: "fill-ink-soft" },
  ];
  const baseY = mid - BOX_H / 2 - 6;
  const placed: { x: number; level: number }[] = [];
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {items.map((it, i) => {
        const x = s.sx(it.v);
        const text = fmtNum(it.v);
        const w = text.length * 6.6 + 6;
        // 이미 놓인 숫자와 겹치면 한 줄 위로
        let level = 0;
        while (placed.some((q) => q.level === level && Math.abs(q.x - x) < w)) level++;
        placed.push({ x, level });
        const ty = baseY - level * 15;
        return (
          <g key={i}>
            {!showBox && <path d={`M${x} ${mid - BOX_H / 2}V${axisY}`} className="stroke-line" strokeWidth={1} strokeDasharray="3 3" />}
            {level > 0 && <path d={`M${x} ${baseY + 2}V${ty + 3}`} className="stroke-line" strokeWidth={1} />}
            <text x={clamp(x, s.plot.left + w / 2, s.plot.right - w / 2)} y={ty} textAnchor="middle" fontSize={11} fontWeight={600} className={it.cls} style={halo}>
              {text}
            </text>
          </g>
        );
      })}
      {!showBox &&
        items.map((it, i) => (
          <path key={`t${i}`} d={`M${s.sx(it.v)} ${mid - 7}v14`} className={it.cls.replace("fill-", "stroke-")} strokeWidth={3} />
        ))}
    </g>
  );
}

function Dot({
  v,
  py,
  min,
  max,
  label,
  disabled,
  unit,
  onChange,
}: {
  v: number;
  py: number;
  min: number;
  max: number;
  label: string;
  disabled: boolean;
  unit: string;
  onChange: (v: number) => void;
}) {
  const s = useStage();
  const r = clamp(s.unitX * 0.45, 4, 8);
  const y = s.my(py);
  return (
    <DragPoint
      x={v}
      y={y}
      label={label}
      snap={[1, 0]}
      keyStep={1}
      constrain={onHorizontal(y, min, max)}
      onChange={([x]) => onChange(clamp(Math.round(x), min, max))}
      valueText={() => `${v}${unit}`}
      aria={{ now: v, min, max }}
      bubble={() => `${v}${unit}`}
      tone="data"
      radius={r}
      disabled={disabled}
    >
      <circle r={r} className={`${disabled ? "fill-ink-faint" : "fill-strand-data"} stroke-surface`} strokeWidth={1.5} />
    </DragPoint>
  );
}

/** 무대 전체를 덮는 투명 판: 누른 곳에서 가장 가까운(24px 안) 움직일 수 있는 점을 골라 좌우로 끈다. */
function Grabber({
  vals,
  stacks,
  layout,
  canMove,
  min,
  max,
  unit,
  onChange,
}: {
  vals: number[][];
  stacks: number[][];
  layout: Layout[];
  canMove: (g: number, i: number) => boolean;
  min: number;
  max: number;
  unit: string;
  onChange: (g: number, i: number, v: number) => void;
}) {
  const s = useStage();
  const grab = useRef<{ g: number; i: number; offset: number } | null>(null);
  const [active, setActive] = useState<{ g: number; i: number } | null>(null);
  const drag = useStageDrag<SVGRectElement>({
    onStart: ({ start }) => {
      const [px, py] = s.toSvg(start);
      let best: { g: number; i: number } | null = null;
      let bestD = 24;
      vals.forEach((arr, g) =>
        arr.forEach((v, i) => {
          if (!canMove(g, i)) return;
          const d = Math.hypot(s.sx(v) - px, layout[g].base - stacks[g][i] * ROW - py);
          if (d <= bestD) {
            bestD = d;
            best = { g, i };
          }
        }),
      );
      if (!best) return false;
      const b = best as { g: number; i: number };
      grab.current = { ...b, offset: vals[b.g][b.i] - start[0] };
      setActive(b);
    },
    onMove: ({ point }) => {
      const g = grab.current;
      if (g) onChange(g.g, g.i, clamp(Math.round(point[0] + g.offset), min, max));
    },
    onEnd: () => {
      grab.current = null;
      setActive(null);
    },
  });
  const a = active ? { x: s.sx(vals[active.g][active.i]), y: layout[active.g].base - stacks[active.g][active.i] * ROW } : null;
  return (
    <>
      {a && active && (
        <g transform={`translate(${a.x} ${a.y})`} className="pointer-events-none">
          <circle r={18} className="fill-strand-data" opacity={0.18} />
          <Bubble text={`${vals[active.g][active.i]}${unit}`} y={-22} />
        </g>
      )}
      <rect
        {...drag.bind}
        x={0}
        y={0}
        width={s.width}
        height={s.height}
        fill="transparent"
        className={`touch-pan-y ${drag.dragging ? "cursor-grabbing" : "cursor-grab"}`}
        aria-hidden="true"
      />
    </>
  );
}

/** 크기순 나열: [아래쪽 절반] 중앙값 [위쪽 절반], 각 절반의 가운데를 강조 */
function SplitRows({ groups, multi }: { groups: BoxGroupState[]; multi: boolean }) {
  return (
    <div className="flex flex-col gap-1.5">
      {groups.map((g, gi) => {
        const a = g.values;
        const n = a.length;
        const { lower, upper } = halves(a);
        const odd = n % 2 === 1;
        const midIdx = (len: number) => (len % 2 ? [(len - 1) / 2] : [len / 2 - 1, len / 2]);
        const lowMid = new Set(midIdx(lower.length));
        const upMid = new Set(midIdx(upper.length));
        const chip = (v: number, k: string, cls: string) => (
          <span key={k} className={`inline-block min-w-6 rounded px-1 text-center tabular-nums ${cls}`}>
            {v}
          </span>
        );
        return (
          <p key={gi} className="flex flex-wrap items-center gap-x-1 gap-y-1 leading-6">
            <span className="mr-1 text-xs text-ink-faint">{multi ? g.name : "크기순"}</span>
            <span className="inline-flex flex-wrap gap-0.5 rounded-md border border-strand-function/40 px-1 py-0.5">
              {lower.map((v, i) => chip(v, `l${i}`, lowMid.has(i) ? "bg-strand-function-soft font-semibold text-strand-function" : "text-ink"))}
            </span>
            {odd && chip(a[(n - 1) / 2], "m", "bg-strand-data-soft font-semibold text-strand-data")}
            {!odd && <span className="text-xs text-strand-data">|</span>}
            <span className="inline-flex flex-wrap gap-0.5 rounded-md border border-strand-function/40 px-1 py-0.5">
              {upper.map((v, i) => chip(v, `u${i}`, upMid.has(i) ? "bg-strand-function-soft font-semibold text-strand-function" : "text-ink"))}
            </span>
          </p>
        );
      })}
      <p className="text-xs text-ink-faint">
        테두리 안이 아래쪽·위쪽 절반이에요. 개수가 홀수이면 가운데 값(중앙값)은 어느 쪽에도 넣지 않아요.
      </p>
    </div>
  );
}
