/**
 * 중2 평행사변형 — 도전 과제 "각의 이등분선이 지나가면"(angle-bisector)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 평행사변형 ABCD, AB = 6 cm, AD = 9 cm. 각 A의 이등분선(두 반쪽에 같은 각 표시)이 변 BC와 만나는 점 E, EC에 물음표.
 * 좌표(1 = 1 cm): B(0, 0), C(9, 0), 각 B = 70°로 잡아 A(6cos70°, 6sin70°). 이등분선은 가로에서 아래로 55°라서
 * E의 가로 좌표는 A의 가로 좌표 + 6sin70° ÷ tan55°다(계산하면 문제의 답과 맞다).
 * 풀이가 찾는 것(엇각, BE의 길이)은 표시하지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Label, Line, MathLabel, alpha, arcPath, coordWindow, mid, pts } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "평행사변형 ABCD에서 각 A의 이등분선이 변 BC와 만나는 점 E. AB는 6 cm, AD는 9 cm이고 EC의 길이를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 236],
};

const RAD = Math.PI / 180;
const W = coordWindow({ x: [-1.2, 11.9], y: [-1.7, 7.1], box: [4, 0, 352, 236], equal: true });
const AX = 6 * Math.cos(70 * RAD);
const AY = 6 * Math.sin(70 * RAD);
const A = W.P(AX, AY);
const B = W.P(0, 0);
const PC = W.P(9, 0);
const D = W.P(AX + 9, AY);
const E = W.P(AX + AY / Math.tan(55 * RAD), 0);

const GIVEN = C.geometry; // 주어진 것(이등분 표시)
const ASK = C.brand; // 묻는 길이

export default function M2FigParallelogramBisector() {
  const mAB = mid(A, B);
  const mAD = mid(A, D);
  const mEC = mid(E, PC);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 각 A의 두 반쪽: AB 쪽(250°) – 이등분선(305°) – AD 쪽(360°) */}
      <path d={arcPath(A, 25, 250 * RAD, 305 * RAD, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
      <path d={arcPath(A, 25, 305 * RAD, 360 * RAD, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
      {[277.5, 332.5].map((deg) => (
        <Line
          key={deg}
          from={[A[0] + 20 * Math.cos(deg * RAD), A[1] - 20 * Math.sin(deg * RAD)]}
          to={[A[0] + 30 * Math.cos(deg * RAD), A[1] - 30 * Math.sin(deg * RAD)]}
          color={GIVEN}
          width={2.4}
        />
      ))}

      <polygon points={pts([A, B, PC, D])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      <Line from={A} to={E} color={C.ink} width={2.2} />
      <Line from={E} to={PC} color={ASK} width={4} />
      {[A, B, PC, D, E].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}

      <Label x={mAB[0] - 10} y={mAB[1] - 4} size={19} anchor="end">
        6 cm
      </Label>
      <Label x={mAD[0]} y={mAD[1] - 15} size={19}>
        9 cm
      </Label>
      <MathLabel tex="?" x={mEC[0]} y={mEC[1] - 18} size={24} valign="middle" color={ASK} />
      <MathLabel tex="A" x={A[0] - 10} y={A[1] - 16} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] - 6} y={B[1] + 19} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0] + 6} y={PC[1] + 19} size={21} valign="middle" />
      <MathLabel tex="D" x={D[0] + 10} y={D[1] - 16} size={21} valign="middle" />
      <MathLabel tex="E" x={E[0]} y={E[1] + 19} size={21} valign="middle" />
    </g>
  );
}
