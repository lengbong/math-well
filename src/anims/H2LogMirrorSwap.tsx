/**
 * 고2 로그함수 — 거꾸로 묻기(ask-backwards).
 * 왼쪽 표는 "접은 횟수 x → 겹 수 y"(0→1, 1→2, 2→4, 3→8), 오른쪽은 그 점들과 y = 2ˣ.
 * 두 칸을 맞바꾸면 "겹 수 → 접은 횟수"가 되고, 점마다 x·y가 바뀌어 거울 y = x 건너편으로 넘어간다.
 * P(3, 8) ↔ P′(8, 3)은 "2를 3번 곱하면 8" ↔ "8이 되려면 2를 3번" = log₂8 = 3. 넘어간 점을 이으면 y = log₂x.
 * 색은 위젯(H2ExpFnLogMirror)과 같게: 지수함수 = 파랑, 로그함수 = 초록, 거울과 짝 잇는 선 = 금색 점선.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, Label, Line, MathLabel, Plot, RightAngle, coordWindow, ease, lerp, lerpPoint, mix, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { table: 0, swap: 3, pair: 8, curve: 12.5, end: 17 };

export const meta: AnimMeta = {
  title: "표의 두 칸을 맞바꾸면 점이 거울 y = x 건너편으로: y = 2ˣ를 비춘 y = log₂x",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.table, caption: "접은 횟수 $x$와 겹 수 $y$의 표예요. 점들은 $y = 2^{x}$ 위에 있고, 주황 점선은 거울 $y = x$예요." },
    { at: T.swap, caption: "두 칸을 맞바꾸면 겹 수가 $x$, 접은 횟수가 $y$예요. 점은 거울 $y = x$ 건너편으로 넘어가요." },
    { at: T.pair, caption: "$(3, 8)$은 $(8, 3)$으로. '2를 3번 곱하면 8'이 '8이 되려면 2를 3번', 곧 $\\log_{2} 8 = 3$이에요." },
    { at: T.curve, caption: "넘어간 점들을 이으면 $y = \\log_{2} x$예요. $y = 2^{x}$를 거울에 비춘 그래프예요." },
  ],
  still: T.end,
};

/* ───────── 좌표평면(오른쪽) ───────── */

const W = coordWindow({ x: [-1.2, 8.8], y: [-1.2, 8.8], box: [180, 6, 290, 290], equal: true });
const O: Pt = W.P(0, 0);
const TICKS = [1, 2, 4, 8];

const ROWS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 4],
  [3, 8],
];
const EXP_COLOR = C.function;
const LOG_COLOR = C.geometry;

/* ───────── 표(왼쪽) ───────── */

const COL = [52, 132];
const HEAD_Y = 22;
const SUB_Y = 48;
const rowY = (i: number) => 82 + 26 * i;
const TABLE = { left: 12, right: 172, rule: 62, divider: 92 };

export default function H2LogMirrorSwap({ t }: AnimProps) {
  const mirror = seg(t, 0.4, 1.4, ease.inOut);
  const mirrorLabel = seg(t, 1.2, 1.6);

  // 2장: 두 칸 맞바꾸기 → 점이 거울 건너편으로
  const swap = seg(t, 3.3, 4.6, ease.inOut);
  const lift = Math.sin(Math.PI * swap) * 14;
  const fly = ROWS.map((_, i) => ease.inOut(stagger(t, 4.9, 0.35, 0.9, i)));

  // 3장: P(3, 8) ↔ P′(8, 3)
  const pairRow = seg(t, 8.2, 8.5);
  const pairLabels = seg(t, 8.4, 8.8);
  const expFact = seg(t, 9.0, 9.4);
  const between = seg(t, 9.6, 10.0);
  const logFact = seg(t, 10.0, 10.4);

  // 4장: 로그함수 곡선
  const logCurve = seg(t, 12.7, 14.2, ease.inOut);
  const logLabel = seg(t, 14.0, 14.4);

  const P: Pt = W.P(3, 8);
  const Q: Pt = W.P(8, 3);
  const M: Pt = W.P(5.5, 5.5);

  return (
    <g>
      {/* ─── 표 ─── */}
      <MathLabel tex="x" x={COL[0]} y={HEAD_Y} size={22} valign="middle" color={C.inkSoft} />
      <MathLabel tex="y" x={COL[1]} y={HEAD_Y} size={22} valign="middle" color={C.inkSoft} />
      <line x1={TABLE.left} x2={TABLE.right} y1={TABLE.rule} y2={TABLE.rule} style={{ stroke: C.inkFaint, strokeWidth: 1.5 }} />
      <line x1={TABLE.divider} x2={TABLE.divider} y1={8} y2={rowY(3) + 14} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      <rect
        x={TABLE.left}
        y={rowY(3) - 12}
        width={TABLE.right - TABLE.left}
        height={24}
        rx={6}
        opacity={pairRow}
        style={{ fill: C.geometrySoft, stroke: LOG_COLOR, strokeWidth: 1.8 }}
      />
      {/* 칸 내용: 왼쪽 칸(접은 횟수)은 오른쪽으로, 오른쪽 칸(겹 수)은 왼쪽으로 */}
      {[0, 1].map((c) => {
        const x = lerp(COL[c], COL[1 - c], swap);
        const dy = c === 0 ? -lift : lift;
        const color = mix(C.ink, LOG_COLOR, swap);
        return (
          <g key={c}>
            <Label x={x} y={SUB_Y + dy} size={18} color={C.inkSoft}>
              {c === 0 ? "접은 횟수" : "겹 수"}
            </Label>
            {ROWS.map((r, i) => (
              <MathLabel key={i} tex={String(r[c])} x={x} y={rowY(i) + dy} size={22} valign="middle" color={color} />
            ))}
          </g>
        );
      })}

      {/* ─── 좌표평면 ─── */}
      <Line from={W.P(-1.2, 0)} to={W.P(8.8, 0)} color={C.inkFaint} width={1.5} />
      <Line from={W.P(0, -1.2)} to={W.P(0, 8.8)} color={C.inkFaint} width={1.5} />
      {/* 눈금 1은 곡선이 축을 지나는 쪽을 피해 살짝 비킨다 */}
      {TICKS.map((v) => (
        <g key={v}>
          <MathLabel tex={String(v)} x={W.X(v) + (v === 1 ? 4 : 0)} y={O[1] + 14} size={18} valign="middle" color={C.inkSoft} />
          <MathLabel tex={String(v)} x={O[0] - 9} y={W.Y(v) - (v === 1 ? 4 : 0)} size={18} anchor="end" valign="middle" color={C.inkSoft} />
        </g>
      ))}

      {/* 거울 y = x */}
      <Line from={W.P(-1.2, -1.2)} to={W.P(8.8, 8.8)} color={C.gold} width={2.5} dashed progress={mirror} />
      <MathLabel tex="y = x" x={466} y={78} size={22} anchor="end" valign="middle" color={C.gold} opacity={mirrorLabel} />

      {/* 지수함수 */}
      <Plot win={W} f={(x) => 2 ** x} from={-1.2} to={Math.log2(8.8)} color={EXP_COLOR} width={3} />
      <MathLabel tex="y = 2^{x}" x={284} y={68} size={22} anchor="end" valign="middle" color={EXP_COLOR} />

      {/* 로그함수 */}
      <Plot win={W} f={Math.log2} from={2 ** -1.2} to={8.8} color={LOG_COLOR} width={3} progress={logCurve} />
      <MathLabel tex="y = \log_{2} x" x={400} y={222} size={22} valign="middle" color={LOG_COLOR} opacity={logLabel} />

      {/* 짝 잇는 선과 넘어가는 점 */}
      {ROWS.map(([x, y], i) => {
        const u = fly[i];
        if (u <= 0) return null;
        const from = W.P(x, y);
        const at = lerpPoint(from, W.P(y, x), u);
        const strong = i === 3 ? pairLabels : 0;
        return (
          <g key={i}>
            <Line from={from} to={at} color={C.gold} width={1.5 + strong} dashed />
            <Dot at={at} r={5} color={mix(EXP_COLOR, LOG_COLOR, u)} />
          </g>
        );
      })}
      {ROWS.map(([x, y], i) => (
        <Dot key={i} at={W.P(x, y)} r={5} color={EXP_COLOR} />
      ))}

      {/* P(3, 8) ↔ P′(8, 3) */}
      <Fade show={pairLabels}>
        <RightAngle at={M} u={P} v={W.P(8.8, 8.8)} size={10} color={C.gold} width={1.5} />
        <MathLabel tex="P(3,\, 8)" x={P[0] + 12} y={P[1]} size={20} anchor="start" valign="middle" color={EXP_COLOR} />
        <MathLabel tex="P'(8,\, 3)" x={Q[0] - 14} y={Q[1] + 22} size={20} valign="middle" color={LOG_COLOR} />
      </Fade>
      <MathLabel tex="2^{3} = 8" x={92} y={206} size={24} valign="middle" color={EXP_COLOR} opacity={expFact} />
      <Arrow from={[92, 222]} to={[92, 240]} color={C.inkSoft} width={2} head="both" headSize={7} progress={between} />
      <MathLabel tex="\log_{2} 8 = 3" x={92} y={258} size={24} valign="middle" color={LOG_COLOR} opacity={logFact} />
    </g>
  );
}
