/**
 * 고3 포물선 — 도전 과제 "핀을 거쳐 가는 가장 짧은 길"(shortest-trip)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 포물선 y² = 4x, 초점 F(1, 0), 안쪽의 점 A(3, 1), 곡선 위를 움직이는 점 P를 이은 두 선분 PA, PF.
 * P는 답이 되는 자리(1/4, 1)가 아닌 (2.25, 3)에 놓았다. 풀이에서 긋는 준선과 준선까지의 줄은 그리지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { Axes, C, Dot, Line, MathLabel, coordWindow, pathOf } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "포물선 위의 점 P를 초점 F와 안쪽의 점 A(3, 1)에 이은 두 선분. 두 선분의 길이의 합이 가장 작을 때를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 250],
};

const ASK = C.brand; // 묻는 두 선분
const W = coordWindow({ x: [-1.6, 6], y: [-2.6, 3.9], box: [28, 14, 304, 226], equal: true });
const F = W.P(1, 0);
const A = W.P(3, 1);
const PY = 3;
const P = W.P((PY * PY) / 4, PY);
/** 포물선 x = y²/4 */
const CURVE = pathOf(
  Array.from({ length: 101 }, (_, i) => {
    const y = -2.6 + (6.4 * i) / 100;
    return W.P((y * y) / 4, y);
  }),
);

export default function H3FigParabolaTwoStrings() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Axes win={W} color={C.inkFaint} width={1.6} xLabel="x" yLabel="y" />
      <path d={CURVE} fill="none" style={{ stroke: C.inkSoft, strokeWidth: 2.5 }} />
      <Line from={P} to={A} color={ASK} width={3} />
      <Line from={P} to={F} color={ASK} width={3} />
      <Dot at={F} r={4.5} />
      <Dot at={A} r={4.5} />
      <Dot at={P} r={5.5} color={ASK} />
      <MathLabel tex="F" x={F[0]} y={F[1] + 18} size={21} valign="middle" />
      <MathLabel tex="A(3, 1)" x={A[0] + 12} y={A[1] + 2} size={20} anchor="start" valign="middle" />
      <MathLabel tex="P" x={P[0] - 8} y={P[1] - 18} size={21} valign="middle" color={ASK} />
    </g>
  );
}
