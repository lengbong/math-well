/**
 * 초6 직육면체의 부피 — 길이가 곧 개수(formula 단계, "가로의 길이 = 한 줄의 개수" 글 바로 앞).
 * 도입의 상자 가(가로 4 cm, 세로 3 cm, 높이 2 cm)에 한 모서리가 1 cm인 쌓기나무를 채운다:
 * 가로 4 cm → 한 줄에 4개, 세로 3 cm → 4개씩 3줄(한 층 12개), 높이 2 cm → 12개씩 2층(모두 24개).
 * 식(4 × 3 × 2 = 24)은 마지막 장면에서만.
 * 색은 레슨의 위젯(CubeVolumeBuilder)과 같다: 1층 주황, 2층 파랑, 상자 테두리 brand. 지금 세는 모서리는 굵은 brand, 눈금도 brand
 *   (금색으로 칠하면 1층의 주황 쌓기나무와 섞여 보이지 않는다).
 * 그림은 교과서의 겨냥도처럼 앞면이 정면이고, 깊이(세로)는 0.7배로 오른쪽 위로 비스듬히 그린다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, alpha, clamp, ease, mix, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, row: 2.6, rows: 6.5, layer: 10.4, rule: 13.8, end: 17.6 };

export const meta: AnimMeta = {
  title: "가로 4\u00a0cm, 세로 3\u00a0cm, 높이 2\u00a0cm인 상자에는 1\u00a0cm³ 쌓기나무가 4개씩 3줄, 2층으로 24개 들어가요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "가로 4 cm, 세로 3 cm, 높이 2 cm인 빈 상자예요. 모서리에 1 cm마다 눈금을 그었어요." },
    { at: T.row, caption: "한 모서리가 1 cm인 쌓기나무를 넣어요. 가로 4 cm에는 꼭 4개, 한 줄에 4개예요." },
    { at: T.rows, caption: "세로 3 cm에는 그런 줄이 3줄 들어가요. 4개씩 3줄이니 한 층에 12개예요." },
    { at: T.layer, caption: "높이 2 cm에는 그런 층이 2층 쌓여요. 12개씩 2층이니 모두 24개예요." },
    { at: T.rule, caption: "길이의 수가 곧 개수예요. $4 \\times 3 \\times 2 = 24$, 이 상자의 부피는 24 cm³예요." },
  ],
  still: T.end,
};

/* ───── 상자와 겨냥도 ───── */

/** 가로·세로·높이(칸) */
const NX = 4;
const NY = 3;
const NZ = 2;
const DEG = Math.PI / 180;
/** 1 cm = 42 */
const S = 42;
/** 깊이 방향 한 칸: 0.7배로 줄여 38° 위로 */
const DX = 0.7 * S * Math.cos(38 * DEG);
const DY = 0.7 * S * Math.sin(38 * DEG);
/** 상자 앞 왼쪽 아래 꼭짓점 */
const O: Pt = [68, 220];
const P = (x: number, y: number, z: number): Pt => [O[0] + S * x + DX * y, O[1] - S * z - DY * y];

/** 층마다 색(위젯과 같다) — 1층 주황, 2층 파랑 */
const LAYER = [C.number, C.function];
/** 면 진하기(위젯과 같다): 윗면이 가장 옅고 옆면이 가장 진하다 */
const SHADE = { top: 0.3, front: 0.55, side: 0.8 };
const CUBE_STROKE = alpha(C.ink, 0.6);

/** 오른쪽 셈판의 가운데 */
const PX = 392;

const ptsAttr = (p: readonly Pt[]) => p.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" ");
const segAttr = (a: Pt, b: Pt) => ({ x1: r2(a[0]), y1: r2(a[1]), x2: r2(b[0]), y2: r2(b[1]) });

/** 쌓기나무 하나: 보이는 앞·위·오른쪽 면. lift만큼 위에서 내려오는 중 */
function Cube({ i, j, l, lift, show }: { i: number; j: number; l: number; lift: number; show: number }) {
  if (!(show > 0.001)) return null;
  const q = (x: number, y: number, z: number): Pt => {
    const p = P(x, y, z);
    return [p[0], p[1] - lift];
  };
  const col = LAYER[l];
  const face = (pts: Pt[], shade: number) => (
    <polygon points={ptsAttr(pts)} strokeLinejoin="round" style={{ fill: mix(C.surface, col, shade), stroke: CUBE_STROKE, strokeWidth: 1.1 }} />
  );
  return (
    <g opacity={show < 0.999 ? r2(show) : undefined}>
      {face([q(i, j, l), q(i + 1, j, l), q(i + 1, j, l + 1), q(i, j, l + 1)], SHADE.front)}
      {face([q(i, j, l + 1), q(i + 1, j, l + 1), q(i + 1, j + 1, l + 1), q(i, j + 1, l + 1)], SHADE.top)}
      {face([q(i + 1, j, l), q(i + 1, j + 1, l), q(i + 1, j + 1, l + 1), q(i + 1, j, l + 1)], SHADE.side)}
    </g>
  );
}

/** 쌓기나무 하나가 내려오는 정도(0 → 1). 앞줄은 하나씩, 뒷줄은 줄째로, 2층은 층째로 */
function dropOf(t: number, i: number, j: number, l: number): number {
  if (l === 1) return seg(t, 10.9, 11.9, ease.out);
  if (j === 0) return stagger(t, 3.0, 0.55, 0.5, i, ease.out);
  return seg(t, 7.0 + 0.7 * (j - 1), 7.6 + 0.7 * (j - 1), ease.out);
}

/* 상자 꼭짓점 */
const V = {
  f00: P(0, 0, 0),
  f40: P(NX, 0, 0),
  f42: P(NX, 0, NZ),
  f02: P(0, 0, NZ),
  b00: P(0, NY, 0),
  b40: P(NX, NY, 0),
  b42: P(NX, NY, NZ),
  b02: P(0, NY, NZ),
};
const SEEN_EDGES: [Pt, Pt][] = [
  [V.f00, V.f40],
  [V.f40, V.f42],
  [V.f42, V.f02],
  [V.f02, V.f00],
  [V.f02, V.b02],
  [V.f42, V.b42],
  [V.b02, V.b42],
  [V.f40, V.b40],
  [V.b40, V.b42],
];
const HIDDEN_EDGES: [Pt, Pt][] = [
  [V.b00, V.f00],
  [V.b00, V.b40],
  [V.b00, V.b02],
];

/** 눈금: 가로(앞 아래 모서리, 아래로), 세로(오른쪽 아래 모서리, 오른쪽으로), 높이(앞 왼쪽 모서리, 왼쪽으로) */
const TICK = 7;
const TICKS_X = Array.from({ length: NX + 1 }, (_, k) => P(k, 0, 0));
const TICKS_Y = Array.from({ length: NY + 1 }, (_, k) => P(NX, k, 0));
const TICKS_Z = Array.from({ length: NZ + 1 }, (_, k) => P(0, 0, k));

/* 길이와 개수 글자 자리 */
const LEN_X: Pt = [P(NX / 2, 0, 0)[0], O[1] + 22];
const LEN_Y: Pt = [P(NX, NY / 2, 0)[0] + 16, P(NX, NY / 2, 0)[1] + 14];
const LEN_Z: Pt = [O[0] - 12, P(0, 0, NZ / 2)[1]];
const COUNT_GAP = 26;

/** 그리는 순서: 뒤 줄부터, 아래층부터, 왼쪽부터 */
const ORDER: [number, number, number][] = [];
for (let j = NY - 1; j >= 0; j--) for (let l = 0; l < NZ; l++) for (let i = 0; i < NX; i++) ORDER.push([i, j, l]);

export default function E6CuboidVolumeCount({ t }: AnimProps) {
  const cover = seg(t, -0.6, -0.1);
  /** 지금 세는 모서리(굵은 brand) */
  const hiX = seg(t, 2.7, 3.0) * (1 - seg(t, 5.8, 6.2));
  const hiY = seg(t, 6.6, 6.9) * (1 - seg(t, 9.6, 10.0));
  const hiZ = seg(t, 10.5, 10.8) * (1 - seg(t, 13.1, 13.5));
  const countX = seg(t, 5.3, 5.6);
  const countY = seg(t, 8.5, 8.8);
  const countZ = seg(t, 12.1, 12.4);
  const tally = seg(t, 3.0, 3.3) * (1 - seg(t, 13.9, 14.2));
  const rule = seg(t, 14.25, 14.7);
  const volume = seg(t, 14.9, 15.3);

  const drops = ORDER.map(([i, j, l]) => dropOf(t, i, j, l));
  /** 다 내려온(거의 닿은) 쌓기나무 수 */
  const landed = drops.filter((p) => p > 0.95).length;
  const cubes = ORDER.map(([i, j, l], k) => {
    const p = drops[k];
    const lift = (1 - p) * (l === 1 ? 60 : 46);
    return <Cube key={`${i}-${j}-${l}`} i={i} j={j} l={l} lift={lift} show={clamp(p / 0.3, 0, 1)} />;
  });

  const tickColor = (hi: number) => mix(C.inkSoft, C.brand, hi);

  return (
    <g>
      <Fade show={cover}>
        {/* 상자의 먼 면(바닥·뒤·왼쪽)을 옅게 — 빈 상자의 안쪽 */}
        <polygon points={ptsAttr([V.f00, V.f40, V.b40, V.b00])} style={{ fill: mix(C.surface, C.brand, 0.1), stroke: "none" }} />
        <polygon points={ptsAttr([V.b00, V.b40, V.b42, V.b02])} style={{ fill: mix(C.surface, C.brand, 0.05), stroke: "none" }} />
        <polygon points={ptsAttr([V.f00, V.b00, V.b02, V.f02])} style={{ fill: mix(C.surface, C.brand, 0.05), stroke: "none" }} />
        {HIDDEN_EDGES.map(([a, b], k) => (
          <line key={`h${k}`} {...segAttr(a, b)} strokeDasharray="5 4" strokeLinecap="round" style={{ stroke: alpha(C.brand, 0.55), strokeWidth: 1.4 }} />
        ))}
      </Fade>

      {cubes}

      <Fade show={cover}>
        {/* 지금 세는 모서리 */}
        {hiX > 0.001 && <line {...segAttr(V.f00, V.f40)} strokeLinecap="round" style={{ stroke: alpha(C.brand, hiX), strokeWidth: 5 }} />}
        {hiY > 0.001 && <line {...segAttr(V.f40, V.b40)} strokeLinecap="round" style={{ stroke: alpha(C.brand, hiY), strokeWidth: 5 }} />}
        {hiZ > 0.001 && <line {...segAttr(V.f00, V.f02)} strokeLinecap="round" style={{ stroke: alpha(C.brand, hiZ), strokeWidth: 5 }} />}
        {SEEN_EDGES.map(([a, b], k) => (
          <line key={`e${k}`} {...segAttr(a, b)} strokeLinecap="round" style={{ stroke: C.brand, strokeWidth: 1.8 }} />
        ))}
        {/* 1 cm 눈금 */}
        {TICKS_X.map((p, k) => (
          <line key={`tx${k}`} {...segAttr(p, [p[0], p[1] + TICK])} strokeLinecap="round" style={{ stroke: tickColor(hiX), strokeWidth: 1.8 }} />
        ))}
        {TICKS_Y.map((p, k) => (
          <line key={`ty${k}`} {...segAttr(p, [p[0] + TICK, p[1]])} strokeLinecap="round" style={{ stroke: tickColor(hiY), strokeWidth: 1.8 }} />
        ))}
        {TICKS_Z.map((p, k) => (
          <line key={`tz${k}`} {...segAttr(p, [p[0] - TICK, p[1]])} strokeLinecap="round" style={{ stroke: tickColor(hiZ), strokeWidth: 1.8 }} />
        ))}
        {/* 길이 */}
        <Label x={LEN_X[0]} y={LEN_X[1]} color={C.inkSoft}>
          4 cm
        </Label>
        <Label x={LEN_Y[0]} y={LEN_Y[1]} anchor="start" color={C.inkSoft}>
          3 cm
        </Label>
        <Label x={LEN_Z[0]} y={LEN_Z[1]} anchor="end" color={C.inkSoft}>
          2 cm
        </Label>
      </Fade>

      {/* 길이 = 개수 */}
      <Fade show={countX}>
        <Label x={LEN_X[0]} y={LEN_X[1] + COUNT_GAP} weight="bold">
          4개씩
        </Label>
      </Fade>
      <Fade show={countY}>
        <Label x={LEN_Y[0]} y={LEN_Y[1] + COUNT_GAP} anchor="start" weight="bold">
          3줄
        </Label>
      </Fade>
      <Fade show={countZ}>
        <Label x={LEN_Z[0]} y={LEN_Z[1] + COUNT_GAP} anchor="end" weight="bold">
          2층
        </Label>
      </Fade>

      {/* 오른쪽 셈판: 들어간 쌓기나무 수 → 마지막에 식 */}
      <Fade show={tally}>
        <Label x={PX} y={54} size={18} color={C.inkSoft}>
          쌓기나무
        </Label>
        <Label x={PX} y={90} size={30} weight="bold">
          {`${landed}개`}
        </Label>
      </Fade>
      <Fade show={rule}>
        <MathLabel tex="4 \times 3 \times 2 = 24" x={PX} y={80} size={24} />
      </Fade>
      <Fade show={volume}>
        <Label x={PX} y={122} size={22} weight="bold">
          부피 24 cm³
        </Label>
      </Fade>
    </g>
  );
}
