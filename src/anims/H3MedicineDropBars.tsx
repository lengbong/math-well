/**
 * 고3 여러 가지 함수의 그래프와 활용 — 약이 가장 많은 때와 가장 빠르게 줄어드는 때(with-exponential).
 * 몸속 약의 양 y = xe^(−x)(가로는 시간 x). 펜이 곡선을 그린 뒤
 * x = 1: 접선이 가로선인 꼭대기(가장 많음 — 값은 적지 않는다. 바로 뒤 확인 문제가 극댓값을 묻는다).
 * x = 1부터 0.5마다 줄어든 양을 보라 막대로 세우면 0.033, 0.064, 0.066, 0.056, … — 커지다가 작아진다.
 * 가장 많이 줄어든 두 구간(1.5~2, 2~2.5)이 만나는 x = 2에서 접선이 가장 가파르다(f′(2) = −e^(−2)이 f′의 최솟값).
 * 마지막: x < 2는 뚜껑(위로 볼록, 주황), x > 2는 컵(아래로 볼록, 초록), x = 2가 변곡점(분홍) — 위젯 H3DiffMethodConcavity와 같은 색.
 * 세로는 양을 크게 보이려고 늘였다(가로·세로 1의 길이가 다르다). 가장 가파른 곳·막대의 크기 순서는 그대로다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Fade, Label, MathLabel, Plot, coordWindow, mix, plotPath, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { curve: 0, peak: 3.4, drops: 7.2, steep: 12.4, bend: 15.6, end: 19.5 };

export const meta: AnimMeta = {
  title: "약의 양 y = xe^(−x)는 x = 1에서 가장 많고, 0.5마다 줄어든 양은 x = 2 근처에서 가장 커서 그곳이 위로 볼록에서 아래로 볼록으로 바뀌는 변곡점이다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.curve, caption: "약을 먹은 뒤 몸속 약의 양을 $y = xe^{-x}$로 그려요. 가로는 시간 $x$예요." },
    { at: T.peak, caption: "$x = 1$에서 약이 가장 많아요. 접선이 가로선이 되는 꼭대기예요." },
    { at: T.drops, caption: "$x = 1$부터 $0.5$마다 줄어든 양을 보라 막대로 세워요. 커지다가 다시 작아져요." },
    { at: T.steep, caption: "가장 많이 줄어든 두 구간이 만나는 $x = 2$에서 접선이 가장 가팔라요. 가장 빠르게 줄어드는 때예요." },
    { at: T.bend, caption: "$x = 2$ 앞은 뚜껑, 뒤는 컵이에요. 가장 빠르게 줄어드는 곳이 변곡점이에요." },
  ],
  still: T.end,
};

const f = (x: number) => x * Math.exp(-x);
const df = (x: number) => (1 - x) * Math.exp(-x);
const G = coordWindow({ x: [-0.35, 5.45], y: [-0.045, 0.44], box: [40, 14, 420, 244] });

const LID = C.number;
const CUP = C.geometry;
const TAN = C.function;
const BAR = C.algebra;
const INFL = C.data;

/** 0.5마다의 구간(x = 1부터) */
const STEPS = Array.from({ length: 8 }, (_, i) => {
  const a = 1 + 0.5 * i;
  const b = a + 0.5;
  return { i, a, b, fa: f(a), fb: f(b) };
});
/** 가장 많이 줄어든 두 구간: [1.5, 2], [2, 2.5] */
const BIG = new Set([1, 2]);

/** x = a에서의 접선(가로 [a − w, a + w]) */
function Tangent({ a, w, opacity = 1 }: { a: number; w: number; opacity?: number }) {
  const y = (x: number) => f(a) + df(a) * (x - a);
  return (
    <line
      x1={r2(G.X(a - w))}
      y1={r2(G.Y(y(a - w)))}
      x2={r2(G.X(a + w))}
      y2={r2(G.Y(y(a + w)))}
      strokeLinecap="round"
      opacity={opacity}
      style={{ stroke: TAN, strokeWidth: 2.5 }}
    />
  );
}

export default function H3MedicineDropBars({ t }: AnimProps) {
  // 1. 펜이 곡선을 그린다
  const pen = seg(t, 0.4, 2.9, (p) => p);
  // 2. 꼭대기
  const peak = seg(t, 3.7, 4.1);
  const peakTan = seg(t, 4.2, 4.9);
  const peakFade = 1 - seg(t, 7.3, 7.7);
  // 3. 막대
  const bar = (i: number) => stagger(t, 7.7, 0.45, 0.45, i);
  // 4. 가장 큰 막대 둘 · x = 2의 접선
  const big = seg(t, 12.7, 13.2);
  const steepTan = seg(t, 13.3, 14.1);
  // 5. 뚜껑과 컵, 변곡점
  const color = seg(t, 15.9, 16.7);
  const infl = seg(t, 16.8, 17.2);
  const words = seg(t, 17.2, 17.7);
  const barsFade = 1 - 0.55 * seg(t, 15.9, 16.4);

  return (
    <g>
      <Axes win={G} xLabel="x" yLabel="y" xTicks={[1, 2, 3, 4, 5]} origin />
      <MathLabel tex="y = xe^{-x}" x={G.X(3.9)} y={G.Y(0.36)} color={C.ink} />

      {/* 곡선(앞으로 그릴 자리는 점선) */}
      <Plot win={G} f={f} from={0} to={5} color={C.inkFaint} width={1.6} dashed opacity={1 - pen} />
      <Plot win={G} f={f} from={0} to={5} progress={pen} color={C.ink} width={3} />
      <Fade show={color}>
        <path d={plotPath(G, f, 0, 2)} fill="none" strokeLinecap="round" style={{ stroke: LID, strokeWidth: 4 }} />
        <path d={plotPath(G, f, 2, 5)} fill="none" strokeLinecap="round" style={{ stroke: CUP, strokeWidth: 4 }} />
      </Fade>

      {/* 2. 꼭대기: 접선이 가로선 */}
      <Fade show={peak}>
        <line x1={r2(G.X(1))} y1={r2(G.Y(f(1)))} x2={r2(G.X(1))} y2={r2(G.Y(0))} strokeDasharray="4 5" style={{ stroke: C.inkFaint, strokeWidth: 1.5 }} />
      </Fade>
      <Fade show={peakTan * peakFade}>
        <Tangent a={1} w={0.62} />
      </Fade>
      <Fade show={peak}>
        <Dot at={G.P(1, f(1))} r={5.5} color={C.ink} />
      </Fade>

      {/* 3. 0.5마다 줄어든 양 */}
      {STEPS.map((s) => {
        const p = bar(s.i);
        if (p <= 0) return null;
        // 금색 강조는 4장에서만 — 5장의 뚜껑(주황)과 같은 색이라 뚜껑·컵을 칠할 때 보라로 돌린다
        const hot = BIG.has(s.i) ? big * (1 - color) : 0;
        const col = mix(BAR, C.gold, hot);
        return (
          <g key={s.i} opacity={barsFade}>
            <line x1={r2(G.X(s.a))} y1={r2(G.Y(s.fa))} x2={r2(G.X(s.a + 0.5 * p))} y2={r2(G.Y(s.fa))} strokeDasharray="4 4" style={{ stroke: mix(C.inkSoft, C.gold, hot), strokeWidth: 1.5 + hot }} />
            <line
              x1={r2(G.X(s.b))}
              y1={r2(G.Y(s.fa))}
              x2={r2(G.X(s.b))}
              y2={r2(G.Y(s.fa + (s.fb - s.fa) * p))}
              strokeLinecap="butt"
              style={{ stroke: col, strokeWidth: 7 }}
            />
          </g>
        );
      })}

      {/* 4. x = 2의 접선 */}
      <Fade show={steepTan * (1 - 0.6 * color)}>
        <Tangent a={2} w={0.8} />
      </Fade>
      <Fade show={big}>
        <line x1={r2(G.X(2))} y1={r2(G.Y(f(2)))} x2={r2(G.X(2))} y2={r2(G.Y(0))} strokeDasharray="4 5" style={{ stroke: C.inkFaint, strokeWidth: 1.5 }} />
      </Fade>

      {/* 5. 변곡점, 뚜껑·컵 */}
      <Fade show={infl}>
        <Dot at={G.P(2, f(2))} r={6} color={INFL} />
        <Label x={G.X(2) - 12} y={G.Y(f(2)) + 20} size={20} anchor="end" color={INFL} weight="bold" halo>
          변곡점
        </Label>
      </Fade>
      <Fade show={words}>
        <Label x={G.X(0.62)} y={G.Y(0.36)} size={20} anchor="end" color={LID} weight="bold">
          뚜껑
        </Label>
        <Label x={G.X(4.3)} y={G.Y(0.16)} size={20} color={CUP} weight="bold">
          컵
        </Label>
      </Fade>

    </g>
  );
}
