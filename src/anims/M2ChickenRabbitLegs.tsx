/**
 * 중2 연립일차방정식의 활용 — 머리는 열, 다리는 스물여덟(two-equations).
 * 닭 x마리(다리 2개), 토끼 y마리(다리 4개): x + y = 10, 2x + 4y = 28 → 닭 6, 토끼 4.
 * ①에 2를 곱한 2x + 2y = 20은 "모든 동물의 다리를 2개씩만 센 것"이다.
 * 그렇게 세고 남은 다리 28 − 20 = 8개는 토끼마다 2개씩 더 있는 다리라서 2y = 8.
 * 그림은 TwoConditionCage와 같은 모습(닭 = 주황 동그라미와 다리 2개, 토끼 = 파랑 동그라미·귀와 다리 4개).
 * 2개씩 센 다리와 ①×2는 초록 — 금색은 닭의 주황과 같은 색이라 '닭'으로 읽히므로 쓰지 않는다. 남은 다리는 보라.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Line, MathLabel, Label, mix, pulse, r2, seg, stagger, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { heads: 0, legs: 3.5, twoEach: 7.5, rest: 12, sum: 16, end: 20 };

export const meta: AnimMeta = {
  title: "모든 동물의 다리를 2개씩 세면 20개, 남은 다리 8개는 토끼마다 2개씩이라 토끼는 4마리예요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.heads, caption: "닭 $x$마리, 토끼 $y$마리예요. 머리를 세면 $x + y = 10$이에요." },
    { at: T.legs, caption: "다리는 닭이 $2$개, 토끼가 $4$개예요. 다리를 세면 $2x + 4y = 28$이에요." },
    { at: T.twoEach, caption: "먼저 모든 동물의 다리를 $2$개씩만 세요. ①에 $2$를 곱한 $2x + 2y = 20$이에요." },
    { at: T.rest, caption: "남은 다리 $28 - 20 = 8$개는 모두 토끼의 것이에요. 그래서 $2y = 8$이에요." },
    { at: T.sum, caption: "토끼는 $4$마리, 닭은 $6$마리. ①×$2$를 빼는 것은 다리를 $2$개씩 덜어 내는 거예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const R = 17; // 동그라미 반지름
const COL = (i: number) => 42 + 45 * i;
const HEN_Y = 80;
const BUNNY_Y = 196;
const HENS = 6;
const BUNNIES = 4;
const LEG_TOP = R * 0.7;
const LEG_BOTTOM = R * 1.75;

const ORANGE = C.number;
const BLUE = C.function;
const PURPLE = C.algebra;
/** 다리를 2개씩만 센 것(①×2) */
const GREEN = C.geometry;
const EQ_END = 464;
/** 식 번호(①, ②, ①×2)의 오른쪽 끝 */
const TAG_END = 328;
const EQ = { a: 60, b: 112, c: 150, line: 172, d: 196, e: 238, f: 272 };

/** 다리 j(0부터)의 x — 위젯과 같은 간격 */
const legX = (cx: number, n: number, j: number) => cx - R * 0.75 + j * ((R * 1.5) / (n - 1));

function Leg({ x, y, color, width }: { x: number; y: number; color: Color; width: number }) {
  return <line x1={r2(x)} y1={r2(y + LEG_TOP)} x2={r2(x)} y2={r2(y + LEG_BOTTOM)} strokeLinecap="round" style={{ stroke: color, strokeWidth: width }} />;
}

function Hen({ cx, cy, legColor, legWidth, glow }: { cx: number; cy: number; legColor: Color; legWidth: number; glow: number }) {
  return (
    <g>
      {[0, 1].map((j) => (
        <Leg key={j} x={legX(cx, 2, j)} y={cy} color={legColor} width={legWidth} />
      ))}
      <path d={`M${r2(cx + R * 0.9)} ${r2(cy - R * 0.2)}l${r2(R * 0.55)} ${r2(R * 0.2)}l${r2(-R * 0.55)} ${r2(R * 0.25)}z`} style={{ fill: C.gold }} />
      <path d={`M${r2(cx - R * 0.2)} ${r2(cy - R * 0.95)}q${r2(R * 0.2)} ${r2(-R * 0.55)} ${r2(R * 0.4)} 0`} style={{ fill: ORANGE }} />
      <circle cx={cx} cy={cy} r={R} style={{ fill: mix(C.numberSoft, C.goldSoft, glow), stroke: ORANGE, strokeWidth: 2 + 1.5 * glow }} />
      <circle cx={r2(cx + R * 0.35)} cy={r2(cy - R * 0.2)} r={2} style={{ fill: C.ink }} />
    </g>
  );
}

function Bunny({ cx, cy, legColors, legWidths, glow }: { cx: number; cy: number; legColors: Color[]; legWidths: number[]; glow: number }) {
  return (
    <g>
      {[0, 1, 2, 3].map((j) => (
        <Leg key={j} x={legX(cx, 4, j)} y={cy} color={legColors[j]} width={legWidths[j]} />
      ))}
      {[-1, 1].map((s) => (
        <ellipse key={s} cx={r2(cx + s * R * 0.4)} cy={r2(cy - R * 1.25)} rx={r2(R * 0.24)} ry={r2(R * 0.7)} style={{ fill: C.functionSoft, stroke: BLUE, strokeWidth: 2 }} />
      ))}
      <circle cx={cx} cy={cy} r={R} style={{ fill: mix(C.functionSoft, C.goldSoft, glow), stroke: BLUE, strokeWidth: 2 + 1.5 * glow }} />
      {[-1, 1].map((s) => (
        <circle key={`e${s}`} cx={r2(cx + s * R * 0.3)} cy={r2(cy - R * 0.2)} r={2} style={{ fill: C.ink }} />
      ))}
    </g>
  );
}

export default function M2ChickenRabbitLegs({ t }: AnimProps) {
  // 1. 머리
  const headGlow = (i: number) => pulse(t, 0.4 + 0.15 * i, 0.6);
  const eqA = seg(t, 2.0, 2.4);
  // 2. 다리
  const legPulse = (i: number) => pulse(t, 3.8 + 0.15 * i, 0.6);
  const eqB = seg(t, 5.6, 6.0);
  // 3. 다리를 2개씩만(초록)
  const two = (i: number) => stagger(t, 7.8, 0.25, 0.35, i);
  const eqC = seg(t, 10.6, 11.0);
  // 4. 남은 다리(보라)
  const rest = (i: number) => stagger(t, 12.3, 0.3, 0.35, i);
  const restLabel = seg(t, 13.6, 14.0);
  const sub = seg(t, 14.2, 14.6);
  const eqD = seg(t, 14.8, 15.2);
  // 5. 답
  const eqE = seg(t, 16.3, 16.7);
  const eqF = seg(t, 16.9, 17.3);
  const rowGlowB = pulse(t, 16.3, 1.0);
  const rowGlowH = pulse(t, 16.9, 1.0);

  // 동물 번호: 닭 0~5, 토끼 6~9
  return (
    <g strokeLinejoin="round">
      {/* 줄 이름 */}
      <MathLabel tex="\text{닭 } x\text{마리}" x={27} y={34} size={20} anchor="start" valign="middle" color={ORANGE} />
      <MathLabel tex="\text{토끼 } y\text{마리}" x={27} y={142} size={20} anchor="start" valign="middle" color={BLUE} />

      {/* 닭 */}
      {Array.from({ length: HENS }, (_, i) => {
        const g = two(i);
        const color = g > 0 ? mix(C.inkSoft, GREEN, g) : mix(C.inkSoft, ORANGE, legPulse(i));
        return <Hen key={`h${i}`} cx={COL(i)} cy={HEN_Y} legColor={color} legWidth={2.5 + 1.5 * Math.max(legPulse(i), g)} glow={Math.min(1, headGlow(i) + rowGlowH)} />;
      })}

      {/* 토끼: 바깥 두 다리는 2개씩 셀 때(초록), 안쪽 두 다리는 남은 다리(보라) */}
      {Array.from({ length: BUNNIES }, (_, i) => {
        const k = HENS + i;
        const g = two(k);
        const p = rest(i);
        const lp = legPulse(k);
        const outer = g > 0 ? mix(C.inkSoft, GREEN, g) : mix(C.inkSoft, BLUE, lp);
        const inner = p > 0 ? mix(C.inkSoft, PURPLE, p) : mix(C.inkSoft, BLUE, lp);
        const wOuter = 2.5 + 1.5 * Math.max(lp, g);
        const wInner = 2.5 + 1.5 * Math.max(lp, p);
        return (
          <Bunny
            key={`b${i}`}
            cx={COL(i)}
            cy={BUNNY_Y}
            legColors={[outer, inner, inner, outer]}
            legWidths={[wOuter, wInner, wInner, wOuter]}
            glow={Math.min(1, headGlow(k) + rowGlowB)}
          />
        );
      })}
      <Fade show={restLabel}>
        <Label x={(COL(0) + COL(BUNNIES - 1)) / 2} y={258} size={20} color={PURPLE} weight="bold">
          남은 다리 8개
        </Label>
      </Fade>

      {/* 식: ① 머리, ② 다리, ①×2 다리를 2개씩만 센 수 */}
      <Fade show={eqA}>
        <Label x={TAG_END} y={EQ.a} size={20} anchor="end" color={C.inkSoft}>
          ①
        </Label>
        <MathLabel tex="x + y = 10" x={EQ_END} y={EQ.a} size={22} anchor="end" />
      </Fade>
      <Fade show={eqB}>
        <Label x={TAG_END} y={EQ.b} size={20} anchor="end" color={C.inkSoft}>
          ②
        </Label>
        <MathLabel tex="2x + 4y = 28" x={EQ_END} y={EQ.b} size={22} anchor="end" />
      </Fade>
      <Fade show={eqC}>
        <Label x={TAG_END} y={EQ.c} size={20} anchor="end" color={GREEN}>
          ①×2
        </Label>
        <MathLabel tex="2x + 2y = 20" x={EQ_END} y={EQ.c} size={22} anchor="end" color={GREEN} />
      </Fade>
      <Fade show={sub}>
        <Label x={256} y={EQ.c} size={26} weight="bold">
          −
        </Label>
        <Line from={[244, EQ.line]} to={[EQ_END + 4, EQ.line]} color={C.ink} width={2.2} />
      </Fade>
      <Fade show={eqD}>
        <MathLabel tex="2y = 8" x={EQ_END} y={EQ.d} size={22} anchor="end" color={PURPLE} />
      </Fade>
      <Fade show={eqE}>
        <MathLabel tex="y = 4" x={EQ_END} y={EQ.e} size={22} anchor="end" color={BLUE} />
      </Fade>
      <Fade show={eqF}>
        <MathLabel tex="x = 6" x={EQ_END} y={EQ.f} size={22} anchor="end" color={ORANGE} />
      </Fade>
    </g>
  );
}
