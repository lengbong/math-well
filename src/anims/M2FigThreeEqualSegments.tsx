/**
 * 중2 이등변삼각형 — 도전 과제 "세 선분이 같아요"(three-equal-segments)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * AB = AC인 이등변삼각형 ABC, 변 AC 위의 점 D, AD = BD = BC(같은 길이 표시). ∠A를 묻는다(물음표 — 값은 적지 않는다).
 * 조건을 만족하는 삼각형은 꼭지각 36°, 밑각 72°뿐이라 그 모양으로 그린다: AB = AC = L이면 BC = 2L sin 18°이고,
 * D는 A에서 AC를 따라 BC의 길이만큼 간 점이다(이때 △BCD의 두 밑각이 72°라 BD = BC — 좌표로도 확인했다).
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, arcPath, dist, mid, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "변 AB와 AC의 길이가 같은 이등변삼각형 ABC와 변 AC 위의 점 D. 선분 AD, BD, BC의 길이가 같을 때 각 A를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 300],
};

const RAD = Math.PI / 180;
const L = 250; // AB = AC
const HALF = 18 * RAD; // 꼭지각의 절반
const A: Pt = [180, 34];
const B: Pt = [A[0] - L * Math.sin(HALF), A[1] + L * Math.cos(HALF)];
const PC: Pt = [A[0] + L * Math.sin(HALF), B[1]];
const BC = dist(B, PC);
const D: Pt = [A[0] + ((PC[0] - A[0]) * BC) / L, A[1] + ((PC[1] - A[1]) * BC) / L];

const GIVEN = C.geometry; // 주어진 조건(같은 길이 표시)
const ASK = C.brand; // 묻는 각

/** 선분 pq 한가운데의 같은 길이 표시(짧은 금) */
function Tick({ p, q }: { p: Pt; q: Pt }) {
  const m = mid(p, q);
  const d = dist(p, q);
  const n: Pt = [(-(q[1] - p[1]) / d) * 7, ((q[0] - p[0]) / d) * 7];
  return <Line from={[m[0] - n[0], m[1] - n[1]]} to={[m[0] + n[0], m[1] + n[1]]} color={GIVEN} width={3} />;
}

export default function M2FigThreeEqualSegments() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 묻는 각 A: 변 AB 쪽(252°)에서 변 AC 쪽(288°)까지 */}
      <path d={arcPath(A, 40, 252 * RAD, 288 * RAD, true)} style={{ fill: alpha(ASK, 0.2), stroke: ASK, strokeWidth: 2 }} />

      <polygon points={pts([A, B, PC])} style={{ fill: "none", stroke: C.ink, strokeWidth: 2.5 }} />
      <Line from={B} to={D} color={C.ink} width={2.5} />

      <Tick p={A} q={D} />
      <Tick p={B} q={D} />
      <Tick p={B} q={PC} />

      {[A, B, PC, D].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}

      <MathLabel tex="?" x={A[0]} y={A[1] + 62} size={24} valign="middle" color={ASK} />

      <MathLabel tex="A" x={A[0]} y={A[1] - 17} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] - 17} y={B[1] + 4} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0] + 17} y={PC[1] + 4} size={21} valign="middle" />
      <MathLabel tex="D" x={D[0] + 18} y={D[1] - 4} size={21} valign="middle" />
    </g>
  );
}
