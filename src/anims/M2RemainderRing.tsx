/**
 * 중2 유리수와 순환소수 — 나머지 칸이 다 차면 고리가 된다(remainder ring).
 * 1 ÷ 7을 한 자리씩 나눈다. 왼쪽에는 한 걸음씩의 나눗셈(10 ÷ 7 = 1 ⋯ 3 …), 오른쪽에는 나머지가 될 수 있는
 * 칸(가운데 0, 둘레에 1~6). 나머지가 나올 때마다 그 칸에 불이 켜지고, 칸에서 칸으로 화살표가 남는다.
 * 0이 아닌 칸 여섯이 다 찬 뒤의 나머지 1은 이미 나온 수 → 다음 나눗셈은 처음과 같은 10 ÷ 7 → 같은 길을 또 돌아서
 * 몫 142857이 되풀이된다. 나눗셈의 수는 모두 실제 값이다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, MathLabel, add, measureTex, mix, polar, pulse, r2, scale, seg, sub, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, steps: 2.6, full: 9.0, again: 12.5, loop: 16.4, end: 19.5 };

export const meta: AnimMeta = {
  title: "1 ÷ 7의 나머지가 1로 돌아오면 같은 나눗셈이 되풀이되어 몫 142857이 되풀이돼요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "$1 \\div 7$은 몫 $0$, 나머지 $1$이에요. $7$로 나눈 나머지는 $0$부터 $6$ 중 하나예요." },
    { at: T.steps, caption: "나머지에 $0$을 붙여 또 $7$로 나눠요. 몫은 소수 자리에 쓰고, 나머지 칸에 불을 켜요." },
    { at: T.full, caption: "$0$이 아닌 나머지 칸 $6$개가 다 찼어요. 다음 나머지 $1$은 이미 켜진 칸이에요." },
    { at: T.again, caption: "나머지가 $1$이니 다음은 처음과 같은 $10 \\div 7$이에요. 그 뒤도 같은 길을 따라가요." },
    { at: T.loop, caption: "나머지가 같은 고리를 돌아서, 몫도 $142857$이 끝없이 되풀이돼요." },
  ],
  still: T.end,
};

/* ───── 나눗셈(실제 값) ───── */

/** 한 걸음: a ÷ 7 = q ⋯ r */
const LINES = [
  { a: 1, q: 0, r: 1 },
  { a: 10, q: 1, r: 3 },
  { a: 30, q: 4, r: 2 },
  { a: 20, q: 2, r: 6 },
  { a: 60, q: 8, r: 4 },
  { a: 40, q: 5, r: 5 },
  { a: 50, q: 7, r: 1 },
  { a: 10, q: 1, r: 3 },
];
/** 둘째 바퀴의 나머지(10 ÷ 7부터 다시) — 몫 1, 4, 2, 8, 5, 7 */
const LOOP_R = [3, 2, 6, 4, 5, 1];
const DIGITS = [1, 4, 2, 8, 5, 7, 1, 4, 2, 8, 5, 7];

/** 줄 i(1~7)가 나타나는 시각 */
const LINE_AT = [-1, 2.9, 4.05, 5.2, 6.35, 7.5, 9.3, 12.8];
/** 둘째 바퀴: 걸음 j(0~5)가 시작하는 시각 */
const LOOP_AT = [13.2, 13.65, 14.1, 14.55, 15.0, 15.45];
const MOVE = 0.55; // 첫 바퀴에서 칸 사이를 가는 시간
const LOOP_MOVE = 0.38; // 둘째 바퀴

/* ───── 자리 ───── */

const LIST_X = 24;
const LIST_Y0 = 86;
const LIST_DY = 25;
const LIST_SIZE = 20;

const READ_X = 24;
const READ_Y = 38;
const READ_SIZE = 26;
const READ_PREFIX = "1 \\div 7 = 0.";
const PREFIX_W = measureTex(READ_PREFIX, READ_SIZE).width;
const DIGIT_W = measureTex("0", READ_SIZE).width;
const digitX = (k: number) => READ_X + PREFIX_W + k * DIGIT_W; // k번째 숫자(0부터)의 왼쪽 끝

const RING_C: Pt = [372, 174];
const RING_R = 82;
const SEAT_R = 19;
/** 나머지 k(1~6)의 칸: 맨 위가 1, 시계 방향으로 2, 3, … */
const seatAt = (k: number): Pt => (k === 0 ? RING_C : polar(RING_C, RING_R, Math.PI / 2 - ((k - 1) * Math.PI) / 3));

/** 칸 a → 칸 b 화살표의 양 끝(칸 테두리에서 조금 떨어지게) */
function chord(a: number, b: number): [Pt, Pt] {
  const A = seatAt(a);
  const B = seatAt(b);
  const d = sub(B, A);
  const len = Math.hypot(d[0], d[1]);
  const u = scale(d, 1 / len);
  return [add(A, scale(u, SEAT_R + 4)), add(B, scale(u, -(SEAT_R + 4)))];
}
/** 첫 바퀴에 지나간 길(나머지 1 → 3 → 2 → 6 → 4 → 5 → 1) */
const PATH = [1, 3, 2, 6, 4, 5, 1];

/** 한 줄 전체(나머지까지) — 너비를 재는 데만 쓰고, 나머지는 따로 그린다(색을 바꾸려고) */
const lineTex = (i: number) => {
  const { a, q, r } = LINES[i];
  return `${a} \\div 7 = \\textcolor{number}{${q}} \\cdots ${r}`;
};
const headTex = (i: number) => {
  const { a, q } = LINES[i];
  return `${a} \\div 7 = \\textcolor{number}{${q}} \\cdots`;
};
const LINE_W = LINES.map((_, i) => measureTex(lineTex(i), LIST_SIZE).width);
const REM_W = measureTex("1", LIST_SIZE).width;
const lineY = (i: number) => LIST_Y0 + i * LIST_DY;
/** 나머지 숫자의 왼쪽 끝 */
const remX = (i: number) => LIST_X + LINE_W[i] - REM_W;

export default function M2RemainderRing({ t }: AnimProps) {
  // 줄 i가 나타나는 정도(줄 0은 처음부터)
  const lineIn = LINES.map((_, i) => (i === 0 ? 1 : seg(t, LINE_AT[i], LINE_AT[i] + 0.35)));
  // 첫 바퀴: 줄 i(1~6)의 몫 숫자와 칸 사이 이동
  const moveP = (i: number) => seg(t, LINE_AT[i] + 0.35, LINE_AT[i] + 0.35 + MOVE);
  const loopP = (j: number) => seg(t, LOOP_AT[j], LOOP_AT[j] + LOOP_MOVE);

  // 숫자 k(0~11)가 나타나는 정도
  const digitIn = DIGITS.map((_, k) => (k < 6 ? seg(t, LINE_AT[k + 1] + 0.35, LINE_AT[k + 1] + 0.6) : seg(t, LOOP_AT[k - 6] + 0.1, LOOP_AT[k - 6] + 0.35)));
  const dotsIn = seg(t, 15.85, 16.05);

  // 칸에 불: 나머지 k가 처음 나온 때
  const litOf = (k: number) => {
    const i = LINES.findIndex((l) => l.r === k);
    return i === 0 ? 1 : seg(t, LINE_AT[i] + 0.35 + MOVE - 0.15, LINE_AT[i] + 0.35 + MOVE);
  };
  // 이미 켜진 칸에 다시 온 나머지 1
  const repeatHit = seg(t, 10.2, 10.5);
  const repeatFlash = pulse(t, 10.35, 0.7);
  // 처음과 같은 나눗셈
  const sameLine = seg(t, 13.15, 13.5);
  // 고리
  const loopGlow = seg(t, 16.7, 17.3);
  const groups = seg(t, 16.9, 17.4);

  // 지금 칸과 움직이는 점
  let at = 1;
  let moving: Pt | null = null;
  for (let i = 1; i <= 6; i++) {
    const p = moveP(i);
    if (p >= 1) at = LINES[i].r;
    else if (p > 0) {
      moving = add(seatAt(LINES[i - 1].r), scale(sub(seatAt(LINES[i].r), seatAt(LINES[i - 1].r)), p));
      break;
    }
  }
  for (let j = 0; j < 6; j++) {
    const p = loopP(j);
    const from = j === 0 ? 1 : LOOP_R[j - 1];
    if (p >= 1) at = LOOP_R[j];
    else if (p > 0) {
      moving = add(seatAt(from), scale(sub(seatAt(LOOP_R[j]), seatAt(from)), p));
      break;
    }
  }
  // 둘째 바퀴에서 지나는 중인 화살표
  const loopOn = (j: number) => pulse(t, LOOP_AT[j], LOOP_MOVE + 0.2);

  return (
    <g>
      {/* ── 위: 1 ÷ 7 = 0.142857… ── */}
      {/* 되풀이되는 토막 — 아래에 묶음 표시 */}
      {[0, 6].map((k) => {
        const x0 = digitX(k) + 2;
        const x1 = digitX(k + 6) - 2;
        const y = READ_Y + 17;
        return (
          <Fade key={k} show={groups}>
            <polyline points={`${r2(x0)},${r2(y - 6)} ${r2(x0)},${r2(y)} ${r2(x1)},${r2(y)} ${r2(x1)},${r2(y - 6)}`} fill="none" strokeLinejoin="round" style={{ stroke: C.number, strokeWidth: 2.5 }} />
          </Fade>
        );
      })}
      <MathLabel tex={READ_PREFIX} x={READ_X} y={READ_Y} size={READ_SIZE} anchor="start" halo={false} />
      {DIGITS.map((d, k) => (
        <Fade key={k} show={digitIn[k]}>
          <MathLabel tex={String(d)} x={digitX(k)} y={READ_Y} size={READ_SIZE} anchor="start" color={C.number} halo={false} />
        </Fade>
      ))}
      <Fade show={dotsIn}>
        <MathLabel tex="\cdots" x={digitX(12) + 4} y={READ_Y} size={READ_SIZE} anchor="start" color={C.number} halo={false} />
      </Fade>

      {/* ── 왼쪽: 한 걸음씩의 나눗셈 ── */}
      {[1, 7].map((i) => (
        <Fade key={i} show={sameLine * lineIn[i]}>
          <rect x={LIST_X - 6} y={r2(lineY(i) - 14)} width={r2(LINE_W[i] + 12)} height={28} rx={7} style={{ fill: C.goodSoft, stroke: C.good, strokeWidth: 1.5 }} />
        </Fade>
      ))}
      {[0, 6].map((i) => (
        <Fade key={i} show={repeatHit * lineIn[i]}>
          <rect x={r2(remX(i) - 3)} y={r2(lineY(i) - 13)} width={r2(REM_W + 6)} height={26} rx={6} style={{ fill: C.goodSoft, stroke: C.good, strokeWidth: 1.5 }} />
        </Fade>
      ))}
      {LINES.map((l, i) => (
        <Fade key={i} show={lineIn[i]}>
          <MathLabel tex={headTex(i)} x={LIST_X} y={lineY(i)} size={LIST_SIZE} anchor="start" halo={false} />
          <MathLabel
            tex={String(l.r)}
            x={remX(i)}
            y={lineY(i)}
            size={LIST_SIZE}
            anchor="start"
            color={i === 0 || i === 6 ? mix(C.ink, C.good, repeatHit) : C.ink}
            halo={false}
          />
        </Fade>
      ))}

      {/* ── 오른쪽: 나머지 칸 ── */}
      {/* 지나간 길(첫 바퀴) */}
      {PATH.slice(1).map((b, i) => {
        const [p0, p1] = chord(PATH[i], b);
        const drawn = moveP(i + 1);
        const glow = Math.max(loopOn(i), loopGlow);
        return (
          drawn > 0.001 && (
            <Arrow
              key={i}
              from={p0}
              to={p1}
              progress={drawn}
              width={2 + glow}
              headSize={10}
              color={mix(C.inkFaint, C.number, glow)}
            />
          )
        );
      })}
      {/* 가운데 0 칸(나머지가 0이면 나눗셈이 끝난다) */}
      <circle cx={RING_C[0]} cy={RING_C[1]} r={SEAT_R} strokeDasharray="5 4" style={{ fill: C.surface, stroke: C.inkFaint, strokeWidth: 1.8 }} />
      <MathLabel tex="0" x={RING_C[0]} y={RING_C[1]} size={22} color={C.inkFaint} valign="middle" halo={false} />
      {[1, 2, 3, 4, 5, 6].map((k) => {
        const [x, y] = seatAt(k);
        const lit = litOf(k);
        const hit = k === 1 ? repeatHit : 0;
        return (
          <g key={k}>
            <circle
              cx={r2(x)}
              cy={r2(y)}
              r={SEAT_R + 3 * (k === 1 ? repeatFlash : 0)}
              style={{
                fill: mix(mix(C.surface, C.numberSoft, lit), C.goodSoft, hit),
                stroke: mix(mix(C.line, C.number, lit), C.good, hit),
                strokeWidth: 2 + hit,
              }}
            />
            <MathLabel tex={String(k)} x={x} y={y} size={22} color={mix(mix(C.inkFaint, C.number, lit), C.good, hit)} valign="middle" halo={false} />
          </g>
        );
      })}
      {/* 지금 칸 */}
      {moving ? (
        <circle cx={r2(moving[0])} cy={r2(moving[1])} r={7} style={{ fill: C.ink, stroke: C.paper, strokeWidth: 2 }} />
      ) : (
        <circle cx={r2(seatAt(at)[0])} cy={r2(seatAt(at)[1])} r={SEAT_R + 6} style={{ fill: "none", stroke: C.ink, strokeWidth: 2.5 }} />
      )}
    </g>
  );
}
