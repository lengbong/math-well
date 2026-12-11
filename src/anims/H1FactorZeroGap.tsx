/**
 * 고1 인수정리의 까닭 — 막대(나머지)가 0이면 내릴 것이 없다.
 * f(x) = x³ − 7x + 6 = (x − 1)(x − 2)(x + 3) (레슨의 위젯과 같은 식).
 * x − a로 나누면 f(x) = (x − a)Q(x) + f(a)이니, 점선 (x − a)Q(x)는 파란 곡선을 막대 높이 f(a)만큼
 * 통째로 내린 곡선이고 x = a에서 0이다. 곡선 사이 간격은 어디서나 f(a)(주황).
 * a = 0: 막대 6, 점선 x(x² − 7). a를 1로 옮기면 막대가 0 → 점선과 곡선이 겹친다 → f(x) = (x − 1)(x² + x − 6).
 * x = 2, −3에서도 높이 0 → f(x) = (x − 1)(x − 2)(x + 3).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, Label, MathLabel, coordWindow, ease, lerp, measureTex, mix, pulse, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, lower: 3, slide: 7, zero: 11, all: 14.5, end: 18.5 };

export const meta: AnimMeta = {
  title: "막대 높이 f(a)가 0이면 곡선을 내릴 필요가 없어 f(x)가 그대로 (x − a) × (몫)이에요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "파란 곡선은 $f(x) = x^3 - 7x + 6$의 그래프예요. $x = 0$의 주황 막대 6은 $x$로 나눈 나머지예요." },
    { at: T.lower, caption: "곡선 전체를 나머지 6만큼 내리면 점선 $x(x^2 - 7)$이 돼요. 점선은 $x = 0$에서 0이에요." },
    { at: T.slide, caption: "막대를 $x = 1$로 옮기면 높이가 0이 돼요. 내릴 것이 없으니 점선과 곡선이 겹쳐요." },
    { at: T.zero, caption: "나머지가 0이라 $f(x) = (x - 1)(x^2 + x - 6)$이에요. $x - 1$은 $f(x)$의 인수예요." },
    { at: T.all, caption: "$x = 2$, $x = -3$에서도 높이가 0이에요. $x$축과 만나는 곳마다 인수가 하나씩 있어요." },
  ],
  still: T.end,
};

/* ───── 수 ───── */

const f = (x: number) => x * x * x - 7 * x + 6;
/** 막대 자리 a: 0에 머물다 1로 */
const aAt = (t: number) => seg(t, T.slide + 0.5, T.slide + 2.5);
/** 점선을 내린 양: 처음에는 0에서 6으로 내려가고, 그 뒤로는 막대 높이 f(a) */
const shiftAt = (t: number) => (t < T.slide ? 6 * seg(t, T.lower + 0.4, T.lower + 2.0) : f(aAt(t)));

/* ───── 그래프 ───── */

const W = coordWindow({ x: [-4, 3.6], y: [-9, 15], box: [20, 58, 440, 226] });
const AXIS_Y = W.Y(0);

/** y가 창 밖으로 나가는 곳에서 경계까지 잘라 그린 곡선(clipPath 없이) */
function clippedPath(fn: (x: number) => number, x0 = W.x[0], x1 = W.x[1], n = 240): string {
  const [lo, hi] = W.y;
  const inside = (y: number) => y >= lo && y <= hi;
  const pt = (x: number, y: number) => `${r2(W.X(x))} ${r2(W.Y(y))}`;
  let d = "";
  let px = x0;
  let py = fn(x0);
  if (inside(py)) d += `M${pt(px, py)}`;
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = fn(x);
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

const F_PATH = clippedPath(f);
const TICKS = [-3, -2, -1, 0, 1, 2, 3];
/** 간격을 보여 줄 자리(막대 말고) */
const GAPS = [-2.2, 2.9];

/* ───── 위: 식 한 줄 ───── */

const ROW_Y = 24;
const ROW_S = 22;
const UL_Y = ROW_Y + 16;
const GAP_EQ = (5 / 18) * ROW_S;
const GAP_OP = (4 / 18) * ROW_S;

interface Row {
  l: string;
  m: string;
  r?: string;
}
interface Placed {
  x0: number;
  wl: number;
  weq: number;
  wm: number;
  wplus: number;
  wr: number;
}
const W_EQ = measureTex("=", ROW_S).width;
const W_PLUS = measureTex("+", ROW_S).width;
function place(row: Row, x0?: number): Placed {
  const wl = measureTex(row.l, ROW_S).width;
  const wm = measureTex(row.m, ROW_S).width;
  const wr = row.r ? measureTex(row.r, ROW_S).width : 0;
  const total = wl + 2 * GAP_EQ + W_EQ + wm + (row.r ? 2 * GAP_OP + W_PLUS + wr : 0);
  return { x0: x0 ?? 240 - total / 2, wl, weq: W_EQ, wm, wplus: W_PLUS, wr };
}

const LHS = "\\textcolor{function}{x^3 - 7x + 6}";
const ROWS = {
  start: { l: LHS, m: "\\textcolor{inkSoft}{x(x^2 - 7)}", r: "\\textcolor{gold}{6}" },
  general: { l: "\\textcolor{function}{f(x)}", m: "\\textcolor{inkSoft}{(x - a)Q(x)}", r: "\\textcolor{gold}{f(a)}" },
  zero: { l: LHS, m: "\\textcolor{good}{(x - 1)}\\textcolor{inkSoft}{(x^2 + x - 6)}", r: "\\textcolor{gold}{0}" },
  factor: { l: LHS, m: "\\textcolor{good}{(x - 1)}\\textcolor{inkSoft}{(x^2 + x - 6)}" },
  all: { l: LHS, m: "\\textcolor{good}{(x - 1)(x - 2)(x + 3)}" },
} satisfies Record<string, Row>;
const P_START = place(ROWS.start);
const P_GENERAL = place(ROWS.general);
const P_ZERO = place(ROWS.zero);
const P_FACTOR = place(ROWS.factor);
const P_ALL = place(ROWS.all, P_FACTOR.x0); // 왼쪽을 그대로 두고 오른쪽만 바꾼다

/** 식 한 줄: 왼쪽(파란 실선 밑줄) = 곱(회색 점선 밑줄) + 나머지(주황 밑줄) */
function FormulaRow({ row, p, x0 = p.x0, restOpacity = 1 }: { row: Row; p: Placed; x0?: number; restOpacity?: number }) {
  const xEq = x0 + p.wl + GAP_EQ;
  const xM = xEq + p.weq + GAP_EQ;
  const xPlus = xM + p.wm + GAP_OP;
  const xR = xPlus + p.wplus + GAP_OP;
  return (
    <g>
      <MathLabel tex={row.l} x={x0} y={ROW_Y} size={ROW_S} anchor="start" />
      <line x1={r2(x0)} x2={r2(x0 + p.wl)} y1={UL_Y} y2={UL_Y} style={{ stroke: C.function, strokeWidth: 2.5 }} />
      <MathLabel tex="=" x={xEq} y={ROW_Y} size={ROW_S} anchor="start" />
      <MathLabel tex={row.m} x={xM} y={ROW_Y} size={ROW_S} anchor="start" />
      <line x1={r2(xM)} x2={r2(xM + p.wm)} y1={UL_Y} y2={UL_Y} strokeDasharray="6 4" style={{ stroke: C.inkSoft, strokeWidth: 2.5 }} />
      {row.r && restOpacity > 0.001 && (
        <g opacity={r2(restOpacity)}>
          <MathLabel tex="+" x={xPlus} y={ROW_Y} size={ROW_S} anchor="start" />
          <MathLabel tex={row.r} x={xR} y={ROW_Y} size={ROW_S} anchor="start" />
          <line x1={r2(xR)} x2={r2(xR + p.wr)} y1={UL_Y} y2={UL_Y} style={{ stroke: C.gold, strokeWidth: 3 }} />
        </g>
      )}
    </g>
  );
}

export default function H1FactorZeroGap({ t }: AnimProps) {
  const a = aAt(t);
  const s = shiftAt(t);
  const fa = f(a);
  const dashedOn = seg(t, T.lower, T.lower + 0.3);
  const dashedPath = dashedOn > 0.001 ? clippedPath((x) => f(x) - s) : "";
  const gapLabels = seg(t, T.lower + 2.1, T.lower + 2.5, ease.out) * (1 - seg(t, T.slide, T.slide + 0.2));
  const barLabel = 1 - seg(t, T.slide, T.slide + 0.2);
  const ring = seg(t, T.lower + 2.0, T.lower + 2.4, ease.out);
  const green = seg(t, T.slide + 2.6, T.slide + 3.0);
  const zeroLabel = seg(t, T.slide + 2.7, T.slide + 3.1, ease.out) * (1 - seg(t, T.all, T.all + 0.3));
  const glow = pulse(t, 0.4, 0.9);

  // 식 한 줄: 처음 → 일반 → 나머지 0 → (+ 0을 지우고 가운데로) → 인수 셋
  const rowStart = seg(t, 0.5, 1.0) * (1 - seg(t, T.slide + 0.1, T.slide + 0.4));
  const rowGeneral = seg(t, T.slide + 0.3, T.slide + 0.7) * (1 - seg(t, T.zero, T.zero + 0.3));
  const rowZero = seg(t, T.zero + 0.2, T.zero + 0.6) * (1 - seg(t, T.all + 1.4, T.all + 2.0));
  const restGone = seg(t, T.zero + 1.3, T.zero + 1.7);
  const recenter = seg(t, T.zero + 1.5, T.zero + 2.3);
  const rowAll = seg(t, T.all + 1.4, T.all + 2.0);
  const rootRings = [
    { x: 2, p: stagger(t, T.all + 0.5, 0.4, 0.4, 0, ease.out) },
    { x: -3, p: stagger(t, T.all + 0.5, 0.4, 0.4, 1, ease.out) },
  ];

  return (
    <g>
      {/* 식 한 줄 */}
      <Fade show={rowStart}>
        <FormulaRow row={ROWS.start} p={P_START} />
      </Fade>
      <Fade show={rowGeneral}>
        <FormulaRow row={ROWS.general} p={P_GENERAL} />
      </Fade>
      <Fade show={rowZero}>
        <FormulaRow row={ROWS.zero} p={P_ZERO} x0={lerp(P_ZERO.x0, P_FACTOR.x0, recenter)} restOpacity={1 - restGone} />
      </Fade>
      <Fade show={rowAll}>
        <FormulaRow row={ROWS.all} p={P_ALL} />
      </Fade>

      {/* x축과 눈금 */}
      <Arrow from={[W.left, AXIS_Y]} to={[W.right + 6, AXIS_Y]} color={C.inkSoft} width={2} headSize={10} />
      <MathLabel tex="x" x={W.right + 4} y={AXIS_Y - 12} size={20} color={C.inkSoft} anchor="end" valign="bottom" />
      {TICKS.map((v) => (
        <line key={v} x1={r2(W.X(v))} x2={r2(W.X(v))} y1={AXIS_Y - 5} y2={AXIS_Y + 5} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      ))}

      {/* 곡선 f */}
      <path d={F_PATH} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 3 }} />

      {/* 간격: 막대 말고 다른 자리에서도 같은 길이 */}
      {s > 0.02 &&
        GAPS.map((x) => (
          <line
            key={x}
            x1={r2(W.X(x))}
            x2={r2(W.X(x))}
            y1={r2(W.Y(f(x) - s))}
            y2={r2(W.Y(f(x)))}
            opacity={0.75}
            style={{ stroke: C.gold, strokeWidth: 4 }}
          />
        ))}
      <Fade show={gapLabels}>
        <Label x={W.X(GAPS[0]) - 9} y={W.Y(f(GAPS[0]) - 3)} size={18} weight="bold" color={C.gold} anchor="end">
          6
        </Label>
      </Fade>

      {/* 점선 (x − a)Q(x) = f(x) − f(a) */}
      {dashedPath && (
        <path
          d={dashedPath}
          fill="none"
          strokeLinejoin="round"
          strokeDasharray="7 5"
          opacity={r2(dashedOn)}
          style={{ stroke: C.inkSoft, strokeWidth: 2.5 }}
        />
      )}

      {/* 눈금 수(곡선 위에 — −3은 곡선을 비켜 조금 오른쪽) */}
      {TICKS.map((v) => (
        <MathLabel key={v} tex={`${v}`} x={W.X(v) + (v === -3 ? 8 : 0)} y={AXIS_Y + 12} size={18} color={C.inkSoft} valign="top" />
      ))}

      {/* 막대 f(a) */}
      {fa > 0.03 && (
        <line x1={r2(W.X(a))} x2={r2(W.X(a))} y1={AXIS_Y} y2={r2(W.Y(fa))} style={{ stroke: C.gold, strokeWidth: 7 + 3 * glow }} />
      )}
      <Fade show={barLabel}>
        <Label x={W.X(0) + 12} y={W.Y(6) - 4} size={20} weight="bold" color={C.gold} anchor="start">
          6
        </Label>
      </Fade>
      <circle cx={r2(W.X(a))} cy={AXIS_Y} r={5} style={{ fill: C.brand }} />

      {/* 점선이 x = a에서 x축을 지나는 곳 → 높이 0이면 초록 */}
      <Fade show={ring}>
        <circle cx={r2(W.X(a))} cy={AXIS_Y} r={8} style={{ fill: "none", stroke: mix(C.inkSoft, C.good, green), strokeWidth: 3 }} />
      </Fade>
      <Fade show={zeroLabel}>
        <Label x={W.X(1) + 12} y={AXIS_Y - 16} size={20} weight="bold" color={C.gold} anchor="start">
          0
        </Label>
      </Fade>
      {rootRings.map(({ x, p }) => (
        <Fade key={x} show={p}>
          <circle cx={r2(W.X(x))} cy={AXIS_Y} r={r2(8 * (0.6 + 0.4 * p))} style={{ fill: "none", stroke: C.good, strokeWidth: 3 }} />
        </Fade>
      ))}
    </g>
  );
}
