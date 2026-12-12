/**
 * 중2 삼각형의 닮음 조건(AA 닮음) — 두 각이 같은 작은 삼각형을 큰 삼각형의 구석에 넣고 키우면 꼭 맞는다.
 * △ABC는 단계 위젯과 같은 삼각형: B(0, 0), C(4, 0), A(1.25, h), h = √4.6875 ≈ 2.165
 *   (AB = 2.5, BC = 4, CA = 3.5, ∠B = 60°).
 * △DEF는 △ABC를 E를 중심으로 1.5배 한 삼각형: E(5.5, 0), F(11.5, 0), D(7.375, 1.5h)
 *   (DE = 3.75, EF = 6, FD = 5.25). 그래서 ∠B = ∠E, ∠C = ∠F, ∠A = ∠D이다.
 * △ABC를 오른쪽으로 5.5만큼 밀면 B가 E에 닿고(∠B = ∠E라 BA는 ED 위), ∠C = ∠F가 동위각이라 CA ∥ FD.
 * 그 삼각형을 E를 중심으로 s배(1 → 1.5) 키우면 셋째 변은 나란한 채 밀려가고, s = 1.5일 때 C는 F, A는 D에 닿는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, MathLabel, alpha, coordWindow, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { two: 0, third: 3.2, move: 6.8, grow: 10.3, sides: 14.3, end: 18.5 };

export const meta: AnimMeta = {
  title: "두 쌍의 각이 같으면 한 삼각형을 확대해 다른 삼각형에 꼭 포갤 수 있어요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.two, caption: "$\\angle B = \\angle E$, $\\angle C = \\angle F$인 두 삼각형이에요. 변의 길이는 하나도 맞추지 않았어요." },
    { at: T.third, caption: "세 각의 합은 $180^\\circ$라서 나머지 한 각 $\\angle A$와 $\\angle D$도 저절로 같아요." },
    { at: T.move, caption: "B를 E에 겹치게 옮기면 BA는 ED 위에 놓여요. $\\angle C = \\angle F$가 동위각이라 CA와 FD는 나란해요." },
    { at: T.grow, caption: "C가 F에 닿을 때까지 E를 중심으로 키우면, CA가 나란한 채 밀려가 A도 D에 꼭 닿아요." },
    { at: T.sides, caption: "두 각만 같아도 확대하면 꼭 포개지니 닮음이에요. 세 변의 비도 저절로 모두 같아요." },
  ],
  still: T.end,
};

/* ───── 도형(수학 좌표) ───── */

const W = coordWindow({ x: [-0.65, 12.15], y: [-1.0, 6.834], box: [8, 8, 464, 284], equal: true });
const P = (p: Pt): [number, number] => [r2(W.X(p[0])), r2(W.Y(p[1]))];

const H = Math.sqrt(2.5 * 2.5 - 1.25 * 1.25);
const A: Pt = [1.25, H];
const B: Pt = [0, 0];
const Cv: Pt = [4, 0];
/** △DEF = △ABC를 오른쪽으로 SHIFT만큼 밀고 E를 중심으로 K배 */
const SHIFT = 5.5;
const K = 1.5;
const big = (p: Pt): Pt => [SHIFT + K * p[0], K * p[1]];
const D = big(A);
const E = big(B);
const F = big(Cv);

/** 방향 각(수학 방향, 라디안) */
const dirOf = (v: Pt, p: Pt) => Math.atan2(p[1] - v[1], p[0] - v[0]);

/** 꼭짓점 v에서 반지름 r, 각 a0 → a1(반시계)인 부채꼴의 점들 */
function sector(v: Pt, r: number, a0: number, a1: number, n = 16): Pt[] {
  let e = a1;
  while (e < a0) e += 2 * Math.PI;
  const out: Pt[] = [v];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((e - a0) * i) / n;
    out.push([v[0] + r * Math.cos(a), v[1] + r * Math.sin(a)]);
  }
  return out;
}

/** 세 각의 방향(닮은 두 삼각형과 옮기는 삼각형이 모두 같은 방향이다) */
const DIR_B: [number, number] = [dirOf(B, Cv), dirOf(B, A)];
const DIR_C: [number, number] = [dirOf(Cv, A), dirOf(Cv, B)];
const DIR_A: [number, number] = [dirOf(A, B), dirOf(A, Cv)];
const R_BC = 0.56;
const R_A = 0.42;

const BLUE = C.function;
const PURPLE = C.algebra;
const PINK = C.data;
const GOLD = C.gold;
const GOOD = C.good;
const TRI_FILL = mix(C.surface, C.geometry, 0.22);
const fillOf = (c: string) => mix(C.surface, c, 0.55);

function Sector({ v, r, dir, color, glow = 0 }: { v: Pt; r: number; dir: [number, number]; color: string; glow?: number }) {
  return <polygon points={pts(sector(v, r, dir[0], dir[1]).map(P))} style={{ fill: fillOf(color), stroke: color, strokeWidth: 1.8 + 1.6 * glow }} />;
}

/** 세 각(파랑 ∠B, 보라 ∠C, 분홍 ∠A — 분홍은 a3만큼) */
function Angles({ a, b, c, a3, glowB = 0, glowC = 0 }: { a: Pt; b: Pt; c: Pt; a3: number; glowB?: number; glowC?: number }) {
  return (
    <g>
      <Sector v={b} r={R_BC} dir={DIR_B} color={BLUE} glow={glowB} />
      <Sector v={c} r={R_BC} dir={DIR_C} color={PURPLE} glow={glowC} />
      <Fade show={a3}>
        <Sector v={a} r={R_A * (0.6 + 0.4 * a3)} dir={DIR_A} color={PINK} />
      </Fade>
    </g>
  );
}

/** 평행 표시(화살촉 꺾쇠 하나) — 선분 ab의 가운데 */
function Chevron({ a, b, color = C.ink }: { a: Pt; b: Pt; color?: string }) {
  const [x1, y1] = P(a);
  const [x2, y2] = P(b);
  const l = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / l;
  const uy = (y2 - y1) / l;
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const tip: Pt = [cx + ux * 5, cy + uy * 5];
  const left: Pt = [cx - ux * 4 - uy * 7, cy - uy * 4 + ux * 7];
  const right: Pt = [cx - ux * 4 + uy * 7, cy - uy * 4 - ux * 7];
  return <polyline points={pts([left, tip, right])} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: color, strokeWidth: 2.6 }} />;
}

/** 변 pq의 길이 이름 자리(화면 좌표): 가운데에서 삼각형 바깥쪽으로 off px */
function sideSpot(p: Pt, q: Pt, inside: Pt, off: number): [number, number] {
  const [x1, y1] = P(p);
  const [x2, y2] = P(q);
  const [ix, iy] = P(inside);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const l = Math.hypot(x2 - x1, y2 - y1) || 1;
  let nx = -(y2 - y1) / l;
  let ny = (x2 - x1) / l;
  if (nx * (ix - mx) + ny * (iy - my) > 0) {
    nx = -nx;
    ny = -ny;
  }
  return [r2(mx + nx * off), r2(my + ny * off)];
}

function SideName({ p, q, inside, off, text, color = C.ink }: { p: Pt; q: Pt; inside: Pt; off: number; text: string; color?: string }) {
  const [x, y] = sideSpot(p, q, inside, off);
  return (
    <Label x={x} y={y} size={19} color={color} weight="bold">
      {text}
    </Label>
  );
}

const CEN_ABC: Pt = [(A[0] + B[0] + Cv[0]) / 3, (A[1] + B[1] + Cv[1]) / 3];
const CEN_DEF: Pt = [(D[0] + E[0] + F[0]) / 3, (D[1] + E[1] + F[1]) / 3];

export default function M2TwoAnglesFit({ t }: AnimProps) {
  // 1. 두 각
  const glowB1 = pulse(t, 0.6, 0.8);
  const glowC1 = pulse(t, 1.6, 0.8);
  // 2. 나머지 한 각
  const third = seg(t, 3.6, 4.1);
  const rowA = seg(t, 4.3, 4.8) * (1 - seg(t, 14.5, 14.8));
  // 3. 본떠서 옮기기
  const copyIn = seg(t, 7.0, 7.3);
  const dx = SHIFT * seg(t, 7.4, 8.9);
  const land = pulse(t, 8.9, 0.6);
  const parIn = seg(t, 9.3, 9.7);
  const glowC3 = pulse(t, 9.3, 0.6);
  // 4. E를 중심으로 키우기
  const s = 1 + (K - 1) * seg(t, 10.7, 13.2);
  const fit = seg(t, 13.2, 13.5);
  const fitGlow = pulse(t, 13.2, 0.6);
  const parOut = 1 - fit;
  // 5. 세 변의 길이
  const copyFill = 1 - seg(t, 14.5, 14.9);
  const smallSides = seg(t, 14.8, 15.3);
  const bigSides = seg(t, 15.6, 16.1);
  const rowRatio = seg(t, 16.4, 16.9);

  const mv = (p: Pt): Pt => [dx + s * p[0], s * p[1]];
  const cA = mv(A);
  const cB = mv(B);
  const cC = mv(Cv);
  const copyLine = mix(GOLD, GOOD, fit);
  const defLine = mix(C.ink, GOOD, fit);

  return (
    <g strokeLinejoin="round">
      {/* △ABC, △DEF */}
      <polygon points={pts([A, B, Cv].map(P))} style={{ fill: TRI_FILL, stroke: C.ink, strokeWidth: 2.5 }} />
      <polygon points={pts([D, E, F].map(P))} style={{ fill: TRI_FILL, stroke: defLine, strokeWidth: 2.5 + 1.5 * fitGlow }} />
      <Angles a={A} b={B} c={Cv} a3={third} glowB={glowB1} glowC={glowC1} />
      <Angles a={D} b={E} c={F} a3={third} glowB={glowB1} glowC={Math.max(glowC1, glowC3)} />

      {/* FD의 평행 표시 */}
      <Fade show={parIn * parOut}>
        <Chevron a={F} b={D} />
      </Fade>

      {/* 본떠서 옮기는 △ABC */}
      <Fade show={copyIn}>
        <polygon points={pts([cA, cB, cC].map(P))} style={{ fill: alpha(mix(C.surface, GOLD, 0.35), 0.55 * copyFill), stroke: copyLine, strokeWidth: 2.6 + 1.4 * Math.max(land, fitGlow) }} />
        <Angles a={cA} b={cB} c={cC} a3={third} glowC={glowC3} />
        <Fade show={parIn * parOut}>
          <Chevron a={cC} b={cA} color={GOLD} />
        </Fade>
        <Dot at={P(cA)} r={4} color={copyLine} />
        <Dot at={P(cC)} r={4} color={copyLine} />
      </Fade>

      {/* 꼭짓점과 이름 */}
      <Dot at={P(A)} r={4.5} />
      <Dot at={P(B)} r={4.5} />
      <Dot at={P(Cv)} r={4.5} />
      <Dot at={P(D)} r={4.5 + 2.5 * fitGlow} />
      <Dot at={P(E)} r={4.5} />
      <Dot at={P(F)} r={4.5 + 2.5 * fitGlow} />
      <Label x={P(A)[0]} y={P(A)[1] - 17} size={20} weight="bold">
        A
      </Label>
      <Label x={P(B)[0] - 14} y={P(B)[1] + 14} size={20} weight="bold">
        B
      </Label>
      <Label x={P(Cv)[0] + 14} y={P(Cv)[1] + 14} size={20} weight="bold">
        C
      </Label>
      <Label x={P(D)[0]} y={P(D)[1] - 17} size={20} weight="bold">
        D
      </Label>
      <Label x={P(E)[0] - 14} y={P(E)[1] + 14} size={20} weight="bold">
        E
      </Label>
      <Label x={P(F)[0] + 14} y={P(F)[1] + 14} size={20} weight="bold">
        F
      </Label>

      {/* 세 변의 길이 */}
      <Fade show={smallSides}>
        <SideName p={A} q={B} inside={CEN_ABC} off={20} text="2.5" />
        <SideName p={B} q={Cv} inside={CEN_ABC} off={15} text="4" />
        <SideName p={Cv} q={A} inside={CEN_ABC} off={20} text="3.5" />
      </Fade>
      <Fade show={bigSides}>
        <SideName p={D} q={E} inside={CEN_DEF} off={24} text="3.75" color={GOOD} />
        <SideName p={E} q={F} inside={CEN_DEF} off={15} text="6" color={GOOD} />
        <SideName p={F} q={D} inside={CEN_DEF} off={24} text="5.25" color={GOOD} />
      </Fade>

      {/* 위: 같은 각, 알게 된 것 */}
      <MathLabel tex="\angle B = \angle E" x={165} y={34} size={22} color={BLUE} />
      <MathLabel tex="\angle C = \angle F" x={315} y={34} size={22} color={PURPLE} />
      <Fade show={rowA}>
        <MathLabel tex="\angle A = 180^\circ - (\angle B + \angle C) = \angle D" x={240} y={72} size={22} color={PINK} />
      </Fade>
      <Fade show={rowRatio}>
        <MathLabel tex="3.75 \div 2.5 = 6 \div 4 = 5.25 \div 3.5 = 1.5" x={240} y={72} size={22} color={GOOD} />
      </Fade>
    </g>
  );
}
