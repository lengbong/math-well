/**
 * 중2 평행사변형 — 도전 과제 "대각선이 만든 삼각형"(diagonal-triangle)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 두 대각선이 점 O에서 만나는 평행사변형 ABCD, AB = 9 cm, 두 대각선의 길이는 아래에 적는다. 둘레를 묻는 삼각형 OAB를 칠하고 물음표.
 * 모양은 조건에서 계산한다: 대각선이 서로를 이등분하니 네 변의 제곱의 합 = 두 대각선의 제곱의 합, 곧 BC² = (12² + 16²)/2 − 9².
 * 풀이에서 거치는 것(OA, OB의 길이와 같은 길이 표시)은 넣지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Label, Line, MathLabel, alpha, coordWindow, mid, pts } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "평행사변형 ABCD의 두 대각선이 점 O에서 만나는 그림. AB는 9 cm이고 삼각형 OAB의 둘레를 묻는다",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 288],
};

const BC = Math.sqrt((12 ** 2 + 16 ** 2) / 2 - 9 ** 2);
const AX = (9 ** 2 + BC ** 2 - 12 ** 2) / (2 * BC);
const AY = Math.sqrt(9 ** 2 - AX ** 2);
const W = coordWindow({ x: [-1.6, BC + AX + 0.9], y: [-1.2, AY + 1.3], box: [4, 0, 352, 250], equal: true });
const A = W.P(AX, AY);
const B = W.P(0, 0);
const PC = W.P(BC, 0);
const D = W.P(BC + AX, AY);
const O = mid(A, PC);

const ASK = C.brand; // 묻는 것(둘레)

export default function M2FigDiagonalTriangle() {
  const m = mid(A, B);
  const g = [(A[0] + B[0] + O[0]) / 3, (A[1] + B[1] + O[1]) / 3];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={pts([A, B, O])} style={{ fill: alpha(ASK, 0.16) }} />
      <polygon points={pts([A, B, PC, D])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      <Line from={A} to={PC} color={C.ink} width={2.2} />
      <Line from={B} to={D} color={C.ink} width={2.2} />
      <polygon points={pts([A, B, O])} fill="none" style={{ stroke: ASK, strokeWidth: 3.4 }} />
      <MathLabel tex="?" x={g[0]} y={g[1]} size={26} valign="middle" color={ASK} />
      {[A, B, PC, D, O].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <Label x={m[0] - 11} y={m[1] - 5} size={19} anchor="end">
        9 cm
      </Label>
      <MathLabel tex="A" x={A[0] - 10} y={A[1] - 16} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] - 10} y={B[1] + 17} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0] + 10} y={PC[1] + 17} size={21} valign="middle" />
      <MathLabel tex="D" x={D[0] + 10} y={D[1] - 16} size={21} valign="middle" />
      <MathLabel tex="O" x={O[0] + 19} y={O[1]} size={21} valign="middle" />
      <MathLabel tex="\overline{AC}=12\,\text{cm},\ \ \overline{BD}=16\,\text{cm}" x={180} y={268} size={19} valign="middle" />
    </g>
  );
}
