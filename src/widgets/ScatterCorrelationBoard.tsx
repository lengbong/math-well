"use client";
/**
 * 산점도 판: 두 변량의 순서쌍을 좌표평면 위의 점으로 찍고 끌어 옮긴다.
 * "평균선"을 켜면 x의 평균과 y의 평균에서 그은 점선이 판을 네 칸으로 나누고(칸마다 옅은 색),
 * 값 표시줄에 두 쌍의 칸에 든 점의 개수를 보인다. 오른쪽 위·왼쪽 아래에 많으면 양의 상관관계, 왼쪽 위·오른쪽 아래에 많으면 음의 상관관계 쪽이다.
 * (상관계수는 화면에 보이지 않는다. 퍼즐 판정용으로만 상태에 담는다.)
 *
 * params
 * - points: 처음 점 [[x, y], …]. 기본: 키(cm)와 몸무게(kg) 10명
 * - xMin, xMax, yMin, yMax: 판 범위. 기본 140, 180, 30, 75
 * - xStep, yStep: 눈금 간격. 기본 5, 5
 * - snap: [sx, sy] 점이 붙는 간격. 기본 [1, 1]
 * - xName, yName: 축 이름(단위 포함). 기본 "키(cm)", "몸무게(kg)"
 * - meanLines: 처음에 평균선을 켤지. 기본 false
 * - meanToggle: 평균선 스위치를 보일지. 기본 true
 * - editable: 빈 곳을 눌러 점 찍기 + 마지막 점 빼기. 기본 false
 * - maxPoints: 점 개수 상한. 기본 30
 * - movable: 끌 수 있는 점 번호(0부터). 기본 전부
 * - table: 아래에 순서쌍 목록. 기본 false
 *
 * onState: { points, n, meanX, meanY, upperRight, upperLeft, lowerLeft, lowerRight, same, opposite, r, meanLines }
 *   same = 오른쪽 위 + 왼쪽 아래, opposite = 왼쪽 위 + 오른쪽 아래(평균선 위의 점은 세지 않는다)
 *   r = 상관계수(판정용, 화면에는 보이지 않음. 한 변량이 모두 같으면 0)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  KitButton,
  Readout,
  Stage,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  inBox,
  roundTo,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "산점도 판",
  description: "두 변량을 점으로 찍고 옮겨 보며 양의 상관관계, 음의 상관관계, 상관관계가 없음을 눈으로 구별해요.",
  strand: "data",
  lab: true,
};

export interface ScatterState {
  points: Vec2[];
  n: number;
  meanX: number;
  meanY: number;
  upperRight: number;
  upperLeft: number;
  lowerLeft: number;
  lowerRight: number;
  same: number;
  opposite: number;
  r: number;
  meanLines: boolean;
}

type Params = {
  points?: Vec2[];
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  xStep?: number;
  yStep?: number;
  snap?: Vec2;
  xName?: string;
  yName?: string;
  meanLines?: boolean;
  meanToggle?: boolean;
  editable?: boolean;
  maxPoints?: number;
  movable?: number[];
  table?: boolean;
};

/** 가상의 반 10명의 키(cm)와 몸무게(kg) */
export const HEIGHT_WEIGHT: Vec2[] = [
  [148, 40],
  [151, 46],
  [154, 43],
  [157, 50],
  [160, 48],
  [162, 55],
  [165, 52],
  [168, 60],
  [171, 57],
  [175, 64],
];

/** 평균, 네 칸 개수, 상관계수(판정용) */
export function scatterStats(points: Vec2[]): Omit<ScatterState, "points" | "meanLines"> {
  const n = points.length;
  const mx = n ? points.reduce((a, p) => a + p[0], 0) / n : 0;
  const my = n ? points.reduce((a, p) => a + p[1], 0) / n : 0;
  let ur = 0,
    ul = 0,
    ll = 0,
    lr = 0,
    sxy = 0,
    sxx = 0,
    syy = 0;
  const eps = 1e-9;
  for (const [x, y] of points) {
    const dx = x - mx;
    const dy = y - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
    if (Math.abs(dx) < eps || Math.abs(dy) < eps) continue;
    if (dx > 0 && dy > 0) ur++;
    else if (dx < 0 && dy > 0) ul++;
    else if (dx < 0 && dy < 0) ll++;
    else lr++;
  }
  const r = sxx > eps && syy > eps ? sxy / Math.sqrt(sxx * syy) : 0;
  return {
    n,
    meanX: cleanFloat(mx),
    meanY: cleanFloat(my),
    upperRight: ur,
    upperLeft: ul,
    lowerLeft: ll,
    lowerRight: lr,
    same: ur + ll,
    opposite: ul + lr,
    r: Math.round(r * 1000) / 1000,
  };
}

const halo = { stroke: "var(--color-surface)", strokeWidth: 3, paintOrder: "stroke" as const, fontVariantNumeric: "tabular-nums" as const };

export default function ScatterCorrelationBoard({ params, onState }: WidgetProps<Params, ScatterState>) {
  const p = withDefaults(params, {
    points: HEIGHT_WEIGHT as Vec2[],
    xMin: 140,
    xMax: 180,
    yMin: 30,
    yMax: 75,
    xStep: 5,
    yStep: 5,
    snap: [1, 1] as Vec2,
    xName: "키(cm)",
    yName: "몸무게(kg)",
    meanLines: false,
    meanToggle: true,
    editable: false,
    maxPoints: 30,
    movable: undefined as number[] | undefined,
    table: false,
  });
  const [pts, setPts] = useState<Vec2[]>(() => p.points.map(([x, y]) => [x, y] as Vec2));
  const [lines, setLines] = useState(p.meanLines);
  const [movable] = useState(() => (p.movable ? new Set(p.movable) : null));
  const st = scatterStats(pts);
  useReportState(onState, { points: pts, meanLines: lines, ...st });

  const snapP = ([x, y]: Vec2): Vec2 => [
    clamp(cleanFloat(roundTo(x, p.snap[0], p.xMin)), p.xMin, p.xMax),
    clamp(cleanFloat(roundTo(y, p.snap[1], p.yMin)), p.yMin, p.yMax),
  ];
  const fmtP = (q: Vec2) => `(${fmtNum(q[0])}, ${fmtNum(q[1])})`;

  return (
    <WidgetFrame
      hint={p.editable ? "빈 곳을 눌러 점을 찍고, 점을 끌어 옮겨 보세요" : "점을 끌어 옮겨 보세요"}
      readout={
        <>
          <Readout label="점">{st.n}개</Readout>
          {lines && (
            <>
              <Readout label="오른쪽 위 + 왼쪽 아래" tone="data" emphasis>
                {st.same}개
              </Readout>
              <Readout label="왼쪽 위 + 오른쪽 아래" tone="function" emphasis>
                {st.opposite}개
              </Readout>
            </>
          )}
        </>
      }
      controls={
        p.meanToggle || p.editable ? (
          <>
            {p.meanToggle && <Toggle label="평균선 보기" checked={lines} onChange={setLines} tone="data" />}
            {p.editable && (
              <KitButton onClick={() => setPts((a) => a.slice(0, -1))} disabled={pts.length === 0} aria-label="마지막에 찍은 점 빼기">
                − 마지막 점 빼기
              </KitButton>
            )}
          </>
        ) : undefined
      }
      footer={
        p.table ? (
          <p className="leading-7 tabular-nums">
            <span className="mr-1 text-xs text-ink-faint">순서쌍</span>
            {pts.length ? pts.map(fmtP).join(", ") : "아직 없어요"}
          </p>
        ) : undefined
      }
    >
      <Stage
        xMin={p.xMin}
        xMax={p.xMax}
        yMin={p.yMin}
        yMax={p.yMax}
        aspect={0.72}
        padding={{ top: 30, right: 14, bottom: 46, left: 40 }}
        label={`산점도: 가로 ${p.xName}, 세로 ${p.yName}, 점 ${st.n}개`}
        onBackgroundPointerDown={
          p.editable
            ? (q) => {
                if (pts.length >= p.maxPoints) return;
                setPts((a) => [...a, snapP(q)]);
              }
            : undefined
        }
      >
        <Frame xStep={p.xStep} yStep={p.yStep} xName={p.xName} yName={p.yName} />
        {lines && st.n > 0 && <MeanLines st={st} />}
        {pts.map((q, i) => {
          const can = !movable || movable.has(i);
          return (
            <DragPoint
              key={i}
              x={q[0]}
              y={q[1]}
              label={`점 ${i + 1}`}
              snap={snapP}
              keyStep={Math.max(p.snap[0], p.snap[1])}
              constrain={inBox(p.xMin, p.xMax, p.yMin, p.yMax)}
              onChange={(nq) => setPts((a) => a.map((o, j) => (j === i ? snapP(nq) : o)))}
              valueText={() => fmtP(q)}
              bubble={() => fmtP(q)}
              tone="data"
              radius={7}
              disabled={!can}
            >
              <circle r={7} className={`${can ? "fill-strand-data" : "fill-ink-faint"} stroke-surface`} strokeWidth={2} opacity={0.9} />
            </DragPoint>
          );
        })}
      </Stage>
    </WidgetFrame>
  );
}

function Frame({ xStep, yStep, xName, yName }: { xStep: number; yStep: number; xName: string; yName: string }) {
  const s = useStage();
  const { plot } = s;
  // 눈금 숫자가 겹치지 않게 간격의 배수로 성기게
  const kx = Math.max(1, Math.ceil(30 / (xStep * s.unitX)));
  const ky = Math.max(1, Math.ceil(18 / (yStep * s.unitY)));
  const xs: number[] = [];
  for (let v = Math.ceil(s.xMin / xStep) * xStep; v <= s.xMax + 1e-9; v += xStep) xs.push(cleanFloat(v));
  const ys: number[] = [];
  for (let v = Math.ceil(s.yMin / yStep) * yStep; v <= s.yMax + 1e-9; v += yStep) ys.push(cleanFloat(v));
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {xs.map((v, i) => (
        <g key={`x${v}`}>
          <path d={`M${s.sx(v)} ${plot.top}V${plot.bottom}`} className="stroke-line" strokeWidth={1} />
          {i % kx === 0 && (
            <text x={s.sx(v)} y={plot.bottom + 16} textAnchor="middle" fontSize={11} className="fill-ink-soft" style={halo}>
              {fmtNum(v)}
            </text>
          )}
        </g>
      ))}
      {ys.map((v, i) => (
        <g key={`y${v}`}>
          <path d={`M${plot.left} ${s.sy(v)}H${plot.right}`} className="stroke-line" strokeWidth={1} />
          {i % ky === 0 && (
            <text x={plot.left - 6} y={s.sy(v) + 4} textAnchor="end" fontSize={11} className="fill-ink-soft" style={halo}>
              {fmtNum(v)}
            </text>
          )}
        </g>
      ))}
      <path d={`M${plot.left} ${plot.top}V${plot.bottom}H${plot.right}`} fill="none" className="stroke-ink-soft" strokeWidth={1.5} />
      {/* 축 이름: 가로축은 눈금 숫자 아래 가운데, 세로축은 판 왼쪽 위 바깥 */}
      <text x={(plot.left + plot.right) / 2} y={plot.bottom + 36} textAnchor="middle" fontSize={12} fontWeight={600} className="fill-ink-soft">
        {xName}
      </text>
      <text x={Math.max(2, plot.left - 34)} y={plot.top - 12} fontSize={12} fontWeight={600} className="fill-ink-soft">
        {yName}
      </text>
    </g>
  );
}

function MeanLines({ st }: { st: Omit<ScatterState, "points" | "meanLines"> }) {
  const s = useStage();
  const { plot } = s;
  const x = clamp(s.sx(st.meanX), plot.left, plot.right);
  const y = clamp(s.sy(st.meanY), plot.top, plot.bottom);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <rect x={x} y={plot.top} width={plot.right - x} height={y - plot.top} className="fill-strand-data-soft" opacity={0.55} />
      <rect x={plot.left} y={y} width={x - plot.left} height={plot.bottom - y} className="fill-strand-data-soft" opacity={0.55} />
      <rect x={plot.left} y={plot.top} width={x - plot.left} height={y - plot.top} className="fill-strand-function-soft" opacity={0.55} />
      <rect x={x} y={y} width={plot.right - x} height={plot.bottom - y} className="fill-strand-function-soft" opacity={0.55} />
      <path d={`M${x} ${plot.top}V${plot.bottom}M${plot.left} ${y}H${plot.right}`} className="stroke-ink-soft" strokeWidth={1.5} strokeDasharray="6 4" />
    </g>
  );
}
