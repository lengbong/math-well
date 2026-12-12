/**
 * 고1 이차부등식 — 양변에 −1을 곱하면 그래프가 x축에 대해 뒤집히고, 부등호도 뒤집혀야 같은 해를 가리킨다.
 * 레슨 도입의 떡볶이 이익 y = −x² + 6x − 5 = −(x − 1)(x − 5) (최댓값 4, x = 3)를 그대로 쓴다.
 * −x² + 6x − 5 > 0 ⇔ x² − 6x + 5 < 0, 해는 둘 다 1 < x < 5.
 * 높이 막대: x = 3에서 4 → −4, x = 6에서 −5 → 5.
 * 색은 레슨 위젯(QuadIneqShadowStrip)과 같다: 포물선 파랑, x축 위 초록, 아래 빨강, 해의 띠는 고른 쪽 색.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, MathLabel, alpha, clamp01, coordWindow, lerp, measureTex, mix, pathOf, pulse, r2, seg } from "@/anims/kit";
import type { Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { profit: 0, flip: 3.5, sign: 8, same: 11.5, insight: 15, end: 18.5 };

export const meta: AnimMeta = {
  title: "−1을 곱하면 포물선이 x축에 대해 뒤집히지만 x축과 만나는 점은 그대로라, 부등호를 함께 뒤집으면 해가 같아요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.profit, caption: "이익 $-x^2 + 6x - 5$가 0보다 큰 곳은 포물선이 $x$축 위인 $1 < x < 5$예요." },
    { at: T.flip, caption: "양변에 $-1$을 곱하면 높이마다 부호가 바뀌어요. 그래프가 $x$축에 대해 위아래로 뒤집혀요." },
    { at: T.sign, caption: "1과 5 사이는 이제 $x$축 아래(빨강)예요. 그래서 빈칸에는 $<$가 들어가요." },
    { at: T.same, caption: "$x$축과 만나는 1과 5는 그대로라, 해는 똑같이 $1 < x < 5$예요." },
    { at: T.insight, caption: "음수를 곱하면 그래프가 뒤집혀요. 부등호도 함께 뒤집어야 같은 해를 가리켜요." },
  ],
  still: T.end,
};

/* ───── 그래프 ───── */

const W = coordWindow({ x: [-0.6, 6.9], y: [-6.5, 6.5], box: [30, 44, 420, 196] });
const AXIS_Y = W.Y(0);
const f = (x: number) => -x * x + 6 * x - 5;
/** 창 안에 들어오는 x 범위(|f| ≤ 6.5) */
const XS = 3 - Math.sqrt(10.5);
const XE = 3 + Math.sqrt(10.5);
const N = 160;

function curve(k: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const x = lerp(XS, XE, i / N);
    out.push(W.P(x, k * f(x)));
  }
  return out;
}

/** 곡선과 x축 사이(x0 ~ x1)를 칠한 다각형 */
function fillBetween(k: number, x0: number, x1: number): string {
  const top: Pt[] = [];
  for (let i = 0; i <= 40; i++) {
    const x = lerp(x0, x1, i / 40);
    top.push(W.P(x, k * f(x)));
  }
  return pathOf([[W.X(x0), AXIS_Y], ...top, [W.X(x1), AXIS_Y]], true);
}

/* ───── 해의 띠 ───── */

const STRIP_Y = 266;

/* ───── 위쪽 식 ───── */

const EQ_X = 40;
const EQ_Y = 22;
const BOTH_TEX = "-x^2 + 6x - 5 \\textcolor{good}{>} 0 \\iff x^2 - 6x + 5 \\textcolor{bad}{<} 0";
const BOTH_SIZE = measureTex(BOTH_TEX, 22).width <= 420 ? 22 : 20;

/** 높이 막대: 위는 초록, 아래는 빨강 */
function Bar({ x, v, labelOn }: { x: number; v: number; labelOn: number }) {
  const y = W.Y(v);
  const col = v >= 0 ? C.good : C.bad;
  const val = Math.round(v);
  return (
    <g>
      <line x1={r2(W.X(x))} x2={r2(W.X(x))} y1={AXIS_Y} y2={r2(y)} strokeLinecap="round" style={{ stroke: col, strokeWidth: 5 }} />
      <MathLabel tex={`${val}`} x={W.X(x) + 10} y={(AXIS_Y + y) / 2} size={20} anchor="start" valign="middle" color={col} opacity={labelOn} halo />
    </g>
  );
}

export default function H1FlipSignSameShadow({ t }: AnimProps) {
  // 1. 이익이 양수인 곳
  const shade = seg(t, 0.4, 1.2);
  const band = seg(t, 1.2, 2.6);
  const ends = seg(t, 1.0, 1.4);
  // 2. −1을 곱해 뒤집기
  const bars = seg(t, 3.7, 4.1) * (1 - seg(t, 15.2, 15.6));
  const times = seg(t, 3.8, 4.2) * (1 - seg(t, 15.2, 15.5));
  const k = Math.cos(Math.PI * seg(t, 4.4, 7.0));
  const lhsSwap = seg(t, 6.8, 7.2);
  // 3. 빈칸에 <
  const relIn = seg(t, 8.3, 8.8);
  const relGlow = pulse(t, 8.8, 0.9);
  const recolor = seg(t, 9.0, 9.6);
  // 4. 경계는 그대로
  const rootGlow = [pulse(t, 11.7, 0.9), pulse(t, 12.3, 0.9)];
  const drops = seg(t, 11.8, 12.6);
  const solLabel = seg(t, 12.8, 13.3);
  // 5. 함께 뒤집기
  const both = seg(t, 15.2, 15.8);
  const ghost = seg(t, 15.8, 16.6);

  const labelOn = clamp01((Math.abs(k) - 0.85) / 0.15);
  const insideCol = k >= 0 ? C.good : C.bad;
  const outsideCol = k >= 0 ? C.bad : C.good;
  const bandCol = mix(C.good, C.bad, recolor);

  return (
    <g>
      {/* 위쪽 식: 원래 부등식 → 빈칸 → < → 둘을 나란히 */}
      <MathLabel tex="-x^2 + 6x - 5 \textcolor{good}{>} 0" x={EQ_X} y={EQ_Y} size={24} anchor="start" opacity={1 - lhsSwap} />
      <MathLabel tex="x^2 - 6x + 5 \; \textcolor{gold}{\square} \; 0" x={EQ_X} y={EQ_Y} size={24} anchor="start" opacity={lhsSwap * (1 - relIn)} />
      <MathLabel tex="x^2 - 6x + 5 \textcolor{bad}{<} 0" x={EQ_X} y={EQ_Y} size={24 + 3 * relGlow} anchor="start" opacity={relIn * (1 - both)} />
      <MathLabel tex={BOTH_TEX} x={EQ_X} y={EQ_Y} size={BOTH_SIZE} anchor="start" opacity={both} />
      <MathLabel tex="\times (-1)" x={450} y={EQ_Y} size={24} anchor="end" color={C.gold} opacity={times} />

      {/* 위·아래 칠하기 */}
      <Fade show={shade}>
        <path d={fillBetween(k, 1, 5)} style={{ fill: alpha(insideCol, 0.16) }} />
        <path d={fillBetween(k, XS, 1)} style={{ fill: alpha(outsideCol, 0.1) }} />
        <path d={fillBetween(k, 5, XE)} style={{ fill: alpha(outsideCol, 0.1) }} />
      </Fade>

      {/* 원래 포물선의 자취(마지막 장면) */}
      {ghost > 0.001 && <path d={pathOf(curve(1))} fill="none" strokeDasharray="6 5" opacity={r2(0.55 * ghost)} style={{ stroke: C.function, strokeWidth: 2 }} />}

      {/* x축 */}
      <Arrow from={[W.left - 4, AXIS_Y]} to={[W.right + 10, AXIS_Y]} color={C.inkSoft} width={2} headSize={10} />
      <MathLabel tex="x" x={W.right + 8} y={AXIS_Y - 8} size={20} anchor="end" valign="bottom" color={C.inkSoft} />
      {/* x축 위의 그림자: 1과 5 사이는 굵게 */}
      <Fade show={shade}>
        <line x1={r2(W.X(1))} x2={r2(W.X(5))} y1={AXIS_Y} y2={AXIS_Y} style={{ stroke: insideCol, strokeWidth: 6 }} />
        <line x1={r2(W.X(XS))} x2={r2(W.X(1))} y1={AXIS_Y} y2={AXIS_Y} opacity={0.45} style={{ stroke: outsideCol, strokeWidth: 3 }} />
        <line x1={r2(W.X(5))} x2={r2(W.X(XE))} y1={AXIS_Y} y2={AXIS_Y} opacity={0.45} style={{ stroke: outsideCol, strokeWidth: 3 }} />
      </Fade>

      {/* 포물선 */}
      <path d={pathOf(curve(k))} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 3 }} />

      {/* 높이 막대 */}
      <Fade show={bars}>
        <Bar x={3} v={k * f(3)} labelOn={labelOn} />
        <Bar x={6} v={k * f(6)} labelOn={labelOn} />
      </Fade>

      {/* x축과 만나는 점: 뒤집혀도 그대로 */}
      {[1, 5].map((x, i) => (
        <circle key={x} cx={r2(W.X(x))} cy={AXIS_Y} r={6 + 3 * rootGlow[i]} style={{ fill: C.function, stroke: C.paper, strokeWidth: 2 }} />
      ))}
      {[1, 5].map((x) => (
        <line key={x} x1={r2(W.X(x))} x2={r2(W.X(x))} y1={AXIS_Y + 8} y2={r2(lerp(AXIS_Y + 8, STRIP_Y, drops))} strokeDasharray="5 4" style={{ stroke: C.inkSoft, strokeWidth: 1.6 }} opacity={drops > 0.001 ? 1 : 0} />
      ))}

      {/* 해의 띠 */}
      <line x1={W.left} x2={W.right} y1={STRIP_Y} y2={STRIP_Y} style={{ stroke: C.line, strokeWidth: 2 }} />
      {band > 0.001 && (
        <g>
          <rect x={r2(W.X(1))} y={STRIP_Y - 4} width={r2((W.X(5) - W.X(1)) * band)} height={8} rx={4} style={{ fill: bandCol }} />
          <circle cx={r2(W.X(1))} cy={STRIP_Y} r={6} style={{ fill: C.paper, stroke: bandCol, strokeWidth: 2.5 }} />
          {band > 0.98 && <circle cx={r2(W.X(5))} cy={STRIP_Y} r={6} style={{ fill: C.paper, stroke: bandCol, strokeWidth: 2.5 }} />}
        </g>
      )}
      <MathLabel tex="1" x={W.X(1)} y={STRIP_Y + 11} size={20} valign="top" color={C.ink} opacity={ends} />
      <MathLabel tex="5" x={W.X(5)} y={STRIP_Y + 11} size={20} valign="top" color={C.ink} opacity={ends} />
      <MathLabel tex="1 < x < 5" x={W.X(3)} y={STRIP_Y - 30} size={22} color={C.bad} opacity={solLabel} halo />
    </g>
  );
}
