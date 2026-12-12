/**
 * 고2 중복순열 — 칸마다 가짓수가 줄지 않아요(dial-all).
 * 숫자 1, 2, 3이 새겨진 두 칸 자물쇠. 첫째 칸(분홍)을 무엇으로 두든 둘째 칸(파랑) 다이얼에는 1, 2, 3이 그대로 있어서
 * 오른쪽 판의 줄마다 3칸씩 채워진다 → 3 × 3 = 9. 같은 숫자를 못 쓰는 순열이라면 11, 22, 33이 빠져 3 × 2 = 6.
 * 색은 레슨 위젯(H2ProbDialLock)과 같다: 첫째 칸 분홍(data), 둘째 칸 파랑(function), 지금 맞춘 숫자는 금색 테두리.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, MathLabel, mix, seg, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, rest: 4, perm: 8, keep: 12, end: 15.5 };

export const meta: AnimMeta = {
  title: "두 칸 자물쇠는 첫째 칸을 무엇으로 두든 둘째 칸이 3가지 그대로라 3 × 3 = 9가지",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.one, caption: "첫째 칸을 1로 두면 둘째 칸 다이얼에는 1, 2, 3이 모두 남아 있어요." },
    { at: T.rest, caption: "첫째 칸이 2일 때도, 3일 때도 둘째 칸은 똑같이 3가지예요." },
    { at: T.perm, caption: "같은 숫자를 못 쓰는 순열이라면 11, 22, 33이 빠져 $3 \\times 2 = 6$가지예요." },
    { at: T.keep, caption: "자물쇠는 같은 숫자를 다시 써도 돼요. 칸마다 3가지 그대로라 $3 \\times 3 = 9$가지예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const DIGITS = ["1", "2", "3"];
const DIAL_X = [56, 142];
const DIAL_Y = [104, 148, 192];
const DIAL_W = 50;
const DIAL_H = 40;
const HEAD_Y = 52;
const COUNT_Y = 240;

const BOARD_X = [282, 352, 422];
const BOARD_Y = [104, 148, 192];
const CELL_W = 62;
const CELL_H = 38;
const ROW_HEAD_X = 236;
const FORMULA_Y = 272;
const BOARD_MID = BOARD_X[1];

const DIAL_COLORS: [Color, Color][] = [
  [C.data, C.dataSoft],
  [C.function, C.functionSoft],
];

/* ───── 시간 ───── */

/** 첫째 칸이 가리키는 숫자: 0~4초 1, 4.3초부터 2, 6.0초부터 3 */
const firstAt = (t: number) => (t < 4.3 ? 0 : t < 6.0 ? 1 : 2);
/** 판의 칸(row, col)이 채워지는 때 */
const CELL_AT = [
  [1.2, 2.0, 2.8],
  [4.7, 5.1, 5.5],
  [6.4, 6.8, 7.2],
];
/** 순열 장면(8.2~12.4초)에는 자물쇠가 아무 숫자도 가리키지 않는다 — 판의 지운 칸(33 등)과 엇갈리지 않게 */
const idle = (t: number) => t >= 8.2 && t < 12.4;
/** 둘째 칸이 가리키는 숫자: 판의 칸이 채워지는 차례를 따른다 */
function secondAt(t: number) {
  const row = firstAt(t);
  const times = CELL_AT[row];
  let k = 0;
  for (let c = 0; c < 3; c++) if (t >= times[c] - 0.25) k = c;
  return k;
}

function Dial({ k, t, show }: { k: number; t: number; show: number }) {
  const [line, soft] = DIAL_COLORS[k];
  const pick = idle(t) ? -1 : k === 0 ? firstAt(t) : secondAt(t);
  return (
    <g opacity={show}>
      <rect
        x={DIAL_X[k] - DIAL_W / 2 - 6}
        y={DIAL_Y[0] - DIAL_H / 2 - 6}
        width={DIAL_W + 12}
        height={DIAL_Y[2] - DIAL_Y[0] + DIAL_H + 12}
        rx={12}
        style={{ fill: C.sunken, stroke: line, strokeWidth: 2 }}
      />
      {DIGITS.map((d, i) => {
        const on = i === pick;
        return (
          <g key={d}>
            <rect
              x={DIAL_X[k] - DIAL_W / 2}
              y={DIAL_Y[i] - DIAL_H / 2}
              width={DIAL_W}
              height={DIAL_H}
              rx={8}
              style={{ fill: on ? soft : C.surface, stroke: on ? C.gold : C.line, strokeWidth: on ? 3 : 1.5 }}
            />
            <Label x={DIAL_X[k]} y={DIAL_Y[i]} size={22} color={line} weight="bold" halo={false}>
              {d}
            </Label>
          </g>
        );
      })}
    </g>
  );
}

export default function H2DialNoShrink({ t }: AnimProps) {
  const countSecond = seg(t, 3.2, 3.6);
  const countFirst = seg(t, 7.3, 7.7);
  const cross = seg(t, 8.4, 9.4) * (1 - seg(t, 12.3, 12.7));
  // 순열 장면에서는 자물쇠의 '3가지'를 흐리게 — 그 장면의 식은 순열의 것이다
  const lockDim = 1 - 0.75 * seg(t, 8.3, 8.7) * (1 - seg(t, 12.3, 12.7));
  const permFormula = seg(t, 9.6, 10.0) * (1 - seg(t, 12.3, 12.7));
  const keepFormula = seg(t, 12.8, 13.2);

  return (
    <g>
      {/* 다이얼 두 칸 */}
      {["첫째 칸", "둘째 칸"].map((h, k) => (
        <Label key={h} x={DIAL_X[k]} y={HEAD_Y} size={18} color={DIAL_COLORS[k][0]} weight="bold">
          {h}
        </Label>
      ))}
      <Dial k={0} t={t} show={1} />
      <Dial k={1} t={t} show={1} />
      <Fade show={countFirst * lockDim}>
        <Label x={DIAL_X[0]} y={COUNT_Y} size={20} color={C.data} weight="bold">
          3가지
        </Label>
      </Fade>
      <Fade show={countSecond * lockDim}>
        <Label x={DIAL_X[1]} y={COUNT_Y} size={20} color={C.function} weight="bold">
          3가지
        </Label>
      </Fade>

      {/* 번호 판: 줄은 첫째 칸(분홍), 열은 둘째 칸(파랑) */}
      {DIGITS.map((d, c) => (
        <Label key={`c${d}`} x={BOARD_X[c]} y={HEAD_Y} size={20} color={C.function} weight="bold">
          {d}
        </Label>
      ))}
      {DIGITS.map((d, r) => (
        <Label key={`r${d}`} x={ROW_HEAD_X} y={BOARD_Y[r]} size={20} color={C.data} weight="bold">
          {d}
        </Label>
      ))}
      {DIGITS.map((_, r) =>
        DIGITS.map((__, c) => {
          const fill = seg(t, CELL_AT[r][c], CELL_AT[r][c] + 0.3);
          const diag = r === c ? cross : 0;
          const x0 = BOARD_X[c] - CELL_W / 2;
          const y0 = BOARD_Y[r] - CELL_H / 2;
          return (
            <g key={`${r}${c}`}>
              <rect
                x={x0}
                y={y0}
                width={CELL_W}
                height={CELL_H}
                rx={7}
                style={{ fill: mix(C.paper, C.surface, fill), stroke: mix(C.line, C.inkSoft, fill * (1 - diag)), strokeWidth: 1.5 }}
              />
              <g opacity={fill * (1 - 0.65 * diag)}>
                <MathLabel tex={`\\textcolor{data}{${DIGITS[r]}}\\textcolor{function}{${DIGITS[c]}}`} x={BOARD_X[c]} y={BOARD_Y[r]} size={24} />
              </g>
              {diag > 0 && <Line from={[x0 + 6, y0 + CELL_H - 6]} to={[x0 + CELL_W - 6, y0 + 6]} color={C.inkSoft} width={2.5} progress={diag} />}
            </g>
          );
        }),
      )}

      {/* 식 */}
      <Fade show={permFormula}>
        <MathLabel tex="\text{순열: } 3 \times 2 = 6" x={BOARD_MID} y={FORMULA_Y} size={24} color={C.inkSoft} />
      </Fade>
      <Fade show={keepFormula}>
        <MathLabel tex="\textcolor{data}{3} \times \textcolor{function}{3} = 3^{2} = 9" x={BOARD_MID} y={FORMULA_Y} size={26} />
      </Fade>
    </g>
  );
}
