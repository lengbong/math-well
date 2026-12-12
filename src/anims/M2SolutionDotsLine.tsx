/**
 * 중2 일차함수와 일차방정식의 관계 — 해를 모두 찍으면 직선(solutions-make-line).
 * 도입의 x + y = 4: 0 이상의 정수 쌍 다섯 개 → x가 1 커지면 y는 1 작아지는 같은 계단(직선 위쪽) →
 * 같은 계단을 양쪽으로 이어 가면 음수 쌍(직선 아래쪽 계단 — 축과 겹치지 않게) → 0.5 간격의 해가 점 사이를 채운다 →
 * 0.1 간격으로 더 촘촘히 찍으면 빈틈없는 직선.
 * 눈금 4에는 수를 쓰지 않는다(직선·계단이 지나가는 자리). 값은 왼쪽 표가 보여 준다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, C, Dot, Fade, Grid, Line, MathLabel, Plot, coordWindow, ease, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { five: 0, steps: 3.8, more: 8, half: 11.6, line: 15, end: 19 };

export const meta: AnimMeta = {
  title: "x + y = 4의 해: 정수 쌍 다섯 개가 같은 계단으로 이어지고, 음수와 소수까지 찍으면 빈틈없는 직선이 된다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.five, caption: "$x + y = 4$를 만족하는 $0$ 이상의 정수 쌍은 다섯 개예요. 점으로 찍으면 한 줄로 늘어서요." },
    { at: T.steps, caption: "$x$가 $1$ 커지면 $y$는 $1$ 작아져야 합이 그대로 $4$예요. 그래서 점마다 같은 계단으로 이어져요." },
    { at: T.more, caption: "음수도 돼요. 같은 계단을 이어 가면 $(5, -1)$, $(-1, 5)$처럼 양쪽으로 해가 계속 나와요." },
    { at: T.half, caption: "$0.5 + 3.5 = 4$처럼 소수도 돼요. 점과 점 사이에도 해가 있어요." },
    { at: T.line, caption: "$x$가 어떤 수여도 합이 $4$가 되는 $y$가 하나씩 있어요. 해를 모두 찍으면 빈틈없는 직선이 돼요." },
  ],
  still: T.end,
};

/* ───── 그래프 ───── */

const W = coordWindow({ x: [-2.7, 6.7], y: [-2.7, 6.7], box: [204, 14, 264, 272], equal: true });
const f = (x: number) => 4 - x;
const P = (x: number): Pt => W.P(x, f(x));
const TICKS = [-2, { at: -1 }, { at: 1 }, 2, { at: 3 }, { at: 4 }, { at: 5 }, 6];

/** 1장: 0 이상의 정수 쌍 다섯 개(첫 점은 표지에) */
const FIVE = [0, 1, 2, 3, 4];
const fiveIn = (t: number, k: number) => (k === 0 ? 1 : stagger(t, 0.6, 0.45, 0.3, k - 1, ease.out));

/** 2장: 직선 위쪽 계단 — 오른쪽으로 1(금색), 아래로 1(초록) */
const runIn = (t: number, k: number) => stagger(t, 4.2, 0.85, 0.35, k);
const dropIn = (t: number, k: number) => stagger(t, 4.6, 0.85, 0.35, k);

/** 3장: 같은 계단을 양쪽으로(직선 아래쪽 — 축 위를 지나지 않게). s는 그리기 시작 시각 */
const MORE: { a: [number, number]; b: [number, number]; x: boolean; s: number }[] = [
  { a: [4, 0], b: [4, -1], x: false, s: 8.5 },
  { a: [4, -1], b: [5, -1], x: true, s: 8.85 },
  { a: [5, -1], b: [5, -2], x: false, s: 9.4 },
  { a: [5, -2], b: [6, -2], x: true, s: 9.75 },
  { a: [0, 4], b: [-1, 4], x: true, s: 8.5 },
  { a: [-1, 4], b: [-1, 5], x: false, s: 8.85 },
  { a: [-1, 5], b: [-2, 5], x: true, s: 9.4 },
  { a: [-2, 5], b: [-2, 6], x: false, s: 9.75 },
];
/** 새 정수 해: (−1, 5)·(5, −1)이 먼저, (−2, 6)·(6, −2)가 다음 */
const moreIn = (t: number, x: number) => (x === -1 || x === 5 ? seg(t, 9.15, 9.35) : seg(t, 10.05, 10.25));

/** 4장: 0.5 간격 — x = −2.5, −1.5, …, 6.5 */
const HALVES = Array.from({ length: 10 }, (_, i) => i - 2.5);
const halfIn = (t: number, i: number) => stagger(t, 12.2, 0.12, 0.25, i, ease.out);

/** 5장: 0.1 간격 — x = −2.6, −2.5, …, 6.6 */
const TENTHS = Array.from({ length: 93 }, (_, k) => (k - 26) / 10);
const tenthIn = (t: number, k: number) => stagger(t, 15.3, 0.008, 0.2, k);

/* ───── 표 ───── */

const EQ_Y = 36;
const HEAD_Y = 76;
const TX = 78;
const TY = 138;
const DIV = 108;
const ROW = (i: number) => 112 + 30 * i;

type Row = [string, string];
const ROWS_FIVE: Row[] = FIVE.map((x) => [`${x}`, `${4 - x}`]);
const ROWS_MORE: Row[] = [
  ["-2", "6"],
  ["-1", "5"],
  ["5", "-1"],
  ["6", "-2"],
];
const ROWS_HALF: Row[] = [
  ["0.5", "3.5"],
  ["1.5", "2.5"],
  ["2.5", "1.5"],
  ["3.5", "0.5"],
];
const ROWS_TENTH: Row[] = [
  ["0.1", "3.9"],
  ["0.2", "3.8"],
  ["0.3", "3.7"],
];

function Rows({ rows, show }: { rows: Row[]; show: (i: number) => number }) {
  return (
    <g>
      {rows.map(([x, y], i) => (
        <Fade key={i} show={show(i)}>
          <MathLabel tex={x} x={TX} y={ROW(i)} size={22} />
          <MathLabel tex={y} x={TY} y={ROW(i)} size={22} />
        </Fade>
      ))}
    </g>
  );
}

/** 세로 점 세 개(표가 이어진다는 뜻) */
function MoreDots({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {[-7, 0, 7].map((d) => (
        <circle key={d} cx={x} cy={y + d} r={2} style={{ fill: C.inkSoft }} />
      ))}
    </g>
  );
}

export default function M2SolutionDotsLine({ t }: AnimProps) {
  // 2장 계단은 3장에서 옅어지고, 3장의 계단과 함께 4장에서 치운다
  const upperOpacity = (1 - 0.7 * seg(t, 8.1, 8.4)) * (1 - seg(t, 11.7, 12.0));
  const lowerOpacity = 1 - seg(t, 11.7, 12.0);
  // 표의 줄: 장면마다 바꾼다
  const fiveRows = 1 - seg(t, 8.1, 8.4);
  const moreRows = 1 - seg(t, 11.7, 12.0);
  const halfRows = 1 - seg(t, 15.1, 15.4);
  // 5장: 촘촘한 점 위로 직선, 그다음 정수가 아닌 점은 치운다
  const pen = seg(t, 16.4, 17.2, ease.linear);
  const fine = 1 - seg(t, 17.1, 17.5);
  const nameIn = seg(t, 17.3, 17.7);

  return (
    <g>
      <Grid win={W} />
      <Axes win={W} xLabel="x" yLabel="y" xTicks={TICKS} yTicks={TICKS} origin />

      {/* 2장: 직선 위쪽 계단 */}
      <g opacity={upperOpacity}>
        {[0, 1, 2, 3].map((k) => (
          <g key={k}>
            <Line from={P(k)} to={W.P(k + 1, f(k))} color={C.gold} width={3} progress={runIn(t, k)} />
            <Line from={W.P(k + 1, f(k))} to={P(k + 1)} color={C.geometry} width={3} progress={dropIn(t, k)} />
          </g>
        ))}
        <Fade show={seg(runIn(t, 0), 0.6, 1)}>
          <MathLabel tex="+1" x={W.X(0.5)} y={W.Y(4) - 6} size={18} valign="bottom" color={C.gold} />
        </Fade>
        <Fade show={seg(dropIn(t, 0), 0.6, 1)}>
          <MathLabel tex="-1" x={W.X(1) + 6} y={W.Y(3.5)} size={18} anchor="start" valign="middle" color={C.geometry} />
        </Fade>
      </g>

      {/* 3장: 같은 계단을 양쪽으로 */}
      <g opacity={lowerOpacity}>
        {MORE.map(({ a, b, x, s }, i) => (
          <Line key={i} from={W.P(a[0], a[1])} to={W.P(b[0], b[1])} color={x ? C.gold : C.geometry} width={3} progress={seg(t, s, s + 0.35)} />
        ))}
      </g>

      {/* 5장: 직선 */}
      <Plot win={W} f={f} from={-2.6} to={6.6} progress={pen} />

      {/* 4·5장: 정수가 아닌 해 */}
      <g opacity={fine}>
        {TENTHS.map((x, k) => (
          <Fade key={k} show={tenthIn(t, k)}>
            <Dot at={P(x)} r={2.6} color={C.good} ring={false} />
          </Fade>
        ))}
        {HALVES.map((x, i) => (
          <Fade key={i} show={halfIn(t, i)}>
            <Dot at={P(x)} r={4.5} color={C.good} />
          </Fade>
        ))}
      </g>

      {/* 정수 해 */}
      {FIVE.map((x, k) => (
        <Fade key={x} show={fiveIn(t, k)}>
          <Dot at={P(x)} r={6} color={C.good} />
        </Fade>
      ))}
      {[-2, -1, 5, 6].map((x) => (
        <Fade key={x} show={moreIn(t, x)}>
          <Dot at={P(x)} r={6} color={C.good} />
        </Fade>
      ))}

      <Fade show={nameIn}>
        <MathLabel tex="x + y = 4" x={W.X(3.1)} y={W.Y(2.1)} size={24} anchor="start" color={C.function} />
      </Fade>

      {/* 표 */}
      <MathLabel tex="x + y = 4" x={DIV} y={EQ_Y} size={28} />
      <MathLabel tex="x" x={TX} y={HEAD_Y} size={22} color={C.inkSoft} />
      <MathLabel tex="y" x={TY} y={HEAD_Y} size={22} color={C.inkSoft} />
      <Line from={[44, 92]} to={[172, 92]} color={C.inkFaint} width={1.5} />
      <Line from={[DIV, 62]} to={[DIV, 248]} color={C.inkFaint} width={1.5} />

      <Rows rows={ROWS_FIVE} show={(i) => fiveIn(t, i) * fiveRows} />
      <Rows rows={ROWS_MORE} show={(i) => moreIn(t, Number(ROWS_MORE[i][0])) * moreRows} />
      <Rows rows={ROWS_HALF} show={(i) => halfIn(t, i + 3) * halfRows} />
      <Rows rows={ROWS_TENTH} show={(i) => seg(t, 15.5 + 0.2 * i, 15.8 + 0.2 * i)} />
      <Fade show={seg(t, 16.1, 16.4)}>
        <MoreDots x={TX} y={ROW(3)} />
        <MoreDots x={TY} y={ROW(3)} />
      </Fade>

      {/* 2장: 표에서도 x는 1씩 커지고(금색) y는 1씩 작아진다(초록) */}
      <g opacity={fiveRows}>
        {[0, 1, 2, 3].map((k) => (
          <g key={k}>
            <Arrow from={[TX - 20, ROW(k) + 3]} to={[TX - 20, ROW(k + 1) - 3]} color={C.gold} width={2} bend={0.4} progress={runIn(t, k)} />
            <Fade show={seg(runIn(t, k), 0.6, 1)}>
              <MathLabel tex="+1" x={32} y={(ROW(k) + ROW(k + 1)) / 2} size={18} valign="middle" color={C.gold} />
            </Fade>
            <Arrow from={[TY + 20, ROW(k) + 3]} to={[TY + 20, ROW(k + 1) - 3]} color={C.geometry} width={2} bend={-0.4} progress={dropIn(t, k)} />
            <Fade show={seg(dropIn(t, k), 0.6, 1)}>
              <MathLabel tex="-1" x={184} y={(ROW(k) + ROW(k + 1)) / 2} size={18} valign="middle" color={C.geometry} />
            </Fade>
          </g>
        ))}
      </g>
    </g>
  );
}
