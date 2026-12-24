/**
 * 중3 삼각비의 활용 — 도입 만화 소품 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 눈높이 1.5 m인 사람이 20 m 떨어진 14 m 건물과 2.5 m 앞의 5 m 집을 올려다본다(같은 눈금). 낮은 집을 올려다본 각이 더 크다.
 * 수는 적지 않는다(만화에 나오지 않는 값).
 */
import type { AnimMeta } from "@/content/types";
import { C, Line, alpha, arcPath, mix, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "멀리 있는 높은 건물보다 바로 앞의 낮은 집을 올려다본 각이 더 큰 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
};

const U = 14; // 1 m
const GY = 252;
const EYE = 1.5;
const FAR = { d: 20, h: 14 };
const NEAR = { d: 2.5, h: 5 };
const X = 142;
const E: Pt = [X, GY - EYE * U];
const TOP_FAR: Pt = [X + FAR.d * U, GY - FAR.h * U];
const TOP_NEAR: Pt = [X - NEAR.d * U, GY - NEAR.h * U];
const ANG_FAR = Math.atan2(FAR.h - EYE, FAR.d);
const ANG_NEAR = Math.atan2(NEAR.h - EYE, NEAR.d);

export default function M3TrigNearLowHouse() {
  const wall = mix(C.surface, C.inkSoft, 0.14);
  const [hx, hy] = TOP_NEAR;
  const [bx, by] = TOP_FAR;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Line from={[4, GY]} to={[476, GY]} color={C.inkSoft} width={4} />
      {/* 낮은 집 */}
      <rect x={hx - 84} y={hy} width={84} height={GY - hy} style={{ fill: C.goldSoft, stroke: C.inkSoft, strokeWidth: 3 }} />
      <rect x={hx - 66} y={GY - 40} width={20} height={40} style={{ fill: wall, stroke: C.inkSoft, strokeWidth: 2 }} />
      <rect x={hx - 34} y={GY - 50} width={20} height={18} style={{ fill: C.surface, stroke: C.inkSoft, strokeWidth: 2 }} />
      {/* 높은 건물 */}
      <rect x={bx} y={by} width={46} height={GY - by} style={{ fill: wall, stroke: C.inkSoft, strokeWidth: 3 }} />
      {[0, 1, 2, 3].flatMap((i) => [0, 1].map((j) => <rect key={`${i}${j}`} x={bx + 8 + j * 18} y={by + 18 + i * 42} width={12} height={18} style={{ fill: C.surface, stroke: C.inkSoft, strokeWidth: 1.5 }} />))}
      {/* 눈높이의 수평선, 두 시선, 두 각 */}
      <Line from={[hx, E[1]]} to={[bx, E[1]]} color={C.inkSoft} width={2.5} dashed />
      <path d={arcPath(E, 92, 0, ANG_FAR, true)} style={{ fill: alpha(C.geometry, 0.25), stroke: C.geometry, strokeWidth: 3 }} />
      <path d={arcPath(E, 30, Math.PI - ANG_NEAR, Math.PI, true)} style={{ fill: alpha(C.brand, 0.35), stroke: C.brand, strokeWidth: 3 }} />
      <Line from={E} to={TOP_FAR} color={C.geometry} width={4.5} />
      <Line from={E} to={TOP_NEAR} color={C.brand} width={4.5} />
      {/* 사람 */}
      <circle cx={E[0]} cy={E[1]} r={7} style={{ fill: C.ink }} />
      <path d={`M${X} ${GY - 14} V${GY - 8} L${X - 6} ${GY} M${X} ${GY - 8} L${X + 6} ${GY}`} fill="none" style={{ stroke: C.ink, strokeWidth: 4 }} />
    </g>
  );
}
