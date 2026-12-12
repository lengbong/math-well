/**
 * 고2 지수의 확장 — 지수가 1 줄 때마다 값은 반(zero · negative).
 * 2³ = 8, 2² = 4, 2¹ = 2를 높이로 세운 막대. 막대 k의 한가운데 높이에서 점선을 왼쪽으로 그으면
 * 막대 k − 1의 꼭대기와 딱 맞는다(절반). 지수 줄 아래에는 k → k − 1 화살표에 ÷2를 적는다.
 * 같은 규칙을 이어 가면 빈자리 2⁰은 2의 절반인 1(0이 아니다), 2⁻¹은 1의 절반인 1/2, 2⁻²는 1/4(음수가 아니다).
 * 막대 높이는 정확히 2^k에 비례(1 = 22).
 * 색: 막대 = 주황(타일과 같은 수), ÷2 점선 = 분홍(위젯의 ÷ 타일), 새로 찾은 값 = 초록, 틀린 짐작 = 빨강.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, Label, Line, MathLabel, ease, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { known: 0, halve: 2.5, zero: 7.5, neg: 12, rule: 16.6, end: 20 };

export const meta: AnimMeta = {
  title: "지수가 1 줄 때마다 값이 반이 되니 2⁰ = 1, 2⁻¹ = 1/2, 2⁻² = 1/4",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.known, caption: "$2^{3} = 8$, $2^{2} = 4$, $2^{1} = 2$를 막대로 세웠어요. 왼쪽 빈자리는 얼마일까요?" },
    { at: T.halve, caption: "지수가 $1$ 줄 때마다 막대는 딱 절반, 값은 $\\div 2$가 돼요." },
    { at: T.zero, caption: "같은 규칙이면 $2^{0}$은 $2$의 절반, $1$이에요. $0$이 아니에요." },
    { at: T.neg, caption: "더 내려가도 절반씩이에요. $2^{-1} = \\frac{1}{2}$, $2^{-2} = \\frac{1}{4}$. 음수가 아니에요." },
    { at: T.rule, caption: "지수가 $1$ 줄면 $\\div 2$. 이 규칙이 깨지지 않게 $2^{0} = 1$, $2^{-n} = \\frac{1}{2^{n}}$로 정해요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const BASE_Y = 214; // 막대 바닥
const U = 22; // 값 1의 높이
const BAR_W = 34;
const xOf = (k: number) => 98 + 64 * (k + 2); // 막대 가운데
const topOf = (k: number) => BASE_Y - U * 2 ** k;
const EXP_Y = 240; // 지수 줄
const HOP_Y = 254; // 지수 줄 아래 ÷2 화살표

type Bar = { k: number; value: string; frac?: boolean; grow?: [number, number] };
const BARS: Bar[] = [
  { k: -2, value: "\\frac{1}{4}", frac: true, grow: [15.4, 15.8] },
  { k: -1, value: "\\frac{1}{2}", frac: true, grow: [13.5, 14.0] },
  { k: 0, value: "1", grow: [9.1, 9.7] },
  { k: 1, value: "2" },
  { k: 2, value: "4" },
  { k: 3, value: "8" },
];

/** 막대 k의 절반 높이에서 왼쪽 막대(k − 1)까지 긋는 ÷2 점선. at = 긋기 시작 */
const HALVES = [
  { k: 3, at: 2.7 },
  { k: 2, at: 4.0 },
  { k: 1, at: 8.2 },
  { k: 0, at: 12.7 },
  { k: -1, at: 14.6 },
];

/** 값 글자가 나타나는 때(처음부터 있는 막대는 없음) */
const VALUE_AT: Record<number, number> = { 0: 9.8, [-1]: 14.1, [-2]: 15.8 };

/** 틀린 짐작: 빈자리 위에 빨갛게 떴다가 줄이 그어지고 사라진다 */
const GUESSES = [
  { k: 0, tex: "0\\,?", show: 7.7, strike: 9.7, gone: 10.2 },
  { k: -1, tex: "-2\\,?", show: 12.2, strike: 14.0, gone: 14.4 },
];

function HalfLine({ k, at, t }: { k: number; at: number; t: number }) {
  const p = seg(t, at, at + 0.7, ease.inOut);
  if (p <= 0) return null;
  const y = (BASE_Y + topOf(k)) / 2; // 막대 k의 한가운데 = 막대 k − 1의 꼭대기
  const fromX = xOf(k) + BAR_W / 2;
  const toX = xOf(k - 1) - BAR_W / 2;
  const tick = seg(t, at, at + 0.2);
  const label = seg(t, at + 0.5, at + 0.8);
  return (
    <g>
      <line x1={xOf(k) - BAR_W / 2 - 3} x2={r2(fromX + 3)} y1={y} y2={y} opacity={tick} style={{ stroke: C.data, strokeWidth: 2.5 }} />
      <Line from={[fromX, y]} to={[toX, y]} color={C.data} width={1.8} dashed progress={p} />
      <Arrow from={[xOf(k) - 9, HOP_Y]} to={[xOf(k - 1) + 9, HOP_Y]} color={C.data} width={1.8} headSize={8} bend={-0.28} progress={p} />
      <MathLabel tex="\div 2" x={xOf(k) - 32} y={HOP_Y + 22} size={18} valign="middle" color={C.data} opacity={label} />
    </g>
  );
}

export default function H2ExpHalvingBars({ t }: AnimProps) {
  const panel = seg(t, 16.8, 17.2);
  const zeroRule = seg(t, 17.2, 17.6);
  const negRule = seg(t, 17.6, 18.0);

  return (
    <g>
      {/* 바닥 */}
      <line x1={50} x2={460} y1={BASE_Y} y2={BASE_Y} strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 2 }} />

      {/* 막대 */}
      {BARS.map((b) => {
        const h = U * 2 ** b.k * (b.grow ? seg(t, b.grow[0], b.grow[1], ease.out) : 1);
        const empty = b.grow ? 1 - seg(t, b.grow[0], b.grow[0] + 0.2) : 0;
        const valueShow = VALUE_AT[b.k] == null ? 1 : seg(t, VALUE_AT[b.k], VALUE_AT[b.k] + 0.3);
        const found = VALUE_AT[b.k] != null;
        return (
          <g key={b.k}>
            {/* 빈자리 */}
            <Fade show={empty}>
              <rect x={xOf(b.k) - BAR_W / 2} y={BASE_Y - 30} width={BAR_W} height={30} strokeDasharray="4 4" style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 1.5 }} />
              <MathLabel tex="?" x={xOf(b.k)} y={BASE_Y - 48} size={24} valign="middle" color={C.inkFaint} />
            </Fade>
            {h > 0.2 && (
              <rect x={xOf(b.k) - BAR_W / 2} y={r2(BASE_Y - h)} width={BAR_W} height={r2(h)} style={{ fill: C.numberSoft, stroke: C.number, strokeWidth: 2 }} />
            )}
            <MathLabel
              tex={b.value}
              x={xOf(b.k)}
              y={topOf(b.k) - (b.frac ? 31 : 15)}
              size={b.frac ? 26 : 24}
              valign="middle"
              color={found ? C.good : C.ink}
              opacity={valueShow}
            />
            <MathLabel tex={`2^{${b.k}}`} x={xOf(b.k)} y={EXP_Y} size={24} valign="middle" color={C.inkSoft} />
          </g>
        );
      })}

      {/* ÷2 점선 */}
      {HALVES.map((h) => (
        <HalfLine key={h.k} k={h.k} at={h.at} t={t} />
      ))}

      {/* 틀린 짐작 */}
      {GUESSES.map((g) => {
        const show = seg(t, g.show, g.show + 0.3) * (1 - seg(t, g.gone, g.gone + 0.3));
        const strike = seg(t, g.strike, g.strike + 0.3);
        const y = 130;
        return (
          <Fade key={g.k} show={show}>
            <MathLabel tex={g.tex} x={xOf(g.k)} y={y} size={24} valign="middle" color={C.bad} />
            <Line from={[xOf(g.k) - 26, y + 10]} to={[xOf(g.k) + 26, y - 10]} color={C.bad} width={2.5} progress={strike} />
          </Fade>
        );
      })}

      {/* 규칙 */}
      <Fade show={panel}>
        <Label x={40} y={44} anchor="start" color={C.data}>
          지수가 1 줄면 값은 ÷2
        </Label>
      </Fade>
      <MathLabel tex="2^{0} = 1," x={40} y={88} size={26} anchor="start" valign="middle" opacity={zeroRule} />
      <MathLabel tex="2^{-n} = \frac{1}{2^{n}}" x={142} y={88} size={26} anchor="start" valign="middle" opacity={negRule} />
    </g>
  );
}
