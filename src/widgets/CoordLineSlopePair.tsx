"use client";
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  angleDeg,
  clamp,
  cleanFloat,
  gcd,
  isLocked,
  texFrac,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "두 직선의 계단 돌리기",
  description: "직선마다 '가로 몇 칸, 세로 몇 칸' 계단 손잡이가 있어요. 계단 모양이 같으면 평행, 계단을 90° 돌린 모양이면 수직이에요. 기울기의 곱이 −1이 되는 까닭을 손으로 봐요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - A1, d1: 직선 l₁이 지나는 점과 계단 [가로, 세로]. 기본 [-4, -3], [3, 2]
 * - A2, d2: 직선 l₂. 기본 [2, -2], [1, 2]
 * - ghost: "l₁ 계단 90° 돌리기" 그림을 처음부터 보일지. 기본 false
 * - ghostToggle: 그 토글을 보일지. 기본 true
 * - product: "기울기의 곱" 줄을 보일지. 기본 true (곱 −1을 배우기 전 단계에서는 false)
 * - target: l₂가 지나야 할 별(★) [x, y]
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 6, -4, 6]
 * - lock: true | ["A1", "d1", "A2", "d2"]
 *
 * onState: { A1, d1, A2, d2, m1, m2, parallel, perpendicular, coincident, angle, onTarget }
 *   m = 세로 ÷ 가로(세로선이면 null). angle = 두 직선이 이루는 각 중 크지 않은 쪽(도, 반올림)
 *   onTarget = l₂가 별을 지나는지(별이 없으면 false)
 */
type Params = {
  A1?: Vec2;
  d1?: Vec2;
  A2?: Vec2;
  d2?: Vec2;
  ghost?: boolean;
  ghostToggle?: boolean;
  product?: boolean;
  target?: Vec2;
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export interface CoordLineSlopePairState {
  A1: Vec2;
  d1: Vec2;
  A2: Vec2;
  d2: Vec2;
  m1: number | null;
  m2: number | null;
  parallel: boolean;
  perpendicular: boolean;
  coincident: boolean;
  angle: number;
  onTarget: boolean;
}

const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n)) ? [v[0], v[1]] : d);
const add = (a: Vec2, b: Vec2): Vec2 => [a[0] + b[0], a[1] + b[1]];
const cross = (a: Vec2, b: Vec2) => a[0] * b[1] - a[1] * b[0];
const slopeOf = (d: Vec2) => (d[0] === 0 ? null : cleanFloat(d[1] / d[0]));
const texSlope = (d: Vec2) => {
  if (d[0] === 0) return "\\text{정할 수 없음}";
  const v = d[1] / d[0];
  if (Number.isInteger(v)) return d[0] === 1 ? texFrac(v) : `\\frac{${d[1]}}{${d[0]}} = ${texFrac(v)}`;
  const g = gcd(Math.abs(d[0]), Math.abs(d[1]));
  const reduced = g === 1 && d[0] > 0;
  return reduced ? texFrac(v) : `\\frac{${d[1]}}{${d[0]}} = ${texFrac(v)}`;
};

/** 계단의 가로·세로 이름표. 무대가 좁으면(1칸이 작으면) 수만 쓴다. */
function StepLabels({ A, d }: { A: Vec2; d: Vec2 }) {
  const s = useStage();
  const short = s.unitX < 30;
  const C: Vec2 = [A[0] + d[0], A[1]];
  const num = (v: number) => `${v < 0 ? "−" : ""}${Math.abs(v)}`;
  return (
    <>
      {d[0] !== 0 && (
        <Label x={A[0] + d[0] / 2} y={A[1]} place={d[1] > 0 ? "s" : "n"} gap={6} tone="gold" size={short ? 12 : 13} weight="bold">
          {short ? num(d[0]) : `가로 ${num(d[0])}`}
        </Label>
      )}
      {d[1] !== 0 && (
        <Label x={C[0]} y={A[1] + d[1] / 2} place={d[0] >= 0 ? "e" : "w"} gap={6} tone="algebra" size={short ? 12 : 13} weight="bold">
          {short ? num(d[1]) : `세로 ${num(d[1])}`}
        </Label>
      )}
    </>
  );
}

export default function CoordLineSlopePair({ params, onState }: WidgetProps<Params, CoordLineSlopePairState>) {
  const pr = withDefaults(params, {
    A1: [-4, -3] as number[],
    d1: [3, 2] as number[],
    A2: [2, -2] as number[],
    d2: [1, 2] as number[],
    ghost: false,
    ghostToggle: true,
    product: true,
    target: undefined as number[] | undefined,
    view: [-5, 6, -4, 6] as number[],
    lock: false as boolean | string[],
  });
  const [xMin, xMax, yMin, yMax] = pr.view.length === 4 && pr.view[1] > pr.view[0] && pr.view[3] > pr.view[2] ? pr.view : [-5, 6, -4, 6];
  const X0 = Math.ceil(xMin), X1 = Math.floor(xMax), Y0 = Math.ceil(yMin), Y1 = Math.floor(yMax);
  const inside = (p: Vec2) => p[0] >= X0 && p[0] <= X1 && p[1] >= Y0 && p[1] <= Y1;
  const fit = (v: Vec2): Vec2 => [clamp(Math.round(v[0]), X0, X1), clamp(Math.round(v[1]), Y0, Y1)];
  const lk = (k: string) => isLocked(pr.lock, k);
  const initDir = (v: unknown, d: Vec2): Vec2 => {
    const r = vec(v, d).map(Math.round) as Vec2;
    return r[0] === 0 && r[1] === 0 ? d : r;
  };

  const [A1, setA1] = useState<Vec2>(() => fit(vec(pr.A1, [-4, -3])));
  const [d1, setD1] = useState<Vec2>(() => initDir(pr.d1, [3, 2]));
  const [A2, setA2] = useState<Vec2>(() => fit(vec(pr.A2, [2, -2])));
  const [d2, setD2] = useState<Vec2>(() => initDir(pr.d2, [1, 2]));
  const [ghost, setGhost] = useState(pr.ghost);
  const target = pr.target ? vec(pr.target, [0, 0]) : null;

  const m1 = slopeOf(d1);
  const m2 = slopeOf(d2);
  const par = cross(d1, d2) === 0;
  const coincident = par && cross(d1, [A2[0] - A1[0], A2[1] - A1[1]]) === 0;
  const parallel = par && !coincident;
  const perpendicular = d1[0] * d2[0] + d1[1] * d2[1] === 0;
  const angRaw = angleDeg([0, 0], d1, d2);
  const angle = Math.round(Math.min(angRaw, 180 - angRaw));
  const onTarget = !!target && cross(d2, [target[0] - A2[0], target[1] - A2[1]]) === 0;

  useReportState(onState, { A1, d1, A2, d2, m1, m2, parallel, perpendicular, coincident, angle, onTarget });

  /** 점을 옮길 때 손잡이가 화면 밖으로 나가면 계단을 반대로 뒤집는다(같은 직선이라 기울기는 그대로) */
  const moveAnchor = (np: Vec2, d: Vec2, setA: (v: Vec2) => void, setD: (v: Vec2) => void) => {
    const p = fit(np);
    if (inside(add(p, d))) {
      setA(p);
    } else if (inside(add(p, [-d[0], -d[1]]))) {
      setA(p);
      setD([-d[0], -d[1]]);
    }
  };
  const moveHandle = (np: Vec2, A: Vec2, setD: (v: Vec2) => void) => {
    const h = fit(np);
    const d: Vec2 = [h[0] - A[0], h[1] - A[1]];
    if (d[0] === 0 && d[1] === 0) return;
    setD(d);
  };

  /* 계단: 가로(주황) → 세로(보라) */
  const stairs = (A: Vec2, d: Vec2, weight: number) => {
    const C: Vec2 = [A[0] + d[0], A[1]];
    const H = add(A, d);
    return (
      <>
        {d[0] !== 0 && <Segment from={A} to={C} tone="gold" weight={weight} />}
        {d[1] !== 0 && <Segment from={C} to={H} tone="algebra" weight={weight} />}
        <StepLabels A={A} d={d} />
      </>
    );
  };

  // 두 직선의 교점(평행이 아니면)
  let X: Vec2 | null = null;
  if (!par) {
    const t = cross([A2[0] - A1[0], A2[1] - A1[1]], d2) / cross(d1, d2);
    X = [A1[0] + t * d1[0], A1[1] + t * d1[1]];
    if (X[0] < xMin + 0.3 || X[0] > xMax - 0.3 || X[1] < yMin + 0.3 || X[1] > yMax - 0.3) X = null;
  }
  const gd: Vec2 = [-d1[1], d1[0]]; // l₁ 계단을 시계 반대 방향으로 90° 돌린 것
  const gH = add(A2, gd);

  let rel: ReactNode;
  if (coincident) rel = <Readout tone="gold" emphasis>두 직선이 겹쳤어요(일치)</Readout>;
  else if (parallel) rel = <Readout tone="good" emphasis>평행해요! 계단 모양이 같아요</Readout>;
  else if (perpendicular) rel = <Readout tone="good" emphasis>수직이에요! 계단이 90° 돌아갔어요</Readout>;
  else rel = <Readout label="두 직선이 이루는 각">{`${angle}°`}</Readout>;

  return (
    <WidgetFrame
      hint="◆ 손잡이를 끌면 계단(기울기)이, ● 점을 끌면 직선의 자리가 바뀌어요"
      readout={
        <>
          <Readout label="l₁의 기울기" tone="function">
            <Tex>{texSlope(d1)}</Tex>
          </Readout>
          <Readout label="l₂의 기울기" tone="data">
            <Tex>{texSlope(d2)}</Tex>
          </Readout>
          {pr.product && m1 != null && m2 != null && (
            <Readout label="기울기의 곱" tone={perpendicular ? "good" : "ink"} emphasis={perpendicular}>
              <Tex>{`${texFrac(m1)} \\times ${m2 < 0 ? `(${texFrac(m2)})` : texFrac(m2)} = ${texFrac(cleanFloat(m1 * m2))}`}</Tex>
            </Readout>
          )}
          {rel}
          {target && onTarget && <Readout tone="good">l₂가 ★을 지나요</Readout>}
        </>
      }
      controls={pr.ghostToggle ? <Toggle label="l₁의 계단을 90° 돌려 l₂ 자리에 놓아 보기" checked={ghost} onChange={setGhost} tone="function" /> : undefined}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid={{ step: 1 }} axes maxHeight={420} label="두 직선 l₁, l₂와 각각의 계단">
        {ghost && (
          <>
            <Line from={A2} to={gH} tone="function" weight={2} dashed opacity={0.5} />
            <Segment from={A2} to={[gH[0], A2[1]]} tone="gold" weight={2} dashed opacity={0.7} />
            <Segment from={[gH[0], A2[1]]} to={gH} tone="algebra" weight={2} dashed opacity={0.7} />
            {inside(gH) && <Point x={gH[0]} y={gH[1]} tone="function" radius={6} hollow />}
            {!(gd[0] === d2[0] && gd[1] === d2[1]) && <StepLabels A={A2} d={gd} />}
          </>
        )}
        <Line from={A1} to={add(A1, d1)} tone="function" weight={3} />
        {!coincident && <Line from={A2} to={add(A2, d2)} tone="data" weight={3} />}
        {X && !par && angle > 3 && <AngleMark vertex={X} a={add(X, d1)} b={angRaw > 90 ? [X[0] - d2[0], X[1] - d2[1]] : add(X, d2)} radius={perpendicular ? 14 : 20} tone={perpendicular ? "good" : "ink"} />}
        {stairs(A1, d1, 3.5)}
        {stairs(A2, d2, 3)}
        {target && (
          <>
            <Point x={target[0]} y={target[1]} tone={onTarget ? "good" : "gold"} radius={9} hollow />
            <Label x={target[0]} y={target[1]} place="c" tone={onTarget ? "good" : "gold"} size={15} weight="bold">★</Label>
          </>
        )}
        <Label x={A1[0] + d1[0]} y={A1[1] + d1[1]} place={d1[0] * d1[1] >= 0 ? "nw" : "ne"} gap={14} tone="function" size={15} weight="bold">l₁</Label>
        <Label x={A2[0] + d2[0]} y={A2[1] + d2[1]} place={d2[0] * d2[1] >= 0 ? "nw" : "ne"} gap={14} tone="data" size={15} weight="bold">l₂</Label>
        {lk("A1") ? <Point x={A1[0]} y={A1[1]} tone="function" /> : <DragPoint x={A1[0]} y={A1[1]} snap={1} tone="function" label="직선 l₁이 지나는 점" valueText={() => `l₁ 위의 점 (${A1[0]}, ${A1[1]})`} onChange={(v) => moveAnchor(v, d1, setA1, setD1)} />}
        {lk("A2") ? <Point x={A2[0]} y={A2[1]} tone="data" /> : <DragPoint x={A2[0]} y={A2[1]} snap={1} tone="data" label="직선 l₂가 지나는 점" valueText={() => `l₂ 위의 점 (${A2[0]}, ${A2[1]})`} onChange={(v) => moveAnchor(v, d2, setA2, setD2)} />}
        {lk("d1") ? (
          <Point x={A1[0] + d1[0]} y={A1[1] + d1[1]} tone="function" radius={5} />
        ) : (
          <DragPoint x={A1[0] + d1[0]} y={A1[1] + d1[1]} snap={1} tone="function" label="l₁의 계단 손잡이" valueText={() => `l₁ 계단 가로 ${d1[0]}, 세로 ${d1[1]}`} onChange={(v) => moveHandle(v, A1, setD1)}>
            <rect x={-8} y={-8} width={16} height={16} transform="rotate(45)" className="fill-strand-function stroke-surface" strokeWidth={2} />
          </DragPoint>
        )}
        {lk("d2") ? (
          <Point x={A2[0] + d2[0]} y={A2[1] + d2[1]} tone="data" radius={5} />
        ) : (
          <DragPoint x={A2[0] + d2[0]} y={A2[1] + d2[1]} snap={1} tone="data" label="l₂의 계단 손잡이" valueText={() => `l₂ 계단 가로 ${d2[0]}, 세로 ${d2[1]}`} onChange={(v) => moveHandle(v, A2, setD2)}>
            <rect x={-8} y={-8} width={16} height={16} transform="rotate(45)" className="fill-strand-data stroke-surface" strokeWidth={2} />
          </DragPoint>
        )}
      </Stage>
    </WidgetFrame>
  );
}
