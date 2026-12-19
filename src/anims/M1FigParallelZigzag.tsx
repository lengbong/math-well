/**
 * 중1 평행선의 성질 — 도전 과제 "꺾인 선의 각"(zigzag)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 평행한 두 직선 l(위), m(아래) 사이의 점 P를 l 위의 A, m 위의 B와 잇는다. P는 선분 AB보다 오른쪽.
 * AP와 l이 오른쪽에서 이루는 각 40°, BP와 m이 오른쪽에서 이루는 각 35°가 주어지고 ∠APB를 묻는다(물음표 — 값은 적지 않는다).
 * 자리: P를 먼저 놓고, l까지의 높이 ÷ tan 40°, m까지의 높이 ÷ tan 35°만큼 왼쪽에 A, B를 두어 두 각이 꼭 맞는다.
 * 풀이의 보조선(P를 지나는 평행선)은 그리지 않는다(학생이 긋는 선).
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, arcPath, polar, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "평행한 두 직선 l, m 사이의 점 P를 l 위의 점 A, m 위의 점 B와 이은 꺾인 선. 각이 40도, 35도로 주어지고 각 APB를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 236],
};

const RAD = Math.PI / 180;
const ANGLE_A = 40; // AP와 l이 오른쪽에서 이루는 각
const ANGLE_B = 35; // BP와 m이 오른쪽에서 이루는 각
const Y_L = 40;
const Y_M = 196;
const P: Pt = [232, 110];
const A: Pt = [P[0] - (P[1] - Y_L) / Math.tan(ANGLE_A * RAD), Y_L];
const B: Pt = [P[0] - (Y_M - P[1]) / Math.tan(ANGLE_B * RAD), Y_M];
const X0 = 22;
const X1 = 322;

const GIVEN = C.geometry; // 주어진 각
const ASK = C.brand; // 묻는 각

export default function M1FigParallelZigzag() {
  // 각 이름 자리: 각의 한가운데 방향(수학 방향 — 반시계가 +)
  const a40 = polar(A, 61, (-ANGLE_A / 2) * RAD);
  const a35 = polar(B, 66, (ANGLE_B / 2) * RAD);
  const p0 = 180 - ANGLE_A; // P에서 A 쪽
  const p1 = 180 + ANGLE_B; // P에서 B 쪽
  const ask = polar(P, 47, ((p0 + p1) / 2) * RAD);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 각 표시: 주어진 두 각(초록), 묻는 각(물음표) */}
      <path d={arcPath(A, 34, -ANGLE_A * RAD, 0, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
      <path d={arcPath(B, 37, 0, ANGLE_B * RAD, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
      <path d={arcPath(P, 28, p0 * RAD, p1 * RAD, true)} style={{ fill: alpha(ASK, 0.2), stroke: ASK, strokeWidth: 2 }} />

      {/* 평행한 두 직선과 꺾인 선 */}
      <Line from={[X0, Y_L]} to={[X1, Y_L]} color={C.ink} width={2.2} />
      <Line from={[X0, Y_M]} to={[X1, Y_M]} color={C.ink} width={2.2} />
      <Line from={A} to={P} color={C.ink} width={2.5} />
      <Line from={B} to={P} color={C.ink} width={2.5} />

      {[A, B, P].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}

      <MathLabel tex="40^\circ" x={a40[0]} y={a40[1]} size={19} valign="middle" />
      <MathLabel tex="35^\circ" x={a35[0]} y={a35[1]} size={19} valign="middle" />
      <MathLabel tex="?" x={ask[0]} y={ask[1]} size={24} valign="middle" color={ASK} />

      <MathLabel tex="A" x={A[0]} y={A[1] - 17} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0]} y={B[1] + 18} size={21} valign="middle" />
      <MathLabel tex="P" x={P[0] + 17} y={P[1]} size={21} valign="middle" />
      <MathLabel tex="l" x={X1 + 15} y={Y_L} size={21} valign="middle" />
      <MathLabel tex="m" x={X1 + 17} y={Y_M} size={21} valign="middle" />
    </g>
  );
}
