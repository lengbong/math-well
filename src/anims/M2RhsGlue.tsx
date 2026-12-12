/**
 * 중2 직각삼각형의 합동 조건 — RHS를 붙여서 증명하기(glue).
 * 두 직각삼각형 ABC, DEF(∠C = ∠F = 90°)는 빗변 AB = DE = 5, 다른 한 변 BC = EF = 3이다.
 * △DEF를 F를 중심으로 90° 돌리며 밀어(강체 이동) 변 EF를 변 BC에 맞대면, 두 직각이 모여 180°라서
 * A, C, D가 한 직선 위에 놓이고 큰 삼각형 ABD는 AB = DE인 이등변삼각형 → ∠A = ∠D → RHA 합동.
 * 좌표: A(−4, 0), B(0, 3), C(0, 0), 붙인 뒤 D(4, 0), E = B, F = C. 처음 △DEF는 F(5, 0)에서 90° 돌아가 있다
 * (움직이는 동안 E의 x = 5u − 3·sin(90°·u) > 0이라 △ABC와 겹치지 않는다, u = 남은 양).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, MathLabel, Panel, RightAngle, coordWindow, lerp, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { two: 0, glue: 4, line: 8.5, iso: 12, rha: 15.5, end: 19 };

export const meta: AnimMeta = {
  title: "빗변과 다른 한 변이 같은 두 직각삼각형을 맞대어 붙이면 이등변삼각형이 되어 RHA 합동이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.two, caption: "$\\angle C = \\angle F = 90^\\circ$이고 빗변이 $5$, 다른 한 변이 $3$으로 같은 두 직각삼각형이에요." },
    { at: T.glue, caption: "길이가 같은 변 EF를 변 BC에 맞대어, 삼각형 DEF를 반대쪽에 붙여요." },
    { at: T.line, caption: "두 직각이 모여 $90^\\circ + 90^\\circ = 180^\\circ$라서 A, C, D가 한 직선 위에 놓이고 큰 삼각형 ABD가 생겨요." },
    { at: T.iso, caption: "큰 삼각형 ABD는 $\\overline{AB} = \\overline{DE}$인 이등변삼각형이라 두 밑각 $\\angle A = \\angle D$예요." },
    { at: T.rha, caption: "빗변과 한 예각이 각각 같으니 RHA 합동이에요. 그래서 $\\triangle ABC \\equiv \\triangle DEF$예요." },
  ],
  still: T.end,
};

/* ───── 도형(수학 좌표) ───── */

const W = coordWindow({ x: [-4.8, 6.3], y: [-1, 4.6], box: [12, 12, 456, 276], equal: true });
const P = (p: Pt): [number, number] => [r2(W.X(p[0])), r2(W.Y(p[1]))];

const A: Pt = [-4, 0];
const B: Pt = [0, 3];
const Cv: Pt = [0, 0];
/** 붙인 뒤 △DEF의 자리(이것을 F 둘레로 돌리고 민다) */
const D0: Pt = [4, 0];
const E0: Pt = [0, 3];
const F0: Pt = [0, 0];

/** △DEF를 놓는다: F를 원점으로 보고 φ(라디안, 반시계)만큼 돌린 뒤 f로 옮긴다 */
const place = (p: Pt, f: Pt, phi: number): Pt => {
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  return [f[0] + p[0] * c - p[1] * s, f[1] + p[0] * s + p[1] * c];
};

/** 꼭짓점 v에서 반지름 r, 각 a0 → a1(수학 방향)인 부채꼴 */
function sector(v: Pt, r: number, a0: number, a1: number, n = 18): Pt[] {
  const out: Pt[] = [v];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([v[0] + r * Math.cos(a), v[1] + r * Math.sin(a)]);
  }
  return out;
}
/** 반원 호(부채꼴이 아니라 선) */
function arc(v: Pt, r: number, a0: number, a1: number, n = 24): Pt[] {
  return sector(v, r, a0, a1, n).slice(1);
}
const BASE = Math.atan2(3, 4); // 밑각 ∠A = ∠D
const ANG_A = sector(A, 1, 0, BASE);
const ANG_D = sector(D0, 1, Math.PI - BASE, Math.PI);
const STRAIGHT = arc(Cv, 0.62, 0, Math.PI);

const GREEN = C.geometry;
const PURPLE = C.algebra;
const GOLD = C.gold;
const soft = (c: string) => mix(C.surface, c, 0.24);
const ANGLE_FILL = mix(C.surface, GOLD, 0.45);

function Seg({ a, b, color = C.ink, width = 2.5 }: { a: Pt; b: Pt; color?: string; width?: number }) {
  const [x1, y1] = P(a);
  const [x2, y2] = P(b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} strokeLinecap="round" style={{ stroke: color, strokeWidth: width }} />;
}

export default function M2RhsGlue({ t }: AnimProps) {
  // 1. 같은 것 짚기: 빗변 5, 다른 한 변 3
  const g5 = pulse(t, 0.5, 0.9);
  const g3 = pulse(t, 1.6, 0.9);
  // 2. △DEF를 돌리며 밀어 붙인다
  const move = seg(t, 4.4, 7.6);
  const snap = pulse(t, 7.6, 0.6);
  // 3. 두 직각 → 평각
  const rightGlow = seg(t, 8.8, 9.2) * (1 - seg(t, 12.0, 12.3));
  const straight = seg(t, 9.4, 10.2) * (1 - seg(t, 12.0, 12.3));
  const baseLine = seg(t, 10.3, 11.1);
  // 4. 이등변삼각형 → 두 밑각
  const sides = seg(t, 12.4, 12.9) * (1 - seg(t, 15.5, 15.8));
  const angles = seg(t, 13.3, 13.9);
  // 5. 결론
  const result = seg(t, 15.9, 16.5);

  const f: Pt = [lerp(5, 0, move), 0];
  const phi = (Math.PI / 2) * (1 - move);
  const D = place(D0, f, phi);
  const E = place(E0, f, phi);
  const F = place(F0, f, phi);
  const at = (local: Pt): Pt => place(local, f, phi);

  const lab = (p: Pt) => P(p);
  const hypo = (glow: number) => ({ color: glow > 0 ? mix(C.ink, GOLD, glow) : C.ink, width: 2.5 + 2 * glow });
  const sideG = Math.max(g5, sides);

  return (
    <g strokeLinejoin="round">
      {/* △ABC(그대로) */}
      <polygon points={pts([A, B, Cv].map(P))} style={{ fill: soft(GREEN) }} />
      {/* △DEF(움직임) */}
      <polygon points={pts([D, E, F].map(P))} style={{ fill: soft(PURPLE) }} />

      {/* 두 밑각 */}
      <Fade show={angles}>
        <polygon points={pts(ANG_A.map(P))} style={{ fill: ANGLE_FILL, stroke: GOLD, strokeWidth: 2 }} />
        <polygon points={pts(ANG_D.map(P))} style={{ fill: ANGLE_FILL, stroke: GOLD, strokeWidth: 2 }} />
      </Fade>

      {/* 변 */}
      <Seg a={A} b={Cv} />
      <Seg a={Cv} b={B} {...hypo(g3)} />
      <Seg a={A} b={B} {...hypo(sideG)} />
      <Seg a={F} b={D} />
      <Seg a={E} b={F} {...hypo(g3)} />
      <Seg a={D} b={E} {...hypo(sideG)} />

      {/* 직각 표시 → 평각 */}
      <RightAngle at={P(Cv)} u={P(A)} v={P(B)} size={12} color={rightGlow > 0 ? mix(C.ink, GOLD, rightGlow) : C.ink} width={1.8 + rightGlow} />
      <RightAngle at={P(F)} u={P(E)} v={P(D)} size={12} color={rightGlow > 0 ? mix(C.ink, GOLD, rightGlow) : C.ink} width={1.8 + rightGlow} />
      <Fade show={straight}>
        <polyline points={pts(STRAIGHT.map(P))} fill="none" strokeLinecap="round" style={{ stroke: GOLD, strokeWidth: 2.5 }} />
      </Fade>
      {/* 한 직선이 된 밑변 */}
      <Fade show={baseLine * (1 - 0.6 * seg(t, 12.0, 12.4))}>
        <line x1={P(A)[0]} y1={P(A)[1]} x2={lerp(P(A)[0], P(D0)[0], baseLine)} y2={P(D0)[1]} strokeLinecap="round" style={{ stroke: GOLD, strokeWidth: 4 }} />
      </Fade>

      {/* 꼭짓점 */}
      {[A, B, Cv].map((p, i) => (
        <Dot key={`v${i}`} at={P(p)} r={4.5} />
      ))}
      {[D, E, F].map((p, i) => (
        <Dot key={`w${i}`} at={P(p)} r={4.5 + 2.5 * snap} />
      ))}

      {/* 변의 길이 */}
      <Label x={lab([-2.27, 1.86])[0]} y={lab([-2.27, 1.86])[1]} size={20 + 4 * g5}>
        5
      </Label>
      <Label x={lab([-0.36, 1.75])[0]} y={lab([-0.36, 1.75])[1]} size={20 + 4 * g3}>
        3
      </Label>
      <Label x={lab(at([2.27, 1.86]))[0]} y={lab(at([2.27, 1.86]))[1]} size={20 + 4 * g5}>
        5
      </Label>
      <Label x={lab(at([0.36, 1.75]))[0]} y={lab(at([0.36, 1.75]))[1]} size={20 + 4 * g3}>
        3
      </Label>

      {/* 이름 */}
      <Label x={lab([-4.4, 0])[0]} y={lab([-4.4, 0])[1]} size={20}>
        A
      </Label>
      <Label x={lab([-0.3, 3.42])[0]} y={lab([-0.3, 3.42])[1]} size={20}>
        B
      </Label>
      <Label x={lab([-0.32, -0.42])[0]} y={lab([-0.32, -0.42])[1]} size={20}>
        C
      </Label>
      <Label x={lab(at([4.4, 0]))[0]} y={lab(at([4.4, 0]))[1]} size={20} color={PURPLE}>
        D
      </Label>
      <Label x={lab(at([0.3, 3.42]))[0]} y={lab(at([0.3, 3.42]))[1]} size={20} color={PURPLE}>
        E
      </Label>
      <Label x={lab(at([0.32, -0.42]))[0]} y={lab(at([0.32, -0.42]))[1]} size={20} color={PURPLE}>
        F
      </Label>

      {/* 결론 */}
      <Fade show={result}>
        <Panel x={262} y={30} w={200} h={56} />
        <MathLabel tex="\triangle ABC \equiv \triangle DEF" x={362} y={58} size={24} />
      </Fade>
    </g>
  );
}
