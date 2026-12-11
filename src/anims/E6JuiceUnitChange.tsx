/**
 * 초6 (소수)÷(소수) — 주스 1.5 L를 0.3 L 컵에 따르기(1.5 ÷ 0.3).
 * ① 0.3 L씩 다섯 번 따르면 5컵 ② 눈금 한 칸(0.1 L)으로 재면 주스 15칸, 컵 3칸 → 15 ÷ 3
 * ③ mL로 재면 1500 mL, 300 mL → 1500 ÷ 300 ④ 두 수가 똑같이 ×10, ×100 되어도 몫은 그대로 5.
 * 주스와 컵은 처음부터 끝까지 그대로이고, 재는 단위(눈금 글자)만 바뀐다.
 * - 계량컵 안 너비 80에서 0.1 L = 높이 10. 컵(안 너비 40)의 0.3 L = 높이 60(넓이가 같다).
 * 색: 나누어지는 수(주스) = 주황, 나누는 수(컵) = 파랑 — 위젯 DecimalMeasureBar와 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Brace, C, Fade, Line, MathLabel, alpha, mix, pulse, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, pour: 2.8, tenth: 8.2, ml: 11.2, same: 14.0, end: 17.4 };

export const meta: AnimMeta = {
  title: "재는 단위를 바꿔도 몫은 같아요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "주스가 1.5 L 있어요. 0.3 L짜리 컵에 가득 따르면 몇 컵이 될까요?" },
    { at: T.pour, caption: "한 컵에 0.3 L씩 따를 때마다 주스가 줄어요. 모두 5컵이에요." },
    { at: T.tenth, caption: "눈금 한 칸(0.1 L)으로 재면 주스는 15칸, 컵 하나는 3칸. $15 \\div 3 = 5$예요." },
    { at: T.ml, caption: "mL로 재면 주스는 1500 mL, 컵 하나는 300 mL. $1500 \\div 300 = 5$예요." },
    { at: T.same, caption: "주스와 컵은 그대로예요. 두 수가 똑같이 10배, 100배가 되어도 몫은 늘 5예요." },
  ],
  still: T.end,
};

/* ───── 계량컵 ───── */

const JX0 = 102;
const JW = 80;
const JX1 = JX0 + JW;
const BOTTOM = 250;
const PER_L = 100; // 1 L의 높이
const level = (v: number) => BOTTOM - v * PER_L;
const JTOP = level(1.75);
const SPOUT: [number, number] = [JX1 + 12, JTOP - 12];
const JUICE = mix(C.numberSoft, C.number, 0.45);

/* ───── 컵 ───── */

const CUPS = 5;
const CW = 40; // 컵 안 너비
const CH = (0.3 * PER_L * JW) / CW; // 0.3 L의 높이(넓이가 같게) = 60
const CTOP = BOTTOM - CH;
const cupX = (k: number) => 228 + 56 * k;

/* ───── 식 ───── */

const ROWS = [28, 76, 124];
const CHIP_X = 222; // 단위 칩 가운데
const DIVIDEND_X = 318; // 나누어지는 수의 오른쪽 끝
const DIV_X = 334;
const DIVISOR_X = 350; // 나누는 수의 왼쪽 끝
const EQ_X = 426;

/** 재는 단위마다: 칩 글자, 두 수, 계량컵 눈금 글자, 컵 글자 */
const UNITS = [
  { chip: "\\text{L}", a: "1.5", b: "0.3", marks: ["0.5\\text{ L}", "1\\text{ L}", "1.5\\text{ L}"], cup: "\\text{컵 하나에 }0.3\\text{ L}" },
  { chip: "\\text{칸}", a: "15", b: "3", marks: ["5\\text{칸}", "10\\text{칸}", "15\\text{칸}"], cup: "\\text{컵 하나에 }3\\text{칸}" },
  { chip: "\\text{mL}", a: "1500", b: "300", marks: ["500\\text{ mL}", "1000\\text{ mL}", "1500\\text{ mL}"], cup: "\\text{컵 하나에 }300\\text{ mL}" },
];

/** 두 줄 사이의 배: [위 줄, 아래 줄, 글자] */
const TIMES: [number, number, string][] = [
  [0, 1, "\\times 10"],
  [1, 2, "\\times 100"],
];

function Cup({ x, fill, opacity }: { x: number; fill: number; opacity: number }) {
  const x0 = x - CW / 2;
  const x1 = x + CW / 2;
  const h = CH * fill;
  return (
    <g opacity={opacity}>
      {h > 0 && <rect x={x0} y={BOTTOM - h} width={CW} height={h} style={{ fill: JUICE }} />}
      <path
        d={`M${x0 - 2} ${CTOP - 6}V${BOTTOM - 4}Q${x0 - 2} ${BOTTOM + 2} ${x0 + 4} ${BOTTOM + 2}H${x1 - 4}Q${x1 + 2} ${BOTTOM + 2} ${x1 + 2} ${BOTTOM - 4}V${CTOP - 6}`}
        fill="none"
        strokeLinejoin="round"
        style={{ stroke: C.function, strokeWidth: 2.2 }}
      />
    </g>
  );
}

export default function E6JuiceUnitChange({ t }: AnimProps) {
  // ① 한 컵 몫(맨 위 0.3 L)
  const band = seg(t, T.start + 0.3, T.start + 0.9);
  const bandOut = seg(t, T.pour + 0.05, T.pour + 0.35);
  const brace = seg(t, T.start + 0.8, T.start + 1.2) * (1 - bandOut);
  // ② 다섯 번 따르기
  const pour = (k: number) => stagger(t, T.pour + 0.4, 0.95, 0.75, k);
  const appear = (k: number) => (k === 0 ? 1 : stagger(t, T.pour + 0.15, 0.95, 0.2, k));
  const counted = (k: number) => stagger(t, T.pour + 0.95, 0.95, 0.2, k);
  let poured = 0;
  for (let k = 0; k < CUPS; k++) poured += pour(k);
  const answer = seg(t, T.pour + 4.8, T.pour + 5.1);
  // ③ 눈금 한 칸(0.1 L)
  const cells = seg(t, T.tenth + 0.2, T.tenth + 0.7);
  const toCells = seg(t, T.tenth + 0.8, T.tenth + 1.2);
  const row2 = seg(t, T.tenth + 1.4, T.tenth + 1.8);
  // ④ mL
  const toMl = seg(t, T.ml + 0.2, T.ml + 0.6);
  const row3 = seg(t, T.ml + 0.8, T.ml + 1.2);
  // ⑤ 똑같이 ×10, ×100 → 몫은 그대로
  const times = (i: number) => stagger(t, T.same + 0.3, 0.5, 0.4, i);
  const box = seg(t, T.same + 1.4, T.same + 1.8);
  const glow = pulse(t, T.same + 1.9, 1.0);

  const unitShow = [1 - toCells, toCells * (1 - toMl), toMl];
  const rowShow = [1, row2, row3];
  const juiceTop = level(1.5 - 0.3 * poured);

  return (
    <g>
      {/* 계량컵: 주스 */}
      <rect x={JX0} y={JTOP} width={JW} height={BOTTOM - JTOP} style={{ fill: C.surface }} />
      {juiceTop < BOTTOM - 0.01 && <rect x={JX0} y={juiceTop} width={JW} height={BOTTOM - juiceTop} style={{ fill: JUICE }} />}
      {/* 처음 높이(1.5 L) */}
      <Line from={[JX0, level(1.5)]} to={[JX1, level(1.5)]} color={C.inkFaint} width={1.5} dashed />
      {/* 한 컵 몫 */}
      <Line from={[JX0, level(1.2)]} to={[JX1, level(1.2)]} color={C.function} width={2} dashed progress={band} opacity={1 - bandOut} />
      <Fade show={brace}>
        <Brace from={[JX1 + 8, level(1.2)]} to={[JX1 + 8, level(1.5)]} depth={8} color={C.function} tex="0.3\text{ L}" labelSize={18} labelColor={C.function} />
      </Fade>
      {/* 계량컵 테두리와 눈금 */}
      <path
        d={`M${JX0 - 2} ${JTOP - 4}V${BOTTOM - 6}Q${JX0 - 2} ${BOTTOM + 2} ${JX0 + 6} ${BOTTOM + 2}H${JX1 - 6}Q${JX1 + 2} ${BOTTOM + 2} ${JX1 + 2} ${BOTTOM - 6}V${JTOP - 4}L${SPOUT[0]} ${SPOUT[1]}`}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
        style={{ stroke: C.inkSoft, strokeWidth: 2.5 }}
      />
      {Array.from({ length: 15 }, (_, i) => {
        const major = (i + 1) % 5 === 0;
        const y = level((i + 1) / 10);
        return (
          <Line
            key={i}
            from={[JX0 - 2, y]}
            to={[JX0 - 2 - (major ? 13 : 6 + 3 * cells), y]}
            color={major ? C.inkSoft : mix(C.inkFaint, C.inkSoft, cells)}
            width={major ? 1.8 : 1.3 + 0.3 * cells}
          />
        );
      })}
      {[0.5, 1, 1.5].map((v, m) =>
        UNITS.map((u, i) => <MathLabel key={`${m}-${i}`} tex={u.marks[m]} x={JX0 - 20} y={level(v)} size={18} color={C.inkSoft} anchor="end" valign="middle" opacity={unitShow[i]} />),
      )}

      {/* 컵 */}
      {Array.from({ length: CUPS }, (_, k) => (
        <g key={k}>
          <Cup x={cupX(k)} fill={pour(k)} opacity={appear(k)} />
          {/* 눈금 한 칸(0.1 L)씩: 컵 하나에 3칸 */}
          <g opacity={cells}>
            {[1, 2].map((j) => (
              <line
                key={j}
                x1={cupX(k) - CW / 2}
                x2={cupX(k) + CW / 2}
                y1={BOTTOM - (CH / 3) * j}
                y2={BOTTOM - (CH / 3) * j}
                strokeDasharray="4 3"
                style={{ stroke: alpha(C.function, 0.8), strokeWidth: 1.5 }}
              />
            ))}
          </g>
          <Fade show={counted(k)}>
            <MathLabel tex={String(k + 1)} x={cupX(k)} y={CTOP - 20} size={20} color={C.function} valign="middle" />
          </Fade>
          <Fade show={glow}>
            <rect x={cupX(k) - CW / 2 - 6} y={CTOP - 10} width={CW + 12} height={CH + 16} rx={6} style={{ fill: "none", stroke: C.gold, strokeWidth: 2.5 }} />
          </Fade>
          {/* 따르는 줄기 */}
          {pour(k) > 0 && pour(k) < 1 && (
            <Arrow from={SPOUT} to={[cupX(k) - 6, CTOP - 8]} bend={-0.25} color={C.number} width={2.5} opacity={Math.sin(Math.PI * pour(k))} />
          )}
        </g>
      ))}
      {UNITS.map((u, i) => (
        <MathLabel key={i} tex={u.cup} x={cupX(2)} y={BOTTOM + 24} size={18} color={C.function} valign="middle" opacity={unitShow[i]} />
      ))}

      {/* 식: 재는 단위마다 한 줄 */}
      {UNITS.map((u, i) => {
        const y = ROWS[i];
        return (
          <Fade key={i} show={rowShow[i]}>
            <rect x={CHIP_X - 22} y={y - 13} width={44} height={26} rx={6} style={{ fill: C.sunken }} />
            <MathLabel tex={u.chip} x={CHIP_X} y={y} size={18} color={C.inkSoft} valign="middle" />
            <MathLabel tex={u.a} x={DIVIDEND_X} y={y} size={24} color={C.number} anchor="end" />
            <MathLabel tex="\div" x={DIV_X} y={y} size={24} />
            <MathLabel tex={u.b} x={DIVISOR_X} y={y} size={24} color={C.function} anchor="start" />
            {i === 0 ? (
              <g>
                <MathLabel tex="= ?" x={EQ_X} y={y} size={24} anchor="start" opacity={1 - answer} />
                <MathLabel tex="= 5" x={EQ_X} y={y} size={24} anchor="start" opacity={answer} />
              </g>
            ) : (
              <MathLabel tex="= 5" x={EQ_X} y={y} size={24} anchor="start" />
            )}
          </Fade>
        );
      })}
      {/* 두 수에 똑같이 ×10, ×100 */}
      {TIMES.map(([from, to, tex], i) => {
        const y0 = ROWS[from] + 12;
        const y1 = ROWS[to] - 16;
        const ym = (y0 + y1) / 2;
        return (
          <Fade key={i} show={times(i)}>
            <Arrow from={[DIVIDEND_X - 12, y0]} to={[DIVIDEND_X - 12, y1]} color={C.inkSoft} width={2} headSize={7} progress={times(i)} />
            <MathLabel tex={tex} x={DIVIDEND_X - 22} y={ym} size={18} color={C.inkSoft} anchor="end" valign="middle" />
            <Arrow from={[DIVISOR_X + 8, y0]} to={[DIVISOR_X + 8, y1]} color={C.inkSoft} width={2} headSize={7} progress={times(i)} />
            <MathLabel tex={tex} x={DIVISOR_X + 18} y={ym} size={18} color={C.inkSoft} anchor="start" valign="middle" />
          </Fade>
        );
      })}
      <Fade show={box}>
        <rect x={EQ_X - 8} y={ROWS[0] - 20} width={52} height={ROWS[2] - ROWS[0] + 40} rx={8} style={{ fill: "none", stroke: C.gold, strokeWidth: 2.5 }} />
      </Fade>
    </g>
  );
}
