/**
 * 고2 지수함수 — 칸 사이도 채우기(fill-between).
 * 한 칸마다 2배인 막대(x = −2 ~ 2)에서 칸 사이 x = 0.5의 높이를 찾는다:
 * 반 칸씩 두 번 가면 ×2이니 반 칸마다 같은 수를 곱하면 √2 × √2 = 2 → x = 0.5의 높이는 √2 ≈ 1.41.
 * 반의반 칸도 같은 규칙으로 채우면 막대 끝이 매끄러운 곡선 y = 2ˣ를 그리고, 왼쪽 끝은 x축에 다가가기만 한다.
 * 색은 레슨 그림 언어 그대로: 파란 막대·곡선 = y = 2ˣ, 보라 화살 = ×배, 주황 점선 = 점근선.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, Label, Line, MathLabel, Plot, coordWindow, ease, lerp, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { whole: 0, half: 3, fine: 8.5, curve: 12.5, end: 17.5 };

export const meta: AnimMeta = {
  title: "칸 사이를 채우면 곡선이 된다: 반 칸마다 ×√2, 촘촘해진 막대 끝이 y = 2ˣ",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.whole, caption: "한 칸 갈 때마다 막대는 $2$배예요. 그럼 칸 사이 ${x = 0.5}$의 높이는 얼마일까요?" },
    { at: T.half, caption: "반 칸씩 두 번 가면 $\\times 2$예요. 반 칸마다 $\\times\\sqrt{2}$면 두 번에 $\\sqrt{2} \\times \\sqrt{2} = 2$, 높이는 약 $1.41$이에요." },
    { at: T.fine, caption: "반의반 칸도 같은 규칙으로 채워요. 막대가 촘촘해지며 끝이 곡선을 따라가요." },
    { at: T.curve, caption: "막대 끝을 이으면 매끄러운 곡선 $y = 2^{x}$예요. 왼쪽 끝은 $x$축에 다가가기만 해요." },
  ],
  still: T.end,
};

/* ───────── 좌표: x = 0 이 장면 250, 1칸 = 98, 높이 1 = 34, x축 = 200 ───────── */

const W = coordWindow({ x: [-2.5, 2.3], y: [0, 200 / 34], box: [5, 0, 4.8 * 98, 200] });
const AX = W.Y(0);
const TICK_Y = AX + 18;
const HOP_Y = AX + 32;
const HOP_LABEL_Y = AX + 62;

const f = (x: number) => 2 ** x;

const INTS = [-2, -1, 0, 1, 2];
const HALVES = [0.5, -0.5, 1.5, -1.5]; // 0.5가 먼저(그다음 나머지)
const QUARTERS = [-2.25, -1.75, -1.25, -0.75, -0.25, 0.25, 0.75, 1.25, 1.75, 2.25];
const VALUE_TEX: Record<number, string> = { [-2]: "\\frac{1}{4}", [-1]: "\\frac{1}{2}", 0: "1", 1: "2", 2: "4" };

function Bar({ x, w, grow = 1, opacity = 1 }: { x: number; w: number; grow?: number; opacity?: number }) {
  if (grow <= 0 || opacity <= 0) return null;
  const h = (AX - W.Y(f(x))) * grow;
  return (
    <rect
      x={W.X(x) - w / 2}
      y={AX - h}
      width={w}
      height={h}
      rx={Math.min(4, w / 3)}
      opacity={opacity}
      style={{ fill: C.functionSoft, stroke: C.function, strokeWidth: 1.8 }}
    />
  );
}

/** x축 아래 ×배 화살(a → b) */
function Hop({ a, b, tex, p, labelOpacity = 1, opacity = 1 }: { a: number; b: number; tex: string; p: number; labelOpacity?: number; opacity?: number }) {
  if (p <= 0 || opacity <= 0) return null;
  const gap = b - a < 0.75 ? 4 : 8;
  return (
    <g opacity={opacity}>
      <Arrow from={[W.X(a) + gap, HOP_Y]} to={[W.X(b) - gap, HOP_Y]} color={C.algebra} width={2} headSize={8} bend={0.3} progress={p} />
      <MathLabel tex={tex} x={W.X((a + b) / 2)} y={HOP_LABEL_Y} size={b - a < 0.75 ? 20 : 22} valign="middle" color={C.algebra} opacity={labelOpacity * seg(p, 0.6, 1)} />
    </g>
  );
}

export default function H2ExpFillBetween({ t }: AnimProps) {
  // 1장: 한 칸마다 ×2, 칸 사이는?
  const ask = seg(t, 1.6, 2.0);
  // 2장: 반 칸 둘로 나누기
  const wholeHop01 = 1 - seg(t, 3.2, 3.5);
  const halfHop1 = seg(t, 3.5, 3.9);
  const halfHop2 = seg(t, 3.9, 4.3);
  const puzzle = seg(t, 4.4, 4.8);
  const solved = seg(t, 5.2, 5.5);
  const askGone = 1 - seg(t, 5.5, 5.8);
  const half05 = seg(t, 5.6, 6.2, ease.out);
  const label141 = seg(t, 6.1, 6.4);
  // 3장: 반의반 칸
  const narrow = seg(t, 8.7, 9.2, ease.inOut);
  // 4장: 곡선과 점근선
  const fractionsGone = 1 - seg(t, 12.6, 12.9);
  const curve = seg(t, 12.8, 14.3, ease.inOut);
  const curveLabel = seg(t, 14.1, 14.4);
  const asymptote = seg(t, 14.6, 15.0);
  const asymptoteLabel = seg(t, 14.8, 15.2);

  const intW = lerp(28, 12, narrow);
  const halfW = lerp(20, 12, narrow);

  return (
    <g>
      {/* 축과 눈금 */}
      <line x1={W.left} x2={W.right} y1={AX} y2={AX} style={{ stroke: C.inkSoft, strokeWidth: 1.5 }} />
      {INTS.map((x) => (
        <MathLabel key={x} tex={String(x)} x={W.X(x)} y={TICK_Y} size={20} valign="middle" color={C.inkSoft} />
      ))}

      {/* 점근선(x축) */}
      <Line from={[W.left, AX]} to={[W.right, AX]} color={C.number} width={2.5} dashed progress={asymptote} />

      {/* 막대: 정수 칸, 반 칸, 반의반 칸 */}
      {QUARTERS.map((x, i) => (
        <Bar key={x} x={x} w={12} grow={seg(stagger(t, 9.3, 0.15, 0.4, i), 0, 1, ease.out)} />
      ))}
      {HALVES.map((x, i) => (
        <Bar key={x} x={x} w={halfW} grow={i === 0 ? half05 : seg(stagger(t, 6.6, 0.25, 0.5, i - 1), 0, 1, ease.out)} />
      ))}
      {INTS.map((x) => (
        <Bar key={x} x={x} w={intW} />
      ))}

      {/* 칸 사이 x = 0.5: 물음표 */}
      <Fade show={ask * askGone}>
        <Line from={[W.X(0.5), AX]} to={[W.X(0.5), AX - 82]} color={C.inkFaint} width={2} dashed />
        <MathLabel tex="?" x={W.X(0.5)} y={AX - 96} size={26} valign="middle" color={C.inkSoft} />
      </Fade>

      {/* 높이 글 */}
      {INTS.map((x) => (
        <MathLabel
          key={x}
          tex={VALUE_TEX[x]}
          x={W.X(x)}
          y={W.Y(f(x)) - 8}
          size={22}
          valign="bottom"
          opacity={x < 0 ? fractionsGone : 1}
        />
      ))}
      <MathLabel tex="1.41" x={W.X(0.5) - 4} y={W.Y(f(0.5)) - 9} size={22} valign="bottom" color={C.function} opacity={label141} />

      {/* ×배 화살 */}
      {[-2, -1, 1].map((a, i) => (
        <Hop key={a} a={a} b={a + 1} tex="\times 2" p={stagger(t, 0.3, 0.3, 0.5, i === 2 ? 3 : i)} />
      ))}
      <Hop a={0} b={1} tex="\times 2" p={stagger(t, 0.3, 0.3, 0.5, 2)} opacity={wholeHop01} />
      <Hop a={0} b={0.5} tex="\times\, ?" p={halfHop1} labelOpacity={1 - solved} />
      <Hop a={0.5} b={1} tex="\times\, ?" p={halfHop2} labelOpacity={1 - solved} />
      {[0, 0.5].map((a) => (
        <MathLabel key={a} tex="\times\sqrt{2}" x={W.X(a + 0.25)} y={HOP_LABEL_Y} size={20} valign="middle" color={C.algebra} opacity={solved} />
      ))}

      {/* 반 칸의 배수 */}
      <MathLabel tex="\square \times \square = 2" x={130} y={88} size={26} valign="middle" opacity={puzzle * (1 - solved)} />
      <MathLabel tex="\sqrt{2} \times \sqrt{2} = 2" x={130} y={88} size={26} valign="middle" color={C.algebra} opacity={solved} />

      {/* 곡선 */}
      <Plot win={W} f={f} from={-2.5} to={2.3} progress={curve} width={3} />
      <MathLabel tex="y = 2^{x}" x={380} y={46} size={26} valign="middle" color={C.function} opacity={curveLabel} />

      {/* 점근선 말 */}
      <Fade show={asymptoteLabel}>
        <Label x={16} y={150} size={20} anchor="start" color={C.number}>
          x축에 닿지 않아요
        </Label>
        <Arrow from={[34, 162]} to={[14, 188]} color={C.number} width={2} headSize={8} />
      </Fade>
    </g>
  );
}
