"use client";
/**
 * 수직선 위에 무리수 나타내기(중3 무리수와 실수).
 * 수직선 위 모눈에 직사각형을 그리면 대각선의 길이는 √(a²+b²)이다. 컴퍼스처럼 대각선 끝을 원을 따라 돌려
 * 수직선에 내려놓으면, 그 점이 (시작점) ± √(a²+b²)를 나타낸다. 분수로 나타낼 수 없는 수도 수직선 위에 자리가 있다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Arc,
  DragPoint,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Stage,
  Stepper,
  Tex,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  onHorizontal,
  useReportState,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "수직선 위의 무리수",
  description: "모눈 위 직사각형의 대각선을 컴퍼스처럼 돌려 수직선에 내려놓으면 √2, √5 같은 수의 자리가 생겨요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - s: 직사각형의 왼쪽 아래 꼭짓점(컴퍼스 중심)의 좌표, 정수 −2~2. 기본 0
 * - a, b: 직사각형의 가로·세로(1~2). 기본 1, 1
 * - lock: true | ["s", "a", "b"]
 *
 * onState: { s, a, b, r2, side, value }
 *   r2 = 대각선 길이의 제곱(a² + b²), side = 대각선 끝을 수직선의 어느 쪽에 내려놓았는지("right" | "left" | null),
 *   value = 내려놓은 점의 좌표(s ± √r2, 내려놓지 않았으면 null)
 */
type Params = { s?: number; a?: number; b?: number; lock?: boolean | string[] };
export type RootCompassLineState = { s: number; a: number; b: number; r2: number; side: "right" | "left" | null; value: number | null };

const SNAP = 0.07; // 라디안: 수직선에 이만큼 가까우면 내려놓는다

/** 원의 윗반쪽 위(각 0~π). 수직선 가까이에서는 수직선에 딱 붙는다. */
const upperArc = (c: number, r: number): Constraint => {
  const at = (t: number): Vec2 => {
    const u = t < SNAP ? 0 : t > Math.PI - SNAP ? Math.PI : t;
    return [c + r * Math.cos(u), u === 0 || u === Math.PI ? 0 : r * Math.sin(u)];
  };
  const angle = (p: Vec2) => (p[1] < 0 ? (p[0] >= c ? 0 : Math.PI) : Math.atan2(p[1], p[0] - c));
  const f = ((p: Vec2) => at(angle(p))) as Constraint;
  f.along = (p, dir) => at(clamp(angle(p) + dir * 0.06, 0, Math.PI));
  return f;
};

export default function RootCompassLine({ params, onState }: WidgetProps<Params, RootCompassLineState>) {
  const P = withDefaults(params, { s: 0, a: 1, b: 1, lock: false as boolean | string[] });
  const [s, setS] = useState(clamp(Math.round(P.s), -2, 2));
  const [a, setA] = useState(clamp(Math.round(P.a), 1, 2));
  const [b, setB] = useState(clamp(Math.round(P.b), 1, 2));
  const diag = Math.atan2(b, a);
  const [theta, setTheta] = useState(diag);

  const r2 = a * a + b * b;
  const r = Math.sqrt(r2);
  const side = theta === 0 ? "right" : theta === Math.PI ? "left" : null;
  const value = side === "right" ? s + r : side === "left" ? s - r : null;
  useReportState(onState, { s, a, b, r2, side, value });

  const reset = (ns: number, na: number, nb: number) => {
    setS(ns);
    setA(na);
    setB(nb);
    setTheta(Math.atan2(nb, na));
  };
  const tip: Vec2 = [s + r * Math.cos(theta), side ? 0 : r * Math.sin(theta)];
  const root = `\\sqrt{${r2}}`;
  const valueTex = side === null ? "" : s === 0 ? (side === "right" ? root : `-${root}`) : `${s} ${side === "right" ? "+" : "-"} ${root}`;
  const lo = Math.min(theta, diag), hi = Math.max(theta, diag);

  return (
    <WidgetFrame
      hint="대각선 끝의 점을 원을 따라 돌려 수직선에 내려놓아 보세요"
      readout={
        <>
          <Readout label="대각선" tone="geometry">
            <Tex>{`\\sqrt{${a}^2 + ${b}^2} = ${root}`}</Tex>
          </Readout>
          {value === null ? (
            <Readout tone="soft">아직 수직선에 닿지 않았어요</Readout>
          ) : (
            <Readout label="점의 좌표" tone="good" emphasis>
              <Tex>{`${valueTex} \\approx ${fmtNum(value, { digits: 3 }).replace("−", "-")}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(P.lock, "a") && <Stepper label="가로" value={a} onChange={(v) => reset(s, v, b)} min={1} max={2} tone="geometry" />}
          {!isLocked(P.lock, "b") && <Stepper label="세로" value={b} onChange={(v) => reset(s, a, v)} min={1} max={2} tone="geometry" />}
        </>
      }
    >
      <Stage xMin={-5.3} xMax={5.3} yMin={-1.1} yMax={3.2} grid={{ step: 1 }} axes={{ show: "x", step: 1 }} maxHeight={340} label={`수직선 위 ${s}에서 시작하는 가로 ${a}, 세로 ${b}인 직사각형과 대각선을 돌리는 원`}>
        <Polygon points={[[s, 0], [s + a, 0], [s + a, b], [s, b]]} tone="geometry" weight={1.5} fillOpacity={0.15} />
        <Segment from={[s, 0]} to={[s + a, b]} tone="geometry" weight={2} dashed={theta !== diag} />
        <Arc center={[s, 0]} r={r} from={0} to={Math.PI} tone="faint" weight={1} dashed />
        {hi - lo > 0.01 && <Arc center={[s, 0]} r={r} from={lo} to={hi} tone="brand" weight={2.5} />}
        <Segment from={[s, 0]} to={tip} tone="brand" weight={2.5} />
        {value !== null && (
          <>
            <Point x={value} y={0} tone="good" radius={7} />
            <Label x={value} y={0} place="n" tex={valueTex} tone="good" gap={12} />
          </>
        )}
        {isLocked(P.lock, "s") ? (
          <Point x={s} y={0} tone="geometry" radius={6} />
        ) : (
          <DragPoint x={s} y={0} label="컴퍼스 중심(직사각형의 꼭짓점)" snap={1} constrain={onHorizontal(0, -2, 2)} tone="geometry" onChange={(q) => reset(clamp(Math.round(q[0]), -2, 2), a, b)} valueText={() => `중심 ${s}`} aria={{ now: s, min: -2, max: 2 }} />
        )}
        <DragPoint
          x={tip[0]}
          y={tip[1]}
          label="대각선 끝(원을 따라 돌리기)"
          constrain={upperArc(s, r)}
          tone="brand"
          onChange={(q) => setTheta(q[1] === 0 ? (q[0] > s ? 0 : Math.PI) : Math.atan2(q[1], q[0] - s))}
          valueText={() => (side === null ? "수직선 위쪽" : `수직선 위 ${fmtNum(value ?? 0)}`)}
        />
      </Stage>
    </WidgetFrame>
  );
}
