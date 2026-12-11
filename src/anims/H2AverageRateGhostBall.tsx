/**
 * 고2 평균변화율 — 평균 속력(average-speed). 떨어지는 공 s = 5t²(파랑)과, 같은 2초 동안 같은 거리를 '고르게' 떨어지는 공(주황).
 * 1초에 5 m에서 함께 출발해 3초에 함께 45 m에 닿는다. 1초마다 파랑은 15 m, 25 m, 주황은 20 m씩 떨어진다.
 * 오른쪽 그래프(가로 t, 세로 s — 위젯 H2LimitSecantSlope의 fall과 같은 방향)에 파랑은 곡선, 주황은 직선 AB로 그려진다.
 * 직선 AB의 기울기 40 ÷ 2 = 20이 1초에서 3초까지의 평균 속력이다.
 * 색: 파랑 곡선, 주황 두 점을 잇는 직선, 초록 걸린 시간, 보라 떨어진 거리 — 레슨의 그림 언어 그대로.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, Brace, C, Dot, Fade, Label, Line, MathLabel, Plot, coordWindow, ease, lerp, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, fall: 3, gaps: 8.5, slope: 12, end: 16.5 };

export const meta: AnimMeta = {
  title: "1초에서 3초까지 고르게 떨어지는 공의 그래프는 직선 AB이고, 그 기울기 20이 평균 속력이다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "1초에 $5$ m를 떨어진 파랑 공 옆에 주황 공이 나타나요. 주황 공은 늘 같은 빠르기로 떨어져요." },
    { at: T.fall, caption: "파랑 공은 점점 빨라지고 주황 공은 고르게 떨어져요. 3초에 둘 다 $45$ m에 닿아요." },
    { at: T.gaps, caption: "1초마다 파랑은 $15$ m, $25$ m, 주황은 $20$ m씩 떨어졌어요. 둘 다 2초에 $40$ m예요." },
    { at: T.slope, caption: "주황 공의 그래프는 직선 AB예요. 기울기 $\\frac{40}{2} = 20$이 바로 평균 속력이에요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const fall = (t: number) => 5 * t * t; // 파랑: 떨어진 거리(m)
const even = (t: number) => 5 + 20 * (t - 1); // 주황: 1초 5 m → 3초 45 m를 고르게

/** 왼쪽 낙하 칸: 떨어진 거리 0 m(위) → 45 m(아래) */
const TOP = 34;
const K = 4.6; // 1 m의 길이
const depth = (s: number) => TOP + s * K;
const LANE_BLUE = 86;
const LANE_ORANGE = 126;
const BALL_R = 9;
const MARKS = [0, 5, 45];

/** 오른쪽 그래프: 가로 t(초), 세로 s(m) — s가 위로 */
const G = coordWindow({ x: [0, 3.9], y: [0, 52], box: [222, 26, 226, 222] });
const A: Pt = G.P(1, 5);
const B: Pt = G.P(3, 45);
const CORNER: Pt = G.P(3, 5);

/** 1초 → 3초(두 공이 떨어지는 시간) */
const clockAt = (t: number) => lerp(1, 3, seg(t, 3.4, 7.9, ease.linear));

function Ball({ x, s, color, opacity }: { x: number; s: number; color: string; opacity?: number }) {
  return <circle cx={x} cy={depth(s)} r={BALL_R} opacity={opacity} style={{ fill: color, stroke: C.paper, strokeWidth: 2 }} />;
}

export default function H2AverageRateGhostBall({ t }: AnimProps) {
  const tau = clockAt(t);
  const moving = tau > 1.001;
  const landed = tau > 2.999;
  const orangeIn = seg(t, 0.5, 1.1);

  const gapBlue = [0, 1].map((i) => stagger(t, 8.8, 0.35, 0.45, i));
  const gapOrange = [0, 1].map((i) => stagger(t, 9.7, 0.35, 0.45, i));
  const run = seg(t, 12.4, 13.0);
  const runLabel = seg(t, 12.9, 13.2);
  const rise = seg(t, 13.2, 13.8);
  const riseLabel = seg(t, 13.7, 14.0);
  const slopeLabel = seg(t, 14.2, 14.6);

  return (
    <g>
      {/* ── 왼쪽: 떨어지는 두 공 ── */}
      {MARKS.map((s) => (
        <g key={s}>
          <line
            x1={LANE_BLUE - 22}
            x2={LANE_ORANGE + 18}
            y1={depth(s)}
            y2={depth(s)}
            strokeDasharray={s === 0 ? undefined : "5 5"}
            strokeLinecap="round"
            style={{ stroke: s === 0 ? C.inkSoft : C.line, strokeWidth: s === 0 ? 3 : 1.5 }}
          />
          <Label x={LANE_BLUE - 28} y={depth(s)} size={18} anchor="end" color={C.inkSoft}>
            {`${s} m`}
          </Label>
        </g>
      ))}

      {/* 1초·2초 자국 */}
      <Ball x={LANE_BLUE} s={fall(1)} color={C.function} opacity={moving ? 0.3 : 1} />
      <Fade show={orangeIn}>
        <Ball x={LANE_ORANGE} s={even(1)} color={C.number} opacity={moving ? 0.3 : 1} />
      </Fade>
      {tau >= 2 && (
        <g>
          <Ball x={LANE_BLUE} s={fall(2)} color={C.function} opacity={0.3} />
          <Ball x={LANE_ORANGE} s={even(2)} color={C.number} opacity={0.3} />
        </g>
      )}
      {moving && (
        <g>
          <Ball x={LANE_BLUE} s={fall(tau)} color={C.function} />
          <Ball x={LANE_ORANGE} s={even(tau)} color={C.number} />
        </g>
      )}
      <Label x={(LANE_BLUE + LANE_ORANGE) / 2} y={depth(45) + 26} size={18} weight="bold" color={C.ink}>
        {`${tau.toFixed(1)}초`}
      </Label>

      {/* 1초마다 떨어진 거리 — 파랑은 왼쪽, 주황은 오른쪽 */}
      {[
        [1, 2],
        [2, 3],
      ].map(([a, b], i) => (
        <g key={i}>
          <Fade show={gapBlue[i]}>
            <Brace from={[LANE_BLUE - 14, depth(fall(a))]} to={[LANE_BLUE - 14, depth(fall(b))]} depth={8} width={2} color={C.function} label={`${fall(b) - fall(a)} m`} labelSize={18} />
          </Fade>
          <Fade show={gapOrange[i]}>
            <Brace from={[LANE_ORANGE + 14, depth(even(b))]} to={[LANE_ORANGE + 14, depth(even(a))]} depth={8} width={2} color={C.number} label={`${even(b) - even(a)} m`} labelSize={18} />
          </Fade>
        </g>
      ))}

      {/* ── 오른쪽: 그래프 ── */}
      <Axes win={G} xLabel="t(초)" yLabel="s(\text{m})" xTicks={[1, 2, 3]} yTicks={[5, 45]} />
      <Line from={[G.left, B[1]]} to={B} color={C.inkFaint} width={1.5} dashed />
      <Line from={A} to={[A[0], G.bottom]} color={C.inkFaint} width={1.5} dashed />
      <Line from={B} to={[B[0], G.bottom]} color={C.inkFaint} width={1.5} dashed />
      {/* 0~1초(지나온 길) */}
      <Plot win={G} f={fall} from={0} to={1} color={C.function} width={2} dashed opacity={0.5} />

      {/* 걸린 시간(초록) · 떨어진 거리(보라) */}
      <Line from={A} to={CORNER} color={C.geometry} width={4} progress={run} />
      <Line from={CORNER} to={B} color={C.algebra} width={4} progress={rise} />
      <Fade show={runLabel}>
        <Label x={(A[0] + CORNER[0]) / 2} y={A[1] - 14} size={18} weight="bold" color={C.geometry}>
          2초
        </Label>
      </Fade>
      <Fade show={riseLabel}>
        <Label x={CORNER[0] + 8} y={(CORNER[1] + B[1]) / 2} size={18} anchor="start" weight="bold" color={C.algebra}>
          40 m
        </Label>
      </Fade>

      {/* 파랑 곡선 · 주황 직선 */}
      {moving && <Plot win={G} f={fall} from={1} to={tau} color={C.function} width={3} />}
      {moving && <Line from={A} to={G.P(tau, even(tau))} color={C.number} width={3} />}
      {moving && !landed && (
        <g>
          <Dot at={G.P(tau, fall(tau))} r={5} color={C.function} />
          <Dot at={G.P(tau, even(tau))} r={5} color={C.number} />
        </g>
      )}
      <Dot at={A} r={5.5} color={C.ink} />
      <MathLabel tex="A" x={A[0] - 8} y={A[1] - 8} size={20} anchor="end" valign="bottom" color={C.ink} />
      <Fade show={landed ? 1 : 0}>
        <Dot at={B} r={5.5} color={C.ink} />
        <MathLabel tex="B" x={B[0] - 10} y={B[1] - 6} size={20} anchor="end" valign="bottom" color={C.ink} />
      </Fade>
      <Fade show={slopeLabel}>
        <MathLabel tex="\frac{40}{2} = 20" x={G.X(1.75) - 8} y={G.Y(even(1.75)) - 14} size={22} anchor="end" valign="bottom" color={C.number} halo />
      </Fade>
    </g>
  );
}
