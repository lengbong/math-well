/**
 * 중2 연립방정식의 해와 그래프 — 두 식을 모두 만족하는 점(both-true).
 * 도입의 자전거 대여점: ① y = x + 2(가입비 2천 원 + 1시간 1천 원), ② y = 2x(1시간 2천 원). x시간, y천 원.
 * 같은 시간 x에서 두 직선 위의 점은 높이(요금)가 다르다: 1시간 3 ≠ 2, 3시간 5 ≠ 6.
 * 2시간에서 두 요금이 4로 같아 두 점이 교점 (2, 4)에서 만난다 → (2, 4)는 두 식을 모두 참이 되게 한다 → 연립방정식의 해.
 * 직선은 시간이 뜻을 가지는 x ≥ 0에서만 그린다. 색은 TwoLineCrossing 위젯과 같다(① function, ② algebra, 교점 good).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Fade, Label, Line, MathLabel, Plot, coordWindow, mix, pulse, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, three: 4.2, two: 8.6, sol: 13, end: 18 };

export const meta: AnimMeta = {
  title: "자전거 대여 요금 ① y = x + 2, ② y = 2x: 1시간·3시간에는 요금이 다르고, 2시간에 4천 원으로 같아 두 직선이 (2, 4)에서 만난다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.one, caption: "$1$시간 빌리면 ①은 $3$천 원, ②는 $2$천 원이에요. 같은 시간인데 두 점의 높이가 달라요." },
    { at: T.three, caption: "$3$시간 빌리면 ①은 $5$천 원, ②는 $6$천 원이에요. 이번에는 ①이 더 싸요." },
    { at: T.two, caption: "그 사이 $2$시간에는 두 요금이 $4$천 원으로 같아요. 두 점이 교점 $(2, 4)$에서 만나요." },
    { at: T.sol, caption: "교점 $(2, 4)$는 두 식을 모두 참이 되게 해요. 연립방정식의 해 $x = 2$, $y = 4$가 곧 교점의 좌표예요." },
  ],
  still: T.end,
};

/* ───── 그래프 ───── */

const W = coordWindow({ x: [-0.7, 5.6], y: [-1, 11], box: [16, 18, 250, 266] });
const f1 = (x: number) => x + 2;
const f2 = (x: number) => 2 * x;
const END = 5.3;
const MEET = W.P(2, 4);

/* ───── 오른쪽 판 ───── */

const PX = 300;
const ROW = { eq1: 36, eq2: 70, rule: 94, head: 124, r1: 162, r2: 198, verdict: 244 };
const CHECK_X = 452;
/** 동그라미 번호에서 식까지(번호와 식이 붙어 보이지 않게) */
const GAP = 34;

/** 장면마다 오른쪽 판에 쓰는 것: x의 값, 두 식에 넣은 계산, 견주기 */
const SETS = [
  { x: 1, r1: "1 + 2 = 3", r2: "2 \\times 1 = 2", verdict: "3 \\neq 2", same: false, at: 0.8, out: 4.3 },
  { x: 3, r1: "3 + 2 = 5", r2: "2 \\times 3 = 6", verdict: "5 \\neq 6", same: false, at: 6.4, out: 8.7 },
  { x: 2, r1: "2 + 2 = 4", r2: "2 \\times 2 = 4", verdict: "4 = 4", same: true, at: 10.4, out: 13.3 },
];

function Check({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${r2(x - 7)} ${r2(y)}L${r2(x - 2)} ${r2(y + 5)}L${r2(x + 7)} ${r2(y - 6)}`}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ fill: "none", stroke: C.good, strokeWidth: 3 }}
    />
  );
}

export default function M2BikeRentalCross({ t }: AnimProps) {
  // 시간 x: 1시간 → 3시간 → 2시간
  const s = 1 + 2 * seg(t, 4.7, 6.3) - seg(t, 9.1, 10.3);
  const dotsIn = seg(t, 0.3, 0.7);
  // 교점
  const meetIn = seg(t, 11.9, 12.3);
  const ring = pulse(t, 12.0, 0.7);
  // 4장: 두 식에 (2, 4)를 넣는다
  const swap = seg(t, 13.3, 13.6);
  const solIn = seg(t, 14.6, 15.0);
  const guide = seg(t, 15.0, 15.6);
  const tickHi = seg(t, 15.2, 15.6);

  return (
    <g>
      <Axes
        win={W}
        xLabel="x\text{(시간)}"
        yLabel="y\text{(천 원)}"
        xTicks={[1, { at: 2 }, 3, 4, 5]}
        yTicks={[2, { at: 4 }, 6, 8, 10]}
        origin
      />
      {/* 눈금 2(가로)와 4(세로) — 마지막에 교점의 좌표로 물든다 */}
      <Label x={W.X(2)} y={W.Y(0) + 8} size={18} valign="top" color={mix(C.inkSoft, C.good, tickHi)}>
        2
      </Label>
      <Label x={W.X(0) - 9} y={W.Y(4)} size={18} anchor="end" color={mix(C.inkSoft, C.good, tickHi)}>
        4
      </Label>

      <Plot win={W} f={f1} from={0} to={END} color={C.function} />
      <Plot win={W} f={f2} from={0} to={END} color={C.algebra} />
      <Label x={W.X(END) + 8} y={W.Y(f1(END))} size={20} anchor="start" color={C.function} weight="bold">
        ①
      </Label>
      <Label x={W.X(END) - 18} y={W.Y(f2(END)) + 2} size={20} anchor="end" color={C.algebra} weight="bold">
        ②
      </Label>

      {/* 같은 시간 x의 두 점 */}
      <Line from={W.P(s, 0)} to={W.P(s, Math.max(f1(s), f2(s)))} color={C.inkSoft} width={1.8} dashed opacity={dotsIn} />
      <Line from={W.P(0, 4)} to={MEET} color={C.inkSoft} width={1.8} dashed progress={guide} />
      <Fade show={dotsIn}>
        <Dot at={W.P(s, f1(s))} r={6} color={C.function} />
        <Dot at={W.P(s, f2(s))} r={6} color={C.algebra} />
      </Fade>
      <Fade show={meetIn}>
        <circle cx={r2(MEET[0])} cy={r2(MEET[1])} r={r2(11 + 3 * ring)} style={{ fill: "none", stroke: C.good, strokeWidth: 3 }} />
        <MathLabel tex="(2, 4)" x={MEET[0] - 12} y={MEET[1] - 12} size={22} anchor="end" valign="bottom" color={C.good} />
      </Fade>

      {/* 오른쪽 판: 두 식 */}
      <Label x={PX} y={ROW.eq1} size={20} anchor="start" color={C.function} weight="bold">
        ①
      </Label>
      <MathLabel tex="y = x + 2" x={PX + GAP} y={ROW.eq1} size={24} anchor="start" color={C.function} />
      <Label x={PX} y={ROW.eq2} size={20} anchor="start" color={C.algebra} weight="bold">
        ②
      </Label>
      <MathLabel tex="y = 2x" x={PX + GAP} y={ROW.eq2} size={24} anchor="start" color={C.algebra} />
      <Line from={[PX, ROW.rule]} to={[464, ROW.rule]} color={C.inkFaint} width={1.5} />

      {SETS.map(({ x, r1, r2: rTwo, verdict, same, at, out }) => {
        const gone = 1 - seg(t, out, out + 0.3);
        return (
          <g key={x}>
            <Fade show={seg(t, at, at + 0.3) * gone}>
              <MathLabel tex={`x = ${x}`} x={382} y={ROW.head} size={24} />
            </Fade>
            <Fade show={seg(t, at + 0.4, at + 0.7) * gone}>
              <Label x={PX} y={ROW.r1} size={20} anchor="start" color={C.function} weight="bold">
                ①
              </Label>
              <MathLabel tex={r1} x={PX + GAP} y={ROW.r1} size={24} anchor="start" color={C.function} />
            </Fade>
            <Fade show={seg(t, at + 0.8, at + 1.1) * gone}>
              <Label x={PX} y={ROW.r2} size={20} anchor="start" color={C.algebra} weight="bold">
                ②
              </Label>
              <MathLabel tex={rTwo} x={PX + GAP} y={ROW.r2} size={24} anchor="start" color={C.algebra} />
            </Fade>
            <Fade show={seg(t, at + 1.3, at + 1.6) * gone}>
              <MathLabel tex={verdict} x={382} y={ROW.verdict} size={26} color={same ? C.good : C.bad} />
            </Fade>
          </g>
        );
      })}

      {/* 4장: 점 (2, 4)를 두 식에 넣으면 둘 다 참 */}
      <Fade show={swap}>
        <MathLabel tex="(2, 4)\text{를 넣으면}" x={382} y={ROW.head} size={22} />
        <Label x={PX} y={ROW.r1} size={20} anchor="start" color={C.function} weight="bold">
          ①
        </Label>
        <MathLabel tex="4 = 2 + 2" x={PX + GAP} y={ROW.r1} size={24} anchor="start" color={C.function} />
        <Label x={PX} y={ROW.r2} size={20} anchor="start" color={C.algebra} weight="bold">
          ②
        </Label>
        <MathLabel tex="4 = 2 \times 2" x={PX + GAP} y={ROW.r2} size={24} anchor="start" color={C.algebra} />
      </Fade>
      <Fade show={seg(t, 13.8, 14.1)}>
        <Check x={CHECK_X} y={ROW.r1} />
      </Fade>
      <Fade show={seg(t, 14.1, 14.4)}>
        <Check x={CHECK_X} y={ROW.r2} />
      </Fade>
      <Fade show={solIn}>
        <MathLabel tex="x = 2,\; y = 4" x={382} y={ROW.verdict} size={26} color={C.good} />
      </Fade>
    </g>
  );
}
