/**
 * 중3 삼각비의 뜻 — 도전 과제 "숨은 각 찾기"(altitude-angle)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * ∠A = 90°, AB = 6, AC = 8인 직각삼각형의 빗변 BC를 아래에 두고, A에서 내린 수선의 발 D와 ∠BAD = x를 보인다.
 * 빗변의 길이와 ∠C(x와 같은 각)는 학생이 찾으므로 표시하지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Line, MathLabel, RightAngle, alpha, arcPath, polar, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "직각을 낀 두 변이 6, 8인 직각삼각형 ABC와 꼭짓점 A에서 빗변에 내린 수선 AD. 각 BAD에 x가 표시된 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 226],
};

const [AB, AC] = [6, 8];
const BC = Math.hypot(AB, AC);
const U = 31; // 길이 1
const FLOOR = 188;
const X0 = 180 - (BC * U) / 2;
const at = (x: number, y: number): Pt => [X0 + x * U, FLOOR - y * U];
const B = at(0, 0);
const PC = at(BC, 0);
const D = at((AB * AB) / BC, 0);
const A = at((AB * AB) / BC, (AB * AC) / BC);
const DOWN = 1.5 * Math.PI; // A → D
const TO_B = Math.PI + Math.atan2(AC, AB); // A → B

const GIVEN = C.geometry;
const ASK = C.brand;

export default function M3FigTrigAltitude() {
  const x = polar(A, 54, (DOWN + TO_B) / 2);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={arcPath(A, 36, TO_B, DOWN, true)} style={{ fill: alpha(ASK, 0.2), stroke: ASK, strokeWidth: 2 }} />
      <Line from={A} to={D} color={C.ink} width={2.2} />
      <RightAngle at={A} u={B} v={PC} size={13} color={GIVEN} width={2} />
      <RightAngle at={D} u={A} v={PC} size={12} color={GIVEN} width={2} />
      <polygon points={pts([A, B, PC])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      {[A, B, PC, D].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <MathLabel tex="x" x={x[0]} y={x[1]} size={22} valign="middle" color={ASK} />
      <MathLabel tex={String(AB)} x={(A[0] + B[0]) / 2 - 14} y={(A[1] + B[1]) / 2 - 10} size={21} valign="middle" />
      <MathLabel tex={String(AC)} x={(A[0] + PC[0]) / 2 + 10} y={(A[1] + PC[1]) / 2 - 14} size={21} valign="middle" />
      <MathLabel tex="A" x={A[0]} y={A[1] - 18} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0]} y={FLOOR + 20} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0]} y={FLOOR + 20} size={21} valign="middle" />
      <MathLabel tex="D" x={D[0]} y={FLOOR + 20} size={21} valign="middle" />
    </g>
  );
}
