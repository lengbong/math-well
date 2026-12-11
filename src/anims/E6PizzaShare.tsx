/**
 * 초6 분수의 나눗셈 ① — 피자 3판을 4명이 똑같이 나누기(3 ÷ 4 = 3/4).
 * 한 판씩 주면 한 명이 못 먹는다 → 판마다 4조각으로 잘라 한 사람에게 한 조각씩 → 한 사람 몫은 1/4판 3조각.
 * - 위의 피자와 접시의 피자는 반지름이 같다: 접시에 모인 세 조각이 정확히 한 판의 3/4이다.
 * - 판 i의 사분면 j 조각은 j번 사람에게 가고, 접시에서는 사분면 i 자리로 돈다(회전은 90°의 배수)
 *   → 접시마다 같은 자리(오른쪽 아래)가 빈다.
 * 색: 사람 순서는 위젯 FractionSharer와 같다(주황·파랑·초록·보라).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, C, Fade, Label, Line, MathLabel, alpha, arcPath, ease, lerpPoint, measureTex, mix, seg, stagger, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, cut: 3.4, give: 6.6, gather: 11.0, rule: 14.0, end: 17.0 };

export const meta: AnimMeta = {
  title: "피자 3판을 4명이 나누면 한 사람 몫은 4분의 3판",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "피자 3판을 4명이 똑같이 나누어요. 한 판씩 주면 한 명이 못 먹어요." },
    { at: T.cut, caption: "한 판을 4조각으로 잘라요. 한 조각은 $\\frac{1}{4}$판이에요." },
    { at: T.give, caption: "판마다 네 사람에게 한 조각씩 나누어 주어요." },
    { at: T.gather, caption: "한 사람 몫은 $\\frac{1}{4}$판 3조각, 모으면 한 판의 $\\frac{3}{4}$이에요." },
    { at: T.rule, caption: "$3 \\div 4 = \\frac{3}{4}$: 나누어지는 수 3이 분자, 나누는 수 4가 분모예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const R = 34; // 피자 반지름(위·접시 같은 크기)
const PIZZA: Pt[] = [
  [120, 76],
  [240, 76],
  [360, 76],
];
const PLATE: Pt[] = [
  [78, 206],
  [186, 206],
  [294, 206],
  [402, 206],
];
const PLATE_R = 42;
const NAME_Y = 268;
const NAMES = ["민서", "준호", "하린", "도윤"];
const PERSON: Color[] = [C.number, C.function, C.geometry, C.algebra];
const PERSON_SOFT: Color[] = [C.numberSoft, C.functionSoft, C.geometrySoft, C.algebraSoft];
const QUARTER = Math.PI / 2;

/** 판 i의 사분면 j 조각이 접시 j의 사분면 i로 가며 도는 횟수(-1 ~ 2, 90°씩) */
const turns = (i: number, j: number) => {
  const d = (((i - j) % 4) + 4) % 4;
  return d === 3 ? -1 : d;
};

/** 판 i가 나누어 주는 시각 — 판마다 차례로, 네 조각은 조금씩 어긋나게 */
const flight = (t: number, i: number, j: number) => stagger(t, T.give + 0.3 + i * 1.2, 0.06, 1.0, j);

/* 위 식(오른쪽 '= 3/4'는 그대로 두고 왼쪽만 바꾼다) */
const EQ_SIZE = 30;
const EQ_X = 248; // 왼쪽 식의 끝 = '='의 왼쪽
const EQ_Y = 56;
const W3 = measureTex("3", EQ_SIZE).width;
const W4 = measureTex("4", EQ_SIZE).width;
const W_DIV = measureTex("3 \\div 4", EQ_SIZE).width;
const X3 = EQ_X - W_DIV + W3 / 2;
const X4 = EQ_X - W4 / 2;

/** 피자 한 조각(사분면): 꼭짓점 c, 시작 각 a0(수학 각, 반시계) */
function Piece({ c, a0, fill }: { c: Pt; a0: number; fill: Color }) {
  const a1 = a0 + QUARTER;
  return (
    <g>
      <path d={arcPath(c, R, a0, a1, true)} strokeLinejoin="round" style={{ fill, stroke: C.inkSoft, strokeWidth: 2 }} />
      <path d={arcPath(c, R - 6, a0 + 0.14, a1 - 0.14)} strokeLinecap="round" style={{ fill: "none", stroke: alpha(C.inkSoft, 0.45), strokeWidth: 1.2 }} />
    </g>
  );
}

/** 자르기 전의 한 판 */
function WholePizza({ c }: { c: Pt }) {
  return (
    <g>
      <circle cx={c[0]} cy={c[1]} r={R} style={{ fill: C.surface, stroke: C.inkSoft, strokeWidth: 2 }} />
      <circle cx={c[0]} cy={c[1]} r={R - 6} style={{ fill: "none", stroke: alpha(C.inkSoft, 0.45), strokeWidth: 1.2 }} />
    </g>
  );
}

export default function E6PizzaShare({ t }: AnimProps) {
  // 1장: 한 판씩 주어 보기 — 한 명(?)이 못 먹는 모습을 1장의 멈춘 그림에 남기고, 2장 처음에 되돌린다
  const tryGo = (i: number) => seg(t, 0.5 + 0.12 * i, 1.4 + 0.12 * i) * (1 - seg(t, T.cut + 0.1, T.cut + 0.7));
  const missing = seg(t, 1.5, 1.8) * (1 - seg(t, T.cut + 0.1, T.cut + 0.4));

  // 2장: 자르기·색칠(피자가 제자리로 돌아온 뒤)
  const cutH = seg(t, T.cut + 0.9, T.cut + 1.6);
  const cutV = seg(t, T.cut + 1.1, T.cut + 1.8);
  const cutDone = t >= T.cut + 1.8;
  const tint = seg(t, T.cut + 1.9, T.cut + 2.5);
  const pieceLabel = seg(t, T.cut + 2.2, T.cut + 2.7) * (1 - seg(t, T.give, T.give + 0.25));

  // 4장: 모으기
  const gap = seg(t, T.gather + 0.2, T.gather + 0.6);
  const sum = seg(t, T.gather + 1.2, T.gather + 1.7, ease.out);
  // 5장: 나눗셈 식
  const sumOut = seg(t, T.rule + 0.1, T.rule + 0.4);
  const divIn = seg(t, T.rule + 0.4, T.rule + 0.9, ease.out);
  const names = seg(t, T.rule + 1.0, T.rule + 1.5);

  // 날고 있는 조각은 맨 위에, 다 온 조각은 접시 위에
  const resting: { c: Pt; a0: number; j: number }[] = [];
  const flying: { c: Pt; a0: number; j: number }[] = [];
  const waiting: { c: Pt; a0: number; j: number }[] = [];
  if (cutDone) {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 4; j++) {
        const p = flight(t, i, j);
        const e = ease.inOut(p);
        const pos = lerpPoint(PIZZA[i], PLATE[j], e);
        const c: Pt = [pos[0], pos[1] - 28 * Math.sin(Math.PI * p)];
        const piece = { c, a0: j * QUARTER + turns(i, j) * QUARTER * e, j };
        if (p <= 0) waiting.push(piece);
        else if (p >= 1) resting.push(piece);
        else flying.push(piece);
      }
    }
  }
  const fillOf = (j: number) => mix(C.surface, PERSON_SOFT[j], tint);

  return (
    <g>
      {/* 접시와 이름 */}
      {PLATE.map((q, j) => (
        <g key={j}>
          <circle cx={q[0]} cy={q[1]} r={PLATE_R} style={{ fill: C.sunken, stroke: alpha(PERSON[j], 0.6), strokeWidth: 1.5 }} />
          <Label x={q[0]} y={NAME_Y} size={18} color={PERSON[j]} weight="bold">
            {NAMES[j]}
          </Label>
        </g>
      ))}

      {/* 한 판씩 주면? */}
      <Fade show={missing}>
        <Label x={PLATE[3][0]} y={PLATE[3][1]} size={28} color={C.bad} weight="bold">
          ?
        </Label>
      </Fade>

      {/* 접시 위 조각 */}
      {resting.map((s, k) => (
        <Piece key={k} c={s.c} a0={s.a0} fill={fillOf(s.j)} />
      ))}

      {/* 빈 자리: 한 판의 나머지 1/4 */}
      <Fade show={gap}>
        {PLATE.map((q, j) => (
          <path key={j} d={arcPath(q, R, -QUARTER, 0, true)} strokeDasharray="4 3" strokeLinejoin="round" style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 1.5 }} />
        ))}
      </Fade>
      {PLATE.map((q, j) => (
        <Appear key={j} p={stagger(t, T.gather + 0.7, 0.12, 0.4, j, ease.out)} dy={6}>
          <MathLabel tex="\frac{3}{4}\text{판}" x={q[0]} y={q[1] - PLATE_R - 24} size={22} color={PERSON[j]} />
        </Appear>
      ))}

      {/* 위의 피자: 자르기 전(한 판씩 주어 보기 포함) → 자르는 선 → 조각 */}
      {!cutDone &&
        PIZZA.map((c, i) => {
          const pos = lerpPoint(c, PLATE[i], ease.inOut(tryGo(i)));
          return (
            <g key={i}>
              <WholePizza c={pos} />
              <Line from={[c[0] - R, c[1]]} to={[c[0] + R, c[1]]} progress={cutH} width={2} color={C.inkSoft} />
              <Line from={[c[0], c[1] - R]} to={[c[0], c[1] + R]} progress={cutV} width={2} color={C.inkSoft} />
            </g>
          );
        })}
      {waiting.map((s, k) => (
        <Piece key={k} c={s.c} a0={s.a0} fill={fillOf(s.j)} />
      ))}
      <Fade show={pieceLabel}>
        <MathLabel tex="\text{한 조각} = \frac{1}{4}\text{판}" x={240} y={140} size={22} />
      </Fade>
      {flying.map((s, k) => (
        <Piece key={k} c={s.c} a0={s.a0} fill={fillOf(s.j)} />
      ))}

      {/* 모은 몫 → 나눗셈 */}
      <Fade show={sum * (1 - sumOut)}>
        <MathLabel tex="\frac{1}{4} + \frac{1}{4} + \frac{1}{4}" x={EQ_X} y={EQ_Y} size={EQ_SIZE} anchor="end" />
      </Fade>
      <Appear p={divIn} dy={-8}>
        <MathLabel tex="3 \div 4" x={EQ_X} y={EQ_Y} size={EQ_SIZE} anchor="end" />
      </Appear>
      <Fade show={sum}>
        <MathLabel tex="= \frac{3}{4}" x={EQ_X + 9} y={EQ_Y} size={EQ_SIZE} anchor="start" />
      </Fade>
      <Fade show={names}>
        <Label x={X3} y={EQ_Y + 34} size={18} color={C.inkSoft}>
          3판
        </Label>
        <Label x={X4} y={EQ_Y + 34} size={18} color={C.inkSoft}>
          4명
        </Label>
      </Fade>
    </g>
  );
}
