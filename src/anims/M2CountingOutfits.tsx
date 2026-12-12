/**
 * 중2 경우의 수 — 옷은 5벌인데 옷차림은 6가지(outfits).
 * 도입의 옷걸이: 상의 3벌, 하의 2벌(긴바지·반바지). 옷은 모두 3 + 2 = 5벌이다.
 * 상의 하나를 고르면 그 상의마다 하의를 2가지로 짝지을 수 있다 — 상의 한 벌이 한 줄(묶음)이 되고
 * 줄마다 옷차림이 2개씩 생긴다. 2개짜리 묶음이 3개이므로 옷차림은 3 × 2 = 6가지(곱의 법칙).
 * 옷걸이의 옷은 그대로 두고 '같은 옷'을 꺼내 짝짓는다(옷이 늘어나는 것이 아니라 짝짓는 방법을 센다).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, ease, lerp, mix, pts, pulse, r2, seg, stagger, alpha, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { closet: 0, first: 3.5, rest: 8, count: 12.5, product: 16, end: 19.5 };

export const meta: AnimMeta = {
  title: "상의 3벌과 하의 2벌로 짝지은 옷차림은 상의마다 2가지씩 3묶음, 모두 6가지예요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.closet, caption: "상의 3벌과 하의 2벌이 걸려 있어요. 옷은 모두 5벌이에요." },
    { at: T.first, caption: "첫째 상의에 하의를 하나씩 맞춰 보면 옷차림이 2가지 나와요." },
    { at: T.rest, caption: "둘째, 셋째 상의에도 하의가 똑같이 2가지씩 붙어요." },
    { at: T.count, caption: "상의마다 2가지씩, 묶음이 3개예요. 하나씩 세면 옷차림은 6가지예요." },
    { at: T.product, caption: "2가지씩 3묶음이라 곱하면 $3 \\times 2 = 6$. 옷은 5벌이지만 옷차림은 6가지예요." },
  ],
  still: T.end,
};

/* ───── 옷 모양(윗변 가운데가 (0, 0), 아래로 +) ───── */

const SHIRT: Pt[] = [
  [-8, 0],
  [-15, 2],
  [-24, 10],
  [-19, 17],
  [-15, 14],
  [-15, 34],
  [15, 34],
  [15, 14],
  [19, 17],
  [24, 10],
  [15, 2],
  [8, 0],
  [4, 4],
  [0, 5],
  [-4, 4],
];
const LONG: Pt[] = [
  [-14, 0],
  [14, 0],
  [16, 46],
  [3, 46],
  [0, 15],
  [-3, 46],
  [-16, 46],
];
const SHORT: Pt[] = [
  [-14, 0],
  [14, 0],
  [17, 24],
  [3, 24],
  [0, 12],
  [-3, 24],
  [-17, 24],
];
const SHIRT_POINTS = pts(SHIRT);
const PANTS_POINTS = [pts(LONG), pts(SHORT)];

const TOP_COLORS: Color[] = [C.data, C.function, C.geometry];
const PANTS_STYLE = [
  { fill: mix(C.function, C.ink, 0.45), stroke: mix(C.function, C.ink, 0.7) },
  { fill: mix(C.surface, C.number, 0.5), stroke: C.number },
];

/* ───── 자리 ───── */

const RAIL_Y = 18;
const HANG_Y = 27; // 옷걸이에 걸린 옷의 윗변
const SHIRT_X = [50, 102, 154];
const PANTS_X = [216, 266];
const COL_X = [70, 160, 250]; // 상의마다 한 줄(묶음)
const ROW_TOP = [113, 200]; // 긴바지 줄, 반바지 줄 — 상의 윗변
const PANTS_DROP = 32; // 상의 윗변에서 바지 윗변까지(상의 밑단이 허리를 2만큼 덮는다)
const BUNDLE = { top: 105, bottom: 263, half: 40 };
const RIGHT_X = 392; // 오른쪽 식 자리

/** 옷 하나 그리기 */
function Cloth({ kind, at, color }: { kind: "shirt" | 0 | 1; at: Pt; color?: Color }) {
  const style =
    kind === "shirt" ? { fill: mix(C.surface, color ?? C.ink, 0.45), stroke: color ?? C.ink, strokeWidth: 2 } : { fill: PANTS_STYLE[kind].fill, stroke: PANTS_STYLE[kind].stroke, strokeWidth: 2 };
  return (
    <g transform={`translate(${r2(at[0])} ${r2(at[1])})`}>
      <polygon points={kind === "shirt" ? SHIRT_POINTS : PANTS_POINTS[kind]} strokeLinejoin="round" style={style} />
      {kind !== "shirt" && <line x1={-14} x2={14} y1={4.5} y2={4.5} style={{ stroke: PANTS_STYLE[kind].stroke, strokeWidth: 1.5 }} />}
    </g>
  );
}

/** 옷걸이 고리 */
function Hanger({ x }: { x: number }) {
  return (
    <g style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 1.8 }} strokeLinecap="round">
      <path d={`M${x} ${HANG_Y}V${RAIL_Y + 4}`} />
      <path d={`M${x - 4} ${RAIL_Y + 1}a4 4 0 1 1 4 3`} />
    </g>
  );
}

/** 옷차림 (i번째 상의, j번째 하의)가 만들어지는 시각: 상의가 날아와 앉고, 이어서 하의 */
type Flight = { shirt: readonly [number, number]; pants: readonly [number, number] };
const FLIGHTS: Flight[][] = [
  // 첫째 상의: 긴바지 줄, 반바지 줄을 차례로
  [
    { shirt: [3.8, 4.5], pants: [4.6, 5.3] },
    { shirt: [5.6, 6.3], pants: [6.4, 7.1] },
  ],
  // 둘째·셋째 상의: 두 줄을 한꺼번에(상의 → 하의)
  [
    { shirt: [8.3, 9.0], pants: [9.1, 9.8] },
    { shirt: [8.3, 9.0], pants: [9.1, 9.8] },
  ],
  [
    { shirt: [10.1, 10.8], pants: [10.9, 11.6] },
    { shirt: [10.1, 10.8], pants: [10.9, 11.6] },
  ],
];

/** 옷차림 칸: i번째 상의 × j번째 하의 */
const SLOTS = FLIGHTS.flatMap((rows, i) => rows.map((f, j) => ({ i, j: j as 0 | 1, ...f })));

/** 날아가는 길: 곧게 가되 살짝 위로 떴다가 내려앉는다 */
function flyTo(from: Pt, to: Pt, p: number): Pt {
  return [lerp(from[0], to[0], p), lerp(from[1], to[1], p) - 18 * Math.sin(Math.PI * p)];
}

export default function M2CountingOutfits({ t }: AnimProps) {
  // 1. 옷걸이
  const shirtGlow = pulse(t, 0.6, 0.8);
  const pantsGlow = pulse(t, 1.4, 0.8);
  const shirtTag = seg(t, 0.6, 1.0);
  const pantsTag = seg(t, 1.4, 1.8);
  const sumEq = seg(t, 2.2, 2.6);
  // 4. 묶음과 세기
  const bundles = [0, 1, 2].map((i) => stagger(t, 12.7, 0.25, 0.4, i));
  const counts = [0, 1, 2, 3, 4, 5].map((k) => stagger(t, 13.5, 0.3, 0.25, k));
  // 5. 곱
  const productEq = seg(t, 16.2, 16.7, ease.out);
  const contrast = pulse(t, 17.1, 0.9);

  return (
    <g>
      {/* 옷걸이 */}
      <line x1={24} x2={294} y1={RAIL_Y} y2={RAIL_Y} strokeLinecap="round" style={{ stroke: C.inkFaint, strokeWidth: 3 }} />
      {[...SHIRT_X, ...PANTS_X].map((x) => (
        <Hanger key={x} x={x} />
      ))}
      {SHIRT_X.map((x, i) => (
        <g key={x}>
          <Cloth kind="shirt" at={[x, HANG_Y]} color={TOP_COLORS[i]} />
          {shirtGlow > 0.01 && <polygon points={SHIRT_POINTS} transform={`translate(${x} ${HANG_Y})`} strokeLinejoin="round" style={{ fill: "none", stroke: C.ink, strokeWidth: 2 + 2 * shirtGlow, opacity: shirtGlow }} />}
        </g>
      ))}
      {PANTS_X.map((x, j) => (
        <g key={x}>
          <Cloth kind={j as 0 | 1} at={[x, HANG_Y]} />
          {pantsGlow > 0.01 && (
            <polygon points={PANTS_POINTS[j]} transform={`translate(${x} ${HANG_Y})`} strokeLinejoin="round" style={{ fill: "none", stroke: C.ink, strokeWidth: 2 + 2 * pantsGlow, opacity: pantsGlow }} />
          )}
        </g>
      ))}
      <Fade show={shirtTag}>
        <Label x={SHIRT_X[1]} y={89} size={19} color={C.inkSoft}>
          상의 3벌
        </Label>
      </Fade>
      <Fade show={pantsTag}>
        <Label x={(PANTS_X[0] + PANTS_X[1]) / 2} y={89} size={19} color={C.inkSoft}>
          하의 2벌
        </Label>
      </Fade>

      {/* 상의마다 한 묶음 */}
      {COL_X.map((x, i) => (
        <Fade key={x} show={bundles[i]}>
          <rect
            x={x - BUNDLE.half}
            y={BUNDLE.top}
            width={BUNDLE.half * 2}
            height={BUNDLE.bottom - BUNDLE.top}
            rx={12}
            style={{ fill: alpha(TOP_COLORS[i], 0.1), stroke: alpha(TOP_COLORS[i], 0.55), strokeWidth: 1.8 }}
          />
          <Label x={x} y={278} size={19} color={TOP_COLORS[i]} weight="bold">
            2가지
          </Label>
        </Fade>
      ))}

      {SLOTS.map(({ i, j, shirt, pants }) => {
        const ps = seg(t, shirt[0], shirt[1]);
        const pp = seg(t, pants[0], pants[1]);
        // 자리에 앉은 옷: 바지를 먼저(상의 밑단이 덮는다)
        return (
          <g key={`${i}${j}`}>
            {pp >= 1 && <Cloth kind={j} at={[COL_X[i], ROW_TOP[j] + PANTS_DROP]} />}
            {ps >= 1 && <Cloth kind="shirt" at={[COL_X[i], ROW_TOP[j]]} color={TOP_COLORS[i]} />}
          </g>
        );
      })}

      {/* 세기: 묶음마다 차례로 1~6 */}
      {counts.map((c, k) => {
        const i = Math.floor(k / 2);
        const j = k % 2;
        return (
          <Fade key={k} show={c}>
            <Label x={COL_X[i] + 33} y={ROW_TOP[j] + 46} size={19} weight="bold" color={C.ink}>
              {String(k + 1)}
            </Label>
          </Fade>
        );
      })}

      {/* 날아가는 옷(맨 위) */}
      {SLOTS.map(({ i, j, shirt, pants }) => {
        const ps = seg(t, shirt[0], shirt[1]);
        const pp = seg(t, pants[0], pants[1]);
        return (
          <g key={`${i}${j}`}>
            {ps > 0 && ps < 1 && <Cloth kind="shirt" at={flyTo([SHIRT_X[i], HANG_Y], [COL_X[i], ROW_TOP[j]], ps)} color={TOP_COLORS[i]} />}
            {pp > 0 && pp < 1 && <Cloth kind={j} at={flyTo([PANTS_X[j], HANG_Y], [COL_X[i], ROW_TOP[j] + PANTS_DROP], pp)} />}
          </g>
        );
      })}

      {/* 오른쪽: 옷의 수와 옷차림의 수 */}
      <Fade show={sumEq}>
        <MathLabel tex="3 + 2 = 5" x={RIGHT_X} y={44} size={24 + 3 * contrast} color={C.inkSoft} />
        <Label x={RIGHT_X} y={76} size={19} color={C.inkSoft}>
          옷의 수
        </Label>
      </Fade>
      <Fade show={productEq}>
        <MathLabel tex="3 \times 2 = 6" x={RIGHT_X} y={170} size={26 + 3 * contrast} />
        <Label x={RIGHT_X} y={204} size={19} weight="bold">
          옷차림의 수
        </Label>
      </Fade>
    </g>
  );
}
