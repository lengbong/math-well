/**
 * 중1 일차식의 계산 — 늘어나는 막대(like terms stretch).
 * 보라 막대 하나의 길이는 x, 주황 네모 하나의 길이는 1. 2x + 3 + x + 1을 한 줄로 놓고 같은 모양끼리 모으면
 * 3x + 4(전체 길이는 그대로). 준호처럼 모두 합친 7x와 길이를 견주면 x = 2일 때 10과 14로 다르고,
 * x = 1일 때만 7로 우연히 같다. x가 바뀌면 막대만 늘고 네모는 그대로라 x와 1은 하나로 모을 수 없다.
 * 길이는 모두 정확한 값(한 칸 = U px)으로 그린다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, MathLabel, lerp, mix, pulse, r2, seg, stagger, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { row: 0, sort: 3.5, compare: 7, one: 10.5, back: 14, end: 17.5 };

export const meta: AnimMeta = {
  title: "x 막대와 1 네모는 하나로 모을 수 없어요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.row, caption: "보라 막대 하나는 길이 $x$, 주황 네모 하나는 길이 1이에요. $2x + 3 + x + 1$을 한 줄로 놓았어요." },
    { at: T.sort, caption: "같은 모양끼리 모으면 막대 3개와 네모 4개, $3x + 4$예요. 전체 길이는 그대로예요." },
    { at: T.compare, caption: "모두 합친 $7x$를 아래에 놓았어요. $x = 2$이면 $3x + 4 = 10$, $7x = 14$로 길이가 달라요." },
    { at: T.one, caption: "$x$가 1로 줄면 막대가 네모와 같아져서 둘 다 7이에요. 이때만 우연히 같아요." },
    { at: T.back, caption: "$x$가 바뀌면 막대만 늘고 네모는 그대로예요. 그래서 $x$와 1은 하나로 모을 수 없어요." },
  ],
  still: T.end,
};

/* ───── 자리(한 칸 = U px) ───── */

const U = 28;
const X0 = 30;
const TH = 36;
const TOP_Y = 100;
const BOT_Y = 214;

type Kind = "x" | "1";
const ORDER: Kind[] = ["x", "x", "1", "1", "1", "x", "1"];
/** 타일 i가 같은 모양끼리 모은 줄에서 몇 번째 자리로 가는지 */
const SORTED_SLOT = [0, 1, 3, 4, 5, 2, 6];

/** 모으기 전: 앞 타일들의 길이를 더한 자리(칸) */
function unsortedStart(i: number, x: number): number {
  let s = 0;
  for (let k = 0; k < i; k++) s += ORDER[k] === "x" ? x : 1;
  return s;
}
/** 모은 뒤: 막대 3개 다음에 네모 4개 */
const sortedStart = (slot: number, x: number) => (slot < 3 ? slot * x : 3 * x + (slot - 3));

const KIND_COLOR: Record<Kind, Color> = { x: C.algebra, "1": C.number };

function Tile({ kind, x0, len, y, bump = 0 }: { kind: Kind; x0: number; len: number; y: number; bump?: number }) {
  const color = KIND_COLOR[kind];
  const w = len * U;
  return (
    <g>
      <rect
        x={r2(X0 + x0 * U + 1.5)}
        y={r2(y - TH / 2 - 3 * bump)}
        width={r2(Math.max(0, w - 3))}
        height={r2(TH + 6 * bump)}
        rx={4}
        style={{ fill: mix(C.surface, color, 0.3 + 0.25 * bump), stroke: color, strokeWidth: 2 }}
      />
      <MathLabel tex={kind} x={X0 + (x0 + len / 2) * U} y={y} size={22} color={color} halo={false} valign="middle" />
    </g>
  );
}

const TOP_TEX_A = "\\textcolor{algebra}{2x} + \\textcolor{number}{3} + \\textcolor{algebra}{x} + \\textcolor{number}{1}";
const TOP_TEX_B = "\\textcolor{algebra}{3x} + \\textcolor{number}{4}";

export default function M1LikeTermsStretch({ t }: AnimProps) {
  // 1. 한 줄(처음 그림부터 보인다)
  const enter = ORDER.map((_, i) => stagger(t, -0.9, 0.1, 0.3, i));
  const barBump = pulse(t, 0.5, 0.8);
  const oneBump = pulse(t, 1.4, 0.8);
  // 2. 같은 모양끼리
  const sort = seg(t, 3.8, 5.3);
  const relabel = seg(t, 5.5, 6.0);
  // 3. 7x
  const bottom = ORDER.map((_, i) => stagger(t, 7.2, 0.12, 0.35, i));
  const bottomLabel = seg(t, 7.2, 7.6);
  // 4·5. x 바꾸기
  const xv = 2 - seg(t, 10.9, 12.0) + seg(t, 14.4, 15.5);
  const at2 = seg(t, 8.5, 9.0) - seg(t, 10.6, 10.9) + seg(t, 15.7, 16.2);
  const at1 = seg(t, 12.2, 12.7) - seg(t, 14.1, 14.4);
  const verdict = seg(t, 16.3, 16.8);

  const topEnd = X0 + (3 * xv + 4) * U;
  const botEnd = X0 + 7 * xv * U;

  return (
    <g>
      {/* 위: 2x + 3 + x + 1 → 3x + 4 */}
      <Fade show={1 - relabel}>
        <MathLabel tex={TOP_TEX_A} x={X0} y={46} size={28} anchor="start" />
      </Fade>
      <Fade show={relabel}>
        <MathLabel tex={TOP_TEX_B} x={X0} y={46} size={28} anchor="start" />
      </Fade>
      {ORDER.map((kind, i) => {
        const a = unsortedStart(i, xv);
        const b = sortedStart(SORTED_SLOT[i], xv);
        const lift = i === 5 ? -36 * Math.sin(Math.PI * sort) : 0;
        return (
          <Fade key={i} show={enter[i]}>
            <Tile kind={kind} x0={lerp(a, b, sort)} len={kind === "x" ? xv : 1} y={TOP_Y + lift} bump={kind === "x" ? barBump : oneBump} />
          </Fade>
        );
      })}

      {/* 아래: 모두 합친 7x */}
      <Fade show={bottomLabel}>
        <MathLabel tex="\textcolor{algebra}{7x}" x={X0} y={160} size={28} anchor="start" />
      </Fade>
      {bottom.map((p, i) => (
        <Fade key={i} show={p}>
          <Tile kind="x" x0={i * xv} len={xv} y={BOT_Y} />
        </Fade>
      ))}

      {/* 지금 x의 값 — 멈춘 그림(정리 카드)만 봐도 10·14가 어디서 나왔는지 보이게 */}
      <Fade show={at2}>
        <MathLabel tex="x = 2" x={450} y={46} size={26} anchor="end" color={C.algebra} />
      </Fade>
      <Fade show={at1}>
        <MathLabel tex="x = 1" x={450} y={46} size={26} anchor="end" color={C.algebra} />
      </Fade>

      {/* 길이 견주기 */}
      <Fade show={at2}>
        <Line from={[topEnd, TOP_Y - 26]} to={[topEnd, BOT_Y + 26]} color={C.bad} width={2} dashed />
        <MathLabel tex="10" x={topEnd + 12} y={TOP_Y} size={26} anchor="start" />
        <MathLabel tex="14" x={botEnd + 12} y={BOT_Y} size={26} anchor="start" />
      </Fade>
      <Fade show={at1}>
        <Line from={[topEnd, TOP_Y - 26]} to={[topEnd, BOT_Y + 26]} color={C.good} width={2} dashed />
        <MathLabel tex="7" x={topEnd + 12} y={TOP_Y} size={26} anchor="start" />
        <MathLabel tex="7" x={botEnd + 12} y={BOT_Y} size={26} anchor="start" />
        <Label x={topEnd + 34} y={(TOP_Y + BOT_Y) / 2} size={20} color={C.good} anchor="start">
          같은 길이
        </Label>
      </Fade>
      <Fade show={verdict}>
        <MathLabel tex="\textcolor{algebra}{3x} + \textcolor{number}{4} \;\textcolor{bad}{\ne}\; \textcolor{algebra}{7x}" x={240} y={274} size={30} />
      </Fade>
    </g>
  );
}
