/**
 * 고1 선분의 내분점 — 도전 과제 "거꾸로 찾기"(boss-reverse)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 선분 AB 위에 AP : PB = m : n인 점 P. A와 P의 좌표, 비는 문제가 준 것(초록)이고 끝점 B의 좌표를 묻는다(값은 적지 않는다).
 * 세 점은 A와 P의 좌표에서 계산한 실제 방향과 비로 놓는다. 좌표축·모눈은 그리지 않는다(읽으면 답이 보인다).
 * params: { a, p, m, n } — 없거나 이상하면 A(−2, 3), P(2, 1), 2 : 1.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Line, MathLabel, lerp, num, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "선분 AB 위의 점 P. A와 P의 좌표와 두 부분의 비가 주어지고 끝점 B의 좌표를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 210],
};

const GIVEN = C.geometry;
const ASK = C.brand;
const LEN = 252; // 선분 AB의 길이(px)
const MID: Pt = [184, 104]; // 선분 AB의 가운데

const isPt = (v: unknown): v is Pt => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n));
const pos = (v: unknown): v is number => typeof v === "number" && v >= 1 && v <= 9;

export default function H1FigSectionRatio({ params }: AnimProps<{ a?: Pt; p?: Pt; m?: number; n?: number }>) {
  const q = params;
  const ok = q && isPt(q.a) && isPt(q.p) && pos(q.m) && pos(q.n) && q.p[0] > q.a[0];
  const a: Pt = ok ? q.a! : [-2, 3];
  const p: Pt = ok ? q.p! : [2, 1];
  const m = ok ? q.m! : 2;
  const n = ok ? q.n! : 1;
  const d = Math.hypot(p[0] - a[0], p[1] - a[1]);
  const u: Pt = [(p[0] - a[0]) / d, -(p[1] - a[1]) / d]; // 화면 방향(y는 아래로)
  const up: Pt = [u[1], -u[0]]; // 선분에 수직인 위쪽
  const A: Pt = [MID[0] - (u[0] * LEN) / 2, MID[1] - (u[1] * LEN) / 2];
  const B: Pt = [MID[0] + (u[0] * LEN) / 2, MID[1] + (u[1] * LEN) / 2];
  const P: Pt = [lerp(A[0], B[0], m / (m + n)), lerp(A[1], B[1], m / (m + n))];
  const off = (s: Pt, k: number): Pt => [s[0] + up[0] * k, s[1] + up[1] * k];

  const below = -(34 * Math.abs(u[1]) + 9 * Math.abs(u[0]) + 8); // 이름(가로 68, 세로 18쯤)이 선분에 닿지 않는 거리

  /** 비를 적는 굽은 선(선분 위쪽) */
  const arc = (from: Pt, to: Pt, v: number) => {
    const w = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const top = off([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], 10 + 0.12 * w + 18);
    return (
      <g>
        <Arrow from={off(from, 10)} to={off(to, 10)} color={GIVEN} width={2.2} head="none" bend={-0.24} />
        <MathLabel tex={String(v)} x={top[0]} y={top[1]} size={22} valign="middle" color={GIVEN} />
      </g>
    );
  };

  return (
    <g strokeLinecap="round">
      {arc(A, P, m)}
      {arc(P, B, n)}
      <Line from={A} to={B} color={C.ink} width={3} />
      <Dot at={A} r={5.5} />
      <Dot at={P} r={5.5} />
      <Dot at={B} r={6} color={ASK} />
      <MathLabel tex={`\\text{A}(${num(a[0])}, ${num(a[1])})`} x={off(A, below)[0]} y={off(A, below)[1]} size={20} valign="middle" />
      <MathLabel tex={`\\text{P}(${num(p[0])}, ${num(p[1])})`} x={off(P, below)[0]} y={off(P, below)[1]} size={20} valign="middle" />
      <MathLabel tex="\text{B}(p, q)" x={off(B, below)[0]} y={off(B, below)[1]} size={20} valign="middle" color={ASK} />
    </g>
  );
}
