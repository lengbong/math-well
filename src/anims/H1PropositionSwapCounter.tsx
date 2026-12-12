/**
 * 고1 명제와 조건 — 'p이면 q'가 참 ⇔ 보라 원 P가 파란 원 Q 안에 쏙(P ⊂ Q). 삐져나온 구슬이 반례.
 * 레슨(implication)과 같은 구슬 1~12, p: 4의 배수, q: 2의 배수.
 * 구슬을 원에 모으기 → '4의 배수이면 2의 배수이다': 4, 8, 12가 모두 파란 원 안 → 참
 * → 역으로 바꾸면 큰 원이 보라(가정), 작은 원이 파랑(결론): 2, 6, 10이 빨강 → 거짓
 * → 보라 원이 파란 원 밖으로 삐져나온 곳이 반례의 자리, P ⊂ Q여야 참.
 * 색은 레슨 위젯(SetLogicIncludeMap)과 같다: 가정 P 보라, 결론 Q 파랑, 반례 빨강.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, alpha, ease, labelWidth, lerp, mix, pulse, r2, seg } from "@/anims/kit";
import type { Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { sort: 0, check: 3.5, swap: 7.5, rule: 12.5, end: 16.5 };

export const meta: AnimMeta = {
  title: "보라 원 P가 파란 원 Q 안에 쏙 들어가면 'p이면 q'는 참이고, 삐져나온 구슬이 있으면 그것이 반례예요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.sort, caption: "구슬 1~12에서 2의 배수는 파란 원에, 4의 배수는 보라 원에 모아요." },
    { at: T.check, caption: "'4의 배수이면 2의 배수이다'. 보라 원의 4, 8, 12가 모두 파란 원 안이라 참이에요." },
    { at: T.swap, caption: "역으로 바꾸면 큰 원이 보라예요. 보라 원의 2, 6, 10이 파란 원 밖이라 거짓이에요." },
    { at: T.rule, caption: "보라 원이 파란 원 밖으로 삐져나온 곳의 구슬이 반례예요. $P \\subset Q$여야 참이에요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U_BOX = { x: 14, y: 42, w: 290, h: 244 };
const BIG = { cx: 159, cy: 164, r: 102 };
const SMALL = { cx: 139, cy: 180, r: 52 };
const MR = 14;

const HOME: Record<number, Pt> = {
  4: [118, 166],
  8: [160, 166],
  12: [139, 204],
  2: [104, 104],
  6: [176, 94],
  10: [226, 168],
  1: [34, 64],
  3: [34, 164],
  5: [284, 64],
  7: [34, 264],
  9: [284, 164],
  11: [284, 264],
};
const NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
/** 처음 자리: 두 줄 */
const START = (n: number): Pt => [44 + 46 * ((n - 1) % 6), (n <= 6 ? 128 : 200)];
/** 모이는 시각: 2의 배수(4의 배수 아님) → 4의 배수 → 홀수 */
const MOVE_AT: Record<number, number> = { 2: 0.6, 6: 0.75, 10: 0.9, 4: 1.6, 8: 1.75, 12: 1.9, 1: 0.5, 3: 0.6, 5: 0.7, 7: 0.8, 9: 0.9, 11: 1.0 };

/** 가정의 구슬을 하나씩 확인하는 시각 */
const CHECK_A = [4, 8, 12].map((n, k) => ({ n, at: T.check + 0.8 + 0.6 * k }));
const CHECK_B = [2, 4, 6, 8, 10, 12].map((n, k) => ({ n, at: T.swap + 1.7 + 0.4 * k }));
const COUNTER = [2, 6, 10];

/* 오른쪽 문장 */
const TX = 322;
const ROW1 = 92;
const ROW2 = 124;
const WORD_W = labelWidth("4의 배수", 21);

const RING_PATH =
  `M ${BIG.cx - BIG.r} ${BIG.cy} a ${BIG.r} ${BIG.r} 0 1 0 ${2 * BIG.r} 0 a ${BIG.r} ${BIG.r} 0 1 0 ${-2 * BIG.r} 0 Z ` +
  `M ${SMALL.cx - SMALL.r} ${SMALL.cy} a ${SMALL.r} ${SMALL.r} 0 1 1 ${2 * SMALL.r} 0 a ${SMALL.r} ${SMALL.r} 0 1 1 ${-2 * SMALL.r} 0 Z`;

export default function H1PropositionSwapCounter({ t }: AnimProps) {
  // 1. 모으기
  const bigOn = seg(t, 0.3, 0.8);
  const smallOn = seg(t, 1.3, 1.7);
  const moved = (n: number) => seg(t, MOVE_AT[n], MOVE_AT[n] + 1.0, ease.inOut);

  // 2. 4의 배수 → 2의 배수
  const stmt = seg(t, T.check + 0.1, T.check + 0.5);
  const yes = seg(t, T.check + 2.7, T.check + 3.0) * (1 - seg(t, T.swap + 0.1, T.swap + 0.3));

  // 3. 역: 맞바꾸기
  const sw = seg(t, T.swap + 0.3, T.swap + 1.4, ease.inOut);
  const no = seg(t, T.swap + 4.2, T.swap + 4.5);
  const counterText = seg(t, T.swap + 4.4, T.swap + 4.7);
  const red = (n: number) => {
    const c = CHECK_B.find((x) => x.n === n);
    return c && COUNTER.includes(n) ? seg(t, c.at + 0.1, c.at + 0.35) : 0;
  };

  // 4. 삐져나온 곳 + 규칙
  const ring = seg(t, T.rule + 0.2, T.rule + 0.8);
  const rule = seg(t, T.rule + 0.9, T.rule + 1.4);

  const bigColor = mix(C.function, C.algebra, sw);
  const smallColor = mix(C.algebra, C.function, sw);
  const bigSoft = mix(C.functionSoft, C.algebraSoft, sw);
  const smallSoft = mix(C.algebraSoft, C.functionSoft, sw);

  // 확인 반짝임
  const glowOf = (n: number) => {
    let g = 0;
    for (const c of CHECK_A) if (c.n === n) g += pulse(t, c.at, 0.55);
    for (const c of CHECK_B) if (c.n === n) g += pulse(t, c.at, 0.4);
    return g;
  };

  // 문장의 두 낱말: 위 줄(가정, 보라) ↔ 아래 줄(결론, 파랑)
  const w4y = lerp(ROW1, ROW2, sw);
  const w2y = lerp(ROW2, ROW1, sw);
  const w4c = mix(C.algebra, C.function, sw);
  const w2c = mix(C.function, C.algebra, sw);

  return (
    <g>
      {/* 전체집합 */}
      <rect x={U_BOX.x} y={U_BOX.y} width={U_BOX.w} height={U_BOX.h} rx={10} style={{ fill: C.surface, stroke: C.line, strokeWidth: 1.5 }} />
      <Label x={U_BOX.x + 6} y={U_BOX.y - 12} size={18} weight="bold" color={C.inkSoft} anchor="start">
        U
      </Label>

      {/* 원 */}
      <Fade show={bigOn}>
        <circle cx={BIG.cx} cy={BIG.cy} r={BIG.r} style={{ fill: alpha(bigSoft, 0.6), stroke: bigColor, strokeWidth: 2.5 }} />
      </Fade>
      <Fade show={ring}>
        <path d={RING_PATH} style={{ fill: alpha(C.bad, 0.16), fillRule: "evenodd" }} />
      </Fade>
      <Fade show={smallOn}>
        <circle cx={SMALL.cx} cy={SMALL.cy} r={SMALL.r} style={{ fill: alpha(smallSoft, 0.85), stroke: smallColor, strokeWidth: 2.5 }} />
      </Fade>
      {/* 원 이름: 큰 원 Q → P, 작은 원 P → Q */}
      <Fade show={bigOn}>
        <MathLabel tex="Q" x={252} y={74} size={22} color={C.function} opacity={1 - sw} />
        <MathLabel tex="P" x={252} y={74} size={22} color={C.algebra} opacity={sw} />
      </Fade>
      <Fade show={smallOn}>
        <MathLabel tex="P" x={196} y={228} size={22} color={C.algebra} opacity={1 - sw} />
        <MathLabel tex="Q" x={196} y={228} size={22} color={C.function} opacity={sw} />
      </Fade>

      {/* 구슬 */}
      {NUMS.map((n) => {
        const p = moved(n);
        const s = START(n);
        const h = HOME[n];
        const at: Pt = [lerp(s[0], h[0], p), lerp(s[1], h[1], p) - 26 * Math.sin(Math.PI * p)];
        const even = n % 2 === 0;
        const r = red(n);
        const g = glowOf(n);
        const stroke = even ? (n % 4 === 0 ? C.ink : mix(C.function, C.bad, r)) : C.line;
        return (
          <g key={n}>
            {g > 0.001 && <circle cx={r2(at[0])} cy={r2(at[1])} r={MR + 5 + 4 * g} style={{ fill: alpha(C.gold, 0.4 * Math.min(1, g)) }} />}
            <circle
              cx={r2(at[0])}
              cy={r2(at[1])}
              r={MR}
              style={{ fill: r > 0.001 ? mix(C.surface, C.badSoft, r) : C.surface, stroke: p > 0.5 ? stroke : C.line, strokeWidth: even && p > 0.5 ? 2.5 : 1.5 }}
            />
            <Label x={at[0]} y={at[1]} size={18} weight="bold" color={even ? C.ink : C.inkSoft}>
              {String(n)}
            </Label>
          </g>
        );
      })}

      {/* 오른쪽 문장 */}
      <Fade show={stmt}>
        <Label x={TX} y={w4y} size={21} weight="bold" color={w4c} anchor="start">
          4의 배수
        </Label>
        <Label x={TX} y={w2y} size={21} weight="bold" color={w2c} anchor="start">
          2의 배수
        </Label>
        <Label x={TX + WORD_W + 4} y={ROW1} size={21} color={C.ink} anchor="start">
          이면
        </Label>
        <Label x={TX + WORD_W + 4} y={ROW2} size={21} color={C.ink} anchor="start">
          이다
        </Label>
        <MathLabel tex="p \to q" x={TX} y={ROW1 - 36} size={20} anchor="start" color={C.inkSoft} />
      </Fade>
      <Label x={TX} y={170} size={24} weight="bold" color={C.good} anchor="start" opacity={yes}>
        참
      </Label>
      <Label x={TX} y={170} size={24} weight="bold" color={C.bad} anchor="start" opacity={no}>
        거짓
      </Label>
      <Fade show={counterText}>
        <Label x={TX} y={210} size={19} color={C.bad} anchor="start">
          반례: 2, 6, 10
        </Label>
      </Fade>

      {/* 규칙 */}
      <Fade show={rule}>
        <MathLabel tex="p \to q\text{가 참} \iff P \subset Q" x={240} y={20} size={22} color={C.ink} />
      </Fade>
    </g>
  );
}
