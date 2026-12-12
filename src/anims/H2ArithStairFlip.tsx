/**
 * 고2 등차수열의 합 — 같은 계단을 거꾸로 뒤집어 얹으면 직사각형.
 * 도입과 같은 계단: 첫째항 2(주황 블록), 공차 3(보라 블록), 10칸 → 2, 5, 8, …, 29.
 * 10번째 칸의 보라 블록은 10 − 1 = 9개라 a₁₀ = 2 + 9 × 3 = 29.
 * 뒤집은 계단(점선)이 위에서 내려와 맞물리면 기둥이 모두 2 + 29 = 31 → 두 계단 310개, 원래 계단 155개.
 * 색: 첫째항 = 주황(gold), 공차 = 보라(algebra), 맞물린 높이 = 청록(brand) — 위젯 H2SeqStairPairer와 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, MathLabel, Panel, alpha, mix, pulse, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, tenth: 3, flip: 7.5, even: 11.5, sum: 15.5, end: 19.5 };

export const meta: AnimMeta = {
  title: "블록 계단 2, 5, …, 29를 거꾸로 뒤집어 얹으면 기둥이 모두 31이 되어 합이 155",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "첫째 칸은 주황 블록(블록 $2$개), 칸마다 보라 블록(블록 $3$개)을 하나씩 더 얹은 $10$칸 계단이에요." },
    { at: T.tenth, caption: "$10$번째 칸의 보라 블록은 $10$개가 아니라 $9$개예요. 높이는 $2 + 9 \\times 3 = 29$예요." },
    { at: T.flip, caption: "같은 계단을 하나 더 만들어 거꾸로 뒤집어 얹어요." },
    { at: T.even, caption: "어느 기둥이든 높이가 $2 + 29 = 31$로 같아요. 직사각형이 됐어요." },
    { at: T.sum, caption: "두 계단의 블록은 $10 \\times 31 = 310$개, 원래 계단은 그 반인 $155$개예요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const N = 10;
const A1 = 2;
const D = 3;
const AN = A1 + (N - 1) * D; // 29
const TOP_SUM = A1 + AN; // 31
const U = 6.8; // 블록 1개 높이
const BASE = 266;
const X0 = 40;
const W = 30;
const STEP = 36;
const TOP = BASE - TOP_SUM * U;
const colX = (i: number) => X0 + i * STEP; // i = 0..9
const term = (i: number) => A1 + i * D;

const GOLD_FILL = mix(C.gold, C.paper, 0.5);
const PURPLE_FILL = mix(C.algebra, C.paper, 0.55);
const GOLD_GHOST = mix(C.gold, C.paper, 0.82);
const PURPLE_GHOST = mix(C.algebra, C.paper, 0.86);

/** 블록 하나. y는 아래쪽 모서리(바닥 쪽) 화면 좌표, h는 블록 개수 */
function Block({ x, yBottom, h, fill, stroke, dashed, width = 1.4 }: { x: number; yBottom: number; h: number; fill: string; stroke: string; dashed?: boolean; width?: number }) {
  return (
    <rect
      x={r2(x)}
      y={r2(yBottom - h * U)}
      width={W}
      height={r2(h * U)}
      strokeDasharray={dashed ? "4 3" : undefined}
      style={{ fill, stroke, strokeWidth: width }}
    />
  );
}

/** 계단 기둥 하나(아래에서 위로: 주황 2, 보라 3 × i) */
function Column({ i, highlight = 0 }: { i: number; highlight?: number }) {
  const x = colX(i);
  return (
    <g>
      <Block x={x} yBottom={BASE} h={A1} fill={GOLD_FILL} stroke={C.gold} />
      {Array.from({ length: i }, (_, j) => (
        <Block key={j} x={x} yBottom={BASE - (A1 + j * D) * U} h={D} fill={highlight > 0 ? mix(PURPLE_FILL, C.algebra, 0.3 * highlight) : PURPLE_FILL} stroke={C.algebra} />
      ))}
    </g>
  );
}

/** 거꾸로 뒤집은 기둥(위에서 매달린다). i번째 자리에는 원래 (N − 1 − i)번째 기둥을 180° 돌린 것 */
function FlippedColumn({ i, dy }: { i: number; dy: number }) {
  const x = colX(i);
  const k = N - 1 - i; // 보라 블록 수
  const top = TOP + dy;
  const h = term(k);
  return (
    <g>
      {/* 180° 돌렸으니 주황 블록이 맨 위(꼭대기 선 쪽), 보라 블록이 그 아래로 매달린다 */}
      <Block x={x} yBottom={top + A1 * U} h={A1} fill={GOLD_GHOST} stroke={alpha(C.gold, 0.8)} dashed width={1.1} />
      {Array.from({ length: k }, (_, j) => (
        <Block key={j} x={x} yBottom={top + (A1 + (j + 1) * D) * U} h={D} fill={PURPLE_GHOST} stroke={alpha(C.algebra, 0.7)} dashed width={1.1} />
      ))}
      <rect x={r2(x)} y={r2(top)} width={W} height={r2(h * U)} strokeDasharray="6 4" style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 1.6 }} />
    </g>
  );
}

export default function H2ArithStairFlip({ t }: AnimProps) {
  // 10번째 칸
  const tenth = seg(t, 3.2, 3.6) * (1 - seg(t, 7.5, 7.8));
  const countUp = (j: number) => stagger(t, 3.6, 0.22, 0.25, j);
  const tenthBrace = seg(t, 5.7, 6.1) * (1 - seg(t, 7.5, 7.8));
  const tenthPanel = seg(t, 6.2, 6.7) * (1 - seg(t, 7.5, 7.8));
  const endLabels = 1 - seg(t, 7.5, 7.8);

  // 뒤집은 계단이 위에서 내려온다
  const drop = seg(t, 7.9, 10.6);
  const flipShow = seg(t, 7.8, 8.1);
  const dy = -205 * (1 - drop);

  const even = seg(t, 11.7, 12.1);
  const evenText = seg(t, 12.3, 12.8);
  const glow = pulse(t, 12.9, 1.0);
  const sumText = seg(t, 15.7, 16.2);
  const half = seg(t, 16.6, 17.2);
  const bottomBrace = seg(t, 15.7, 16.1);

  const x10 = colX(N - 1);
  const rightX = x10 + W + 6;

  return (
    <g>
      {/* 바닥 */}
      <line x1={X0 - 10} x2={colX(N - 1) + W + 10} y1={BASE} y2={BASE} style={{ stroke: C.inkFaint, strokeWidth: 2 }} />

      {/* 원래 계단 */}
      {Array.from({ length: N }, (_, i) => (
        <Column key={i} i={i} highlight={i === N - 1 ? tenth : 0} />
      ))}
      {/* 원래 계단의 꼭대기 선 */}
      {Array.from({ length: N }, (_, i) => (
        <line key={i} x1={colX(i) - 2} x2={colX(i) + W + 2} y1={r2(BASE - term(i) * U)} y2={r2(BASE - term(i) * U)} style={{ stroke: C.ink, strokeWidth: 2.4 }} />
      ))}

      {/* 10번째 칸의 보라 블록 세기 */}
      {Array.from({ length: N - 1 }, (_, j) => (
        <Fade key={j} show={countUp(j) * tenth}>
          <MathLabel tex={`${j + 1}`} x={x10 + W / 2} y={BASE - (A1 + j * D + D / 2) * U} size={18} valign="middle" color={C.ink} />
        </Fade>
      ))}
      <Fade show={tenthBrace}>
        <Brace from={[rightX, BASE - A1 * U]} to={[rightX, BASE - AN * U]} depth={10} color={C.algebra} width={2} />
        <Label x={rightX + 18} y={BASE - ((A1 + AN) / 2) * U} size={18} anchor="start" weight="bold" color={C.algebra}>
          9개
        </Label>
      </Fade>
      <Fade show={tenthPanel}>
        <Panel x={44} y={40} w={214} h={48} />
        <MathLabel tex="a_{10} = 2 + 9 \times 3 = 29" x={151} y={64} size={22} />
      </Fade>

      {/* 첫 칸·끝 칸 높이 */}
      <Fade show={endLabels}>
        <MathLabel tex="2" x={colX(0) + W / 2} y={BASE - A1 * U - 6} size={20} valign="bottom" color={C.gold} />
        <MathLabel tex="29" x={x10 + W / 2} y={BASE - AN * U - 6} size={20} valign="bottom" />
      </Fade>

      {/* 거꾸로 뒤집은 계단 */}
      <Fade show={flipShow}>
        <g opacity={1 - 0.6 * half}>
          {Array.from({ length: N }, (_, i) => (
            <FlippedColumn key={i} i={i} dy={dy} />
          ))}
        </g>
      </Fade>

      {/* 모든 기둥 31 */}
      <Fade show={even}>
        {glow > 0 && <line x1={X0 - 4} x2={x10 + W + 4} y1={TOP} y2={TOP} strokeLinecap="round" style={{ stroke: mix(C.brand, C.paper, 0.6), strokeWidth: 4 + 8 * glow }} />}
        <line x1={X0 - 4} x2={x10 + W + 4} y1={TOP} y2={TOP} strokeLinecap="round" style={{ stroke: C.brand, strokeWidth: 3 }} />
        <Brace from={[rightX, BASE]} to={[rightX, TOP]} depth={10} color={C.brand} width={2} />
        <MathLabel tex="31" x={rightX + 18} y={(TOP + BASE) / 2} size={22} anchor="start" valign="middle" color={C.brand} />
      </Fade>
      <Fade show={evenText * (1 - sumText)}>
        <MathLabel tex="2 + 29 = 5 + 26 = \cdots = 31" x={220} y={TOP - 24} size={22} valign="middle" color={C.brand} />
      </Fade>

      {/* 합 */}
      <Fade show={bottomBrace}>
        <Brace from={[colX(0), BASE + 4]} to={[colX(N - 1) + W, BASE + 4]} depth={8} color={C.inkSoft} width={1.8} />
        <Label x={220} y={BASE + 24} size={18} color={C.inkSoft}>
          기둥 10개
        </Label>
      </Fade>
      <Fade show={sumText}>
        <MathLabel tex="(10 \times 31) \div 2 = 155" x={220} y={TOP - 24} size={24} valign="middle" />
      </Fade>
    </g>
  );
}
