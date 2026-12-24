/**
 * 고1 직선 — 도전 과제의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * - mode "collinear": 직선의 방정식 "한 직선 위의 세 점"(boss-collinear). A(1, 2), B(3, 6), C(k, −4)를 지나는 직선.
 *   k를 재서 읽지 못하게 좌표축과 모눈은 그리지 않는다(점의 자리는 문제의 좌표 그대로다).
 * - mode "bisector": 평행과 수직 "수직이등분선"(boss-bisector). A(1, 2), B(5, 4)와 선분 AB의 수직이등분선, y축과 만나는 곳에 물음표.
 *   높이를 재서 읽지 못하게 x축과 원점은 그리지 않는다. 풀이에서 구하는 중점의 좌표와 기울기도 적지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Line, MathLabel, RightAngle, coordWindow, dist, mid, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "좌표가 주어진 점들과 그 점들로 정해지는 직선을 그린 문제 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 290],
};

const GIVEN = C.geometry; // 주어진 조건(같은 길이 표시)
const ASK = C.brand; // 묻는 것

/* ───── 한 직선 위의 세 점: y = 2x ───── */

const LW = coordWindow({ x: [-3, 4], y: [-5.6, 7.4], box: [6, 6, 348, 278], equal: true });
const COLLINEAR = { a: LW.P(1, 2), b: LW.P(3, 6), c: LW.P(-2, -4), from: LW.P(-2.7, -5.4), to: LW.P(3.6, 7.2) };

function Collinear() {
  const { a, b, c, from, to } = COLLINEAR;
  return (
    <g strokeLinecap="round">
      <Line from={from} to={to} color={C.ink} width={2.5} />
      <Dot at={a} r={5} />
      <Dot at={b} r={5} />
      <Dot at={c} r={5.5} color={ASK} />
      <MathLabel tex="\text{A}(1, 2)" x={a[0] + 14} y={a[1] + 6} size={21} anchor="start" valign="middle" />
      <MathLabel tex="\text{B}(3, 6)" x={b[0] + 14} y={b[1] + 6} size={21} anchor="start" valign="middle" />
      <MathLabel tex="\text{C}(k, -4)" x={c[0] + 14} y={c[1] + 6} size={21} anchor="start" valign="middle" color={ASK} />
    </g>
  );
}

/* ───── 수직이등분선: 중점 (3, 3)을 지나고 AB(가로 4, 세로 2)에 수직 → 가로 −1마다 위로 2 ───── */

const BW = coordWindow({ x: [-1, 7], y: [0.9, 9.9], box: [6, 12, 348, 272], equal: true });
const onBisector = (x: number): Pt => BW.P(x, 3 - 2 * (x - 3));
const BIS = { a: BW.P(1, 2), b: BW.P(5, 4), m: BW.P(3, 3), y: onBisector(0), from: onBisector(-0.3), to: onBisector(3.9) };

/** 선분 pq 한가운데의 같은 길이 표시(짧은 금) */
function Tick({ p, q }: { p: Pt; q: Pt }) {
  const c = mid(p, q);
  const d = dist(p, q);
  const n: Pt = [(-(q[1] - p[1]) / d) * 7, ((q[0] - p[0]) / d) * 7];
  return <Line from={[c[0] - n[0], c[1] - n[1]]} to={[c[0] + n[0], c[1] + n[1]]} color={GIVEN} width={3} />;
}

function Bisector() {
  const { a, b, m, y, from, to } = BIS;
  return (
    <g strokeLinecap="round">
      <Arrow from={[BW.X(0), BW.bottom]} to={[BW.X(0), BW.top - 8]} color={C.inkSoft} width={2} headSize={10} />
      <MathLabel tex="y" x={BW.X(0) - 12} y={BW.top - 2} size={22} anchor="end" valign="top" color={C.inkSoft} />
      <Line from={from} to={to} color={ASK} width={2.8} />
      <Line from={a} to={b} color={C.ink} width={2.5} />
      <RightAngle at={m} u={b} v={from} size={12} color={GIVEN} width={2.2} />
      <Tick p={a} q={m} />
      <Tick p={m} q={b} />
      <Dot at={a} r={5} />
      <Dot at={b} r={5} />
      <Dot at={y} r={5.5} color={ASK} />
      <MathLabel tex="\text{A}(1, 2)" x={a[0] - 2} y={a[1] + 20} size={21} anchor="start" valign="middle" />
      <MathLabel tex="\text{B}(5, 4)" x={b[0] + 12} y={b[1] - 2} size={21} anchor="start" valign="middle" />
      <MathLabel tex="?" x={y[0] + 20} y={y[1] - 4} size={26} valign="middle" color={ASK} />
    </g>
  );
}

export default function H1FigLinePoints({ params }: AnimProps<{ mode?: "collinear" | "bisector" }>) {
  return params?.mode === "bisector" ? <Bisector /> : <Collinear />;
}
