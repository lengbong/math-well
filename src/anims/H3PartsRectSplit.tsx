/**
 * 고3 부분적분법 — '초록 + 파랑 = 사각형'이 왜 늘 맞는지, 그래서 초록 = 사각형 − 파랑임을 본다.
 * 가로 x, 세로 e^x. 곡선 (x, e^x)가 주황 사각형 [0, b] × [0, e^b]를 나눈다.
 *   초록(곡선 왼쪽) = 가로 띠(길이 x, 두께 e^x dx)를 쌓은 것 = ∫ x e^x dx
 *   파랑(곡선 아래) = 세로 띠(높이 e^x, 폭 dx)를 쌓은 것 = ∫ e^x dx
 * 1) b = 0.8에서 두 조각. 2) 같은 dx가 만드는 가로 띠와 세로 띠.
 * 3) b를 0.8 → 1로 늘리면 위쪽 띠는 초록에, 오른쪽 띠는 파랑에 붙는다(곱의 미분).
 * 4) b = 1: 사각형 1 × e = e, 파랑 e − 1, 초록 = e − (e − 1) = 1.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Label, Line, MathLabel, Plot, alpha, coordWindow, lerp, pts, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { split: 0, strips: 3.4, grow: 8, numbers: 12.2, end: 16.4 };

export const meta: AnimMeta = {
  title: "곡선 (x, eˣ)가 사각형을 초록(∫x eˣ dx)과 파랑(∫eˣ dx)으로 나눠, 초록 = 사각형 − 파랑이다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.split, caption: "가로 $x$, 세로 $e^{x}$인 곡선이 주황 사각형을 초록과 파랑으로 나눠요." },
    { at: T.strips, caption: "초록은 길이 $x$, 두께 $e^{x}dx$인 가로 띠, 파랑은 높이 $e^{x}$, 폭 $dx$인 세로 띠를 쌓은 것이에요." },
    { at: T.grow, caption: "$b$를 늘리면 위쪽 띠는 초록에, 오른쪽 띠는 파랑에 붙어요. 둘을 합치면 늘 사각형이에요." },
    { at: T.numbers, caption: "$b = 1$이면 사각형은 $e$, 파랑은 $e - 1$이니 초록은 $e - (e - 1) = 1$이에요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [-0.18, 1.42], y: [-0.25, 3.1], box: [30, 8, 262, 284] });
const B0 = 0.8;
const X0 = 0.5;
const DX = 0.08;

function curve(from: number, to: number, n = 40): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / n;
    return W.P(x, Math.exp(x));
  });
}
const greenPts = (from: number, to: number): Pt[] => [W.P(0, Math.exp(from)), ...curve(from, to), W.P(0, Math.exp(to))];
const bluePts = (from: number, to: number): Pt[] => [W.P(from, 0), ...curve(from, to), W.P(to, 0)];

export default function H3PartsRectSplit({ t }: AnimProps) {
  const b = lerp(B0, 1, seg(t, T.grow + 0.4, T.grow + 2.6));
  const eb = Math.exp(b);
  const strips = seg(t, T.strips + 0.2, T.strips + 0.8) * (1 - seg(t, T.grow, T.grow + 0.4));
  const readG = seg(t, T.strips + 1, T.strips + 1.5);
  const readB = seg(t, T.strips + 2, T.strips + 2.5);
  const gain = seg(t, T.grow + 0.4, T.grow + 0.8) * (1 - seg(t, T.numbers, T.numbers + 0.4));
  const gainWords = seg(t, T.grow + 2.7, T.grow + 3.2) * (1 - seg(t, T.numbers, T.numbers + 0.4));
  const n1 = seg(t, T.numbers + 0.2, T.numbers + 0.7);
  const n2 = seg(t, T.numbers + 1.1, T.numbers + 1.6);
  const n3 = seg(t, T.numbers + 2, T.numbers + 2.5);

  return (
    <g>
      {/* 두 조각 */}
      <polygon points={pts(bluePts(0, b))} style={{ fill: alpha(C.function, 0.22) }} />
      <polygon points={pts(greenPts(0, b))} style={{ fill: alpha(C.geometry, 0.22) }} />
      {gain > 0.001 && b > B0 + 0.002 && (
        <g opacity={r2(gain)}>
          <polygon points={pts(greenPts(B0, b))} style={{ fill: alpha(C.geometry, 0.5) }} />
          <polygon points={pts(bluePts(B0, b))} style={{ fill: alpha(C.function, 0.5) }} />
        </g>
      )}
      <Axes
        win={W}
        color={C.inkSoft}
        width={1.5}
        xLabel="x"
        yLabel="e^{x}"
        yTicks={[
          { at: 1, label: "1" },
          { at: Math.E, tex: "e" },
        ]}
      />
      <Plot win={W} f={Math.exp} from={0} to={b} color={C.ink} width={3} />
      {/* 주황 사각형 */}
      <polygon points={pts([W.P(0, 0), W.P(b, 0), W.P(b, eb), W.P(0, eb)])} strokeLinejoin="round" style={{ fill: "none", stroke: C.gold, strokeWidth: 3 }} />
      <MathLabel tex="b" x={W.X(b)} y={W.Y(0) + 16} size={20} color={C.gold} valign="middle" opacity={r2(1 - n1)} />
      <MathLabel tex="1" x={W.X(b)} y={W.Y(0) + 16} size={20} color={C.gold} valign="middle" opacity={r2(n1)} />

      {/* 같은 dx가 만드는 두 띠 */}
      {strips > 0.001 && (
        <g opacity={r2(strips)}>
          <polygon
            points={pts([W.P(0, Math.exp(X0)), W.P(X0, Math.exp(X0)), W.P(X0, Math.exp(X0 + DX)), W.P(0, Math.exp(X0 + DX))])}
            style={{ fill: alpha(C.geometry, 0.7), stroke: C.geometry, strokeWidth: 1.5 }}
          />
          <polygon
            points={pts([W.P(X0, 0), W.P(X0 + DX, 0), W.P(X0 + DX, Math.exp(X0)), W.P(X0, Math.exp(X0))])}
            style={{ fill: alpha(C.function, 0.7), stroke: C.function, strokeWidth: 1.5 }}
          />
          <Line from={W.P(X0, 0)} to={W.P(X0, Math.exp(X0))} color={C.ink} width={1} dashed />
        </g>
      )}

      {/* 오른쪽 읽기 */}
      <g opacity={r2(readG * (1 - n1))}>
        <Label x={392} y={40} size={18} color={C.geometry}>
          초록 가로 띠
        </Label>
        <MathLabel tex="x \times e^{x}\,dx" x={392} y={68} size={22} color={C.ink} />
      </g>
      <g opacity={r2(readB * (1 - n1))}>
        <Label x={392} y={110} size={18} color={C.function}>
          파랑 세로 띠
        </Label>
        <MathLabel tex="e^{x} \times dx" x={392} y={138} size={22} color={C.ink} />
      </g>
      <g opacity={r2(gainWords)}>
        <Label x={W.X(0.35)} y={W.Y((Math.exp(B0) + Math.E) / 2)} size={18} color={C.geometry}>
          위쪽 띠
        </Label>
        <Label x={W.X(1) + 8} y={W.Y(1.1)} size={18} anchor="start" color={C.function}>
          오른쪽 띠
        </Label>
      </g>

      {/* b = 1의 수 */}
      <g opacity={r2(n1)}>
        <Label x={392} y={40} size={18} color={C.gold}>
          사각형
        </Label>
        <MathLabel tex="1 \times e = e" x={392} y={68} size={22} color={C.ink} />
      </g>
      <g opacity={r2(n2)}>
        <Label x={392} y={110} size={18} color={C.function}>
          파랑
        </Label>
        <MathLabel tex="\int_0^1 e^{x}\,dx = e - 1" x={392} y={140} size={22} color={C.ink} />
      </g>
      <g opacity={r2(n3)}>
        <Label x={392} y={186} size={18} color={C.geometry}>
          초록 = 사각형 − 파랑
        </Label>
        <MathLabel tex="e - (e - 1) = 1" x={392} y={214} size={22} color={C.ink} />
        <MathLabel tex="\int_0^1 xe^{x}\,dx = 1" x={392} y={256} size={22} color={C.geometry} />
      </g>
    </g>
  );
}
