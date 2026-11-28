"use client";
import { useState } from "react";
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
  Toggle,
  WidgetFrame,
  angleDeg,
  dist,
  fmtNum,
  isLocked,
  useReportState,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "수선의 발 찾기",
  description: "직선 위의 점 Q를 옮기며 점 P에서 직선까지 가장 짧은 길을 찾고, 그때 PQ가 직선과 수직임을 알아봐요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - P: 직선 밖의 점 [x, y]. 기본 [1, 2.5]
 * - q: 직선 위 점 Q의 처음 위치(직선을 따라 잰 거리, 0 = 직선의 가운데). 기본 -3
 * - tilt: 직선 l의 기울어진 각(도). 기본 12
 * - showFoot: 수선과 수선의 발 H를 처음부터 보일지. 기본 false (아이가 토글로 켤 수 있다)
 * - lock: true | ["P", "Q"]
 *
 * onState: { P, Q, H, PQ, PH, isFoot, angle }  angle = 선분 PQ와 직선 l이 이루는 두 각 중 크지 않은 쪽(도, 반올림)
 */
type Params = { P?: Vec2; q?: number; tilt?: number; showFoot?: boolean; lock?: boolean | string[] };

export type PerpendicularFootState = { P: Vec2; Q: Vec2; H: Vec2; PQ: number; PH: number; isFoot: boolean; angle: number };

const ORIGIN: Vec2 = [0, -1];
const withAlong = (fn: (p: Vec2) => Vec2, along: NonNullable<Constraint["along"]>): Constraint => Object.assign(fn, { along });
const STEP = 0.25;

export default function PerpendicularFoot({ params, onState }: WidgetProps<Params, PerpendicularFootState>) {
  const p = withDefaults(params, { P: [1, 2.5] as Vec2, q: -3, tilt: 12, showFoot: false, lock: false as boolean | string[] });
  const th = (p.tilt * Math.PI) / 180;
  const u: Vec2 = [Math.cos(th), Math.sin(th)];
  const at = (t: number): Vec2 => [ORIGIN[0] + t * u[0], ORIGIN[1] + t * u[1]];
  const tOf = (q: Vec2) => (q[0] - ORIGIN[0]) * u[0] + (q[1] - ORIGIN[1]) * u[1];

  const [P, setP] = useState<Vec2>(p.P);
  const [t, setT] = useState(p.q);
  const [foot, setFoot] = useState(p.showFoot);
  const [best, setBest] = useState<number | null>(null);

  const tH = tOf(P);
  const H = at(tH);
  const Q = at(t);
  const isFoot = Math.abs(t - tH) < 1e-6;
  const PQ = dist(P, Q);
  const PH = dist(P, H);
  const ang = isFoot ? 90 : Math.min(angleDeg(Q, P, at(t + 1)), angleDeg(Q, P, at(t - 1)));
  const angle = Math.round(ang);
  useReportState(onState, { P, Q, H, PQ, PH, isFoot, angle });

  // Q는 직선 위에서 0.25 간격, H 가까이(0.2 안)에서는 H에 붙는다
  const qConstraint = withAlong(
    (q: Vec2) => {
      const tt = tOf(q);
      const snapped = Math.abs(tt - tH) < 0.2 ? tH : Math.round(tt / STEP) * STEP;
      return at(Math.max(-4.6, Math.min(4.6, snapped)));
    },
    (q, dir) => {
    const tt = tOf(q);
    // H를 건너뛰지 않게: 다음 칸이 H를 지나치면 H에 멈춘다
    let next = Math.round((tt + dir * STEP) / STEP) * STEP;
    if (!isFoot && (tt - tH) * (next - tH) < 0) next = tH;
    return at(Math.max(-4.6, Math.min(4.6, next)));
    },
  );

  const onQ = (q: Vec2) => {
    const nt = tOf(q);
    setT(nt);
    const d = dist(P, at(nt));
    setBest((b) => (b == null || d < b - 1e-9 ? d : b));
  };

  const n1 = fmtNum(PQ, { digits: 2 });
  return (
    <WidgetFrame
      hint="직선 위의 점 Q를 움직여 보세요"
      readout={
        <>
          <Readout label="PQ" tone="geometry" emphasis={isFoot}>
            {n1} cm
          </Readout>
          <Readout label="PQ와 l이 이루는 작은 각">{angle}°</Readout>
          {best != null && <Readout label="지금까지 가장 짧은 PQ">{fmtNum(best, { digits: 2 })} cm</Readout>}
          {isFoot && (
            <Readout tone="good" emphasis>
              가장 짧아요! PQ ⊥ l
            </Readout>
          )}
          {foot && <Readout label="점 P와 직선 l 사이의 거리 PH" tone="gold">{fmtNum(PH, { digits: 2 })} cm</Readout>}
        </>
      }
      controls={<Toggle label="수선과 수선의 발 H 보기" checked={foot} onChange={setFoot} tone="gold" />}
    >
      <Stage xMin={-5} xMax={5} yMin={-2.6} yMax={3.6} grid={{ step: 1 }} maxHeight={340} label={`직선 l과 점 P, 직선 위 점 Q. PQ ${n1}cm`}>
        <Line from={at(-1)} to={at(1)} weight={2.5} />
        <Label x={at(4.3)[0]} y={at(4.3)[1]} place="s" weight="bold">l</Label>
        {foot && (
          <>
            <Segment from={P} to={H} tone="gold" dashed weight={2} />
            {PH > 0.3 && <AngleMark vertex={H} a={P} b={at(tH + 1)} radius={14} tone="gold" right />}
            <Point x={H[0]} y={H[1]} tone="gold" />
            <Label x={H[0]} y={H[1]} place="se" tone="gold" weight="bold">H</Label>
          </>
        )}
        <Segment from={P} to={Q} tone="geometry" weight={3} />
        {PQ > 0.3 && !isFoot && <AngleMark vertex={Q} a={P} b={ang === angleDeg(Q, P, at(t + 1)) ? at(t + 1) : at(t - 1)} radius={24} tone="geometry" right={false} />}
        {isFoot && PQ > 0.3 && <AngleMark vertex={Q} a={P} b={at(t + 1)} radius={16} tone="good" right />}
        <Label x={P[0]} y={P[1]} place="ne" weight="bold">P</Label>
        <Label x={Q[0]} y={Q[1]} place="sw" weight="bold" tone="geometry">Q</Label>
        <DragPoint
          x={P[0]}
          y={P[1]}
          snap={0.5}
          label="점 P"
          tone="ink"
          disabled={isLocked(p.lock, "P")}
          onChange={(np) => {
            if (Math.abs(-(np[0] - ORIGIN[0]) * u[1] + (np[1] - ORIGIN[1]) * u[0]) < 0.4) return; // 직선에 너무 붙지 않게
            setP(np);
            setBest(null);
          }}
        />
        <DragPoint x={Q[0]} y={Q[1]} constrain={qConstraint} label="직선 위의 점 Q" tone="geometry" disabled={isLocked(p.lock, "Q")} onChange={onQ} valueText={() => `PQ ${n1}센티미터`} />
      </Stage>
    </WidgetFrame>
  );
}
