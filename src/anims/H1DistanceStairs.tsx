/**
 * 고1 두 점 사이의 거리 — 그림에 이름 붙이기(formula).
 * A(1, 1)에서 B(5, 4)까지의 계단: 주황 가로를 x축으로 내려 읽으면 5 − 1 = 4칸, 보라 세로를 y축으로 옮겨 읽으면
 * 4 − 1 = 3칸. 초록 빗변(거리)은 피타고라스 정리로 √(4² + 3²) = 5. 칸 수가 늘 "좌표의 차"라서 좌표에
 * 이름(x₁, y₁, x₂, y₂)을 붙이면 거리 공식이 된다.
 * 좌표는 수학 좌표로 적고 coordWindow(equal)로 옮긴다 — 가로·세로 1칸이 같은 길이다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Fade, Grid, Label, Line, MathLabel, Panel, RightAngle, coordWindow, lerp, pulse, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { stairs: 0, xRead: 3.6, yRead: 7.6, hyp: 11.6, name: 15.2, end: 19 };

export const meta: AnimMeta = {
  title: "계단의 가로·세로 칸 수를 축에서 좌표의 차로 읽으면 두 점 사이의 거리 공식이 돼요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.stairs, caption: "A$(1, 1)$에서 B$(5, 4)$까지 주황 가로, 보라 세로로 계단을 그려요." },
    { at: T.xRead, caption: "주황 가로를 $x$축으로 내려요. $1$부터 $5$까지, $5 - 1 = 4$칸이에요." },
    { at: T.yRead, caption: "보라 세로를 $y$축으로 옮겨요. $1$부터 $4$까지, $4 - 1 = 3$칸이에요." },
    { at: T.hyp, caption: "초록 빗변이 두 점 사이의 거리예요. 피타고라스 정리로 $\\sqrt{4^2 + 3^2} = 5$예요." },
    { at: T.name, caption: "좌표에 이름을 붙여도 칸 수는 늘 좌표의 차예요. 그대로 거리 공식이 돼요." },
  ],
  still: T.end,
};

/* ───── 좌표(수학 좌표, 1 = 한 칸) ───── */

const W = coordWindow({ x: [-0.6, 5.8], y: [-0.8, 4.7], box: [16, 20, 256, 220], equal: true });
const A = W.P(1, 1);
const K = W.P(5, 1); // 계단의 꺾이는 곳(직각)
const B = W.P(5, 4);
const DROP = W.uy; // 주황 가로를 x축까지 내리는 거리(1칸)
const SHIFT = 5 * W.ux; // 보라 세로를 y축까지 옮기는 거리(5칸)
/** 빗변 길이 글자: 빗변 가운데 (3, 2.5)에서 빗변에 수직으로 왼쪽 위 0.45칸 */
const HYP_LABEL = W.P(3 - 0.45 * 0.6, 2.5 + 0.45 * 0.8);

/* ───── 오른쪽 칸 ───── */

const COL_TAG = 294; // 가로·세로·거리 이름표
const COL_EQ = 342; // 식(왼쪽 끝)
const ROW = { a: 36, b: 70, w: 122, h: 164, d: 212 };

const ORANGE = C.number;
const PURPLE = C.algebra;
const GREEN = C.geometry;

/** 숫자 → 기호로 바뀌는 식 한 줄 */
function Swap({ from, to, x, y, p, color, anchor = "start" }: { from: string; to: string; x: number; y: number; p: number; color: string; anchor?: "start" | "middle" }) {
  return (
    <>
      <Fade show={1 - p}>
        <MathLabel tex={from} x={x} y={y} size={22} anchor={anchor} color={color} />
      </Fade>
      <Fade show={p}>
        <MathLabel tex={to} x={x} y={y} size={22} anchor={anchor} color={color} />
      </Fade>
    </>
  );
}

export default function H1DistanceStairs({ t }: AnimProps) {
  // 1. 계단과 빗변
  const run = seg(t, 0.4, 1.2);
  const rise = seg(t, 1.3, 2.0);
  const square = seg(t, 2.0, 2.3);
  const hyp = seg(t, 2.4, 3.2);
  // 2. 가로를 x축으로
  const drops = seg(t, 3.9, 4.4);
  const down = seg(t, 4.5, 5.6);
  const xTicks = seg(t, 5.6, 5.9);
  const row1 = seg(t, 6.0, 6.5);
  // 3. 세로를 y축으로
  const guides = seg(t, 7.9, 8.4);
  const left = seg(t, 8.5, 9.9);
  const yTicks = seg(t, 9.9, 10.2);
  const row2 = seg(t, 10.2, 10.7);
  // 4. 빗변 = 거리
  const glow = pulse(t, 11.9, 0.9);
  const five = seg(t, 12.2, 12.6);
  const row3 = seg(t, 12.8, 13.3);
  // 5. 이름 붙이기
  const names = seg(t, 15.5, 16.0);
  const legs = seg(t, 16.0, 16.5);
  const formula = seg(t, 16.8, 17.3);

  const dy = lerp(0, DROP, down);
  const dx = lerp(0, SHIFT, left);

  return (
    <g>
      <Grid win={W} />
      <Axes win={W} xLabel="x" yLabel="y" origin xTicks={[1, 2, 3, 4, 5]} yTicks={[1, 2, 3, 4]} />

      {/* 축으로 내리는 길(점선) */}
      <Line from={A} to={W.P(1, 0)} color={C.inkFaint} width={1.5} dashed progress={drops} />
      <Line from={K} to={W.P(5, 0)} color={C.inkFaint} width={1.5} dashed progress={drops} />
      <Line from={K} to={W.P(0, 1)} color={C.inkFaint} width={1.5} dashed progress={guides} />
      <Line from={B} to={W.P(0, 4)} color={C.inkFaint} width={1.5} dashed progress={guides} />

      {/* 계단: 주황 가로, 보라 세로 */}
      <Line from={A} to={K} color={ORANGE} width={3} progress={run} />
      <Line from={K} to={B} color={PURPLE} width={3} progress={rise} />
      <Fade show={square}>
        <RightAngle at={K} u={A} v={B} size={12} color={C.inkSoft} />
      </Fade>

      {/* 축 위로 옮긴 가로·세로(그림자처럼 그대로 내려앉는다) */}
      <Fade show={drops}>
        <Line from={[A[0], A[1] + dy]} to={[K[0], K[1] + dy]} color={ORANGE} width={5} />
      </Fade>
      <Fade show={guides}>
        <Line from={[K[0] - dx, K[1]]} to={[B[0] - dx, B[1]]} color={PURPLE} width={5} />
      </Fade>

      {/* 빗변(거리) */}
      <Line from={A} to={B} color={GREEN} width={3 + 2.5 * glow} progress={hyp} />
      <Fade show={five}>
        <MathLabel tex="5" x={HYP_LABEL[0]} y={HYP_LABEL[1]} size={22} color={GREEN} valign="middle" />
      </Fade>

      {/* 읽은 눈금 */}
      <Fade show={xTicks}>
        {[1, 5].map((v) => (
          <Label key={v} x={W.X(v)} y={W.Y(0) + 8} size={18} valign="top" color={ORANGE} weight="bold">
            {v}
          </Label>
        ))}
      </Fade>
      <Fade show={yTicks}>
        {[1, 4].map((v) => (
          <Label key={v} x={W.X(0) - 9} y={W.Y(v)} size={18} anchor="end" color={PURPLE} weight="bold">
            {v}
          </Label>
        ))}
      </Fade>

      {/* 두 점 */}
      <Dot at={A} r={5.5} color={C.ink} />
      <Dot at={B} r={5.5} color={C.ink} />
      <Label x={A[0] - 10} y={A[1] + 16} size={20} anchor="end" weight="bold">
        A
      </Label>
      <Label x={B[0] + 12} y={B[1] - 8} size={20} anchor="start" weight="bold">
        B
      </Label>

      {/* 오른쪽: 좌표 → 칸 수 → 거리 */}
      <Swap from="\text{A}(1, 1)" to="\text{A}(x_1, y_1)" x={380} y={ROW.a} p={names} color={C.ink} anchor="middle" />
      <Swap from="\text{B}(5, 4)" to="\text{B}(x_2, y_2)" x={380} y={ROW.b} p={names} color={C.ink} anchor="middle" />

      <Fade show={row1}>
        <Label x={COL_TAG} y={ROW.w} size={20} anchor="start" color={ORANGE} weight="bold">
          가로
        </Label>
        <Swap from="5 - 1 = 4" to="x_2 - x_1" x={COL_EQ} y={ROW.w} p={legs} color={ORANGE} />
      </Fade>
      <Fade show={row2}>
        <Label x={COL_TAG} y={ROW.h} size={20} anchor="start" color={PURPLE} weight="bold">
          세로
        </Label>
        <Swap from="4 - 1 = 3" to="y_2 - y_1" x={COL_EQ} y={ROW.h} p={legs} color={PURPLE} />
      </Fade>
      <Fade show={row3}>
        <Label x={COL_TAG} y={ROW.d} size={20} anchor="start" color={GREEN} weight="bold">
          거리
        </Label>
        <MathLabel tex="\sqrt{4^2 + 3^2} = 5" x={COL_EQ} y={ROW.d} size={22} anchor="start" color={GREEN} />
      </Fade>

      {/* 거리 공식 */}
      <Fade show={formula}>
        <Panel x={84} y={250} w={320} h={42} />
        <MathLabel
          tex="\overline{AB} = \sqrt{(\textcolor{number}{x_2 - x_1})^2 + (\textcolor{algebra}{y_2 - y_1})^2}"
          x={244}
          y={271}
          size={22}
          valign="middle"
        />
      </Fade>
    </g>
  );
}
