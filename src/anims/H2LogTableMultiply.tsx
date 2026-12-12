/**
 * 고2 로그의 뜻과 성질 — 곱하면 곱한 횟수가 더해진다(product).
 * 왼쪽은 2를 곱한 횟수 n과 값 2ⁿ의 표(n = 1 ~ 11). 이 표만으로 32 × 64를 구한다:
 * 32는 2를 5번(log₂32 = 5), 64는 6번(log₂64 = 6) 곱한 수 → 이어서 곱하면 5 + 6 = 11번 → 표의 11번 = 2048.
 * 위 줄은 곱셈(32 × 64 = 2048), 아래 줄은 덧셈(5 + 6 = 11). 네이피어의 로그표가 한 일을 작게 보인다.
 * 색은 위젯(H2ExpLogTiles logmul)과 같게: M = 주황, N = 보라, 곱 = 초록.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, MathLabel, alpha, ease, lerpPoint, seg, stagger, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { ask: 0, find: 2.5, add: 7.5, rule: 12.5, end: 17 };

export const meta: AnimMeta = {
  title: "2의 거듭제곱 표에서 32 × 64를 곱셈 없이: 횟수 5 + 6 = 11, 그래서 2048",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.ask, caption: "2를 곱한 횟수 $n$과 그 값 $2^{n}$의 표예요. 이 표로 $32 \\times 64$를 구해 볼까요?" },
    { at: T.find, caption: "32는 $2$를 5번, 64는 6번 곱한 수예요. $\\log_{2} 32 = 5$, $\\log_{2} 64 = 6$이에요." },
    { at: T.add, caption: "이어서 곱하면 횟수는 $5 + 6 = 11$번. 표에서 11번을 찾으면 $32 \\times 64$는 $2048$이에요." },
    { at: T.rule, caption: "곱셈이 횟수의 덧셈으로 바뀌었어요. 곱의 로그는 로그의 합이에요." },
  ],
  still: T.end,
};

/* ───── 표 ───── */

const ROWS = Array.from({ length: 11 }, (_, i) => i + 1); // n = 1 ~ 11
const rowY = (n: number) => 50 + 22 * (n - 1);
const N_X = 46; // 횟수 칸
const V_X = 134; // 값 칸
const DIVIDER_X = 88;
const TABLE = { left: 14, right: 176, top: 36, bottom: rowY(11) + 12 };

/** 표에서 짚는 줄: 언제, 무슨 색으로 */
const PICKS: { n: number; at: number; color: Color; soft: Color }[] = [
  { n: 5, at: 2.7, color: C.number, soft: C.numberSoft },
  { n: 6, at: 4.3, color: C.algebra, soft: C.algebraSoft },
  { n: 11, at: 9.5, color: C.good, soft: C.goodSoft },
];

/* ───── 오른쪽 두 줄: 곱셈(위)과 덧셈(아래) ───── */

const TOP_Y = 60;
const BOT_Y = 136;
const COL = { m: 252, op: 294, n: 336, eq: 376, r: 428 };
const STRIP_Y = 188;
const TILE = 14;
const TILE_GAP = 3;

function Fly({ tex, from, to, p, color }: { tex: string; from: Pt; to: Pt; p: number; color: Color }) {
  if (p <= 0) return null;
  const at = lerpPoint(from, to, p);
  return <MathLabel tex={tex} x={at[0]} y={at[1]} size={20 + 6 * p} valign="middle" color={color} />;
}

export default function H2LogTableMultiply({ t }: AnimProps) {
  const fly5 = seg(t, 3.0, 3.8, ease.inOut);
  const fly6 = seg(t, 4.6, 5.4, ease.inOut);
  const fly2048 = seg(t, 9.9, 10.7, ease.inOut);
  const ops = seg(t, 7.7, 8.0);
  const sum = seg(t, 8.9, 9.2);
  const question = 1 - seg(t, 9.9, 10.1);
  const swap = seg(t, 12.7, 13.0);
  const rule = seg(t, 12.8, 13.2);

  return (
    <g>
      {/* 표 */}
      <MathLabel tex="n" x={N_X} y={22} size={22} valign="middle" color={C.inkSoft} />
      <MathLabel tex="2^{n}" x={V_X} y={22} size={22} valign="middle" color={C.inkSoft} />
      <line x1={TABLE.left} x2={TABLE.right} y1={TABLE.top} y2={TABLE.top} style={{ stroke: C.inkFaint, strokeWidth: 1.5 }} />
      <line x1={DIVIDER_X} x2={DIVIDER_X} y1={TABLE.top} y2={TABLE.bottom} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      {PICKS.map((k) => {
        const show = seg(t, k.at, k.at + 0.3);
        return (
          <rect
            key={k.n}
            x={TABLE.left}
            y={rowY(k.n) - 10}
            width={TABLE.right - TABLE.left}
            height={20}
            rx={6}
            opacity={show}
            style={{ fill: k.soft, stroke: k.color, strokeWidth: 1.8 }}
          />
        );
      })}
      {ROWS.map((n) => (
        <g key={n}>
          <MathLabel tex={String(n)} x={N_X} y={rowY(n)} size={20} valign="middle" color={C.inkSoft} halo={false} />
          <MathLabel tex={String(2 ** n)} x={V_X} y={rowY(n)} size={20} valign="middle" halo={false} />
        </g>
      ))}

      {/* 마지막 장면: 곱셈(×)이 덧셈(+)으로 바뀐 자리 */}
      {[TOP_Y, BOT_Y].map((y) => (
        <circle key={y} cx={COL.op} cy={y} r={17} opacity={swap} style={{ fill: alpha(C.goodSoft, 0.8), stroke: C.good, strokeWidth: 1.8 }} />
      ))}

      {/* 위 줄: 32 × 64 = ? */}
      <MathLabel tex="32" x={COL.m} y={TOP_Y} size={26} valign="middle" color={C.number} />
      <MathLabel tex="\times" x={COL.op} y={TOP_Y} size={26} valign="middle" />
      <MathLabel tex="64" x={COL.n} y={TOP_Y} size={26} valign="middle" color={C.algebra} />
      <MathLabel tex="=" x={COL.eq} y={TOP_Y} size={26} valign="middle" />
      <MathLabel tex="?" x={COL.r} y={TOP_Y} size={26} valign="middle" color={C.inkSoft} opacity={question} />

      {/* 로그로 내려가기 */}
      <Arrow from={[COL.m, TOP_Y + 16]} to={[COL.m, BOT_Y - 16]} color={C.number} width={2} headSize={9} progress={seg(t, 3.0, 3.4)} />
      <MathLabel tex="\log_{2}" x={COL.m - 12} y={(TOP_Y + BOT_Y) / 2} size={22} anchor="end" valign="middle" color={C.inkSoft} opacity={seg(t, 3.1, 3.4)} />
      <Arrow from={[COL.n, TOP_Y + 16]} to={[COL.n, BOT_Y - 16]} color={C.algebra} width={2} headSize={9} progress={seg(t, 4.6, 5.0)} />
      <Fly tex="5" from={[N_X, rowY(5)]} to={[COL.m, BOT_Y]} p={fly5} color={C.number} />
      <Fly tex="6" from={[N_X, rowY(6)]} to={[COL.n, BOT_Y]} p={fly6} color={C.algebra} />

      {/* 아래 줄: 5 + 6 = 11 */}
      <Fade show={ops}>
        <MathLabel tex="+" x={COL.op} y={BOT_Y} size={26} valign="middle" />
        <MathLabel tex="=" x={COL.eq} y={BOT_Y} size={26} valign="middle" />
      </Fade>
      <MathLabel tex="11" x={COL.r} y={BOT_Y} size={26} valign="middle" color={C.good} opacity={sum} />

      {/* 이어 붙인 횟수: 주황 5장 + 보라 6장 = 11장 */}
      {Array.from({ length: 11 }, (_, i) => {
        const p = stagger(t, 8.0, 0.06, 0.25, i);
        const x = COL.n - (11 * TILE + 10 * TILE_GAP) / 2 + i * (TILE + TILE_GAP);
        const m = i < 5;
        return (
          <rect
            key={i}
            x={x}
            y={STRIP_Y - TILE / 2}
            width={TILE}
            height={TILE}
            rx={3}
            opacity={p}
            style={{ fill: m ? C.numberSoft : C.algebraSoft, stroke: m ? C.number : C.algebra, strokeWidth: 1.5 }}
          />
        );
      })}

      {/* 11번 → 표에서 2048 */}
      <Arrow from={[COL.r, BOT_Y - 16]} to={[COL.r, TOP_Y + 16]} color={C.good} width={2} headSize={9} progress={seg(t, 9.8, 10.2)} />
      <Fly tex="2048" from={[V_X, rowY(11)]} to={[COL.r, TOP_Y]} p={fly2048} color={C.good} />

      {/* 규칙 */}
      <Fade show={rule}>
        <rect x={194} y={226} width={280} height={46} rx={10} style={{ fill: alpha(C.goodSoft, 0.7), stroke: C.good, strokeWidth: 1.8 }} />
        <MathLabel tex="\log_{2} MN = \log_{2} M + \log_{2} N" x={334} y={249} size={22} valign="middle" />
      </Fade>
    </g>
  );
}
