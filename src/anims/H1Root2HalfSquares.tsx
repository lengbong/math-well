/**
 * 고1 명제의 증명 — 귀류법: √2 = a/b(서로소)라고 가정하면 모순이 나온다.
 * 레슨(contradiction)과 같은 그림: 보라 정사각형 a² 하나 = 파란 정사각형 b² 둘(SetLogicParityGrid의 root2).
 * a² = 2b² → 파랑 둘이라 a²은 짝수 → a도 짝수, a = 2c로 보라를 4등분(c² 네 개)
 * → 4c² = 2b²를 반으로: 파랑 하나 b² = 보라 조각 둘 2c² → b도 짝수
 * → a, b가 둘 다 짝수라 '서로소'와 모순 → √2는 분수로 쓸 수 없다(무리수).
 * 정사각형은 크기를 나타내는 그림일 뿐(이런 a, b는 실제로 없다) — 점은 찍지 않는다.
 * 색은 위젯과 같다: a 쪽 보라, b 쪽 파랑, 모순은 빨강.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, Panel, alpha, ease, lerp, pulse, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { assume: 0, even: 3.5, again: 8, clash: 13, irr: 16.5, end: 20 };

export const meta: AnimMeta = {
  title: "√2 = a/b라고 가정하면 a도 b도 짝수가 되어 '서로소'와 부딪히니, √2는 분수로 쓸 수 없는 무리수예요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.assume, caption: "$\\sqrt{2} = \\frac{a}{b}$($a$, $b$는 서로소)라고 가정해요. 제곱하면 $a^2 = 2b^2$, 보라 하나가 파랑 둘이에요." },
    { at: T.even, caption: "$a^2$은 똑같은 $b^2$ 두 개라 짝수예요. 그래서 $a$도 짝수, $a = 2c$로 4등분해요." },
    { at: T.again, caption: "$4c^2 = 2b^2$을 반으로 나누면 $b^2 = 2c^2$, 같은 모양이 또 나와요. 그래서 $b$도 짝수예요." },
    { at: T.clash, caption: "$a$도 $b$도 짝수면 2로 약분돼요. 서로소라는 가정과 어긋나는 모순이에요." },
    { at: T.irr, caption: "가정에서 모순이 나왔으니 $\\sqrt{2}$는 분수로 쓸 수 없어요. $\\sqrt{2}$는 무리수예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

type Rect = { x: number; y: number; s: number };
const BASE = 260;
const A_SIDE = 140;
const B_SIDE = 99;
const C_SIDE = A_SIDE / 2;
const P_SQ: Rect = { x: 40, y: BASE - A_SIDE, s: A_SIDE };
const B1: Rect = { x: 250, y: BASE - B_SIDE, s: B_SIDE };
const B2: Rect = { x: 359, y: BASE - B_SIDE, s: B_SIDE };
/** 보라 4등분: 위 왼쪽, 위 오른쪽, 아래 왼쪽, 아래 오른쪽 */
const QUARTERS: Rect[] = [
  { x: P_SQ.x, y: P_SQ.y, s: C_SIDE },
  { x: P_SQ.x + C_SIDE, y: P_SQ.y, s: C_SIDE },
  { x: P_SQ.x, y: P_SQ.y + C_SIDE, s: C_SIDE },
  { x: P_SQ.x + C_SIDE, y: P_SQ.y + C_SIDE, s: C_SIDE },
];
/** 반으로 나눈 뒤: 파랑 하나는 왼쪽, 보라 조각 둘은 오른쪽 */
const B1_TO: Rect = { x: 60, y: BASE - B_SIDE, s: B_SIDE };
const Q_TO: Rect[] = [
  { x: 262, y: BASE - C_SIDE, s: C_SIDE },
  { x: 350, y: BASE - C_SIDE, s: C_SIDE },
];
const EQ_X = 215;

const LINE1 = 34;
const LINE2 = 76;

const lerpRect = (a: Rect, b: Rect, p: number): Rect => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), s: lerp(a.s, b.s, p) });

function Sq({ r, fill, stroke, tex, side, texColor, opacity = 1, sideOpacity = 1, texOpacity = 1 }: { r: Rect; fill: string; stroke: string; tex: string; side: string; texColor: string; opacity?: number; sideOpacity?: number; texOpacity?: number }) {
  if (opacity <= 0.001) return null;
  return (
    <g opacity={opacity < 0.999 ? r2(opacity) : undefined}>
      <rect x={r2(r.x)} y={r2(r.y)} width={r2(r.s)} height={r2(r.s)} style={{ fill, stroke, strokeWidth: 2.5 }} />
      <MathLabel tex={tex} x={r.x + r.s / 2} y={r.y + r.s / 2} size={22} color={texColor} opacity={texOpacity} />
      <MathLabel tex={side} x={r.x + r.s / 2} y={r.y + r.s + 17} size={20} color={texColor} opacity={sideOpacity} />
    </g>
  );
}

export default function H1Root2HalfSquares({ t }: AnimProps) {
  // 1. 가정 → 제곱 → 정사각형
  // 표지에서도 그림이 보이게 처음부터 흐리게 깔아 둔다
  const purpleIn = lerp(0.3, 1, seg(t, 0.4, 1.1, ease.out));
  const squared = seg(t, 1.2, 1.7);
  const bluesIn = lerp(0.3, 1, seg(t, 1.6, 2.5, ease.out));

  // 2. 파랑 둘 → a²은 짝수 → a = 2c, 4등분
  const twoGlow = [pulse(t, T.even + 0.3, 0.6), pulse(t, T.even + 0.8, 0.6)];
  const aEven = seg(t, T.even + 1.5, T.even + 1.9);
  const cut = seg(t, T.even + 2.2, T.even + 3.0, ease.inOut);
  const quarterLabels = seg(t, T.even + 3.0, T.even + 3.5);

  // 3. 반으로 나누기 → b² = 2c²
  const sub = seg(t, T.again + 0.2, T.again + 0.6); // 4c² = 2b²
  const pairGlow = pulse(t, T.again + 0.8, 0.9);
  const dropHalf = seg(t, T.again + 1.7, T.again + 2.2);
  const move = seg(t, T.again + 2.3, T.again + 3.3, ease.inOut);
  const half = seg(t, T.again + 3.0, T.again + 3.4); // b² = 2c²
  const bEven = seg(t, T.again + 3.7, T.again + 4.1);
  const movedSide = seg(t, T.again + 3.2, T.again + 3.5);

  // 4. 모순
  const bothGlow = [pulse(t, T.clash + 0.3, 0.7), pulse(t, T.clash + 0.7, 0.7)];
  const clash = seg(t, T.clash + 1.3, T.clash + 1.7);
  const strike = seg(t, T.clash + 1.6, T.clash + 2.2, ease.inOut);
  const clashWord = seg(t, T.clash + 2.3, T.clash + 2.7);

  // 5. 무리수
  const notFrac = seg(t, T.irr + 0.3, T.irr + 0.8);
  const dim = seg(t, T.irr + 0.6, T.irr + 1.2);
  const verdict = seg(t, T.irr + 1.0, T.irr + 1.5);

  const sceneOpacity = 1 - 0.75 * dim;

  // 보라 정사각형: 4등분 뒤에는 조각으로 그린다
  const whole = cut < 0.999;
  const purpleFill = alpha(C.algebraSoft, 0.9);
  const blueFill = alpha(C.functionSoft, 0.9);

  // 위 첫 줄: √2 = a/b → (모순 뒤) √2 ≠ a/b
  const f1 = 1 - notFrac;

  return (
    <g>
      {/* 첫 줄 */}
      <MathLabel tex="\sqrt{2} = \frac{a}{b}" x={92} y={LINE1} size={26} color={C.ink} opacity={f1} />
      <MathLabel tex="\sqrt{2} \neq \frac{a}{b}" x={92} y={LINE1} size={26} color={C.ink} opacity={notFrac} />
      <MathLabel tex="a^2 = 2b^2" x={330} y={LINE1} size={24} color={C.ink} opacity={squared * (1 - sub)} />
      <MathLabel tex="4c^2 = 2b^2" x={330} y={LINE1} size={24} color={C.ink} opacity={sub * (1 - half)} />
      <MathLabel tex="b^2 = 2c^2" x={330} y={LINE1} size={24} color={C.ink} opacity={half} />
      <Fade show={squared}>
        <Label x={208} y={LINE1 - 14} size={18} color={C.inkSoft}>
          제곱
        </Label>
        <line x1={180} y1={LINE1 + 2} x2={236} y2={LINE1 + 2} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
        <path d={`M 230 ${LINE1 - 3} L 237 ${LINE1 + 2} L 230 ${LINE1 + 7}`} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }} />
      </Fade>

      {/* 둘째 줄: 서로소(가정) · 짝수 */}
      <Label x={92} y={LINE2} size={18} color={clash > 0.001 ? C.bad : C.inkSoft} weight={clash > 0.5 ? "bold" : "medium"}>
        a, b는 서로소
      </Label>
      {strike > 0.001 && <line x1={42} y1={LINE2} x2={r2(lerp(42, 142, strike))} y2={LINE2} style={{ stroke: C.bad, strokeWidth: 2.5, strokeLinecap: "round" }} />}
      {[0, 1].map((k) => {
        const g = bothGlow[k];
        const x = k === 0 ? 300 : 400;
        return g > 0.001 ? <rect key={k} x={x - 46} y={LINE2 - 16} width={92} height={32} rx={8} style={{ fill: alpha(C.gold, 0.3 * g) }} /> : null;
      })}
      <MathLabel tex="a\text{는 짝수}" x={300} y={LINE2} size={20} color={C.algebra} opacity={aEven} />
      <MathLabel tex="b\text{도 짝수}" x={400} y={LINE2} size={20} color={C.function} opacity={bEven} />
      <Fade show={clashWord}>
        <Label x={92} y={LINE2 + 30} size={20} weight="bold" color={C.bad}>
          모순
        </Label>
      </Fade>

      {/* 정사각형 */}
      <g opacity={sceneOpacity < 0.999 ? r2(sceneOpacity) : undefined}>
        {/* 보라 a² */}
        {whole && purpleIn > 0.001 && (
          <g opacity={purpleIn < 0.999 ? r2(purpleIn) : undefined}>
            <Sq r={P_SQ} fill={purpleFill} stroke={C.algebra} tex="a^2" side="a" texColor={C.algebra} texOpacity={1 - quarterLabels} sideOpacity={1 - cut} />
            {cut > 0.001 && (
              <g>
                <line x1={P_SQ.x + C_SIDE} y1={P_SQ.y} x2={P_SQ.x + C_SIDE} y2={r2(P_SQ.y + A_SIDE * cut)} style={{ stroke: C.algebra, strokeWidth: 2, strokeDasharray: "6 4" }} />
                <line x1={P_SQ.x} y1={P_SQ.y + C_SIDE} x2={r2(P_SQ.x + A_SIDE * cut)} y2={P_SQ.y + C_SIDE} style={{ stroke: C.algebra, strokeWidth: 2, strokeDasharray: "6 4" }} />
              </g>
            )}
          </g>
        )}
        {!whole &&
          QUARTERS.map((q, k) => {
            const kept = k < 2;
            const r = kept ? lerpRect(q, Q_TO[k], move) : q;
            const op = kept ? 1 : 1 - dropHalf;
            return (
              <Sq
                key={k}
                r={r}
                fill={purpleFill}
                stroke={C.algebra}
                tex="c^2"
                side="c"
                texColor={C.algebra}
                opacity={op}
                texOpacity={quarterLabels}
                sideOpacity={kept ? movedSide : quarterLabels}
              />
            );
          })}
        {/* 위 두 조각 ↔ 파랑 하나 */}
        {pairGlow > 0.001 && (
          <g>
            <rect x={P_SQ.x - 4} y={P_SQ.y - 4} width={A_SIDE + 8} height={C_SIDE + 8} rx={4} style={{ fill: "none", stroke: C.gold, strokeWidth: 3, opacity: r2(pairGlow) }} />
            <rect x={B1.x - 4} y={B1.y - 4} width={B_SIDE + 8} height={B_SIDE + 8} rx={4} style={{ fill: "none", stroke: C.gold, strokeWidth: 3, opacity: r2(pairGlow) }} />
          </g>
        )}

        {/* = */}
        <MathLabel tex="=" x={EQ_X} y={BASE - 50} size={28} color={C.ink} opacity={bluesIn} />

        {/* 파랑 b² 둘 */}
        {[B1, B2].map((b, k) => {
          const g = twoGlow[k];
          const r = k === 0 ? lerpRect(B1, B1_TO, move) : b;
          const op = bluesIn * (k === 1 ? 1 - dropHalf : 1);
          return (
            <g key={k}>
              {g > 0.001 && <rect x={b.x - 6} y={b.y - 6} width={b.s + 12} height={b.s + 12} rx={6} style={{ fill: alpha(C.gold, 0.35 * g) }} />}
              <Sq r={r} fill={blueFill} stroke={C.function} tex="b^2" side="b" texColor={C.function} opacity={op} />
            </g>
          );
        })}
        <MathLabel tex="a = 2c" x={110} y={P_SQ.y - 16} size={20} color={C.algebra} opacity={cut * (1 - dropHalf)} />
      </g>

      {/* 결론 */}
      <Fade show={verdict}>
        <Panel x={130} y={150} w={220} h={64} />
        <MathLabel tex="\sqrt{2}\text{는 무리수}" x={240} y={182} size={28} color={C.ink} />
      </Fade>
    </g>
  );
}
