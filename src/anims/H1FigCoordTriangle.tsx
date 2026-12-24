/**
 * 고1 점과 직선 사이의 거리 — 도전 과제 "좌표로 삼각형 넓이"(boss-area)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 좌표평면 위의 세 점 A, B, C와 삼각형 ABC. 문제가 준 것은 세 점의 좌표뿐이고, 넓이를 묻는다(물음표 — 값은 적지 않는다).
 * 눈금과 모눈은 그리지 않는다(칸을 세지 않고 식으로 구하게). 풀이에서 쓰는 밑변의 길이와 높이(수선)도 그리지 않는다.
 * params: { a, b, c }(각각 [x, y]) — 없거나 이상하면 A(0, 3), B(4, 0), C(5, 4).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, MathLabel, alpha, coordWindow, num, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "좌표평면 위의 세 점 A, B, C를 이은 삼각형. 넓이를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 280],
};

const W = coordWindow({ x: [-1.8, 6.4], y: [-0.95, 4.9], box: [8, 8, 344, 264], equal: true });

const inside = (v: unknown): v is Pt => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n)) && v[0] >= W.x[0] && v[0] <= W.x[1] && v[1] >= W.y[0] && v[1] <= W.y[1];

export default function H1FigCoordTriangle({ params }: AnimProps<{ a?: Pt; b?: Pt; c?: Pt }>) {
  const ok = params && inside(params.a) && inside(params.b) && inside(params.c);
  const V: Pt[] = ok ? [params.a!, params.b!, params.c!] : [[0, 3], [4, 0], [5, 4]];
  const S = V.map(([x, y]) => W.P(x, y));
  const g: Pt = [(S[0][0] + S[1][0] + S[2][0]) / 3, (S[0][1] + S[1][1] + S[2][1]) / 3];
  return (
    <g strokeLinejoin="round">
      <Axes win={W} xLabel="x" yLabel="y" origin />
      <polygon points={pts(S)} style={{ fill: alpha(C.brand, 0.16), stroke: C.geometry, strokeWidth: 3 }} />
      <MathLabel tex="?" x={g[0]} y={g[1]} size={28} valign="middle" color={C.brand} halo={false} />
      {S.map((p, i) => {
        const tex = `\\text{${"ABC"[i]}}(${num(V[i][0])}, ${num(V[i][1])})`;
        // 이름은 삼각형 바깥쪽에: 왼쪽 꼭짓점은 왼쪽, 아래 꼭짓점은 아래, 위 꼭짓점은 위
        const at: Pt = i === 0 ? [p[0] - 10, p[1]] : i === 1 ? [p[0], p[1] + 19] : [p[0], p[1] - 18];
        return (
          <g key={i}>
            <Dot at={p} r={5} />
            <MathLabel tex={tex} x={at[0]} y={at[1]} size={20} anchor={i === 0 ? "end" : "middle"} valign="middle" />
          </g>
        );
      })}
    </g>
  );
}
