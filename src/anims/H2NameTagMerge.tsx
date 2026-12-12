/**
 * 고2 같은 것이 있는 순열 — 이름표를 붙였다 떼면(same-letters).
 * 카드 A, A, B의 두 A에 이름표 1, 2를 붙이면 모두 다른 카드라 3! = 6줄. A₁과 A₂만 바꾼 두 줄끼리 모으면 세 묶음이고,
 * 이름표를 떼면 두 줄이 똑같은 낱말로 겹친다. 그래서 낱말은 3! ÷ 2! = 3가지(AAB, ABA, BAA).
 * 색은 레슨 위젯(H2ProbLetterShuffle)과 같다: A 파랑(function), B 분홍(data), 묶음 테두리는 금색.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, lerp, seg, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { tags: 0, pair: 4.5, peel: 8.5, count: 12.5, end: 16 };

export const meta: AnimMeta = {
  title: "A, A, B에 이름표를 붙이면 6줄, 떼면 두 줄씩 겹쳐 낱말은 3! ÷ 2! = 3가지",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.tags, caption: "A 두 장에 이름표 1, 2를 붙이면 카드가 모두 달라서 $3! = 6$줄이에요." },
    { at: T.pair, caption: "A끼리만 자리를 바꾼 두 줄을 위아래로 모으면 세 묶음이에요." },
    { at: T.peel, caption: "이름표를 떼면 두 줄이 똑같은 낱말이 되어 하나로 겹쳐요." },
    { at: T.count, caption: "줄 6개가 2개씩 겹쳐서 낱말은 $3! \\div 2! = 3$가지예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

/** 카드: 글자와 이름표(B는 이름표 없음) */
type Card = { letter: "A" | "B"; tag: number };
const A1: Card = { letter: "A", tag: 1 };
const A2: Card = { letter: "A", tag: 2 };
const B: Card = { letter: "B", tag: 0 };

/** 이름표 붙인 줄 6개(늘어놓은 차례) */
const LINES: Card[][] = [
  [A1, A2, B],
  [A1, B, A2],
  [A2, A1, B],
  [A2, B, A1],
  [B, A1, A2],
  [B, A2, A1],
];
/** 낱말 열: AAB, ABA, BAA — B의 자리로 정한다 */
const wordCol = (line: Card[]) => 2 - line.findIndex((c) => c.letter === "B");
/** 묶음 안의 줄: A₁이 앞이면 위, A₂가 앞이면 아래 */
const pairRow = (line: Card[]) => (line.findIndex((c) => c.tag === 1) < line.findIndex((c) => c.tag === 2) ? 0 : 1);

const CARD_W = 40;
const CARD_H = 46;
const CARD_GAP = 5;
const COL_X = [88, 240, 392];
const ROW_Y = [112, 180];
const MERGED_Y = (ROW_Y[0] + ROW_Y[1]) / 2;
const SOURCE_Y = 42;
const NOTE_Y = 204;
const LINE1_Y = 244;
const LINE2_Y = 280;
const LINE_W = 3 * CARD_W + 2 * CARD_GAP;

const LETTER_COLORS: Record<Card["letter"], [Color, Color]> = {
  A: [C.function, C.functionSoft],
  B: [C.data, C.dataSoft],
};

/* ───── 시간 ───── */

const tagOn = (t: number) => seg(t, 0.4, 0.9) * (1 - seg(t, 8.8, 9.3));
const lineAt = (i: number) => 1.2 + 0.35 * i;

function CardView({ card, x, y, tag, show }: { card: Card; x: number; y: number; tag: number; show: number }) {
  if (show <= 0) return null;
  const [line, soft] = LETTER_COLORS[card.letter];
  // 이름표는 카드 위 가운데에 붙인다(옆 카드에 겹치지 않게)
  const tx = x;
  const ty = y - CARD_H / 2 - 1;
  return (
    <g opacity={show}>
      <rect x={x - CARD_W / 2} y={y - CARD_H / 2} width={CARD_W} height={CARD_H} rx={6} style={{ fill: soft, stroke: line, strokeWidth: 2 }} />
      <Label x={x} y={y + 2} size={24} color={line} weight="bold" halo={false}>
        {card.letter}
      </Label>
      {card.tag > 0 && tag > 0 && (
        <g opacity={tag}>
          <circle cx={tx} cy={ty} r={11} style={{ fill: C.surface, stroke: C.inkSoft, strokeWidth: 1.5 }} />
          <Label x={tx} y={ty} size={18} color={C.ink} halo={false}>
            {String(card.tag)}
          </Label>
        </g>
      )}
    </g>
  );
}

function LineView({ cards, x, y, tag, show }: { cards: Card[]; x: number; y: number; tag: number; show: number }) {
  return (
    <g>
      {cards.map((c, k) => (
        <CardView key={k} card={c} x={x + (k - 1) * (CARD_W + CARD_GAP)} y={y} tag={tag} show={show} />
      ))}
    </g>
  );
}

export default function H2NameTagMerge({ t }: AnimProps) {
  const tag = tagOn(t);
  const move = seg(t, 4.8, 6.0);
  const frame = seg(t, 6.3, 6.8) * (1 - seg(t, 9.6, 9.9));
  const merge = seg(t, 9.6, 10.6);
  const note = seg(t, 10.8, 11.2);
  const count6 = seg(t, 3.4, 3.8);
  const final = seg(t, 12.8, 13.2);

  return (
    <g>
      {/* 카드 세 장 */}
      <LineView cards={[A1, A2, B]} x={COL_X[1]} y={SOURCE_Y} tag={tag} show={1} />

      {/* 묶음 테두리 */}
      {[0, 1, 2].map((c) => (
        <Fade key={`f${c}`} show={frame}>
          <rect
            x={COL_X[c] - LINE_W / 2 - 8}
            y={ROW_Y[0] - CARD_H / 2 - 19}
            width={LINE_W + 16}
            height={ROW_Y[1] - ROW_Y[0] + CARD_H + 28}
            rx={12}
            style={{ fill: "none", stroke: C.gold, strokeWidth: 3 }}
          />
        </Fade>
      ))}

      {/* 이름표 붙인 줄 6개 → 낱말끼리 모이고 → 겹친다 */}
      {LINES.map((cards, i) => {
        const from = [Math.floor(i / 3), i % 3];
        const to = [pairRow(cards), wordCol(cards)];
        const x = lerp(COL_X[from[1]], COL_X[to[1]], move);
        const y = lerp(lerp(ROW_Y[from[0]], ROW_Y[to[0]], move), MERGED_Y, merge);
        return <LineView key={i} cards={cards} x={x} y={y} tag={tag} show={seg(t, lineAt(i), lineAt(i) + 0.3)} />;
      })}

      {/* 낱말마다 2줄이 하나로 */}
      {[0, 1, 2].map((c) => (
        <Fade key={`n${c}`} show={note}>
          <Label x={COL_X[c]} y={NOTE_Y} size={18} color={C.inkSoft} weight="bold">
            2줄 → 낱말 1개
          </Label>
        </Fade>
      ))}

      {/* 식 */}
      <Fade show={count6}>
        <MathLabel tex="\text{이름표 붙인 줄: } 3! = 6" x={COL_X[1]} y={LINE1_Y} size={24} />
      </Fade>
      <Fade show={final}>
        <MathLabel tex="\text{낱말: } 3! \div 2! = 6 \div 2 = 3" x={COL_X[1]} y={LINE2_Y} size={24} />
      </Fade>
    </g>
  );
}
