/**
 * 고1 함수와 일대일대응 — 그래프로 보기: 세로선 검사(vertical-line).
 * 왼쪽은 X = {1, 2, 3}에서 Y = {1, 2, 3, 4}로의 화살표 그림(1 → 2, 2 → 3, 3 → 4),
 * 오른쪽은 좌표평면이다.
 *  1. 화살 하나를 점 하나로: x는 x축에서 위로(초록), y는 y축에서 옆으로(주황) 따라가 만나는 곳이 (x, f(x))
 *  2. 세로선을 x = 1, 2, 3으로 옮기면 점을 하나씩만 만난다 — 그 x에서 나간 화살 하나
 *  3. 2에서 화살 하나(2 → 1)를 더 그으면 세로선 x = 2 위에 점이 두 개 — 화살 두 개 = 점 두 개
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, C, Dot, Label, Line, MathLabel, clamp01, coordWindow, mix, seg, stagger, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { arrows: 0, points: 2.8, sweep: 8.2, extra: 12.6, verdict: 15.4, end: 17.6 };

export const meta: AnimMeta = {
  title: "화살 하나가 점 하나 — 세로선과 두 점에서 만나면 그 x에서 화살이 두 개예요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.arrows, caption: "화살표 그림이에요. $X$의 $1$, $2$, $3$에서 화살이 하나씩 나가요." },
    { at: T.points, caption: "화살 $1 \\to 2$는 점 $(1, 2)$로 찍어요. 화살 하나가 점 하나가 돼요." },
    { at: T.sweep, caption: "세로선을 $x = 1$, $2$, $3$으로 옮기면 점을 하나씩만 만나요." },
    { at: T.extra, caption: "$2$에서 화살 $2 \\to 1$을 하나 더 그으면 세로선 $x = 2$ 위에 점이 두 개예요." },
    { at: T.verdict, caption: "세로선과 두 점에서 만나면 그 $x$에서 화살이 두 개예요. 함수가 아니에요." },
  ],
  still: T.end,
};

/* ───── 화살표 그림(왼쪽) ───── */

const XC = 62;
const YC = 166;
const X_ROW = [100, 160, 220];
const Y_ROW = [82, 134, 186, 238];
const ELEM = 14; // 원소 가운데에서 화살 끝까지
/** 함수 f: 1 → 2, 2 → 3, 3 → 4 */
const PAIRS: [number, number][] = [
  [1, 2],
  [2, 3],
  [3, 4],
];
/** 더 그은 화살 */
const EXTRA: [number, number] = [2, 1];

const arrowFrom = (x: number): [number, number] => [XC + ELEM, X_ROW[x - 1]];
const arrowTo = (y: number): [number, number] => [YC - ELEM, Y_ROW[y - 1]];

/* ───── 좌표평면(오른쪽) ───── */

const W = coordWindow({ x: [-0.4, 3.6], y: [-0.55, 4.75], box: [244, 14, 220, 272] });
const LINE_LO = 0;
const LINE_HI = 4.6;

function Oval({ cx, top, h, color, soft }: { cx: number; top: number; h: number; color: Color; soft: Color }) {
  return <rect x={cx - 22} y={top} width={44} height={h} rx={22} style={{ fill: soft, stroke: color, strokeWidth: 2 }} />;
}

function Ring({ x, y, r, color, p }: { x: number; y: number; r: number; color: Color; p: number }) {
  if (p <= 0.001) return null;
  return <circle cx={x} cy={y} r={r} opacity={p} style={{ fill: "none", stroke: color, strokeWidth: 3 }} />;
}

export default function H1FunctionArrowsToGraph({ t }: AnimProps) {
  /* 1. 화살이 하나씩 — 1, 2, 3에 차례로 고리 */
  const ring0 = (i: number) => stagger(t, 0.3, 0.45, 0.35, i) * (1 - seg(t, 2.1, 2.45));

  /* 2. 화살 → 점 */
  const s = (i: number) => T.points + 0.2 + 1.6 * i;
  const lit = (i: number) => seg(t, s(i), s(i) + 0.3) * (1 - seg(t, s(i) + 1.25, s(i) + 1.5));
  const guide = (i: number) => seg(t, s(i) + 0.2, s(i) + 0.7);
  const guideFade = (i: number) => 1 - 0.7 * seg(t, s(i) + 1.2, s(i) + 1.5);
  const pop = (i: number) => seg(t, s(i) + 0.65, s(i) + 0.95);
  const coordShow = (i: number) => seg(t, s(i) + 0.75, s(i) + 1.05) * (1 - seg(t, T.sweep + 0.05, T.sweep + 0.35));

  /* 3. 세로선 */
  const lineShow = seg(t, T.sweep + 0.1, T.sweep + 0.4);
  const a =
    0.5 +
    0.5 * seg(t, T.sweep + 0.4, T.sweep + 1.0) +
    seg(t, T.sweep + 1.7, T.sweep + 2.3) +
    seg(t, T.sweep + 3.0, T.sweep + 3.6) -
    seg(t, T.extra + 0.1, T.extra + 0.7);
  const hit = (k: number) => lineShow * clamp01(1 - Math.abs(a - k) / 0.2);

  /* 4. 화살 하나 더 */
  const extraDraw = seg(t, T.extra + 0.8, T.extra + 1.4);
  const extraGuide = seg(t, T.extra + 1.2, T.extra + 1.6);
  const extraPop = seg(t, T.extra + 1.4, T.extra + 1.7);
  const red = seg(t, T.extra + 1.7, T.extra + 2.1);

  /* 5. 판정 */
  const verdictLabels = seg(t, T.verdict + 0.1, T.verdict + 0.5);
  const arrowsTwo = seg(t, T.verdict + 0.35, T.verdict + 0.75);

  const lineColor = mix(C.good, C.bad, red);
  const anyHit = Math.max(hit(1), hit(2), hit(3));
  const lx = W.X(a);

  return (
    <g>
      {/* 화살표 그림 */}
      <rect x={8} y={8} width={212} height={284} rx={14} style={{ fill: C.sunken }} />
      <MathLabel tex="X" x={XC} y={32} size={22} color={C.geometry} />
      <MathLabel tex="Y" x={YC} y={32} size={22} color={C.gold} />
      <MathLabel tex="f" x={(XC + YC) / 2} y={32} size={22} color={C.function} />
      <Oval cx={XC} top={62} h={196} color={C.geometry} soft={C.geometrySoft} />
      <Oval cx={YC} top={52} h={216} color={C.gold} soft={C.goldSoft} />
      {PAIRS.map(([x, y], i) => (
        <Arrow key={`a${i}`} from={arrowFrom(x)} to={arrowTo(y)} color={C.function} width={2.5 + 1.5 * lit(i)} headSize={10} />
      ))}
      <Arrow from={arrowFrom(EXTRA[0])} to={arrowTo(EXTRA[1])} color={C.bad} width={2.5} headSize={10} progress={extraDraw} />
      {X_ROW.map((y, i) => (
        <MathLabel key={`x${i}`} tex={String(i + 1)} x={XC} y={y} size={22} />
      ))}
      {Y_ROW.map((y, i) => (
        <MathLabel key={`y${i}`} tex={String(i + 1)} x={YC} y={y} size={22} />
      ))}
      {X_ROW.map((y, i) => {
        const k = i + 1;
        const p = Math.max(ring0(i), lit(i), hit(k));
        const color = k === 2 ? mix(C.good, C.bad, red) : C.good;
        return <Ring key={`r${i}`} x={XC} y={y} r={16} color={color} p={k === 2 ? Math.max(p, red) : p} />;
      })}
      <Label x={(XC + YC) / 2 + 4} y={280} size={18} color={C.bad} weight="bold" opacity={arrowsTwo}>
        2에서 화살 2개
      </Label>

      {/* 좌표평면 */}
      <Axes win={W} xLabel="x" yLabel="y" />
      {[1, 2, 3].map((k) => (
        <Label key={`xt${k}`} x={W.X(k)} y={W.Y(0) + 8} size={18} valign="top" color={C.geometry} weight="bold">
          {String(k)}
        </Label>
      ))}
      {[1, 2, 3, 4].map((k) => (
        <Label key={`yt${k}`} x={W.X(0) - 9} y={W.Y(k)} size={18} anchor="end" color={C.gold} weight="bold">
          {String(k)}
        </Label>
      ))}
      {[1, 2, 3].map((k) => (
        <line key={`xk${k}`} x1={W.X(k)} x2={W.X(k)} y1={W.Y(0) - 5} y2={W.Y(0) + 5} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      ))}
      {[1, 2, 3, 4].map((k) => (
        <line key={`yk${k}`} x1={W.X(0) - 5} x2={W.X(0) + 5} y1={W.Y(k)} y2={W.Y(k)} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      ))}

      {/* 화살 → 점: 따라가는 길 */}
      {PAIRS.map(([x, y], i) => (
        <g key={`g${i}`} opacity={guideFade(i)}>
          <Line from={W.P(x, 0)} to={W.P(x, y)} color={C.geometry} width={2.5} dashed progress={guide(i)} />
          <Line from={W.P(0, y)} to={W.P(x, y)} color={C.gold} width={2.5} dashed progress={guide(i)} />
        </g>
      ))}
      <g opacity={1 - 0.7 * seg(t, T.extra + 2.0, T.extra + 2.4)}>
        <Line from={W.P(0, EXTRA[1])} to={W.P(EXTRA[0], EXTRA[1])} color={C.gold} width={2.5} dashed progress={extraGuide} />
      </g>

      {/* 세로선 */}
      {lineShow > 0 && (
        <g opacity={lineShow}>
          <Line from={[lx, W.Y(LINE_LO)]} to={[lx, W.Y(LINE_HI)]} color={lineColor} width={3} dashed />
        </g>
      )}

      {/* 점 */}
      {PAIRS.map(([x, y], i) => {
        const p = pop(i);
        if (p <= 0) return null;
        const onTwo = x === EXTRA[0];
        const ringColor = onTwo ? mix(C.good, C.bad, red) : C.good;
        return (
          <g key={`p${i}`}>
            <Ring x={W.X(x)} y={W.Y(y)} r={11} color={ringColor} p={onTwo ? Math.max(hit(x), red) : hit(x)} />
            <Dot at={W.P(x, y)} r={6 * p} color={onTwo ? mix(C.function, C.bad, red) : C.function} />
          </g>
        );
      })}
      {extraPop > 0 && (
        <g>
          <Ring x={W.X(EXTRA[0])} y={W.Y(EXTRA[1])} r={11} color={C.bad} p={red} />
          <Dot at={W.P(EXTRA[0], EXTRA[1])} r={6 * extraPop} color={C.bad} />
        </g>
      )}

      {/* 좌표 글자 */}
      {PAIRS.map(([x, y], i) => (
        <MathLabel key={`c${i}`} tex={`(${x}, ${y})`} x={W.X(x)} y={W.Y(y) - 22} size={20} color={C.function} opacity={coordShow(i)} halo />
      ))}
      <MathLabel tex="(2, 3)" x={W.X(2) + 18} y={W.Y(3)} size={20} anchor="start" color={C.bad} opacity={verdictLabels} halo />
      <MathLabel tex="(2, 1)" x={W.X(2) + 18} y={W.Y(1)} size={20} anchor="start" color={C.bad} opacity={verdictLabels} halo />

      {/* 만난 점의 개수 */}
      <g opacity={anyHit * (1 - red)}>
        <Label x={lx} y={W.Y(LINE_HI) - 2} size={18} valign="bottom" color={C.good} weight="bold" halo>
          점 1개
        </Label>
      </g>
      <g opacity={red * hit(2)}>
        <Label x={lx} y={W.Y(LINE_HI) - 2} size={18} valign="bottom" color={C.bad} weight="bold" halo>
          점 2개
        </Label>
      </g>
    </g>
  );
}
