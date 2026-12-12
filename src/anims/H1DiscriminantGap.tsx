/**
 * 고1 판별식의 까닭 — 두 근 사이의 금색 거리는 √ 안의 수가 정한다.
 * y = x² − 2x + c(레슨의 위젯과 같은 식). 근의 공식으로 x = 1 ± √(4 − 4c)/2,
 * 곧 두 근은 대칭축 x = 1에서 양쪽으로 √(4 − 4c)/2씩 떨어져 있다.
 * c = −3 → 0 → 1 → 2로 올리면 √ 안의 수 4 − 4c는 16 → 4 → 0 → −4,
 * 금색 거리는 2 → 1 → 0 → (실수인 거리가 없다). 그래서 만나는 점이 2개 → 2개 → 1개 → 0개.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, MathLabel, coordWindow, pulse, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, rise: 3.8, touch: 7.6, lift: 11.2, see: 14.8, end: 18.6 };

export const meta: AnimMeta = {
  title: "√ 안의 수 4 − 4c가 16, 4, 0, −4로 줄면 금색 거리가 2, 1, 0이 되었다가 사라져 x축과 만나는 점이 2개, 1개, 0개가 돼요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "근의 공식으로 풀면 $x = 1 \\pm \\frac{\\sqrt{4 - 4c}}{2}$예요. $c = -3$이면 두 점은 점선에서 양쪽으로 2씩 떨어져요." },
    { at: T.rise, caption: "포물선을 올려 $c = 0$이 되면 √ 안의 수가 16에서 4로 줄고, 금색 거리도 2에서 1로 줄어요." },
    { at: T.touch, caption: "$c = 1$이면 √ 안의 수가 0이라 거리도 0이에요. 두 점이 꼭짓점 하나로 붙어요." },
    { at: T.lift, caption: "$c = 2$이면 √ 안의 수가 $-4$로 음수예요. 실수인 거리가 없으니 x축과 만나지 않아요." },
    { at: T.see, caption: "만나는 점의 개수는 √ 안의 수 $b^2 - 4ac$가 양수인지, 0인지, 음수인지로 정해져요." },
  ],
  still: T.end,
};

/* ───── 수 ───── */

/** c: −3에서 0, 1, 2로 */
const cAt = (t: number) => -3 + 3 * seg(t, T.rise + 0.5, T.rise + 2.3) + seg(t, T.touch + 0.5, T.touch + 2.1) + seg(t, T.lift + 0.5, T.lift + 1.9);
/** 대칭축에서 근까지의 거리 √(4 − 4c)/2 = √(1 − c). c > 1이면 실수인 거리가 없다(null) */
const gapOf = (c: number) => (c <= 1 + 1e-9 ? Math.sqrt(Math.max(0, 1 - c)) : null);

/* ───── 그래프 ───── */

const W = coordWindow({ x: [-2.4, 4.4], y: [-4.4, 3.6], box: [16, 92, 448, 200] });
const AXIS_Y = W.Y(0);
const MID_X = W.X(1);

/** 창 밖으로 나가는 곳에서 잘라 그린 포물선(clipPath 없이) */
function parabolaPath(c: number, n = 160): string {
  const f = (x: number) => x * x - 2 * x + c;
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

/** 멈추는 자리마다 오른쪽 위에 쓰는 값 */
const STOPS = [
  { c: "-3", gap: "\\frac{\\sqrt{16}}{2} = 2", dist: "2", on: -1, off: T.rise + 0.1 },
  { c: "0", gap: "\\frac{\\sqrt{4}}{2} = 1", dist: "1", on: T.rise + 2.4, off: T.touch + 0.1 },
  { c: "1", gap: "\\frac{\\sqrt{0}}{2} = 0", dist: null, on: T.touch + 2.2, off: T.lift + 0.1 },
  { c: "2", gap: "\\textcolor{bad}{\\frac{\\sqrt{-4}}{2}}", dist: null, on: T.lift + 2.0, off: T.see + 0.1 },
];

/** 마지막 장면: 세 포물선과 √ 안의 수 */
const GHOSTS = [
  { c: -3, tex: "\\sqrt{16}", color: C.good, y: W.Y(-2.96) },
  { c: 1, tex: "\\sqrt{0}", color: C.gold, y: W.Y(-0.64) },
  { c: 2, tex: "\\sqrt{-4}", color: C.bad, y: W.Y(2) },
];

export default function H1DiscriminantGap({ t }: AnimProps) {
  const c = cAt(t);
  const gap = gapOf(c);
  const grow = seg(t, 0.4, 1.4);
  const shown = gap === null ? 0 : gap * grow;
  // 두 점이 붙은 순간 반짝, c가 1을 넘으면 점이 사라진다
  const dotOp = gap === null ? 0 : 1;
  const merged = pulse(t, T.touch + 2.2, 0.8);
  const ghostOp = seg(t, T.see + 0.3, T.see + 0.9);

  return (
    <g>
      {/* 대칭축 x = 1(파랑 점선) */}
      <line x1={MID_X} x2={MID_X} y1={W.Y(W.y[0])} y2={W.Y(W.y[1])} style={{ stroke: C.function, strokeWidth: 2, strokeDasharray: "6 6", opacity: 0.7 }} />
      <MathLabel tex="x = 1" x={MID_X + 8} y={101} size={20} color={C.function} anchor="start" valign="middle" />

      {/* x축(땅) */}
      <Arrow from={[W.X(W.x[0]), AXIS_Y]} to={[466, AXIS_Y]} color={C.inkSoft} width={2.5} headSize={10} />
      {[-2, -1, 0, 1, 2, 3, 4].map((v) => (
        <line key={v} x1={W.X(v)} x2={W.X(v)} y1={AXIS_Y - 5} y2={AXIS_Y + 5} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      ))}
      <MathLabel tex="x" x={456} y={AXIS_Y - 16} size={20} color={C.inkSoft} valign="middle" />

      {/* 마지막 장면의 흐린 포물선 둘 */}
      {ghostOp > 0.001 &&
        GHOSTS.slice(0, 2).map((g) => (
          <path key={g.c} d={parabolaPath(g.c)} fill="none" style={{ stroke: C.function, strokeWidth: 2.5, opacity: 0.35 * ghostOp }} />
        ))}

      {/* 포물선 */}
      <path d={parabolaPath(c)} fill="none" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 3.5 }} />

      {/* 금색 거리 */}
      {shown > 0.004 && (
        <>
          <line x1={MID_X} x2={W.X(1 + shown)} y1={AXIS_Y} y2={AXIS_Y} strokeLinecap="round" style={{ stroke: C.gold, strokeWidth: 7, opacity: 0.85 }} />
          <line x1={MID_X} x2={W.X(1 - shown)} y1={AXIS_Y} y2={AXIS_Y} strokeLinecap="round" style={{ stroke: C.gold, strokeWidth: 7, opacity: 0.85 }} />
        </>
      )}

      {/* 마지막 장면: 흐린 포물선의 만나는 점 */}
      {ghostOp > 0.001 && (
        <>
          <Dot at={[W.X(-1), AXIS_Y]} r={5} color={C.good} opacity={ghostOp * 0.8} />
          <Dot at={[W.X(3), AXIS_Y]} r={5} color={C.good} opacity={ghostOp * 0.8} />
          <Dot at={[MID_X, AXIS_Y]} r={5} color={C.good} opacity={ghostOp * 0.8} />
        </>
      )}

      {/* 만나는 점(초록) */}
      {gap !== null && (
        <>
          <Dot at={[W.X(1 + gap), AXIS_Y]} r={6 + 2 * merged} color={C.good} opacity={dotOp} />
          {gap > 1e-6 && <Dot at={[W.X(1 - gap), AXIS_Y]} r={6} color={C.good} opacity={dotOp} />}
        </>
      )}

      {/* 금색 거리의 길이 */}
      {STOPS.map((s, i) =>
        s.dist ? (
          <g key={i}>
            {[-1, 1].map((side) => (
              <MathLabel
                key={side}
                tex={s.dist as string}
                x={(MID_X + W.X(1 + side * Number(s.dist))) / 2}
                y={AXIS_Y - 15}
                size={20}
                color={C.gold}
                valign="middle"
                opacity={stopOp(t, s.on, s.off) * (i === 0 ? seg(t, 1.3, 1.7) : 1)}
              />
            ))}
          </g>
        ) : null,
      )}

      {/* 마지막 장면: √ 안의 수 */}
      {GHOSTS.map((g, i) => (
        <MathLabel key={g.c} tex={g.tex} x={MID_X} y={g.y} size={20} color={g.color} valign="middle" opacity={stagger(t, T.see + 0.9, 0.35, 0.4, i)} />
      ))}

      {/* 근의 공식(왼쪽 위) */}
      <MathLabel tex="x = \textcolor{function}{1} \pm \textcolor{gold}{\frac{\sqrt{4 - 4c}}{2}}" x={20} y={46} size={24} anchor="start" valign="middle" />

      {/* 멈춘 자리의 값(오른쪽 위) */}
      {STOPS.map((s, i) => {
        const op = stopOp(t, s.on, s.off);
        return op > 0.001 ? (
          <g key={i}>
            <MathLabel tex={`c = ${s.c}`} x={460} y={26} size={22} anchor="end" valign="middle" opacity={op} />
            <MathLabel tex={s.gap} x={460} y={63} size={22} color={C.gold} anchor="end" valign="middle" opacity={op} />
          </g>
        ) : null;
      })}
      <MathLabel tex="b^{2} - 4ac = 4 - 4c" x={460} y={46} size={22} anchor="end" valign="middle" opacity={seg(t, T.see + 1.9, T.see + 2.3)} />
    </g>
  );
}

/** 멈춘 자리의 값: on에 나타나고 off에 사라진다 */
function stopOp(t: number, on: number, off: number) {
  return seg(t, on, on + 0.4) * (1 - seg(t, off, off + 0.3));
}

