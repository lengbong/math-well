/**
 * 중3 원의 접선 — 도전 과제 "셋째 접선"(third-tangent-perimeter)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 점 P에서 원 O에 그은 두 접선(접점 A, B), PA = 8 cm. P에 가까운 쪽 호 AB 위의 점 C에서 그은 접선이 PA, PB와 D, E에서 만난다.
 * 묻는 것은 △PDE의 둘레 — 그 삼각형을 굵게 칠해 보이고 값은 적지 않는다.
 * 좌표(수학, 1 = 1 cm): 반지름 4, OP = √(8² + 4²)이면 PA = PB = 8. 접점은 cos θ = −4 ÷ OP인 각 θ와 360° − θ 자리.
 * C는 170° 자리(한가운데 180°를 피해 D, E가 대칭이 아니게). 두 접선의 교점은 두 접점 각의 한가운데 방향으로 r ÷ cos(절반 각)만큼.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dim, Dot, Line, MathLabel, alpha, coordWindow, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "점 P에서 원 O에 그은 두 접선 PA, PB와, 호 AB 위의 점 C에서 그은 셋째 접선이 만드는 삼각형 PDE. PA는 8 cm이고 삼각형 PDE의 둘레를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 262],
};

const RAD = Math.PI / 180;
const PA_LEN = 8;
const RADIUS = 4;
const OP = Math.hypot(PA_LEN, RADIUS);
const W = coordWindow({ x: [-10.5, 4.4], y: [-4.7, 5.5], box: [6, 6, 348, 250], equal: true });
/** 원 위의 점(각은 도, 수학 좌표) */
const on = (deg: number): [number, number] => [RADIUS * Math.cos(deg * RAD), RADIUS * Math.sin(deg * RAD)];
/** 각 a, b 자리의 두 접선이 만나는 점 */
const meet = (a: number, b: number): [number, number] => {
  const k = RADIUS / Math.cos(((b - a) / 2) * RAD);
  return [k * Math.cos(((a + b) / 2) * RAD), k * Math.sin(((a + b) / 2) * RAD)];
};
const A_DEG = Math.acos(-RADIUS / OP) / RAD; // 약 116.6°
const B_DEG = 360 - A_DEG;
const C_DEG = 170;
const mA = on(A_DEG);
const mB = on(B_DEG);
const mC = on(C_DEG);
const mD = meet(A_DEG, C_DEG);
const mE = meet(C_DEG, B_DEG);

const O = W.P(0, 0);
const P = W.P(-OP, 0);
const A = W.P(mA[0], mA[1]);
const B = W.P(mB[0], mB[1]);
const PC = W.P(mC[0], mC[1]);
const D = W.P(mD[0], mD[1]);
const E = W.P(mE[0], mE[1]);
/** p에서 q 쪽으로 q를 선분 pq의 k배만큼 지나친 점(접선을 접점 너머까지 긋는다) */
const past = (p: Pt, q: Pt, k: number): Pt => [q[0] + (q[0] - p[0]) * k, q[1] + (q[1] - p[1]) * k];
/** 접선 PA의 바깥쪽(원 반대쪽) 방향 — 화면 좌표. PB는 세로만 뒤집는다 */
const NX = -RADIUS / OP;
const NY = -PA_LEN / OP;

const ASK = C.brand; // 묻는 것(△PDE의 둘레)

export default function M3FigThirdTangent() {
  // 이름: A·B·C는 원 안쪽에(바깥은 접선과 치수선 자리), D·E는 접선 바깥쪽에
  const lA: Pt = [A[0] - NX * 20, A[1] - NY * 20];
  const lB: Pt = [B[0] - NX * 20, B[1] + NY * 20];
  const lC: Pt = [PC[0] + 19, PC[1] + 2];
  const lD: Pt = [D[0] - 18, D[1] - 13];
  const lE: Pt = [E[0] - 15, E[1] + 16];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx={O[0]} cy={O[1]} r={RADIUS * W.ux} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }} />

      {/* P에서 그은 두 접선(접점 너머까지 조금 더 긋는다) */}
      <Line from={P} to={past(P, A, 0.2)} color={C.ink} width={2.2} />
      <Line from={P} to={past(P, B, 0.2)} color={C.ink} width={2.2} />

      {/* 둘레를 묻는 삼각형 PDE — 변 DE가 C에서 그은 셋째 접선이다 */}
      <polygon points={pts([P, D, E])} style={{ fill: alpha(ASK, 0.14), stroke: ASK, strokeWidth: 3.2 }} />

      <Dim from={P} to={A} offset={-44} label="8 cm" size={19} color={C.inkSoft} />

      {[P, A, B, PC, D, E].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <Dot at={O} r={3.5} color={C.inkSoft} />

      <MathLabel tex="P" x={P[0] - 4} y={P[1] + 19} size={21} valign="middle" />
      <MathLabel tex="A" x={lA[0]} y={lA[1]} size={21} valign="middle" />
      <MathLabel tex="B" x={lB[0]} y={lB[1]} size={21} valign="middle" />
      <MathLabel tex="C" x={lC[0]} y={lC[1]} size={21} valign="middle" />
      <MathLabel tex="D" x={lD[0]} y={lD[1]} size={21} valign="middle" />
      <MathLabel tex="E" x={lE[0]} y={lE[1]} size={21} valign="middle" />
      <MathLabel tex="O" x={O[0] + 15} y={O[1] + 3} size={20} valign="middle" color={C.inkSoft} />
    </g>
  );
}
