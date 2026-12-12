/**
 * 고1 무리함수 — 정사각형 텃밭의 넓이 x와 한 변 y (mirror-of-square).
 * 한 변을 1 → 2 → 3 → 4 m로 늘리면 넓이는 1 → 4 → 9 → 16 m²(1 m² 칸을 실제로 센다).
 * (넓이, 한 변)을 점으로 찍으면 (1, 1), (4, 2), (9, 3), (16, 4) — 이으면 y = √x.
 * 마지막: 16 m² 텃밭은 4 m² 텃밭 네 개, 한 변은 2 m + 2 m → 넓이가 네 배면 한 변은 두 배.
 * 색은 도입 위젯과 같게: 넓이 = 초록, 한 변 = 파랑, 곡선 = 파랑.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, Brace, C, Dot, Line, MathLabel, Plot, coordWindow, lerp, pulse, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, two: 2.6, more: 6.3, curve: 12.0, four: 14.9, end: 18.2 };

export const meta: AnimMeta = {
  title: "정사각형 텃밭 — (넓이, 한 변)을 찍으면 y = √x, 넓이가 네 배면 한 변은 두 배",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.one, caption: "넓이 $1$ m², 한 변 $1$ m인 텃밭이에요. (넓이, 한 변)을 점 $(1, 1)$로 찍어요." },
    { at: T.two, caption: "한 변을 $2$ m로 늘리면 넓이는 $4$ m²예요. 점 $(4, 2)$를 찍어요." },
    { at: T.more, caption: "$3$ m이면 $9$ m², $4$ m이면 $16$ m²예요. 넓이가 한 변보다 훨씬 빨리 커져요." },
    { at: T.curve, caption: "점들을 이으면 넓이 $x$로 한 변 $y$를 찾는 곡선 $y = \\sqrt{x}$예요." },
    { at: T.four, caption: "$16$ m² 텃밭 안에 $4$ m² 텃밭이 네 개예요. 넓이는 네 배, 한 변은 두 배예요." },
  ],
  still: T.end,
};

/* ───── 텃밭(왼쪽) ───── */
const U = 50; // 1 m = 50
const GX = 26; // 텃밭 왼쪽 아래 모서리
const GY = 252;

/** 한 변이 자라는 때 */
const GROW = [
  { from: 1, to: 2, at: T.two + 0.2, dur: 1.1 },
  { from: 2, to: 3, at: T.more + 0.2, dur: 1.0 },
  { from: 3, to: 4, at: T.more + 2.8, dur: 1.0 },
];

/** 점을 찍는 때(초록 막대 → 파란 막대 → 점) */
const PLACE = [
  { s: 1, at: 0.4 },
  { s: 2, at: T.two + 1.5 },
  { s: 3, at: T.more + 1.3 },
  { s: 4, at: T.more + 3.9 },
];
const PLACE_DUR = 1.1;

function sideAt(t: number): number {
  let s = 1;
  for (const g of GROW) {
    const p = seg(t, g.at, g.at + g.dur);
    if (p > 0) s = lerp(g.from, g.to, p);
  }
  return s;
}

/** 한 변 s의 글(넓이·한 변)이 보이는 정도 */
function stopOpacity(t: number, i: number): number {
  const arrive = i === 0 ? null : GROW[i - 1].at + GROW[i - 1].dur;
  const leave = i < GROW.length ? GROW[i].at : null;
  const shown = arrive == null ? 1 : seg(t, arrive, arrive + 0.3);
  const gone = leave == null ? 0 : seg(t, leave - 0.2, leave);
  return Math.min(shown, 1 - gone);
}

/* ───── 그래프(오른쪽) ───── */
const W = coordWindow({ x: [0, 18.5], y: [0, 4.8], box: [272, 26, 186, 230] });

export default function H1IrrationalGardenSide({ t }: AnimProps) {
  const s = sideAt(t);
  const size = s * U;
  const top = GY - size;

  const lines: number[] = [];
  for (let k = 1; k < s - 1e-6; k++) lines.push(k);

  const curve = seg(t, T.curve + 0.2, T.curve + 1.6);
  const curveName = seg(t, T.curve + 1.4, T.curve + 1.8);
  const quads = seg(t, T.four + 0.2, T.four + 0.8);
  const halves = seg(t, T.four + 0.8, T.four + 1.4);
  const again = seg(t, T.four + 0.2, T.four + 0.7);

  const ay = W.Y(0);

  return (
    <g>
      {/* ── 텃밭 ── */}
      <rect x={GX} y={top} width={size} height={size} style={{ fill: C.geometrySoft, stroke: C.geometry, strokeWidth: 2.5 }} />
      {lines.map((k) => (
        <g key={k}>
          <Line from={[GX + k * U, top]} to={[GX + k * U, GY]} color={C.geometry} width={1.2} opacity={0.5} />
          <Line from={[GX, GY - k * U]} to={[GX + size, GY - k * U]} color={C.geometry} width={1.2} opacity={0.5} />
        </g>
      ))}
      {/* 한 변(아래 가장자리) */}
      <Line from={[GX, GY]} to={[GX + size, GY]} color={C.function} width={4} />

      {/* 4 m² 텃밭 네 개 */}
      {quads > 0 && (
        <g opacity={quads}>
          <Line from={[GX + 2 * U, GY - 4 * U]} to={[GX + 2 * U, GY]} color={C.geometry} width={3.5} />
          <Line from={[GX, GY - 2 * U]} to={[GX + 4 * U, GY - 2 * U]} color={C.geometry} width={3.5} />
          {[
            [1, 1],
            [3, 1],
            [1, 3],
            [3, 3],
          ].map(([i, j]) => (
            <MathLabel key={`${i}${j}`} tex="4\text{ m}^2" x={GX + i * U} y={GY - j * U} size={22} color={C.geometry} halo />
          ))}
        </g>
      )}

      {/* 넓이·한 변 글 */}
      {[1, 2, 3, 4].map((k, i) => {
        const o = stopOpacity(t, i) * (k === 4 ? 1 - halves : 1);
        return o > 0.01 ? (
          <MathLabel key={`side${k}`} tex={`\\text{한 변 }${k}\\text{ m}`} x={GX + (k * U) / 2} y={GY + 20} size={20} color={C.function} opacity={o} />
        ) : null;
      })}
      {[1, 2, 3, 4].map((k, i) => {
        const o = stopOpacity(t, i);
        return o > 0.01 ? (
          <MathLabel key={`area${k}`} tex={`\\text{넓이 }${k * k}\\text{ m}^2`} x={k === 1 ? GX : GX + (k * U) / 2} y={GY - k * U - 18} size={20} color={C.geometry} opacity={o} anchor={k === 1 ? "start" : "middle"} />
        ) : null;
      })}
      {halves > 0 && (
        <g opacity={halves}>
          <Brace from={[GX, GY + 6]} to={[GX + 2 * U, GY + 6]} color={C.function} label="2 m" />
          <Brace from={[GX + 2 * U, GY + 6]} to={[GX + 4 * U, GY + 6]} color={C.function} label="2 m" />
        </g>
      )}

      {/* ── 그래프 ── */}
      <Axes win={W} xLabel="x" yLabel="y" xTicks={[4, 8, 12, 16]} yTicks={[1, 2, 3, 4]} />
      <Plot win={W} f={Math.sqrt} from={0} to={18.5} progress={curve} />
      {curveName > 0 && <MathLabel tex="y = \sqrt{x}" x={W.X(12) + 8} y={W.Y(Math.sqrt(12)) + 24} size={24} color={C.function} opacity={curveName} anchor="start" halo />}

      {PLACE.map(({ s: k, at }, i) => {
        const x = k * k;
        const gBar = seg(t, at, at + 0.45);
        const bBar = seg(t, at + 0.45, at + 0.9);
        const dot = seg(t, at + 0.8, at + PLACE_DUR);
        const barFade = i + 1 < PLACE.length ? 1 - seg(t, PLACE[i + 1].at - 0.5, PLACE[i + 1].at - 0.1) : 1 - seg(t, T.curve, T.curve + 0.4);
        const labelOn = Math.max(dot * barFade, k === 2 || k === 4 ? again : 0);
        if (gBar <= 0) return null;
        const lx = k === 4 ? W.X(x) - 12 : W.X(x) + 10;
        const ly = k === 4 ? W.Y(k) - 16 : W.Y(k) + 16;
        return (
          <g key={k}>
            {barFade > 0.01 && (
              <g opacity={barFade}>
                <Line from={[W.X(0), ay]} to={[W.X(lerp(0, x, gBar)), ay]} color={C.geometry} width={5} />
                {bBar > 0 && <Line from={[W.X(x), ay]} to={[W.X(x), W.Y(lerp(0, k, bBar))]} color={C.function} width={4} />}
              </g>
            )}
            {dot > 0 && <Dot at={W.P(x, k)} r={5.5 + 1.5 * pulse(t, at + 0.8, 0.6)} color={C.function} ring opacity={dot} />}
            {labelOn > 0.01 && (
              <MathLabel tex={`(${x}, ${k})`} x={lx} y={ly} size={20} color={C.ink} opacity={labelOn} anchor={k === 4 ? "end" : "start"} halo />
            )}
          </g>
        );
      })}
    </g>
  );
}
