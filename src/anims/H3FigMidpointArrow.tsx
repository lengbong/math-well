/**
 * 고3 벡터의 뜻과 연산 — 도전 과제 "평행사변형 속 화살표"(boss-midpoint)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 평행사변형 ABCD: A에서 B로 a(파랑), A에서 D로 b(주황) — 레슨의 화살표 색 그대로. 변 CD의 중점 M(같은 길이 표시).
 * 묻는 화살표 AM에는 물음표만 둔다. 풀이에서 쓰는 "D에서 M까지"의 화살표는 그리지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { Arrow, C, Dot, Line, MathLabel, dist, mid, polar, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "평행사변형 ABCD에서 A에서 B로 가는 벡터 a, A에서 D로 가는 벡터 b, 변 CD의 중점 M이 주어지고 A에서 M으로 가는 벡터를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 214],
};

const A: Pt = [52, 172];
const AB = 204;
const AD = 142;
const D: Pt = polar(A, AD, (62 * Math.PI) / 180);
const B: Pt = [A[0] + AB, A[1]];
const PC: Pt = [D[0] + AB, D[1]];
const M = mid(D, PC);

/** 선분 pq 한가운데의 같은 길이 표시(짧은 금 하나) */
function Tick({ p, q }: { p: Pt; q: Pt }) {
  const m = mid(p, q);
  const d = dist(p, q);
  const n: Pt = [(-(q[1] - p[1]) / d) * 7, ((q[0] - p[0]) / d) * 7];
  return <Line from={[m[0] - n[0], m[1] - n[1]]} to={[m[0] + n[0], m[1] + n[1]]} color={C.geometry} width={3} />;
}

export default function H3FigMidpointArrow() {
  const mAB = mid(A, B);
  const mAD = mid(A, D);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Line from={B} to={PC} color={C.ink} width={2.2} />
      <Line from={D} to={PC} color={C.ink} width={2.2} />
      <Tick p={D} q={M} />
      <Tick p={M} q={PC} />

      <Arrow from={A} to={M} color={C.brand} width={3.5} />
      <Arrow from={A} to={B} color={C.function} width={3.5} />
      <Arrow from={A} to={D} color={C.number} width={3.5} />
      <Dot at={A} r={4.5} />
      <Dot at={M} r={4.5} />

      <MathLabel tex="\vec{a}" x={mAB[0]} y={mAB[1] + 22} size={22} valign="middle" color={C.function} />
      <MathLabel tex="\vec{b}" x={mAD[0] - 20} y={mAD[1] - 6} size={22} valign="middle" color={C.number} />
      <MathLabel tex="?" x={(A[0] + M[0]) / 2 + 20} y={(A[1] + M[1]) / 2 + 12} size={25} valign="middle" color={C.brand} />

      <MathLabel tex="A" x={A[0] - 14} y={A[1] + 12} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] + 14} y={B[1] + 12} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0] + 15} y={PC[1] - 8} size={21} valign="middle" />
      <MathLabel tex="D" x={D[0] - 14} y={D[1] - 12} size={21} valign="middle" />
      <MathLabel tex="M" x={M[0]} y={M[1] - 20} size={21} valign="middle" />
    </g>
  );
}
