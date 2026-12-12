/**
 * 고1 합의 법칙과 곱의 법칙 — '또는'은 한 줄, '그리고'는 표(and-table).
 * 김밥 4가지(분홍)와 라면 3가지(파랑). 하나만 고르면 두 무리를 한 줄로 이어 붙여 4 + 3 = 7칸.
 * 하나씩 고르면 김밥은 왼쪽 세로줄, 라면은 위쪽 가로줄로 가고, 김밥 하나마다 라면 3가지가 짝지어
 * 한 줄에 3칸씩 4줄 — 표의 칸은 3 + 3 + 3 + 3 = 4 × 3 = 12.
 * 색은 레슨 위젯(SumProductMenuBoard)과 같다: 첫째 무리 분홍(data), 둘째 무리 파랑(function).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, MathLabel, Panel, labelWidth, lerp, pulse, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { line: 0, pair: 4, each: 8.5, sum: 12.5, end: 16 };

export const meta: AnimMeta = {
  title: "김밥 4가지와 라면 3가지를 하나만 고르면 한 줄에 7칸, 하나씩 짝지으면 4줄 × 3칸인 표에 12칸",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.line, caption: "하나만 고르면 김밥 4칸과 라면 3칸을 한 줄로 이어 붙여요. $4 + 3 = 7$가지예요." },
    { at: T.pair, caption: "하나씩 고르면 짝을 지어요. 참치 김밥 하나에 라면 3가지가 짝지어져요." },
    { at: T.each, caption: "김밥 각각에 대하여 라면은 똑같이 3가지씩 짝지어져요." },
    { at: T.sum, caption: "줄마다 3칸씩 4줄이라 $4 \\times 3 = 12$가지예요. 한 줄로 이은 7가지와 달라요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const KIMBAP = ["참치", "치즈", "야채", "소고기"];
const RAMEN = ["매운", "순한", "짜장"];

const CHIP_H = 32;
const FONT = 18;
/** 칩 너비: 글자 너비 + 여백(적어도 54) */
const chipW = (text: string) => Math.max(54, Math.round(labelWidth(text, FONT) + 16));

/** 한 줄: 7칸을 6만큼 띄워 가운데에 */
const LINE_Y = 132;
const LINE_GAP = 6;
const LINE_WIDTHS = [...KIMBAP, ...RAMEN].map(chipW);
const LINE_LEFT = (480 - (LINE_WIDTHS.reduce((a, b) => a + b, 0) + LINE_GAP * (LINE_WIDTHS.length - 1))) / 2;
const LINE_X = LINE_WIDTHS.map((w, k) => LINE_LEFT + LINE_WIDTHS.slice(0, k).reduce((a, b) => a + b + LINE_GAP, 0) + w / 2);
const lineX = (k: number) => LINE_X[k];
const lineL = (k: number) => LINE_X[k] - LINE_WIDTHS[k] / 2;
const lineR = (k: number) => LINE_X[k] + LINE_WIDTHS[k] / 2;
/** 처음 그림: 김밥 줄(위)과 라면 줄(아래) */
const START_KIMBAP_Y = 84;
const START_RAMEN_Y = 182;

/** 표: 김밥은 왼쪽 세로줄, 라면은 위쪽 가로줄 */
const ROW_X = 46;
const HEAD_Y = 52;
const ROW_Y = [96, 136, 176, 216];
const CELL_W = 108;
const CELL_H = 32;
const CELL_X = [146, 258, 370];
const TALLY_X = 446;

/** 짝 칸 안의 두 낱말(분홍 + 파랑)의 가운데 x — 두 낱말을 칸 가운데에 나란히 */
const PAIR_GAP = 6;
const pairX = (i: number, j: number): [number, number] => {
  const wp = labelWidth(KIMBAP[i], FONT);
  const wb = labelWidth(RAMEN[j], FONT);
  const left = CELL_X[j] - (wp + PAIR_GAP + wb) / 2;
  return [left + wp / 2, left + wp + PAIR_GAP + wb / 2];
};

/** 칸 (i, j)가 채워지는 정도: 참치 줄은 한 칸씩 천천히, 나머지 줄은 줄마다 한꺼번에 */
const fillAt = (t: number, i: number, j: number) =>
  i === 0 ? stagger(t, 6.0, 0.5, 0.6, j) : stagger(t, 8.8 + 0.8 * (i - 1), 0.08, 0.6, j);
/** 줄 끝의 칸 수(3)가 나타나는 정도 */
const tallyAt = (t: number, i: number) => (i === 0 ? seg(t, 7.7, 8.0) : seg(t, 9.5 + 0.8 * (i - 1), 9.8 + 0.8 * (i - 1)));

function Chip({ at, text, tone, glow = 0 }: { at: Pt; text: string; tone: "data" | "function"; glow?: number }) {
  const line = tone === "data" ? C.data : C.function;
  const soft = tone === "data" ? C.dataSoft : C.functionSoft;
  const w = chipW(text);
  return (
    <g>
      <rect
        x={at[0] - w / 2}
        y={at[1] - CHIP_H / 2}
        width={w}
        height={CHIP_H}
        rx={8}
        style={{ fill: soft, stroke: line, strokeWidth: 2 + 1.5 * glow }}
      />
      <Label x={at[0]} y={at[1]} size={FONT} color={line} weight="bold" halo={false}>
        {text}
      </Label>
    </g>
  );
}

export default function H1MenuLineToTable({ t }: AnimProps) {
  // 1. 두 줄 → 한 줄
  const groupNames = 1 - seg(t, 0.3, 0.6);
  const join = seg(t, 0.6, 1.8);
  const lineBraces = seg(t, 2.0, 2.5) * (1 - seg(t, 4.1, 4.4));
  // 2. 한 줄 → 표의 머리(김밥 세로줄, 라면 가로줄)
  const toTable = seg(t, 4.5, 5.5);
  // 4. 식
  const sumPanel = seg(t, 12.8, 13.3);

  // 칩 자리
  const kimbapAt = (i: number): Pt => {
    const y0 = lerp(START_KIMBAP_Y, LINE_Y, join);
    return [lerp(lineX(i), ROW_X, toTable), lerp(y0, ROW_Y[i], toTable)];
  };
  const ramenAt = (j: number): Pt => {
    const x0 = lerp(lineX(j), lineX(4 + j), join);
    const y0 = lerp(START_RAMEN_Y, LINE_Y, join);
    return [lerp(x0, CELL_X[j], toTable), lerp(y0, HEAD_Y, toTable)];
  };

  // 지금 채우고 있는 줄의 김밥 칩을 살짝 강조
  const rowGlow = (i: number) => (i === 0 ? pulse(t, 6.0, 1.6) : pulse(t, 8.8 + 0.8 * (i - 1), 0.8));

  return (
    <g>
      {/* 처음: 무리 이름 */}
      <Fade show={groupNames}>
        <Label x={lineR(3) + 14} y={START_KIMBAP_Y} size={20} anchor="start" color={C.data} weight="bold">
          김밥 4가지
        </Label>
        <Label x={lineR(2) + 14} y={START_RAMEN_Y} size={20} anchor="start" color={C.function} weight="bold">
          라면 3가지
        </Label>
      </Fade>

      {/* 한 줄의 묶음 표시 */}
      <Fade show={lineBraces}>
        <Brace from={[lineR(3), LINE_Y - 24]} to={[lineL(0), LINE_Y - 24]} label="김밥 4" labelColor={C.data} labelSize={18} />
        <Brace from={[lineR(6), LINE_Y - 24]} to={[lineL(4), LINE_Y - 24]} label="라면 3" labelColor={C.function} labelSize={18} />
        <Brace from={[lineL(0), LINE_Y + 24]} to={[lineR(6), LINE_Y + 24]} tex="4 + 3 = 7" labelSize={24} labelColor={C.ink} depth={14} />
      </Fade>

      {/* 표의 칸 */}
      {ROW_Y.map((y, i) =>
        CELL_X.map((cx, j) => {
          const f = fillAt(t, i, j);
          if (f <= 0) return null;
          const [px, bx] = pairX(i, j);
          const k = kimbapAt(i);
          const r = ramenAt(j);
          return (
            <g key={`${i}-${j}`}>
              <rect
                x={cx - CELL_W / 2}
                y={y - CELL_H / 2}
                width={CELL_W}
                height={CELL_H}
                rx={6}
                opacity={seg(f, 0.5, 1)}
                style={{ fill: C.surface, stroke: C.line, strokeWidth: 1.5 }}
              />
              {/* 분홍 낱말은 왼쪽 김밥에서, 파랑 낱말은 위쪽 라면에서 날아와 짝이 된다 */}
              <Label x={lerp(k[0], px, f)} y={lerp(k[1], y, f)} size={FONT} color={C.data} weight="bold" opacity={seg(f, 0, 0.2)}>
                {KIMBAP[i]}
              </Label>
              <Label x={lerp(r[0], bx, f)} y={lerp(r[1], y, f)} size={FONT} color={C.function} weight="bold" opacity={seg(f, 0, 0.2)}>
                {RAMEN[j]}
              </Label>
            </g>
          );
        }),
      )}

      {/* 머리 칩 */}
      {KIMBAP.map((name, i) => (
        <Chip key={name} at={kimbapAt(i)} text={name} tone="data" glow={rowGlow(i)} />
      ))}
      {RAMEN.map((name, j) => (
        <Chip key={name} at={ramenAt(j)} text={name} tone="function" />
      ))}

      {/* 줄마다 3칸 */}
      {ROW_Y.map((y, i) => (
        <Fade key={i} show={tallyAt(t, i)}>
          <Label x={TALLY_X} y={y} size={20} color={C.inkSoft} weight="bold">
            3칸
          </Label>
        </Fade>
      ))}

      {/* 3 + 3 + 3 + 3 = 4 × 3 = 12 */}
      <Fade show={sumPanel}>
        <Panel x={84} y={244} w={312} h={44} />
        <MathLabel tex="3 + 3 + 3 + 3 = 4 \times 3 = 12" x={240} y={266} size={24} />
      </Fade>
    </g>
  );
}
