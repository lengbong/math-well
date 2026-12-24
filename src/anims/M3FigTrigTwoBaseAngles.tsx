/**
 * 중3 삼각비의 활용 — 도전 과제 "양쪽에서 본 높이"(two-angles)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * BC = 10, ∠B = 45°, ∠C = 60°인 삼각형과 A에서 내린 수선 AH. AH의 길이를 묻는다(물음표 — 값은 적지 않는다).
 */
import type { AnimMeta } from "@/content/types";
import { C, Dim, Dot, Line, MathLabel, RightAngle, alpha, arcPath, polar, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "변 BC가 10, 각 B가 45도, 각 C가 60도인 삼각형 ABC에서 꼭짓점 A에서 내린 수선 AH의 길이를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 266],
};

const RAD = Math.PI / 180;
const [BC, DEG_B, DEG_C] = [10, 45, 60];
const h = BC / (1 / Math.tan(DEG_B * RAD) + 1 / Math.tan(DEG_C * RAD));
const U = 28; // 길이 1
const FLOOR = 212;
const B: Pt = [180 - (BC / 2) * U, FLOOR];
const PC: Pt = [180 + (BC / 2) * U, FLOOR];
const H: Pt = [B[0] + (h / Math.tan(DEG_B * RAD)) * U, FLOOR];
const A: Pt = [H[0], FLOOR - h * U];

const GIVEN = C.geometry;
const ASK = C.brand;

function Wedge({ v, from, to, r, gap, text }: { v: Pt; from: number; to: number; r: number; gap: number; text: string }) {
  const at = polar(v, r + gap, ((from + to) / 2) * RAD);
  return (
    <g>
      <path d={arcPath(v, r, from * RAD, to * RAD, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
      <MathLabel tex={text} x={at[0]} y={at[1]} size={19} valign="middle" />
    </g>
  );
}

export default function M3FigTrigTwoBaseAngles() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Wedge v={B} from={0} to={DEG_B} r={30} gap={22} text="45^\circ" />
      <Wedge v={PC} from={180 - DEG_C} to={180} r={26} gap={21} text="60^\circ" />
      <RightAngle at={H} u={B} v={A} size={13} color={GIVEN} width={2} />
      <Line from={A} to={H} color={ASK} width={4} />
      <polygon points={pts([A, B, PC])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      {[A, B, PC, H].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <MathLabel tex="?" x={A[0] - 17} y={(A[1] + FLOOR) / 2 + 8} size={25} valign="middle" color={ASK} />
      <MathLabel tex="A" x={A[0]} y={A[1] - 18} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] - 17} y={FLOOR} size={21} valign="middle" />
      <MathLabel tex="H" x={H[0]} y={FLOOR + 20} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0] + 17} y={FLOOR} size={21} valign="middle" />
      <Dim from={B} to={PC} offset={40} tex="10" size={20} color={GIVEN} width={2} />
    </g>
  );
}
