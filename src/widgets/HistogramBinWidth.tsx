"use client";
/**
 * 히스토그램 계급 바꾸기: 같은 자료라도 계급의 크기를 바꾸면 히스토그램의 모양(인상)이 달라진다.
 * 도수분포다각형(계급의 가운데 값을 이은 꺾은선, 양 끝에 도수 0인 계급을 하나씩 더함)을 겹쳐 볼 수 있다.
 * build 모드에서는 막대 꼭대기를 위아래로 끌어 히스토그램을 직접 만든다.
 *
 * params
 * - mode: "data"(자료에서 계급 나누기) | "build"(막대 높이 직접 끌기). 기본 "data"
 * - data: 자료(정수). 기본: 1분 줄넘기 기록 30개(가상의 반)
 * - axisMin, axisMax: 가로축 범위. 기본 data 20~140, build (첫 계급 − 계급의 크기)~(끝 계급 + 계급의 크기)
 * - widths: 고를 수 있는 계급의 크기. 기본 [2, 5, 10, 20]
 * - width: 처음 계급의 크기. 기본 20
 * - lockWidth: 계급의 크기를 못 바꾸게. 기본 false
 * - histogram, polygon: 처음에 막대/꺾은선을 보일지. 기본 true, false
 * - layerToggles: 막대/꺾은선 켜고 끄기 스위치를 보일지. 기본 true
 * - dots: 가로축 아래에 자료 하나하나를 점으로. 기본 true
 * - showArea: 넓이(계급의 크기 × 도수의 총합) 읽기. 기본 false
 * - unit, countUnit: 기본 "회", "명"
 * - (build) start, count, freqs, yMax: 첫 계급 시작, 계급 수, 처음 도수, 세로축 최댓값
 *
 * onState: { mode, width, start, classes: [{from,to,freq}], classCount, total, maxFreq, emptyInside, histogram, polygon }
 */
import { useMemo, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Readout,
  Segmented,
  Stage,
  Toggle,
  WidgetFrame,
  clamp,
  onVertical,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "히스토그램 계급 바꾸기",
  description: "같은 자료로 계급의 크기만 바꿔 히스토그램과 도수분포다각형의 모양이 어떻게 달라지는지 봐요.",
  strand: "data",
  lab: true,
};

export interface HistClass {
  from: number;
  to: number;
  freq: number;
}

export interface HistogramState {
  mode: "data" | "build";
  width: number;
  start: number;
  classes: HistClass[];
  classCount: number;
  total: number;
  maxFreq: number;
  /** 도수가 있는 첫 계급과 마지막 계급 사이에서 도수가 0인 계급 수 */
  emptyInside: number;
  histogram: boolean;
  polygon: boolean;
}

type Params = {
  mode?: string;
  data?: number[];
  axisMin?: number;
  axisMax?: number;
  widths?: number[];
  width?: number;
  lockWidth?: boolean;
  histogram?: boolean;
  polygon?: boolean;
  layerToggles?: boolean;
  dots?: boolean;
  showArea?: boolean;
  unit?: string;
  countUnit?: string;
  start?: number;
  count?: number;
  freqs?: number[];
  yMax?: number;
};

/** 가상의 반 30명의 1분 줄넘기 기록(회): 처음 해 보는 친구들과 줄넘기를 오래 해 온 친구들이 섞여 있다. */
export const JUMP_ROPE_30 = [
  44, 48, 51, 53, 55, 56, 58, 58, 60, 61, 63, 64, 66, 69, 82, 86, 88, 90, 91, 93, 94, 95, 97, 98, 100, 103, 105, 108, 112, 117,
];

/** 자료를 계급으로 나눈다: 첫 계급은 가장 작은 값 이하의 width 배수에서 시작, [from, to) */
export function binData(data: number[], width: number): { start: number; classes: HistClass[] } {
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const start = Math.floor(lo / width) * width;
  const classes: HistClass[] = [];
  for (let a = start; a <= hi; a += width) classes.push({ from: a, to: a + width, freq: data.filter((v) => v >= a && v < a + width).length });
  return { start, classes };
}

export default function HistogramBinWidth({ params, onState }: WidgetProps<Params, HistogramState>) {
  const p = withDefaults(params, {
    mode: "data" as string,
    data: JUMP_ROPE_30 as number[],
    axisMin: undefined as number | undefined,
    axisMax: undefined as number | undefined,
    widths: [2, 5, 10, 20] as number[],
    width: 20,
    lockWidth: false,
    histogram: true,
    polygon: false,
    layerToggles: true,
    dots: true,
    showArea: false,
    unit: "회",
    countUnit: "명",
    start: 40,
    count: 5,
    freqs: undefined as number[] | undefined,
    yMax: 10,
  });
  const build = p.mode === "build";
  const [width, setWidth] = useState(() => Math.max(1, p.width));
  const [showHist, setShowHist] = useState(p.histogram);
  const [showPoly, setShowPoly] = useState(p.polygon);
  const [freqs, setFreqs] = useState<number[]>(() =>
    Array.from({ length: Math.max(1, Math.round(p.count)) }, (_, i) => clamp(Math.round(p.freqs?.[i] ?? 0), 0, p.yMax)),
  );

  const { start, classes } = useMemo(() => {
    if (build) return { start: p.start, classes: freqs.map((f, i) => ({ from: p.start + i * width, to: p.start + (i + 1) * width, freq: f })) };
    return binData(p.data, width);
  }, [build, p.start, p.data, freqs, width]);

  const total = classes.reduce((a, c) => a + c.freq, 0);
  const maxFreq = Math.max(0, ...classes.map((c) => c.freq));
  const nz = classes.map((c, i) => (c.freq > 0 ? i : -1)).filter((i) => i >= 0);
  const emptyInside = nz.length ? classes.slice(nz[0], nz[nz.length - 1] + 1).filter((c) => c.freq === 0).length : 0;

  useReportState(onState, {
    mode: build ? "build" : "data",
    width,
    start,
    classes,
    classCount: classes.length,
    total,
    maxFreq,
    emptyInside,
    histogram: showHist,
    polygon: showPoly,
  });

  const yTop = build ? p.yMax : Math.max(4, Math.ceil((maxFreq + 1) / 2) * 2);
  const peak = classes.filter((c) => c.freq === maxFreq && maxFreq > 0);
  const unit = p.unit;
  const cu = p.countUnit;
  const dots = p.dots && !build;
  const axisMin = p.axisMin ?? (build ? start - width : 20);
  const axisMax = p.axisMax ?? (build ? start + (classes.length + 1) * width : 140);

  return (
    <WidgetFrame
      hint={build ? "막대 꼭대기 손잡이를 위아래로 끌어 보세요" : "계급의 크기를 바꿔 보세요"}
      readout={
        <>
          <Readout label="계급의 크기">
            {width}
            {unit}
          </Readout>
          <Readout label="계급의 개수">{classes.length}개</Readout>
          {build ? (
            <Readout label="도수의 총합">
              {total}
              {cu}
            </Readout>
          ) : (
            peak.length > 0 && (
              <Readout label="도수가 가장 큰 계급" tone="data" emphasis>
                {peak.length > 2 ? `${peak.length}개 계급이 같아요` : peak.map((c) => `${c.from}~${c.to}`).join(", ")} ({maxFreq}
                {cu})
              </Readout>
            )
          )}
          {p.showArea && (
            <Readout label="막대 넓이의 합" tone="function">
              {width} × {total} = {width * total}
            </Readout>
          )}
        </>
      }
      controls={
        (!build && !p.lockWidth) || p.layerToggles ? (
        <>
          {!build && !p.lockWidth && (
            <div className="flex flex-col gap-1">
              <span className="text-xs text-ink-faint">계급의 크기({unit})</span>
              <Segmented
                label="계급의 크기"
                value={width}
                onChange={setWidth}
                tone="data"
                options={p.widths.map((v) => ({ value: v, label: String(v) }))}
              />
            </div>
          )}
          {p.layerToggles && (
            <div className="flex flex-wrap gap-x-4">
              <Toggle label="히스토그램" checked={showHist} onChange={setShowHist} tone="data" />
              <Toggle label="도수분포다각형" checked={showPoly} onChange={setShowPoly} tone="function" />
            </div>
          )}
        </>
        ) : undefined
      }
    >
      <Stage
        xMin={axisMin}
        xMax={axisMax}
        yMin={0}
        yMax={yTop}
        height={dots ? 300 : 268}
        padding={{ top: 26, right: 14, bottom: dots ? 62 : 34, left: 34 }}
        label={`히스토그램: 계급의 크기 ${width}, 계급 ${classes.length}개, 도수 ${classes.map((c) => c.freq).join(", ")}`}
      >
        <Frame yTop={yTop} classes={classes} width={width} unit={unit} cu={cu} />
        {showHist && <Bars classes={classes} build={build} />}
        {showPoly && <PolygonLine classes={classes} width={width} />}
        {dots && <DataDots data={p.data} />}
        {build &&
          classes.map((c, i) => (
            <DragPoint
              key={i}
              x={(c.from + c.to) / 2}
              y={c.freq}
              label={`${c.from} 이상 ${c.to} 미만 계급의 도수`}
              snap={[0, 1]}
              keyStep={1}
              constrain={onVertical((c.from + c.to) / 2, 0, p.yMax)}
              onChange={([, y]) => setFreqs((f) => f.map((v, j) => (j === i ? clamp(Math.round(y), 0, p.yMax) : v)))}
              valueText={() => `${c.freq}${cu}`}
              aria={{ now: c.freq, min: 0, max: p.yMax }}
              bubble={() => `${c.freq}${cu}`}
              tone="data"
            >
              <rect x={-14} y={-5} width={28} height={10} rx={5} className="fill-strand-data stroke-surface" strokeWidth={2} />
            </DragPoint>
          ))}
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── 그림 ───────── */

const halo = { stroke: "var(--color-surface)", strokeWidth: 3, paintOrder: "stroke" as const, fontVariantNumeric: "tabular-nums" as const };

function Frame({ yTop, classes, width, unit, cu }: { yTop: number; classes: HistClass[]; width: number; unit: string; cu: string }) {
  const s = useStage();
  const ys = yTop <= 10 ? 1 : yTop <= 20 ? 2 : 5;
  const yt: number[] = [];
  for (let v = 0; v <= yTop; v += ys) yt.push(v);
  // 가로 눈금: 계급의 경계. 글자가 겹치지 않게 k칸마다
  const bounds = [...classes.map((c) => c.from), classes.length ? classes[classes.length - 1].to : 0];
  const k = Math.max(1, Math.ceil(30 / (width * s.unitX)));
  const ax = s.plot.left;
  const ay = s.sy(0);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {yt.map((v) => (
        <g key={v}>
          {v > 0 && <path d={`M${ax} ${s.sy(v)}H${s.plot.right}`} className="stroke-line" strokeWidth={1} />}
          <text x={ax - 6} y={s.sy(v) + 4} textAnchor="end" fontSize={11} className="fill-ink-soft" style={halo}>
            {v}
          </text>
        </g>
      ))}
      <path d={`M${ax} ${ay}H${s.plot.right}`} className="stroke-ink-soft" strokeWidth={1.5} />
      <path d={`M${ax} ${ay}V${s.plot.top}`} className="stroke-ink-soft" strokeWidth={1.5} />
      {bounds.map((b, i) =>
        i % k === 0 ? (
          <g key={b}>
            <path d={`M${s.sx(b)} ${ay}v5`} className="stroke-ink-soft" strokeWidth={1} />
            <text x={s.sx(b)} y={ay + 17} textAnchor="middle" fontSize={11} className="fill-ink-soft" style={halo}>
              {b}
            </text>
          </g>
        ) : null,
      )}
      <text x={ax - 4} y={s.plot.top - 10} fontSize={11} className="fill-ink-soft">
        ({cu})
      </text>
      <text x={s.plot.right} y={ay - 6} textAnchor="end" fontSize={11} className="fill-ink-soft" style={halo}>
        ({unit})
      </text>
    </g>
  );
}

function Bars({ classes, build }: { classes: HistClass[]; build: boolean }) {
  const s = useStage();
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {classes.map((c) => {
        const x = s.sx(c.from);
        const w = s.sx(c.to) - x;
        const y = s.sy(c.freq);
        const h = s.sy(0) - y;
        return (
          <g key={c.from}>
            {c.freq > 0 && (
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                className="fill-strand-data-soft stroke-strand-data"
                strokeWidth={1.5}
                style={{ transition: build ? undefined : "y 180ms ease-out, height 180ms ease-out" }}
              />
            )}
            {w >= 14 && (c.freq > 0 || build) && (
              <text x={x + w / 2} y={y - (build ? 12 : 5)} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-strand-data" style={halo}>
                {c.freq}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function PolygonLine({ classes, width }: { classes: HistClass[]; width: number }) {
  const s = useStage();
  if (!classes.length) return null;
  const pts: [number, number][] = [
    [classes[0].from - width / 2, 0],
    ...classes.map((c) => [(c.from + c.to) / 2, c.freq] as [number, number]),
    [classes[classes.length - 1].to + width / 2, 0],
  ];
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${s.sx(x)} ${s.sy(y)}`).join("");
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <path d={d} fill="none" className="stroke-strand-function" strokeWidth={2.5} strokeLinejoin="round" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={s.sx(x)} cy={s.sy(y)} r={3.5} className="fill-surface stroke-strand-function" strokeWidth={2} />
      ))}
    </g>
  );
}

function DataDots({ data }: { data: number[] }) {
  const s = useStage();
  const seen = new Map<number, number>();
  const base = s.sy(0) + 44;
  const r = clamp(s.unitX * 0.45, 1.8, 3.2);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <text x={s.plot.left - 6} y={base + 3} textAnchor="end" fontSize={11} className="fill-ink-faint">
        자료
      </text>
      {data.map((v, i) => {
        const k = seen.get(v) ?? 0;
        seen.set(v, k + 1);
        return <circle key={i} cx={s.sx(v)} cy={base - k * (2 * r + 1.5)} r={r} className="fill-ink-soft" />;
      })}
    </g>
  );
}
