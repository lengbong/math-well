/**
 * 중2 여러 가지 사각형 — 도전 과제 "정사각형 안의 정삼각형"(square-with-triangle)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 정사각형 ABCD의 안쪽에 점 E, 삼각형 EBC는 정삼각형(세 변에 같은 길이 표시). 선분 AE를 잇고 각 AEB에 물음표.
 * 좌표는 한 변 s에서 계산한다: E는 BC의 가운데에서 위로 s√3/2. 풀이에서 거치는 각(각 ABE)과 AB = BE는 표시하지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, arcPath, dist, mid, polar, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "정사각형 ABCD의 안쪽에 점 E가 있고 삼각형 EBC가 정삼각형일 때 각 AEB를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 284],
};

const S = 208;
const X0 = 180 - S / 2;
const Y0 = 38;
const A: Pt = [X0, Y0];
const B: Pt = [X0, Y0 + S];
const PC: Pt = [X0 + S, Y0 + S];
const D: Pt = [X0 + S, Y0];
const E: Pt = [X0 + S / 2, Y0 + S - (S * Math.sqrt(3)) / 2];

const GIVEN = C.geometry; // 주어진 것(정삼각형 표시)
const ASK = C.brand; // 묻는 각

/** 선분 pq 한가운데의 같은 길이 표시(짧은 금) */
function Tick({ p, q }: { p: Pt; q: Pt }) {
  const m = mid(p, q);
  const d = dist(p, q);
  const n: Pt = [(-(q[1] - p[1]) / d) * 7, ((q[0] - p[0]) / d) * 7];
  return <Line from={[m[0] - n[0], m[1] - n[1]]} to={[m[0] + n[0], m[1] + n[1]]} color={GIVEN} width={3} />;
}

export default function M2FigSquareTriangle() {
  // E에서 A 쪽, B 쪽 방향(반시계, 라디안)
  const a0 = Math.atan2(E[1] - A[1], A[0] - E[0]);
  const a1 = Math.atan2(E[1] - B[1], B[0] - E[0]) + 2 * Math.PI;
  const at = polar(E, 45, (a0 + a1) / 2);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={pts([E, B, PC])} style={{ fill: alpha(GIVEN, 0.12) }} />
      <path d={arcPath(E, 26, a0, a1, true)} style={{ fill: alpha(ASK, 0.2), stroke: ASK, strokeWidth: 2 }} />
      <MathLabel tex="?" x={at[0]} y={at[1]} size={24} valign="middle" color={ASK} />

      <polygon points={pts([A, B, PC, D])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      <Line from={E} to={B} color={C.ink} width={2.2} />
      <Line from={E} to={PC} color={C.ink} width={2.2} />
      <Line from={E} to={A} color={C.ink} width={2.2} />
      <Tick p={E} q={B} />
      <Tick p={E} q={PC} />
      <Tick p={B} q={PC} />
      {[A, B, PC, D, E].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <MathLabel tex="A" x={A[0] - 14} y={A[1] - 12} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] - 14} y={B[1] + 14} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0] + 14} y={PC[1] + 14} size={21} valign="middle" />
      <MathLabel tex="D" x={D[0] + 14} y={D[1] - 12} size={21} valign="middle" />
      <MathLabel tex="E" x={E[0] + 18} y={E[1] - 6} size={21} valign="middle" />
    </g>
  );
}
