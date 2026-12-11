/**
 * 고1 나머지정리의 까닭 — 세로가 0이면 넓이는 0.
 * 나눗셈 등식 x³ − 3x + 1 = (x − 2)(x² + 2x + 1) + 3의 오른쪽을 넓이로 그린다:
 * 세로 x − 2(분홍), 가로 x² + 2x + 1(보라)인 직사각형 + 주황 넓이 3.
 * x = 4: 2 × 25 + 3 = 53, x = 3: 1 × 16 + 3 = 19 — 왼쪽 값과 늘 같다(항등식).
 * x = 2: 세로가 0이 되어 직사각형이 납작해진다. 가로가 9여도 넓이는 0, 3만 남는다 = 나머지.
 * 세로 1 = 55, 가로 1 = 10. 주황 3도 같은 단위의 넓이 3(한 변 √(3 × 55 × 10)).
 * 색은 위젯(RemainderHeightGraph)을 따른다: f는 파랑, 나머지는 주황.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, ease, measureTex, mix, pulse, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, four: 2.5, three: 6.5, two: 10.5, see: 14.5, end: 18 };

export const meta: AnimMeta = {
  title: "x − 2를 0으로 만드는 x = 2를 넣으면 세로가 0인 직사각형이라 넓이가 0, 나머지 3만 남아요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "등식의 오른쪽을 넓이로 그렸어요. 세로 $x - 2$, 가로 $x^2 + 2x + 1$인 직사각형에 주황 넓이 3을 더해요." },
    { at: T.four, caption: "$x = 4$를 넣으면 직사각형은 $2 \\times 25 = 50$, 3을 더해 53이에요. 왼쪽도 53이에요." },
    { at: T.three, caption: "$x = 3$이어도 양쪽 모두 19예요. 어떤 $x$를 넣어도 참인 항등식이니까요." },
    { at: T.two, caption: "$x = 2$를 넣으면 세로 $x - 2$가 0이 되어 직사각형이 납작해져요." },
    { at: T.see, caption: "가로가 9여도 세로가 0이면 넓이는 0이에요. 그래서 $f(2)$는 나머지 3과 같아요." },
  ],
  still: T.end,
};

/* ───── 수 ───── */

const f = (x: number) => x * x * x - 3 * x + 1;
const q = (x: number) => x * x + 2 * x + 1;
/** 시각 t의 x: 4에 머물다 3으로, 다시 2로 */
const xAt = (t: number) => 4 - seg(t, T.three + 0.2, T.three + 1.7) - seg(t, T.two + 0.2, T.two + 2.0);

/* ───── 위: 나눗셈 등식과 넣은 값 ───── */

const EQ_S = 24;
const F_TEX = "\\textcolor{function}{x^3 - 3x + 1}";
const B_TEX = "\\textcolor{data}{(x - 2)}";
const Q_TEX = "\\textcolor{algebra}{(x^2 + 2x + 1)}";
const R_TEX = "\\textcolor{gold}{3}";
const W_F = measureTex(F_TEX, EQ_S).width;
const W_B = measureTex(B_TEX, EQ_S).width;
const W_Q = measureTex(Q_TEX, EQ_S).width;
const W_R = measureTex(R_TEX, EQ_S).width;
const W_EQ = measureTex("=", EQ_S).width;
const W_PLUS = measureTex("+", EQ_S).width;
const GAP_EQ = (5 / 18) * EQ_S; // = 둘레(굵은 띄움)
const GAP_OP = (4 / 18) * EQ_S; // + 둘레(보통 띄움)
const EQ_W = W_F + 2 * GAP_EQ + W_EQ + W_B + W_Q + 2 * GAP_OP + W_PLUS + W_R;
const EQ_X0 = 240 - EQ_W / 2;
const X_F = EQ_X0 + W_F / 2;
const X_EQ = EQ_X0 + W_F + GAP_EQ + W_EQ / 2;
const X_B0 = EQ_X0 + W_F + 2 * GAP_EQ + W_EQ; // (x − 2)의 왼쪽 끝
const X_B = X_B0 + W_B / 2;
const X_TIMES = X_B0 + W_B; // (x − 2)와 (x² + 2x + 1)의 경계 — 값 줄의 ×
const X_Q = X_TIMES + W_Q / 2;
const X_PLUS = X_TIMES + W_Q + GAP_OP + W_PLUS / 2;
const X_R = X_TIMES + W_Q + 2 * GAP_OP + W_PLUS + W_R / 2;
const EQ_Y = 30;
const VAL_Y = 66;

/* ───── 가운데: 넓이 ───── */

const HU = 55; // 세로 1
const WU = 10; // 가로 1
const RX0 = 70; // 직사각형 왼쪽
const BASE = 214; // 바닥
const R_SIDE = Math.sqrt(3 * HU * WU); // 주황 넓이 3의 한 변
const R_X0 = 392;
const PLUS_X = (RX0 + q(4) * WU + R_X0) / 2;

/* ───── 오른쪽 아래: 넣는 x ───── */

const NL_Y = 262;
const NL_X = (x: number) => 300 + (x - 2) * 70;

/** 멈춘 자리마다 값 줄이 보이는 정도 */
const STOPS = [
  { x: 4, show: (t: number) => seg(t, T.four + 0.2, T.four + 0.7, ease.out) * (1 - seg(t, T.three, T.three + 0.2)) },
  { x: 3, show: (t: number) => seg(t, T.three + 1.9, T.three + 2.4, ease.out) * (1 - seg(t, T.two, T.two + 0.2)) },
  { x: 2, show: (t: number) => seg(t, T.two + 2.2, T.two + 2.7, ease.out) },
];
/** 직사각형 안의 넓이 글(x = 4, 3) */
const AREA_NOTES = [
  { x: 4, show: (t: number) => seg(t, T.four + 0.9, T.four + 1.3, ease.out) * (1 - seg(t, T.three, T.three + 0.2)) },
  { x: 3, show: (t: number) => seg(t, T.three + 2.3, T.three + 2.7, ease.out) * (1 - seg(t, T.two, T.two + 0.2)) },
];

export default function H1RemainderFlatten({ t }: AnimProps) {
  const x = xAt(t);
  const h = (x - 2) * HU;
  const w = q(x) * WU;
  const top = BASE - h;
  const zeroNote = seg(t, T.two + 2.4, T.two + 2.9, ease.out);
  const restNote = seg(t, T.see + 0.9, T.see + 1.4, ease.out);
  const glow = pulse(t, T.see + 0.2, 1.0);

  return (
    <g>
      {/* 나눗셈 등식 */}
      <MathLabel tex={F_TEX} x={X_F} y={EQ_Y} size={EQ_S} />
      <MathLabel tex="=" x={X_EQ} y={EQ_Y} size={EQ_S} />
      <MathLabel tex={B_TEX} x={X_B} y={EQ_Y} size={EQ_S} />
      <MathLabel tex={Q_TEX} x={X_Q} y={EQ_Y} size={EQ_S} />
      <MathLabel tex="+" x={X_PLUS} y={EQ_Y} size={EQ_S} />
      <MathLabel tex={R_TEX} x={X_R} y={EQ_Y} size={EQ_S} />

      {/* 넣은 값: 칸마다 그 아래 */}
      {STOPS.map((s) => (
        <Fade key={s.x} show={s.show(t)}>
          <MathLabel tex={`\\textcolor{function}{${f(s.x)}}`} x={X_F} y={VAL_Y} size={EQ_S} />
          <MathLabel tex="=" x={X_EQ} y={VAL_Y} size={EQ_S} />
          <MathLabel tex={`\\textcolor{data}{${s.x - 2}}`} x={X_B} y={VAL_Y} size={s.x === 2 ? Math.round(EQ_S + 6 * glow) : EQ_S} />
          <MathLabel tex="\times" x={X_TIMES} y={VAL_Y} size={EQ_S} />
          <MathLabel tex={`\\textcolor{algebra}{${q(s.x)}}`} x={X_Q} y={VAL_Y} size={EQ_S} />
          <MathLabel tex="+" x={X_PLUS} y={VAL_Y} size={EQ_S} />
          <MathLabel tex={R_TEX} x={X_R} y={VAL_Y} size={EQ_S} />
        </Fade>
      ))}

      {/* 직사각형: 세로 x − 2, 가로 x² + 2x + 1 */}
      <rect x={RX0} y={top} width={w} height={Math.max(h, 0)} style={{ fill: mix(C.surface, C.ink, 0.07), stroke: "none" }} />
      <line x1={RX0} x2={RX0 + w} y1={top} y2={top} style={{ stroke: C.algebra, strokeWidth: 2 }} />
      <line x1={RX0 + w} x2={RX0 + w} y1={top} y2={BASE} style={{ stroke: C.data, strokeWidth: 2 }} />
      <line x1={RX0} x2={RX0 + w} y1={BASE} y2={BASE} strokeLinecap="round" style={{ stroke: C.algebra, strokeWidth: 4 }} />
      <line x1={RX0} x2={RX0} y1={top} y2={BASE} strokeLinecap="round" style={{ stroke: C.data, strokeWidth: 4 }} />
      <MathLabel tex="x - 2" x={RX0 - 10} y={Math.min(BASE - h / 2, BASE - 14)} size={22} color={C.data} anchor="end" />
      <MathLabel tex="x^2 + 2x + 1" x={RX0 + w / 2} y={BASE + 20} size={22} color={C.algebra} />

      {/* 넓이 */}
      {AREA_NOTES.map((s) => (
        <Fade key={s.x} show={s.show(t)}>
          <Label x={RX0 + w / 2} y={BASE - h / 2} size={22} weight="bold">
            {`넓이 ${(s.x - 2) * q(s.x)}`}
          </Label>
        </Fade>
      ))}
      <Fade show={zeroNote}>
        <Label x={RX0 + w / 2} y={BASE - 22} size={20} weight="bold" color={C.data}>
          넓이 0
        </Label>
      </Fade>

      {/* 주황 넓이 3 */}
      <MathLabel tex="+" x={PLUS_X} y={BASE - R_SIDE / 2} size={24} color={C.inkSoft} />
      <rect
        x={R_X0}
        y={BASE - R_SIDE}
        width={R_SIDE}
        height={R_SIDE}
        style={{ fill: mix(C.surface, C.gold, 0.3 + 0.3 * glow), stroke: C.gold, strokeWidth: 2 + 2 * glow }}
      />
      <MathLabel tex="3" x={R_X0 + R_SIDE / 2} y={BASE - R_SIDE / 2} size={22} color={C.gold} />
      <Fade show={restNote}>
        <Label x={R_X0 + R_SIDE / 2} y={BASE - R_SIDE - 18} size={20} weight="bold" color={C.gold}>
          나머지
        </Label>
      </Fade>

      {/* 넣는 x */}
      <line x1={NL_X(2) - 20} x2={NL_X(4) + 20} y1={NL_Y} y2={NL_Y} style={{ stroke: C.inkFaint, strokeWidth: 2 }} />
      {[2, 3, 4].map((v) => (
        <g key={v}>
          <line x1={NL_X(v)} x2={NL_X(v)} y1={NL_Y - 6} y2={NL_Y + 6} style={{ stroke: C.inkFaint, strokeWidth: 2 }} />
          <MathLabel tex={`${v}`} x={NL_X(v)} y={NL_Y + 22} size={20} color={C.inkSoft} />
        </g>
      ))}
      <circle cx={NL_X(x)} cy={NL_Y} r={7} style={{ fill: C.brand, stroke: C.paper, strokeWidth: 2 }} />
      <MathLabel tex="x" x={NL_X(x)} y={NL_Y - 18} size={20} color={C.brand} />
    </g>
  );
}
