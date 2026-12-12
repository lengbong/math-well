/**
 * 고1 이차방정식과 이차함수 — 포물선과 직선이 만나는 점을 왜 x축 문제로 바꿀 수 있는가.
 * 포물선 y = x² − 1(파랑)과 직선 y = x + 1(보라)은 레슨의 위젯과 같은 식이다.
 * 같은 x에서 높이 차이(포물선 − 직선)를 금색 막대로 세우고, 막대마다 그 자리의 직선 높이만큼 내린다.
 * 점 (x, y)를 (x, y − (x + 1))로 세로로만 미는 것이라 막대의 길이는 그대로이고,
 * 직선은 x축에 눕고 막대 끝은 y = x² − x − 2를 그린다. 만나는 점(차이 0)은 x축과 만나는 점이 된다.
 * 직선 y = x + n을 내리면(n = 1 → −5/4 → −2) 만나는 점과 x축과 만나는 점이 함께 2개 → 1개 → 0개가 된다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, MathLabel, clamp, coordWindow, lerp, measureTex, pulse, r2, seg, stagger, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, bars: 2.8, drop: 6.6, touch: 11.4, apart: 14.8, end: 18.4 };

export const meta: AnimMeta = {
  title:
    "포물선 y = x² − 1과 직선 y = x + 1의 높이 차이를 막대로 세워 직선이 x축에 눕도록 내리면 막대 끝이 y = x² − x − 2를 그리고, 두 그래프가 만나는 점은 이 포물선이 x축과 만나는 점이 되어 직선을 내려도 개수가 함께 바뀌어요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "포물선 $y = x^2 - 1$과 직선 $y = x + 1$이 초록 점 두 곳에서 만나요." },
    { at: T.bars, caption: "같은 $x$에서 포물선의 높이에서 직선의 높이를 뺀 만큼 금색 막대를 세워요. 초록 점에서는 0이에요." },
    { at: T.drop, caption: "직선이 x축에 눕도록 막대를 내리면 막대 끝이 $y = x^2 - x - 2$를 그려요. 초록 점은 x축의 $-1$과 2에 놓여요." },
    { at: T.touch, caption: "직선을 내려 포물선에 닿게 하면, 차이 포물선도 x축에 한 점에서 닿아요." },
    { at: T.apart, caption: "더 내리면 둘 다 만나지 않아요. 만나는 점의 개수는 차이 포물선이 x축과 만나는 개수와 늘 같아요." },
  ],
  still: T.touch - 0.3,
};

/* ───── 수 ───── */

const P = (x: number) => x * x - 1;
/** 직선 y = x + n의 n: 1 → −5/4(접한다) → −2(만나지 않는다) */
const nAt = (t: number) => 1 - 2.25 * seg(t, T.touch + 0.5, T.touch + 2.5) - 0.75 * seg(t, T.apart + 0.3, T.apart + 1.5);
/** 만나는 점의 x: x² − 1 = x + n, 곧 x² − x − (1 + n) = 0 → x = (1 ± √(5 + 4n)) / 2 */
function meetXs(n: number): number[] {
  const d = 5 + 4 * n;
  if (d < -1e-9) return [];
  if (d < 1e-6) return [0.5];
  const r = Math.sqrt(d);
  return [(1 - r) / 2, (1 + r) / 2];
}
/** 막대를 세우는 x(−1과 2는 만나는 점이라 길이 0) */
const BAR_XS = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5];

/* ───── 그래프 ───── */

const W = coordWindow({ x: [-2, 3], y: [-2.6, 5.4], box: [20, 50, 440, 236] });
const AXIS_Y = W.Y(0);

/** 창 밖으로 나가는 곳에서 잘라 그린 곡선(clipPath 없이) */
function curvePath(f: (x: number) => number, n = 160): string {
  const [lo, hi] = W.y;
  const [x0, x1] = W.x;
  const inside = (y: number) => y >= lo && y <= hi;
  const pt = (x: number, y: number) => `${r2(W.X(x))} ${r2(W.Y(y))}`;
  let d = "";
  let px = x0;
  let py = f(x0);
  if (inside(py)) d += `M${pt(px, py)}`;
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = f(x);
    const pin = inside(py);
    const now = inside(y);
    if (pin && now) d += `L${pt(x, y)}`;
    else if (pin !== now) {
      const edge = (pin ? y : py) > hi ? hi : lo;
      const xe = px + ((edge - py) / (y - py)) * (x - px);
      d += pin ? `L${pt(xe, edge)}` : `M${pt(xe, edge)}L${pt(x, y)}`;
    }
    px = x;
    py = y;
  }
  return d;
}

/** 직선 y = mx + b를 창 안에서만 */
function linePath(m: number, b: number): string {
  let [x0, x1] = W.x;
  const [lo, hi] = W.y;
  if (Math.abs(m) > 1e-9) {
    const xa = (lo - b) / m;
    const xb = (hi - b) / m;
    x0 = Math.max(x0, Math.min(xa, xb));
    x1 = Math.min(x1, Math.max(xa, xb));
  } else if (b < lo || b > hi) return "";
  if (x1 <= x0) return "";
  return `M${r2(W.X(x0))} ${r2(W.Y(m * x0 + b))}L${r2(W.X(x1))} ${r2(W.Y(m * x1 + b))}`;
}

/* ───── 위의 식: 두 식 → 차이의 식 ───── */

const S = 22;
const BIN = (4 / 18) * S;
const REL = (5 / 18) * S;
const TOP_Y = 26;

type Item = { tex: string; color?: Color; gap?: number };
type Piece = { tex: string; color: Color; cx: number };

/** 조각들을 cx를 가운데로 한 줄에 늘어놓는다(gap = 조각 앞의 띄움) */
function row(items: Item[], cx: number): Piece[] {
  const ws = items.map((it) => measureTex(it.tex, S).width);
  const total = ws.reduce((a, w, i) => a + w + (items[i].gap ?? 0), 0);
  let x = cx - total / 2;
  return items.map((it, i) => {
    x += it.gap ?? 0;
    const p = { tex: it.tex, color: it.color ?? C.ink, cx: x + ws[i] / 2 };
    x += ws[i];
    return p;
  });
}

const LEG_P = row([{ tex: "y" }, { tex: "=", gap: REL }, { tex: "x^{2} - 1", color: C.function, gap: REL }], 130);
const LEG_L = row([{ tex: "y" }, { tex: "=", gap: REL }, { tex: "x + 1", color: C.algebra, gap: REL }], 350);
const BAND = row(
  [
    { tex: "y" },
    { tex: "=", gap: REL },
    { tex: "(", gap: REL },
    { tex: "x^{2} - 1", color: C.function },
    { tex: ")" },
    { tex: "-", gap: BIN },
    { tex: "(", gap: BIN },
    { tex: "x + 1", color: C.algebra },
    { tex: ")" },
    { tex: "=", gap: REL },
    { tex: "x^{2} - x - 2", color: C.gold, gap: REL },
  ],
  240,
);

export default function H1GapBarsToAxis({ t }: AnimProps) {
  const n = nAt(t);
  const s = seg(t, T.drop + 0.9, T.drop + 3.3);
  const lineOf = (x: number) => x + n;
  // 막대 끝·만나는 점을 세로로 민 자리: y − s·(직선의 높이)
  const sheared = (x: number, y: number) => y - s * lineOf(x);
  const xs = meetXs(n);

  // 위의 식: 두 식이 차이의 식으로 모이고(m), 직선이 움직이기 전에 사라진다
  const m = seg(t, T.drop + 0.1, T.drop + 1.1);
  const tail = seg(t, T.drop + 3.3, T.drop + 3.7);
  const bandOut = 1 - seg(t, T.touch, T.touch + 0.35);
  const rootsOp = seg(t, T.drop + 3.5, T.drop + 3.9) * bandOut;
  const touchPulse = pulse(t, T.touch + 2.5, 0.5);

  return (
    <g>
      {/* x축 */}
      <Arrow from={[8, AXIS_Y]} to={[470, AXIS_Y]} color={C.inkSoft} width={2.5} headSize={10} />
      {[-2, -1, 0, 1, 2, 3].map((v) => (
        <line key={v} x1={W.X(v)} x2={W.X(v)} y1={AXIS_Y - 5} y2={AXIS_Y + 5} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      ))}
      <MathLabel tex="x" x={460} y={AXIS_Y - 16} size={20} color={C.inkSoft} valign="middle" />

      {/* 눕는 직선(보라): 끝나면 x축 위에 그대로 남는다 */}
      {s > 0 && <path d={linePath(1 - s, (1 - s) * n)} fill="none" strokeLinecap="round" style={{ stroke: C.algebra, strokeWidth: 4, opacity: 0.8 }} />}

      {/* 포물선(파랑)과 직선(보라) */}
      <path d={curvePath(P)} fill="none" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 3.5 }} />
      <path d={linePath(1, n)} fill="none" strokeLinecap="round" style={{ stroke: C.algebra, strokeWidth: 3.5 }} />

      {/* 차이 포물선(금색 점선): 포물선을 같이 밀어 내린 것 */}
      {s > 0 && (
        <path
          d={curvePath((x) => P(x) - s * lineOf(x))}
          fill="none"
          strokeLinecap="round"
          style={{ stroke: C.gold, strokeWidth: 3, strokeDasharray: "7 6", opacity: clamp(s / 0.15, 0, 1) }}
        />
      )}

      {/* 높이 차이 막대(금색): 직선에서 포물선까지, 내려도 길이는 그대로 */}
      {BAR_XS.map((x, i) => {
        const grow = stagger(t, T.bars + 0.4, 0.22, 0.5, i);
        if (grow <= 0) return null;
        const base = sheared(x, lineOf(x));
        const tip = base + grow * (P(x) - lineOf(x));
        if (Math.abs(tip - base) < 1e-6) return null;
        return <line key={x} x1={W.X(x)} x2={W.X(x)} y1={W.Y(base)} y2={W.Y(tip)} style={{ stroke: C.gold, strokeWidth: 6, opacity: 0.85 }} />;
      })}

      {/* 만나는 점에서 x축까지(초록 점선) */}
      {s > 0 &&
        xs.map((x) => (
          <line key={`g${x}`} x1={W.X(x)} x2={W.X(x)} y1={W.Y(P(x))} y2={W.Y(sheared(x, P(x)))} style={{ stroke: C.good, strokeWidth: 2, strokeDasharray: "3 5", opacity: 0.9 }} />
        ))}

      {/* 만나는 점(초록)과 그 점을 밀어 내린 점 */}
      {xs.map((x, i) => {
        const r = 6 + 2.5 * pulse(t, 0.5, 0.8) + 2.5 * pulse(t, T.bars + 0.65 + 0.22 * (i === 0 ? 1 : 7), 0.6) + 3 * touchPulse;
        return (
          <g key={`d${x}`}>
            <Dot at={[W.X(x), W.Y(P(x))]} r={r} color={C.good} />
            {s > 0 && <Dot at={[W.X(x), W.Y(sheared(x, P(x)))]} r={r} color={C.good} />}
          </g>
        );
      })}

      {/* x축과 만나는 곳의 x좌표 */}
      {rootsOp > 0.001 && (
        <>
          <MathLabel tex="-1" x={W.X(-1.17)} y={AXIS_Y + 20} size={20} valign="middle" opacity={rootsOp} />
          <MathLabel tex="2" x={W.X(2.16)} y={AXIS_Y + 19} size={20} valign="middle" opacity={rootsOp} />
        </>
      )}

      {/* 위의 식 */}
      <Top m={m} tail={tail} out={bandOut} />
    </g>
  );
}

/** 위의 식: 포물선·직선의 식(m = 0) → 포물선 − 직선 = 차이 포물선의 식(m = 1, tail로 오른쪽 끝이 나타난다) */
function Top({ m, tail, out }: { m: number; tail: number; out: number }) {
  if (out <= 0.001) return null;
  const pin = clamp((m - 0.5) / 0.5, 0, 1);
  const lab = (p: Piece, x: number, op: number, key: string) =>
    op > 0.001 ? <MathLabel key={key} tex={p.tex} x={x} y={TOP_Y} size={S} color={p.color} valign="middle" opacity={op * out} /> : null;
  return (
    <g>
      {lab(LEG_P[0], lerp(LEG_P[0].cx, BAND[0].cx, m), 1, "py")}
      {lab(LEG_P[1], lerp(LEG_P[1].cx, BAND[1].cx, m), 1, "pe")}
      {lab(LEG_P[2], lerp(LEG_P[2].cx, BAND[3].cx, m), 1, "pf")}
      {lab(LEG_L[0], LEG_L[0].cx, 1 - clamp(m / 0.4, 0, 1), "ly")}
      {lab(LEG_L[1], LEG_L[1].cx, 1 - clamp(m / 0.4, 0, 1), "le")}
      {lab(LEG_L[2], lerp(LEG_L[2].cx, BAND[7].cx, m), 1, "lf")}
      {[2, 4, 5, 6, 8].map((i) => lab(BAND[i], BAND[i].cx, pin, `b${i}`))}
      {[9, 10].map((i) => lab(BAND[i], BAND[i].cx, tail, `b${i}`))}
    </g>
  );
}
