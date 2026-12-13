/**
 * 중2 다항식의 덧셈 — 장바구니 정리로 보는 (3x + 2y) + (x + 4y) = 4x + 6y.
 * 공책(x원, 보라)과 펜(y원, 파랑)을 민서와 도윤이 샀다. 바구니를 한데 모아 공책은 공책끼리, 펜은 펜끼리 놓으면
 * 공책 3 + 1 = 4권(4x원), 펜 2 + 4 = 6자루(6y원). 공책 값과 펜 값은 달라 더 합칠 수 없어 4x + 6y가 남는다.
 * 물건 수는 식의 계수와 정확히 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Line, MathLabel, lerp, measureTex, mix, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { buy: 0, sort: 3.5, count: 8.5, total: 13, end: 18 };

export const meta: AnimMeta = {
  title: "공책은 공책끼리, 펜은 펜끼리 — (3x + 2y) + (x + 4y) = 4x + 6y",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.buy, caption: "공책 한 권은 $x$원, 펜 한 자루는 $y$원이에요. 민서는 $3x + 2y$원, 도윤이는 $x + 4y$원어치를 샀어요." },
    { at: T.sort, caption: "두 바구니를 한데 모아 공책은 공책끼리, 펜은 펜끼리 놓아요." },
    { at: T.count, caption: "공책은 $3 + 1 = 4$권이라 $4x$원, 펜은 $2 + 4 = 6$자루라 $6y$원이에요." },
    { at: T.total, caption: "공책 값과 펜 값은 달라서 더 합칠 수 없어요. 모두 $4x + 6y$원이에요." },
  ],
  still: T.end,
};

const X = C.algebra;
const Y = C.function;
const xFill = mix(C.surface, X, 0.14);
const yFill = mix(C.surface, Y, 0.14);

/* ───── 물건 ───── */

function Notebook({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={r2(x - 14)} y={r2(y - 17)} width={28} height={34} rx={3} style={{ fill: xFill, stroke: X, strokeWidth: 2 }} />
      <line x1={r2(x - 8)} y1={r2(y - 17)} x2={r2(x - 8)} y2={r2(y + 17)} style={{ stroke: X, strokeWidth: 1.5 }} />
      <MathLabel tex="x" x={x + 3} y={y} size={20} color={X} halo={false} />
    </g>
  );
}

function Pen({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={r2(x - 22)} y={r2(y - 9)} width={34} height={18} rx={3} style={{ fill: yFill, stroke: Y, strokeWidth: 2 }} />
      <polygon points={`${r2(x + 12)},${r2(y - 9)} ${r2(x + 22)},${r2(y)} ${r2(x + 12)},${r2(y + 9)}`} style={{ fill: Y, stroke: Y, strokeWidth: 1.5, strokeLinejoin: "round" }} />
      <MathLabel tex="y" x={x - 5} y={y - 1} size={18} color={Y} halo={false} />
    </g>
  );
}

type Item = { kind: "x" | "y"; from: [number, number]; to: [number, number] };

const NOTE_PILE = (i: number): [number, number] => [120 + (i - 1.5) * 34, 222];
const PEN_PILE = (i: number): [number, number] => [345 + ((i % 3) - 1) * 54, i < 3 ? 210 : 236];

const ITEMS: Item[] = [
  // 민서: 공책 3, 펜 2
  { kind: "x", from: [86, 70], to: NOTE_PILE(0) },
  { kind: "x", from: [120, 70], to: NOTE_PILE(1) },
  { kind: "x", from: [154, 70], to: NOTE_PILE(2) },
  { kind: "y", from: [93, 112], to: PEN_PILE(0) },
  { kind: "y", from: [147, 112], to: PEN_PILE(1) },
  // 도윤: 공책 1, 펜 4
  { kind: "x", from: [360, 70], to: NOTE_PILE(3) },
  { kind: "y", from: [279, 112], to: PEN_PILE(2) },
  { kind: "y", from: [333, 112], to: PEN_PILE(3) },
  { kind: "y", from: [387, 112], to: PEN_PILE(4) },
  { kind: "y", from: [441, 112], to: PEN_PILE(5) },
];

/* ───── 색을 나눈 식 ───── */

const SIZE = 24;
type Piece = [tex: string, color: string, gapBefore: number];

/** 조각들을 가운데(cx)에 맞춰 이어 놓는다 */
function Row({ cx, y, items, size = SIZE }: { cx: number; y: number; items: Piece[]; size?: number }) {
  const xs: number[] = [];
  let at = 0;
  for (const [tex, , gap] of items) {
    xs.push(at + gap);
    at += gap + measureTex(tex, size).width;
  }
  const left = cx - at / 2;
  return (
    <g>
      {items.map(([tex, color], i) => (
        <MathLabel key={i} tex={tex} x={r2(left + xs[i])} y={y} size={size} anchor="start" color={color} />
      ))}
    </g>
  );
}

const G = 6; // + · = 양옆 틈
const K = C.ink;

export default function M2BasketSort({ t }: AnimProps) {
  const fly = (i: number) => seg(t, 3.8 + 0.3 * i, 4.6 + 0.3 * i);
  const divider = seg(t, 7.4, 7.9);
  const sumX = seg(t, 8.8, 9.2);
  const sumY = seg(t, 10.0, 10.4);
  const swap = seg(t, 13.3, 13.8);
  const eq = seg(t, 13.8, 14.4);

  return (
    <g>
      {/* 두 사람의 바구니 */}
      <rect x={56} y={46} width={128} height={86} rx={12} style={{ fill: "none", stroke: C.line, strokeWidth: 2 }} />
      <rect x={250} y={46} width={220} height={86} rx={12} style={{ fill: "none", stroke: C.line, strokeWidth: 2 }} />
      <MathLabel tex="\text{민서}" x={120} y={28} size={20} color={C.inkSoft} />
      <MathLabel tex="\text{도윤}" x={360} y={28} size={20} color={C.inkSoft} />

      {/* 바구니에서 더미로 */}
      {ITEMS.map((it, i) => {
        const p = fly(i);
        const x = lerp(it.from[0], it.to[0], p);
        const y = lerp(it.from[1], it.to[1], p) - 34 * Math.sin(Math.PI * p);
        return it.kind === "x" ? <Notebook key={i} x={x} y={y} /> : <Pen key={i} x={x} y={y} />;
      })}

      {/* 두 사람이 낸 돈 */}
      <Fade show={1 - swap}>
        <Row cx={120} y={154} items={[["3x", X, 0], ["+", K, G], ["2y", Y, G]]} />
        <Row cx={360} y={154} items={[["x", X, 0], ["+", K, G], ["4y", Y, G]]} />
      </Fade>
      <Fade show={eq}>
        <Row
          cx={240}
          y={154}
          items={[
            ["(", K, 0],
            ["3x", X, 0],
            ["+", K, G],
            ["2y", Y, G],
            [")", K, 0],
            ["+", K, G],
            ["(", K, G],
            ["x", X, 0],
            ["+", K, G],
            ["4y", Y, G],
            [")", K, 0],
            ["=", K, G + 2],
            ["4x", X, G + 2],
            ["+", K, G],
            ["6y", Y, G],
          ]}
        />
      </Fade>

      {/* 공책 더미 | 펜 더미 */}
      <Line from={[232, 194]} to={[232, 290]} color={C.line} width={2} dashed progress={divider} />
      <Fade show={sumX}>
        <Row cx={120} y={274} size={22} items={[["3x", X, 0], ["+", K, G], ["x", X, G], ["=", K, G], ["4x", X, G]]} />
      </Fade>
      <Fade show={sumY}>
        <Row cx={345} y={274} size={22} items={[["2y", Y, 0], ["+", K, G], ["4y", Y, G], ["=", K, G], ["6y", Y, G]]} />
      </Fade>
    </g>
  );
}
