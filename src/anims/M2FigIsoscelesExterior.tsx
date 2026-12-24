/**
 * 중2 이등변삼각형 — 도전 과제 "외각이 주어졌을 때"(exterior-angle)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * AB = AC(같은 길이 표시)인 삼각형의 변 BC를 C 쪽으로 늘여(점선) 외각 110°를 보이고, 각 A에 물음표.
 * 모양은 조건에서 계산한다: 두 밑각이 70°라서 높이는 밑변의 절반 × tan 70°. 밑각의 크기는 표시하지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, arcPath, dist, mid, polar, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "변 AB와 AC의 길이가 같은 삼각형 ABC. 변 BC를 늘여 꼭짓점 C의 외각 110°를 나타내고 각 A를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 262],
};

const RAD = Math.PI / 180;
const FLOOR = 222;
const HALF = 66; // 밑변의 절반
const EXT = 92; // 변 BC를 늘인 길이
const M = 134; // 밑변의 가운데
const A: Pt = [M, FLOOR - HALF * Math.tan(70 * RAD)];
const B: Pt = [M - HALF, FLOOR];
const PC: Pt = [M + HALF, FLOOR];

const GIVEN = C.geometry; // 주어진 것
const ASK = C.brand; // 묻는 각

/** 선분 pq 한가운데의 같은 길이 표시(짧은 금) */
function Tick({ p, q }: { p: Pt; q: Pt }) {
  const m = mid(p, q);
  const d = dist(p, q);
  const n: Pt = [(-(q[1] - p[1]) / d) * 7, ((q[0] - p[0]) / d) * 7];
  return <Line from={[m[0] - n[0], m[1] - n[1]]} to={[m[0] + n[0], m[1] + n[1]]} color={GIVEN} width={3} />;
}

export default function M2FigIsoscelesExterior() {
  const ext = polar(PC, 50, 55 * RAD);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={arcPath(A, 34, 250 * RAD, 290 * RAD, true)} style={{ fill: alpha(ASK, 0.2), stroke: ASK, strokeWidth: 2 }} />
      <MathLabel tex="?" x={A[0]} y={A[1] + 53} size={24} valign="middle" color={ASK} />
      <path d={arcPath(PC, 27, 0, 110 * RAD, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
      <MathLabel tex="110^\circ" x={ext[0] + 4} y={ext[1]} size={19} valign="middle" />

      <Line from={PC} to={[PC[0] + EXT, FLOOR]} color={C.inkSoft} width={2.2} dashed />
      <polygon points={pts([A, B, PC])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      <Tick p={A} q={B} />
      <Tick p={A} q={PC} />
      {[A, B, PC].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <MathLabel tex="A" x={A[0]} y={A[1] - 17} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] - 8} y={FLOOR + 19} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0]} y={FLOOR + 19} size={21} valign="middle" />
    </g>
  );
}
