/**
 * 고1 집합 — 부분집합의 개수 2ⁿ: 구슬마다 '넣는다/뺀다'를 정할 때마다 주머니 모양이 두 배가 된다.
 * 레슨(subset-count)과 같은 구슬 a, b, c.
 * 빈 주머니 1개 → a를 넣은 한 벌을 더 만들어 2개 → b로 4개 → c로 8개.
 * 주머니 자리: a를 넣은 것은 오른쪽, b를 넣은 것은 아래 줄, c를 넣은 것은 오른쪽 두 칸 묶음.
 * 색은 레슨 위젯(SetLogicBagBuilder)과 같다: 주머니 보라, 구슬은 흰 바탕에 보라 테.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, Label, MathLabel, alpha, ease, lerp, pulse, r2, seg } from "@/anims/kit";
import type { Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, a: 3, b: 7, c: 11, rule: 15, end: 18.5 };

export const meta: AnimMeta = {
  title: "구슬마다 넣을지 뺄지 정할 때마다 주머니 모양이 두 배가 되어, 구슬 3개면 2 × 2 × 2 = 8가지예요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "빈 주머니 하나에서 시작해요. 구슬 a, b, c를 하나씩 넣을지 뺄지 정해요." },
    { at: T.a, caption: "a를 넣은 주머니를 한 벌 더 만들어요. 빼거나 넣거나, 2가지예요." },
    { at: T.b, caption: "b도 넣을지 뺄지 정해요. 2가지 모양이 모두 한 벌씩 늘어 4가지예요." },
    { at: T.c, caption: "c까지 정하면 4가지가 다시 두 배, $2 \\times 2 \\times 2 = 8$가지예요." },
    { at: T.rule, caption: "구슬이 하나 늘 때마다 주머니가 두 배라, 구슬 3개면 $2^3 = 8$가지예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const COL_X = [80, 168, 300, 388];
const ROW_Y = [114, 202];
const BAG_R = 38;
const MARBLE_R = 13;
const LETTERS = ["a", "b", "c"] as const;
/** 주머니 안 구슬 자리(글자마다 고정) */
const SLOT: Pt[] = [
  [-15, -10],
  [15, -10],
  [0, 14],
];
/** 기다리는 구슬 */
const QUEUE: Pt[] = [
  [40, 36],
  [78, 36],
  [116, 36],
];

const bit = (i: number, k: number) => (i >> k) & 1;
const posOf = (i: number): Pt => [COL_X[bit(i, 0) + 2 * bit(i, 2)], ROW_Y[bit(i, 1)]];
/** 가장 높은 켜진 자리(0: a, 1: b, 2: c) — 빈 주머니는 −1 */
const topBit = (i: number) => (i === 0 ? -1 : Math.floor(Math.log2(i)));

/** 단계 k(0: a, 1: b, 2: c)의 시각 */
const STAGE = [T.a, T.b, T.c];

function Marble({ at, letter, ring = C.algebra, opacity = 1 }: { at: Pt; letter: string; ring?: string; opacity?: number }) {
  return (
    <g opacity={opacity < 0.999 ? r2(opacity) : undefined}>
      <circle cx={r2(at[0])} cy={r2(at[1])} r={MARBLE_R} style={{ fill: C.surface, stroke: ring, strokeWidth: 2 }} />
      <Label x={at[0]} y={at[1]} size={20} weight="bold" color={C.ink}>
        {letter}
      </Label>
    </g>
  );
}

export default function H1SubsetDoubling({ t }: AnimProps) {
  // 단계마다: 구슬 반짝 → 주머니 한 벌이 미끄러져 나옴 → 구슬이 새 주머니로 떨어짐 → 개수
  const slide = STAGE.map((s, k) => seg(t, s + 0.4, s + (k === 2 ? 1.6 : 1.4)));
  const drop = STAGE.map((s) => seg(t, s + 1.7, s + 2.7, ease.inOut));
  const count = STAGE.map((s) => seg(t, s + 2.7, s + 3.1));
  const glow = STAGE.map((s, k) => pulse(t, s + 0.1, 0.9) + pulse(t, 1.0 + 0.5 * k, 0.7));
  // 처음: 빈 주머니 표시
  const emptyMark = seg(t, 0.4, 0.9);
  // 마지막: ×2가 차례로 반짝, 2³
  const timesGlow = [pulse(t, 15.3, 0.8), pulse(t, 15.9, 0.8), pulse(t, 16.5, 0.8)];
  const power = seg(t, 16.9, 17.4);

  const bags: { at: Pt; letters: { k: number; at: Pt; opacity: number }[]; opacity: number }[] = [];
  for (let i = 0; i < 8; i++) {
    const hb = topBit(i);
    const shown = hb < 0 ? 1 : slide[hb] > 0.001 ? 1 : 0;
    if (!shown) continue;
    const end = posOf(i);
    const start = hb < 0 ? end : posOf(i - (1 << hb));
    const p = hb < 0 ? 1 : slide[hb];
    const at: Pt = [lerp(start[0], end[0], p), lerp(start[1], end[1], p)];
    const letters: { k: number; at: Pt; opacity: number }[] = [];
    for (let k = 0; k < 3; k++) {
      if (!bit(i, k)) continue;
      const home: Pt = [at[0] + SLOT[k][0], at[1] + SLOT[k][1]];
      if (k === hb) {
        // 떨어지는 구슬: 기다리던 자리에서 둥글게 날아 들어간다
        const d = drop[k];
        if (d <= 0.001) continue;
        const q = QUEUE[k];
        const x = lerp(q[0], home[0], d);
        const y = lerp(q[1], home[1], d) - 46 * Math.sin(Math.PI * d);
        letters.push({ k, at: [x, y], opacity: 1 });
      } else letters.push({ k, at: home, opacity: 1 });
    }
    bags.push({ at, letters, opacity: hb < 0 ? 1 : Math.min(1, slide[hb] * 4) });
  }

  // 오른쪽 위 개수
  const counts = ["1", "2", "2 \\times 2 = 4", "2 \\times 2 \\times 2 = 8"];
  const countOn = [1 - count[0], count[0] * (1 - count[1]), count[1] * (1 - count[2]), count[2] * (1 - power)];

  // 아래 1 → 2 → 4 → 8
  const SEQ_Y = 272;
  const SEQ_X = [120, 200, 280, 360];

  return (
    <g>
      {/* 기다리는 구슬 */}
      {LETTERS.map((l, k) => (
        <g key={l}>
          {glow[k] > 0.001 && <circle cx={QUEUE[k][0]} cy={QUEUE[k][1]} r={MARBLE_R + 3 + 5 * glow[k]} style={{ fill: alpha(C.algebra, 0.25 * glow[k]) }} />}
          <Marble at={QUEUE[k]} letter={l} />
        </g>
      ))}

      {/* 개수 */}
      {counts.map((tex, i) => (
        <MathLabel key={i} tex={tex} x={452} y={36} size={24} anchor="end" color={C.algebra} opacity={countOn[i]} />
      ))}
      <MathLabel tex="2 \times 2 \times 2 = 2^3 = 8" x={452} y={36} size={24} anchor="end" color={C.algebra} opacity={power} />

      {/* 주머니 */}
      {bags.map((b, i) => (
        <g key={i} opacity={b.opacity < 0.999 ? r2(b.opacity) : undefined}>
          <circle cx={r2(b.at[0])} cy={r2(b.at[1])} r={BAG_R} style={{ fill: alpha(C.algebraSoft, 0.6), stroke: C.algebra, strokeWidth: 2.5 }} />
        </g>
      ))}
      <Label x={COL_X[0]} y={ROW_Y[0]} size={30} color={C.inkSoft} opacity={emptyMark}>
        ∅
      </Label>
      {/* 구슬은 주머니 위에(날아가는 구슬이 다른 주머니에 가리지 않게) */}
      {bags.map((b, i) => (
        <g key={i} opacity={b.opacity < 0.999 ? r2(b.opacity) : undefined}>
          {b.letters.map((m) => (
            <Marble key={m.k} at={m.at} letter={LETTERS[m.k]} />
          ))}
        </g>
      ))}

      {/* 1 → 2 → 4 → 8 */}
      <MathLabel tex="1" x={SEQ_X[0]} y={SEQ_Y} size={24} color={C.ink} />
      {[0, 1, 2].map((k) => (
        <Fade key={k} show={count[k]}>
          <Arrow from={[SEQ_X[k] + 14, SEQ_Y]} to={[SEQ_X[k + 1] - 14, SEQ_Y]} color={C.inkSoft} width={2} headSize={8} />
          <MathLabel tex="\times 2" x={(SEQ_X[k] + SEQ_X[k + 1]) / 2} y={SEQ_Y - 18} size={18 + 4 * timesGlow[k]} color={C.gold} />
          <MathLabel tex={`${2 ** (k + 1)}`} x={SEQ_X[k + 1]} y={SEQ_Y} size={24} color={C.ink} />
        </Fade>
      ))}
    </g>
  );
}
