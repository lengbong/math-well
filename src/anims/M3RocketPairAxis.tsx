/**
 * 중3 이차함수 y = ax² + bx + c의 그래프 — y축과 만나는 점과 짝점으로 축 찾기(axis-from-pair).
 * 물로켓의 길 y = −x² + 4x + 1은 점 (0, 1)에서 출발한다(x = 0이면 y = c = 1).
 * 높이가 다시 1이 되는 곳은 −x² + 4x + 1 = 1, x(−x + 4) = 0에서 x = 0 또는 x = 4.
 * 포물선은 축에 대칭이라 축은 두 점의 한가운데 x = 2이고, 그 위의 꼭짓점은 (2, 5) — 곧 y = −(x − 2)² + 5.
 * 좌표는 실제 값 그대로다(가로 1 ≈ 45.4, 세로 1 ≈ 39.4).
 * 색은 ParabolaCoeffReader와 같다: y축과 만나는 점은 파랑, 짝점은 금색 고리, 둘을 잇는 금색 점선, 축은 파란 점선, 꼭짓점은 먹색.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Grid, Line, MathLabel, Panel, Plot, alpha, coordWindow, ease, pulse, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, pair: 3.6, axis: 7.6, top: 11.6, form: 15.2, end: 18.8 };

export const meta: AnimMeta = {
  title: "y = −x² + 4x + 1의 그래프는 높이가 1인 두 점 x = 0, x = 4의 한가운데 x = 2가 축이라서 꼭짓점이 (2, 5)예요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "물로켓이 높이 $1$ m인 점 $(0, 1)$에서 출발해 포물선을 따라 날아요." },
    { at: T.pair, caption: "높이가 다시 $1$이 되는 곳을 찾아요. 식의 값이 $1$인 $x$는 $0$과 $4$예요." },
    { at: T.axis, caption: "$0$과 $4$의 한가운데 $x = 2$에 축이 있어요. 축으로 접으면 $(0, 1)$이 $(4, 1)$에 겹쳐요." },
    { at: T.top, caption: "축 위의 점이 꼭짓점이에요. $x = 2$를 넣으면 $y = 5$, 가장 높은 곳은 $5$ m예요." },
    { at: T.form, caption: "식은 $y = -(x - 2)^2 + 5$예요. 높이가 같은 두 점의 한가운데가 축이에요." },
  ],
  still: T.end,
};

/* ───── 좌표 평면 ───── */

const W = coordWindow({ x: [-0.9, 5.0], y: [-0.7, 6.0], box: [12, 16, 268, 264] });
const f = (x: number) => -x * x + 4 * x + 1;
/** 땅(y = 0)에 닿는 곳: x = 2 + √5 */
const LAND = 2 + Math.sqrt(5);
/** 표지에서 물로켓이 있는 곳(막 떠올라 눈금 숫자를 가리지 않는다) */
const LAUNCH = 0.2;
/** 가로·세로 1의 화면 길이 */
const UX = W.X(1) - W.X(0);
const UY = W.Y(0) - W.Y(1);

/** 물로켓(페트병) — 진행 방향(+x)을 보고 있는 모양. 길 위의 점보다 조금 앞에 그린다 */
function Rocket({ x, opacity }: { x: number; opacity: number }) {
  const slope = -2 * x + 4;
  const deg = (Math.atan2(-slope * UY, UX) * 180) / Math.PI;
  return (
    <g transform={`translate(${r2(W.X(x))} ${r2(W.Y(f(x)))}) rotate(${r2(deg)})`} opacity={opacity}>
      <path d="M -9 -6 L -15 -10 L -4 -6 Z M -9 6 L -15 10 L -4 6 Z" style={{ fill: C.inkSoft, stroke: C.ink, strokeWidth: 1.4, strokeLinejoin: "round" }} />
      <rect x={-10} y={-6} width={22} height={12} rx={5} style={{ fill: C.surface, stroke: C.ink, strokeWidth: 1.6 }} />
      <path d="M 11 -5 Q 21 0 11 5 Z" style={{ fill: C.inkSoft, stroke: C.ink, strokeWidth: 1.4, strokeLinejoin: "round" }} />
      <circle cx={2} cy={0} r={2.6} style={{ fill: C.function }} />
    </g>
  );
}

/* ───── 오른쪽 판: 식으로 따라가기 ───── */

const PANEL = { x: 292, y: 16, w: 182, h: 264 };
const CX = PANEL.x + PANEL.w / 2;
const ROW = { title: 44, eq: 92, fac: 124, sol: 156, axis: 204, last: 252 };

export default function M3RocketPairAxis({ t }: AnimProps) {
  /* 1. 물로켓이 (0, 1)에서 날아간다 — 가로로는 같은 빠르기(표지는 막 떠오른 순간) */
  const xr = LAUNCH + (LAND - LAUNCH) * seg(t, 0.4, 3.0, ease.linear);
  const rocketOp = 1 - seg(t, 3.05, 3.3);

  /* 2. 높이 1인 짝점 */
  const guide = seg(t, 3.9, 5.0);
  const ring = seg(t, 4.9, 5.2);
  const ringHit = pulse(t, 5.2, 0.7);
  const eq = seg(t, 5.4, 5.7);
  const fac = seg(t, 5.9, 6.2);
  const sol = seg(t, 6.4, 6.7);

  /* 3. 한가운데와 축, 접기 */
  const mid = seg(t, 7.8, 8.1);
  const halves = seg(t, 8.0, 8.3);
  const axisOn = seg(t, 8.4, 9.2);
  const axisRow = seg(t, 9.0, 9.3);
  const fold = seg(t, 9.4, 10.6);
  // 접은 사본은 장면 3의 쉬는 그림까지 오른쪽 반에 겹친 채로 두고, 장면 4가 시작하면 치운다
  const foldOn = seg(t, 9.25, 9.4) * (1 - seg(t, 11.65, 11.9));

  /* 4. 꼭짓점 */
  const top = seg(t, 11.9, 12.2);
  const topHalo = pulse(t, 12.2, 0.9);
  const level = seg(t, 12.4, 13.0);
  const topLabel = seg(t, 12.8, 13.1);
  const yFive = seg(t, 13.2, 13.5) * (1 - seg(t, 15.4, 15.65));

  /* 5. 정리 */
  const vform = seg(t, 15.65, 15.95);
  const pairHit = pulse(t, 16.3, 1.0);

  /** 접히는 사본: 왼쪽 반(0 ≤ x ≤ 2)을 축 x = 2에 대해 뒤집는다 */
  const k = 1 - 2 * fold;
  const fx = (x: number) => 2 + (x - 2) * k;
  const foldPts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const x = (2 * i) / 40;
    foldPts.push(`${r2(W.X(fx(x)))},${r2(W.Y(f(x)))}`);
  }

  return (
    <g>
      {/* 좌표 평면 — x축이 땅 */}
      <Grid win={W} step={1} />
      <Axes win={W} xLabel="x" yLabel="y" xTicks={[1, 2, 3, 4]} yTicks={[1, 2, 3, 4, 5]} origin />

      {/* 날아갈 길(표지)과 날아간 자취 */}
      <Plot win={W} f={f} from={0} to={LAND} color={C.inkFaint} width={2} dashed />

      {/* 축 x = 2 */}
      {axisOn > 0.001 && <Line from={W.P(2, 0)} to={W.P(2, 5.75)} color={C.function} width={2} dashed progress={axisOn} opacity={0.75} />}

      {/* 높이가 같은 두 점을 잇는 금색 점선 */}
      {guide > 0.001 && <Line from={W.P(0, 1)} to={W.P(4, 1)} color={C.gold} width={2.2} dashed progress={guide} />}

      {xr > 0.001 && <Plot win={W} f={f} from={0} to={xr} color={C.function} width={3} />}

      {/* 접히는 왼쪽 반 */}
      {foldOn > 0.001 && <polyline points={foldPts.join(" ")} fill="none" opacity={foldOn} style={{ stroke: C.gold, strokeWidth: 3, strokeDasharray: "7 5", strokeLinecap: "round" }} />}

      {/* 0과 2, 2와 4 — 같은 거리 */}
      {halves > 0.001 && (
        <g opacity={halves}>
          <MathLabel tex="2" x={W.X(1)} y={W.Y(1) - 15} size={20} color={C.gold} />
          <MathLabel tex="2" x={W.X(3)} y={W.Y(1) - 15} size={20} color={C.gold} />
        </g>
      )}

      {/* 꼭짓점의 높이 5 */}
      {level > 0.001 && <Line from={W.P(2, 5)} to={W.P(0, 5)} color={C.inkSoft} width={1.8} dashed progress={level} />}

      {/* 점들 */}
      {ring > 0.001 && (
        <g opacity={ring}>
          {ringHit + pairHit > 0.001 && <circle cx={r2(W.X(4))} cy={r2(W.Y(1))} r={r2(7 + 8 * Math.max(ringHit, pairHit))} style={{ fill: alpha(C.gold, 0.25) }} />}
          <circle cx={r2(W.X(4))} cy={r2(W.Y(1))} r={7} style={{ fill: C.paper, stroke: C.gold, strokeWidth: 3 }} />
          <MathLabel tex="(4, 1)" x={W.X(4) - 10} y={W.Y(1) + 17} size={20} color={C.gold} anchor="end" />
        </g>
      )}
      {/* 접히며 옮겨 가는 (0, 1) — 짝점의 고리 안에 겹쳐 앉는다 */}
      {foldOn > 0.001 && <circle cx={r2(W.X(fx(0)))} cy={r2(W.Y(1))} r={5} opacity={foldOn} style={{ fill: C.gold }} />}
      {pairHit > 0.001 && <circle cx={r2(W.X(0))} cy={r2(W.Y(1))} r={r2(6 + 8 * pairHit)} style={{ fill: alpha(C.function, 0.25) }} />}
      <circle cx={r2(W.X(0))} cy={r2(W.Y(1))} r={6} style={{ fill: C.function }} />
      <MathLabel tex="(0, 1)" x={W.X(0) + 10} y={W.Y(1) + 17} size={20} color={C.function} anchor="start" />
      {mid > 0.001 && <circle cx={r2(W.X(2))} cy={r2(W.Y(1))} r={4.5} opacity={mid} style={{ fill: C.gold }} />}
      {top > 0.001 && (
        <g opacity={top}>
          {topHalo > 0.001 && <circle cx={r2(W.X(2))} cy={r2(W.Y(5))} r={r2(6 + 8 * topHalo)} style={{ fill: alpha(C.ink, 0.18) }} />}
          <circle cx={r2(W.X(2))} cy={r2(W.Y(5))} r={6} style={{ fill: C.ink }} />
        </g>
      )}
      {topLabel > 0.001 && <MathLabel tex="(2, 5)" x={W.X(2) + 12} y={W.Y(5) - 17} size={20} color={C.ink} anchor="start" opacity={topLabel} />}

      {/* 물로켓 */}
      {rocketOp > 0.001 && <Rocket x={xr} opacity={rocketOp} />}

      {/* 오른쪽 판 */}
      <Panel x={PANEL.x} y={PANEL.y} w={PANEL.w} h={PANEL.h} />
      <MathLabel tex="y = -x^2 + 4x + 1" x={CX} y={ROW.title} size={20} color={C.function} />
      <Line from={[PANEL.x + 12, ROW.title + 22]} to={[PANEL.x + PANEL.w - 12, ROW.title + 22]} color={C.line} width={1.5} />
      {eq > 0.001 && <MathLabel tex="-x^2 + 4x + 1 = 1" x={CX} y={ROW.eq} size={20} color={C.ink} opacity={eq} />}
      {fac > 0.001 && <MathLabel tex="x(-x + 4) = 0" x={CX} y={ROW.fac} size={20} color={C.ink} opacity={fac} />}
      {sol > 0.001 && <MathLabel tex="x = 0 \;\text{또는}\; x = 4" x={CX} y={ROW.sol} size={20} color={C.gold} opacity={sol} />}
      {axisRow > 0.001 && <MathLabel tex="\text{축 } x = \frac{0 + 4}{2} = 2" x={CX} y={ROW.axis} size={20} color={C.function} opacity={axisRow} />}
      {yFive > 0.001 && <MathLabel tex="x = 2 \to y = 5" x={CX} y={ROW.last} size={20} color={C.ink} opacity={yFive} />}
      {vform > 0.001 && <MathLabel tex="y = -(x - 2)^2 + 5" x={CX} y={ROW.last} size={20} color={C.function} opacity={vform} />}
    </g>
  );
}
