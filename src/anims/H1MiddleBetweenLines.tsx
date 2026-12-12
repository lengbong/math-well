/**
 * 고1 연립일차부등식 — A < B ≤ C 꼴은 가운데 식 B를 양쪽과 하나씩 짝짓는다.
 * 레슨(abc-form)과 같은 식: x − 1 < 2x + 1 ≤ x + 4.
 * 세 식을 직선으로 그리면(파랑 x − 1, 굵은 검정 2x + 1, 분홍 x + 4)
 * ① 굵은 선이 파랑 선보다 위인 곳 x > −2 (두 선은 (−2, −3)에서 만난다)
 * ② 굵은 선이 분홍 선보다 아래이거나 만나는 곳 x ≤ 3 (두 선은 (3, 7)에서 만난다)
 * 겹치는 −2 < x ≤ 3에서만 굵은 선이 두 선 사이에 낀다.
 * 끝으로 파랑과 분홍은 기울기가 같아 어디서나 5 차이 — x − 1 < x + 4는 늘 참이라 거르는 것이 없다.
 * 띠 색은 레슨 위젯(IneqSystemOverlapLine)과 같다: ① 파랑, ② 분홍, ③ 금색, 겹친 곳 초록.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, MathLabel, alpha, coordWindow, ease, lerp, measureTex, pathOf, pulse, r2, seg } from "@/anims/kit";
import type { Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { lines: 0, above: 3.5, below: 7.5, both: 11.5, outer: 15.5, end: 19.5 };

export const meta: AnimMeta = {
  title: "가운데 직선이 파랑 선 위, 분홍 선 아래에 함께 있는 곳이 해이고, 파랑과 분홍끼리 비교하면 아무것도 거르지 못해요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.lines, caption: "세 식 $x - 1$, $2x + 1$, $x + 4$를 직선으로 그렸어요. 굵은 검은 선이 가운데 식이에요." },
    { at: T.above, caption: "굵은 선이 파랑 선보다 위인 곳은 $x > -2$예요. 수직선에 파랑 띠가 깔려요." },
    { at: T.below, caption: "굵은 선이 분홍 선보다 아래이거나 만나는 곳은 $x \\le 3$이에요. 분홍 띠가 깔려요." },
    { at: T.both, caption: "두 띠가 겹치는 $-2 < x \\le 3$에서만 굵은 선이 두 선 사이에 끼어 있어요." },
    { at: T.outer, caption: "파랑 선은 어디서나 분홍 선보다 5 아래예요. $x - 1 < x + 4$는 늘 참이라 거르는 게 없어요." },
  ],
  still: T.end,
};

/* ───── 그래프 ───── */

const XR: [number, number] = [-4.5, 5.5];
const YR: [number, number] = [-5.5, 10.5];
const W = coordWindow({ x: XR, y: YR, box: [30, 20, 420, 170] });

const A = (x: number) => x - 1;
const B = (x: number) => 2 * x + 1;
const Cf = (x: number) => x + 4;

const clampY = (v: number) => Math.min(YR[1], Math.max(YR[0], v));

/** 직선 y = m x + b의 창 안 조각 */
function lineSeg(m: number, b: number): [Pt, Pt] {
  const lo = Math.max(XR[0], (YR[0] - b) / m);
  const hi = Math.min(XR[1], (YR[1] - b) / m);
  return [W.P(lo, m * lo + b), W.P(hi, m * hi + b)];
}

/** x0 → x1 사이에서 위 함수와 아래 함수 사이를 칠한 다각형(창 밖은 자른다) */
function wedge(x0: number, x1: number, up: (x: number) => number, low: (x: number) => number): string {
  const n = 40;
  const top: Pt[] = [];
  const bottom: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0, x1, i / n);
    top.push(W.P(x, clampY(up(x))));
    bottom.push(W.P(x, clampY(low(x))));
  }
  return pathOf([...top, ...bottom.reverse()], true);
}

/* ───── 수직선 ───── */

const AXIS_Y = 254;
const ROW = { one: 206, two: 220, three: 234 };
const BAND_H = 9;
const NL_RIGHT = W.right + 12;

/* ───── 위쪽 식: 조각마다 따로 놓아 밑줄을 긋는다 ───── */

const EQ_SIZE = 22;
const EQ_Y = 34;
const PIECES = [
  { tex: "x - 1", color: C.function },
  { tex: "<", color: C.ink },
  { tex: "2x + 1", color: C.ink },
  { tex: "\\le", color: C.ink },
  { tex: "x + 4", color: C.data },
];
const GAP = 9;
const PIECE_X = (() => {
  const out: { x: number; w: number }[] = [];
  let x = 40;
  for (const p of PIECES) {
    const w = measureTex(p.tex, EQ_SIZE).width;
    out.push({ x, w });
    x += w + GAP;
  }
  return out;
})();

function Underline({ from, to, color, p, dy = 15 }: { from: number; to: number; color: string; p: number; dy?: number }) {
  if (p <= 0.001) return null;
  const x0 = PIECE_X[from].x;
  const x1 = PIECE_X[to].x + PIECE_X[to].w;
  return <rect x={r2(x0)} y={EQ_Y + dy} width={r2((x1 - x0) * p)} height={4} rx={2} style={{ fill: color }} />;
}

/** 빈 동그라미(포함하지 않음)와 찬 동그라미(포함) */
function End({ x, y, color, open }: { x: number; y: number; color: string; open: boolean }) {
  return <circle cx={r2(x)} cy={r2(y)} r={6} style={{ fill: open ? C.paper : color, stroke: color, strokeWidth: 2.5 }} />;
}

export default function H1MiddleBetweenLines({ t }: AnimProps) {
  // 1. 세 직선: 처음부터 보이고 하나씩 반짝
  const glowLine = [pulse(t, 0.4, 0.8), pulse(t, 1.2, 0.8), pulse(t, 2.0, 0.8)];
  // 2. 굵은 선 > 파랑 선
  const dot1 = seg(t, 3.8, 4.2, ease.out);
  const drop1 = seg(t, 4.2, 4.9);
  const grow1 = seg(t, 5.0, 6.6);
  const under1 = seg(t, 3.8, 4.4);
  // 3. 굵은 선 ≤ 분홍 선
  const dot2 = seg(t, 7.8, 8.2, ease.out);
  const drop2 = seg(t, 8.2, 8.9);
  const grow2 = seg(t, 9.0, 10.6);
  const under2 = seg(t, 7.8, 8.4);
  // 4. 겹친 곳
  const wash = seg(t, 11.7, 12.2);
  const both = seg(t, 12.0, 13.2);
  const bothLabel = seg(t, 13.2, 13.7);
  // 5. 파랑과 분홍만 비교
  const fadeMid = seg(t, 15.6, 16.0);
  const slide = seg(t, 16.0, 18.6, ease.inOut);
  const gapOn = seg(t, 15.8, 16.1);
  const under3 = seg(t, 15.7, 16.2);

  const p1 = W.P(-2, -3);
  const p2 = W.P(3, 7);

  // 띠의 끝
  const band1End = lerp(W.X(-2), NL_RIGHT, grow1);
  const band2End = lerp(W.X(3), W.left, grow2);
  const gx = lerp(-4, 5, slide);
  const band3End = lerp(W.left, NL_RIGHT, slide);

  const midDim = 1 - 0.75 * fadeMid; // 마지막 장면: 가운데 이야기는 흐리게

  return (
    <g>
      {/* 위쪽 식 */}
      {PIECES.map((p, i) => (
        <MathLabel key={i} tex={p.tex} x={PIECE_X[i].x} y={EQ_Y} size={EQ_SIZE} anchor="start" color={p.color} />
      ))}
      <Fade show={1 - fadeMid}>
        <Underline from={0} to={2} color={C.function} p={under1} />
        <Underline from={2} to={4} color={C.data} p={under2} dy={22} />
      </Fade>
      <Underline from={0} to={0} color={C.gold} p={under3} />
      <Underline from={4} to={4} color={C.gold} p={under3} />

      {/* 칠한 사이: 굵은 선이 파랑 위(①), 분홍 아래(②) */}
      {grow1 > 0.001 && <path d={wedge(-2, lerp(-2, XR[1], grow1), B, A)} opacity={r2(midDim * (1 - 0.5 * wash))} style={{ fill: alpha(C.function, 0.2) }} />}
      {grow2 > 0.001 && <path d={wedge(lerp(3, XR[0], grow2), 3, Cf, B)} opacity={r2(midDim * (1 - 0.5 * wash))} style={{ fill: alpha(C.data, 0.2) }} />}
      {/* 겹친 곳: 초록 기둥 */}
      <Fade show={wash * (1 - fadeMid)}>
        <rect x={r2(W.X(-2))} y={W.top + 36} width={r2(W.X(3) - W.X(-2))} height={r2(W.bottom - W.top - 36)} style={{ fill: alpha(C.good, 0.1) }} />
      </Fade>

      {/* 세 직선 */}
      {(() => {
        const [a0, a1] = lineSeg(1, -1);
        const [b0, b1] = lineSeg(2, 1);
        const [c0, c1] = lineSeg(1, 4);
        return (
          <g>
            <line x1={r2(a0[0])} y1={r2(a0[1])} x2={r2(a1[0])} y2={r2(a1[1])} strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 3 + 2 * glowLine[0] }} />
            <line x1={r2(c0[0])} y1={r2(c0[1])} x2={r2(c1[0])} y2={r2(c1[1])} strokeLinecap="round" style={{ stroke: C.data, strokeWidth: 3 + 2 * glowLine[2] }} />
            <line x1={r2(b0[0])} y1={r2(b0[1])} x2={r2(b1[0])} y2={r2(b1[1])} strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 5 + 2 * glowLine[1] }} />
          </g>
        );
      })()}
      {/* 끼어 있는 조각: 초록으로 */}
      {both > 0.001 && (
        <line
          x1={r2(p1[0])}
          y1={r2(p1[1])}
          x2={r2(lerp(p1[0], p2[0], both))}
          y2={r2(lerp(p1[1], p2[1], both))}
          strokeLinecap="round"
          opacity={r2(1 - 0.6 * fadeMid)}
          style={{ stroke: C.good, strokeWidth: 6 }}
        />
      )}
      <MathLabel tex="-2 < x \le 3" x={245} y={176} size={22} color={C.good} opacity={bothLabel * (1 - fadeMid)} />

      {/* 만나는 점과 내려 긋는 점선 */}
      <Fade show={dot1}>
        <line x1={r2(p1[0])} y1={r2(p1[1])} x2={r2(p1[0])} y2={r2(lerp(p1[1], AXIS_Y, drop1))} strokeDasharray="5 4" style={{ stroke: C.inkSoft, strokeWidth: 1.6 }} />
        <circle cx={r2(p1[0])} cy={r2(p1[1])} r={6} style={{ fill: C.function, stroke: C.paper, strokeWidth: 2 }} />
      </Fade>
      <Fade show={dot2}>
        <line x1={r2(p2[0])} y1={r2(p2[1])} x2={r2(p2[0])} y2={r2(lerp(p2[1], AXIS_Y, drop2))} strokeDasharray="5 4" style={{ stroke: C.inkSoft, strokeWidth: 1.6 }} />
        <circle cx={r2(p2[0])} cy={r2(p2[1])} r={6} style={{ fill: C.data, stroke: C.paper, strokeWidth: 2 }} />
      </Fade>

      {/* 어디서나 5 차이: 미끄러지는 금색 화살표 */}
      <Fade show={gapOn}>
        <Arrow from={W.P(gx, A(gx))} to={W.P(gx, Cf(gx))} color={C.gold} width={3} headSize={9} head="both" />
        <MathLabel tex="5" x={W.X(gx) + 9} y={(W.Y(A(gx)) + W.Y(Cf(gx))) / 2} size={20} anchor="start" color={C.gold} halo />
      </Fade>

      {/* 수직선 */}
      <Arrow from={[W.left - 6, AXIS_Y]} to={[NL_RIGHT + 8, AXIS_Y]} color={C.inkSoft} width={2} headSize={10} />
      {[-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((v) => (
        <line key={v} x1={r2(W.X(v))} x2={r2(W.X(v))} y1={AXIS_Y - 5} y2={AXIS_Y + 5} style={{ stroke: C.inkSoft, strokeWidth: 1.6 }} />
      ))}
      <MathLabel tex="0" x={W.X(0)} y={AXIS_Y + 12} size={20} valign="top" color={C.inkSoft} />
      <MathLabel tex="-2" x={W.X(-2)} y={AXIS_Y + 12} size={20} valign="top" color={C.ink} opacity={drop1} />
      <MathLabel tex="3" x={W.X(3)} y={AXIS_Y + 12} size={20} valign="top" color={C.ink} opacity={drop2} />

      {/* ① 파랑 띠: −2 초과 */}
      {grow1 > 0.001 && (
        <g opacity={r2(1 - 0.35 * fadeMid)}>
          <rect x={r2(W.X(-2))} y={ROW.one - BAND_H / 2} width={r2(band1End - W.X(-2))} height={BAND_H} rx={BAND_H / 2} style={{ fill: C.function }} />
          <End x={W.X(-2)} y={ROW.one} color={C.function} open />
        </g>
      )}
      {/* ② 분홍 띠: 3 이하 */}
      {grow2 > 0.001 && (
        <g opacity={r2(1 - 0.35 * fadeMid)}>
          <rect x={r2(band2End)} y={ROW.two - BAND_H / 2} width={r2(W.X(3) - band2End)} height={BAND_H} rx={BAND_H / 2} style={{ fill: C.data }} />
          <End x={W.X(3)} y={ROW.two} color={C.data} open={false} />
        </g>
      )}
      {/* ③ 금색 띠: x − 1 < x + 4 — 어디나 */}
      {slide > 0.001 && <rect x={W.left} y={ROW.three - BAND_H / 2} width={r2(band3End - W.left)} height={BAND_H} rx={BAND_H / 2} style={{ fill: C.gold }} />}
      {/* 겹친 곳: 수직선 위 초록 */}
      {both > 0.001 && (
        <g>
          <rect x={r2(W.X(-2))} y={AXIS_Y - 4} width={r2((W.X(3) - W.X(-2)) * both)} height={8} rx={4} style={{ fill: C.good }} />
          <End x={W.X(-2)} y={AXIS_Y} color={C.good} open />
          {both > 0.98 && <End x={W.X(3)} y={AXIS_Y} color={C.good} open={false} />}
        </g>
      )}
    </g>
  );
}
