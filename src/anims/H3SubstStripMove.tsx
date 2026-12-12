/**
 * 고3 치환적분법 — '왜 dt = g′(x)dx이고, 왜 넓이가 그대로인가'를 막대 옮겨 심기로 본다.
 * 왼쪽 x 밭: y = sin x cos x (0 ≤ x ≤ π/2, 파랑). 오른쪽 t 밭: t = sin x로 옮긴 y = t (0 ≤ t ≤ 1, 보라).
 * 두 밭은 가로·세로 1의 길이가 모두 같다(막대의 폭·높이를 눈으로 견줄 수 있게).
 * 1) 끝 π/2는 t = sin(π/2) = 1로 간다.
 * 2) x = π/3 둘레의 막대(폭 0.2, 주황)를 옮기면 t 밭에서 폭은 [sin a, sin b] = 약 0.1(cos(π/3) = 1/2배),
 *    높이는 sin x = 약 0.87(2배). 넓이는 그대로.
 * 3) 높이 sin x cos x에 미리 붙은 cos x가 줄어든 폭(dt = cos x dx)을 갚는다.
 * 4) 막대 8개를 모두 옮기면 오른쪽 삼각형, 넓이 1/2.
 * 옮긴 막대의 높이 = (왼쪽 막대 넓이) ÷ (옮긴 폭) — 넓이를 그대로 두고 옮긴다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, C, Label, Line, MathLabel, Plot, alpha, coordWindow, lerpPoint, mix, pts, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { fields: 0, move: 3.2, trade: 7.6, sweep: 11.4, end: 17 };

export const meta: AnimMeta = {
  title: "막대를 t = sin x로 옮겨 심으면 폭은 cos x배, 높이는 그만큼 커져 넓이가 그대로다 — 왼쪽 밭도 넓이 1/2",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.fields, caption: "왼쪽은 $y = \\sin x\\cos x$의 밭, 오른쪽은 $t = \\sin x$로 옮긴 밭이에요. 끝 $\\frac{\\pi}{2}$는 $t = 1$로 가요." },
    { at: T.move, caption: "$x = \\frac{\\pi}{3}$의 막대를 옮겨요. 폭은 $\\cos x = \\frac{1}{2}$배로 줄고, 높이는 2배로 커져요." },
    { at: T.trade, caption: "높이에 미리 곱해진 $\\cos x$가 줄어든 폭 $dt = \\cos x\\,dx$를 갚아서 넓이가 같아요." },
    { at: T.sweep, caption: "막대를 모두 옮기면 왼쪽 밭이 오른쪽 삼각형이 돼요. 넓이는 $\\frac{1}{2}$이에요." },
  ],
  still: T.end,
};

const U = 130;
const YR = [-0.15, 1.08] as const;
const L = coordWindow({ x: [-0.1, 1.72], y: YR, box: [16, 22, 1.82 * U, 1.23 * U] });
const R = coordWindow({ x: [-0.1, 1.17], y: YR, box: [290, 22, 1.27 * U, 1.23 * U] });
const fL = (x: number) => Math.sin(x) * Math.cos(x);
const HALF_PI = Math.PI / 2;

/** 왼쪽 [a, b] 막대(높이 = 가운데 높이)와 옮긴 막대의 네 꼭짓점(왼쪽 아래부터 시계 반대 방향) */
function strip(a: number, b: number): { left: Pt[]; right: Pt[] } {
  const h = fL((a + b) / 2);
  const ta = Math.sin(a);
  const tb = Math.sin(b);
  const hr = (h * (b - a)) / (tb - ta);
  return {
    left: [L.P(a, 0), L.P(b, 0), L.P(b, h), L.P(a, h)],
    right: [R.P(ta, 0), R.P(tb, 0), R.P(tb, hr), R.P(ta, hr)],
  };
}

const ONE = strip(Math.PI / 3 - 0.1, Math.PI / 3 + 0.1);
const N = 8;
const ALL = Array.from({ length: N }, (_, i) => strip((HALF_PI * i) / N, (HALF_PI * (i + 1)) / N));

export default function H3SubstStripMove({ t }: AnimProps) {
  const ends = seg(t, T.fields + 0.6, T.fields + 1.4);
  const oneIn = seg(t, T.move, T.move + 0.4) * (1 - seg(t, T.sweep, T.sweep + 0.4));
  const fly = seg(t, T.move + 0.6, T.move + 2.4);
  const ratio = seg(t, T.move + 2.6, T.move + 3.1) * (1 - seg(t, T.sweep, T.sweep + 0.4));
  const trade = seg(t, T.trade + 0.1, T.trade + 0.6) * (1 - seg(t, T.sweep, T.sweep + 0.4));
  const same = seg(t, T.trade + 1.6, T.trade + 2.1) * (1 - seg(t, T.sweep, T.sweep + 0.4));
  const fin = seg(t, T.sweep + 3.9, T.sweep + 4.4);

  const cur = ONE.left.map((p, k) => lerpPoint(p, ONE.right[k], fly));
  const rx0 = ONE.right[0][0];

  return (
    <g>
      {/* 밭 */}
      <polygon
        points={pts([L.P(0, 0), ...Array.from({ length: 41 }, (_, i) => L.P((HALF_PI * i) / 40, fL((HALF_PI * i) / 40))), L.P(HALF_PI, 0)])}
        style={{ fill: alpha(C.function, 0.16) }}
      />
      <polygon points={pts([R.P(0, 0), R.P(1, 1), R.P(1, 0)])} style={{ fill: alpha(C.algebra, 0.16) }} />
      <Axes win={L} color={C.inkSoft} width={1.5} xLabel="x" yLabel="y" />
      <Axes win={R} color={C.inkSoft} width={1.5} xLabel="t" yLabel="y" />
      <Plot win={L} f={fL} from={0} to={HALF_PI} color={C.function} width={3} />
      <Plot win={R} f={(x) => x} from={0} to={1} color={C.algebra} width={3} />
      <Line from={R.P(1, 0)} to={R.P(1, 1)} color={C.algebra} width={1.5} dashed />
      <MathLabel tex="y = \sin x\cos x" x={L.X(0.05)} y={L.Y(0.88)} size={20} anchor="start" color={C.function} />
      <MathLabel tex="y = t" x={R.X(0.48)} y={R.Y(0.62)} size={20} anchor="end" color={C.algebra} />
      <MathLabel tex="t = \sin x" x={250} y={16} size={20} color={C.ink} />
      <Arrow from={[234, 38]} to={[276, 38]} color={C.ink} width={2} />

      {/* 끝값: π/2 → 1 */}
      <MathLabel tex="\frac{\pi}{2}" x={L.X(HALF_PI)} y={L.Y(0) + 8} size={18} color={C.inkSoft} valign="top" />
      <MathLabel tex="1" x={R.X(1)} y={R.Y(0) + 8} size={18} color={C.inkSoft} valign="top" />
      <Arrow from={[L.X(HALF_PI) + 6, L.Y(0) + 42]} to={[R.X(1) - 6, R.Y(0) + 42]} color={C.inkSoft} width={2} bend={0.06} dashed opacity={r2(ends)} />

      {/* 막대 하나 */}
      {oneIn > 0.001 && (
        <g opacity={r2(oneIn)}>
          <polygon points={pts(ONE.left)} strokeLinejoin="round" style={{ fill: alpha(C.gold, 0.25), stroke: C.gold, strokeWidth: 1.5 }} />
          <MathLabel tex="x = \frac{\pi}{3}" x={L.X(Math.PI / 3)} y={L.Y(0.43) - 12} size={18} color={C.gold} valign="bottom" />
          <polygon points={pts(cur)} strokeLinejoin="round" style={{ fill: alpha(C.gold, 0.6), stroke: C.gold, strokeWidth: 2 }} />
        </g>
      )}
      {ratio > 0.001 && (
        <g opacity={r2(ratio)}>
          <Label x={rx0 - 6} y={R.Y(0.95)} size={18} anchor="end" color={C.gold}>
            높이 2배
          </Label>
          <Label x={rx0 - 6} y={R.Y(0.12)} size={18} anchor="end" color={C.gold}>
            폭 ½배
          </Label>
        </g>
      )}

      {/* 높이와 폭 */}
      <g opacity={r2(trade)}>
        <Label x={L.X(0.8)} y={246} size={18} color={C.inkSoft}>
          높이 × 폭
        </Label>
        <MathLabel tex="\sin x\textcolor{gold}{\cos x} \times dx" x={L.X(0.8)} y={274} size={22} color={C.ink} />
        <Label x={R.X(0.55)} y={246} size={18} color={C.inkSoft}>
          높이 × 폭
        </Label>
        <MathLabel tex="\sin x \times \textcolor{gold}{\cos x}\,dx" x={R.X(0.55)} y={274} size={22} color={C.ink} />
      </g>
      <MathLabel tex="=" x={(L.X(0.8) + R.X(0.55)) / 2} y={274} size={26} color={C.ink} opacity={r2(same)} />

      {/* 모두 옮기기 */}
      {ALL.map((s, i) => {
        const show = stagger(t, T.sweep + 0.2, 0.35, 0.4, i);
        if (show < 0.001) return null;
        const go = stagger(t, T.sweep + 0.5, 0.35, 0.8, i);
        const at = s.left.map((p, k) => lerpPoint(p, s.right[k], go));
        const col = mix(C.function, C.algebra, go);
        return (
          <g key={i} opacity={r2(show)}>
            <polygon points={pts(s.left)} strokeLinejoin="round" style={{ fill: alpha(C.function, 0.3), stroke: C.function, strokeWidth: 1.2 }} />
            <polygon points={pts(at)} strokeLinejoin="round" style={{ fill: alpha(col, 0.45), stroke: col, strokeWidth: 1.4 }} />
          </g>
        );
      })}
      <g opacity={r2(fin)}>
        <MathLabel tex="\frac{1}{2}" x={R.X(0.72)} y={R.Y(0.3)} size={22} color={C.algebra} />
        <MathLabel tex="\int_0^{\frac{\pi}{2}} \sin x\cos x\,dx = \int_0^1 t\,dt = \frac{1}{2}" x={240} y={262} size={22} color={C.ink} />
      </g>
    </g>
  );
}
