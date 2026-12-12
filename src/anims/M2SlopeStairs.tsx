/**
 * 중2 일차함수의 기울기 — 계단을 바꿔도 변하지 않는 것(same-ratio).
 * y = 2x + 1에서 x의 값이 1 증가하면 y의 값은 어디서든 2 증가한다(옆으로 1, 위로 2인 계단).
 * 그 계단 세 개를 모으면 옆으로 1 + 1 + 1 = 3, 위로 2 + 2 + 2 = 6인 큰 계단 → 6/3 = 2/1 = 2.
 * 계단의 크기가 달라도 두 증가량의 비율은 x의 계수 2와 같다(기울기라는 이름은 장면 다음 글에서).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Fade, Grid, Line, MathLabel, Plot, coordWindow, lerp, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { unit: 0, copy: 3.5, merge: 8, ratio: 13.5, end: 18.5 };

export const meta: AnimMeta = {
  title: "y = 2x + 1에서 옆으로 1, 위로 2인 계단 세 개를 모으면 옆으로 3, 위로 6인 계단이 되어 증가량의 비율이 늘 2예요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.unit, caption: "$y = 2x + 1$에서 $x$의 값이 $1$ 증가하면 $2x$가 $2$ 커지니 $y$의 값도 $2$ 증가해요." },
    { at: T.copy, caption: "어디서 출발해도 $x$의 값이 $1$ 증가하면 $y$의 값은 $2$ 증가해요. 같은 계단이 이어져요." },
    { at: T.merge, caption: "계단 세 개를 모으면 옆으로 $1 + 1 + 1 = 3$, 위로 $2 + 2 + 2 = 6$인 큰 계단이 돼요." },
    { at: T.ratio, caption: "계단의 크기가 달라도 두 증가량의 비율은 $\\frac{6}{3} = \\frac{2}{1} = 2$로 같아요. 바로 $x$의 계수예요." },
  ],
  still: T.end,
};

/* ───── 그래프 ───── */

const W = coordWindow({ x: [-0.55, 3.75], y: [-0.55, 7.45], box: [14, 18, 200, 262], equal: true });
const f = (x: number) => 2 * x + 1;
const STEPS = [0, 1, 2];

/* ───── 오른쪽 판 ───── */

const PX = 336; // 판의 가운데
const ROW = { eq: 40, xHead: 96, xVal: 127, yHead: 170, yVal: 201, frac: 254 };
/** 큰 계단과 첫 계단의 비율 — 분자(y의 값의 증가량)는 초록, 분모(x의 값의 증가량)는 금색. 비율 = x의 계수는 보라(금색과 겹치지 않게) */
const FRAC = "\\frac{\\textcolor{geometry}{6}}{\\textcolor{gold}{3}} = \\frac{\\textcolor{geometry}{2}}{\\textcolor{gold}{1}}";

export default function M2SlopeStairs({ t }: AnimProps) {
  // 1. 첫 계단
  const run0 = seg(t, 0.4, 1.0);
  const rise0 = seg(t, 1.3, 1.9);
  // 2. 같은 계단이 이어진다(i = 1, 2)
  const runOf = (i: number) => (i === 0 ? run0 : stagger(t, 3.8, 1.7, 0.6, i - 1));
  const riseOf = (i: number) => (i === 0 ? rise0 : stagger(t, 4.6, 1.7, 0.6, i - 1));
  // 3. 모으기 — 옆으로 간 칸은 아래로(y = 1), 위로 간 칸은 오른쪽으로(x = 3)
  const drop = (i: number) => (i === 0 ? 0 : stagger(t, 8.3, 0.7, 0.9, i - 1));
  const slide = (i: number) => (i === 2 ? 0 : stagger(t, 10.4, 0.7, 0.9, 1 - i));
  const sumX = seg(t, 9.9, 10.2);
  const sumY = seg(t, 12.0, 12.3);
  // 4. 비율
  const frac = seg(t, 13.8, 14.3);
  const coef = seg(t, 15.0, 15.4);

  return (
    <g>
      <Grid win={W} />
      <Axes win={W} xLabel="x" yLabel="y" xTicks={[1, 2, 3]} yTicks={[1, 3, 5, 7]} origin />
      <Plot win={W} f={f} from={-0.5} to={3.2} />

      {/* 계단: 옆으로 1(금색), 위로 2(초록) */}
      {STEPS.map((i) => {
        const y0 = lerp(f(i), f(0), drop(i)); // 옆으로 간 칸의 높이
        const x1 = lerp(i + 1, 3, slide(i)); // 위로 간 칸의 자리
        const run = runOf(i);
        const rise = riseOf(i);
        return (
          <g key={i}>
            <Line from={W.P(i, y0)} to={W.P(i + 1, y0)} color={C.gold} width={3.5} progress={run} />
            <Fade show={seg(run, 0.7, 1)}>
              <MathLabel tex="1" x={W.X(i + 0.66)} y={W.Y(y0) - 4} size={22} valign="bottom" color={C.gold} />
            </Fade>
            <Line from={W.P(x1, f(i))} to={W.P(x1, f(i + 1))} color={C.geometry} width={3.5} progress={rise} />
            <Fade show={seg(rise, 0.7, 1)}>
              <MathLabel tex="2" x={W.X(x1) + 7} y={W.Y(f(i) + 1)} size={22} anchor="start" valign="middle" color={C.geometry} />
            </Fade>
          </g>
        );
      })}

      {/* 큰 계단 안의 첫 계단(옆으로 1, 위로 2) */}
      <Fade show={frac}>
        <Line from={W.P(1, f(0))} to={W.P(1, f(1))} color={C.geometry} width={2.5} dashed />
      </Fade>

      {/* 직선 위의 점 */}
      {[0, 1, 2, 3].map((x) => (
        <Fade key={x} show={x === 0 ? 1 : seg(riseOf(x - 1), 0.8, 1)}>
          <Dot at={W.P(x, f(x))} r={5.5} color={C.function} />
        </Fade>
      ))}

      {/* 오른쪽 판: 식과 증가량 */}
      <Fade show={1 - coef}>
        <MathLabel tex="y = 2x + 1" x={PX} y={ROW.eq} size={30} color={C.function} />
      </Fade>
      <Fade show={coef}>
        <MathLabel tex="y = \textcolor{algebra}{2}x + 1" x={PX} y={ROW.eq} size={30} color={C.function} />
      </Fade>

      <Fade show={seg(run0, 0.7, 1)}>
        <MathLabel tex="x\text{의 값의 증가량}" x={PX} y={ROW.xHead} size={22} color={C.gold} />
      </Fade>
      <Fade show={seg(run0, 0.7, 1) * (1 - sumX)}>
        <MathLabel tex="1" x={PX} y={ROW.xVal} size={26} color={C.gold} />
      </Fade>
      <Fade show={sumX}>
        <MathLabel tex="1 + 1 + 1 = 3" x={PX} y={ROW.xVal} size={26} color={C.gold} />
      </Fade>

      <Fade show={seg(rise0, 0.7, 1)}>
        <MathLabel tex="y\text{의 값의 증가량}" x={PX} y={ROW.yHead} size={22} color={C.geometry} />
      </Fade>
      <Fade show={seg(rise0, 0.7, 1) * (1 - sumY)}>
        <MathLabel tex="2" x={PX} y={ROW.yVal} size={26} color={C.geometry} />
      </Fade>
      <Fade show={sumY}>
        <MathLabel tex="2 + 2 + 2 = 6" x={PX} y={ROW.yVal} size={26} color={C.geometry} />
      </Fade>

      <Fade show={frac * (1 - coef)}>
        <MathLabel tex={`${FRAC} = 2`} x={PX} y={ROW.frac} size={30} />
      </Fade>
      <Fade show={frac * coef}>
        <MathLabel tex={`${FRAC} = \\textcolor{algebra}{2}`} x={PX} y={ROW.frac} size={30} />
      </Fade>
    </g>
  );
}
