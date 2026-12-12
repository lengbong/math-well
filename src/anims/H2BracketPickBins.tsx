/**
 * 고2 이항정리 — 계수는 조합의 수(coef-is-comb).
 * (a+b)⁴의 괄호 4개에서 a나 b를 하나씩 고르는 16가지를, 곱한 결과(b를 고른 횟수)가 같은 것끼리 모으면 1, 4, 6, 4, 1개.
 * a²b²이 되는 6개는 "괄호 4개 중 a를 고를 괄호 2개 정하기" = ₄C₂. 그래서 계수는 ₄C₀, …, ₄C₄.
 * 색은 레슨 위젯(H2ProbBracketPicker)과 같다: a 파랑(function), b 주황(number). 지금 볼 묶음은 진한 테두리 —
 * 금색은 b의 주황과 같은 색이라 강조에 쓰지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, lerp, mix, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { picks: 0, sort: 4.5, pick2: 9, all: 13, end: 17 };

export const meta: AnimMeta = {
  title: "(a+b)⁴의 고르기 16가지를 같은 항끼리 모으면 1, 4, 6, 4, 1개 — 계수는 ₄C₀부터 ₄C₄",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.picks, caption: "괄호 4개에서 $a$나 $b$를 하나씩 고르면 $2^4 = 16$가지예요." },
    { at: T.sort, caption: "곱한 결과가 같은 고르기끼리 모아요. $b$를 몇 번 골랐는지로 나뉘어요." },
    { at: T.pick2, caption: "$a^2b^2$이 되는 6개는 괄호 4개 중 $a$를 고를 2개를 정한 것이에요." },
    { at: T.all, caption: "같은 항의 개수가 계수예요. ${}_{4}\\mathrm{C}_{0}$부터 ${}_{4}\\mathrm{C}_{4}$까지 1, 4, 6, 4, 1이에요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

/** 고르기 16개: 괄호마다 0이면 a, 1이면 b */
const PICKS = Array.from({ length: 16 }, (_, i) => [3, 2, 1, 0].map((bit) => (i >> bit) & 1));
const bCount = (p: number[]) => p.reduce((s, x) => s + x, 0);
/** 같은 항 안에서의 차례(아래부터 쌓는다) */
const binIndex = PICKS.map((p, i) => PICKS.slice(0, i).filter((q) => bCount(q) === bCount(p)).length);

const GRID_X = [144, 208, 272, 336];
const GRID_Y = [72, 104, 136, 168];
const BIN_X = [60, 150, 240, 330, 420];
const BIN_BOTTOM = 214;
const BIN_PITCH = 30;
const TOP_Y = 26;
const TOTAL_Y = 214;
const TERM_Y = 248;
const COUNT_Y = 280;
const CHIP_W = 56;
const CHIP_H = 26;
const LETTER_DX = [-18, -6, 6, 18];

const TERMS = ["a^{4}", "a^{3}b", "a^{2}b^{2}", "ab^{3}", "b^{4}"];
const COEF = [1, 4, 6, 4, 1];

/* ───── 시간 ───── */

const showAt = (i: number) => 0.4 + 0.15 * i;
const moveAt = (k: number) => 5.0 + 0.3 * k;

export default function H2BracketPickBins({ t }: AnimProps) {
  const total = seg(t, 3.1, 3.5) * (1 - seg(t, 4.6, 4.9));
  const terms = seg(t, 7.3, 7.7);
  const counts = seg(t, 7.8, 8.2);
  const focus = seg(t, 9.2, 9.6) * (1 - seg(t, 13.1, 13.4));
  const aMark = seg(t, 9.6, 10.2) * (1 - seg(t, 13.1, 13.4));
  const topPick = seg(t, 10.3, 10.7) * (1 - seg(t, 13.1, 13.4));
  const topFull = seg(t, 14.5, 14.9);

  return (
    <g>
      {/* 맨 위: 괄호 4개 → (a²b² 고르기) → 전개식 */}
      <Fade show={1 - Math.max(topPick, topFull)}>
        <MathLabel tex="(a+b)(a+b)(a+b)(a+b)" x={240} y={TOP_Y} size={24} />
      </Fade>
      <Fade show={topPick}>
        <MathLabel tex="\text{괄호 4개 중 } a \text{를 고를 2개: } {}_{4}\mathrm{C}_{2} = 6" x={240} y={TOP_Y} size={22} />
      </Fade>
      <Fade show={topFull}>
        <MathLabel tex="(a+b)^{4} = a^{4} + 4a^{3}b + 6a^{2}b^{2} + 4ab^{3} + b^{4}" x={240} y={TOP_Y} size={22} />
      </Fade>

      {/* 고르기 16개: 처음에는 4 × 4로 늘어놓고, 곱한 결과가 같은 것끼리 쌓는다 */}
      {PICKS.map((p, i) => {
        const k = bCount(p);
        const appear = seg(t, showAt(i), showAt(i) + 0.3);
        if (appear <= 0) return null;
        const move = seg(t, moveAt(k), moveAt(k) + 1.0);
        const x = lerp(GRID_X[i % 4], BIN_X[k], move);
        const y = lerp(GRID_Y[Math.floor(i / 4)], BIN_BOTTOM - BIN_PITCH * binIndex[i], move);
        const inFocus = k === 2;
        const dim = inFocus ? 1 : 1 - 0.65 * focus;
        return (
          <g key={i} opacity={appear * dim}>
            <rect
              x={x - CHIP_W / 2}
              y={y - CHIP_H / 2}
              width={CHIP_W}
              height={CHIP_H}
              rx={6}
              style={{ fill: C.surface, stroke: inFocus ? mix(C.inkSoft, C.ink, focus) : C.inkSoft, strokeWidth: inFocus ? 1.5 + 1.5 * focus : 1.5 }}
            />
            {p.map((bit, j) =>
              bit === 0 && inFocus && aMark > 0 ? (
                <rect key={`m${j}`} x={x + LETTER_DX[j] - 6} y={y - 10} width={12} height={20} rx={3} opacity={aMark} style={{ fill: C.functionSoft }} />
              ) : null,
            )}
            {p.map((bit, j) => (
              <MathLabel key={j} tex={bit ? "b" : "a"} x={x + LETTER_DX[j]} y={y} size={20} color={bit ? C.number : C.function} halo={false} />
            ))}
          </g>
        );
      })}

      <Fade show={total}>
        <MathLabel tex="\text{괄호마다 2가지씩: } 2^{4} = 16" x={240} y={TOTAL_Y} size={22} />
      </Fade>

      {/* 같은 항과 그 개수 → 조합의 수 */}
      {TERMS.map((tex, k) => {
        const toC = seg(t, 13.5 + 0.1 * k, 13.9 + 0.1 * k);
        return (
          <g key={tex}>
            <Fade show={terms}>
              <MathLabel tex={tex} x={BIN_X[k]} y={TERM_Y} size={22} />
            </Fade>
            <Fade show={counts * (1 - toC)}>
              <Label x={BIN_X[k]} y={COUNT_Y} size={18} color={k === 2 ? mix(C.inkSoft, C.ink, focus) : C.inkSoft} weight="bold">
                {`${COEF[k]}개`}
              </Label>
            </Fade>
            <Fade show={toC}>
              <MathLabel tex={`{}_{4}\\mathrm{C}_{${k}} = ${COEF[k]}`} x={BIN_X[k]} y={COUNT_Y} size={20} />
            </Fade>
          </g>
        );
      })}
    </g>
  );
}
