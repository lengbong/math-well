/**
 * 중3 무리수 — √2가 분수가 될 수 없는 까닭(pairs).
 * √2 = p/q라면 p² = 2q². q = 12 = 2·2·3을 제곱하면 소인수가 두 벌(2 2 3 / 2 2 3)이 되어
 * 같은 수끼리 남김없이 짝을 짓는다(144 = 2⁴·3²). 2q²에는 2가 하나 더 붙어 짝 없는 2가 남는다(288 = 2⁵·3²).
 * 어떤 자연수 p든 p²은 소인수가 모두 짝을 이루므로(17² = 289) p² = 2q²인 자연수는 없다.
 * 소인수는 작은 타일로 그린다. 타일의 자리는 모두 줄(row)과 칸 번호로 정한다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, Panel, ease, lerp, mix, pulse, r2, seg, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { split: 0, square: 3, twice: 7, any: 11, never: 14.5, end: 18 };

export const meta: AnimMeta = {
  title: "제곱수는 소인수가 모두 짝을 이루고, 2q²에는 짝 없는 2가 남아요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.split, caption: "$\\sqrt{2} = \\dfrac{p}{q}$라면 $p^2 = 2q^2$이어야 해요. $q = 12$를 소인수로 나눠요." },
    { at: T.square, caption: "제곱하면 같은 소인수가 두 벌 생겨요. 같은 수끼리 짝을 지으면 남는 것이 없어요." },
    { at: T.twice, caption: "$2q^2$은 여기에 $2$를 하나 더 곱한 수예요. 그 $2$는 짝이 없어요." },
    { at: T.any, caption: "어떤 자연수를 제곱해도 소인수는 모두 짝을 이뤄요. $17^2 = 289$도 그래요." },
    { at: T.never, caption: "짝이 모두 맞는 수는 $2$ 하나가 남는 수와 같을 수 없어요. 그래서 $p^2 \\ne 2q^2$이에요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const TILE = 30;
const STEP = TILE + 3; // 붙은 타일 사이
const PAIR = 2 * TILE + 3 + 12; // 짝 하나 + 짝 사이 틈
const X0 = 181; // 첫 타일의 가운데
const LABEL_X = 150; // 줄 이름의 오른쪽 끝
const ROW = { q: 48, q2: 116, twoQ2: 184, p2: 252 };

const TWO = C.function;
const THREE = C.geometry;
const SEVENTEEN = C.algebra;
const GOLD = C.gold;

/** q = 12의 소인수 */
const Q_FACTORS: { n: number; color: Color }[] = [
  { n: 2, color: TWO },
  { n: 2, color: TWO },
  { n: 3, color: THREE },
];
/** 제곱했을 때: 두 벌을 나란히 놓은 자리 → 짝을 지은 자리 */
const copyX = (copy: 0 | 1, j: number) => X0 + j * STEP + copy * (3 * STEP + 12);
const pairX = (copy: 0 | 1, j: number) => X0 + j * PAIR + copy * STEP;
const LONE_X = X0 + 3 * PAIR;

function Tile({ x, y, n, color, w = TILE }: { x: number; y: number; n: number; color: Color; w?: number }) {
  return (
    <g>
      <rect x={r2(x - w / 2)} y={r2(y - TILE / 2)} width={w} height={TILE} rx={7} style={{ fill: mix(C.surface, color, 0.2), stroke: color, strokeWidth: 2 }} />
      <Label x={x} y={y} size={20} color={color} weight="bold">
        {n}
      </Label>
    </g>
  );
}

/** 짝을 감싸는 테두리(왼쪽 타일 가운데 x) */
function PairRing({ x, y, w = TILE, gap = 3 }: { x: number; y: number; w?: number; gap?: number }) {
  return (
    <rect
      x={r2(x - w / 2 - 5)}
      y={r2(y - TILE / 2 - 5)}
      width={r2(2 * w + gap + 10)}
      height={TILE + 10}
      rx={11}
      style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 1.6 }}
    />
  );
}

export default function M3RootTwoPairs({ t }: AnimProps) {
  // 1. 12 → 2 · 2 · 3
  const split = seg(t, 0.6, 1.5);
  // 2. 제곱: 두 벌 → 짝
  const q2Label = seg(t, T.square + 0.2, T.square + 0.6);
  const slide = [seg(t, T.square + 0.3, T.square + 1.3), seg(t, T.square + 0.6, T.square + 1.6)];
  const sort = seg(t, T.square + 1.9, T.square + 2.9);
  const q2Rings = seg(t, T.square + 3.0, T.square + 3.4);
  // 3. 2q²: 짝을 그대로 내려 받고 2 하나를 더한다
  const twoLabel = seg(t, T.twice + 0.2, T.twice + 0.6);
  const down = seg(t, T.twice + 0.3, T.twice + 1.2);
  const twoRings = seg(t, T.twice + 1.2, T.twice + 1.5);
  const extra = seg(t, T.twice + 1.5, T.twice + 2.3, ease.out);
  const slot = seg(t, T.twice + 2.4, T.twice + 2.7);
  const loneRing = seg(t, T.twice + 2.7, T.twice + 3.0);
  const loneGlow = pulse(t, T.twice + 2.7, 0.8) + pulse(t, T.never + 0.9, 0.8);
  // 4. 17² = 289
  const pLabel = seg(t, T.any + 0.2, T.any + 0.6);
  const p17 = seg(t, T.any + 0.3, T.any + 0.7);
  const pCopy = seg(t, T.any + 0.9, T.any + 1.7);
  const pRing = seg(t, T.any + 1.9, T.any + 2.3);
  // 5. 같을 수 없다
  const verdict = seg(t, T.never + 0.3, T.never + 0.8, ease.out);

  const groupMid = X0 + STEP; // 12 타일의 자리(2 · 2 · 3의 가운데)

  return (
    <g>
      {/* 줄 이름 */}
      <MathLabel tex="q = 12" x={LABEL_X} y={ROW.q} size={22} anchor="end" />
      <Fade show={q2Label}>
        <MathLabel tex="q^2 = 144" x={LABEL_X} y={ROW.q2} size={22} anchor="end" />
      </Fade>
      <Fade show={twoLabel}>
        <MathLabel tex="2q^2 = 288" x={LABEL_X} y={ROW.twoQ2} size={22} anchor="end" />
      </Fade>
      <Fade show={pLabel}>
        <MathLabel tex="17^2 = 289" x={LABEL_X} y={ROW.p2} size={22} anchor="end" />
      </Fade>

      {/* 1. q = 12: 12 타일이 2 · 2 · 3으로 나뉜다 */}
      <Fade show={1 - split}>
        <g>
          <rect x={r2(groupMid - 22)} y={r2(ROW.q - TILE / 2)} width={44} height={TILE} rx={7} style={{ fill: C.surface, stroke: C.inkSoft, strokeWidth: 2 }} />
          <Label x={groupMid} y={ROW.q} size={20} weight="bold">
            12
          </Label>
        </g>
      </Fade>
      <Fade show={split}>
        {Q_FACTORS.map((f, j) => (
          <Tile key={`q${j}`} x={lerp(groupMid, X0 + j * STEP, split)} y={ROW.q} n={f.n} color={f.color} />
        ))}
      </Fade>

      {/* 2. q²: 두 벌이 내려와 같은 수끼리 짝을 짓는다 */}
      <Fade show={q2Rings}>
        {[0, 1, 2].map((k) => (
          <PairRing key={`r2${k}`} x={pairX(0, k)} y={ROW.q2} />
        ))}
      </Fade>
      {([0, 1] as const).map((c) =>
        slide[c] > 0.001
          ? Q_FACTORS.map((f, j) => {
              const x0 = lerp(X0 + j * STEP, copyX(c, j), slide[c]);
              const x = lerp(x0, pairX(c, j), sort);
              return <Tile key={`s${c}${j}`} x={x} y={lerp(ROW.q, ROW.q2, slide[c])} n={f.n} color={f.color} />;
            })
          : null,
      )}

      {/* 3. 2q²: 짝을 그대로 내려 받고, 2 하나를 더한다 */}
      <Fade show={twoRings}>
        {[0, 1, 2].map((k) => (
          <PairRing key={`r3${k}`} x={pairX(0, k)} y={ROW.twoQ2} />
        ))}
      </Fade>
      {down > 0.001 &&
        ([0, 1] as const).map((c) =>
          Q_FACTORS.map((f, j) => <Tile key={`d${c}${j}`} x={pairX(c, j)} y={lerp(ROW.q2, ROW.twoQ2, down)} n={f.n} color={f.color} />),
        )}
      <Fade show={slot}>
        <rect
          x={r2(LONE_X + STEP - TILE / 2)}
          y={r2(ROW.twoQ2 - TILE / 2)}
          width={TILE}
          height={TILE}
          rx={7}
          strokeDasharray="5 4"
          style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 1.8 }}
        />
      </Fade>
      <Fade show={loneRing}>
        <rect
          x={r2(LONE_X - TILE / 2 - 5)}
          y={r2(ROW.twoQ2 - TILE / 2 - 5)}
          width={TILE + 10}
          height={TILE + 10}
          rx={11}
          style={{ fill: "none", stroke: GOLD, strokeWidth: 2.5 + 2 * loneGlow }}
        />
      </Fade>
      <Fade show={extra}>
        <Tile x={LONE_X} y={lerp(ROW.twoQ2 - 36, ROW.twoQ2, extra)} n={2} color={TWO} />
      </Fade>

      {/* 4. 17²: 17이 두 벌 */}
      <Fade show={pRing}>
        <PairRing x={185} y={ROW.p2} w={38} />
      </Fade>
      <Fade show={p17}>
        {pCopy > 0.001 && <Tile x={lerp(185, 226, pCopy)} y={ROW.p2} n={17} color={SEVENTEEN} w={38} />}
        <Tile x={185} y={ROW.p2} n={17} color={SEVENTEEN} w={38} />
      </Fade>

      {/* 5. 결론 */}
      <Fade show={verdict}>
        <Panel x={278} y={224} w={186} h={56} />
        <MathLabel tex="p^2 \ne 2q^2" x={371} y={252} size={26} />
      </Fade>
    </g>
  );
}
