"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { AngleMark, DragPoint, Label, Line, Point, Polygon, Readout, Segment, Stage, Tex, Toggle, WidgetFrame, clamp, cleanFloat, fmtCoord, fmtSigned, gcd, isLocked, texFrac, useReportState, withDefaults, type Vec2 } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "직선 돌리기: 평행과 수직",
  description: "손잡이를 끌어 직선을 돌리며 두 직선의 기울기와 그 곱을 지켜봐요. 수직이 되는 순간 기울기의 곱이 얼마인지 찾아요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - o1, o2: 두 직선 l, m이 지나는 고정된 점(정수). 기본 [0, 0], [0, 0]
 * - d1, d2: 고정된 점에서 손잡이까지 [옆으로, 위로](정수). 기본 [3, 2], [1, 3]
 * - rotated: 직선 l의 기울기 삼각형을 90° 돌린 모습을 처음부터 보일지. 기본 false
 * - showProduct: 기울기의 곱을 보일지. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 * - lock: true | ["l", "m", "rotated"]
 *
 * onState: { d1, d2, m1: number|null, m2: number|null, product: number|null, perpendicular, parallel, same, line2: [A, B, C] }
 *   m1, m2 = 기울기(y축에 평행하면 null), parallel = 평행(일치는 아님), same = 일치,
 *   line2 = 직선 m을 Ax + By + C = 0으로 쓴 정수 계수(서로소, 첫 0 아닌 계수가 양수)
 */
type Params = {
  o1?: Vec2;
  o2?: Vec2;
  d1?: Vec2;
  d2?: Vec2;
  rotated?: boolean;
  showProduct?: boolean;
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export interface PerpendicularSlopeTurnerState {
  d1: Vec2;
  d2: Vec2;
  m1: number | null;
  m2: number | null;
  product: number | null;
  perpendicular: boolean;
  parallel: boolean;
  same: boolean;
  line2: [number, number, number];
}

/** 변의 이름표 자리: 변이 좌표축을 가로지르면 축의 눈금 숫자를 피해 더 긴 쪽의 가운데로 */
const clearMid = (a: number, b: number) => (a * b < 0 ? (Math.abs(a) > Math.abs(b) ? a / 2 : b / 2) : (a + b) / 2);
const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((k) => typeof k === "number" && Number.isFinite(k)) ? [Math.round(v[0]), Math.round(v[1])] : d);
const slopeOf = (d: Vec2) => (d[0] === 0 ? null : cleanFloat(d[1] / d[0]));
const texSlope = (d: Vec2) => (d[0] === 0 ? "" : `\\frac{${d[1]}}{${d[0]}}${Number.isInteger(d[1] / d[0]) || gcd(Math.abs(d[0]), Math.abs(d[1])) > 1 || d[0] < 0 ? ` = ${texFrac(d[1] / d[0])}` : ""}`);
const par = (v: number) => (v < 0 ? `\\left(${texFrac(v)}\\right)` : texFrac(v));

export default function PerpendicularSlopeTurner({ params, onState }: WidgetProps<Params, PerpendicularSlopeTurnerState>) {
  const pr = withDefaults(params, {
    o1: [0, 0] as number[],
    o2: [0, 0] as number[],
    d1: [3, 2] as number[],
    d2: [1, 3] as number[],
    rotated: false,
    showProduct: true,
    view: [-6, 6, -6, 6] as number[],
    lock: false as boolean | string[],
  });
  const [xMin, xMax, yMin, yMax] = pr.view.length === 4 && pr.view[1] > pr.view[0] && pr.view[3] > pr.view[2] ? pr.view : [-6, 6, -6, 6];
  const lk = (k: string) => isLocked(pr.lock, k);
  const O1 = vec(pr.o1, [0, 0]);
  const O2 = vec(pr.o2, [0, 0]);
  const nz = (d: Vec2, fb: Vec2): Vec2 => (d[0] === 0 && d[1] === 0 ? fb : d);

  const [d1, setD1] = useState<Vec2>(() => nz(vec(pr.d1, [3, 2]), [3, 2]));
  const [d2, setD2] = useState<Vec2>(() => nz(vec(pr.d2, [1, 3]), [1, 3]));
  const [rot, setRot] = useState(pr.rotated);

  const m1 = slopeOf(d1);
  const m2 = slopeOf(d2);
  const product = m1 == null || m2 == null ? null : cleanFloat((d1[1] * d2[1]) / (d1[0] * d2[0]));
  const dot = d1[0] * d2[0] + d1[1] * d2[1];
  const cross = d1[0] * d2[1] - d1[1] * d2[0];
  const perpendicular = dot === 0;
  // O2가 직선 l 위에 있으면 방향이 같을 때 일치
  const o2OnL = d1[0] * (O2[1] - O1[1]) - d1[1] * (O2[0] - O1[0]) === 0;
  const same = cross === 0 && o2OnL;
  const parallel = cross === 0 && !o2OnL;
  // 직선 m: d2y·x − d2x·y − (d2y·O2x − d2x·O2y) = 0
  const g = gcd(gcd(Math.abs(d2[1]), Math.abs(d2[0])), Math.abs(d2[1] * O2[0] - d2[0] * O2[1])) || 1;
  const sg = (d2[1] !== 0 ? d2[1] : -d2[0]) < 0 ? -1 : 1;
  const line2: [number, number, number] = [cleanFloat((sg * d2[1]) / g), cleanFloat((sg * -d2[0]) / g), cleanFloat((sg * -(d2[1] * O2[0] - d2[0] * O2[1])) / g)];

  useReportState(onState, { d1, d2, m1, m2, product, perpendicular, parallel, same, line2 });

  const H1: Vec2 = [O1[0] + d1[0], O1[1] + d1[1]];
  const H2: Vec2 = [O2[0] + d2[0], O2[1] + d2[1]];
  // 교점(각 표시용)
  let X: Vec2 | null = null;
  if (cross !== 0) {
    const t = ((O2[0] - O1[0]) * d2[1] - (O2[1] - O1[1]) * d2[0]) / cross;
    X = [O1[0] + t * d1[0], O1[1] + t * d1[1]];
  }
  const inView = (q: Vec2) => q[0] >= xMin && q[0] <= xMax && q[1] >= yMin && q[1] <= yMax;
  const handle = (O: Vec2, set: (d: Vec2) => void) => (v: Vec2) => {
    const d: Vec2 = [clamp(Math.round(v[0]), Math.ceil(xMin), Math.floor(xMax)) - O[0], clamp(Math.round(v[1]), Math.ceil(yMin), Math.floor(yMax)) - O[1]];
    if (d[0] !== 0 || d[1] !== 0) set(d);
  };
  const stairs = (O: Vec2, d: Vec2, toneRun: "gold" | "soft", key: string) => {
    const corner: Vec2 = [O[0] + d[0], O[1]];
    const end: Vec2 = [O[0] + d[0], O[1] + d[1]];
    return (
      <g key={key}>
        {d[0] !== 0 && <Segment from={O} to={corner} tone={toneRun} weight={2} />}
        {d[1] !== 0 && <Segment from={corner} to={end} tone={toneRun} weight={2} />}
        {d[0] !== 0 && (
          <Label x={clearMid(O[0], O[0] + d[0])} y={O[1]} place={d[1] >= 0 ? "s" : "n"} gap={O[1] === 0 && d[1] >= 0 ? 24 : 6} tone={toneRun} size={12} weight="bold">
            {fmtSigned(d[0])}
          </Label>
        )}
        {d[1] !== 0 && (
          <Label x={end[0]} y={clearMid(O[1], O[1] + d[1])} place={d[0] >= 0 ? "e" : "w"} gap={end[0] === 0 && d[0] < 0 ? 24 : 6} tone={toneRun} size={12} weight="bold">
            {fmtSigned(d[1])}
          </Label>
        )}
      </g>
    );
  };
  // l의 기울기 삼각형을 O1을 중심으로 반시계 방향 90° 돌린 것: (x, y) → (−y, x)
  const R = (v: Vec2): Vec2 => [O1[0] - v[1], O1[1] + v[0]];

  return (
    <WidgetFrame
      hint={lk("l") ? "직선 m의 손잡이(●)를 끌어 직선을 돌려 보세요" : "두 직선의 손잡이(●)를 끌어 직선을 돌려 보세요"}
      readout={
        <>
          <Readout label="l의 기울기" tone="function">
            {m1 == null ? "없어요(y축에 평행)" : <Tex>{texSlope(d1)}</Tex>}
          </Readout>
          <Readout label="m의 기울기" tone="brand">
            {m2 == null ? "없어요(y축에 평행)" : <Tex>{texSlope(d2)}</Tex>}
          </Readout>
          {pr.showProduct && product != null && (
            <Readout label="기울기의 곱" tone={product === -1 ? "good" : undefined} emphasis={product === -1}>
              <Tex>{`${texFrac(m1 as number)} \\times ${par(m2 as number)} = ${texFrac(product)}`}</Tex>
            </Readout>
          )}
          {perpendicular ? (
            <Readout tone="good" emphasis>
              두 직선이 수직이에요!
            </Readout>
          ) : parallel ? (
            <Readout tone="good" emphasis>
              두 직선이 평행해요!
            </Readout>
          ) : same ? (
            <Readout label="두 직선이">겹쳤어요(일치)</Readout>
          ) : (
            <Readout label="두 직선이">한 점에서 만나요</Readout>
          )}
        </>
      }
      controls={!lk("rotated") ? <Toggle label="l의 삼각형을 90° 돌려 보기" checked={rot} onChange={setRot} /> : undefined}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label="좌표평면 위의 두 직선 l, m">
        {rot && (
          <>
            <Polygon points={[O1, [O1[0] + d1[0], O1[1]], H1]} tone="function" weight={1.5} fillOpacity={0.14} />
            <Polygon points={[O1, R([d1[0], 0]), R(d1)]} tone="geometry" weight={1.5} fillOpacity={0.14} dashed />
            <Point x={R(d1)[0]} y={R(d1)[1]} tone="geometry" radius={4} />
          </>
        )}
        <Line from={O1} to={H1} tone="function" weight={2.5} />
        <Line from={O2} to={H2} tone="brand" weight={2.5} />
        {stairs(O1, d1, "gold", "s1")}
        {!rot && stairs(O2, d2, "soft", "s2")}
        {perpendicular && X && inView(X) && <AngleMark vertex={X} a={[X[0] + d1[0], X[1] + d1[1]]} b={[X[0] + d2[0], X[1] + d2[1]]} radius={16} tone="good" />}
        <Point x={O1[0]} y={O1[1]} tone="ink" radius={4.5} />
        {(O2[0] !== O1[0] || O2[1] !== O1[1]) && <Point x={O2[0]} y={O2[1]} tone="ink" radius={4.5} />}
        {lk("l") ? (
          <Point x={H1[0]} y={H1[1]} tone="function" radius={5} />
        ) : (
          <DragPoint x={H1[0]} y={H1[1]} label="직선 l의 손잡이" tone="function" snap={1} bubble={(v) => fmtCoord(v)} valueText={(v) => fmtCoord(v)} onChange={handle(O1, setD1)} />
        )}
        {lk("m") ? (
          <Point x={H2[0]} y={H2[1]} tone="brand" radius={5} />
        ) : (
          <DragPoint x={H2[0]} y={H2[1]} label="직선 m의 손잡이" tone="brand" snap={1} bubble={(v) => fmtCoord(v)} valueText={(v) => fmtCoord(v)} onChange={handle(O2, setD2)} />
        )}
        <Label x={H1[0]} y={H1[1]} place={d1[0] * d1[1] >= 0 ? "nw" : "ne"} gap={13} tone="function" size={15} tex="l" />
        <Label x={H2[0]} y={H2[1]} place={d2[0] * d2[1] >= 0 ? "nw" : "ne"} gap={13} tone="brand" size={15} tex="m" />
      </Stage>
    </WidgetFrame>
  );
}
