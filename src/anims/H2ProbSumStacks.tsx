/**
 * 고2 확률의 뜻과 덧셈정리 — 수학적 확률(math-prob).
 * 주사위 두 개의 결과 36칸(칸마다 두 눈의 합을 적었다)을 합이 같은 칸끼리 모아 쌓는다.
 * 합 2는 1칸, 합 7은 6칸 — 11가지 합은 같은 정도로 나오지 않는다. 같은 정도로 나오는 것은 36칸 하나하나다.
 * '합이 7'(파랑)과 '합이 10 이상'(분홍, 3 + 2 + 1칸)은 둘 다 6칸이라 확률이 6/36으로 같다.
 * 색은 위젯 H2ProbDiceBoard와 같다: 사건 A 파랑, 사건 B 분홍.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, MathLabel, ease, lerp, mix, pulse, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { board: 0, stack: 3.2, seven: 9.2, high: 13, same: 16.6, end: 20 };

export const meta: AnimMeta = {
  title: "주사위 두 개의 36칸을 합끼리 쌓으면 합 7도, 합 10 이상도 6칸이에요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.board, caption: "주사위 두 개의 결과 36가지는 모두 같은 정도로 나와요. 칸마다 두 눈의 합을 적었어요." },
    { at: T.stack, caption: "합이 같은 칸끼리 모아 쌓아요. 합 2부터 12까지 기둥이 11개 생겨요." },
    { at: T.seven, caption: "합 7은 6칸이나 되는데 합 2는 1칸뿐이에요. 11가지 합은 같은 정도로 나오지 않아요." },
    { at: T.high, caption: "합 10 이상은 세 기둥을 합쳐 $3 + 2 + 1 = 6$칸이에요." },
    { at: T.same, caption: "두 사건 모두 똑같이 나오는 36칸 중 6칸이라, 확률이 $\\frac{6}{36}$으로 같아요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const CELL = 28;
const PITCH = 31;
/** 판(가운데) — 줄 = 첫째 눈, 칸 = 둘째 눈 */
const BOARD_X = 240 - (6 * PITCH - (PITCH - CELL)) / 2;
const BOARD_Y = 70;
/** 쌓은 기둥 — 합 2~12 */
const COL_X = (s: number) => 40 + (s - 2) * 40;
const BASE_Y = 276;

type Cell = { a: number; b: number; s: number; k: number; from: [number, number]; to: [number, number] };
/** 36칸: 칸의 왼쪽 위 꼭짓점이 판 자리(from)에서 기둥 자리(to)로 간다. k = 기둥 안에서 아래부터 몇째 */
const CELLS: Cell[] = [];
for (let a = 1; a <= 6; a++)
  for (let b = 1; b <= 6; b++) {
    const s = a + b;
    const k = a - Math.max(1, s - 6);
    CELLS.push({
      a,
      b,
      s,
      k,
      from: [BOARD_X + (b - 1) * PITCH, BOARD_Y + (a - 1) * PITCH],
      to: [COL_X(s) - CELL / 2, BASE_Y - 3 - CELL - k * PITCH],
    });
  }
const heightOf = (s: number) => 6 - Math.abs(s - 7);
const colTop = (s: number) => BASE_Y - 3 - heightOf(s) * PITCH + (PITCH - CELL);

/** 합 s인 칸들이 옮겨 가는 정도(합 2부터 차례로) */
const moveOf = (t: number, s: number) => stagger(t, 3.5, 0.42, 0.95, s - 2);

const BLUE_FILL = mix(C.paper, C.function, 0.22);
const PINK_FILL = mix(C.paper, C.data, 0.22);

export default function H2ProbSumStacks({ t }: AnimProps) {
  const headers = 1 - seg(t, 3.3, 3.7);
  const base = seg(t, 3.5, 3.9);
  const blue = seg(t, 9.4, 9.9);
  const sevenLabel = seg(t, 9.7, 10.1) * (1 - seg(t, 16.7, 17.0));
  const twoGlow = pulse(t, 10.4, 1.0);
  const twoLabel = seg(t, 10.4, 10.8) * (1 - seg(t, 13.1, 13.4));
  const pink = seg(t, 13.2, 13.8);
  const brace = seg(t, 13.8, 14.3);
  const highLabel = seg(t, 14.2, 14.6) * (1 - seg(t, 16.7, 17.0));
  const frac = seg(t, 17.0, 17.5, ease.out);

  return (
    <g>
      {/* 판의 머리글: 첫째 눈(줄)·둘째 눈(칸) */}
      <Fade show={headers}>
        <Label x={BOARD_X + (6 * PITCH - 3) / 2} y={22} size={18} color={C.inkSoft}>
          둘째 눈
        </Label>
        {[1, 2, 3, 4, 5, 6].map((v) => (
          <g key={v}>
            <Label x={BOARD_X + (v - 1) * PITCH + CELL / 2} y={BOARD_Y - 16} size={18} color={C.inkSoft} weight="bold">
              {v}
            </Label>
            <Label x={BOARD_X - 16} y={BOARD_Y + (v - 1) * PITCH + CELL / 2} size={18} color={C.inkSoft} weight="bold">
              {v}
            </Label>
          </g>
        ))}
        <Label x={BOARD_X - 40} y={BOARD_Y + (6 * PITCH - 3) / 2} size={18} color={C.inkSoft} anchor="end">
          첫째 눈
        </Label>
      </Fade>

      {/* 기둥의 바닥 */}
      <Fade show={base}>
        <line x1={16} x2={464} y1={BASE_Y} y2={BASE_Y} strokeLinecap="round" style={{ stroke: C.inkFaint, strokeWidth: 2 }} />
      </Fade>

      {/* 36칸 */}
      {CELLS.map((c) => {
        const m = moveOf(t, c.s);
        const x = lerp(c.from[0], c.to[0], m);
        const y = lerp(c.from[1], c.to[1], m);
        const isA = c.s === 7;
        const isB = c.s >= 10;
        const on = isA ? blue : isB ? pink : 0;
        const tone = isA ? C.function : C.data;
        const glow = c.s === 2 ? twoGlow : 0;
        return (
          <g key={`${c.a}-${c.b}`}>
            <rect
              x={x}
              y={y}
              width={CELL}
              height={CELL}
              rx={5}
              style={{
                fill: on > 0 ? mix(C.surface, isA ? BLUE_FILL : PINK_FILL, on) : C.surface,
                stroke: glow > 0 ? mix(C.line, C.gold, glow) : on > 0 ? mix(C.line, tone, on) : C.line,
                strokeWidth: 1.5 + 2 * glow,
              }}
            />
            <Label x={x + CELL / 2} y={y + CELL / 2} size={18} color={on > 0 ? mix(C.inkSoft, tone, on) : C.inkSoft} weight={on > 0.5 ? "bold" : "medium"} halo={false}>
              {c.s}
            </Label>
          </g>
        );
      })}

      {/* 합 7: 6칸 · 합 2: 1칸 */}
      <Fade show={sevenLabel}>
        <Label x={COL_X(7)} y={colTop(7) - 18} size={20} color={C.function} weight="bold">
          6칸
        </Label>
      </Fade>
      <Fade show={twoLabel}>
        <Label x={COL_X(2)} y={colTop(2) - 18} size={20} color={C.inkSoft} weight="bold">
          1칸
        </Label>
      </Fade>

      {/* 합 10 이상: 3 + 2 + 1 */}
      <Fade show={brace}>
        <Brace from={[COL_X(12) + CELL / 2, colTop(10) - 12]} to={[COL_X(10) - CELL / 2, colTop(10) - 12]} depth={10} color={C.data} />
      </Fade>
      <Fade show={highLabel}>
        <MathLabel tex="3 + 2 + 1 = 6\text{칸}" x={COL_X(11)} y={colTop(10) - 50} size={20} color={C.data} />
      </Fade>

      {/* 둘 다 6/36 */}
      <Fade show={frac}>
        <MathLabel tex="\frac{6}{36}" x={COL_X(7)} y={colTop(7) - 30} size={24} color={C.function} />
        <MathLabel tex="\frac{6}{36}" x={COL_X(11)} y={colTop(10) - 52} size={24} color={C.data} />
      </Fade>
    </g>
  );
}
