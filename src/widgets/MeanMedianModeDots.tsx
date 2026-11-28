"use client";
/**
 * 대푯값 점그림: 수직선 위 자료 점(같은 값은 위로 쌓임)을 좌우로 끌면
 * 평균(받침점 ▲)·중앙값(세로 점선)·최빈값(금색 점)이 각자 다르게 움직인다.
 * 극단값 하나를 멀리 끌면 평균만 크게 끌려가고 중앙값·최빈값은 그대로인 것을 직접 겪게 한다.
 *
 * params
 * - data: 처음 자료(정수). 기본 [2, 3, 3, 4, 5, 25]
 * - min, max: 수직선 범위(정수). 기본 0, 30
 * - unit: 단위(예: "권"). 기본 ""
 * - show: 보일 대푯값 ["mean", "median", "mode"]. 기본 셋 다
 * - movable: 끌 수 있는 점의 번호(0부터, data 순서). 기본 전부
 * - editable: 점 더하기/빼기 버튼. 기본 false
 * - maxCount: editable일 때 점 개수 상한. 기본 15
 * - sorted: 크기순 나열 줄(가운데 강조)을 보일지. 기본 true
 *
 * onState: { values(크기순), n, sum, mean, median, modes(없으면 []) }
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
  title: "대푯값 점그림",
  description:
    "자료 점을 끌어 평균·중앙값·최빈값이 어떻게 따로 움직이는지 봐요. 극단값 하나에 끌려가는 건 누구일까요?",
  strand: "data",
  lab: true,
};

type Show = "mean" | "median" | "mode";

export interface MeanMedianModeState {
  values: number[];
  n: number;
  sum: number;
  mean: number;
  median: number;
  modes: number[];
}

type Params = {
  data?: number[];
  min?: number;
  max?: number;
  unit?: string;
  show?: Show[];
  movable?: number[];
  editable?: boolean;
  maxCount?: number;
  sorted?: boolean;
};

/** 크기순 자료의 중앙값 */
export function medianOf(sorted: number[]): number {
  const n = sorted.length;
  if (!n) return NaN;
  return n % 2
    ? sorted[(n - 1) / 2]
    : cleanFloat((sorted[n / 2 - 1] + sorted[n / 2]) / 2);
}

/** 최빈값(여러 개일 수 있음). 모든 값의 도수가 같으면 최빈값은 없다(빈 배열). */
export function modesOf(values: number[]): number[] {
  const cnt = new Map<number, number>();
  for (const v of values) cnt.set(v, (cnt.get(v) ?? 0) + 1);
  const counts = [...cnt.values()];
  const top = Math.max(...counts);
  if (counts.every((c) => c === top)) return [];
  return [...cnt.entries()]
    .filter(([, c]) => c === top)
    .map(([v]) => v)
    .sort((a, b) => a - b);
}

/** 화면용: 딱 떨어지면 그대로, 아니면 "약 7.33" */
const approx = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return Math.abs(r - v) < 1e-9 ? fmtNum(v) : `약 ${fmtNum(r)}`;
};

const ROW = 22; // 쌓인 점 한 줄의 px
const BELOW = 2.7; // 축 아래 칸(눈금 숫자, 평균 표시) — 줄 단위
const ABOVE_EXTRA = 1.5; // 맨 위(중앙값 이름표)

export default function MeanMedianModeDots({
  params,
  onState,
}: WidgetProps<Params, MeanMedianModeState>) {
  const p = withDefaults(params, {
    data: [2, 3, 3, 4, 5, 25] as number[],
    min: 0,
    max: 30,
    unit: "",
    show: ["mean", "median", "mode"] as string[],
    movable: undefined as number[] | undefined,
    editable: false,
    maxCount: 15,
    sorted: true,
  });
  const min = Math.round(p.min);
  const max = Math.max(min + 2, Math.round(p.max));
  const [vals, setVals] = useState<number[]>(() =>
    p.data.map((v) => clamp(Math.round(v), min, max)),
  );
  const [movable] = useState(() => (p.movable ? new Set(p.movable) : null));
  const show = new Set(p.show as Show[]);
  const unit = p.unit;

  const stats = useMemo<MeanMedianModeState>(() => {
    const values = [...vals].sort((a, b) => a - b);
    const sum = values.reduce((a, b) => a + b, 0);
    return {
      values,
      n: values.length,
      sum,
      mean: cleanFloat(sum / values.length),
      median: medianOf(values),
      modes: modesOf(values),
    };
  }, [vals]);
  useReportState(onState, stats);

  // 같은 값끼리 쌓는 높이(원래 번호 순)
  const stackOf = useMemo(() => {
    const seen = new Map<number, number>();
    return vals.map((v) => {
      const k = seen.get(v) ?? 0;
      seen.set(v, k + 1);
      return k;
    });
  }, [vals]);
  const tallest = Math.max(3, ...stackOf.map((k) => k + 1));
  const yMin = -BELOW;
  const yMax = tallest + ABOVE_EXTRA;
  const height = Math.round((yMax - yMin) * ROW + 8);

  const setAt = (i: number, v: number) =>
    setVals((a) => (a[i] === v ? a : a.map((x, j) => (j === i ? v : x))));
  const modeSet = new Set(show.has("mode") ? stats.modes : []);
  const u = unit ? unit : "";

  const n = stats.n;
  const mid = n % 2 ? [(n - 1) / 2] : [n / 2 - 1, n / 2];

  return (
    <WidgetFrame
      hint="점을 좌우로 끌어 보세요(Tab → 화살표도 돼요)"
      readout={
        <>
          {show.has("mean") && (
            <Readout label="평균" tone="data" emphasis>
              {approx(stats.mean)}
              {u}
            </Readout>
          )}
          {show.has("median") && (
            <Readout label="중앙값" tone="function" emphasis>
              {fmtNum(stats.median)}
              {u}
            </Readout>
          )}
          {show.has("mode") && (
            <Readout label="최빈값" tone="gold" emphasis>
              {stats.modes.length
                ? stats.modes.map((m) => `${fmtNum(m)}${u}`).join(", ")
                : "없음"}
            </Readout>
          )}
          <Readout label="자료 수">{n}개</Readout>
        </>
      }
      controls={
        p.editable ? (
          <div className="flex flex-wrap gap-2">
            <KitButton
              onClick={() =>
                setVals((a) => [
                  ...a,
                  clamp(Math.round(stats.median), min, max),
                ])
              }
              disabled={n >= p.maxCount}
              aria-label="자료 점 하나 더하기"
            >
              ＋ 점 더하기
            </KitButton>
            <KitButton
              onClick={() => setVals((a) => a.slice(0, -1))}
              disabled={n <= 2}
              aria-label="마지막에 더한 자료 점 빼기"
            >
              − 점 빼기
            </KitButton>
          </div>
        ) : undefined
      }
      footer={
        p.sorted ? (
          <p className="leading-7">
            <span className="mr-1 text-xs text-ink-faint">크기순</span>
            {stats.values.map((v, i) => (
              <span key={i}>
                {i > 0 && <span className="text-ink-faint">, </span>}
                <span
                  className={`tabular-nums ${show.has("median") && mid.includes(i) ? "rounded bg-strand-function-soft px-1 font-semibold text-strand-function" : "text-ink"}`}
                >
                  {v}
                </span>
              </span>
            ))}
            {show.has("mean") && (
              <span className="ml-2 text-xs text-ink-faint">
                합 {stats.sum}
                {u} ÷ {n}개
              </span>
            )}
          </p>
        ) : undefined
      }
    >
      <Stage
        xMin={min - 0.8}
        xMax={max + 0.8}
        yMin={yMin}
        yMax={yMax}
        height={height}
        padding={{ top: 4, bottom: 4, left: 6, right: 6 }}
        label={`자료 ${n}개의 점그림. 평균 ${approx(stats.mean)}, 중앙값 ${fmtNum(stats.median)}`}
      >
        <AxisAndMarkers
          min={min}
          max={max}
          stats={stats}
          show={show}
          tallest={tallest}
          unit={u}
        />
        {/* 마우스·터치: 점 위 잡는 영역이 서로 겹치므로, 누른 곳에서 가장 가까운 점을 끈다. 키보드는 각 점(Tab → 화살표) */}
        <g style={{ pointerEvents: "none" }}>
          {vals.map((v, i) => {
            const can = !movable || movable.has(i);
            return (
              <Dot
                key={i}
                i={i}
                v={v}
                k={stackOf[i]}
                min={min}
                max={max}
                mode={modeSet.has(v)}
                disabled={!can}
                unit={u}
                onChange={(nv) => setAt(i, nv)}
              />
            );
          })}
        </g>
        <Grabber
          vals={vals}
          stackOf={stackOf}
          movable={movable}
          min={min}
          max={max}
          unit={u}
          onChange={setAt}
        />
      </Stage>
    </WidgetFrame>
  );
}

/** 무대 전체를 덮는 투명 판: 누른 곳에서 가장 가까운(24px 안) 움직일 수 있는 점을 골라 좌우로 끈다. */
function Grabber({
  vals,
  stackOf,
  movable,
  min,
  max,
  unit,
  onChange,
}: {
  vals: number[];
  stackOf: number[];
  movable: Set<number> | null;
  min: number;
  max: number;
  unit: string;
  onChange: (i: number, v: number) => void;
}) {
  const s = useStage();
  const grab = useRef<{ i: number; offset: number } | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const drag = useStageDrag<SVGRectElement>({
    onStart: ({ start }) => {
      const [px, py] = s.toSvg(start);
      let best = -1;
      let bestD = 24;
      vals.forEach((v, i) => {
        if (movable && !movable.has(i)) return;
        const [dx, dy] = s.toSvg([v, 0.62 + stackOf[i]]);
        const d = Math.hypot(dx - px, dy - py);
        if (d <= bestD) {
          bestD = d;
          best = i;
        }
      });
      if (best < 0) return false;
      grab.current = { i: best, offset: vals[best] - start[0] };
      setActive(best);
    },
    onMove: ({ point }) => {
      const g = grab.current;
      if (g) onChange(g.i, clamp(Math.round(point[0] + g.offset), min, max));
    },
    onEnd: () => {
      grab.current = null;
      setActive(null);
    },
  });
  const r = clamp(s.unitX * 0.45, 6, 9.5);
  const a =
    active != null ? s.toSvg([vals[active], 0.62 + stackOf[active]]) : null;
  return (
    <>
      {a && active != null && (
        <g
          transform={`translate(${a[0]} ${a[1]})`}
          className="pointer-events-none"
        >
          <circle r={r + 11} className="fill-strand-data" opacity={0.18} />
          <Bubble text={`${vals[active]}${unit}`} y={-(r + 14)} />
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

function Dot({
  i,
  v,
  k,
  min,
  max,
  mode,
  disabled,
  unit,
  onChange,
}: {
  i: number;
  v: number;
  k: number;
  min: number;
  max: number;
  mode: boolean;
  disabled: boolean;
  unit: string;
  onChange: (v: number) => void;
}) {
  const s = useStage();
  const r = clamp(s.unitX * 0.45, 6, 9.5);
  const y = 0.62 + k;
  return (
    <DragPoint
      x={v}
      y={y}
      label={`자료 ${i + 1}`}
      snap={[1, 0]}
      keyStep={1}
      constrain={onHorizontal(y, min, max)}
      onChange={([x]) => onChange(clamp(Math.round(x), min, max))}
      valueText={() => `${v}${unit}`}
      aria={{ now: v, min, max }}
      bubble={() => `${v}${unit}`}
      tone={mode ? "gold" : "data"}
      radius={r}
      disabled={disabled}
    >
      <circle
        r={r}
        className={`${disabled ? "fill-ink-faint" : mode ? "fill-gold" : "fill-strand-data"} stroke-surface`}
        strokeWidth={2}
      />
    </DragPoint>
  );
}

function AxisAndMarkers({
  min,
  max,
  stats,
  show,
  tallest,
  unit,
}: {
  min: number;
  max: number;
  stats: MeanMedianModeState;
  show: Set<Show>;
  tallest: number;
  unit: string;
}) {
  const s = useStage();
  const ay = s.sy(0);
  const step = s.unitX >= 26 ? 1 : s.unitX >= 13 ? 2 : s.unitX >= 6 ? 5 : 10;
  const tickVals: number[] = [];
  for (let v = min; v <= max; v++) tickVals.push(v);
  const halo = {
    stroke: "var(--color-surface)",
    strokeWidth: 3,
    paintOrder: "stroke" as const,
  };

  const mx = s.sx(stats.mean);
  const medX = s.sx(stats.median);
  const topY = s.sy(tallest + 0.2);
  // 이름표가 무대 밖으로 나가지 않게 가운데를 안쪽으로 당긴다
  const inside = (x: number, half: number) =>
    clamp(x, s.plot.left + half, s.plot.right - half) - x;
  const move = (x: number) => ({
    transform: `translateX(${x}px)`,
    transition: "transform 160ms ease-out",
  });

  return (
    <g aria-hidden="true" className="pointer-events-none">
      {/* 중앙값: 세로 점선 */}
      {show.has("median") && (
        <g style={move(medX)}>
          <path
            d={`M0 ${ay}V${topY}`}
            className="stroke-strand-function"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
          <text
            x={inside(medX, 38)}
            y={topY - 6}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            className="fill-strand-function"
            style={halo}
          >
            중앙값 {fmtNum(stats.median)}
          </text>
        </g>
      )}
      {/* 수직선 */}
      <path
        d={`M${s.sx(min - 0.5)} ${ay}H${s.sx(max + 0.5)}`}
        className="stroke-ink-soft"
        strokeWidth={1.5}
      />
      {tickVals.map((v) => {
        const big = (v - min) % step === 0;
        return (
          <g key={v}>
            <path
              d={`M${s.sx(v)} ${ay}v${big ? 6 : 3}`}
              className="stroke-ink-soft"
              strokeWidth={1}
            />
            {big && (
              <text
                x={s.sx(v)}
                y={ay + 18}
                textAnchor="middle"
                fontSize={11}
                className="fill-ink-soft"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {v}
              </text>
            )}
          </g>
        );
      })}
      {/* 평균: 받침점(▲) — 자료가 이 점에서 균형을 이룬다 */}
      {show.has("mean") && (
        <g style={move(mx)}>
          <path d={`M0 ${ay + 22}l-8 13h16z`} className="fill-strand-data" />
          <text
            x={inside(mx, 46)}
            y={ay + 50}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            className="fill-strand-data"
            style={halo}
          >
            평균 {approx(stats.mean)}
            {unit}
          </text>
        </g>
      )}
    </g>
  );
}
