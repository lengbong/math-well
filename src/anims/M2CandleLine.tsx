/**
 * 중2 일차함수의 식 구하기 — 두 점을 알 때(two-points).
 * 일정하게 타는 양초: 4분 뒤 22 cm, 10분 뒤 10 cm → 두 점 (4, 22), (10, 10).
 * ① 두 점으로 기울기: 6분 동안 −12 cm → −12/6 = −2.
 * ② 한 점에서 y축까지 거슬러 가기: 4분 동안 2 cm씩 4번 → 22 + 8 = 30이 y절편(처음 길이).
 * 다 타는 때(x절편 15)는 뒤의 문제가 묻으므로 그리지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Fade, Label, Line, MathLabel, Plot, clamp01, coordWindow, ease, mix, pulse, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { two: 0, slope: 4, back: 9, eq: 14.5, end: 19 };

export const meta: AnimMeta = {
  title: "4분 뒤 22 cm, 10분 뒤 10 cm인 양초: 두 점으로 기울기 −2를 구하고 4분 거슬러 가 처음 길이 30 cm를 찾아 y = −2x + 30",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.two, caption: "양초가 일정한 빠르기로 타요. 불을 붙이고 $4$분 뒤에 $22$ cm, $10$분 뒤에 $10$ cm였어요." },
    { at: T.slope, caption: "$6$분 동안 $12$ cm 짧아졌으니 기울기는 $\\frac{-12}{6} = -2$예요. $1$분에 $2$ cm씩 짧아져요." },
    { at: T.back, caption: "$4$분 뒤에서 $y$축까지 $4$분 거슬러 가면 $2$ cm씩 $4$번 길어져요. 처음 길이는 $30$ cm예요." },
    { at: T.eq, caption: "두 점으로 기울기 $-2$를, 한 점에서 거슬러 가 $y$절편 $30$을 구했어요. 식은 $y = -2x + 30$이에요." },
  ],
  still: T.end,
};

/* ───── 그래프 ───── */

const W = coordWindow({ x: [-0.7, 10.9], y: [-2.2, 33.2], box: [126, 18, 338, 250] });
const f = (x: number) => -2 * x + 30;
const P = W.P(4, 22);
const Q = W.P(10, 10);
const CORNER = W.P(10, 22);
/** 계산 두 줄의 가운데(직선 아래, y축과 떨어지게) */
const ROWS_X = 252;
/** 거슬러 가는 걸음(1분씩): k번째 걸음은 x = 4 − k에서 3 − k로 */
const BACK = [0, 1, 2, 3];

/* ───── 양초 ───── */

const CX = 66;
const HALF = 17;
const BASE = W.Y(0);

function Candle({ len }: { len: number }) {
  const top = W.Y(len);
  return (
    <g>
      <rect x={CX - 26} y={r2(BASE)} width={52} height={6} rx={3} style={{ fill: C.line }} />
      <rect
        x={CX - HALF}
        y={r2(top)}
        width={HALF * 2}
        height={r2(BASE - top)}
        rx={3}
        style={{ fill: mix(C.surface, C.numberSoft, 0.35), stroke: C.inkSoft, strokeWidth: 2 }}
      />
      <Line from={[CX, top]} to={[CX, top - 6]} color={C.ink} width={2} />
      <path
        d={`M${CX} ${r2(top - 26)}Q${CX + 9} ${r2(top - 13)} ${CX} ${r2(top - 6)}Q${CX - 9} ${r2(top - 13)} ${CX} ${r2(top - 26)}Z`}
        style={{ fill: C.number }}
      />
      <path
        d={`M${CX} ${r2(top - 18)}Q${CX + 4} ${r2(top - 11)} ${CX} ${r2(top - 7)}Q${CX - 4} ${r2(top - 11)} ${CX} ${r2(top - 18)}Z`}
        style={{ fill: C.goldSoft }}
      />
    </g>
  );
}

export default function M2CandleLine({ t }: AnimProps) {
  // 1. 4분 → 10분: 양초가 타며 점이 직선을 따라간다
  const hi = 4 + 6 * seg(t, 1.0, 3.2, ease.linear);
  const qIn = seg(t, 3.1, 3.4);
  // 2. 기울기
  const run = seg(t, 4.4, 5.1);
  const drop = seg(t, 5.3, 6.0);
  const slopeIn = seg(t, 6.3, 6.8);
  // 3. 4분 뒤로 돌아가 y축까지 거슬러 간다
  const lo = 4 - 4 * seg(t, 10.2, 13.4, ease.linear);
  const m = t < 9.3 ? hi : t < 10.2 ? 10 - 6 * seg(t, 9.3, 9.9) : lo;
  const len = f(m);
  const startIn = seg(t, 13.4, 13.7);
  const sumIn = seg(t, 13.6, 14.0);
  // 4. 식
  const eqIn = seg(t, 14.8, 15.3);
  const glow = pulse(t, 15.3, 0.9);

  return (
    <g>
      <Axes win={W} xLabel="x\text{(분)}" yLabel="y\text{(cm)}" xTicks={[2, 4, 6, 8, 10]} yTicks={[{ at: 10 }, { at: 20 }, { at: 30 }]} origin />

      {/* 기울기: 옆으로 6(금색), 아래로 12(초록) */}
      <Line from={P} to={CORNER} color={C.gold} width={3} progress={run} />
      <Fade show={seg(run, 0.7, 1)}>
        <MathLabel tex="6" x={W.X(7.4)} y={P[1] + 5} size={22} valign="top" color={C.gold} />
      </Fade>
      <Line from={CORNER} to={Q} color={C.geometry} width={3} progress={drop} />
      <Fade show={seg(drop, 0.7, 1)}>
        <MathLabel tex="-12" x={Q[0] - 8} y={W.Y(16)} size={22} anchor="end" valign="middle" color={C.geometry} />
      </Fade>

      {/* 거슬러 가는 걸음: 왼쪽으로 1(금색), 위로 2(초록) */}
      {BACK.map((k) => {
        const p = clamp01(4 - k - lo);
        const y0 = f(4 - k);
        return (
          <g key={k}>
            <Line from={W.P(4 - k, y0)} to={W.P(3 - k, y0)} color={C.gold} width={2.5} progress={clamp01(2 * p)} />
            <Line from={W.P(3 - k, y0)} to={W.P(3 - k, y0 + 2)} color={C.geometry} width={2.5} progress={clamp01(2 * p - 1)} />
          </g>
        );
      })}

      {/* 직선: 지나간 곳만 */}
      <Plot win={W} f={f} from={lo} to={hi} width={3 + 1.5 * glow} />

      {/* 양초의 길이 = 점의 높이 */}
      <Line from={[CX + HALF, W.Y(len)]} to={[W.X(m), W.Y(len)]} color={C.inkSoft} width={1.8} dashed />
      <Candle len={len} />
      <Label x={CX} y={BASE + 18} size={18} color={C.inkSoft}>
        {m < 0.5 ? "처음" : `${Math.round(m)}분 뒤`}
      </Label>

      {/* 점과 좌표 */}
      <Dot at={P} r={5.5} color={C.function} />
      <MathLabel tex="(4, 22)" x={P[0] + 8} y={P[1] - 14} size={20} anchor="start" color={C.function} />
      <Fade show={qIn}>
        <Dot at={Q} r={5.5} color={C.function} />
        <MathLabel tex="(10, 10)" x={Q[0] - 10} y={Q[1] + 15} size={20} anchor="end" color={C.function} />
      </Fade>
      <Fade show={startIn}>
        <Dot at={W.P(0, 30)} r={5.5} color={C.function} />
        <MathLabel tex="(0, 30)" x={W.X(0) - 8} y={W.Y(30) - 15} size={20} anchor="end" color={C.function} />
      </Fade>
      <Dot at={W.P(m, len)} r={6} color={C.function} />

      {/* 계산 */}
      <Fade show={slopeIn}>
        <MathLabel tex="\frac{\textcolor{geometry}{-12}}{\textcolor{gold}{6}} = -2" x={392} y={46} size={26} />
      </Fade>
      <Fade show={sumIn}>
        <MathLabel tex="22 + 2 \times 4 = 30" x={ROWS_X} y={W.Y(12)} size={24} />
      </Fade>
      <Fade show={eqIn}>
        <MathLabel tex="y = -2x + 30" x={ROWS_X} y={W.Y(6)} size={26} color={C.function} />
      </Fade>
    </g>
  );
}
