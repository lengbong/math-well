/**
 * 중2 직각삼각형의 합동 — 도전 과제 "이등분선과 넓이"(bisector-area)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 각 C = 90°인 직각삼각형 ABC, 각 A의 이등분선(두 반쪽에 같은 각 표시)이 변 BC와 만나는 점 D, AB = 10 cm, CD = 3 cm. 넓이를 묻는 삼각형 ABD를 칠한다.
 * 좌표(1 = 1 cm): 이 조건에 맞는 모양은 AC = 6, BC = 8이다(이등분선이 BC를 6 : 10으로 나눠 CD = 3). C(0, 0), A(0, 6), B(8, 0), D(3, 0).
 * 풀이에서 긋는 수선과 AC, BC의 길이는 표시하지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dim, Dot, Label, Line, MathLabel, RightAngle, alpha, arcPath, coordWindow, mid, pts } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "각 C가 직각인 삼각형 ABC에서 각 A의 이등분선이 변 BC와 만나는 점 D. AB는 10 cm, CD는 3 cm이고 삼각형 ABD의 넓이를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 268],
};

const RAD = Math.PI / 180;
const W = coordWindow({ x: [-0.9, 9.3], y: [-1.7, 6.9], box: [8, 0, 344, 268], equal: true });
const A = W.P(0, 6);
const B = W.P(8, 0);
const PC = W.P(0, 0);
const D = W.P(3, 0);
/** 각 A의 절반(도) = arctan(3 ÷ 6) */
const H = Math.atan2(3, 6) / RAD;

const GIVEN = C.geometry; // 주어진 것
const ASK = C.brand; // 묻는 것(넓이)

export default function M2FigBisectorArea() {
  const mAB = mid(A, B);
  const g = [(A[0] + B[0] + D[0]) / 3, (A[1] + B[1] + D[1]) / 3];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={pts([A, B, D])} style={{ fill: alpha(ASK, 0.14) }} />
      <MathLabel tex="?" x={g[0]} y={g[1] + 6} size={26} valign="middle" color={ASK} />

      {/* 각 A의 두 반쪽: AC 쪽(270°) – 이등분선 – AB 쪽 */}
      {[270, 270 + H].map((a0) => (
        <g key={a0}>
          <path d={arcPath(A, 40, a0 * RAD, (a0 + H) * RAD, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
          <Line
            from={[A[0] + 35 * Math.cos((a0 + H / 2) * RAD), A[1] - 35 * Math.sin((a0 + H / 2) * RAD)]}
            to={[A[0] + 45 * Math.cos((a0 + H / 2) * RAD), A[1] - 45 * Math.sin((a0 + H / 2) * RAD)]}
            color={GIVEN}
            width={2.4}
          />
        </g>
      ))}

      <RightAngle at={PC} u={A} v={B} size={12} />
      <polygon points={pts([A, B, PC])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      <Line from={A} to={D} color={C.ink} width={2.2} />
      {[A, B, PC, D].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}

      <Dim from={PC} to={D} offset={38} label="3 cm" size={19} color={GIVEN} />
      <Label x={mAB[0] + 12} y={mAB[1] - 12} size={19} anchor="start">
        10 cm
      </Label>
      <MathLabel tex="A" x={A[0] - 6} y={A[1] - 17} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] + 15} y={B[1] + 6} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0] - 15} y={PC[1] + 6} size={21} valign="middle" />
      <MathLabel tex="D" x={D[0] + 15} y={D[1] + 17} size={21} valign="middle" />
    </g>
  );
}
