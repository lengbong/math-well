/**
 * 중3 이차방정식의 활용 — 땅에 길 내기(garden-path).
 * 가로 20 m, 세로 15 m인 땅에 폭 x m인 길을 가로·세로로 하나씩 내고 가장자리로 모으면 남은 땅은 (20 − x) × (15 − x).
 * 넓이 204에서 x = 3 또는 x = 32. x = 3이면 17 × 12 = 204로 그림과 맞는다.
 * 길을 넓히면 남은 땅이 줄어 폭 15 m에서 없어진다. x = 32는 (−12) × (−17) = 204로 식은 맞지만 길이가 음수 — 버린다.
 * 정리: 길의 폭은 0 < x < 15라서 답은 3 m.
 * 그림의 길이는 실제 비율이다(1 m = 9).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, Line, MathLabel, NumberLine, Panel, alpha, ease, lerp, mix, numberLine, pts, pulse, r2, seg, Dim, Dot } from "@/anims/kit";
import type { Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, check: 3.8, widen: 7.6, big: 11.4, rule: 15.2, end: 19.0 };

export const meta: AnimMeta = {
  title: "폭 32 m인 길은 식에는 맞아도 땅에 낼 수 없어요 — 근이 상황에 맞는지 따져요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "폭이 $x$ m인 길 두 개를 가장자리로 모아요. 남은 땅의 넓이가 $204$가 되는 $x$는 $3$과 $32$예요." },
    { at: T.check, caption: "$x = 3$이면 남은 땅은 가로 $17$, 세로 $12$로 넓이가 $204$예요. 길도 땅 안에 들어가요." },
    { at: T.widen, caption: "길을 넓히면 남은 땅이 줄어요. 폭이 $15$ m가 되면 남은 땅이 하나도 없어요." },
    { at: T.big, caption: "$x = 32$를 넣어도 넓이는 $204$가 나와요. 하지만 가로 $-12$, 세로 $-17$처럼 길이가 음수예요." },
    { at: T.rule, caption: "식으로는 두 근 다 맞아요. 하지만 길의 폭은 $0 < x < 15$여야 하니 답은 $3$ m예요." },
  ],
  still: T.end,
};

/* ───── 땅(가로 20 m, 세로 15 m) ───── */

const W = 20;
const H = 15;
const K = 9; // 1 m의 길이
const L = 64;
const TOP = 44;
const R = L + W * K;
const B = TOP + H * K;
const px = (m: number) => L + m * K;
const py = (m: number) => TOP + m * K;

/* ───── 수직선(길의 폭 x) ───── */

const NL = numberLine({ min: 0, max: 34, x0: 40, x1: 440, y: 262 });

/* ───── 확인 판 ───── */

const PX = 278; // 판 안 글의 왼쪽
const ROW3 = 84;
const ROW3B = 114;
const ROW32 = 156;
const ROW32B = 186;
const ROW32C = 214;

type Row = { at: number; tex: string };

/** 한 줄의 식이 차례로 바뀐다(앞의 것이 사라진 뒤 다음 것이 나타난다) */
function RowSeq({ items, t, x, y, size, color }: { items: Row[]; t: number; x: number; y: number; size: number; color: string }) {
  return (
    <g>
      {items.map((it, i) => {
        const next = items[i + 1];
        const op = seg(t, it.at, it.at + 0.3) * (next ? 1 - seg(t, next.at - 0.25, next.at) : 1);
        return op > 0.001 ? <MathLabel key={i} tex={it.tex} x={x} y={y} size={size} color={color} anchor="start" opacity={op} /> : null;
      })}
    </g>
  );
}

/** 맞음 표시(✓) — 선으로 그린다 */
function Check({ at, color, opacity }: { at: Pt; color: string; opacity: number }) {
  const [x, y] = at;
  return (
    <polyline
      points={pts([
        [x - 8, y],
        [x - 2, y + 7],
        [x + 10, y - 9],
      ])}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
      style={{ stroke: color, strokeWidth: 4 }}
    />
  );
}

/** 틀림 표시(✗) — 선으로 그린다 */
function Cross({ at, color, opacity }: { at: Pt; color: string; opacity: number }) {
  const [x, y] = at;
  const d = 8;
  return (
    <g opacity={opacity}>
      <Line from={[x - d, y - d]} to={[x + d, y + d]} color={color} width={4} />
      <Line from={[x - d, y + d]} to={[x + d, y - d]} color={color} width={4} />
    </g>
  );
}

export default function M3PathWidthCheck({ t }: AnimProps) {
  /* 1. 길을 가장자리로 모으기 */
  const push = seg(t, 0.3, 1.9, ease.inOut);
  const sideIn = seg(t, 2.0, 2.4);
  const rootsIn = seg(t, 2.5, 2.8);
  const rowsIn = seg(t, 2.6, 3.0);

  /* 2. x = 3 넣어 보기 */
  const toNum = seg(t, 4.5, 4.8);
  const ok3 = seg(t, 5.9, 6.2);

  /* 3. 길 넓히기: 3 → 15, 그리고 5. 다시 3으로 */
  const x = 3 + 12 * seg(t, 8.0, 10.3, ease.inOut) - 12 * seg(t, 15.5, 16.8, ease.inOut);
  const sideOn = t < T.rule ? sideIn * (1 - seg(t, 7.7, 7.9)) : seg(t, 16.8, 17.1);
  const marker = seg(t, 7.7, 7.9) * (1 - seg(t, 16.8, 17.0));
  const empty = seg(t, 10.4, 10.7) * (1 - seg(t, 15.3, 15.5));

  /* 4. x = 32 넣어 보기 */
  const why32 = seg(t, 13.0, 13.3);
  const no32 = seg(t, 13.6, 13.9);

  /* 5. 길의 폭이 될 수 있는 범위 */
  const band = seg(t, 17.0, 17.4);
  const hit = pulse(t, 17.8, 0.9);

  // 길: 세로 길의 왼쪽 끝 vx, 가로 길의 위쪽 끝 hy(땅의 왼쪽 위에서 잰 m)
  const vx = lerp((W - x) / 2, W - x, push);
  const hy = lerp((H - x) / 2, H - x, push);
  const cols = [
    [0, vx],
    [vx + x, W],
  ].filter(([a, b]) => b - a > 0.02);
  const rows = [
    [0, hy],
    [hy + x, H],
  ].filter(([a, b]) => b - a > 0.02);
  const road: Pt[] = [
    [vx, 0],
    [vx + x, 0],
    [vx + x, hy],
    [W, hy],
    [W, hy + x],
    [vx + x, hy + x],
    [vx + x, H],
    [vx, H],
    [vx, hy + x],
    [0, hy + x],
    [0, hy],
    [vx, hy],
  ].map(([a, b]) => [px(a), py(b)] as Pt);

  // 남은 땅(모은 뒤): 가로 W − x, 세로 H − x
  const restW = (W - x) * K;
  const restH = (H - x) * K;
  const numbers = t < T.widen ? toNum : 1; // 2장부터는 x = 3을 넣은 수
  const sideW = sideOn * (1 - numbers);
  const sideN = sideOn * numbers;

  return (
    <g>
      {/* 땅: 남은 땅 조각과 길 */}
      {cols.flatMap(([x0, x1]) =>
        rows.map(([y0, y1]) => (
          <rect
            key={`${x0}-${y0}`}
            x={r2(px(x0))}
            y={r2(py(y0))}
            width={r2((x1 - x0) * K)}
            height={r2((y1 - y0) * K)}
            style={{ fill: C.geometrySoft, stroke: C.geometry, strokeWidth: 1.5 }}
          />
        )),
      )}
      <polygon points={pts(road)} strokeLinejoin="round" style={{ fill: C.goldSoft, stroke: C.gold, strokeWidth: 1.5 }} />
      <rect x={L} y={TOP} width={W * K} height={H * K} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />

      <MathLabel tex="20\text{ m}" x={(L + R) / 2} y={TOP - 15} size={20} color={C.ink} />
      <MathLabel tex="15\text{ m}" x={L - 8} y={(TOP + B) / 2} size={20} color={C.ink} anchor="end" />

      {/* 길의 폭 x */}
      <Dim from={[px(vx), B]} to={[px(vx + x), B]} offset={9} ends="tick" color={C.gold} />
      <MathLabel tex="x" x={px(vx + x / 2)} y={B + 27} size={20} color={C.gold} />

      {/* 남은 땅의 가로·세로 */}
      {sideOn > 0.001 && restH > 20 && (
        <g>
          {sideW > 0.001 && (
            <g opacity={sideW}>
              <MathLabel tex="20 - x" x={L + restW / 2} y={TOP + restH - 8} size={20} color={C.geometry} valign="bottom" />
              <MathLabel tex="15 - x" x={L + restW - 9} y={TOP + restH / 2} size={20} color={C.geometry} anchor="end" />
            </g>
          )}
          {sideN > 0.001 && (
            <g opacity={sideN}>
              <MathLabel tex="17" x={L + restW / 2} y={TOP + restH - 8} size={20} color={C.geometry} valign="bottom" />
              <MathLabel tex="12" x={L + restW - 9} y={TOP + restH / 2} size={20} color={C.geometry} anchor="end" />
            </g>
          )}
        </g>
      )}
      {empty > 0.001 && (
        <Label x={(L + R) / 2} y={(TOP + B) / 2} size={18} opacity={empty} halo>
          남은 땅이 없어요
        </Label>
      )}

      {/* 식과 두 근 확인 */}
      <MathLabel tex="(20 - x)(15 - x) = 204" x={369} y={30} size={20} color={C.ink} />
      {rowsIn > 0.001 && (
        <g opacity={rowsIn}>
          <Panel x={264} y={58} w={210} h={174} />
          <MathLabel tex="x = 3" x={PX} y={ROW3} size={22} color={C.ink} anchor="start" />
          <MathLabel tex="x = 32" x={PX} y={ROW32} size={22} color={C.ink} anchor="start" />
        </g>
      )}
      {hit > 0 && <MathLabel tex="x = 3" x={PX} y={ROW3} size={22} color={C.gold} anchor="start" opacity={hit} />}
      <RowSeq
        items={[
          { at: 4.5, tex: "(20 - 3)(15 - 3)" },
          { at: 5.25, tex: "17 \\times 12 = 204" },
        ]}
        t={t}
        x={PX + 12}
        y={ROW3B}
        size={20}
        color={C.inkSoft}
      />
      {ok3 > 0.001 && <Check at={[PX + 72, ROW3]} color={C.good} opacity={ok3} />}
      <RowSeq
        items={[
          { at: 11.6, tex: "(20 - 32)(15 - 32)" },
          { at: 12.35, tex: "(-12) \\times (-17) = 204" },
        ]}
        t={t}
        x={PX + 6}
        y={ROW32B}
        size={20}
        color={C.inkSoft}
      />
      {why32 > 0.001 && (
        <Label x={PX + 12} y={ROW32C} size={18} color={C.inkSoft} anchor="start" opacity={why32}>
          길이가 음수예요
        </Label>
      )}
      {no32 > 0.001 && <Cross at={[PX + 86, ROW32]} color={C.bad} opacity={no32} />}

      {/* 수직선: 길의 폭이 될 수 있는 수 */}
      {band > 0.001 && (
        <g opacity={band}>
          <Line from={[NL.X(0), NL.y]} to={[NL.X(15), NL.y]} color={alpha(C.gold, 0.5)} width={10} />
          <MathLabel tex="0 < x < 15" x={NL.X(9)} y={NL.y - 42} size={20} color={C.gold} />
        </g>
      )}
      {hit > 0 && <Line from={[NL.X(0), NL.y]} to={[NL.X(15), NL.y]} color={alpha(C.gold, 0.5)} width={10 + 6 * hit} />}
      <NumberLine line={NL} step={1} labelStep={5} />
      <MathLabel tex="x" x={NL.X(34) + 26} y={NL.y} size={20} color={C.ink} anchor="start" />
      {band > 0.001 && (
        <g opacity={band}>
          {[0, 15].map((v) => (
            <circle key={v} cx={r2(NL.X(v))} cy={NL.y} r={5.5} style={{ fill: C.paper, stroke: C.gold, strokeWidth: 2.5 }} />
          ))}
        </g>
      )}
      {marker > 0.001 && <Line from={[NL.X(x), NL.y - 13]} to={[NL.X(x), NL.y + 13]} color={C.gold} width={4} opacity={marker} />}
      {rootsIn > 0.001 && (
        <g opacity={rootsIn}>
          {[
            { v: 3, c: mix(C.ink, C.good, ok3) },
            { v: 32, c: mix(C.ink, C.bad, no32) },
          ].map(({ v, c }) => (
            <g key={v}>
              <Dot at={[NL.X(v), NL.y]} r={6.5} color={c} />
              <MathLabel tex={String(v)} x={NL.X(v)} y={NL.y - 13} size={20} color={c} valign="bottom" />
            </g>
          ))}
        </g>
      )}
    </g>
  );
}
