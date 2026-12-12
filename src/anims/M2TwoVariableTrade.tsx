/**
 * 중2 미지수가 2개인 일차방정식 — 9점을 넣는 방법(table).
 * 막대 길이 = 점수. 2점 슛은 2칸, 자유투는 1칸이라 어느 줄이든 길이가 9칸이다.
 * 자유투 2칸을 2점 슛 1칸으로 바꾸면(같은 자리, 같은 길이) x는 1 늘고 y는 2 준다.
 * 자유투가 1칸만 남으면 더 바꿀 수 없다 — 억지로 바꾸면 10칸이 되어 9점 선을 1칸 넘는다(y = −1).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, Brace, C, Fade, Label, Line, MathLabel, ease, lerp, mix, pulse, r2, seg, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { first: 0, trade: 2.5, more: 7, stuck: 12, sum: 15.5, end: 18.5 };

export const meta: AnimMeta = {
  title: "자유투 2개를 2점 슛 1개로 바꿀 때마다 x는 1 늘고 y는 2 줄어, 자연수인 해는 4쌍이에요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.first, caption: "2점 슛 $1$개와 자유투 $7$개면 $2 \\times 1 + 7 = 9$점이에요." },
    { at: T.trade, caption: "자유투 $2$개를 2점 슛 $1$개로 바꿔요. 길이가 같아서 여전히 $9$점이에요." },
    { at: T.more, caption: "또 바꾸면 $(3, 3)$, $(4, 1)$이에요. $x$가 $1$ 늘 때마다 $y$는 $2$씩 줄어요." },
    { at: T.stuck, caption: "자유투가 $1$개뿐이라 더 못 바꿔요. 2점 슛 $5$개면 벌써 $10$점, $y = -1$이에요." },
    { at: T.sum, caption: "2점 슛 하나가 자유투 둘과 같아서 $y$는 $2$씩 줄고, 자연수인 해는 $4$쌍이에요." },
  ],
  still: T.end,
};

/* ───── 자리(1칸 = 1점) ───── */

const U = 32; // 1점의 길이
const X0 = 92; // 막대가 시작하는 곳
const cellX = (k: number) => X0 + k * U;
const NINE = cellX(9); // 9점 선
const ROW_Y = [64, 106, 148, 190, 232]; // 줄의 가운데
const ROW_H = 30;
const GAP = 1.5; // 조각 사이 틈(양쪽)
const PAIR_X = 50; // 순서쌍 글자

const PURPLE = C.algebra;
const BLUE = C.function;
const fillOf = (c: Color) => mix(C.surface, c, 0.3);

/** 네 줄의 해: (x, y) — x는 2점 슛, y는 자유투 */
const ROWS: [number, number][] = [
  [1, 7],
  [2, 5],
  [3, 3],
  [4, 1],
];

/** 줄 r(1~3)을 만드는 시각: 내려오기 · 두 자유투가 빛나기 · 합쳐지기 · 순서쌍 */
const BUILD = [
  null,
  { drop: 2.8, glow: 3.6, merge: 4.4, pair: 5.4 },
  { drop: 7.3, glow: 7.9, merge: 8.3, pair: 9.0 },
  { drop: 9.4, glow: 10.0, merge: 10.4, pair: 11.1 },
];
const STUCK = { drop: 12.3, glow: 12.9, grow: 13.5, pair: 14.4 };

function Block({ from, len, y, color, stroke, dashed, opacity }: { from: number; len: number; y: number; color: Color; stroke?: Color; dashed?: boolean; opacity?: number }) {
  if (len <= 0.01) return null;
  return (
    <rect
      x={r2(cellX(from) + GAP)}
      y={r2(y - ROW_H / 2)}
      width={r2(len * U - 2 * GAP)}
      height={ROW_H}
      rx={5}
      opacity={opacity}
      strokeDasharray={dashed ? "6 4" : undefined}
      style={{ fill: fillOf(color), stroke: stroke ?? color, strokeWidth: 2 }}
    />
  );
}

const pairTex = (x: number, y: number) => `(\\textcolor{algebra}{${x}},\\ \\textcolor{function}{${y}})`;

/** 다 만든 줄(2점 슛 x개, 자유투 y개) */
function FullRow({ x, y, cy }: { x: number; y: number; cy: number }) {
  return (
    <g>
      {Array.from({ length: x }, (_, i) => (
        <Block key={`x${i}`} from={2 * i} len={2} y={cy} color={PURPLE} />
      ))}
      {Array.from({ length: y }, (_, j) => (
        <Block key={`y${j}`} from={2 * x + j} len={1} y={cy} color={BLUE} />
      ))}
    </g>
  );
}

export default function M2TwoVariableTrade({ t }: AnimProps) {
  const ninePulse = pulse(t, 0.6, 1.2);

  // 줄 1~3: 앞 줄을 내려 베끼고, 맞닿은 자유투 두 칸을 2점 슛 한 칸으로 바꾼다
  const built = BUILD.map((b, r) => {
    if (!b) return null;
    const drop = seg(t, b.drop, b.drop + 0.6, ease.out);
    if (drop <= 0.001) return null;
    const [px, py] = ROWS[r - 1];
    const glow = seg(t, b.glow, b.glow + 0.35);
    const snap = seg(t, b.merge, b.merge + 0.3, ease.back); // 두 칸이 한 덩어리로
    const gone = seg(t, b.merge, b.merge + 0.12);
    const settle = seg(t, b.merge + 0.3, b.merge + 0.7); // 금색 → 2점 슛 색
    const pairIn = seg(t, b.pair, b.pair + 0.35);
    const at = 2 * px; // 바꾸는 두 칸의 시작
    const twin = mix(BLUE, C.gold, glow);
    const mid: [number, number] = [cellX(at + 1), ROW_Y[r]];
    return (
      <Appear key={r} p={drop} dy={ROW_Y[r - 1] - ROW_Y[r]}>
        {Array.from({ length: px }, (_, i) => (
          <Block key={`x${i}`} from={2 * i} len={2} y={ROW_Y[r]} color={PURPLE} />
        ))}
        {/* 바뀌는 두 칸: 자유투 둘 → 2점 슛 하나(같은 자리, 같은 길이) */}
        <Block from={at} len={1} y={ROW_Y[r]} color={twin} opacity={1 - gone} />
        <Block from={at + 1} len={1} y={ROW_Y[r]} color={twin} opacity={1 - gone} />
        <Appear p={snap} dy={0} scale={0.8} origin={mid}>
          <Block from={at} len={2} y={ROW_Y[r]} color={mix(C.gold, PURPLE, settle)} />
        </Appear>
        {Array.from({ length: py - 2 }, (_, j) => (
          <Block key={`y${j}`} from={at + 2 + j} len={1} y={ROW_Y[r]} color={BLUE} />
        ))}
        <Fade show={pairIn}>
          <MathLabel tex={pairTex(ROWS[r][0], ROWS[r][1])} x={PAIR_X} y={ROW_Y[r]} size={22} />
        </Fade>
      </Appear>
    );
  });

  // 줄 4: 남은 자유투 1칸으로는 바꿀 수 없다 — 2칸짜리를 놓으면 9점 선을 1칸 넘는다
  const sDrop = seg(t, STUCK.drop, STUCK.drop + 0.6, ease.out);
  const sGlow = seg(t, STUCK.glow, STUCK.glow + 0.35);
  const grow = seg(t, STUCK.grow, STUCK.grow + 0.8);
  const sPair = seg(t, STUCK.pair, STUCK.pair + 0.35);
  const ycS = ROW_Y[4];

  // 정리: 해 4쌍
  const brace = seg(t, 15.8, 16.4);

  return (
    <g strokeLinejoin="round">
      {/* 범례 */}
      <rect x={X0} y={15} width={2 * U - 2 * GAP} height={18} rx={4} style={{ fill: fillOf(PURPLE), stroke: PURPLE, strokeWidth: 2 }} />
      <Label x={X0 + 2 * U + 8} y={24} anchor="start" color={PURPLE}>
        2점 슛
      </Label>
      <rect x={236} y={15} width={U - 2 * GAP} height={18} rx={4} style={{ fill: fillOf(BLUE), stroke: BLUE, strokeWidth: 2 }} />
      <Label x={236 + U + 6} y={24} anchor="start" color={BLUE}>
        자유투
      </Label>

      {/* 9점 선 */}
      <Line from={[NINE, 42]} to={[NINE, 252]} color={C.inkSoft} width={2 + 1.5 * ninePulse} dashed />
      <Label x={NINE} y={24} size={20 + 3 * ninePulse} weight="bold">
        9점
      </Label>

      {/* 줄 0: 처음부터 */}
      <FullRow x={1} y={7} cy={ROW_Y[0]} />
      <MathLabel tex={pairTex(1, 7)} x={PAIR_X} y={ROW_Y[0]} size={22} />

      {built}

      {sDrop > 0.001 && (
        <Appear p={sDrop} dy={ROW_Y[3] - ycS}>
          {Array.from({ length: 4 }, (_, i) => (
            <Block key={`x${i}`} from={2 * i} len={2} y={ycS} color={PURPLE} />
          ))}
          {/* 남은 자유투 한 칸을 2점 슛으로 바꾸면 두 칸이 필요해 9점 선을 1칸 넘는다 */}
          <Block from={8} len={1 + grow} y={ycS} color={grow > 0 ? mix(C.gold, PURPLE, grow) : mix(BLUE, C.gold, sGlow)} />
          {grow > 0.01 && (
            <rect
              x={r2(NINE)}
              y={r2(ycS - ROW_H / 2)}
              width={r2(grow * U - GAP)}
              height={ROW_H}
              rx={3}
              strokeDasharray="6 4"
              style={{ fill: mix(C.surface, C.bad, 0.3), stroke: C.bad, strokeWidth: 2 }}
            />
          )}
          <Fade show={sPair}>
            <MathLabel tex="(5,\ -1)" x={PAIR_X} y={ycS} size={22} color={C.bad} />
            <Label x={lerp(cellX(9), cellX(10), 0.5)} y={ycS + ROW_H / 2 + 14} size={18} color={C.bad}>
              10점
            </Label>
          </Fade>
        </Appear>
      )}

      {/* 해 4쌍 */}
      <Fade show={brace}>
        <Brace from={[NINE + 12, ROW_Y[3] + ROW_H / 2]} to={[NINE + 12, ROW_Y[0] - ROW_H / 2]} depth={14} label="4쌍" labelSize={22} color={C.ink} />
      </Fade>
    </g>
  );
}
