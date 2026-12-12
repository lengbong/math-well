/**
 * 고2 지수·로그 방정식과 부등식 — 지수부등식(exp-inequality).
 * 곡선 y = 2ˣ와 가로선 y = 4가 만나는 점의 x좌표 2가 2ˣ = 4의 해, 곡선이 가로선보다 위인 곳(초록) x > 2가 2ˣ > 4의 해.
 * (1/2)ˣ = 2⁻ˣ라 y = (1/2)ˣ는 y = 2ˣ를 y축 거울에 뒤집은 곡선이다. 높이는 그대로, 좌우만 바뀌어
 * 위인 곳이 왼쪽(x < −2)으로 간다 → 밑이 1보다 작으면 부등호 방향이 바뀐다.
 * 색은 위젯(H2ExpFnCrossing)과 같게: 곡선 = 파랑, 가로선 = 금색, 만나는 점 = 초록(geometry), 위인 곳·띠 = 초록(good).
 * 거울(y축)과 뒤집기 화살표 = 보라.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Line, MathLabel, coordWindow, ease, measureTex, mix, pathOf, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { meet: 0, above: 3.5, flip: 8, flipped: 13, end: 17.5 };

export const meta: AnimMeta = {
  title: "y = 2ˣ를 y축 거울에 뒤집으면 y = (1/2)ˣ: 가로선보다 위인 곳이 오른쪽에서 왼쪽으로",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.meet, caption: "곡선 $y = 2^{x}$와 가로선 $y = 4$가 만나는 점의 $x$좌표는 2예요. 그래서 $2^{x} = 4$의 해는 $x = 2$예요." },
    { at: T.above, caption: "곡선이 가로선보다 위인 곳(초록)은 만나는 점의 오른쪽이에요. 그래서 $2^{x} > 4$의 해는 $x > 2$예요." },
    {
      at: T.flip,
      caption: "$\\left(\\frac{1}{2}\\right)^{x} = 2^{-x}$라 곡선을 $y$축 거울에 뒤집으면 $y = \\left(\\frac{1}{2}\\right)^{x}$예요. 높이는 그대로, 좌우만 바뀌어요.",
    },
    { at: T.flipped, caption: "이제 가로선보다 위인 곳은 왼쪽, 곧 $x < -2$예요. 밑이 1보다 작은 $\\frac{1}{2}$이라 부등호 방향이 바뀌었어요." },
  ],
  still: T.end,
};

/* ───────── 좌표평면 ───────── */

const W = coordWindow({ x: [-4.5, 4.5], y: [-0.5, 9], box: [10, 10, 460, 190] });
const K = 4; // 가로선 높이
const ROOT = 2; // 2ˣ = 4의 해
const X_MIN = W.x[0];
const X_MAX = W.x[1];
const X_TOP = Math.log2(W.y[1]); // 곡선이 창 위로 나가는 x
const AXIS_Y = W.Y(0);

/** y = 2ˣ의 x ∈ [a, b] 부분을 좌우로 c배 한 선(c = 1 그대로, c = −1 y축 거울에 뒤집힘) */
function curvePath(c: number, a: number, b: number): string {
  if (b - a < 1e-3) return "";
  const n = Math.max(2, Math.ceil((160 * (b - a)) / (X_TOP - X_MIN)));
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    pts.push(W.P(x * c, 2 ** x));
  }
  return pathOf(pts);
}

/* ───────── 아래 두 식 ───────── */

const FACT_Y = 258;
const FACT_SIZE = 22;
const RIGHT_TEX = "2^{x} > 4 \\;\\Leftrightarrow\\; \\textcolor{good}{x > 2}";
const LEFT_TEX = "\\left(\\frac{1}{2}\\right)^{x} > 4 \\;\\Leftrightarrow\\; \\textcolor{good}{x < -2}";
const RIGHT_X = 372;
const LEFT_X = 118;
/** 식 오른쪽 끝의 해(x > 2, x < −2) 뒤에 까는 판 */
function pillOf(cx: number, tex: string, sol: string) {
  const w = measureTex(tex, FACT_SIZE).width;
  const sw = measureTex(sol, FACT_SIZE).width;
  return { x: cx + w / 2 - sw - 7, w: sw + 14 };
}
const RIGHT_PILL = pillOf(RIGHT_X, RIGHT_TEX, "x > 2");
const LEFT_PILL = pillOf(LEFT_X, LEFT_TEX, "x < -2");

interface Copy {
  c: number;
  draw: number;
  hi: number;
  band: number;
  meet: number;
  drop: number;
  hollow: number;
}

/** 곡선 한 벌: 띠 · 곡선 · 위인 곳 · 만나는 점과 내린 선 */
function CurveSet({ c, draw, hi, band, meet, drop, hollow }: Copy) {
  const P = W.P(ROOT * c, K);
  return (
    <g>
      {band > 0 && (
        <line
          x1={W.X(ROOT * c)}
          x2={W.X((ROOT + (X_MAX - ROOT) * band) * c)}
          y1={AXIS_Y}
          y2={AXIS_Y}
          opacity={0.55}
          style={{ stroke: C.good, strokeWidth: 8 }}
        />
      )}
      <path d={curvePath(c, X_MIN, X_MIN + (X_TOP - X_MIN) * draw)} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 3 }} />
      <path
        d={curvePath(c, ROOT, ROOT + (X_TOP - ROOT) * hi)}
        fill="none"
        strokeLinecap="round"
        opacity={0.85}
        style={{ stroke: C.good, strokeWidth: 6 }}
      />
      <Line from={P} to={W.P(ROOT * c, 0)} color={C.geometry} width={1.5} dashed progress={drop} />
      {meet > 0 && <circle cx={P[0]} cy={P[1]} r={6} opacity={meet} style={{ fill: mix(C.geometry, C.paper, hollow), stroke: C.geometry, strokeWidth: 2.5 }} />}
    </g>
  );
}

export default function H2ExpIneqFlip({ t }: AnimProps) {
  // 1장: 곡선과 가로선이 만나는 점(곡선은 표지부터 있다)
  const draw = seg(t, -0.6, -0.1);
  const expLabel = seg(t, -0.6, -0.1);
  const line = seg(t, 0.3, 1.0, ease.inOut);
  const lineLabel = seg(t, 0.8, 1.1);
  const meet = seg(t, 1.2, 1.5);
  const drop = seg(t, 1.4, 1.8);
  const tick2 = seg(t, 1.7, 2.0);

  // 2장: 가로선보다 위인 곳
  const hi = seg(t, 3.8, 4.6, ease.inOut);
  const hollow = seg(t, 3.8, 4.1);
  const band = seg(t, 4.8, 5.8, ease.inOut);
  const rightFact = seg(t, 6.2, 6.7);

  // 3장: y축 거울에 뒤집기
  const ghost = seg(t, 8.2, 8.5);
  const mirror = seg(t, 8.3, 8.7);
  const flipArrow = seg(t, 8.5, 8.9, ease.out);
  const dim = seg(t, 8.7, 9.0);
  const flip = seg(t, 9.0, 11.0, ease.linear); // cos가 천천히 출발·멈춤을 맡는다
  const c = Math.cos(Math.PI * flip);
  const tickNeg2 = seg(t, 10.9, 11.2);
  const halfLabel = seg(t, 11.2, 11.6);

  // 4장: 부등호 방향
  const leftFact = seg(t, 13.3, 13.8);
  const pills = seg(t, 14.2, 14.6);

  return (
    <g>
      {/* 뒤집기 전 모습(흐리게 남김) */}
      {ghost > 0 && (
        <g opacity={0.3 * ghost}>
          <CurveSet c={1} draw={1} hi={1} band={1} meet={1} drop={1} hollow={1} />
        </g>
      )}

      {/* 축 */}
      <Line from={[W.left, AXIS_Y]} to={[W.right, AXIS_Y]} color={C.inkFaint} width={1.5} />
      <Line from={W.P(0, W.y[0])} to={W.P(0, W.y[1])} color={C.inkFaint} width={1.5} />
      <Line from={W.P(0, W.y[0])} to={W.P(0, W.y[1])} color={C.algebra} width={2.5} dashed opacity={mirror} />
      {[-ROOT, ROOT].map((v) => (
        <line key={v} x1={W.X(v)} x2={W.X(v)} y1={AXIS_Y - 5} y2={AXIS_Y + 5} style={{ stroke: C.inkFaint, strokeWidth: 1.5 }} />
      ))}
      <MathLabel tex="-2" x={W.X(-ROOT)} y={AXIS_Y + 8} size={18} valign="top" color={mix(C.inkSoft, C.geometry, tickNeg2)} />
      <MathLabel tex="2" x={W.X(ROOT)} y={AXIS_Y + 8} size={18} valign="top" color={mix(C.inkSoft, C.geometry, tick2 * (1 - 0.6 * flip))} />

      {/* 가로선 y = 4 */}
      <Line from={W.P(X_MIN, K)} to={W.P(X_MAX, K)} color={C.gold} width={2.5} progress={line} />
      <MathLabel tex="y = 4" x={16} y={W.Y(K) - 14} size={20} anchor="start" valign="middle" color={C.gold} opacity={lineLabel} />

      {/* 움직이는 곡선 */}
      <CurveSet c={c} draw={draw} hi={hi} band={band} meet={meet} drop={drop} hollow={hollow} />
      <MathLabel tex="y = 2^{x}" x={360} y={52} size={22} anchor="end" valign="middle" color={C.function} opacity={expLabel * (1 - 0.65 * dim)} />
      <MathLabel tex="y = \left(\frac{1}{2}\right)^{x}" x={126} y={60} size={22} anchor="start" valign="middle" color={C.function} opacity={halfLabel} />

      {/* 뒤집기 화살표 */}
      <Arrow from={W.P(1.1, 8.6)} to={W.P(-1.1, 8.6)} color={C.algebra} width={2.5} head="both" headSize={8} progress={flipArrow} />

      {/* 아래 두 식: 해 뒤에 판 */}
      <rect x={RIGHT_PILL.x} y={FACT_Y - 15} width={RIGHT_PILL.w} height={30} rx={8} opacity={pills} style={{ fill: C.goodSoft }} />
      <rect x={LEFT_PILL.x} y={FACT_Y - 15} width={LEFT_PILL.w} height={30} rx={8} opacity={pills} style={{ fill: C.goodSoft }} />
      <MathLabel tex={RIGHT_TEX} x={RIGHT_X} y={FACT_Y} size={FACT_SIZE} valign="axis" color={C.ink} opacity={rightFact} />
      <MathLabel tex={LEFT_TEX} x={LEFT_X} y={FACT_Y} size={FACT_SIZE} valign="axis" color={C.ink} opacity={leftFact} />
    </g>
  );
}
