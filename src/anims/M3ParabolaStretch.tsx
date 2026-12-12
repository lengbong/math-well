/**
 * 중3 이차함수 y = ax²의 그래프 — a의 부호와 크기(sign-and-size).
 * y = ax²은 같은 x에서 y = x²의 높이를 a배 한 것이다. x = 1, 2인 점의 높이 1, 4가 a, 4a가 된다.
 * a = 3이면 세로로 늘어나 폭이 좁아지고, a = 1/2이면 세로로 눌려 넓어지고, a = −3이면 점들이 x축 아래로 가서 위로 볼록해진다.
 * 정리: y = −3x²을 x축을 따라 접으면 y = 3x²이 된다 — 부호는 볼록한 방향을, 절댓값은 폭을 정한다.
 * 좌표는 실제 값 그대로다(가로 1 = 40, 세로 1 ≈ 27.7).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, C, Grid, Label, Line, MathLabel, Panel, Plot, alpha, clamp01, coordWindow, ease, mix, pulse, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, triple: 3.6, half: 7.4, flip: 11.2, rule: 15.0, end: 18.8 };

export const meta: AnimMeta = {
  title: "y = ax²은 같은 x에서 y = x²의 높이를 a배 한 그래프라서, a의 부호가 볼록한 방향을, 절댓값이 폭을 정해요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "$y = x^2$의 그래프예요. $x = 1$이면 $y = 1$, $x = 2$이면 $y = 4$예요." },
    { at: T.triple, caption: "$y = 3x^2$은 같은 $x$에서 높이가 $3$배예요. 세로로 늘어나 폭이 좁아져요." },
    { at: T.half, caption: "$y = \\frac{1}{2}x^2$은 같은 $x$에서 높이가 $\\frac{1}{2}$배예요. 세로로 눌려 폭이 넓어져요." },
    { at: T.flip, caption: "$y = -3x^2$은 높이에 $-3$을 곱해요. 점들이 $x$축 아래로 가서 위로 볼록해요." },
    { at: T.rule, caption: "$y = -3x^2$을 $x$축을 따라 접으면 $y = 3x^2$이 돼요. 부호는 볼록한 방향을, 절댓값은 폭을 정해요." },
  ],
  still: T.end,
};

/* ───── 좌표 평면 ───── */

const YMAX = 4.4;
const XMAX = 3.2;
const W = coordWindow({ x: [-XMAX, XMAX], y: [-YMAX, YMAX], box: [14, 28, 256, 244] });
const XS = [-2, -1, 1, 2];

/** 창 안에 들어오는 만큼만 그린 y = ax² */
function Parabola({ a, color, width, dashed }: { a: number; color: string; width: number; dashed?: boolean }) {
  const xm = Math.abs(a) < 1e-6 ? XMAX : Math.min(XMAX, Math.sqrt(YMAX / Math.abs(a)));
  return <Plot win={W} f={(x) => a * x * x} from={-xm} to={xm} color={color} width={width} dashed={dashed} />;
}

/* ───── 오른쪽 판: 식과 값의 표 ───── */

const PANEL = { x: 288, y: 28, w: 184, h: 244 };
const CX = PANEL.x + PANEL.w / 2;
const HEAD = 62;
const ROW = { x: 106, sq: 142, a: 180 };
const COL = { label: 346, bar: 358, v1: 394, v2: 442 };
const PROP = { one: 226, two: 254 };

/** at에 나타나서 out(없으면 다음 것의 at)에 사라진다 */
type Item = { at: number; out?: number; tex: string };

/** 같은 자리의 식이 차례로 바뀐다(앞의 것이 사라진 뒤 다음 것이 나타난다) */
function Seq({ items, t, x, y, size, color, anchor = "middle" }: { items: Item[]; t: number; x: number; y: number; size: number; color: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <g>
      {items.map((it, i) => {
        const out = it.out ?? items[i + 1]?.at;
        const op = seg(t, it.at, it.at + 0.3) * (out != null ? 1 - seg(t, out - 0.25, out) : 1);
        return op > 0.001 ? <MathLabel key={i} tex={it.tex} x={x} y={y} size={size} color={color} anchor={anchor} opacity={op} /> : null;
      })}
    </g>
  );
}

/** 바뀌는 a의 차례: 머리 식·표의 셋째 줄 이름은 장면이 시작할 때, 값은 점이 다 옮겨진 뒤 */
const HEADS: Item[] = [
  { at: -1, tex: "y = x^2" },
  { at: 3.9, tex: "y = 3x^2" },
  { at: 7.7, tex: "y = \\frac{1}{2}x^2" },
  { at: 11.5, tex: "y = -3x^2" },
  { at: 15.3, tex: "y = ax^2" },
];
const NAMES: Item[] = [
  { at: 3.9, tex: "3x^2" },
  { at: 7.7, tex: "\\frac{1}{2}x^2" },
  { at: 11.5, tex: "-3x^2" },
  { at: 15.3, tex: "ax^2" },
];
const V1: Item[] = [
  { at: 6.0, out: 7.7, tex: "3" },
  { at: 9.8, out: 11.5, tex: "\\frac{1}{2}" },
  { at: 14.0, out: 15.3, tex: "-3" },
  { at: 15.3, tex: "a" },
];
const V2: Item[] = [
  { at: 6.0, out: 7.7, tex: "12" },
  { at: 9.8, out: 11.5, tex: "2" },
  { at: 14.0, out: 15.3, tex: "-12" },
  { at: 15.3, tex: "4a" },
];

export default function M3ParabolaStretch({ t }: AnimProps) {
  /* 1. y = x²의 점과 표: x = 1, x = 2 차례로 짚기 */
  const hl1 = pulse(t, 0.6, 1.0);
  const hl2 = pulse(t, 1.7, 1.0);
  const propOn = seg(t, 2.4, 2.7) * (1 - seg(t, 15.2, 15.45));

  /* 2~4. a: 1 → 3 → 1/2 → −3 */
  const a = 1 + 2 * seg(t, 4.3, 5.9) - 2.5 * seg(t, 8.1, 9.7) - 3.5 * seg(t, 11.9, 13.9);
  const ghost = seg(t, 3.9, 4.2); // y = x²의 점이 회색 고리로 남는다
  const sqTone = mix(C.function, C.inkSoft, ghost);

  /* 5. 접기와 정리 */
  const ruleOn = seg(t, 15.5, 15.9);
  const foldOn = seg(t, 15.9, 16.1);
  const s = -3 + 6 * seg(t, 16.0, 17.2); // 접히는 사본: y = s x², −3 → 3
  const spanOn = seg(t, 17.3, 17.6);
  const spanHit = pulse(t, 17.8, 0.7);

  // 볼록한 방향과 폭(y = x²과 견줘)은 a에서 바로 읽는다
  const down = clamp01(a / 0.25);
  const up = clamp01(-a / 0.25);
  const narrow = clamp01((Math.abs(a) - 1) / 0.25);
  const wide = clamp01((1 - Math.abs(a)) / 0.25);

  const dotOp = (y: number) => 1 - seg(Math.abs(y), YMAX, YMAX + 0.5, ease.linear);

  return (
    <g>
      {/* 좌표 평면 */}
      <Grid win={W} step={1} />
      <Axes win={W} xLabel="x" yLabel="y" xTicks={XS} />

      {/* 기준 y = x²(회색 점선)과 지금의 y = ax²(파랑) */}
      <Parabola a={1} color={C.inkFaint} width={2} dashed />
      <Parabola a={a} color={C.function} width={3} />

      {/* 접히는 사본: y = −3x² → y = 3x² */}
      {foldOn > 0.001 && (
        <g opacity={foldOn}>
          <Parabola a={s} color={C.gold} width={2.5} dashed />
          {[-1, 1].map((x) => (
            <circle key={x} cx={r2(W.X(x))} cy={r2(W.Y(s))} r={6} style={{ fill: C.gold }} />
          ))}
        </g>
      )}

      {/* 같은 높이에서 잰 폭: 3과 −3은 같다 */}
      {spanOn > 0.001 && (
        <g opacity={spanOn}>
          <Line from={W.P(-1, 3)} to={W.P(1, 3)} color={C.gold} width={3 + 3 * spanHit} />
          <Line from={W.P(-1, -3)} to={W.P(1, -3)} color={C.function} width={3 + 3 * spanHit} />
          <MathLabel tex="y = 3x^2" x={W.X(1.211) - 12} y={W.top - 13} size={20} color={C.gold} anchor="start" />
          <MathLabel tex="y = -3x^2" x={W.X(1.211) - 12} y={W.bottom + 13} size={20} color={C.function} anchor="start" />
        </g>
      )}

      {/* y = x² 위에 남은 고리 */}
      {ghost > 0.001 &&
        XS.map((x) => (
          <circle key={`g${x}`} cx={r2(W.X(x))} cy={r2(W.Y(x * x))} r={6.5} opacity={ghost} style={{ fill: C.paper, stroke: C.inkSoft, strokeWidth: 2.2 }} />
        ))}

      {/* y = ax² 위의 점: 높이 x² × a */}
      {XS.map((x) => {
        const y = a * x * x;
        const op = dotOp(y);
        const hl = Math.abs(x) === 1 ? hl1 : hl2;
        if (op <= 0.001) return null;
        return (
          <g key={`d${x}`} opacity={op}>
            {hl > 0.001 && <circle cx={r2(W.X(x))} cy={r2(W.Y(y))} r={r2(6.5 + 8 * hl)} style={{ fill: alpha(C.function, 0.25) }} />}
            <circle cx={r2(W.X(x))} cy={r2(W.Y(y))} r={6.5} style={{ fill: C.function }} />
          </g>
        );
      })}

      {/* 창 밖으로 나간 점(높이 12, −12): 그쪽을 가리키는 화살표 — 정리 장면에서는 치운다 */}
      {XS.map((x) => {
        const y = a * x * x;
        const op = (1 - dotOp(y)) * (1 - seg(t, 15.2, 15.45));
        if (op <= 0.001) return null;
        const [y0, y1] = y > 0 ? [W.top + 2, W.top - 18] : [W.bottom - 2, W.bottom + 18];
        return <Arrow key={`o${x}`} from={[W.X(x), y0]} to={[W.X(x), y1]} color={C.function} width={2.5} opacity={op} />;
      })}

      {/* 오른쪽 판 */}
      <Panel x={PANEL.x} y={PANEL.y} w={PANEL.w} h={PANEL.h} />
      <Seq items={HEADS} t={t} x={CX} y={HEAD} size={28} color={C.function} />

      {/* 값의 표: x, x², ax² */}
      {[
        { v: COL.v1, hl: hl1 },
        { v: COL.v2, hl: hl2 },
      ].map(({ v, hl }) =>
        hl > 0.001 ? <rect key={v} x={v - 22} y={ROW.x - 17} width={44} height={ROW.sq - ROW.x + 34} rx={8} style={{ fill: alpha(C.function, 0.16 * hl) }} /> : null,
      )}
      <Line from={[PANEL.x + 12, (ROW.x + ROW.sq) / 2]} to={[PANEL.x + PANEL.w - 12, (ROW.x + ROW.sq) / 2]} color={C.line} width={1.5} />
      <Line from={[COL.bar, ROW.x - 16]} to={[COL.bar, ROW.a + 22]} color={C.line} width={1.5} />
      <MathLabel tex="x" x={COL.label} y={ROW.x} size={22} color={C.ink} anchor="end" />
      <MathLabel tex="1" x={COL.v1} y={ROW.x} size={22} color={C.ink} />
      <MathLabel tex="2" x={COL.v2} y={ROW.x} size={22} color={C.ink} />
      <MathLabel tex="x^2" x={COL.label} y={ROW.sq} size={22} color={sqTone} anchor="end" />
      <MathLabel tex="1" x={COL.v1} y={ROW.sq} size={22} color={sqTone} />
      <MathLabel tex="4" x={COL.v2} y={ROW.sq} size={22} color={sqTone} />
      <Seq items={NAMES} t={t} x={COL.label} y={ROW.a} size={22} color={C.function} anchor="end" />
      <Seq items={V1} t={t} x={COL.v1} y={ROW.a} size={22} color={C.function} />
      <Seq items={V2} t={t} x={COL.v2} y={ROW.a} size={22} color={C.function} />

      {/* 볼록한 방향과 폭 → 정리 */}
      {propOn > 0.001 && (
        <g opacity={propOn}>
          {down > 0.001 && (
            <Label x={CX} y={PROP.one} size={20} color={C.ink} opacity={down}>
              아래로 볼록
            </Label>
          )}
          {up > 0.001 && (
            <Label x={CX} y={PROP.one} size={20} color={C.ink} opacity={up}>
              위로 볼록
            </Label>
          )}
          {narrow > 0.001 && (
            <Label x={CX} y={PROP.two} size={20} color={C.ink} opacity={narrow}>
              폭이 좁아져요
            </Label>
          )}
          {wide > 0.001 && (
            <Label x={CX} y={PROP.two} size={20} color={C.ink} opacity={wide}>
              폭이 넓어져요
            </Label>
          )}
        </g>
      )}
      {ruleOn > 0.001 && (
        <g opacity={ruleOn}>
          <MathLabel tex="a\text{의 부호} \to \text{방향}" x={CX} y={PROP.one} size={20} color={C.ink} />
          <MathLabel tex="a\text{의 절댓값} \to \text{폭}" x={CX} y={PROP.two} size={20} color={C.ink} />
        </g>
      )}
    </g>
  );
}
