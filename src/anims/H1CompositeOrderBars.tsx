/**
 * 고1 합성함수 — 순서를 바꾸면(order-matters).
 * 점수 1을 막대 한 칸으로 두고, 기계 f(+3)와 g(×2)를 두 순서로 지나게 한다.
 *  · 위(g∘f, f 먼저): [1] → [1|3] = 4 → 막대를 통째로 두 배 → [1|3|1|3] = 8
 *  · 아래(f∘g, g 먼저): [1] → [1|1] = 2 → [1|1|3] = 5
 * 두 막대의 차이 3은 위에서 함께 두 배가 된 3 한 칸이다(2(x + 3) = 2x + 6과 2x + 3의 차이).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Brace, C, Label, Line, MathLabel, mix, pulse, seg, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, top: 2.6, bottom: 6.6, compare: 9.9, verdict: 11.6, end: 14.4 };

export const meta: AnimMeta = {
  title: "+3과 ×2의 순서를 바꾸면 — f를 먼저 지나면 붙인 3까지 두 배가 되어 결과가 달라져요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "점수 $1$에서 시작해요. 위는 $+3$을 먼저, 아래는 $\\times 2$를 먼저 지나요." },
    { at: T.top, caption: "위: $1$에 $3$을 붙여 $4$, 그 막대를 통째로 두 배 하면 $8$이에요." },
    { at: T.bottom, caption: "아래: $1$을 두 배 해서 $2$, 거기에 $3$을 붙이면 $5$예요." },
    { at: T.compare, caption: "위에서는 붙인 $3$까지 두 배가 되어 $3$만큼 더 길어요." },
    { at: T.verdict, caption: "같은 두 기계라도 순서를 바꾸면 결과가 달라요. $g \\circ f \\ne f \\circ g$예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U = 34; // 1점 = 34
const BH = 34; // 막대 높이
const X0 = 150; // 막대 왼쪽 끝
const R1 = 118; // 위 줄(막대 가운데)
const R2 = 244; // 아래 줄
const CHIP = { w: 46, h: 32 };
const CHIP_X = [40, 108];
const LIFT = BH + 10; // 두 배 할 때 복사본이 떠오르는 높이

type Kind = "base" | "plus";

function Block({ from, len, row, kind, dx = 0, dy = 0, opacity = 1, outline }: { from: number; len: number; row: number; kind: Kind; dx?: number; dy?: number; opacity?: number; outline?: Color }) {
  const x = X0 + from * U + dx;
  const y = row - BH / 2 + dy;
  const fill = kind === "base" ? C.surface : C.functionSoft;
  const stroke = outline ?? (kind === "base" ? C.inkSoft : C.function);
  return (
    <g opacity={opacity}>
      <rect x={x} y={y} width={len * U} height={BH} rx={5} style={{ fill, stroke, strokeWidth: outline ? 3 : 2 }} />
      <MathLabel tex={kind === "base" ? "1" : "3"} x={x + (len * U) / 2} y={row + dy} size={22} color={kind === "base" ? C.ink : C.function} />
    </g>
  );
}

function Chip({ cx, row, tex, color, soft, lit }: { cx: number; row: number; tex: string; color: Color; soft: Color; lit: number }) {
  return (
    <g>
      {lit > 0.001 && (
        <rect x={cx - CHIP.w / 2 - 5} y={row - CHIP.h / 2 - 5} width={CHIP.w + 10} height={CHIP.h + 10} rx={11} opacity={lit} style={{ fill: "none", stroke: color, strokeWidth: 2.5 }} />
      )}
      <rect x={cx - CHIP.w / 2} y={row - CHIP.h / 2} width={CHIP.w} height={CHIP.h} rx={8} style={{ fill: soft, stroke: color, strokeWidth: 2 }} />
      <MathLabel tex={tex} x={cx} y={row} size={22} color={color} />
    </g>
  );
}

/** 두 배: 막대 [0, len]의 복사본이 떠올라 오른쪽으로 옮겨 가 붙는다 */
function copyMotion(t: number, at: number, len: number) {
  const up = seg(t, at, at + 0.4);
  const slide = seg(t, at + 0.4, at + 1.2);
  const down = seg(t, at + 1.2, at + 1.5);
  return { show: seg(t, at - 0.15, at + 0.1), dx: slide * len * U, dy: -LIFT * up + LIFT * down };
}

/** 줄 끝의 합계: show에 나타나 hide에 사라진다(막대가 자라기 시작하면 비켜 준다) */
function Total({ row, steps, t }: { row: number; steps: { show: number; hide?: number; len: number }[]; t: number }) {
  return (
    <g>
      {steps.map((s, i) => {
        const o = seg(t, s.show, s.show + 0.3) * (s.hide == null ? 1 : 1 - seg(t, s.hide, s.hide + 0.2));
        if (o <= 0.001) return null;
        return <MathLabel key={i} tex={`= ${s.len}`} x={X0 + s.len * U + 10} y={row} size={24} anchor="start" opacity={o} />;
      })}
    </g>
  );
}

export default function H1CompositeOrderBars({ t }: AnimProps) {
  /* 1. 먼저 지나는 기계 */
  const firstRing = pulse(t, 0.4, 1.6);

  /* 2. 위: +3 → ×2 */
  const t1Plus = T.top + 0.3;
  const t1Twice = T.top + 1.6;
  const topPlus = seg(t, t1Plus, t1Plus + 0.7);
  const topCopy = copyMotion(t, t1Twice, 4);
  const litTop = [seg(t, t1Plus - 0.2, t1Plus) * (1 - seg(t, t1Plus + 0.8, t1Plus + 1.0)), seg(t, t1Twice - 0.2, t1Twice) * (1 - seg(t, t1Twice + 1.6, t1Twice + 1.8))];

  /* 3. 아래: ×2 → +3 */
  const t2Twice = T.bottom + 0.3;
  const t2Plus = T.bottom + 1.9;
  const botCopy = copyMotion(t, t2Twice, 1);
  const botPlus = seg(t, t2Plus, t2Plus + 0.7);
  const litBot = [seg(t, t2Twice - 0.2, t2Twice) * (1 - seg(t, t2Twice + 1.6, t2Twice + 1.8)), seg(t, t2Plus - 0.2, t2Plus) * (1 - seg(t, t2Plus + 0.8, t2Plus + 1.0))];

  /* 4. 비교 */
  const guide = seg(t, T.compare + 0.1, T.compare + 0.6);
  const extra = seg(t, T.compare + 0.5, T.compare + 0.9);
  const extraLabel = seg(t, T.compare + 0.7, T.compare + 1.1);

  /* 5. 판정 */
  const verdict = seg(t, T.verdict + 0.1, T.verdict + 0.5);

  return (
    <g>
      {/* 줄 이름 */}
      <MathLabel tex="(\textcolor{algebra}{g} \circ \textcolor{function}{f})(1)" x={14} y={R1 - 46} size={22} anchor="start" />
      <MathLabel tex="(\textcolor{function}{f} \circ \textcolor{algebra}{g})(1)" x={14} y={R2 - 46} size={22} anchor="start" />

      {/* 기계(왼쪽부터 지나는 순서) */}
      <Chip cx={CHIP_X[0]} row={R1} tex="+3" color={C.function} soft={C.functionSoft} lit={Math.max(firstRing, litTop[0])} />
      <Arrow from={[CHIP_X[0] + CHIP.w / 2 + 2, R1]} to={[CHIP_X[1] - CHIP.w / 2 - 2, R1]} color={C.inkFaint} width={2} headSize={7} />
      <Chip cx={CHIP_X[1]} row={R1} tex="\times 2" color={C.algebra} soft={C.algebraSoft} lit={litTop[1]} />
      <Chip cx={CHIP_X[0]} row={R2} tex="\times 2" color={C.algebra} soft={C.algebraSoft} lit={Math.max(firstRing, litBot[0])} />
      <Arrow from={[CHIP_X[0] + CHIP.w / 2 + 2, R2]} to={[CHIP_X[1] - CHIP.w / 2 - 2, R2]} color={C.inkFaint} width={2} headSize={7} />
      <Chip cx={CHIP_X[1]} row={R2} tex="+3" color={C.function} soft={C.functionSoft} lit={litBot[1]} />

      {/* 위 줄: [1] → [1|3] → [1|3|1|3] */}
      <Block from={0} len={1} row={R1} kind="base" />
      <Block from={1} len={3} row={R1} kind="plus" dy={-30 * (1 - topPlus)} opacity={topPlus} />
      {topCopy.show > 0 && (
        <g opacity={topCopy.show}>
          <Block from={0} len={1} row={R1} kind="base" dx={topCopy.dx} dy={topCopy.dy} />
          <Block from={1} len={3} row={R1} kind="plus" dx={topCopy.dx} dy={topCopy.dy} outline={extra > 0 ? mix(C.function, C.gold, extra) : undefined} />
          <rect x={X0 + topCopy.dx - 3} y={R1 - BH / 2 + topCopy.dy - 3} width={4 * U + 6} height={BH + 6} rx={7} style={{ fill: "none", stroke: C.algebra, strokeWidth: 2, strokeDasharray: "6 4" }} />
        </g>
      )}
      <Total
        row={R1}
        t={t}
        steps={[
          { show: -1, hide: t1Plus, len: 1 },
          { show: t1Plus + 0.7, hide: t1Twice + 0.4, len: 4 },
          { show: t1Twice + 1.5, len: 8 },
        ]}
      />

      {/* 아래 줄: [1] → [1|1] → [1|1|3] */}
      <Block from={0} len={1} row={R2} kind="base" />
      {botCopy.show > 0 && (
        <g opacity={botCopy.show}>
          <Block from={0} len={1} row={R2} kind="base" dx={botCopy.dx} dy={botCopy.dy} />
          <rect x={X0 + botCopy.dx - 3} y={R2 - BH / 2 + botCopy.dy - 3} width={U + 6} height={BH + 6} rx={7} style={{ fill: "none", stroke: C.algebra, strokeWidth: 2, strokeDasharray: "6 4" }} />
        </g>
      )}
      <Block from={2} len={3} row={R2} kind="plus" dy={-30 * (1 - botPlus)} opacity={botPlus} />
      <Total
        row={R2}
        t={t}
        steps={[
          { show: -1, hide: t2Twice + 0.4, len: 1 },
          { show: t2Twice + 1.5, hide: t2Plus, len: 2 },
          { show: t2Plus + 0.7, len: 5 },
        ]}
      />

      {/* 비교: 아래 막대의 끝 = 위에서 두 배가 된 3의 시작 */}
      {guide > 0 && <Line from={[X0 + 5 * U, R1 - BH / 2 - 4]} to={[X0 + 5 * U, R2 + BH / 2 + 4]} color={C.inkFaint} width={2} dashed progress={guide} />}
      <Brace from={[X0 + 8 * U, R1 - BH / 2 - 6]} to={[X0 + 5 * U, R1 - BH / 2 - 6]} color={C.gold} depth={10} opacity={extra} />
      <Label x={X0 + 6.5 * U} y={R1 - BH / 2 - 28} size={18} color={C.gold} weight="bold" opacity={extraLabel}>
        같이 두 배가 된 3
      </Label>

      {/* 판정 */}
      <MathLabel tex="g \circ f \ne f \circ g" x={205} y={(R1 + R2) / 2 - 14} size={26} color={C.ink} opacity={verdict} halo />
    </g>
  );
}
