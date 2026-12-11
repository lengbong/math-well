/**
 * 중2 함수와 함숫값 — 함수인 것과 아닌 것 가려내기(function-or-not).
 * x = 1, 2, 3, 4를 세 기계에 넣고, 나오는 y로 화살표를 그린다.
 *  · y = 2x: x마다 화살표가 하나(함수)
 *  · x의 약수: 2 → 1, 2 / 3 → 1, 3 / 4 → 1, 2, 4 — 화살표가 여러 개 나가는 x가 있다(함수가 아니다)
 *  · x를 3으로 나눈 나머지: 1 → 1, 2 → 2, 3 → 0, 4 → 1 — 1과 4의 화살표가 같은 1로 모여도 x마다 하나(함수)
 * 따질 것은 x에서 나가는 화살표가 하나인가뿐이다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Label, MathLabel, mix, seg, stagger, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, many: 4.5, gather: 9.5, verdict: 14, end: 19 };

export const meta: AnimMeta = {
  title: "x에서 나가는 화살표가 하나씩이면 함수이고, 화살표가 한 y로 모이는 것은 괜찮아요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.one, caption: "$x$를 넣어 나오는 $y$로 화살표를 그려요. $y = 2x$는 $x$마다 화살표가 하나예요." },
    { at: T.many, caption: "$x$의 약수는 화살표가 여러 개 나가는 $x$가 있어요. $x = 4$에서는 $3$개예요." },
    { at: T.gather, caption: "$x$를 $3$으로 나눈 나머지는 $x = 1$과 $x = 4$의 화살표가 같은 $1$로 모여요." },
    { at: T.verdict, caption: "$x$마다 화살표가 딱 하나씩 나가면 함수예요. 한 $y$로 모이는 것은 괜찮아요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const ROW = [102, 140, 178, 216];
/** 나머지(0, 1, 2)는 세 줄이라 가운데로 */
const ROW3 = [121, 159, 197];
const OVAL_TOP = 82;
const OVAL_H = 154;
const HALF = 19;
const GAP = 14; // 수와 화살표 끝 사이

interface Diagram {
  /** x 칸, y 칸의 가운데 */
  xc: number;
  yc: number;
  /** 제목(한 줄 또는 두 줄) */
  title: string[];
  ys: number[];
  /** y 값 → 줄의 높이 */
  rowOf: (y: number) => number;
  pairs: [number, number][];
}

const DIAGRAMS: Diagram[] = [
  {
    xc: 34,
    yc: 124,
    title: ["y = 2x"],
    ys: [2, 4, 6, 8],
    rowOf: (y) => ROW[y / 2 - 1],
    pairs: [
      [1, 2],
      [2, 4],
      [3, 6],
      [4, 8],
    ],
  },
  {
    xc: 190,
    yc: 280,
    title: ["x\\text{의 약수}"],
    ys: [1, 2, 3, 4],
    rowOf: (y) => ROW[y - 1],
    pairs: [
      [1, 1],
      [2, 1],
      [2, 2],
      [3, 1],
      [3, 3],
      [4, 1],
      [4, 2],
      [4, 4],
    ],
  },
  {
    xc: 350,
    yc: 440,
    title: ["x\\text{를 3으로 나눈}", "\\text{나머지}"],
    ys: [0, 1, 2],
    rowOf: (y) => ROW3[y],
    pairs: [
      [1, 1],
      [2, 2],
      [3, 0],
      [4, 1],
    ],
  },
];

const xRow = (x: number) => ROW[x - 1];

function Oval({ cx, opacity }: { cx: number; opacity: number }) {
  return <rect x={cx - HALF} y={OVAL_TOP} width={HALF * 2} height={OVAL_H} rx={HALF} opacity={opacity} style={{ fill: C.surface, stroke: C.line, strokeWidth: 1.5 }} />;
}

function Ring({ x, y, color, p }: { x: number; y: number; color: Color; p: number }) {
  if (p <= 0) return null;
  return <circle cx={x} cy={y} r={14} opacity={p} style={{ fill: "none", stroke: color, strokeWidth: 2.5 }} />;
}

export default function M2FunctionArrows({ t }: AnimProps) {
  // 그림마다 밝기(아직 차례가 아닌 그림은 옅게)
  const shown = [1, 0.3 + 0.7 * seg(t, 4.6, 5.0), 0.3 + 0.7 * seg(t, 9.6, 10.0)];

  // 1. y = 2x: x마다 하나씩
  const d1Draw = (i: number) => stagger(t, 0.6, 0.6, 0.5, i);
  // 2. 약수: x마다 한꺼번에
  const d2Draw = (x: number) => seg(t, 5.1 + 0.6 * (x - 1), 5.6 + 0.6 * (x - 1));
  const fourRed = seg(t, 7.6, 8.0);
  // 3. 나머지
  const d3Draw = (i: number) => stagger(t, 10.1, 0.5, 0.5, i);
  const gatherGold = seg(t, 12.3, 12.8);
  // 4. 판정
  const recolor = seg(t, 14.2, 14.7);
  const verdict = (k: number) => seg(t, 14.6 + 0.4 * k, 15.0 + 0.4 * k);

  const arrowColor = (d: number, x: number, y: number): Color => {
    if (d === 0) return mix(C.inkSoft, C.function, recolor);
    if (d === 1) {
      if (x === 1) return C.inkSoft;
      if (x === 4) return mix(C.inkSoft, C.bad, Math.max(fourRed, recolor));
      return mix(C.inkSoft, C.bad, recolor);
    }
    if (y === 1) return mix(C.inkSoft, C.gold, gatherGold);
    return mix(C.inkSoft, C.function, recolor);
  };
  const drawOf = (d: number, x: number, i: number) => (d === 0 ? d1Draw(i) : d === 1 ? d2Draw(x) : d3Draw(i));

  return (
    <g>
      {DIAGRAMS.map((g, d) => {
        const o = shown[d];
        const mid = (g.xc + g.yc) / 2;
        return (
          <g key={`d${d}`}>
            <rect x={g.xc - 30} y={8} width={g.yc - g.xc + 60} height={284} rx={14} opacity={o} style={{ fill: C.sunken }} />
            {g.title.map((line, k) => (
              <MathLabel key={`t${k}`} tex={line} x={mid} y={g.title.length === 1 ? 34 : 24 + 22 * k} size={20} opacity={o} />
            ))}
            <MathLabel tex="x" x={g.xc} y={68} size={20} color={C.inkSoft} opacity={o} />
            <MathLabel tex="y" x={g.yc} y={68} size={20} color={C.inkSoft} opacity={o} />
            <Oval cx={g.xc} opacity={o} />
            <Oval cx={g.yc} opacity={o} />
            {[1, 2, 3, 4].map((x) => (
              <MathLabel key={`x${x}`} tex={`${x}`} x={g.xc} y={xRow(x)} size={20} opacity={o} />
            ))}
            {g.ys.map((y) => (
              <MathLabel key={`y${y}`} tex={`${y}`} x={g.yc} y={g.rowOf(y)} size={20} opacity={o} />
            ))}
            {g.pairs.map(([x, y], i) => (
              <Arrow
                key={`a${x}-${y}`}
                from={[g.xc + GAP, xRow(x)]}
                to={[g.yc - GAP, g.rowOf(y)]}
                color={arrowColor(d, x, y)}
                width={2.2}
                progress={drawOf(d, x, i)}
              />
            ))}
          </g>
        );
      })}

      {/* 약수: x = 4에서 세 개 / 나머지: y = 1로 둘이 모임 */}
      <Ring x={DIAGRAMS[1].xc} y={xRow(4)} color={C.bad} p={fourRed} />
      <Ring x={DIAGRAMS[2].yc} y={ROW3[1]} color={C.gold} p={gatherGold} />

      {/* 판정 */}
      <Label x={(DIAGRAMS[0].xc + DIAGRAMS[0].yc) / 2} y={268} size={20} color={C.good} weight="bold" opacity={verdict(0)}>
        함수예요
      </Label>
      <Label x={(DIAGRAMS[1].xc + DIAGRAMS[1].yc) / 2} y={268} size={20} color={C.bad} weight="bold" opacity={verdict(1)}>
        함수가 아니에요
      </Label>
      <Label x={(DIAGRAMS[2].xc + DIAGRAMS[2].yc) / 2} y={268} size={20} color={C.good} weight="bold" opacity={verdict(2)}>
        함수예요
      </Label>
    </g>
  );
}
