/**
 * 초6 분수의 나눗셈 ③ — 설탕 3/4 kg이 통의 2/5를 채웠을 때 한 통 가득(3/4 ÷ 2/5).
 * ① 2칸에 3/4 kg → 한 칸은 ÷2 ② 통 5칸 = 한 칸의 ×5 ③ ÷2 ×5 를 한 번에 쓰면 ×5/2(나누는 수를 뒤집은 수).
 * 오른쪽 식의 2와 5는 앞 줄에서 날아와 자리를 잡는다: 분자 2 → '÷2', 분모 5 → '×5' → 뒤집힌 분수 5/2.
 * - 식은 글자 하나하나를 kit의 수식 짜기와 같은 너비로 놓는다(분수 막대·분자·분모 자리도 kit와 같은 값).
 *   연산 기호 양옆만 조금 넓혀, 마지막에 두르는 금색 테가 옆 기호에 닿지 않게 한다.
 * 색: 채운 양(나누어지는 수) = 주황, 칸 수(나누는 수와 그 역수) = 보라 — 위젯 ReciprocalBars와 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Line, MathLabel, alpha, ease, lerp, mix, pulse, seg, stagger, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, half: 3.0, whole: 6.6, rewrite: 10.4, flip: 14.0, end: 17.4 };

export const meta: AnimMeta = {
  title: "분수로 나누기는 뒤집은 분수 곱하기",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "설탕 $\\frac{3}{4}$ kg이 통 5칸 중 2칸을 채웠어요. 통의 $\\frac{2}{5}$예요." },
    { at: T.half, caption: "2칸에 $\\frac{3}{4}$ kg이니 한 칸은 $\\frac{3}{4} \\div 2 = \\frac{3}{8}$ kg이에요." },
    { at: T.whole, caption: "한 칸의 5배가 통 가득: $\\frac{3}{8} \\times 5 = \\frac{15}{8}$ kg이에요." },
    { at: T.rewrite, caption: "$\\div 2 \\times 5$를 한 번에 쓰면 $\\times \\frac{5}{2}$예요. 2는 분모로, 5는 분자로 가요." },
    { at: T.flip, caption: "$\\div \\frac{2}{5}$는 $\\times \\frac{5}{2}$와 같아요. 나누는 분수를 뒤집어 곱해요." },
  ],
  still: T.end,
};

/* ───── 통 ───── */

const TX0 = 92; // 통 안쪽 왼쪽
const TW = 96;
const TX1 = TX0 + TW;
const BOTTOM = 264;
const LAYER = 36; // 한 칸(통의 1/5) 높이
const TOP = BOTTOM - 5 * LAYER;
const SUGAR = mix(C.numberSoft, C.number, 0.35);
const layerTop = (k: number) => BOTTOM - (k + 1) * LAYER;
const layerMid = (k: number) => BOTTOM - (k + 0.5) * LAYER;
const BRACE_X = TX0 - 8;

/* ───── 식: kit 수식 짜기와 같은 크기(글자 크기 S) ───── */

const S = 26;
const DIGIT = 0.5 * S;
const OP = 0.778 * S; // ÷ × = 의 너비
const FRAC1 = DIGIT + 0.2 * S; // 한 자리 분수
const FRAC2 = 2 * DIGIT + 0.2 * S; // 분자가 두 자리
const GAP = 0.36 * S; // ÷ × 양옆
const EQ = 0.4 * S; // = 양옆
const NUM_DY = 0.25 * S - 0.677 * S; // 분수 축 → 분자 기준선
const DEN_DY = 0.25 * S + 0.686 * S; // 분수 축 → 분모 기준선
const DIGIT_DY = 0.25 * S; // 수식 축 → 글자 기준선

const X0 = 248; // 둘째·셋째 줄의 '=' 왼쪽
const ROW = [72, 152, 232]; // 줄마다 수식 축

/** 너비 목록과 사이 간격으로 가운데 x들 */
function centers(x0: number, parts: readonly (readonly [number, number])[]) {
  const out: number[] = [];
  let x = x0;
  for (const [gap, w] of parts) {
    x += gap;
    out.push(x + w / 2);
    x += w;
  }
  return out;
}
// 첫 줄: 3/4 ÷ 2/5 (3/4을 아래 줄의 3/4과 세로로 맞춘다)
const R1 = centers(X0 + OP + EQ, [
  [0, FRAC1],
  [GAP, OP],
  [GAP, FRAC1],
]);
// 둘째 줄: = 3/4 ÷ 2 × 5
const R2 = centers(X0, [
  [0, OP],
  [EQ, FRAC1],
  [GAP, OP],
  [GAP, DIGIT],
  [GAP, OP],
  [GAP, DIGIT],
]);
// 셋째 줄: = 3/4 × 5/2 = 15/8
const R3 = centers(X0, [
  [0, OP],
  [EQ, FRAC1],
  [GAP, OP],
  [GAP, FRAC1],
  [EQ, OP],
  [EQ, FRAC2],
]);

/** 글자 하나(기준선 y) */
function Glyph({ tex, x, y, color = C.ink, opacity }: { tex: string; x: number; y: number; color?: Color; opacity?: number }) {
  return <MathLabel tex={tex} x={x} y={y} size={S} color={color} valign="baseline" opacity={opacity} />;
}

/** 분수 막대(가운데 x, 축 y, 분수 너비 w) */
function Bar({ x, y, w, color, progress = 1 }: { x: number; y: number; w: number; color: Color; progress?: number }) {
  const pad = 0.04 * S;
  return <Line from={[x - w / 2 + pad, y]} to={[x + w / 2 - pad, y]} width={0.06 * S} color={color} progress={progress} />;
}

/** 앞 줄의 글자가 날아가 새 자리를 잡는다(원래 글자는 제자리에 남는다). via: 둥글게 돌아가는 길의 당김점 */
function Flying({
  tex,
  from,
  to,
  via,
  p,
  color,
}: {
  tex: string;
  from: readonly [number, number];
  to: readonly [number, number];
  via: readonly [number, number];
  p: number;
  color: Color;
}) {
  if (p <= 0) return null;
  const s = ease.inOut(p);
  const a = (1 - s) * (1 - s);
  const b = 2 * s * (1 - s);
  const c = s * s;
  return (
    <Glyph
      tex={tex}
      x={a * from[0] + b * via[0] + c * to[0]}
      y={a * from[1] + b * via[1] + c * to[1]}
      color={color}
      opacity={Math.min(1, p * 5)}
    />
  );
}

function Tin() {
  const d = `M${TX0 - 2} ${TOP - 4}V${BOTTOM - 6}Q${TX0 - 2} ${BOTTOM + 2} ${TX0 + 6} ${BOTTOM + 2}H${TX1 - 6}Q${TX1 + 2} ${BOTTOM + 2} ${TX1 + 2} ${BOTTOM - 6}V${TOP - 4}`;
  return (
    <g>
      <rect x={TX0} y={TOP} width={TW} height={BOTTOM - TOP} style={{ fill: C.surface }} />
      <path d={d} fill="none" strokeLinejoin="round" style={{ stroke: C.inkSoft, strokeWidth: 2.5 }} />
      <rect x={TX0 - 8} y={TOP - 12} width={TW + 16} height={9} rx={4} style={{ fill: C.sunken, stroke: C.inkSoft, strokeWidth: 2 }} />
    </g>
  );
}

function SugarLayer({ y, opacity }: { y: number; opacity?: number }) {
  return <rect x={TX0} y={y} width={TW} height={LAYER} opacity={opacity} style={{ fill: SUGAR }} />;
}

export default function E6SugarTinFlip({ t }: AnimProps) {
  // 통 5칸 세기
  const count = (k: number) => stagger(t, T.start + 0.4, 0.35, 0.3, k);
  // ① 한 칸: ÷2
  const braceOut = seg(t, T.half + 0.1, T.half + 0.4);
  const split = seg(t, T.half + 0.3, T.half + 0.8);
  const oneLayer = seg(t, T.half + 0.8, T.half + 1.2);
  const row2a = seg(t, T.half + 1.2, T.half + 1.6);
  const fly2 = seg(t, T.half + 1.4, T.half + 2.4, ease.linear);
  // ② 통 가득: ×5
  const rise = (k: number) => stagger(t, T.whole + 0.3, 0.55, 0.6, k - 2);
  const row2b = seg(t, T.whole + 2.0, T.whole + 2.3);
  const fly5 = seg(t, T.whole + 2.1, T.whole + 3.0, ease.linear);
  const oneOut = seg(t, T.whole + 2.6, T.whole + 2.9);
  const full = seg(t, T.whole + 2.9, T.whole + 3.4);
  // ③ 뒤집기: 2는 아래로 먼저, 5는 위로 나중에
  const row3a = seg(t, T.rewrite + 0.2, T.rewrite + 0.6);
  const flipTwo = seg(t, T.rewrite + 0.6, T.rewrite + 1.5, ease.linear);
  const flipFive = seg(t, T.rewrite + 1.2, T.rewrite + 2.1, ease.linear);
  const bar3 = seg(t, T.rewrite + 2.0, T.rewrite + 2.4);
  // ④ 같은 답
  const row3b = seg(t, T.flip + 0.2, T.flip + 0.7);
  const mark = seg(t, T.flip + 0.8, T.flip + 1.3);
  const glow = pulse(t, T.half + 0.3, 0.9);

  const y1 = ROW[0];
  const y2 = ROW[1];
  const y3 = ROW[2];
  // 날아갈 출발·도착(기준선)
  const num1: [number, number] = [R1[2], y1 + NUM_DY];
  const den1: [number, number] = [R1[2], y1 + DEN_DY];
  const two2: [number, number] = [R2[3], y2 + DIGIT_DY];
  const five2: [number, number] = [R2[5], y2 + DIGIT_DY];
  const num3: [number, number] = [R3[3], y3 + NUM_DY];
  const den3: [number, number] = [R3[3], y3 + DEN_DY];

  return (
    <g>
      <Tin />
      {/* 처음 설탕: 2칸 */}
      <SugarLayer y={layerTop(0)} />
      <SugarLayer y={layerTop(1)} />
      {/* 한 칸씩 더 올린 설탕 */}
      {[2, 3, 4].map((k) => {
        const p = rise(k);
        if (p <= 0) return null;
        return <SugarLayer key={k} y={lerp(layerTop(1), layerTop(k), ease.inOut(p))} opacity={Math.min(1, p * 5)} />;
      })}
      {/* 칸 나눔(보라 점선) */}
      {[1, 2, 3, 4].map((k) => (
        <line key={k} x1={TX0} x2={TX1} y1={layerTop(k - 1)} y2={layerTop(k - 1)} strokeDasharray="5 4" style={{ stroke: alpha(C.algebra, 0.7), strokeWidth: 1.6 }} />
      ))}
      {/* 2칸 사이를 반으로: 진하게 */}
      <Line from={[TX0, layerTop(0)]} to={[TX1, layerTop(0)]} progress={split} width={2.5} color={C.algebra} />
      <Fade show={glow}>
        <rect x={TX0 - 4} y={layerTop(1) - 4} width={TW + 8} height={2 * LAYER + 8} rx={6} style={{ fill: "none", stroke: C.gold, strokeWidth: 2.5 }} />
      </Fade>
      {/* 칸 번호 */}
      {[0, 1, 2, 3, 4].map((k) => (
        <Fade key={k} show={count(k)}>
          <MathLabel tex={String(k + 1)} x={TX0 + TW / 2} y={layerMid(k)} size={20} color={C.algebra} valign="middle" />
        </Fade>
      ))}

      {/* 양 묶음: 3/4 kg → 한 칸 3/8 kg → 통 가득 15/8 kg */}
      <Fade show={1 - braceOut}>
        <Brace from={[BRACE_X, layerTop(1)]} to={[BRACE_X, BOTTOM]} depth={10} color={C.number} tex="\frac{3}{4}\text{ kg}" labelSize={20} />
      </Fade>
      <Fade show={oneLayer * (1 - oneOut)}>
        <Brace from={[BRACE_X, layerTop(0)]} to={[BRACE_X, BOTTOM]} depth={8} color={C.number} tex="\frac{3}{8}\text{ kg}" labelSize={20} />
      </Fade>
      <Fade show={full}>
        <Brace from={[BRACE_X, TOP]} to={[BRACE_X, BOTTOM]} depth={12} color={C.ink} tex="\frac{15}{8}\text{ kg}" labelSize={20} />
      </Fade>

      {/* 첫 줄: 3/4 ÷ 2/5 */}
      <MathLabel tex="\frac{3}{4}" x={R1[0]} y={y1} size={S} color={C.number} />
      <MathLabel tex="\div" x={R1[1]} y={y1} size={S} />
      <Glyph tex="2" x={num1[0]} y={num1[1]} color={C.algebra} />
      <Bar x={R1[2]} y={y1} w={FRAC1} color={C.algebra} />
      <Glyph tex="5" x={den1[0]} y={den1[1]} color={C.algebra} />

      {/* 둘째 줄: = 3/4 ÷ 2 × 5 */}
      <Fade show={row2a}>
        <MathLabel tex="=" x={R2[0]} y={y2} size={S} />
        <MathLabel tex="\frac{3}{4}" x={R2[1]} y={y2} size={S} color={C.number} />
        <MathLabel tex="\div" x={R2[2]} y={y2} size={S} />
      </Fade>
      <Flying tex="2" from={num1} to={two2} via={[num1[0] + 50, 36]} p={fly2} color={C.algebra} />
      <Fade show={row2b}>
        <MathLabel tex="\times" x={R2[4]} y={y2} size={S} />
      </Fade>
      <Flying tex="5" from={den1} to={five2} via={[den1[0] + 40, 122]} p={fly5} color={C.algebra} />

      {/* 셋째 줄: = 3/4 × 5/2 = 15/8 */}
      <Fade show={row3a}>
        <MathLabel tex="=" x={R3[0]} y={y3} size={S} />
        <MathLabel tex="\frac{3}{4}" x={R3[1]} y={y3} size={S} color={C.number} />
        <MathLabel tex="\times" x={R3[2]} y={y3} size={S} />
      </Fade>
      <Flying tex="2" from={two2} to={den3} via={[two2[0] + 16, 212]} p={flipTwo} color={C.algebra} />
      <Flying tex="5" from={five2} to={num3} via={[five2[0] + 4, 206]} p={flipFive} color={C.algebra} />
      <Bar x={R3[3]} y={y3} w={FRAC1} color={C.algebra} progress={bar3} />
      <Fade show={row3b}>
        <MathLabel tex="=" x={R3[4]} y={y3} size={S} />
        <MathLabel tex="\frac{15}{8}" x={R3[5]} y={y3} size={S} />
      </Fade>

      {/* 나누는 분수와 뒤집은 분수 */}
      <Fade show={mark}>
        {[y1, y3].map((y, i) => (
          <rect key={y} x={(i === 0 ? R1[2] : R3[3]) - 14} y={y - 33} width={28} height={62} rx={7} style={{ fill: "none", stroke: C.gold, strokeWidth: 2.5 }} />
        ))}
      </Fade>
    </g>
  );
}
