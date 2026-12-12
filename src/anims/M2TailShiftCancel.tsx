/**
 * 중2 순환소수를 분수로 — 꼬리를 맞춰 빼기(tail shift cancel).
 * x = 0.272727…을 위로 한 장 베껴 10배 하면 모든 숫자가 한 자리씩 왼쪽으로 옮겨 가 10x = 2.7272…가 된다.
 * 소수점 아래를 자리마다 견주면 7↔2, 2↔7로 모두 다르다(빨강). 한 자리 더 옮긴 100x = 27.2727…은 자리마다 같다(초록).
 * 100x에서 x를 빼면 같은 꼬리끼리 0이 되어 사라지고 99x = 27만 남는다 → x = 27/99.
 * 숫자는 칸(자리) 단위로 놓고, 10배는 정확히 한 칸 옮기기다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Line, MathLabel, clamp01, lerp, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { x: 0, ten: 3, hundred: 7.5, sub: 11.5, frac: 15.5, end: 18.5 };

export const meta: AnimMeta = {
  title: "0.2727…을 100배 하면 꼬리가 같아져서, 빼면 꼬리가 사라지고 99x = 27이 남아요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.x, caption: "$x = 0.272727\\cdots$예요. 소수점 아래에 $27$이 끝없이 되풀이돼요." },
    { at: T.ten, caption: "$10$배 하면 숫자가 모두 한 자리씩 왼쪽으로 가요. 소수점 아래를 견주면 자리마다 달라요." },
    { at: T.hundred, caption: "한 자리 더 옮긴 $100x = 27.2727\\cdots$는 소수점 아래가 자리마다 같아요." },
    { at: T.sub, caption: "$100x$에서 $x$를 빼면 같은 꼬리끼리 빠져 $0$이 되고, $99x = 27$만 남아요." },
    { at: T.frac, caption: "그래서 $x = \\frac{27}{99}$예요. 끝없는 소수가 분수가 됐어요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const DP = 150; // 소수점의 가로 자리
const CW = 17; // 한 자리의 너비
const GAP = 5; // 소수점 양옆 틈
const MAXC = 14; // 보이는 소수 자리 수
const SIZE = 24;
const BASE = 8; // 글자 가운데 → 기준선
const Y_TOP = 92;
const Y_X = 152;
const Y_RES = 232;
const Y_RULE = Y_X + 34;
const LBL_X = DP - 2 * CW - GAP - 10;

/** 자리 c의 가운데(c ≥ 1: 소수 c째 자리, 0: 일의 자리, −1: 십의 자리) — 소수점을 건널 때도 이어지게 */
const X = (c: number) => DP + (c - 0.5) * CW + GAP * Math.max(-1, Math.min(1, (c - 0.5) * 2));
/** x의 소수 n째 자리 숫자 */
const digit = (n: number) => (n % 2 === 1 ? 2 : 7);
const DOTS_X = X(MAXC) + CW / 2 + 3;

function Digit({ d, c, y, color = C.ink, opacity = 1 }: { d: number | string; c: number; y: number; color?: string; opacity?: number }) {
  if (opacity <= 0.001) return null;
  return <MathLabel tex={String(d)} x={X(c)} y={y + BASE} size={SIZE} valign="baseline" color={color} halo={false} opacity={opacity < 0.999 ? r2(opacity) : undefined} />;
}

/** 한 줄: 소수 자리를 s칸 왼쪽으로 옮긴 x(hop: 지금 옮기는 중인 정도 0~1 — 살짝 뛰어오른다) */
function Row({ y, s, hop }: { y: number; s: number; hop: number }) {
  const lift = -9 * Math.sin(Math.PI * hop);
  const cells = [];
  for (let n = 1; n <= MAXC + 2; n++) {
    const c = n - s;
    const show = clamp01(MAXC + 1 - c);
    cells.push(<Digit key={n} d={digit(n)} c={c} y={y + (hop > 0 ? lift : 0)} opacity={show} />);
  }
  return (
    <g>
      {/* 일의 자리 0은 2가 들어오면 사라진다(십의 자리의 0은 쓰지 않는다) */}
      <Digit d={0} c={0} y={y} opacity={1 - clamp01(s)} />
      <MathLabel tex="." x={DP} y={y + BASE} size={SIZE} valign="baseline" halo={false} />
      {cells}
      <MathLabel tex="\cdots" x={DOTS_X} y={y + BASE} size={SIZE} valign="baseline" anchor="start" halo={false} />
    </g>
  );
}

export default function M2TailShiftCancel({ t }: AnimProps) {
  // 1. 베끼기 → 10배
  const copy = seg(t, 3.2, 3.5);
  const rise = seg(t, 3.3, 3.9);
  const hop1 = seg(t, 4.3, 5.3);
  const bad = seg(t, 5.7, 6.2) * (1 - seg(t, 7.6, 7.9));
  // 2. 100배
  const hop2 = seg(t, 8.0, 9.0);
  const good = seg(t, 9.4, 9.9);
  const s = hop1 + hop2;
  const hop = hop1 > 0 && hop1 < 1 ? hop1 : hop2 > 0 && hop2 < 1 ? hop2 : 0;
  // 3. 빼기
  const minus = seg(t, 11.8, 12.1);
  const rule = seg(t, 12.0, 12.6);
  const resLabel = seg(t, 12.7, 13.0);
  const resInt = seg(t, 13.0, 13.3);
  const zeros = (k: number) => stagger(t, 13.3, 0.06, 0.25, k) * (1 - seg(t, 14.5, 15.0));
  const note = seg(t, 14.5, 15.0) * (1 - seg(t, 15.6, 15.9));
  // 4. 분수
  const frac = seg(t, 15.9, 16.4);

  const topY = lerp(Y_X, Y_TOP, rise);
  const label = (tex: string, show: number, y: number, color: string = C.number) => (
    <Fade show={show}>
      <MathLabel tex={tex} x={LBL_X} y={y + BASE} size={SIZE} valign="baseline" anchor="end" color={color} halo={false} />
    </Fade>
  );

  return (
    <g>
      {/* 자리마다 견주기: 소수점 아래 칸 */}
      {Array.from({ length: MAXC }, (_, i) => i + 1).map((c) => (
        <g key={c}>
          <Fade show={bad}>
            <rect x={r2(X(c) - CW / 2 + 1.5)} y={Y_TOP - 20} width={CW - 3} height={Y_X - Y_TOP + 40} rx={5} style={{ fill: C.badSoft, stroke: C.bad, strokeWidth: 1.2 }} />
          </Fade>
          <Fade show={good}>
            <rect x={r2(X(c) - CW / 2 + 1.5)} y={Y_TOP - 20} width={CW - 3} height={Y_X - Y_TOP + 40} rx={5} style={{ fill: C.goodSoft, stroke: C.good, strokeWidth: 1.2 }} />
          </Fade>
        </g>
      ))}

      {/* 아래 줄: x */}
      {label("x =", 1, Y_X, C.ink)}
      <Row y={Y_X} s={0} hop={0} />

      {/* 위 줄: 베낀 x → 10x → 100x */}
      <Fade show={copy}>
        {label("x =", 1 - seg(t, 4.0, 4.3), topY, C.ink)}
        {label("10x =", seg(t, 4.0, 4.3) * (1 - seg(t, 7.8, 8.1)), topY)}
        {label("100x =", seg(t, 7.8, 8.1), topY)}
        <Row y={topY} s={s} hop={hop} />
      </Fade>

      {/* 빼기 */}
      <Fade show={minus}>
        <MathLabel tex="-" x={34} y={Y_X + BASE} size={SIZE} valign="baseline" halo={false} />
      </Fade>
      <Line from={[28, Y_RULE]} to={[DOTS_X + 34, Y_RULE]} color={C.ink} width={2.5} progress={rule} />
      {label("99x =", resLabel, Y_RES)}
      <Fade show={resInt}>
        <Digit d={2} c={-1} y={Y_RES} />
        <Digit d={7} c={0} y={Y_RES} />
      </Fade>
      <Fade show={zeros(0)}>
        <MathLabel tex="." x={DP} y={Y_RES + BASE} size={SIZE} valign="baseline" halo={false} color={C.inkFaint} />
      </Fade>
      {Array.from({ length: MAXC }, (_, i) => (
        <Digit key={i} d={0} c={i + 1} y={Y_RES} color={C.inkFaint} opacity={zeros(i)} />
      ))}
      <Fade show={zeros(MAXC - 1)}>
        <MathLabel tex="\cdots" x={DOTS_X} y={Y_RES + BASE} size={SIZE} valign="baseline" anchor="start" halo={false} color={C.inkFaint} />
      </Fade>
      <Fade show={note}>
        <MathLabel tex="\text{꼬리가 사라졌어요}" x={X(2)} y={Y_RES + BASE} size={20} valign="baseline" anchor="start" color={C.inkSoft} halo={false} />
      </Fade>

      {/* x = 27/99 */}
      <Fade show={frac}>
        <MathLabel tex="\Rightarrow\; x = \frac{27}{99}" x={X(1) + 4} y={Y_RES} size={26} anchor="start" color={C.number} halo={false} />
      </Fade>
    </g>
  );
}
