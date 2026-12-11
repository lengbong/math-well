/**
 * 중1 문자의 사용과 식의 값 — 과자 상자(letter boxes).
 * 과자가 똑같이 든 상자 3개와 낱개 2개. 상자 속 수를 모르니 이름표 x를 붙이고, 그림을 그대로 옮겨
 * 3 × x + 2를 만든다. 상자를 열면(4개씩, 7개씩) 그 수가 x 자리로 내려가 식의 값 14, 23이 나온다.
 * 상자 속 수가 바뀌어도 식은 그대로다. 상자·x는 보라, 과자·낱개 수는 주황(위젯 MysteryBoxExpression과 같은 색).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, MathLabel, Panel, clamp01, ease, lerp, measureTex, mix, pulse, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { scene: 0, name: 2.5, build: 5, four: 8.5, seven: 12, sum: 15.5, end: 18.5 };

export const meta: AnimMeta = {
  title: "상자 속 수를 몰라도 과자 수를 식으로 말해요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.scene, caption: "과자 상자 3개와 낱개 2개예요. 상자마다 과자가 똑같이 들었는데, 몇 개인지는 몰라요." },
    { at: T.name, caption: "모르는 수 자리에 이름표 $x$를 붙여요. 세 상자 모두 같은 $x$예요." },
    { at: T.build, caption: "상자 3개는 $3 \\times x$개, 낱개 2개를 더하면 과자는 모두 $3 \\times x + 2$개예요." },
    { at: T.four, caption: "열어 보니 4개씩이에요. $x$ 자리에 4를 넣으면 $3 \\times 4 + 2 = 14$, 14개예요." },
    { at: T.seven, caption: "7개씩이었다면 $x$ 자리에 7을 넣어요. $3 \\times 7 + 2 = 23$, 23개예요." },
    { at: T.sum, caption: "상자 속 수가 바뀌어도 식 $3 \\times x + 2$는 그대로예요. 수를 넣으면 과자 수가 나와요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const BOX_X = [70, 180, 290];
const BW = 92;
const BODY_TOP = 64;
const BODY_H = 62;
const BODY_MID = BODY_TOP + BODY_H / 2;
const LID_H = 14;
const LID_TOP = BODY_TOP - LID_H + 2;
const LOOSE: Pt[] = [
  [392, 105],
  [438, 105],
];

/** 상자 안 과자 자리(상자 가운데 기준) */
const IN4: Pt[] = [
  [-15, -13],
  [15, -13],
  [-15, 14],
  [15, 14],
];
const IN7: Pt[] = [
  [-33, -13],
  [-11, -13],
  [11, -13],
  [33, -13],
  [-22, 14],
  [0, 14],
  [22, 14],
];

/* ───── 식 글자 ───── */

const S = 36;
const GAP = 10;
type Tok = { tex: string; w: number };
const tok = (tex: string): Tok => ({ tex, w: measureTex(tex, S).width });

/** 글자 조각을 가로로 늘어놓았을 때 저마다의 가운데 x */
function layout(list: Tok[], cx: number): number[] {
  const total = list.reduce((s, k) => s + k.w, 0) + GAP * (list.length - 1);
  let x = cx - total / 2;
  return list.map((k) => {
    const c = x + k.w / 2;
    x += k.w + GAP;
    return c;
  });
}

const EXPR = ["3", "\\times", "x", "+", "2"].map(tok);
const EXPR_COLOR = [C.ink, C.ink, C.algebra, C.ink, C.number];
const ROW_Y = 230;
const SPREAD_Y = 174;
const SHORT = layout(EXPR, 240);
const FULL14 = layout([...EXPR, tok("="), tok("14")], 240);
const FULL23 = layout([...EXPR, tok("="), tok("23")], 240);
/** 그림 바로 밑: 상자 셋 밑에 3 × x, 사이에 +, 낱개 밑에 2 */
const SPREAD = [...layout(EXPR.slice(0, 3), 180), 355, 415];

const SOFT_BOX = (k: number) => mix(C.surface, C.algebra, k);
const CHIP = mix(C.number, C.ink, 0.45);

function Cookie({ at, r }: { at: Pt; r: number }) {
  const [x, y] = at;
  return (
    <g>
      <circle cx={r2(x)} cy={r2(y)} r={r} style={{ fill: C.numberSoft, stroke: C.number, strokeWidth: 2 }} />
      <circle cx={r2(x - r * 0.35)} cy={r2(y - r * 0.25)} r={r2(r * 0.17)} style={{ fill: CHIP }} />
      <circle cx={r2(x + r * 0.32)} cy={r2(y - r * 0.08)} r={r2(r * 0.15)} style={{ fill: CHIP }} />
      <circle cx={r2(x - r * 0.04)} cy={r2(y + r * 0.4)} r={r2(r * 0.16)} style={{ fill: CHIP }} />
    </g>
  );
}

/** 상자 하나: open 0 → 1이면 뚜껑이 들리고 앞면이 비쳐 안의 과자가 보인다 */
function Box({ cx, open, x, bump, c4, c7 }: { cx: number; open: number; x: number; bump: number; c4: number; c7: number }) {
  const left = cx - BW / 2;
  const front = 1 - open;
  return (
    <g>
      <rect x={r2(left)} y={BODY_TOP} width={BW} height={BODY_H} rx={6} style={{ fill: SOFT_BOX(lerp(0.24, 0.07, open)), stroke: C.algebra, strokeWidth: 2.5 }} />
      <Fade show={c4}>
        {IN4.map(([dx, dy], i) => (
          <Cookie key={i} at={[cx + dx, BODY_MID + dy]} r={11} />
        ))}
      </Fade>
      <Fade show={c7}>
        {IN7.map(([dx, dy], i) => (
          <Cookie key={i} at={[cx + dx, BODY_MID + dy]} r={9.5} />
        ))}
      </Fade>
      <Fade show={(1 - x) * front}>
        <Label x={cx} y={BODY_MID} size={34 + 8 * bump} weight="bold" color={C.inkSoft} halo={false}>
          ?
        </Label>
      </Fade>
      <Fade show={x * front}>
        <MathLabel tex="x" x={cx} y={BODY_MID} size={38 + 8 * bump} color={C.algebra} halo={false} valign="middle" />
      </Fade>
      <g transform={`translate(0 ${r2(-10 * open)}) rotate(${r2(-20 * open)} ${r2(left - 4)} ${LID_TOP + LID_H})`}>
        <rect x={r2(left - 4)} y={LID_TOP} width={BW + 8} height={LID_H} rx={4} style={{ fill: SOFT_BOX(0.42), stroke: C.algebra, strokeWidth: 2.5 }} />
      </g>
    </g>
  );
}

export default function M1LetterBoxes({ t }: AnimProps) {
  // 1. 모르는 수: 물음표가 차례로 두근
  const qBump = [pulse(t, 0.3, 0.7), pulse(t, 0.75, 0.7), pulse(t, 1.2, 0.7)];
  // 2. 이름표 x
  const named = BOX_X.map((_, i) => stagger(t, 2.7, 0.35, 0.6, i));
  const xBump = pulse(t, 4.0, 0.6);
  // 3. 식 세우기
  const brace = seg(t, 5.2, 5.7) * (1 - seg(t, 6.9, 7.3));
  const showA = seg(t, 5.5, 6.0);
  const showTwo = seg(t, 5.8, 6.3);
  const showPlus = seg(t, 6.2, 6.6);
  const gather = seg(t, 6.9, 7.9);
  // 4·5·6. 열고 닫기
  const open = seg(t, 8.7, 9.3) - seg(t, 12.1, 12.6) + seg(t, 12.9, 13.5) - seg(t, 15.6, 16.1);
  const c4 = seg(t, 9.0, 9.5) - seg(t, 12.1, 12.4);
  const c7 = seg(t, 13.2, 13.7) - seg(t, 15.6, 15.9);
  const glow = pulse(t, 9.6, 0.6) + pulse(t, 13.75, 0.5);
  const fly4 = seg(t, 9.9, 10.7);
  const back4 = seg(t, 12.1, 12.5);
  const fly7 = seg(t, 13.9, 14.6);
  const back7 = seg(t, 15.6, 16.0);
  const e14 = seg(t, 10.9, 11.4, ease.out) - back4;
  const e23 = seg(t, 14.7, 15.1, ease.out) - back7;
  const memo1 = seg(t, 16.2, 16.7);
  const memo2 = seg(t, 16.5, 17.0);
  const shine = pulse(t, 17.3, 0.8);

  const eqVis = Math.max(e14, e23);
  const full = e23 > 0 ? FULL23 : FULL14;
  const rowX = (i: number) => lerp(SHORT[i], full[i], eqVis);
  const tokX = (i: number) => lerp(SPREAD[i], rowX(i), gather);
  const tokY = lerp(SPREAD_Y, ROW_Y, gather);
  const tokShow = [showA, showA, showA, showPlus, showTwo];

  // x 자리에 들어간 수
  const v4 = clamp01(fly4 * 4) * (1 - back4);
  const v7 = clamp01(fly7 * 4) * (1 - back7);
  const xGone = seg(t, 10.2, 10.6) * (1 - back4) + seg(t, 14.2, 14.6) * (1 - back7);
  const slot: Pt = [rowX(2), ROW_Y];
  const from: Pt = [BOX_X[1], BODY_TOP + BODY_H + 16];
  const fly = (p: number): Pt => [lerp(from[0], slot[0], ease.inOut(p)), lerp(from[1], slot[1], ease.inOut(p))];

  const exprW = SHORT[4] + EXPR[4].w / 2 - (SHORT[0] - EXPR[0].w / 2);

  return (
    <g>
      {/* 상자 셋과 낱개 둘 */}
      {BOX_X.map((cx, i) => (
        <Box key={i} cx={cx} open={open} x={named[i]} bump={qBump[i] + xBump} c4={c4} c7={c7} />
      ))}
      {LOOSE.map((p, i) => (
        <Cookie key={i} at={p} r={15} />
      ))}

      {/* 그림 → 식 */}
      <Fade show={brace}>
        <Brace from={[24, 140]} to={[336, 140]} depth={12} color={C.algebra} />
        <Brace from={[374, 140]} to={[456, 140]} depth={12} color={C.number} />
      </Fade>
      <Fade show={shine}>
        <Panel x={240 - exprW / 2 - 16} y={ROW_Y - 28} w={exprW + 32} h={56} r={14} fill={C.goldSoft} stroke={C.gold} />
      </Fade>
      <Fade show={glow}>
        <circle cx={r2(slot[0])} cy={ROW_Y} r={24} style={{ fill: C.goldSoft, stroke: C.gold, strokeWidth: 2 }} />
      </Fade>
      {EXPR.map((k, i) => (
        <Fade key={i} show={tokShow[i] * (i === 2 ? 1 - xGone : 1)}>
          <MathLabel tex={k.tex} x={tokX(i)} y={tokY} size={S} color={EXPR_COLOR[i]} />
        </Fade>
      ))}
      <Fade show={v4}>
        <MathLabel tex="4" x={fly(fly4)[0]} y={fly(fly4)[1]} size={S} color={C.number} />
      </Fade>
      <Fade show={v7}>
        <MathLabel tex="7" x={fly(fly7)[0]} y={fly(fly7)[1]} size={S} color={C.number} />
      </Fade>
      <Fade show={e14}>
        <MathLabel tex="=" x={FULL14[5]} y={ROW_Y} size={S} />
        <MathLabel tex="14" x={FULL14[6]} y={ROW_Y} size={S} />
      </Fade>
      <Fade show={e23}>
        <MathLabel tex="=" x={FULL23[5]} y={ROW_Y} size={S} />
        <MathLabel tex="23" x={FULL23[6]} y={ROW_Y} size={S} />
      </Fade>

      {/* 넣어 본 수 */}
      <Fade show={memo1}>
        <MathLabel tex="\textcolor{algebra}{x} = \textcolor{number}{4} \;\to\; 14" x={150} y={278} size={26} color={C.inkSoft} />
      </Fade>
      <Fade show={memo2}>
        <MathLabel tex="\textcolor{algebra}{x} = \textcolor{number}{7} \;\to\; 23" x={330} y={278} size={26} color={C.inkSoft} />
      </Fade>
    </g>
  );
}
