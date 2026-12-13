/**
 * 고3 합성함수의 미분 — 배율은 곱해진다(two-machines).
 * 수직선 세 줄: x, u = x², y = u³. x = 1에서 작은 흔들림 h(주황)를 주면 u는 Δu(파랑), y는 Δy(보라)만큼 변한다.
 * 세 줄은 같은 축척이고, 눈금 한 칸이 h다(h를 줄이면 그만큼 확대). h = 0.1 → 0.001로 줄이면
 * Δu/Δx → 2, Δy/Δu → 3, Δy/Δx → 6 = 3 × 2. 위젯 H3DiffMethodStretchChain의 막대 색(주황·파랑·보라)을 그대로 쓴다.
 * 뒤 문제(x = 2에서 192)의 값은 쓰지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, Line, MathLabel, Panel, alpha, ease, lerp, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, first: 3.5, shrink: 8.5, limit: 13.5, insight: 17.5, end: 21 };

export const meta: AnimMeta = {
  title: "x → u = x² → y = u³: 작은 흔들림이 2배, 다시 3배 — 전체 배율은 곱 6",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "$x$를 제곱해 $u$, 그 $u$를 세제곱해 $y$를 만들어요. $x = 1$이면 $u = 1$, $y = 1$이에요." },
    { at: T.first, caption: "$x$를 $h = 0.1$만큼 늘리면 $\\Delta u$는 $h$의 약 $2.1$배, $\\Delta y$는 다시 $\\Delta u$의 약 $3.7$배예요." },
    { at: T.shrink, caption: "$h$를 줄이며 확대해요. 눈금 한 칸이 $h$예요. 두 배율은 $2$와 $3$에 다가가요." },
    { at: T.limit, caption: "아주 작은 흔들림은 $2$배가 되고, 다시 $3$배가 돼요. 처음의 $2 \\times 3 = 6$배예요." },
    { at: T.insight, caption: "그래서 전체 배율은 두 배율의 곱이에요." },
  ],
  still: T.end,
};

const X0 = 112; // 1의 자리
const LINE_END = 322;
const L0 = 26; // 눈금 한 칸(= h)의 길이
const YX = 64;
const YU = 138;
const YY = 212;

const fmt = (v: number) => v.toFixed(2);

export default function H3ChainZoomLines({ t }: AnimProps) {
  // h: 0.1 → 0.001 (로그로 줄인다)
  const k = seg(t, 9.0, 12.6, ease.inOut);
  const h = Math.pow(10, lerp(-1, -3, k));
  const du = (1 + h) ** 2 - 1;
  const dy = (1 + h) ** 6 - 1;

  const sx = L0; // 주황 길이(늘 한 칸)
  const su = (L0 * du) / h;
  const sy = (L0 * dy) / h;

  const orange = seg(t, 3.7, 4.4);
  const blue = seg(t, 4.7, 5.6);
  const purple = seg(t, 5.9, 6.9);
  const read = seg(t, 7.0, 7.5);
  const limit = seg(t, 13.7, 14.3);
  const insight = seg(t, 17.7, 18.3);

  const rows: { y: number; approx: string; exact: string; color: string; show: number }[] = [
    { y: 101, approx: `\\frac{\\Delta u}{\\Delta x} \\approx ${fmt(du / h)}`, exact: "\\frac{du}{dx} = 2", color: C.function, show: read },
    { y: 175, approx: `\\frac{\\Delta y}{\\Delta u} \\approx ${fmt(dy / du)}`, exact: "\\frac{dy}{du} = 3", color: C.algebra, show: read },
    { y: 249, approx: `\\frac{\\Delta y}{\\Delta x} \\approx ${fmt(dy / h)}`, exact: "\\frac{dy}{dx} = 6", color: C.ink, show: read },
  ];

  const ticks: number[] = [];
  for (let i = 1; X0 + i * L0 <= LINE_END - 4; i++) ticks.push(X0 + i * L0);

  return (
    <g>
      {/* 세 수직선 */}
      {[
        { y: YX, tex: "x", color: C.number },
        { y: YU, tex: "u = x^2", color: C.function },
        { y: YY, tex: "y = u^3", color: C.algebra },
      ].map((l) => (
        <g key={l.tex}>
          <line x1={X0 - 16} x2={LINE_END} y1={l.y} y2={l.y} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
          {ticks.map((x) => (
            <line key={x} x1={x} x2={x} y1={l.y - 5} y2={l.y + 5} style={{ stroke: C.inkFaint, strokeWidth: 1.5 }} />
          ))}
          <line x1={X0} x2={X0} y1={l.y - 8} y2={l.y + 8} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
          <Label x={X0 - 6} y={l.y + 17} size={18} anchor="end" color={C.inkSoft}>
            1
          </Label>
          <MathLabel tex={l.tex} x={92} y={l.y} size={20} anchor="end" color={l.color} />
        </g>
      ))}
      <Line from={[X0, YX]} to={[X0, YY]} color={C.inkFaint} width={1.5} dashed />

      {/* h 표시 */}
      <Fade show={orange}>
        <MathLabel tex={`h = ${h.toFixed(3)}`} x={LINE_END} y={28} size={20} anchor="end" color={C.number} />
      </Fade>

      {/* 부채꼴: 흔들림이 다음 줄로 옮겨 간다 */}
      <Fade show={blue}>
        <polygon
          points={`${X0},${YX} ${X0 + sx},${YX} ${X0 + su * blue},${YU} ${X0},${YU}`}
          style={{ fill: alpha(C.function, 0.14), stroke: alpha(C.function, 0.5), strokeWidth: 1.2, strokeDasharray: "4 3" }}
        />
      </Fade>
      <Fade show={purple}>
        <polygon
          points={`${X0},${YU} ${X0 + su},${YU} ${X0 + sy * purple},${YY} ${X0},${YY}`}
          style={{ fill: alpha(C.algebra, 0.12), stroke: alpha(C.algebra, 0.5), strokeWidth: 1.2, strokeDasharray: "4 3" }}
        />
      </Fade>

      {/* 흔들림 막대 */}
      <Line from={[X0, YX]} to={[X0 + sx, YX]} progress={orange} color={C.number} width={7} />
      <Line from={[X0, YU]} to={[X0 + su, YU]} progress={blue} color={C.function} width={7} />
      <Line from={[X0, YY]} to={[X0 + sy, YY]} progress={purple} color={C.algebra} width={7} />
      <Fade show={orange}>
        <MathLabel tex="h" x={X0 + sx / 2} y={YX - 18} size={20} color={C.number} />
      </Fade>
      <Fade show={blue * (1 - limit)}>
        <MathLabel tex="\Delta u" x={X0 + su / 2} y={YU - 18} size={20} color={C.function} />
      </Fade>
      <Fade show={purple * (1 - limit)}>
        <MathLabel tex="\Delta y" x={X0 + sy / 2} y={YY - 18} size={20} color={C.algebra} />
      </Fade>
      <Fade show={limit}>
        <Brace from={[X0 + su, YU - 10]} to={[X0, YU - 10]} tex="\approx 2h" labelColor={C.function} labelSize={20} color={C.function} />
        <Brace from={[X0 + sy, YY - 10]} to={[X0, YY - 10]} tex="\approx 6h" labelColor={C.algebra} labelSize={20} color={C.algebra} />
      </Fade>

      {/* 배율 읽기 */}
      <Fade show={read}>
        <Panel x={340} y={66} w={134} h={218} />
        <line x1={350} x2={464} y1={138} y2={138} style={{ stroke: C.line, strokeWidth: 1.5 }} />
        <line x1={350} x2={464} y1={212} y2={212} style={{ stroke: C.line, strokeWidth: 1.5 }} />
        {rows.map((r) => (
          <g key={r.y}>
            <Fade show={1 - limit}>
              <MathLabel tex={r.approx} x={407} y={r.y} size={20} color={r.color} />
            </Fade>
            <Fade show={limit}>
              <MathLabel tex={r.exact} x={407} y={r.y} size={22} color={r.color} />
            </Fade>
          </g>
        ))}
      </Fade>

      {/* 깨달음 */}
      <Fade show={insight}>
        <Panel x={128} y={244} w={204} h={50} />
        <MathLabel tex="\frac{dy}{dx} = \frac{dy}{du} \times \frac{du}{dx}" x={230} y={269} size={20} />
        <rect x={340} y={66} width={134} height={218} rx={12} style={{ fill: "none", stroke: C.brand, strokeWidth: 3 }} />
      </Fade>
    </g>
  );
}
