/**
 * 고3 타원·쌍곡선 — 도전 과제 "직각으로 벌린 두 줄"(right-angle-area)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 두 초점 F(c, 0), F′(−c, 0)과 곡선 위의 점 P. ∠FPF′ = 90°가 주어지고 삼각형 PFF′의 넓이를 묻는다(물음표 — 값은 적지 않는다).
 * P는 원 x² + y² = c²(지름 FF′의 원)과 곡선이 만나는 점이라 직각이 꼭 맞다. 타원·쌍곡선 모두 y = b²/c, x² = c² − y².
 * 풀이에서 구하는 두 줄의 합·차와 FF′의 길이는 적지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, MathLabel, RightAngle, alpha, coordWindow, pathOf, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "이차곡선의 두 초점 F, F′과 곡선 위의 점 P를 이은 직각삼각형. 삼각형의 넓이를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 246],
};

const GIVEN = C.geometry; // 주어진 직각
const ASK = C.brand; // 묻는 넓이

type Params = { curve?: "ellipse" | "hyperbola"; a2?: number; b2?: number };
const good = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;

export default function H3FigFocalRightTriangle({ params }: AnimProps<Params>) {
  const hyper = params?.curve === "hyperbola";
  // 값이 없거나 직각이 되는 점이 없는 값이면 기본 곡선으로
  let a2 = good(params?.a2) ? params.a2 : 0;
  let b2 = good(params?.b2) ? params.b2 : 0;
  const ok = a2 > 0 && b2 > 0 && (hyper || a2 >= 2 * b2);
  if (!ok) [a2, b2] = hyper ? [9, 16] : [25, 9];
  const a = Math.sqrt(a2);
  const b = Math.sqrt(b2);
  const c = Math.sqrt(hyper ? a2 + b2 : a2 - b2);
  const y = b2 / c;
  const x = Math.sqrt(Math.max(0, c * c - y * y));

  const half = hyper ? c * 1.36 : a * 1.12;
  const W = coordWindow({ x: [-half, half], y: [-half * 0.62, half * 0.62], box: [10, 14, 332, 224], equal: true });
  const F = W.P(c, 0);
  const F2 = W.P(-c, 0);
  const P = W.P(x, y);

  const curves: Pt[][] = hyper
    ? ([1, -1] as const).map((side) => {
        const top = half * 0.58;
        return Array.from({ length: 81 }, (_, i) => {
          const v = -top + (2 * top * i) / 80;
          return W.P(side * a * Math.sqrt(1 + (v * v) / b2), v);
        });
      })
    : [Array.from({ length: 121 }, (_, i) => W.P(a * Math.cos((Math.PI * i) / 60), b * Math.sin((Math.PI * i) / 60)))];

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Axes win={W} color={C.inkFaint} width={1.6} xLabel="x" yLabel="y" />
      <polygon points={pts([P, F2, F])} style={{ fill: alpha(ASK, 0.14), stroke: "none" }} />
      {curves.map((p, i) => (
        <path key={i} d={pathOf(p)} fill="none" style={{ stroke: C.inkSoft, strokeWidth: 2.5 }} />
      ))}
      <polygon points={pts([P, F2, F])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      <RightAngle at={P} u={F} v={F2} size={14} color={GIVEN} width={2.4} />
      {[F, F2, P].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <MathLabel tex="?" x={(P[0] + F[0] + F2[0]) / 3} y={(P[1] + F[1] + F2[1]) / 3 + 2} size={26} valign="middle" color={ASK} />
      <MathLabel tex="F" x={F[0]} y={F[1] + 18} size={21} valign="middle" />
      <MathLabel tex="F'" x={F2[0]} y={F2[1] + 18} size={21} valign="middle" />
      <MathLabel tex="P" x={P[0] + (hyper ? -12 : 9)} y={P[1] - 17} size={21} valign="middle" />
    </g>
  );
}
