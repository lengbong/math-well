/**
 * 초6 기초 다지기 약수와 배수 — 약수는 짝을 지어 나온다(divisor-pairs).
 * 사탕 24개를 3줄(3명) × 8개로 놓은 직사각형을 돌려 세우면 8줄(8명) × 3개 — 같은 직사각형이라 3을 찾으면 짝인 8도 찾는다.
 * 사람 수를 1, 2, 3, 4명으로 늘리면 사탕이 새 직사각형으로 다시 늘어서고, 아래 무지개에 짝(1·24, 2·12, 3·8, 4·6)이 이어진다.
 * 5명은 4개가 남고, 6명은 이미 찾은 4와 6의 짝 — 짝이 가운데에서 만나면 다 찾은 것이다.
 * 사탕 i는 끝까지 같은 사탕이다: 직사각형이 바뀌면 줄 순서(왼→오, 위→아래)대로 새 자리로 옮겨 간다.
 * 색: 사탕·짝을 잇는 선 = 주황(수와 연산), 찾은 약수 = 초록(위젯의 '찾은 약수'와 같은 색), 남은 사탕 = 빨강.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, Brace, C, Fade, Label, MathLabel, ease, lerp, lerpPoint, mix, pathOf, pulse, r2, rotate, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, turn: 2.8, pairs: 6.6, five: 12.7, six: 15.3, all: 17.6, end: 20 };

export const meta: AnimMeta = {
  title: "사탕 24개를 늘어놓은 직사각형을 돌리면 약수가 둘씩 짝을 지어 나오고, 짝이 가운데에서 만나면 다 찾은 것이에요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "사탕 24개를 3명에게 나누면 한 사람이 8개씩, 3줄이 돼요." },
    { at: T.turn, caption: "직사각형을 돌려 세우면 8줄에 3개씩, 8명에게 나눈 것과 같아요." },
    { at: T.pairs, caption: "1명부터 차례로 나누면 약수가 둘씩 짝을 지어 나와요." },
    { at: T.five, caption: "5명이면 4개씩 주고 4개가 남아요. 5는 24의 약수가 아니에요." },
    { at: T.six, caption: "6명이면 4개씩이에요. 6은 이미 찾은 4의 짝이에요." },
    { at: T.all, caption: "짝이 가운데에서 만나면 다 찾은 거예요. 24의 약수는 8개예요." },
  ],
  still: T.end,
};

/* ───── 사탕 자리 ───── */

const N = 24;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** rows줄 × cols개 직사각형에서 i번째 사탕의 자리(줄 순서: 왼→오, 위→아래), 가운데 c, 간격 pitch */
function gridAt(rows: number, cols: number, pitch: number, c: Pt, i: number): Pt {
  const r = Math.floor(i / cols);
  const k = i % cols;
  return [c[0] + (k - (cols - 1) / 2) * pitch, c[1] + (r - (rows - 1) / 2) * pitch];
}

/** 1·2장: 크게, 왼쪽 가운데 */
const BIG = 21;
const C1: Pt = [190, 126];
/** 3장부터: 작게, 위쪽 가운데 */
const SMALL = 16;
const C2: Pt = [240, 76];

const START = range(N).map((i) => gridAt(3, 8, BIG, C1, i)); // 3줄 × 8개
const TURN_ANGLE = -Math.PI / 2; // 시계 방향으로 90°
const TURNED = START.map((p) => rotate(p, C1, TURN_ANGLE)); // 8줄 × 3개(원래 k번째 칸 → k번째 줄)

const small = (rows: number, cols: number) => range(N).map((i) => gridAt(rows, cols, SMALL, C2, i));
/** 5명: 4개씩 5줄 = 20개, 남은 4개는 오른쪽에 한 줄에 하나씩(위젯과 같은 모양) */
const FIVE = range(N).map((i): Pt => (i < 20 ? gridAt(5, 4, SMALL, C2, i) : [C2[0] + 2.5 * SMALL + 12, C2[1] + (i - 20 - 2) * SMALL]));

/** 사탕이 다시 늘어서는 때(차례로, 겹치지 않는다) */
const MOVES: { to: Pt[]; at: readonly [number, number] }[] = [
  { to: small(1, 24), at: [7.0, 7.65] },
  { to: small(2, 12), at: [8.4, 9.05] },
  { to: small(3, 8), at: [9.8, 10.45] },
  { to: small(4, 6), at: [11.2, 11.85] },
  { to: FIVE, at: [12.9, 13.6] },
  { to: small(6, 4), at: [15.45, 16.15] },
];

function candyAt(i: number, t: number): Pt {
  let p = rotate(START[i], C1, TURN_ANGLE * seg(t, 3.35, 4.65));
  for (const m of MOVES) {
    const k = seg(t, m.at[0], m.at[1]);
    if (k <= 0) break;
    p = lerpPoint(p, m.to[i], k);
  }
  return p;
}

/* ───── 짝 무지개 ───── */

/** 한 줄 = 한 사람 띠 */
const BAND = mix(C.numberSoft, C.number, 0.18);

const DIVISORS = [1, 2, 3, 4, 6, 8, 12, 24];
const BX = DIVISORS.map((_, k) => 65 + 50 * k);
const BY = 262;
const BR = 17;
/** 짝(작은 수, 큰 수의 자리)과 무지개 높이, 나타나는 때(0.45초 동안 자란다) */
const PAIRS = [
  { a: 0, b: 7, h: 66, at: 7.7 },
  { a: 1, b: 6, h: 50, at: 9.1 },
  { a: 2, b: 5, h: 34, at: 10.5 },
  { a: 3, b: 4, h: 18, at: 11.9 },
];
const GROW = 0.45;

/** 두 공 위를 잇는 반타원. p만큼 양 끝에서 꼭대기로 자란다 */
function arcPoints(x1: number, x2: number, h: number, p: number): [Pt[], Pt[]] {
  const cx = (x1 + x2) / 2;
  const rx = (x2 - x1) / 2;
  const base = BY - BR;
  const at = (th: number): Pt => [cx + rx * Math.cos(th), base - h * Math.sin(th)];
  const n = 28;
  const left = range(n + 1).map((j) => at(Math.PI - (Math.PI / 2) * p * (j / n)));
  const right = range(n + 1).map((j) => at((Math.PI / 2) * p * (j / n)));
  return [left, right];
}

/* ───── 가운데 식 ───── */

const FORMULAS: { tex: string; in: number; out: number; bad?: boolean }[] = [
  { tex: "1 \\times 24 = 24", in: 7.65, out: 8.35 },
  { tex: "2 \\times 12 = 24", in: 9.05, out: 9.75 },
  { tex: "3 \\times 8 = 24", in: 10.45, out: 11.15 },
  { tex: "4 \\times 6 = 24", in: 11.85, out: 12.8 },
  { tex: "24 \\div 5 = 4 \\cdots 4", in: 13.6, out: 15.4, bad: true },
  { tex: "6 \\times 4 = 24", in: 16.15, out: 17.7 },
];
const MID_Y = 150;

export default function E6DivisorPairs({ t }: AnimProps) {
  const turn = seg(t, 3.35, 4.65);
  const firstLabels = 1 - seg(t, 2.95, 3.25);
  const clear = 1 - seg(t, 6.7, 7.0); // 3장: 큰 직사각형의 이름표·식을 치운다
  const turnedLabels = seg(t, 4.85, 5.25) * clear;
  const oldBands = 1 - seg(t, 4.7, 5.0);
  const newBands = seg(t, 4.75, 5.15) * clear;
  const radius = lerp(BIG * 0.38, SMALL * 0.38, seg(t, 7.0, 7.65));
  const leftover = seg(t, 13.25, 13.65) * (1 - seg(t, 15.45, 15.85));
  const meet = seg(t, 16.15, 16.55) * (1 - seg(t, 17.7, 18.0)); // 4와 6 — 이미 찾은 짝(5장 동안 금색)
  const sweep = PAIRS.map((_, k) => pulse(t, 18.3 + 0.22 * k, 0.55)); // 바깥 짝부터 안쪽으로

  return (
    <g>
      {/* 한 줄 = 한 사람(처음 3줄은 돌면서 세로가 되고, 돌린 뒤에는 8줄) */}
      <Fade show={oldBands}>
        {range(3).map((r) => {
          const a = rotate(START[r * 8], C1, TURN_ANGLE * turn);
          const b = rotate(START[r * 8 + 7], C1, TURN_ANGLE * turn);
          return <path key={r} d={pathOf([a, b])} strokeLinecap="round" style={{ fill: "none", stroke: BAND, strokeWidth: 18 }} />;
        })}
      </Fade>
      <Fade show={newBands}>
        {range(8).map((k) => (
          <path key={k} d={pathOf([TURNED[k], TURNED[16 + k]])} strokeLinecap="round" style={{ fill: "none", stroke: BAND, strokeWidth: 18 }} />
        ))}
      </Fade>

      {/* 사탕 */}
      {range(N).map((i) => {
        const [x, y] = candyAt(i, t);
        const red = i >= 20 ? leftover : 0;
        return (
          <circle
            key={i}
            cx={r2(x)}
            cy={r2(y)}
            r={r2(radius)}
            style={{ fill: red > 0 ? mix(C.number, C.bad, red) : C.number, stroke: C.paper, strokeWidth: 1.5 }}
          />
        );
      })}

      {/* 1장: 3명 × 8개 */}
      <Fade show={firstLabels}>
        <Brace from={[100, 97]} to={[100, 155]} depth={10} label="3명" labelSize={20} labelColor={C.ink} />
        <Brace from={[108, 164]} to={[272, 164]} depth={10} label="8개씩" labelSize={20} labelColor={C.ink} />
      </Fade>
      {/* 2장: 돌려 세우면 8명 × 3개 */}
      <Fade show={turnedLabels}>
        <Brace from={[152, 44]} to={[152, 208]} depth={10} label="8명" labelSize={20} labelColor={C.ink} />
        <Brace from={[161, 217]} to={[219, 217]} depth={10} label="3개씩" labelSize={20} labelColor={C.ink} />
      </Fade>
      <Fade show={clear}>
        <MathLabel tex="3 \times 8 = 24" x={378} y={106} size={24} />
      </Fade>
      <Fade show={seg(t, 5.25, 5.65) * clear}>
        <MathLabel tex="8 \times 3 = 24" x={378} y={148} size={24} />
      </Fade>

      {/* 가운데 식(3장부터) */}
      {FORMULAS.map((f) => (
        <Fade key={f.tex} show={seg(t, f.in, f.in + 0.4) * (1 - seg(t, f.out, f.out + 0.3))}>
          <MathLabel tex={f.tex} x={240} y={MID_Y} size={24} color={f.bad ? C.bad : C.ink} />
        </Fade>
      ))}
      <Fade show={seg(t, 18.0, 18.4)}>
        <Label x={240} y={MID_Y} size={22} weight="bold" color={C.good}>
          24의 약수는 8개예요
        </Label>
      </Fade>

      {/* 짝 무지개 */}
      {PAIRS.map((pr, k) => {
        const grow = seg(t, pr.at, pr.at + GROW);
        if (grow <= 0.001) return null;
        const [left, right] = arcPoints(BX[pr.a], BX[pr.b], pr.h, grow);
        const glow = Math.max(k === 3 ? meet : 0, sweep[k]);
        const style = { fill: "none", stroke: mix(C.number, C.gold, glow), strokeWidth: 2.5 + 2 * glow };
        return (
          <g key={k}>
            <path d={pathOf(left)} strokeLinecap="round" style={style} />
            <path d={pathOf(right)} strokeLinecap="round" style={style} />
          </g>
        );
      })}
      {PAIRS.flatMap((pr) =>
        [pr.a, pr.b].map((j) => {
          const pop = seg(t, pr.at, pr.at + GROW, ease.back);
          return (
            <Appear key={j} p={pop} dy={0} scale={0.5} origin={[BX[j], BY]}>
              <circle cx={BX[j]} cy={BY} r={BR} style={{ fill: C.goodSoft, stroke: C.good, strokeWidth: 2 }} />
              <Label x={BX[j]} y={BY} size={20} weight="bold" color={C.good} halo={false}>
                {DIVISORS[j]}
              </Label>
            </Appear>
          );
        }),
      )}
    </g>
  );
}
