"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  Label,
  Point,
  Polygon,
  Ray,
  Readout,
  Segment,
  Stage,
  Toggle,
  WidgetFrame,
  fmtNum,
  isLocked,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "각의 두 변에서 같은 거리",
  description: "각 안의 점 P를 끌어 두 변까지의 거리를 비교해요. 거리가 같아지는 자리에 남는 발자국이 어떤 선 위에 놓이는지 찾아봐요.",
  strand: "geometry",
  lab: true,
};

/**
 * 각 XOY 안의 점 P에서 두 변에 수선을 내린다(수선의 발 Q, R). 거리가 같은 자리에는 발자국이 남는다.
 * params
 * - shape: "acute"(변 OY가 (3, 4) 방향 — 이등분선이 격자점 (2, 1), (4, 2)…를 지난다) | "right"(직각). 기본 "acute"
 * - P: 처음 자리 [x, y](0.5 단위). 기본 [5, 1]
 * - bisector: 각의 이등분선을 처음부터 보일지. 기본 false
 * - lock: true | ["bisector"] — 잠기면 토글이 사라진다
 *
 * onState: { shape, P, d1, d2, equal, found, bisector }
 *   d1 = 변 OX까지의 거리(PQ), d2 = 변 OY까지의 거리(PR), found = 거리가 같았던 서로 다른 자리 수
 */
type Params = { shape?: "acute" | "right"; P?: number[]; bisector?: boolean; lock?: boolean | string[] };

export type BisectorEquidistantState = {
  shape: "acute" | "right";
  P: Vec2;
  d1: number;
  d2: number;
  equal: boolean;
  found: number;
  bisector: boolean;
};

const r6 = (v: number) => Math.round(v * 1e6) / 1e6;
const half = (v: number) => Math.round(v * 2) / 2;

export default function BisectorEquidistant({ params, onState }: WidgetProps<Params, BisectorEquidistantState>) {
  const p = withDefaults(params, { shape: "acute" as string, P: [5, 1] as number[], bisector: false, lock: false as boolean | string[] });
  const shape = p.shape === "right" ? "right" : "acute";
  // 변 OY의 방향(단위벡터 u)
  const u: Vec2 = shape === "right" ? [0, 1] : [0.6, 0.8];
  /** 변 OY에서 안쪽으로 최소 0.2 떨어지게 하는 x의 하한(0.5 격자) */
  const xMinAt = (y: number) => (shape === "right" ? 0.5 : Math.ceil(((3 * y + 1) / 4) * 2 - 1e-9) / 2);
  const fit = (q: Vec2): Vec2 => {
    const y = Math.max(0.5, Math.min(4, half(q[1])));
    const x = Math.max(xMinAt(y), Math.min(7, half(q[0])));
    return [x, y];
  };
  const [P, setP] = useState<Vec2>(() => fit([Number(p.P[0]) || 5, Number(p.P[1]) || 1]));
  const [marks, setMarks] = useState<Vec2[]>([]);
  const [bis, setBis] = useState(p.bisector);

  const d1 = P[1];
  const d2 = r6(u[1] * P[0] - u[0] * P[1]);
  const equal = Math.abs(d1 - d2) < 1e-9;
  const t = u[0] * P[0] + u[1] * P[1];
  const Q: Vec2 = [P[0], 0];
  const R: Vec2 = [t * u[0], t * u[1]];
  useReportState(onState, { shape, P, d1, d2, equal, found: marks.length, bisector: bis });

  const onP = (q: Vec2) => {
    setP(q);
    const e = Math.abs(q[1] - (u[1] * q[0] - u[0] * q[1])) < 1e-9;
    if (e) setMarks((m) => (m.some((x) => x[0] === q[0] && x[1] === q[1]) ? m : [...m, q]));
  };
  const bDir: Vec2 = [1 + u[0], u[1]];
  const len = (x: number) => fmtNum(x, { digits: 1 });
  const tn = equal ? "good" : "geometry";

  return (
    <WidgetFrame
      hint="점 P를 끌어 두 변까지의 거리가 같은 곳을 찾아보세요"
      readout={
        <>
          <Readout label="PQ (변 OX까지)" tone={tn} emphasis={equal}>{len(d1)}</Readout>
          <Readout label="PR (변 OY까지)" tone={tn} emphasis={equal}>{len(d2)}</Readout>
          <Readout tone={equal ? "good" : "soft"} emphasis={equal}>{equal ? "두 변까지의 거리가 같아요" : "거리가 달라요"}</Readout>
          <Readout tone={marks.length ? "gold" : "soft"}>발자국 {marks.length}개</Readout>
        </>
      }
      controls={!isLocked(p.lock, "bisector") && <Toggle label="∠XOY의 이등분선 보기" checked={bis} onChange={setBis} tone="gold" />}
    >
      <Stage xMin={-0.7} xMax={8} yMin={-0.7} yMax={6.2} grid={{ step: 1 }} maxHeight={380} label={`각 XOY와 그 안의 점 P. 변 OX까지 ${len(d1)}, 변 OY까지 ${len(d2)}`}>
        <Ray from={[0, 0]} to={[1, 0]} weight={2.5} />
        <Ray from={[0, 0]} to={u} weight={2.5} />
        {bis && <Ray from={[0, 0]} to={bDir} tone="gold" weight={2} dashed />}
        <AngleMark vertex={[0, 0]} a={[1, 0]} b={u} radius={26} tone="ink" />
        <Polygon points={[[0, 0], Q, P]} tone="geometry" weight={0} fillOpacity={0.1} />
        <Polygon points={[[0, 0], R, P]} tone="brand" weight={0} fillOpacity={0.1} />
        <Segment from={[0, 0]} to={P} tone="soft" weight={1.5} dashed />
        <Segment from={P} to={Q} tone={tn} weight={3} />
        <Segment from={P} to={R} tone={equal ? "good" : "brand"} weight={3} />
        <AngleMark vertex={Q} a={P} b={[0, 0]} radius={14} tone="ink" right />
        <AngleMark vertex={R} a={P} b={[0, 0]} radius={14} tone="ink" right />
        {marks.map((m, i) => (
          <Point key={i} x={m[0]} y={m[1]} tone="gold" radius={5} />
        ))}
        <Label x={0} y={0} place="sw" weight="bold">O</Label>
        <Label x={7.6} y={0} place="s" weight="bold">X</Label>
        <Label x={shape === "right" ? 0 : 4.2} y={shape === "right" ? 5.6 : 5.6} place="w" weight="bold">Y</Label>
        <Label x={Q[0]} y={0} place="s" tone="soft">Q</Label>
        <Label x={R[0]} y={R[1]} place="nw" tone="soft">R</Label>
        <Label x={P[0]} y={P[1]} place="ne" gap={12} weight="bold">P</Label>
        <DragPoint x={P[0]} y={P[1]} label="점 P" snap={0.5} constrain={fit} onChange={onP} valueText={() => `변 OX까지 ${len(d1)}, 변 OY까지 ${len(d2)}`} />
      </Stage>
    </WidgetFrame>
  );
}
