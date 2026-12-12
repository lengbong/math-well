/**
 * 중2 확률 — 두 눈의 합 11가지는 똑같이 나오지 않는다(sum piles).
 * 주사위 A, B의 눈을 짝지은 표 36칸에 두 눈의 합을 적는다. 한 번 던지면 36칸 중 한 칸이 나오고,
 * 칸마다 나올 가능성은 같다.
 * 가로줄 a(주사위 A의 눈)를 오른쪽으로 a − 1칸씩 밀면 같은 합의 칸이 한 세로줄에 모인다(합 = a + b).
 * 빈 아래를 채우도록 떨어뜨리면 합마다 쌓인 높이가 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1칸 — 합은 11가지여도
 * 칸 수가 달라 똑같이 나오지 않는다. 합이 7일 확률은 6/36, 합이 2일 확률은 1/36.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, alpha, ease, labelWidth, lerp, mix, seg, stagger, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { grid: 0, throw: 3.5, pile: 7.5, count: 12.5, chance: 16, end: 20 };

export const meta: AnimMeta = {
  title: "주사위 두 개의 36칸을 합끼리 쌓으면 합이 7인 칸은 6칸, 합이 2인 칸은 1칸이에요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.grid, caption: "주사위 A, B의 눈을 짝지으면 36칸이에요. 칸마다 두 눈의 합을 적었어요." },
    { at: T.throw, caption: "한 번 던지면 36칸 중 한 칸이 나와요. 어느 칸이든 나올 가능성은 똑같아요." },
    { at: T.pile, caption: "같은 합끼리 한 줄로 모아 쌓아요. 합은 2부터 12까지 11가지예요." },
    { at: T.count, caption: "합이 7인 칸은 6칸이 쌓였고, 합이 2인 칸은 1칸뿐이에요." },
    { at: T.chance, caption: "합은 11가지라도 똑같이 나오지 않아요. 합이 7일 확률은 $\\frac{6}{36}$, 2일 확률은 $\\frac{1}{36}$이에요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const P = 30; // 칸 간격
const CELL = 27; // 칸 크기
const GRID_LEFT = 150; // 처음 표의 왼쪽
const TOP = 78; // 표의 위(바닥 = TOP + 6P = 258)
const BASE = TOP + 6 * P;
const PILE_LEFT = 75; // 합 2의 줄 왼쪽 — 합 s의 줄 가운데 = 240 + (s − 7)P
const RIGHT_X = 405;

const pileX = (s: number) => PILE_LEFT + (s - 2) * P + P / 2;

type Cell = { a: number; b: number; s: number };
const CELLS: Cell[] = [];
for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) CELLS.push({ a, b, s: a + b });

/** 한 번 던질 때마다 나온 칸 */
const THROWS = [
  { at: 3.7, a: 3, b: 4 },
  { at: 4.55, a: 6, b: 6 },
  { at: 5.4, a: 1, b: 2 },
  { at: 6.25, a: 5, b: 2 },
];

/** 강조할 두 합: 7(분홍), 2(파랑) */
const HILITE: Partial<Record<number, Color>> = { 7: C.data, 2: C.function };

export default function M2ProbabilitySumPiles({ t }: AnimProps) {
  // 1. 표
  const frame = seg(t, -0.6, -0.1);
  const sumsIn = (s: number) => stagger(t, 0.5, 0.2, 0.4, s - 2);
  const allCases = seg(t, 2.7, 3.1);
  // 3. 밀기 → 떨어뜨리기
  const headersOut = 1 - seg(t, 7.6, 8.0);
  const shear = (a: number) => stagger(t, 8.0, 0.12, 1.0, a - 1, ease.inOut);
  const pileTags = (s: number) => stagger(t, 9.5, 0.06, 0.35, s - 2);
  const fall = seg(t, 10.6, 11.4, ease.in);
  const elevenTag = seg(t, 11.7, 12.1) * (1 - seg(t, 16.0, 16.3));
  // 4. 높이
  const tint = seg(t, 12.7, 13.2);
  const countTags = seg(t, 13.4, 13.8);
  // 5. 확률
  const p7 = seg(t, 16.4, 16.8, ease.out);
  const p2 = seg(t, 17.0, 17.4, ease.out);

  const tagW = labelWidth("합이 7일 확률", 19);

  return (
    <g>
      {/* 머리: 주사위 B(가로), 주사위 A(세로) */}
      <Fade show={frame * headersOut}>
        <Label x={GRID_LEFT + 3 * P} y={30} size={19} color={C.inkSoft}>
          주사위 B
        </Label>
        <Label x={78} y={TOP + 3 * P} size={19} color={C.inkSoft}>
          주사위 A
        </Label>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <g key={n}>
            <Label x={GRID_LEFT + (n - 0.5) * P} y={TOP - 16} size={18} color={C.inkSoft}>
              {String(n)}
            </Label>
            <Label x={GRID_LEFT - 16} y={TOP + (n - 0.5) * P} size={18} color={C.inkSoft}>
              {String(n)}
            </Label>
          </g>
        ))}
      </Fade>

      {/* 36칸 */}
      {CELLS.map(({ a, b, s }) => {
        const gx = GRID_LEFT + (b - 0.5) * P;
        const gy = TOP + (a - 0.5) * P;
        const x = lerp(gx, pileX(s), shear(a));
        const y = gy + (s < 7 ? (7 - s) * P * fall : 0);
        const hue = HILITE[s];
        const fill = hue ? mix(C.surface, hue, 0.22 * tint) : C.surface;
        const stroke = hue ? mix(C.line, hue, tint) : C.line;
        return (
          <g key={`${a}${b}`} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
            <rect x={-CELL / 2} y={-CELL / 2} width={CELL} height={CELL} rx={4} style={{ fill, stroke, strokeWidth: hue ? 1.5 + tint : 1.5 }} />
            <Label x={0} y={1} size={18} color={hue && tint > 0.5 ? hue : C.ink} opacity={sumsIn(s)}>
              {String(s)}
            </Label>
          </g>
        );
      })}

      {/* 2. 던질 때마다 한 칸 */}
      {THROWS.map(({ at, a, b }, h) => {
        // 마지막으로 나온 칸은 표를 밀기 직전까지 남겨 둔다
        const off = h === THROWS.length - 1 ? 1 - headersOut : seg(t, at + 0.7, at + 0.85);
        const on = seg(t, at, at + 0.15) * (1 - off);
        if (on <= 0.01) return null;
        return (
          <g key={at} opacity={on}>
            <rect
              x={GRID_LEFT + (b - 1) * P - 1.5}
              y={TOP + (a - 1) * P - 1.5}
              width={CELL + 3}
              height={CELL + 3}
              rx={6}
              style={{ fill: "none", stroke: C.brand, strokeWidth: 3 }}
            />
            <Label x={RIGHT_X} y={160} size={19} color={C.inkSoft}>
              나온 칸
            </Label>
            <Label x={RIGHT_X} y={192} size={22} weight="bold" color={C.brand}>
              {`(${a}, ${b})`}
            </Label>
          </g>
        );
      })}

      {/* 모든 경우의 수 */}
      <Fade show={allCases}>
        <MathLabel tex="6 \times 6 = 36" x={RIGHT_X} y={44} size={24} />
        <Label x={RIGHT_X} y={78} size={19} color={C.inkSoft}>
          모든 경우의 수
        </Label>
      </Fade>

      {/* 합 눈금 */}
      <Label x={48} y={BASE + 20} size={18} color={C.inkSoft} opacity={pileTags(2)}>
        합
      </Label>
      {Array.from({ length: 11 }, (_, i) => i + 2).map((s) => (
        <Label key={s} x={pileX(s)} y={BASE + 20} size={18} weight={HILITE[s] ? "bold" : "medium"} color={HILITE[s] ? mix(C.inkSoft, HILITE[s], tint) : C.inkSoft} opacity={pileTags(s)}>
          {String(s)}
        </Label>
      ))}
      <Fade show={elevenTag}>
        <Label x={80} y={44} size={19} weight="bold" color={C.ink}>
          합은 11가지
        </Label>
      </Fade>

      {/* 4. 쌓인 칸 수 */}
      <Fade show={countTags}>
        <Label x={pileX(7)} y={TOP - 16} size={19} weight="bold" color={C.data}>
          6칸
        </Label>
        <Label x={pileX(2)} y={BASE - P - 16} size={19} weight="bold" color={C.function}>
          1칸
        </Label>
      </Fade>

      {/* 5. 확률 */}
      <Fade show={p7}>
        <Label x={10} y={40} size={19} anchor="start" weight="bold" color={C.data}>
          합이 7일 확률
        </Label>
        <MathLabel tex="\frac{6}{36}" x={10 + tagW + 22} y={40} size={24} color={C.data} />
      </Fade>
      <Fade show={p2}>
        <Label x={10} y={102} size={19} anchor="start" weight="bold" color={C.function}>
          합이 2일 확률
        </Label>
        <MathLabel tex="\frac{1}{36}" x={10 + tagW + 22} y={102} size={24} color={C.function} />
      </Fade>
      {/* 바닥선 */}
      <line x1={PILE_LEFT - 6} x2={PILE_LEFT + 11 * P + 6} y1={BASE + 2} y2={BASE + 2} style={{ stroke: alpha(C.inkFaint, 0.8 * pileTags(2)), strokeWidth: 2 }} />
    </g>
  );
}
