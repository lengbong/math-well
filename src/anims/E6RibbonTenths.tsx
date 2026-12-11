/**
 * 초6 (소수)÷(자연수) — 리본 2.4 m를 세 사람이 똑같이 나누기(2.4 ÷ 3).
 * ① 1 m 조각은 2개뿐이라 세 사람에게 하나씩 줄 수 없다 ② 1 m를 0.1 m 10조각으로 잘라 0.1 m 조각 24개
 * ③ 한 조각씩 돌아가며 나눠 주면 8조각씩(24 ÷ 3 = 8) ④ 8 m라면 리본보다 길다 → 8은 '0.1 m가 8개', 곧 0.8 m.
 * - 길이는 실제 비율: 1 m = 170, 0.1 m = 17(사람 몫 8조각 = 0.8 m도 같은 비율로 136).
 * 색: 1 m(일의 자리) = 주황, 0.1 m(소수 첫째 자리) = 파랑 — 위젯 DecimalShareBoard와 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, MathLabel, alpha, lerpPoint, mix, pulse, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, cut: 3.2, deal: 7.0, count: 11.2, insight: 14.4, end: 18.0 };

export const meta: AnimMeta = {
  title: "0.1 m로 쪼개면 자연수처럼 나눠요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "리본 2.4 m를 세 사람이 똑같이 나누어요. 1 m짜리는 2개라 한 명이 못 받아요." },
    { at: T.cut, caption: "1 m를 0.1 m씩 10조각으로 잘라요. 리본은 0.1 m 조각 24개가 돼요." },
    { at: T.deal, caption: "24조각을 세 사람에게 한 조각씩 돌아가며 나누어 주어요." },
    { at: T.count, caption: "한 사람에 8조각, $24 \\div 3 = 8$이에요. 8 m라면 리본 전체보다 훨씬 길어요." },
    { at: T.insight, caption: "8은 0.1 m가 8개라는 뜻이에요. 한 사람 몫은 0.8 m, $2.4 \\div 3 = 0.8$이에요." },
  ],
  still: T.end,
};

/* ───── 리본과 자 ───── */

const M = 170; // 1 m
const P = M / 10; // 0.1 m 한 조각
const PIECES = 24;
const RX0 = 36;
const RY = 58; // 리본 위쪽
const RH = 22;
const RULER_Y = 86;
const GHOST_Y = 110; // '8 m라면?' 막대 위쪽

const ONE_FILL = mix(C.numberSoft, C.number, 0.5);
const TENTH_FILL = mix(C.functionSoft, C.function, 0.4);

/* ───── 세 사람 ───── */

const NAMES = ["하린", "준호", "민서"];
const ROWX = 96;
const rowTop = (r: number) => 150 + r * 46;
const rowMid = (r: number) => rowTop(r) + RH / 2;
const TRAY_W = M + 12;
const LABEL_X = ROWX + TRAY_W + 12;

/* ───── 위의 식 ───── */

const EQX = 236; // '='의 왼쪽
const EQ_S = 24;
const EQ_Y = [50, 98];

function Equation({ left, right, y, show }: { left: string; right: string; y: number; show: number }) {
  return (
    <Fade show={show}>
      <MathLabel tex={left} x={EQX - 0.2778 * EQ_S} y={y} size={EQ_S} anchor="end" />
      <MathLabel tex={right} x={EQX} y={y} size={EQ_S} anchor="start" />
    </Fade>
  );
}

export default function E6RibbonTenths({ t }: AnimProps) {
  // ① 1 m 조각을 나눠 주려다 — 한 명(?)이 못 받는 모습을 1장의 멈춘 그림에 남기고, 2장 처음에 되돌린다
  const back = seg(t, T.cut + 0.1, T.cut + 0.7);
  const out = (j: number) => stagger(t, T.start + 0.5, 0.25, 0.7, j) * (1 - back);
  const nobody = seg(t, T.start + 1.4, T.start + 1.7) * (1 - seg(t, T.cut + 0.1, T.cut + 0.4));
  const segOffset = (j: number): Pt => {
    const p = out(j);
    return [(ROWX - (RX0 + j * M)) * p, (rowTop(j) - RY) * p];
  };
  // ② 자르기(1 m 도막이 제자리로 돌아온 뒤)
  const cut = (n: number) => stagger(t, T.cut + 0.9, 0.07, 0.25, n);
  const recolor = seg(t, T.cut + 2.4, T.cut + 2.8);
  const sep = seg(t, T.cut + 2.7, T.cut + 3.1);
  const firstLabels = 1 - seg(t, T.cut + 0.7, T.cut + 1.0);
  const countLabel = seg(t, T.cut + 2.8, T.cut + 3.2) * (1 - seg(t, T.count + 0.1, T.count + 0.4));
  // ③ 나눠 주기
  const ruler = 1 - seg(t, T.deal, T.deal + 0.4);
  const deal = (i: number) => stagger(t, T.deal + 0.3, 0.13, 0.5, i);
  // ④ 8개씩 · 8 m라면?
  const eq1 = seg(t, T.count + 0.3, T.count + 0.7);
  const eight = (r: number) => stagger(t, T.count + 0.8, 0.15, 0.3, r) * (1 - seg(t, T.insight + 0.5, T.insight + 0.9));
  const ghost = seg(t, T.count + 1.5, T.count + 1.8) * (1 - seg(t, T.insight + 0.1, T.insight + 0.5));
  const grow = seg(t, T.count + 1.6, T.count + 2.7);
  // ⑤ 0.1 m가 8개 = 0.8 m
  const meaning = (r: number) => stagger(t, T.insight + 0.5, 0.15, 0.4, r);
  const eq2 = seg(t, T.insight + 1.0, T.insight + 1.4);
  const glow = pulse(t, T.insight + 1.6, 1.2);

  const piecePos = (i: number): Pt => {
    const base: Pt = [RX0 + i * P, RY];
    const shifted: Pt = i < 20 ? [base[0] + segOffset(Math.floor(i / 10))[0], base[1] + segOffset(Math.floor(i / 10))[1]] : base;
    const target: Pt = [ROWX + Math.floor(i / 3) * P, rowTop(i % 3)];
    return lerpPoint(shifted, target, deal(i));
  };
  const gap = sep * 1.2;

  return (
    <g>
      {/* 세 사람의 자리 */}
      {NAMES.map((name, r) => (
        <g key={name}>
          <rect x={ROWX - 6} y={rowTop(r) - 6} width={TRAY_W} height={RH + 12} rx={8} style={{ fill: C.sunken }} />
          <Label x={58} y={rowMid(r)} size={18}>
            {name}
          </Label>
        </g>
      ))}

      {/* 자 */}
      <g opacity={ruler}>
        <Line from={[RX0, RULER_Y]} to={[RX0 + PIECES * P, RULER_Y]} color={C.inkSoft} width={1.5} />
        {Array.from({ length: PIECES + 1 }, (_, k) => {
          const big = k % 10 === 0 || k === PIECES;
          return <Line key={k} from={[RX0 + k * P, RULER_Y]} to={[RX0 + k * P, RULER_Y + (big ? 10 : 5)]} color={C.inkSoft} width={big ? 1.6 : 1} />;
        })}
        {[
          [0, "0"],
          [10, "1\\text{ m}"],
          [20, "2\\text{ m}"],
          [24, "2.4\\text{ m}"],
        ].map(([k, tex]) => (
          <MathLabel key={tex} tex={String(tex)} x={RX0 + Number(k) * P} y={RULER_Y + 24} size={18} color={C.inkSoft} valign="middle" />
        ))}
      </g>

      {/* 8 m라면? 리본 전체(2.4 m)를 지나 화면 밖까지 */}
      <Fade show={ghost}>
        <rect x={RX0} y={GHOST_Y} width={(480 - RX0) * grow} height={RH} style={{ fill: alpha(C.badSoft, 0.9) }} />
        <Line from={[RX0, GHOST_Y]} to={[480, GHOST_Y]} color={C.bad} width={2} dashed progress={grow} />
        <Line from={[RX0, GHOST_Y + RH]} to={[480, GHOST_Y + RH]} color={C.bad} width={2} dashed progress={grow} />
        <Line from={[RX0, GHOST_Y]} to={[RX0, GHOST_Y + RH]} color={C.bad} width={2} />
        <MathLabel tex="8\text{ m라면?}" x={RX0 + 10} y={GHOST_Y + RH / 2} size={18} color={C.bad} anchor="start" valign="middle" />
        <Line from={[RX0 + PIECES * P, GHOST_Y - 6]} to={[RX0 + PIECES * P, GHOST_Y + RH + 6]} color={C.inkSoft} width={2} />
        <MathLabel tex="\text{리본 전체 }2.4\text{ m}" x={RX0 + PIECES * P} y={GHOST_Y - 16} size={18} color={C.inkSoft} anchor="end" valign="middle" />
      </Fade>

      {/* 조각(색) */}
      {Array.from({ length: PIECES }, (_, i) => {
        const [x, y] = piecePos(i);
        // 1 m 도막 안의 조각은 자른 뒤에만 따로 칠한다(그 전에는 도막 하나로 칠한다)
        const own = i < 20 ? recolor : 1;
        return (
          <g key={i}>
            <rect x={x + gap} y={y} width={P - 2 * gap} height={RH} opacity={own} style={{ fill: TENTH_FILL }} />
            <rect
              x={x + gap}
              y={y}
              width={P - 2 * gap}
              height={RH}
              opacity={own}
              style={{ fill: "none", stroke: C.function, strokeWidth: 1.4 }}
            />
          </g>
        );
      })}

      {/* 1 m 두 도막의 테두리와 이름 */}
      {[0, 1].map((j) => {
        const [dx, dy] = segOffset(j);
        const x = RX0 + j * M + dx;
        const y = RY + dy;
        return (
          <g key={j} opacity={1 - recolor}>
            <rect x={x} y={y} width={M} height={RH} style={{ fill: ONE_FILL, stroke: C.number, strokeWidth: 2 }} />
            <Fade show={firstLabels}>
              <MathLabel tex="1\text{ m}" x={x + M / 2} y={y + RH / 2} size={18} valign="middle" />
            </Fade>
          </g>
        );
      })}

      {/* 자르는 선 */}
      <g opacity={1 - sep}>
        {[0, 1].map((j) =>
          Array.from({ length: 9 }, (_, k) => {
            const x = RX0 + (j * 10 + k + 1) * P;
            return <Line key={`${j}-${k}`} from={[x, RY - 3]} to={[x, RY + RH + 3]} color={C.function} width={2} progress={cut(j * 9 + k)} />;
          }),
        )}
      </g>

      {/* 조각 수 */}
      <Fade show={firstLabels}>
        <MathLabel tex="0.1\text{ m } 4\text{개}" x={RX0 + 22 * P} y={44} size={18} color={C.function} />
      </Fade>
      <Fade show={countLabel}>
        <MathLabel tex="0.1\text{ m가 }24\text{개}" x={RX0 + 12 * P} y={44} size={20} color={C.function} />
      </Fade>
      <Fade show={nobody}>
        <Label x={ROWX + 16} y={rowMid(2)} size={26} color={C.bad} weight="bold">
          ?
        </Label>
      </Fade>

      {/* 위의 식 */}
      <Equation left="\textcolor{function}{24} \div 3" right="= \textcolor{function}{8}" y={EQ_Y[0]} show={eq1} />
      <Equation left="2.4 \div 3" right="= 0.8" y={EQ_Y[1]} show={eq2} />

      {/* 사람마다 받은 양 */}
      {NAMES.map((name, r) => (
        <g key={name}>
          <Fade show={eight(r)}>
            <MathLabel tex="8\text{개}" x={LABEL_X} y={rowMid(r)} size={20} color={C.function} anchor="start" valign="middle" />
          </Fade>
          <Fade show={meaning(r)}>
            <MathLabel
              tex="\textcolor{function}{0.1\text{ m가 }8\text{개}} = 0.8\text{ m}"
              x={LABEL_X}
              y={rowMid(r)}
              size={20}
              anchor="start"
              valign="middle"
            />
          </Fade>
          <Fade show={glow}>
            <rect x={ROWX - 4} y={rowTop(r) - 4} width={8 * P + 8} height={RH + 8} rx={6} style={{ fill: "none", stroke: C.gold, strokeWidth: 2.5 }} />
          </Fade>
        </g>
      ))}
    </g>
  );
}

