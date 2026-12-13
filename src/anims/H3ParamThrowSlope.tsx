/**
 * 고3 매개변수로 나타낸 함수의 미분 — 기울기 = 세로 빠르기 ÷ 가로 빠르기(rise-over-run).
 * 도입의 공: x = 3t, y = 4t − t²(위젯 H3DiffMethodCurveWalker의 "throw"와 같은 식).
 * 1초마다 찍으면 가로로는 3씩, 세로로는 3, 1, −1, −3씩. 어느 순간 가로 빠르기 dx/dt = 3(주황),
 * 세로 빠르기 dy/dt = 4 − 2t(보라)를 이으면 파란 화살표 = 접선 방향, 기울기 = 세로 ÷ 가로.
 * 멈춰 보는 순간: t = 0.5(기울기 1) → 꼭대기 t = 2(0) → t = 3.5(−1). 가로·세로 축척이 같다.
 * 뒤 문제(타원 t = π/4에서 −2/3)의 값은 쓰지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, clamp01, Label, Line, MathLabel, Panel, alpha, coordWindow, ease, lerp, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, arrows: 3.5, slope: 8, rise: 12.5, insight: 17, end: 21.5 };

export const meta: AnimMeta = {
  title: "던진 공의 진행 방향 — 가로 빠르기와 세로 빠르기를 이은 화살표의 기울기가 dy/dx",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "던진 공의 자리를 1초마다 찍었어요. 가로로는 $3$씩 꾸준히, 세로로는 $3$, $1$, $-1$, $-3$씩 바뀌어요." },
    { at: T.arrows, caption: "$t = 0.5$에서 가로 빠르기는 $3$, 세로 빠르기는 $3$이에요. 둘을 이은 파란 화살표가 공이 가는 방향이에요." },
    { at: T.slope, caption: "파란 화살표는 곡선에 딱 붙는 접선 방향이에요. 그 기울기는 세로 ÷ 가로라서 $\\frac{3}{3} = 1$이에요." },
    { at: T.rise, caption: "공이 오르면 가로 빠르기는 그대로, 세로 빠르기만 줄어요. 꼭대기에서는 세로가 $0$이라 기울기도 $0$이에요." },
    { at: T.insight, caption: "내려올 때는 세로 빠르기가 음수예요. 가로 빠르기가 $0$이 아니면 언제나 $\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}$예요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [-0.6, 13.2], y: [-0.9, 5.4], box: [20, 12, 440, 200], equal: true });
const X = (t: number) => 3 * t;
const Y = (t: number) => 4 * t - t * t;
const K = 0.5; // 빠르기 1 → 화살표 0.5(수학 단위)

const STROBE = [0, 1, 2, 3, 4];

export default function H3ParamThrowSlope({ t }: AnimProps) {
  const stairs = seg(t, 0.6, 2.8, ease.linear);
  const stairsOut = 1 - seg(t, 3.6, 4.0);
  const ballIn = seg(t, 3.7, 4.1);
  const orangeIn = seg(t, 4.3, 5.0);
  const purpleIn = seg(t, 5.3, 6.0);
  const blueIn = seg(t, 6.3, 7.0);
  const tangentIn = seg(t, 8.3, 9.0);
  const formulaIn = seg(t, 9.6, 10.2);

  // 공의 시각: 0.5 → 2(꼭대기) → 3.5
  const tb = t < 13 ? 0.5 : t < 17.3 ? lerp(0.5, 2, seg(t, 13, 16)) : lerp(2, 3.5, seg(t, 17.3, 19.6));
  const P: Pt = W.P(X(tb), Y(tb));
  const vx = 3;
  const vy = 4 - 2 * tb;
  const A: Pt = W.P(X(tb) + K * vx, Y(tb)); // 주황 끝
  const B: Pt = W.P(X(tb) + K * vx, Y(tb) + K * vy); // 파란 끝
  const len = Math.hypot(vx, vy);
  const tan = (s: number): Pt => W.P(X(tb) + (s * vx) / len, Y(tb) + (s * vy) / len);

  // 멈춰 보는 순간(값을 보인다)
  const atStart = 1 - seg(t, 12.8, 13.1);
  const atTop = seg(t, 15.9, 16.2) * (1 - seg(t, 17.2, 17.5));
  const atEnd = seg(t, 19.5, 19.8);
  const insight = seg(t, 19.9, 20.4);

  const tText = Number(tb.toFixed(1)).toString();

  return (
    <g>
      {/* 땅과 공이 지나간 길 */}
      <line x1={W.left} x2={W.right} y1={W.Y(0)} y2={W.Y(0)} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      <path
        d={Array.from({ length: 81 }, (_, i) => {
          const s = (4 * i) / 80;
          const [px, py] = W.P(X(s), Y(s));
          return `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
        }).join("")}
        fill="none"
        style={{ stroke: C.geometry, strokeWidth: 3 }}
      />
      <MathLabel tex="x = 3t,\ y = 4t - t^2" x={W.X(6)} y={W.Y(0) + 22} size={20} color={C.geometry} />

      {/* 1초마다 찍은 자리와 계단 */}
      {STROBE.map((s) => (
        <circle key={s} cx={W.X(X(s))} cy={W.Y(Y(s))} r={5} style={{ fill: alpha(C.ink, 0.35 + 0.5 * (1 - ballIn)) }} />
      ))}
      <Fade show={stairsOut}>
        {[0, 1, 2, 3].map((i) => {
          const show = seg(stairs * 4, i, i + 1);
          const p0 = W.P(X(i), Y(i));
          const p1 = W.P(X(i + 1), Y(i));
          const p2 = W.P(X(i + 1), Y(i + 1));
          const dy = Y(i + 1) - Y(i);
          return (
            <Fade key={i} show={show}>
              <Line from={p0} to={p1} color={C.number} width={3.5} />
              <Line from={p1} to={p2} color={C.algebra} width={3.5} />
              <MathLabel tex="3" x={(p0[0] + p1[0]) / 2} y={p0[1] + (i === 2 ? -16 : 16)} size={20} color={C.number} />
              <MathLabel tex={`${dy}`} x={p1[0] + 7} y={(p1[1] + p2[1]) / 2} size={20} anchor="start" color={C.algebra} />
            </Fade>
          );
        })}
      </Fade>

      {/* 접선 */}
      <Fade show={tangentIn}>
        <Line from={tan(-2.6)} to={tan(2.6)} color={C.function} width={2.5} dashed />
      </Fade>

      {/* 빠르기 화살표: 주황(가로) → 보라(세로) → 파랑(이은 것) */}
      <Fade show={ballIn}>
        {orangeIn > 0 && <Arrow from={P} to={[lerp(P[0], A[0], orangeIn), A[1]]} color={C.number} width={4} />}
        {purpleIn > 0 && Math.abs(vy) > 0.15 && <Arrow from={A} to={[A[0], lerp(A[1], B[1], purpleIn)]} color={C.algebra} width={4} />}
        {blueIn > 0 && <Arrow from={P} to={B} color={C.function} width={4.5} progress={blueIn} />}
        <circle cx={P[0]} cy={P[1]} r={8} style={{ fill: C.surface, stroke: C.ink, strokeWidth: 3 }} />
        <MathLabel tex={`t = ${tText}`} x={P[0] - 12} y={P[1] - 18 + 40 * clamp01((tb - 2) / 0.3)} size={20} anchor="end" />
      </Fade>
      <Fade show={orangeIn * atStart}>
        <MathLabel tex="3" x={(P[0] + A[0]) / 2} y={P[1] + 18} size={20} color={C.number} />
      </Fade>
      <Fade show={purpleIn * atStart}>
        <MathLabel tex="3" x={A[0] + 8} y={(A[1] + B[1]) / 2} size={20} anchor="start" color={C.algebra} />
      </Fade>
      <Fade show={atEnd}>
        <MathLabel tex="3" x={(P[0] + A[0]) / 2} y={P[1] - 16} size={20} color={C.number} />
        <MathLabel tex="-3" x={A[0] + 8} y={(A[1] + B[1]) / 2} size={20} anchor="start" color={C.algebra} />
      </Fade>
      <Fade show={atTop}>
        <circle cx={P[0]} cy={P[1]} r={15} style={{ fill: "none", stroke: C.algebra, strokeWidth: 3 }} />
        <Label x={P[0] + 22} y={P[1] - 30} size={18} anchor="start" color={C.algebra} halo>
          꼭대기: 세로 빠르기 0
        </Label>
      </Fade>

      {/* 아래 판: 빠르기와 기울기 */}
      <Fade show={orangeIn}>
        <Panel x={30} y={228} w={420} h={66} />
      </Fade>
      <Fade show={orangeIn * (1 - formulaIn)}>
        <MathLabel tex="\frac{dx}{dt} = 3" x={140} y={261} size={22} color={C.number} />
      </Fade>
      <Fade show={purpleIn * (1 - formulaIn)}>
        <MathLabel tex="\frac{dy}{dt} = 4 - 2t" x={320} y={261} size={22} color={C.algebra} />
      </Fade>
      <Fade show={formulaIn}>
        <MathLabel tex="\frac{dy}{dx} = \frac{dy/dt}{dx/dt}" x={246} y={261} size={22} anchor="end" />
      </Fade>
      <Fade show={formulaIn * atStart}>
        <MathLabel tex="= \frac{3}{3} = 1" x={252} y={261} size={22} anchor="start" />
      </Fade>
      <Fade show={atTop}>
        <MathLabel tex="= \frac{0}{3} = 0" x={252} y={261} size={22} anchor="start" />
      </Fade>
      <Fade show={atEnd}>
        <MathLabel tex="= \frac{-3}{3} = -1" x={252} y={261} size={22} anchor="start" />
      </Fade>
      <Fade show={insight}>
        <rect x={30} y={228} width={420} height={66} rx={12} style={{ fill: "none", stroke: C.brand, strokeWidth: 3 }} />
      </Fade>
    </g>
  );
}
