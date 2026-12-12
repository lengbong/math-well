/**
 * 고3 정적분과 급수 — 오른쪽 끝 막대 합과 왼쪽 끝 막대 합의 차이가 빨간 기둥 하나(높이 1, 폭 1/n)라서,
 * 막대를 가늘게 할수록 두 합이 사이에 낀 실제 넓이로 함께 모인다.
 * y = x², 0 ≤ x ≤ 1. 막대 k의 초록 부분 = 왼쪽 끝 높이 f(x_{k-1}), 빨간 조각 = f(x_{k-1})부터 f(x_k)까지.
 * 1) n = 4: 오른쪽 끝 막대(초록 + 빨강). 오른쪽 수직선에 두 합과 파란 넓이.
 * 2) 빨간 조각을 오른쪽 x = 1.25로 밀면 0부터 1까지 빈틈없이 쌓인 기둥(높이 f(1) − f(0) = 1, 폭 1/4).
 * 3) n = 8, 16: 기둥 높이는 1 그대로, 폭만 1/n로 준다.
 * 4) n = 32, 64: 두 합의 차이 1/n이 0에 다가가 두 점이 파란 넓이로 모인다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Label, Line, MathLabel, Plot, alpha, coordWindow, lerp, pts, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { bars: 0, slide: 3.4, thinner: 8, squeeze: 13.4, end: 17.8 };

export const meta: AnimMeta = {
  title: "오른쪽 끝 합 − 왼쪽 끝 합은 높이 1, 폭 1/n인 빨간 기둥이라, 막대를 가늘게 하면 두 합이 넓이로 모인다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.bars, caption: "막대 4개의 높이를 오른쪽 끝에서 쟀어요. 빨간 조각을 떼면 왼쪽 끝에서 잰 막대예요." },
    { at: T.slide, caption: "빨간 조각을 오른쪽으로 밀어 쌓으면 높이 $1$, 폭 $\\frac{1}{4}$인 기둥이에요. 이것이 두 합의 차이예요." },
    { at: T.thinner, caption: "막대를 8개, 16개로 늘려도 기둥 높이는 $1$ 그대로이고, 폭만 $\\frac{1}{n}$로 줄어요." },
    { at: T.squeeze, caption: "두 합의 차이 $\\frac{1}{n}$이 0에 다가가니, 두 합은 사이에 낀 파란 넓이로 함께 모여요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [-0.1, 1.62], y: [-0.12, 1.22], box: [12, 10, 296, 250] });
const f = (x: number) => x * x;
const TOWER_X = 1.25;

/** 막대 n개의 오른쪽 끝 합, 왼쪽 끝 합 */
const rightSum = (n: number) => ((n + 1) * (2 * n + 1)) / (6 * n * n);
const leftSum = (n: number) => rightSum(n) - 1 / n;

/** 막대 개수가 바뀌는 차례: 나타나는 구간 [a, b], 빨간 조각을 미는 구간(null이면 이미 쌓인 채로 나타남) */
type Stage = { n: number; fadeIn: readonly [number, number]; slide: readonly [number, number] | null };
const STAGES: readonly Stage[] = [
  { n: 4, fadeIn: [-1, -1], slide: [T.slide + 0.2, T.slide + 2.6] },
  { n: 8, fadeIn: [T.thinner + 0.1, T.thinner + 0.6], slide: [T.thinner + 0.8, T.thinner + 1.9] },
  { n: 16, fadeIn: [T.thinner + 2.4, T.thinner + 2.9], slide: [T.thinner + 3.1, T.thinner + 4.2] },
  { n: 32, fadeIn: [T.squeeze + 0.2, T.squeeze + 0.7], slide: null },
  { n: 64, fadeIn: [T.squeeze + 1.2, T.squeeze + 1.7], slide: null },
];

/** 수직선: 막대 넓이의 합 0.2 ~ 0.5 */
const NX = 364;
const NLY = (v: number) => 254 - ((v - 0.2) / 0.3) * 190;

const box = (x0: number, x1: number, y0: number, y1: number): Pt[] => [W.P(x0, y0), W.P(x1, y0), W.P(x1, y1), W.P(x0, y1)];

function slideOf(stage: Stage, t: number, k: number) {
  if (!stage.slide) return 1;
  const [a, b] = stage.slide;
  const dur = (b - a) * 0.45;
  const gap = stage.n > 1 ? (b - a - dur) / (stage.n - 1) : 0;
  // 오른쪽 막대의 조각부터 민다
  return stagger(t, a, gap, dur, stage.n - k);
}

export default function H3RiemannRedTower({ t }: AnimProps) {
  const ops = STAGES.map((s, i) => {
    const inn = i === 0 ? 1 : seg(t, s.fadeIn[0], s.fadeIn[1]);
    const next = STAGES[i + 1];
    const out = next ? seg(t, next.fadeIn[0], next.fadeIn[1]) : 0;
    return inn * (1 - out);
  });
  let R = rightSum(4);
  let L = leftSum(4);
  for (const s of STAGES.slice(1)) {
    const p = seg(t, s.fadeIn[0], s.fadeIn[1]);
    R = lerp(R, rightSum(s.n), p);
    L = lerp(L, leftSum(s.n), p);
  }
  const dotR = seg(t, T.bars + 0.8, T.bars + 1.3);
  const dotL = seg(t, T.bars + 1.6, T.bars + 2.1);
  const area = seg(t, T.bars + 2.4, T.bars + 2.9);
  const guide = seg(t, T.slide + 2.4, T.slide + 2.8);
  const land = seg(t, T.squeeze + 2, T.squeeze + 2.5);

  const midY = (NLY(R) + NLY(L)) / 2;
  const rY = Math.min(NLY(R), midY - 11);
  const lY = Math.max(NLY(L), midY + 11);

  return (
    <g>
      {/* 파란 땅 */}
      <polygon points={pts([W.P(0, 0), ...Array.from({ length: 41 }, (_, i) => W.P(i / 40, f(i / 40))), W.P(1, 0)])} style={{ fill: alpha(C.function, 0.14) }} />
      <Axes win={W} color={C.inkSoft} width={1.5} xLabel="x" yLabel="y" xTicks={[{ at: 1, label: "1" }]} yTicks={[{ at: 1, label: "1" }]} />

      {/* 막대들 */}
      {STAGES.map((s, i) => {
        const op = ops[i];
        if (op <= 0.001) return null;
        const dx = 1 / s.n;
        const sw = s.n <= 8 ? 1.2 : s.n <= 16 ? 0.8 : 0.4;
        const done = s.slide ? seg(t, s.slide[1], s.slide[1] + 0.4) : 1;
        const towerW = W.X(TOWER_X + dx) - W.X(TOWER_X);
        return (
          <g key={s.n} opacity={r2(op)}>
            {Array.from({ length: s.n }, (_, j) => {
              const k = j + 1;
              const lo = f((k - 1) * dx);
              const hi = f(k * dx);
              const x0 = lerp((k - 1) * dx, TOWER_X, slideOf(s, t, k));
              return (
                <g key={k}>
                  {lo > 0 && <polygon points={pts(box((k - 1) * dx, k * dx, 0, lo))} style={{ fill: alpha(C.geometry, 0.42), stroke: C.geometry, strokeWidth: sw }} />}
                  <polygon points={pts(box(x0, x0 + dx, lo, hi))} style={{ fill: alpha(C.bad, k % 2 ? 0.62 : 0.4), stroke: C.bad, strokeWidth: sw }} />
                </g>
              );
            })}
            {/* 기둥의 높이와 폭 */}
            <g opacity={r2(done)}>
              <Label x={W.X(TOWER_X + dx / 2)} y={W.Y(1) - 8} size={18} color={C.bad} valign="bottom">
                높이 1
              </Label>
              <Line from={[W.X(TOWER_X), W.Y(0) + 6]} to={[W.X(TOWER_X + dx), W.Y(0) + 6]} color={C.brand} width={towerW > 6 ? 4 : 3} />
              <MathLabel tex={`\\frac{1}{${s.n}}`} x={W.X(TOWER_X + dx / 2)} y={W.Y(0) + 13} size={18} color={C.brand} valign="top" />
            </g>
          </g>
        );
      })}

      <Line from={W.P(1, 1)} to={W.P(TOWER_X, 1)} color={C.bad} width={1.5} dashed opacity={r2(guide)} />
      <Plot win={W} f={f} from={0} to={1} color={C.function} width={3} />
      <MathLabel tex="y = x^{2}" x={W.X(0.35)} y={W.Y(0.75)} size={20} color={C.function} valign="middle" />

      {/* 막대 개수 */}
      {STAGES.map((s, i) =>
        ops[i] > 0.001 ? (
          <Label key={s.n} x={W.X(0.42)} y={36} size={20} color={C.ink} opacity={r2(ops[i])} valign="middle">
            {`막대 ${s.n}개`}
          </Label>
        ) : null,
      )}

      {/* 수직선: 두 합과 넓이 */}
      <Label x={410} y={26} size={18} color={C.ink} valign="middle">
        막대 넓이의 합
      </Label>
      <Line from={[NX, NLY(0.2)]} to={[NX, NLY(0.5)]} color={C.inkSoft} width={2} />
      <Line from={[NX, NLY(L)]} to={[NX, NLY(R)]} color={C.bad} width={5} opacity={r2(dotL)} />
      <g opacity={r2(area)}>
        <Line from={[NX - (8 + 4 * land), NLY(1 / 3)]} to={[NX + 8 + 4 * land, NLY(1 / 3)]} color={C.function} width={3 + land} />
        <Label x={NX - 16} y={NLY(1 / 3)} size={18} color={C.function} anchor="end" valign="middle">
          넓이
        </Label>
      </g>
      <g opacity={r2(dotR)}>
        <Dot at={[NX, NLY(R)]} r={6} color={C.geometry} />
        <Label x={NX + 12} y={rY - 22} size={18} color={C.geometry} anchor="start" valign="middle">
          오른쪽 끝 합
        </Label>
        <Label x={NX + 12} y={rY} size={18} color={C.ink} anchor="start" valign="middle">
          {R.toFixed(3)}
        </Label>
      </g>
      <g opacity={r2(dotL)}>
        <Dot at={[NX, NLY(L)]} r={6} color={C.geometry} />
        <Label x={NX + 12} y={lY} size={18} color={C.ink} anchor="start" valign="middle">
          {L.toFixed(3)}
        </Label>
        <Label x={NX + 12} y={lY + 22} size={18} color={C.geometry} anchor="start" valign="middle">
          왼쪽 끝 합
        </Label>
      </g>
    </g>
  );
}
