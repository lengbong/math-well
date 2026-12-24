/**
 * 중3 예각의 삼각비 — 도전 과제 "반지름이 10이면"(radius-ten)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 반지름이 10인 사분원, ∠AOP = 40°인 원 위의 점 P와 x축에 내린 수선 PH. PH의 길이를 묻는다(물음표 — 값은 적지 않는다).
 */
import type { AnimMeta } from "@/content/types";
import { Arrow, C, Dot, Line, MathLabel, RightAngle, alpha, arcPath, polar, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "반지름이 10인 사분원 위의 점 P에서 x축에 수선 PH를 내린 그림. 각 AOP가 40도일 때 PH의 길이를 묻는다",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 268],
};

const X40 = (40 * Math.PI) / 180;
const O: Pt = [58, 228];
const R = 200; // 반지름 10
const A: Pt = [O[0] + R, O[1]];
const P = polar(O, R, X40);
const H: Pt = [P[0], O[1]];

const GIVEN = C.geometry;
const ASK = C.brand;

export default function M3FigTrigQuarterTen() {
  const deg = polar(O, 66, X40 / 2);
  const r10: Pt = [(O[0] + P[0]) / 2 - 16 * Math.sin(X40), (O[1] + P[1]) / 2 - 16 * Math.cos(X40)];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Arrow from={[O[0] - 18, O[1]]} to={[326, O[1]]} color={C.inkSoft} width={1.8} />
      <Arrow from={[O[0], O[1] + 18]} to={[O[0], 8]} color={C.inkSoft} width={1.8} />
      <path d={arcPath(O, R, 0, Math.PI / 2)} fill="none" style={{ stroke: C.ink, strokeWidth: 2.2 }} />
      <path d={arcPath(O, 42, 0, X40, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
      <RightAngle at={H} u={O} v={P} size={12} color={GIVEN} width={2} />
      <Line from={O} to={P} color={C.ink} width={2.5} />
      <Line from={P} to={H} color={ASK} width={4} />
      {[O, A, P, H].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <MathLabel tex="40^\circ" x={deg[0]} y={deg[1]} size={19} valign="middle" />
      <MathLabel tex="10" x={r10[0]} y={r10[1]} size={21} valign="middle" />
      <MathLabel tex="?" x={P[0] + 18} y={(P[1] + H[1]) / 2} size={25} valign="middle" color={ASK} />
      <MathLabel tex="O" x={O[0] - 14} y={O[1] + 18} size={21} valign="middle" />
      <MathLabel tex="H" x={H[0]} y={O[1] + 21} size={21} valign="middle" />
      <MathLabel tex="A" x={A[0] + 4} y={O[1] + 21} size={21} valign="middle" />
      <MathLabel tex="P" x={P[0] + 14} y={P[1] - 12} size={21} valign="middle" />
      <MathLabel tex="x" x={338} y={O[1]} size={20} valign="middle" color={C.inkSoft} />
      <MathLabel tex="y" x={O[0] - 14} y={16} size={20} valign="middle" color={C.inkSoft} />
    </g>
  );
}
