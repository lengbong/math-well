/**
 * 고3 덧셈정리 — sin(α + β)의 높이를 두 조각으로(sin-addition).
 * 빗변 1, 각 β인 직각삼각형 OQP(파랑 밑변 OQ = cos β, 초록 높이 QP = sin β)를 O 둘레로 α만큼 통째로 돌리면
 * P는 단위원 위 각 α + β의 점이라 높이가 sin(α + β).
 * 파랑 조각 OQ는 x축과 각 α → 높이 cos β·sin α. 초록 조각 QP는 OQ에 수직이라 세로선과 각 α → 높이 sin β·cos α.
 * 오른쪽 막대에 두 높이를 쌓으면 P의 높이와 같다.
 * α = 30°, β = 40°로 그린다(뒤 문제의 45° + 30°를 피한다). 글은 기호로만 — 값은 쓰지 않는다.
 * 색: 파랑 조각·그 높이 = 파랑, 초록 조각·그 높이 = 초록(위젯 H3FuncDerivAngleStack과 같다), 각 = 보라.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, MathLabel, alpha as fadeColor, arcPath, polar, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, turn: 3.5, blue: 8, green: 12.5, sum: 17, end: 21 };

export const meta: AnimMeta = {
  title: "빗변 1인 직각삼각형을 α만큼 돌리면 꼭짓점의 높이 sin(α + β)는 파랑 조각의 높이 sin α cos β와 초록 조각의 높이 cos α sin β의 합이다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "빗변이 $1$, 각이 $\\beta$인 직각삼각형이에요. 파랑 밑변은 $\\cos\\beta$, 초록 높이는 $\\sin\\beta$예요." },
    { at: T.turn, caption: "삼각형을 통째로 $\\alpha$만큼 돌려요. P는 각 $\\alpha + \\beta$의 점이라 높이가 $\\sin(\\alpha + \\beta)$예요." },
    { at: T.blue, caption: "파랑 조각 $\\cos\\beta$는 가로선과 각 $\\alpha$를 이뤄요. 그 높이는 $\\sin\\alpha\\cos\\beta$예요." },
    { at: T.green, caption: "초록 조각 $\\sin\\beta$는 세로선과 각 $\\alpha$를 이뤄요. 그 높이는 $\\cos\\alpha\\sin\\beta$예요." },
    { at: T.sum, caption: "두 높이 $\\sin\\alpha\\cos\\beta$와 $\\cos\\alpha\\sin\\beta$를 쌓으면 P의 높이 $\\sin(\\alpha + \\beta)$예요." },
  ],
  still: T.end,
};

const DEG = Math.PI / 180;
const A = 30 * DEG; // α
const B = 40 * DEG; // β
const O: Pt = [58, 270];
const R = 216;
const BAR_X = 304;
const BAR_W = 26;

export default function H3TrigRotateTriangle({ t }: AnimProps) {
  const a = A * seg(t, 3.8, 6.6); // 지금 돌린 각
  const Q = polar(O, R * Math.cos(B), a);
  const P = polar(O, R, a + B);
  const Qfoot: Pt = [Q[0], O[1]];
  const Pcorner: Pt = [Q[0], P[1]]; // Q 위의 세로선과 P 높이의 가로선이 만나는 곳

  const turned = seg(t, 6.6, 6.9);
  const blueShow = seg(t, 8.2, 8.7);
  const greenShow = seg(t, 12.7, 13.2);
  const blueBar = seg(t, 9.0, 10.2);
  const greenBar = seg(t, 13.6, 14.8);
  const sumShow = seg(t, 17.2, 17.7);

  const blueH = R * Math.cos(B) * Math.sin(A);
  const greenH = R * Math.sin(B) * Math.cos(A);

  // 변 이름표 자리: 변의 가운데에서 p→q 방향의 왼쪽으로 d만큼(음수면 오른쪽)
  const off = (p: Pt, q: Pt, d: number): Pt => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const nx = (q[1] - p[1]) / L;
    const ny = -(q[0] - p[0]) / L;
    return [(p[0] + q[0]) / 2 + nx * d, (p[1] + q[1]) / 2 + ny * d];
  };
  const blueLab = off(O, Q, -20); // OQ의 바깥(아래)
  const greenLab = off(Q, P, 32); // QP의 안쪽(삼각형 안)
  const hypLab = off(P, O, -14); // OP의 바깥(왼쪽 위)

  return (
    <g>
      {/* 축과 사분원 */}
      <line x1={O[0] - 10} x2={O[0] + R + 22} y1={O[1]} y2={O[1]} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      <line x1={O[0]} x2={O[0]} y1={O[1] + 10} y2={O[1] - R - 16} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      <path d={arcPath(O, R, 0, Math.PI / 2)} fill="none" style={{ stroke: C.line, strokeWidth: 2 }} />
      <MathLabel tex="O" x={O[0] - 8} y={O[1] + 6} size={20} anchor="end" valign="top" color={C.inkSoft} />

      {/* 파랑 조각의 높이(작은 직각삼각형) */}
      <Fade show={blueShow}>
        <polygon points={`${O[0]},${O[1]} ${Q[0]},${Q[1]} ${Qfoot[0]},${Qfoot[1]}`} style={{ fill: fadeColor(C.function, 0.14) }} />
        <Line from={Qfoot} to={Q} color={C.function} width={2.5} dashed />
      </Fade>
      {/* 초록 조각의 높이 */}
      <Fade show={greenShow}>
        <polygon points={`${Q[0]},${Q[1]} ${Pcorner[0]},${Pcorner[1]} ${P[0]},${P[1]}`} style={{ fill: fadeColor(C.geometry, 0.14) }} />
        <Line from={Q} to={Pcorner} color={C.geometry} width={2.5} dashed />
        <Line from={P} to={Pcorner} color={C.inkFaint} width={1.8} dashed />
        {/* Q에서 세로선과 QP 사이의 각 α */}
        <path d={arcPath(Q, 30, Math.PI / 2, Math.PI / 2 + A)} fill="none" style={{ stroke: C.algebra, strokeWidth: 2.5 }} />
        <MathLabel tex="\alpha" x={polar(Q, 44, Math.PI / 2 + A / 2)[0]} y={polar(Q, 44, Math.PI / 2 + A / 2)[1]} size={20} color={C.algebra} />
      </Fade>

      {/* 삼각형 OQP */}
      <polygon points={`${O[0]},${O[1]} ${Q[0]},${Q[1]} ${P[0]},${P[1]}`} style={{ fill: fadeColor(C.ink, 0.04) }} />
      <Line from={O} to={P} color={C.ink} width={2.5} />
      <Line from={O} to={Q} color={C.function} width={5} />
      <Line from={Q} to={P} color={C.geometry} width={5} />
      <MathLabel tex="1" x={hypLab[0]} y={hypLab[1]} size={20} />
      <MathLabel tex="\cos\beta" x={blueLab[0]} y={blueLab[1]} size={20} color={C.function} />
      <MathLabel tex="\sin\beta" x={greenLab[0]} y={greenLab[1]} size={20} color={C.geometry} />
      <circle cx={P[0]} cy={P[1]} r={5.5} style={{ fill: C.ink, stroke: C.paper, strokeWidth: 2 }} />
      <Label x={P[0] - 8} y={P[1] - 12} size={20} anchor="end">
        P
      </Label>
      <Label x={Q[0] + 10} y={Q[1] + 18} size={20} anchor="start">
        Q
      </Label>

      {/* O의 각: α(x축 ~ OQ), β(OQ ~ OP) */}
      {a > 0.01 && <path d={arcPath(O, 38, 0, a)} fill="none" style={{ stroke: C.algebra, strokeWidth: 2.5 }} />}
      <Fade show={seg(t, 5.6, 6.2)}>
        <MathLabel tex="\alpha" x={polar(O, 52, a / 2)[0]} y={polar(O, 52, a / 2)[1]} size={20} color={C.algebra} />
      </Fade>
      <path d={arcPath(O, 62, a, a + B)} fill="none" style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      <MathLabel tex="\beta" x={polar(O, 76, a + B / 2)[0]} y={polar(O, 76, a + B / 2)[1]} size={20} color={C.inkSoft} />

      {/* P의 높이 */}
      <Fade show={turned}>
        <Line from={P} to={[BAR_X + BAR_W, P[1]]} color={C.inkSoft} width={1.8} dashed />
        <Line from={[BAR_X - 6, O[1]]} to={[BAR_X + BAR_W + 6, O[1]]} color={C.inkSoft} width={2} />
        <rect x={BAR_X} y={P[1]} width={BAR_W} height={O[1] - P[1]} style={{ fill: "none", stroke: C.ink, strokeWidth: 2 }} />
        <MathLabel tex="\sin(\alpha + \beta)" x={BAR_X + BAR_W / 2} y={P[1] - 22} size={22} />
      </Fade>

      {/* 쌓는 막대 */}
      <rect x={BAR_X} y={O[1] - blueH * blueBar} width={BAR_W} height={blueH * blueBar} style={{ fill: C.function }} />
      <rect x={BAR_X} y={O[1] - blueH - greenH * greenBar} width={BAR_W} height={greenH * greenBar} style={{ fill: C.geometry }} />
      <Fade show={seg(t, 10.0, 10.4)}>
        <MathLabel tex="\sin\alpha\cos\beta" x={BAR_X + BAR_W + 12} y={O[1] - blueH / 2} size={22} anchor="start" color={C.function} />
      </Fade>
      <Fade show={seg(t, 14.6, 15.0)}>
        <MathLabel tex="\cos\alpha\sin\beta" x={BAR_X + BAR_W + 12} y={O[1] - blueH - greenH / 2} size={22} anchor="start" color={C.geometry} />
      </Fade>
      <Fade show={sumShow}>
        <MathLabel tex="+" x={BAR_X + BAR_W + 50} y={O[1] - blueH} size={24} color={C.ink} />
        <rect x={BAR_X - 4} y={P[1] - 4} width={BAR_W + 8} height={O[1] - P[1] + 8} rx={4} style={{ fill: "none", stroke: C.gold, strokeWidth: 3 }} />
      </Fade>
    </g>
  );
}
