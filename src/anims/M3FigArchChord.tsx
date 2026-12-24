/**
 * 중3 원과 현 — 도전 과제 "아치 다리의 반지름"(arch-radius)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 원의 일부 모양인 아치, 양 끝을 이은 현 AB = 8 m, AB의 중점 M에서 꼭대기 C까지의 높이 MC = 2 m.
 * 좌표(수학, 1 = 1 m): M(0, 0), A(−4, 0), B(4, 0), C(0, 2). 세 점 A, B, C를 지나는 원의 반지름은 (4² + 2²) ÷ (2 × 2).
 * 묻는 반지름과 원의 중심은 그리지 않는다(중심이 어디 있는지 찾는 것이 풀이다).
 */
import type { AnimMeta } from "@/content/types";
import { C, Dim, Dot, Label, Line, MathLabel, RightAngle, arcPath, coordWindow, mid, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "원의 일부 모양인 아치. 양 끝을 이은 현 AB는 8 m, AB의 중점 M에서 꼭대기 C까지의 높이는 2 m인 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 186],
};

const HALF = 4; // AB의 절반
const RISE = 2; // MC
const RADIUS = (HALF * HALF + RISE * RISE) / (2 * RISE);
const W = coordWindow({ x: [-4.95, 4.95], y: [-1.95, 2.95], box: [6, 4, 348, 178], equal: true });
const O = W.P(0, RISE - RADIUS);
const A = W.P(-HALF, 0);
const B = W.P(HALF, 0);
const M = W.P(0, 0);
const TOP = W.P(0, RISE);
const END = Math.asin((RADIUS - RISE) / RADIUS); // B의 방향(수학 방향)
const GIVEN = C.geometry;

/** 같은 길이 표시: 선분 한가운데의 짧은 세로 눈금 */
function Tick({ p, q }: { p: Pt; q: Pt }) {
  const m = mid(p, q);
  return <Line from={[m[0], m[1] - 7]} to={[m[0], m[1] + 7]} color={GIVEN} width={3} />;
}

export default function M3FigArchChord() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={arcPath(O, RADIUS * W.ux, END, Math.PI - END)} style={{ fill: "none", stroke: C.ink, strokeWidth: 4.5 }} />
      <Line from={A} to={B} color={C.ink} width={2.2} />
      <Line from={M} to={TOP} color={GIVEN} width={2.8} />
      <RightAngle at={M} u={TOP} v={B} size={11} />
      <Tick p={A} q={M} />
      <Tick p={M} q={B} />

      <Dim from={A} to={B} offset={42} label="8 m" size={20} color={C.inkSoft} />

      {[A, B, M, TOP].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <Label x={M[0] + 11} y={(M[1] + TOP[1]) / 2 - 2} size={20} anchor="start">
        2 m
      </Label>

      <MathLabel tex="A" x={A[0] - 14} y={A[1] - 4} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] + 14} y={B[1] - 4} size={21} valign="middle" />
      <MathLabel tex="M" x={M[0]} y={M[1] + 18} size={21} valign="middle" />
      <MathLabel tex="C" x={TOP[0]} y={TOP[1] - 17} size={21} valign="middle" />
    </g>
  );
}
