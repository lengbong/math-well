/**
 * 중1 일차방정식의 풀이 — 이항(transpose jump).
 * 2x + 3 = 9에서 +3을 없애려고 양변에서 3을 뺀다(2x + 3 − 3 = 9 − 3). 왼쪽의 +3과 −3은 0이 되어 사라지고
 * 2x = 9 − 3이 남는다. 처음 식과 견주면 +3이 등호를 건너가며 −3이 된 셈이다 — 이항은 양변에서 같은 수를 빼는 일을
 * 줄여 쓴 것. 날아가는 +3의 세로 획이 줄어들어 −가 된다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Brace, C, Fade, Label, Line, MathLabel, lerp, measureTex, pathOf, pulse, r2, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, both: 3, cancel: 6.5, jump: 10.5, sum: 14.5, end: 17.5 };

export const meta: AnimMeta = {
  title: "이항은 양변에서 같은 수를 빼는 일이에요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "$2x + 3 = 9$에서 $x$만 남기려면 왼쪽의 $+3$을 없애야 해요." },
    { at: T.both, caption: "양변에서 똑같이 3을 빼요. $2x + 3 - 3 = 9 - 3$, 등식의 성질이에요." },
    { at: T.cancel, caption: "왼쪽의 $+3$과 $-3$은 합이 0이라 사라지고 $2x = 9 - 3$이 남아요." },
    { at: T.jump, caption: "처음 식과 견주면 $+3$이 등호를 건너가며 $-3$으로 바뀐 셈이에요." },
    { at: T.sum, caption: "이것이 이항이에요. 양변에서 같은 수를 빼는 일을 한 번에 줄여 쓴 거예요." },
  ],
  still: T.end,
};

/* ───── 식 글자 ───── */

const S = 36;
const GAP = 10;
type Tok = { tex: string; w: number; color: Color };
const tok = (tex: string, color: Color = C.ink): Tok => ({ tex, w: measureTex(tex, S).width, color });

/** 등호(eq번째 글자)의 가운데를 EQX에 맞춰 늘어놓은 저마다의 가운데 x — 줄마다 등호가 위아래로 맞는다 */
function layout(list: Tok[], eq: number): number[] {
  const xs: number[] = [];
  xs[eq] = EQX;
  for (let i = eq - 1; i >= 0; i--) xs[i] = xs[i + 1] - list[i + 1].w / 2 - GAP - list[i].w / 2;
  for (let i = eq + 1; i < list.length; i++) xs[i] = xs[i - 1] + list[i - 1].w / 2 + GAP + list[i].w / 2;
  return xs;
}

const EQX = 262;
const ROW_A = 92;
const ROW_B = 196;
const A = [tok("2x", C.algebra), tok("+"), tok("3"), tok("="), tok("9")];
const B = [tok("2x", C.algebra), tok("+"), tok("3"), tok("-", C.gold), tok("3", C.gold), tok("="), tok("9"), tok("-", C.gold), tok("3", C.gold)];
const CC = [tok("2x", C.algebra), tok("="), tok("9"), tok("-", C.gold), tok("3", C.gold)];
const AX = layout(A, 3);
const BX = layout(B, 5);
const CX = layout(CC, 1);
/** A의 글자 i가 B에서 가는 자리 */
const A_TO_B = [0, 1, 2, 5, 6];
/** B에서 남는 글자 → C의 자리 */
const B_TO_C: Record<number, number> = { 0: 0, 5: 1, 6: 2, 7: 3, 8: 4 };

/** 날아가는 +3: A의 +에서 위로 떠올라 등호 위를 지나 C의 −로(3차 베지어) */
const FLY: Pt[] = [
  [AX[1], ROW_A],
  [AX[1], ROW_A - 82],
  [CX[3] + 18, ROW_A - 82],
  [CX[3], ROW_B],
];
const bez = (p: number): Pt => {
  const q = 1 - p;
  const w = [q * q * q, 3 * q * q * p, 3 * q * p * p, p * p * p];
  return [w.reduce((s, k, i) => s + k * FLY[i][0], 0), w.reduce((s, k, i) => s + k * FLY[i][1], 0)];
};
const SIGN_TO_DIGIT = AX[2] - AX[1];

/** 직접 그린 ± 기호: flat 0이면 +, 1이면 − */
function Sign({ at, flat, color }: { at: Pt; flat: number; color: Color }) {
  const [x, y] = at;
  const h = 11;
  const v = h * (1 - flat);
  return (
    <g>
      <Line from={[x - h, y]} to={[x + h, y]} color={color} width={2.6} />
      {v > 0.3 ? <Line from={[x, y - v]} to={[x, y + v]} color={color} width={2.6} /> : null}
    </g>
  );
}

export default function M1TransposeJump({ t }: AnimProps) {
  // 1. 처음 식
  const glowA = pulse(t, 0.6, 1.0) + pulse(t, 15.3, 0.8);
  // 2. 양변에서 3 빼기
  const copy = seg(t, 3.2, 4.2);
  const minusL = seg(t, 4.3, 4.8);
  const minusR = seg(t, 4.6, 5.1);
  // 3. 0이 되어 사라지기
  const brace = seg(t, 6.7, 7.1) - seg(t, 8.6, 8.9);
  const vanish = seg(t, 8.0, 8.6);
  const close = seg(t, 8.8, 9.7);
  // 4. 건너가기
  const ghost = seg(t, 10.6, 10.9) - seg(t, 12.6, 12.9);
  const fly = seg(t, 11.0, 12.6);
  const flat = seg(t, 11.6, 12.0);
  const land = pulse(t, 12.6, 0.6) + pulse(t, 15.9, 0.8);
  const tag = seg(t, 12.8, 13.2);
  // 5. 정리
  const motto = seg(t, 14.7, 15.2);

  // 자취는 + 바로 위(0.07)에서 시작해 글자 바로 위(0.93)에서 멈춘다 — 처음 식과 내려앉은 −3을 가리지 않게
  const TRAIL_START = 0.07;
  const TRAIL_END = 0.93;
  const trailP = Math.min(fly, TRAIL_END);
  const trail: Pt[] = [];
  const n = Math.max(1, Math.round(30 * (trailP - TRAIL_START)));
  for (let i = 0; i <= n; i++) trail.push(bez(TRAIL_START + ((trailP - TRAIL_START) * i) / n));
  const flyAt = bez(fly);

  // B 줄 글자의 자리(복사해 내려온 A 글자 + 새로 놓인 −3 두 쌍), 3장에서 C 자리로
  const bTok = B.map((k, j) => {
    const fromA = A_TO_B.indexOf(j);
    let x = BX[j];
    let y = ROW_B;
    let show = 1;
    if (fromA >= 0) {
      x = lerp(AX[fromA], BX[j], copy);
      y = lerp(ROW_A, ROW_B, copy);
      show = copy > 0 ? 1 : 0;
    } else show = j <= 4 ? minusL : minusR;
    if (j >= 1 && j <= 4) show *= 1 - vanish;
    if (B_TO_C[j] !== undefined) x = lerp(x, CX[B_TO_C[j]], close);
    return { k, x, y, show };
  });

  return (
    <g>
      {/* 처음 식 */}
      <Fade show={glowA}>
        <rect x={r2(AX[1] - 18)} y={ROW_A - 24} width={r2(AX[2] - AX[1] + 36)} height={48} rx={10} style={{ fill: C.goldSoft, stroke: C.gold, strokeWidth: 2 }} />
      </Fade>
      {A.map((k, i) => (
        <MathLabel key={i} tex={k.tex} x={AX[i]} y={ROW_A} size={S} color={k.color} />
      ))}

      {/* 양변에서 3 빼기 → 2x = 9 − 3 */}
      <Fade show={land}>
        <rect x={r2(CX[3] - 18)} y={ROW_B - 24} width={r2(CX[4] - CX[3] + 36)} height={48} rx={10} style={{ fill: C.goldSoft, stroke: C.gold, strokeWidth: 2 }} />
      </Fade>
      {bTok.map(({ k, x, y, show }, j) => (
        <Fade key={j} show={show}>
          <MathLabel tex={k.tex} x={x} y={y} size={S} color={k.color} />
        </Fade>
      ))}
      <Fade show={brace}>
        <Brace from={[BX[1] - 14, ROW_B + 26]} to={[BX[4] + 12, ROW_B + 26]} depth={10} color={C.inkSoft} tex="0" labelSize={26} />
      </Fade>

      {/* 건너가는 +3 */}
      {fly > TRAIL_START ? <path d={pathOf(trail)} style={{ fill: "none", stroke: C.gold, strokeWidth: 2, strokeDasharray: "6 6" }} /> : null}
      <Fade show={fly >= TRAIL_END ? 1 : 0}>
        <Arrow from={bez(TRAIL_END - 0.04)} to={bez(TRAIL_END)} color={C.gold} width={2} headSize={11} />
      </Fade>
      <Fade show={ghost}>
        <Sign at={flyAt} flat={flat} color={C.gold} />
        <MathLabel tex="3" x={flyAt[0] + SIGN_TO_DIGIT} y={flyAt[1]} size={S} color={C.gold} />
      </Fade>
      <Fade show={tag}>
        <Label x={CX[4] + 26} y={(ROW_A + ROW_B) / 2 - 8} size={20} color={C.gold} anchor="start" weight="bold">
          이항
        </Label>
      </Fade>

      <Fade show={motto}>
        <Label x={240} y={268} size={21} color={C.inkSoft}>
          이항 = 양변에서 같은 수를 빼기
        </Label>
      </Fade>
    </g>
  );
}
