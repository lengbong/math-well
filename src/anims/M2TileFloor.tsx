/**
 * 중2 단항식의 곱셈 — 타일 바닥으로 보는 2a × 3b = 6ab.
 * 가로 a, 세로 b인 타일(넓이 ab)을 가로로 2장씩 3줄 깔면 바닥은 가로 2a, 세로 3b가 된다.
 * 타일을 세면 2 × 3 = 6장이라 넓이는 6ab. 식으로는 계수(주황)끼리, 문자(보라)끼리 모아 곱한다.
 * 타일은 정확히 2열 3행이고, 바닥의 넓이 = 타일 수 × ab이다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, MathLabel, lerp, measureTex, mix, pulse, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { tile: 0, floor: 3.5, count: 8, regroup: 12.5, end: 18.5 };

export const meta: AnimMeta = {
  title: "타일을 2장씩 3줄 깔면 6장 — 2a × 3b는 계수끼리, 문자끼리 곱해 6ab예요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.tile, caption: "가로가 $a$, 세로가 $b$인 타일 한 장의 넓이는 $ab$예요." },
    { at: T.floor, caption: "가로로 $2$장씩 $3$줄 깔면 바닥의 가로는 $2a$, 세로는 $3b$예요." },
    { at: T.count, caption: "타일을 세면 $2$장씩 $3$줄, $2 \\times 3 = 6$장이에요." },
    { at: T.regroup, caption: "식으로는 계수는 계수끼리, 문자는 문자끼리 모아 곱해요. 그래서 $2a \\times 3b = 6ab$예요." },
  ],
  still: T.end,
};

/* ───── 바닥 ───── */

const FX = 60;
const FY = 74;
const TW = 80;
const TH = 46;
const COLS = 2;
const ROWS = 3;
/** 타일이 놓이는 때(줄마다 왼쪽부터) — 첫 장은 처음부터 있다 */
const LAY = [-1, 3.8, 4.4, 4.7, 5.3, 5.6];
/** 가운데에 둔 바닥을 왼쪽으로 옮길 거리 */
const SHIFT = 126;

/** 타일 바탕 — 정리 카드(갈래 색 옅은 바탕) 위에서도 보이게 흰 바탕 */
const tileFill = C.surface;

/* ───── 식 ───── */

const SIZE = 24;
const EX = 258;
const EQ_W = measureTex("=", SIZE).width;
const OP = 6;

type Piece = [tex: string, color: string, gapBefore: number];

/** 조각을 왼쪽부터 이어 놓는다(조각마다 색이 다르다) */
function Pieces({ x, y, items, show }: { x: number; y: number; items: Piece[]; show: number }) {
  const xs: number[] = [];
  let at = x;
  for (const [tex, , gap] of items) {
    xs.push(at + gap);
    at += gap + measureTex(tex, SIZE).width;
  }
  return (
    <Fade show={show}>
      {items.map(([tex, color], i) => (
        <MathLabel key={i} tex={tex} x={r2(xs[i])} y={y} size={SIZE} anchor="start" color={color} />
      ))}
    </Fade>
  );
}

export default function M2TileFloor({ t }: AnimProps) {
  const ab = seg(t, 0.5, 0.9);
  const ones = 1 - seg(t, 6.0, 6.3);
  const braces = seg(t, 6.3, 6.8);
  const counted = (i: number) => stagger(t, 8.3, 0.45, 0.3, i);
  const countGlow = (i: number) => pulse(t, 8.3 + 0.45 * i, 0.5);
  const product = seg(t, 11.1, 11.5);
  const dx = lerp(SHIFT, 0, seg(t, 12.6, 13.3));
  const line = (k: number) => seg(t, 13.4 + 0.8 * k, 13.7 + 0.8 * k);

  return (
    <g>
      <g transform={`translate(${r2(dx)} 0)`}>
        {/* 타일 */}
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const c = i % COLS;
          const r = Math.floor(i / COLS);
          const x = FX + c * TW;
          const y = FY + r * TH;
          const s = i === 0 ? 1 : seg(t, LAY[i], LAY[i] + 0.3);
          if (s <= 0.001) return null;
          return (
            <g key={i} opacity={s < 0.999 ? r2(s) : undefined} transform={s < 0.999 ? `translate(0 ${r2(-8 * (1 - s))})` : undefined}>
              <rect x={x} y={y} width={TW} height={TH} style={{ fill: mix(tileFill, C.algebraSoft, countGlow(i)), stroke: C.algebra, strokeWidth: 2 }} />
              <Fade show={i === 0 ? ab : 1}>
                <MathLabel tex="ab" x={x + TW / 2 + 6} y={y + TH / 2} size={20} color={C.algebra} halo={false} />
              </Fade>
              <Fade show={counted(i)}>
                <MathLabel tex={String(i + 1)} x={x + 12} y={y + 13} size={18} color={C.number} halo={false} />
              </Fade>
            </g>
          );
        })}

        {/* 타일 한 장의 가로·세로 */}
        <Fade show={ones}>
          <MathLabel tex="a" x={FX + TW / 2} y={FY - 14} size={22} color={C.algebra} />
          <MathLabel tex="b" x={FX - 14} y={FY + TH / 2} size={22} color={C.algebra} />
        </Fade>
        {/* 바닥의 가로·세로 */}
        <Fade show={braces}>
          <Brace from={[FX + COLS * TW, FY - 8]} to={[FX, FY - 8]} depth={10} tex="2a" labelSize={22} labelColor={C.ink} />
          <Brace from={[FX - 8, FY]} to={[FX - 8, FY + ROWS * TH]} depth={10} tex="3b" labelSize={22} labelColor={C.ink} />
        </Fade>
        <Fade show={product}>
          <MathLabel tex="2 \times 3 = 6\text{장}" x={FX + (COLS * TW) / 2} y={FY + ROWS * TH + 36} size={22} color={C.number} />
        </Fade>
      </g>

      {/* 식: 계수(주황)끼리, 문자(보라)끼리 */}
      <Pieces
        x={EX + EQ_W + OP + 2}
        y={78}
        show={line(0)}
        items={[
          ["2", C.number, 0],
          ["a", C.algebra, 0.5],
          ["\\times", C.ink, OP],
          ["3", C.number, OP],
          ["b", C.algebra, 0.5],
        ]}
      />
      <Pieces
        x={EX}
        y={130}
        show={line(1)}
        items={[
          ["=", C.ink, 0],
          ["2", C.number, OP + 2],
          ["\\times", C.ink, OP],
          ["a", C.algebra, OP],
          ["\\times", C.ink, OP],
          ["3", C.number, OP],
          ["\\times", C.ink, OP],
          ["b", C.algebra, OP],
        ]}
      />
      <Pieces
        x={EX}
        y={182}
        show={line(2)}
        items={[
          ["=", C.ink, 0],
          ["(2 \\times 3)", C.number, OP + 2],
          ["\\times", C.ink, OP],
          ["(a \\times b)", C.algebra, OP],
        ]}
      />
      <Pieces
        x={EX}
        y={234}
        show={line(3)}
        items={[
          ["=", C.ink, 0],
          ["6", C.number, OP + 2],
          ["ab", C.algebra, 0.5],
        ]}
      />
    </g>
  );
}
