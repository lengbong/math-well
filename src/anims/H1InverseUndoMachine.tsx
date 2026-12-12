/**
 * 고1 역함수 — 되돌리는 기계 만들기(undo-machine).
 * f는 '× 2 → + 1'. 3을 넣으면 6을 거쳐 7이 나온다.
 *  · 되돌리기(초록): 7에서 거꾸로, 마지막에 한 + 1부터 − 1로, 그다음 × 2를 ÷ 2로 → 6 → 3(처음 수)
 *  · 순서를 안 바꾸면: 7 → ÷ 2 → 3.5 → − 1 → 2.5(처음 수가 아니다)
 * 되돌리는 기계는 f의 기계를 거꾸로 짝지어 취소한 것이다(양말·신발).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Label, Line, MathLabel, lerpPoint, mix, pulse, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { forward: 0, back: 3.9, wrong: 8.4, pairs: 12.9, end: 15.6 };

export const meta: AnimMeta = {
  title: "f(x) = 2x + 1을 되돌리기 — 마지막에 한 +1부터 거꾸로 취소해야 처음 수 3으로 돌아와요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.forward, caption: "$f$는 $\\times 2$ 다음 $+1$이에요. $3$을 넣으면 $6$을 거쳐 $7$이 나와요." },
    { at: T.back, caption: "$7$에서 거꾸로 가요. 마지막의 $+1$은 $-1$로, 그다음 $\\times 2$는 $\\div 2$로 취소해 $3$이에요." },
    { at: T.wrong, caption: "$\\div 2$부터 하면 $7 \\to 3.5 \\to 2.5$예요. 처음 수 $3$이 아니에요." },
    { at: T.pairs, caption: "기계마다 바로 아래에서 짝지어 취소해야 해요. 마지막에 한 일부터 거꾸로예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const ROW = [62, 156, 250];
const COL = { A: 116, M1: 194, B: 274, M2: 354, C: 438 };
const MW = 74;
const MH = 46;
const TW = 50;
const TH = 36;

interface MachineSpec {
  col: number;
  row: number;
  tex: string;
  color: Color;
  soft: Color;
}

function Machine({ m, glow }: { m: MachineSpec; glow: number }) {
  const s = 1 + 0.08 * glow;
  return (
    <g transform={`translate(${m.col} ${m.row}) scale(${s}) translate(${-m.col} ${-m.row})`}>
      <rect x={m.col - MW / 2} y={m.row - MH / 2} width={MW} height={MH} rx={10} style={{ fill: m.soft, stroke: m.color, strokeWidth: 2.5 }} />
      <MathLabel tex={m.tex} x={m.col} y={m.row} size={26} color={m.color} />
    </g>
  );
}

function Token({ at, text, color, soft, opacity = 1 }: { at: Pt; text: string; color: Color; soft: Color; opacity?: number }) {
  if (opacity <= 0.001) return null;
  const w = text.length > 1 ? TW + 10 : TW;
  return (
    <g opacity={opacity}>
      <rect x={at[0] - w / 2} y={at[1] - TH / 2} width={w} height={TH} rx={TH / 2} style={{ fill: soft, stroke: color, strokeWidth: 2 }} />
      <MathLabel tex={text} x={at[0]} y={at[1]} size={24} color={C.ink} />
    </g>
  );
}

/** 수 하나가 기계를 지난다: from → 기계 가운데(사라짐) → to(새 수로 나타남) */
function pass(t: number, at: number) {
  return { into: seg(t, at, at + 0.6), out: seg(t, at + 0.85, at + 1.45), glow: pulse(t, at + 0.45, 0.6) };
}

export default function H1InverseUndoMachine({ t }: AnimProps) {
  const fwd = [pass(t, 0.45), pass(t, 2.0)];
  const back = [pass(t, T.back + 0.85), pass(t, T.back + 2.3)];
  const wrong = [pass(t, T.wrong + 0.85), pass(t, T.wrong + 2.3)];
  const dropBack = seg(t, T.back + 0.3, T.back + 0.8);
  const dropWrong = seg(t, T.wrong + 0.3, T.wrong + 0.8);
  const okRing = seg(t, T.back + 3.75, T.back + 4.05);
  const badRing = seg(t, T.wrong + 3.75, T.wrong + 4.05);
  const pairLines = seg(t, T.pairs + 0.1, T.pairs + 0.7);

  const blue = { color: C.function, soft: C.functionSoft };
  const green = { color: C.geometry, soft: C.geometrySoft };
  const gray = { color: C.inkSoft, soft: C.sunken };

  const M: MachineSpec[] = [
    { col: COL.M1, row: ROW[0], tex: "\\times 2", ...blue },
    { col: COL.M2, row: ROW[0], tex: "+1", ...blue },
    { col: COL.M1, row: ROW[1], tex: "\\div 2", ...green },
    { col: COL.M2, row: ROW[1], tex: "-1", ...green },
    { col: COL.M1, row: ROW[2], tex: "-1", ...gray },
    { col: COL.M2, row: ROW[2], tex: "\\div 2", ...gray },
  ];

  const P = (col: number, row: number): Pt => [col, row];
  /** from → 기계 → to 로 가는 수의 자리와 보이기 */
  const moving = (p: { into: number; out: number }, from: Pt, via: Pt, to: Pt) => ({
    inAt: lerpPoint(from, via, p.into),
    inOpacity: p.into > 0 && p.into < 1 ? 1 - p.into * p.into : 0,
    outAt: lerpPoint(via, to, p.out),
    outOpacity: p.out > 0 ? Math.min(1, p.out * 1.6) : 0,
  });

  const r0 = ROW[0];
  const r1 = ROW[1];
  const r2 = ROW[2];
  const f1 = moving(fwd[0], P(COL.A, r0), P(COL.M1, r0), P(COL.B, r0));
  const f2 = moving(fwd[1], P(COL.B, r0), P(COL.M2, r0), P(COL.C, r0));
  const b1 = moving(back[0], P(COL.C, r1), P(COL.M2, r1), P(COL.B, r1));
  const b2 = moving(back[1], P(COL.B, r1), P(COL.M1, r1), P(COL.A, r1));
  const w1 = moving(wrong[0], P(COL.C, r2), P(COL.M2, r2), P(COL.B, r2));
  const w2 = moving(wrong[1], P(COL.B, r2), P(COL.M1, r2), P(COL.A, r2));

  const arrowsRight = (row: number, color: Color) => (
    <g>
      <Arrow from={[COL.A + 28, row]} to={[COL.M1 - MW / 2 - 4, row]} color={color} width={2} headSize={8} />
      <Arrow from={[COL.M1 + MW / 2 + 4, row]} to={[COL.B - 30, row]} color={color} width={2} headSize={8} />
      <Arrow from={[COL.B + 30, row]} to={[COL.M2 - MW / 2 - 4, row]} color={color} width={2} headSize={8} />
      <Arrow from={[COL.M2 + MW / 2 + 4, row]} to={[COL.C - 28, row]} color={color} width={2} headSize={8} />
    </g>
  );
  const arrowsLeft = (row: number, color: Color, opacity: number) => (
    <g opacity={opacity}>
      <Arrow from={[COL.C - 28, row]} to={[COL.M2 + MW / 2 + 4, row]} color={color} width={2} headSize={8} />
      <Arrow from={[COL.M2 - MW / 2 - 4, row]} to={[COL.B + 32, row]} color={color} width={2} headSize={8} />
      <Arrow from={[COL.B - 32, row]} to={[COL.M1 + MW / 2 + 4, row]} color={color} width={2} headSize={8} />
      <Arrow from={[COL.M1 - MW / 2 - 4, row]} to={[COL.A + 30, row]} color={color} width={2} headSize={8} />
    </g>
  );

  const rowOpacity = [1, seg(t, T.back, T.back + 0.4), seg(t, T.wrong, T.wrong + 0.4)];

  return (
    <g>
      {/* 줄 이름 */}
      <MathLabel tex="f" x={34} y={r0} size={28} color={C.function} />
      <MathLabel tex="f^{-1}" x={34} y={r1} size={28} color={C.geometry} opacity={rowOpacity[1]} />
      <MathLabel tex="\div 2\text{ 먼저}" x={40} y={r2} size={20} color={C.inkSoft} opacity={rowOpacity[2]} />

      {/* 짝 잇기(마지막 장면) */}
      {pairLines > 0 && (
        <g opacity={pairLines}>
          <Line from={[COL.M1, r0 + MH / 2 + 4]} to={[COL.M1, r1 - MH / 2 - 4]} color={C.gold} width={3} dashed />
          <Line from={[COL.M2, r0 + MH / 2 + 4]} to={[COL.M2, r1 - MH / 2 - 4]} color={C.gold} width={3} dashed />
          <Label x={(COL.M1 + COL.M2) / 2} y={(r0 + r1) / 2} size={18} color={C.gold} weight="bold">
            짝
          </Label>
        </g>
      )}

      {/* 기계와 화살 */}
      {arrowsRight(r0, C.inkFaint)}
      {arrowsLeft(r1, C.inkFaint, rowOpacity[1])}
      {arrowsLeft(r2, C.inkFaint, rowOpacity[2])}
      <Machine m={M[0]} glow={fwd[0].glow} />
      <Machine m={M[1]} glow={fwd[1].glow} />
      <g opacity={rowOpacity[1]}>
        <Machine m={M[3]} glow={back[0].glow} />
        <Machine m={M[2]} glow={back[1].glow} />
      </g>
      <g opacity={rowOpacity[2]}>
        <Machine m={M[5]} glow={wrong[0].glow} />
        <Machine m={M[4]} glow={wrong[1].glow} />
      </g>
      {/* 위: 3 → 6 → 7 */}
      <Token at={P(COL.A, r0)} text="3" {...blue} />
      <Token at={f1.inAt} text="3" {...blue} opacity={f1.inOpacity} />
      <Token at={f1.outAt} text="6" {...blue} opacity={f1.outOpacity} />
      <Token at={f2.inAt} text="6" {...blue} opacity={f2.inOpacity} />
      <Token at={f2.outAt} text="7" {...blue} opacity={f2.outOpacity} />

      {/* 가운데: 7 → 6 → 3 */}
      <Token at={lerpPoint(P(COL.C, r0), P(COL.C, r1), dropBack)} text="7" {...green} opacity={dropBack > 0 ? 1 : 0} />
      <Token at={b1.inAt} text="7" {...green} opacity={b1.inOpacity} />
      <Token at={b1.outAt} text="6" {...green} opacity={b1.outOpacity} />
      <Token at={b2.inAt} text="6" {...green} opacity={b2.inOpacity} />
      <Token at={b2.outAt} text="3" {...green} opacity={b2.outOpacity} />
      {okRing > 0 && (
        <g opacity={okRing}>
          <rect x={COL.A - TW / 2 - 6} y={r1 - TH / 2 - 6} width={TW + 12} height={TH + 12} rx={TH / 2 + 6} style={{ fill: "none", stroke: C.good, strokeWidth: 3 }} />
          <Label x={COL.A} y={r1 + TH / 2 + 18} size={18} color={C.good} weight="bold">
            처음 수 ✓
          </Label>
        </g>
      )}

      {/* 아래: 7 → 3.5 → 2.5 */}
      <Token at={lerpPoint(P(COL.C, r0), P(COL.C, r2), dropWrong)} text="7" {...gray} opacity={dropWrong > 0 ? 1 : 0} />
      <Token at={w1.inAt} text="7" {...gray} opacity={w1.inOpacity} />
      <Token at={w1.outAt} text="3.5" {...gray} opacity={w1.outOpacity} />
      <Token at={w2.inAt} text="3.5" {...gray} opacity={w2.inOpacity} />
      <Token at={w2.outAt} text="2.5" color={mix(C.inkSoft, C.bad, badRing)} soft={mix(C.sunken, C.badSoft, badRing)} opacity={w2.outOpacity} />
      {badRing > 0 && (
        <Label x={COL.A} y={r2 + TH / 2 + 16} size={18} color={C.bad} weight="bold" opacity={badRing}>
          처음 수 ✗
        </Label>
      )}
    </g>
  );
}
