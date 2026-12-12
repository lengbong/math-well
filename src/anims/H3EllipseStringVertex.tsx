/**
 * 고3 타원 — 줄 길이 2a에서 가로 반지름 a와 직각삼각형 b² + c² = a²이 나오는 까닭(equation).
 * 핀 F(c, 0), F′(−c, 0)에 길이 2a인 줄을 묶고 연필 P로 당겨 돈다(실제 값 a = 5, b = 4, c = 3 — 글자로만 적는다.
 * 바로 뒤 확인 문제 x²/25 + y²/9 = 1 → c = 4의 답을 미리 보이지 않으려고 수를 쓰지 않는다).
 * 아래 막대 = 파란 줄 PF + 주황 줄 PF′(늘 2a). 막대는 타원의 가로 폭과 길이가 같다.
 * 오른쪽 끝 (a, 0): 두 줄은 a − c, a + c → 중심에서 끝까지 a. 위쪽 끝 (0, b): 두 줄이 같아 각각 a.
 * 마지막: 분홍 c, 보라 b, 파란 빗변 a인 직각삼각형 → b² + c² = a². 색은 위젯 H3ConicEllipsePins와 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Dim, Dot, Fade, Label, MathLabel, RightAngle, coordWindow, lerp, pathOf, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { draw: 0, right: 5.2, top: 10.2, tri: 14.0, end: 18.2 };

export const meta: AnimMeta = {
  title: "두 핀에 묶은 길이 2a인 줄로 타원을 그리면 오른쪽 끝에서 가로 반지름이 a, 위쪽 끝에서 두 줄이 a씩이라 b² + c² = a²인 직각삼각형이 생긴다",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.draw, caption: "두 핀 F′, F에 길이 $2a$인 줄을 묶고 연필 P로 당겨 돌아요. 아래 막대가 두 줄을 이은 거예요." },
    { at: T.right, caption: "P가 오른쪽 끝에 오면 두 줄은 $a - c$와 $a + c$예요. 그래서 중심에서 끝까지가 $a$예요." },
    { at: T.top, caption: "P가 위쪽 끝에 오면 두 줄의 길이가 같아요. 합이 $2a$이니 각각 $a$예요." },
    { at: T.tri, caption: "분홍 $c$, 보라 $b$, 빗변 $a$인 직각삼각형이 생겨요. 그래서 $b^2 + c^2 = a^2$이에요." },
  ],
  still: T.end,
};

const A = 5;
const B = 4;
const CF = 3;
const G = coordWindow({ x: [-5.7, 5.7], y: [-4.45, 4.6], box: [12, 8, 468, 236], equal: true });
const F = G.P(CF, 0);
const F2 = G.P(-CF, 0);
const O = G.P(0, 0);
const TOP = G.P(0, B);
const BAR_Y = 266;

const BLUE = C.function;
const ORANGE = C.gold;
const GREEN = C.geometry;
const PURPLE = C.algebra;
const PINK = C.data;
const PEN = C.brand;

const ellipseAt = (phi: number): [number, number] => [A * Math.cos(phi), B * Math.sin(phi)];
const ellipsePath = (from: number, to: number) => {
  const n = Math.max(2, Math.ceil(Math.abs(to - from) / 0.04));
  return pathOf(Array.from({ length: n + 1 }, (_, i) => G.P(...ellipseAt(from + ((to - from) * i) / n))));
};
const FULL = ellipsePath(0, 2 * Math.PI);

const DEG = Math.PI / 180;
const PHI0 = 60 * DEG;

export default function H3EllipseStringVertex({ t }: AnimProps) {
  // P의 각(타원의 매개변수): 1. 한 바퀴 → 2. 오른쪽 끝 → 3. 위쪽 끝
  const round = seg(t, 0.6, 4.6);
  const toRight = seg(t, 5.5, 6.5);
  const toTop = seg(t, 10.5, 11.5);
  let phi = lerp(PHI0, PHI0 + 2 * Math.PI, round);
  if (t >= 5.5) phi = lerp(PHI0 + 2 * Math.PI, 2 * Math.PI, toRight);
  if (t >= 10.5) phi = lerp(2 * Math.PI, 2 * Math.PI + 90 * DEG, toTop);
  const [px, py] = ellipseAt(phi);
  const P = G.P(px, py);
  const pf = Math.hypot(px - CF, py);
  const pf2 = Math.hypot(px + CF, py);

  // 2. 오른쪽 끝의 두 줄 이름과 a
  const rightBraces = seg(t, 6.7, 7.2) * (1 - seg(t, 10.3, 10.6));
  const rightA = seg(t, 7.5, 8.0) * (1 - seg(t, 10.3, 10.6));
  const guides = seg(t, 8.2, 8.7) * (1 - seg(t, 10.3, 10.6));
  // 3. 두 줄이 각각 a
  const topA = seg(t, 11.7, 12.2);
  // 4. 직각삼각형
  const pinkC = seg(t, 14.3, 14.8);
  const purpleB = seg(t, 14.9, 15.4);
  const formula = seg(t, 15.8, 16.3);

  // 줄이 가로축 위에서 겹칠 때 두 줄을 살짝 위아래로 벌린다
  const sep = 3.5 * Math.max(0, 1 - Math.abs(py) / 0.5);

  const barL = G.X(-A);
  const barR = G.X(A);
  const barMid = barL + pf * G.ux;

  return (
    <g>
      {/* 축(초점이 놓인 가로축과 세로축) */}
      <line x1={r2(G.left)} y1={r2(O[1])} x2={r2(G.right)} y2={r2(O[1])} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      <line x1={r2(O[0])} y1={r2(G.top)} x2={r2(O[0])} y2={r2(G.bottom)} style={{ stroke: C.line, strokeWidth: 1.5 }} />

      {/* 타원: 앞으로 그릴 자리는 점선, 연필이 지나간 자리는 초록 */}
      <path d={FULL} fill="none" strokeDasharray="4 6" style={{ stroke: C.inkFaint, strokeWidth: 1.4 }} opacity={1 - round} />
      <path d={round >= 1 ? FULL : ellipsePath(PHI0, phi)} fill="none" strokeLinecap="round" style={{ stroke: GREEN, strokeWidth: 3.5 }} />

      {/* 4. 직각삼각형의 두 다리 */}
      <Fade show={pinkC}>
        <line x1={r2(O[0])} y1={r2(O[1])} x2={r2(lerp(O[0], F[0], pinkC))} y2={r2(O[1])} strokeLinecap="round" style={{ stroke: PINK, strokeWidth: 5 }} />
        <MathLabel tex="c" x={G.X(CF / 2)} y={O[1] + 18} size={24} color={PINK} />
      </Fade>
      <Fade show={purpleB}>
        <line x1={r2(O[0])} y1={r2(O[1])} x2={r2(O[0])} y2={r2(lerp(O[1], TOP[1], purpleB))} strokeLinecap="round" style={{ stroke: PURPLE, strokeWidth: 5 }} />
        <MathLabel tex="b" x={O[0] - 16} y={G.Y(B / 2)} size={24} color={PURPLE} />
        <RightAngle at={O} u={F} v={TOP} size={12} color={C.inkSoft} />
      </Fade>

      {/* 두 줄 */}
      <line x1={r2(F2[0])} y1={r2(F2[1] + sep)} x2={r2(P[0])} y2={r2(P[1] + sep)} strokeLinecap="round" style={{ stroke: ORANGE, strokeWidth: 3 }} />
      <line x1={r2(F[0])} y1={r2(F[1] - sep)} x2={r2(P[0])} y2={r2(P[1] - sep)} strokeLinecap="round" style={{ stroke: BLUE, strokeWidth: 3 }} />

      {/* 2. 오른쪽 끝: a − c, a + c, 그리고 a */}
      <Fade show={rightBraces}>
        <MathLabel tex="a - c" x={G.X(3.7)} y={O[1] - 20} size={22} color={BLUE} halo />
        <Brace from={G.P(-CF, -0.1)} to={G.P(A, -0.1)} depth={10} color={ORANGE} tex="a + c" labelSize={22} />
      </Fade>
      <Fade show={rightA}>
        <Dim from={G.P(0, -2.3)} to={G.P(A, -2.3)} tex="a" color={PURPLE} size={24} ends="tick" />
      </Fade>
      <Fade show={guides}>
        <line x1={r2(barL)} y1={r2(O[1])} x2={r2(barL)} y2={BAR_Y - 10} strokeDasharray="3 5" style={{ stroke: C.inkFaint, strokeWidth: 1.5 }} />
        <line x1={r2(barR)} y1={r2(O[1])} x2={r2(barR)} y2={BAR_Y - 10} strokeDasharray="3 5" style={{ stroke: C.inkFaint, strokeWidth: 1.5 }} />
      </Fade>

      {/* 3. 위쪽 끝: 각각 a */}
      <Fade show={topA}>
        <MathLabel tex="a" x={(TOP[0] + F[0]) / 2 + 14} y={(TOP[1] + F[1]) / 2 - 10} size={24} color={BLUE} />
        <MathLabel tex="a" x={(TOP[0] + F2[0]) / 2 - 14} y={(TOP[1] + F2[1]) / 2 - 10} size={24} color={ORANGE} />
      </Fade>

      {/* 핀과 연필 */}
      <Dot at={F} r={6} color={BLUE} />
      <Dot at={F2} r={6} color={ORANGE} />
      <MathLabel tex="F" x={F[0] + 10} y={F[1] + 18} size={22} color={BLUE} />
      <MathLabel tex="F'" x={F2[0] - 10} y={F2[1] + 18} size={22} color={ORANGE} />
      <Dot at={P} r={6.5} color={PEN} />
      <Label x={P[0] + (px >= 0 ? 14 : -14)} y={P[1] - 14} size={20} anchor={px >= 0 ? "start" : "end"} color={PEN} weight="bold">
        P
      </Label>

      {/* 아래 막대: 파란 줄 + 주황 줄 = 2a */}
      <line x1={r2(barL)} y1={BAR_Y} x2={r2(barMid)} y2={BAR_Y} style={{ stroke: BLUE, strokeWidth: 9 }} />
      <line x1={r2(barMid)} y1={BAR_Y} x2={r2(barMid + pf2 * G.ux)} y2={BAR_Y} style={{ stroke: ORANGE, strokeWidth: 9 }} />
      <line x1={r2(barL)} y1={BAR_Y - 10} x2={r2(barL)} y2={BAR_Y + 10} style={{ stroke: C.ink, strokeWidth: 1.5 }} />
      <line x1={r2(barR)} y1={BAR_Y - 10} x2={r2(barR)} y2={BAR_Y + 10} style={{ stroke: C.ink, strokeWidth: 1.5 }} />
      <MathLabel tex="2a" x={barL - 12} y={BAR_Y} size={24} anchor="end" color={PURPLE} />

      {/* 4. 식 */}
      <Fade show={formula}>
        <MathLabel tex="b^2 + c^2 = a^2" x={G.X(0)} y={G.Y(-2.2)} size={26} color={C.ink} halo />
      </Fade>
    </g>
  );
}
