/**
 * 초6 기초 다지기 약분과 통분 — 통분은 두 막대를 같은 크기 조각으로 다시 자르는 일이다(common-denominator).
 * 도입의 초콜릿: 하린이는 3조각 중 2조각(주황), 도윤이는 4조각 중 3조각(파랑)을 먹었다. 칠한 부분 = 먹은 만큼.
 * 하린이 막대의 조각을 하나하나 4개로, 도윤이 막대의 조각을 하나하나 3개로 자르면 둘 다 12조각이 되고
 * 자른 선이 위아래로 딱 맞는다(초록 점선). 칠한 조각 8과 9를 견주면 도윤이가 한 조각 더 먹었다(그 조각을 검은 테두리로 —
 * 금색은 하린이의 주황과 같은 색이라 도윤이 막대에 칠하면 하린이 조각처럼 보인다).
 * 마지막 장면: 위는 4조각씩 3묶음, 아래는 3조각씩 4묶음 — 12는 3과 4의 공배수다.
 * 길이는 실제 비율이다: 막대 264 = 12 × 22, 처음 조각 88(3조각)·66(4조각). 칠한 길이 176 = 264 × 2/3, 198 = 264 × 3/4.
 * 처음 자른 선은 굵게, 새로 자른 선은 가늘게 그려 묶음이 보이게 한다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, Brace, C, Fade, Label, MathLabel, measureTex, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, top: 2.6, bottom: 5.8, same: 9.0, why: 12.4, end: 16 };

export const meta: AnimMeta = {
  title: "두 초콜릿 막대의 조각을 하나하나 똑같이 잘라 12조각으로 맞추면 자른 선이 딱 맞고, 칠한 조각 수로 바로 견줄 수 있어요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "하린이는 $\\frac{2}{3}$, 도윤이는 $\\frac{3}{4}$을 먹었어요. 조각 크기가 서로 달라요." },
    { at: T.top, caption: "하린이 막대의 조각을 하나하나 4개로 자르면 12조각 중 8조각이에요." },
    { at: T.bottom, caption: "도윤이 막대는 조각마다 3개로 자르면 12조각 중 9조각이에요." },
    { at: T.same, caption: "자른 선이 위아래로 딱 맞아요. 8조각과 9조각, 도윤이가 한 조각 더 먹었어요." },
    { at: T.why, caption: "4조각씩 3묶음, 3조각씩 4묶음. 3과 4의 공배수 12로 조각 수를 맞추는 게 통분이에요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const BX = 80; // 막대 왼쪽 끝
const BW = 264; // 막대 길이 = 12조각 × 22
const SLICE = BW / 12;
const BH = 44;

interface Bar {
  y: number;
  name: string;
  num: number;
  den: number;
  /** 처음 조각 하나를 몇 개로 자르나(12 ÷ 분모) */
  split: number;
  fill: string;
  soft: string;
  /** 같은 분수(12조각) */
  tex: string;
  /** 자르는 때 */
  cut: number;
  gap: number;
}

const TOP: Bar = { y: 56, name: "하린", num: 2, den: 3, split: 4, fill: C.number, soft: C.numberSoft, tex: "\\frac{8}{12}", cut: 2.8, gap: 0.3 };
const BOT: Bar = { y: 140, name: "도윤", num: 3, den: 4, split: 3, fill: C.function, soft: C.functionSoft, tex: "\\frac{9}{12}", cut: 6.0, gap: 0.25 };
const CUT_DUR = 0.6;

/** 오른쪽 분수: 처음 분수 다음에 "= 12조각 분수" */
const FRAC_X = BX + BW + 18;
const FRAC_SIZE = 24;
const eqX = (b: Bar) => FRAC_X + measureTex(`\\frac{${b.num}}{${b.den}}`, FRAC_SIZE).width + 6;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** 막대 하나: 바탕·칠한 부분·처음 자른 선(굵게)·새로 자른 선(가늘게, 위에서 아래로 그어진다)·테두리 */
function ChocolateBar({ b, t }: { b: Bar; t: number }) {
  const piece = BW / b.den;
  const painted = (BW * b.num) / b.den;
  return (
    <g>
      <rect x={BX} y={b.y} width={BW} height={BH} rx={4} style={{ fill: b.soft }} />
      <rect x={BX} y={b.y} width={painted} height={BH} rx={4} style={{ fill: b.fill }} />
      {range(b.den).map((i) =>
        range(b.split - 1).map((j) => {
          const p = stagger(t, b.cut, b.gap, CUT_DUR, i);
          if (p <= 0.001) return null;
          const x = BX + piece * i + SLICE * (j + 1);
          return <line key={`${i}-${j}`} x1={x} x2={x} y1={b.y} y2={r2(b.y + BH * p)} strokeLinecap="butt" style={{ stroke: C.surface, strokeWidth: 1.6 }} />;
        }),
      )}
      {range(b.den - 1).map((i) => {
        const x = BX + piece * (i + 1);
        return <line key={`p${i}`} x1={r2(x)} x2={r2(x)} y1={b.y} y2={b.y + BH} strokeLinecap="butt" style={{ stroke: C.surface, strokeWidth: 3.5 }} />;
      })}
      <rect x={BX} y={b.y} width={BW} height={BH} rx={4} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 1.5 }} />
      <Label x={BX - 36} y={b.y + BH / 2} size={20} weight="bold">
        {b.name}
      </Label>
      <MathLabel tex={`\\frac{${b.num}}{${b.den}}`} x={FRAC_X} y={b.y + BH / 2} size={FRAC_SIZE} anchor="start" />
      <Appear p={seg(t, b.cut + b.gap * (b.den - 1) + CUT_DUR + 0.1, b.cut + b.gap * (b.den - 1) + CUT_DUR + 0.5)} dx={-8} dy={0}>
        <MathLabel tex={`= ${b.tex}`} x={eqX(b)} y={b.y + BH / 2} size={FRAC_SIZE} anchor="start" />
      </Appear>
    </g>
  );
}

/** 9번째 조각(도윤이만 칠한 조각) */
const EXTRA_X = BX + SLICE * 8;

export default function E6CommonCuts({ t }: AnimProps) {
  const guides = seg(t, 9.2, 9.8);
  const extra = seg(t, 10.0, 10.4);
  const compare = seg(t, 10.5, 10.9);
  const gapTop = TOP.y + BH;
  const gapBottom = BOT.y;
  return (
    <g>
      <ChocolateBar b={TOP} t={t} />
      <ChocolateBar b={BOT} t={t} />

      {/* 자른 선이 위아래로 딱 맞는다 */}
      {guides > 0.001 &&
        range(11).map((k) => {
          const x = BX + SLICE * (k + 1);
          return (
            <line
              key={`g${k}`}
              x1={x}
              x2={x}
              y1={gapTop + 3}
              y2={r2(gapTop + 3 + (gapBottom - gapTop - 6) * guides)}
              strokeDasharray="4 3"
              style={{ stroke: C.good, strokeWidth: 1.8 }}
            />
          );
        })}

      {/* 한 조각 차이: 아래는 칠했고(파랑 그대로) 위는 비었다 — 테두리만 둘러 가리킨다 */}
      <Fade show={extra}>
        <rect x={EXTRA_X + 1} y={TOP.y + 2} width={SLICE - 2} height={BH - 4} strokeDasharray="4 3" style={{ fill: "none", stroke: C.ink, strokeWidth: 2.5 }} />
        <rect x={EXTRA_X + 1.5} y={BOT.y + 1.5} width={SLICE - 3} height={BH - 3} style={{ fill: "none", stroke: C.ink, strokeWidth: 3 }} />
      </Fade>

      {/* 위는 4조각씩 3묶음, 아래는 3조각씩 4묶음 */}
      {range(3).map((i) => {
        const x1 = BX + 88 * i + 4;
        const x2 = BX + 88 * (i + 1) - 4;
        return (
          <Fade key={`bt${i}`} show={stagger(t, 12.6, 0.15, 0.4, i)}>
            <Brace from={[x2, TOP.y - 5]} to={[x1, TOP.y - 5]} depth={9} label="4조각" labelSize={18} labelColor={C.ink} />
          </Fade>
        );
      })}
      {range(4).map((i) => {
        const x1 = BX + 66 * i + 4;
        const x2 = BX + 66 * (i + 1) - 4;
        return (
          <Fade key={`bb${i}`} show={stagger(t, 13.2, 0.15, 0.4, i)}>
            <Brace from={[x1, BOT.y + BH + 5]} to={[x2, BOT.y + BH + 5]} depth={9} label="3조각" labelSize={18} labelColor={C.ink} />
          </Fade>
        );
      })}

      <Appear p={compare} dy={8}>
        <MathLabel tex="\frac{2}{3} < \frac{3}{4}" x={BX + BW / 2} y={270} size={26} />
      </Appear>
    </g>
  );
}
