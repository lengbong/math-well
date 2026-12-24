/**
 * 중3 특수한 각의 삼각비 — 도전 과제 "붙어 있는 두 직각삼각형"(two-triangles)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * ∠C = 90°, ∠B = 30°, AC = 3인 직각삼각형과 ∠ADC = 45°인 변 BC 위의 점 D. BD를 묻는다(물음표 — 값은 적지 않는다).
 * 풀이에서 거치는 DC, BC의 길이는 표시하지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Line, MathLabel, RightAngle, alpha, arcPath, polar, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "각 B가 30도이고 변 AC가 3인 직각삼각형 ABC. 변 BC 위의 점 D에서 각 ADC가 45도일 때 BD의 길이를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 238],
};

const RAD = Math.PI / 180;
const AC = 3;
const DC = AC / Math.tan(45 * RAD);
const BC = AC / Math.tan(30 * RAD);
const U = 55; // 길이 1
const FLOOR = 198;
const RIGHT = 322;
const PC: Pt = [RIGHT, FLOOR];
const A: Pt = [RIGHT, FLOOR - AC * U];
const B: Pt = [RIGHT - BC * U, FLOOR];
const D: Pt = [RIGHT - DC * U, FLOOR];

const GIVEN = C.geometry;
const ASK = C.brand;

function Wedge({ v, deg, r, gap }: { v: Pt; deg: number; r: number; gap: number }) {
  const at = polar(v, r + gap, (deg / 2) * RAD);
  return (
    <g>
      <path d={arcPath(v, r, 0, deg * RAD, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
      <MathLabel tex={`${deg}^\\circ`} x={at[0]} y={at[1]} size={19} valign="middle" />
    </g>
  );
}

export default function M3FigTrigTwoRight() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Wedge v={B} deg={30} r={40} gap={22} />
      <Wedge v={D} deg={45} r={28} gap={22} />
      <RightAngle at={PC} u={B} v={A} size={14} color={GIVEN} width={2} />
      <Line from={A} to={D} color={C.ink} width={2.5} />
      <polygon points={pts([A, B, PC])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      <Line from={B} to={D} color={ASK} width={4} />
      {[A, B, PC, D].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <MathLabel tex="3" x={RIGHT + 16} y={(A[1] + FLOOR) / 2} size={21} valign="middle" />
      <MathLabel tex="?" x={(B[0] + D[0]) / 2} y={FLOOR + 20} size={25} valign="middle" color={ASK} />
      <MathLabel tex="A" x={A[0]} y={A[1] - 18} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0]} y={FLOOR + 20} size={21} valign="middle" />
      <MathLabel tex="D" x={D[0]} y={FLOOR + 20} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0]} y={FLOOR + 20} size={21} valign="middle" />
    </g>
  );
}
