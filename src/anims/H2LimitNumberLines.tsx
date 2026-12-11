/**
 * 고2 함수의 극한 — 넣는 수 x(위 수직선)와 나오는 값 f(x)(아래 수직선)를 화살표로 잇는다(hole).
 * f(x) = (x² − 1)/(x − 1)은 x ≠ 1에서 x + 1이고, 두 수직선은 1과 2를 가운데에 두고 눈금 간격을 같게 했다 → 화살표가 곧게 내려간다.
 * 0.9 → 1.9, 1.1 → 2.1을 보인 뒤 10배씩 두 번 확대해도(0.99 → 1.99, 0.999 → 1.999, 오른쪽도) 그림이 똑같다.
 * x = 1에는 값이 없지만(구멍), 나오는 값은 2에 한없이 가까워진다. 2도 나오지는 않는 값이라 빈 동그라미로 표시한다.
 * 색: 왼쪽(1보다 작은 쪽) 초록, 오른쪽(1보다 큰 쪽) 보라, 모이는 곳 주황 — 위젯 H2LimitApproach와 같은 그림 언어.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, Label, Line, MathLabel, alpha, clamp01, mix, r2, seg, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { lines: 0, first: 3, zoom1: 6.5, zoom2: 10, gather: 13.5, end: 17 };

export const meta: AnimMeta = {
  title: "넣는 수 x가 1에 다가가면 나오는 값 f(x)는 2에 한없이 가까워진다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.lines, caption: "위는 넣는 수 $x$, 아래는 나오는 값 $f(x)$예요. $x = 1$은 넣을 수 없어요." },
    { at: T.first, caption: "$0.9$와 $1.1$을 넣으면 $1.9$와 $2.1$이 나와요." },
    { at: T.zoom1, caption: "$10$배로 확대해요. $0.99$와 $1.01$은 $1.99$와 $2.01$로 가요." },
    { at: T.zoom2, caption: "또 $10$배 확대해요. $0.999$, $1.001$을 넣어도 그림이 똑같아요." },
    { at: T.gather, caption: "$x$가 $1$에 다가갈수록 $f(x)$는 $2$에 한없이 가까워져요. $x = 1$에서 값이 없어도요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const CX = 282; // 두 수직선의 가운데(위 1, 아래 2)
const HALF = 168; // 가운데에서 끝까지
const TOP_Y = 96;
const BOT_Y = 214;
/** 확대 ×1에서 보이는 반폭(수) — 0.2 */
const SPAN = 0.2;
/** 0.1 떨어진 수가 확대 ×1에서 가운데로부터 떨어진 거리 */
const HOME = (0.1 / SPAN) * HALF;
const LEFT_COL = 58;

/** 확대 단계 k(1, 2, 3 → 0.1, 0.01, 0.001 떨어진 수) */
const LEVELS: { top: [string, string]; bottom: [string, string]; drop: [number, number] }[] = [
  { top: ["0.9", "1.1"], bottom: ["1.9", "2.1"], drop: [3.4, 4.3] },
  { top: ["0.99", "1.01"], bottom: ["1.99", "2.01"], drop: [8.5, 8.95] },
  { top: ["0.999", "1.001"], bottom: ["1.999", "2.001"], drop: [12.0, 12.45] },
];
const DROP = 0.55; // 화살표 하나가 내려가는 시간
const SIDE: Color[] = [C.geometry, C.algebra]; // 왼쪽 초록, 오른쪽 보라

/** 확대 정도 s = log10(배율): 0 → 1 → 2 */
const zoomAt = (t: number) => seg(t, 6.8, 8.3) + seg(t, 10.3, 11.8);

/** 단계 i(0, 1, 2)의 수가 가운데에서 떨어진 거리(장면 길이) */
const offsetOf = (i: number, s: number) => HOME * Math.pow(10, s - i);

/** 확대할 곳(가운데 1/10)을 금색 띠로 — 확대하면 띠가 창 전체로 넓어진다. m = 0(×1 → ×10), 1(×10 → ×100) */
const BANDS = [
  { m: 0, in: 6.5, out: 8.15 },
  { m: 1, in: 10.0, out: 11.65 },
];

/** 창 안에서만 보이게 — 끝에 가까워지면 흐려진다 */
const inWindow = (off: number) => 1 - clamp01((off - (HALF - 24)) / 20);
/** 가운데에 몰려 있을 때는 숨긴다 */
const awayFrom = (off: number, a: number, b: number) => clamp01((off - a) / (b - a));

function NumberLineBar({ y }: { y: number }) {
  return (
    <g>
      <line x1={CX - HALF - 10} x2={CX - HALF} y1={y} y2={y} strokeDasharray="3 4" style={{ stroke: C.inkFaint, strokeWidth: 2 }} />
      <Arrow from={[CX - HALF, y]} to={[CX + HALF + 14, y]} color={C.inkSoft} width={2} headSize={9} />
    </g>
  );
}

export default function H2LimitNumberLines({ t }: AnimProps) {
  const s = zoomAt(t);
  const zoomText = s < 0.5 ? "확대 ×1" : s < 1.5 ? "확대 ×10" : "확대 ×100";
  const stub = 1 - seg(t, 3.0, 3.3); // x = 1을 넣으면 '오류'
  const ring = seg(t, 13.8, 14.2);
  const gatherLabel = seg(t, 14.0, 14.4);
  const inward = seg(t, 14.4, 15.2);

  return (
    <g>
      {/* 확대할 곳 */}
      {BANDS.map((b) => {
        const show = seg(t, b.in, b.in + 0.25) * (1 - seg(t, b.out, b.out + 0.3));
        if (show <= 0.001) return null;
        const half = HALF * Math.pow(10, s - b.m - 1);
        return (
          <g key={b.m} opacity={r2(show)}>
            <rect x={r2(CX - half)} y={TOP_Y - 14} width={r2(2 * half)} height={BOT_Y - TOP_Y + 28} rx={6} strokeDasharray="5 4" style={{ fill: alpha(C.gold, 0.16), stroke: C.gold, strokeWidth: 1.5 }} />
          </g>
        );
      })}

      {/* 두 수직선 */}
      <NumberLineBar y={TOP_Y} />
      <NumberLineBar y={BOT_Y} />
      <MathLabel tex="x" x={LEFT_COL} y={TOP_Y} size={24} valign="middle" color={C.ink} />
      <Label x={LEFT_COL} y={TOP_Y + 26} size={18} color={C.inkSoft}>
        넣는 수
      </Label>
      <MathLabel tex="f(x)" x={LEFT_COL} y={BOT_Y} size={24} valign="middle" color={C.ink} />
      <Label x={LEFT_COL} y={BOT_Y + 26} size={18} color={C.inkSoft}>
        나오는 값
      </Label>
      <Label x={CX + HALF + 12} y={30} size={18} anchor="end" weight="bold" color={C.inkSoft}>
        {zoomText}
      </Label>

      {/* 가운데 눈금: 아래 2(위 1은 구멍) */}
      <line x1={CX} x2={CX} y1={BOT_Y - 7} y2={BOT_Y + 7} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      <Label x={CX} y={TOP_Y - 12} size={18} valign="bottom" color={C.ink} weight="bold">
        1
      </Label>
      <Label x={CX} y={BOT_Y + 12} size={18} valign="top" color={ring > 0 ? mix(C.ink, C.number, ring) : C.ink} weight="bold">
        2
      </Label>

      {/* 단계마다 눈금 · 화살표 */}
      {LEVELS.map((lv, i) => {
        const off = offsetOf(i, s);
        const win = inWindow(off);
        if (win <= 0.001) return null;
        const tickShow = win * awayFrom(off, 14, 30);
        const labelShow = win * awayFrom(off, 46, 70);
        return (
          <g key={i}>
            {[-1, 1].map((dir, j) => {
              const x = CX + dir * off;
              const d0 = lv.drop[j];
              const drop = seg(t, d0, d0 + DROP);
              const arrived = seg(t, d0 + DROP - 0.15, d0 + DROP + 0.1);
              const color = SIDE[j];
              return (
                <g key={dir}>
                  <Fade show={tickShow}>
                    <line x1={x} x2={x} y1={TOP_Y - 6} y2={TOP_Y + 6} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
                    <line x1={x} x2={x} y1={BOT_Y - 6} y2={BOT_Y + 6} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
                  </Fade>
                  <Fade show={labelShow}>
                    <Label x={x} y={TOP_Y - 12} size={18} valign="bottom" color={drop > 0 ? mix(C.inkSoft, color, clamp01(drop * 3)) : C.inkSoft}>
                      {lv.top[j]}
                    </Label>
                    <Label x={x} y={BOT_Y + 12} size={18} valign="top" color={arrived > 0 ? mix(C.inkSoft, color, arrived) : C.inkSoft}>
                      {lv.bottom[j]}
                    </Label>
                  </Fade>
                  {drop > 0 && (
                    <Fade show={win}>
                      <Arrow from={[x, TOP_Y + 9]} to={[x, BOT_Y - 9]} color={color} width={3} progress={drop} />
                    </Fade>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* x = 1: 넣을 수 없는 자리(구멍) */}
      <circle cx={CX} cy={TOP_Y} r={6.5} style={{ fill: C.paper, stroke: C.ink, strokeWidth: 2.5 }} />
      <Fade show={stub}>
        <Line from={[CX, TOP_Y + 11]} to={[CX, TOP_Y + 42]} color={C.inkFaint} width={1.8} dashed />
        <Label x={CX} y={TOP_Y + 56} size={18} color={C.inkSoft}>
          오류
        </Label>
      </Fade>

      {/* 모이는 곳: 위는 1로, 아래는 2로(2는 나오지 않는 값 — 빈 동그라미) */}
      <Fade show={ring}>
        <circle cx={CX} cy={BOT_Y} r={7.5} style={{ fill: C.paper, stroke: C.number, strokeWidth: 3 }} />
      </Fade>
      <Fade show={gatherLabel}>
        <Label x={CX} y={BOT_Y - 42} size={18} weight="bold" color={C.number}>
          모이는 곳
        </Label>
      </Fade>
      {[-1, 1].map((dir) => (
        <g key={dir}>
          <Arrow from={[CX + dir * 66, TOP_Y + 18]} to={[CX + dir * 16, TOP_Y + 18]} color={C.inkSoft} width={2} headSize={8} progress={inward} />
          <Arrow from={[CX + dir * 66, BOT_Y - 16]} to={[CX + dir * 16, BOT_Y - 16]} color={C.number} width={2.5} headSize={9} progress={inward} />
        </g>
      ))}
    </g>
  );
}
