/**
 * 초6 각기둥 — 모서리와 꼭짓점을 줄 세워 세기(count-parts 단계, 규칙을 말로 정리하기 직전).
 * 오각기둥: 밑면은 외접원 반지름 1인 정오각형(한 변 약 1.18), 높이 1.3. 앞에 옆면 하나가 오게 놓았다.
 * 모서리 색은 위젯(E6SolidStackPrism)의 세 무리와 같다 — 초록 아래 밑면 둘레, 보라 위 밑면 둘레, 주황 옆 모서리.
 * 세 무리를 빼내 줄마다 세로 막대로 세우면 줄마다 5개(밑면의 변의 수)씩. 막대는 실제 길이의 비율 그대로(1칸 = 30).
 * 꼭짓점은 아래 밑면 5개(초록 점)와 위 밑면 5개(보라 점) — 위젯의 꼭짓점 색과 같다.
 * 그림은 3차원 좌표를 평행 투영한다. 보이지 않는 모서리는 점선, 보이지 않는 꼭짓점은 옅은 점.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, MathLabel, lerp, mix, pulse, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, green: 2.4, rest: 6.0, edges: 10.0, verts: 13.0, rule: 16.0, end: 19.5 };

export const meta: AnimMeta = {
  title: "오각기둥의 모서리를 세 무리로 나눠 줄 세우면 5개씩 세 줄이고, 꼭짓점은 두 밑면에 5개씩이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "오각기둥이에요. 모서리를 초록·보라·주황, 세 무리로 나눠 칠했어요." },
    { at: T.green, caption: "초록 모서리를 빼내 한 줄로 세워요. 아래 밑면의 변마다 하나씩, 5개예요." },
    { at: T.rest, caption: "보라는 위 밑면의 변마다, 주황은 아래 꼭짓점마다 하나씩이에요. 줄마다 5개예요." },
    { at: T.edges, caption: "5개씩 세 줄이니 모서리는 모두 15개예요." },
    { at: T.verts, caption: "꼭짓점은 아래 밑면에 5개, 위 밑면에 5개, 모두 10개예요." },
    { at: T.rule, caption: "줄마다 밑면의 변의 수만큼이에요. 모서리는 $5 \\times 3$, 꼭짓점은 $5 \\times 2$예요." },
  ],
  still: T.end,
};

/* ───── 오각기둥과 카메라 ───── */

type V3 = readonly [number, number, number];
const N = 5;
const H = 1.3;
const DEG = Math.PI / 180;
const YAW = 25 * DEG;
const PITCH = 22 * DEG;
/** 1칸 = 70 */
const S = 70;
/** 아래 밑면의 중심이 놓이는 자리 */
const O: Pt = [118, 198];

function project(p: V3): [number, number] {
  const ca = Math.cos(YAW);
  const sa = Math.sin(YAW);
  const X = p[0] * ca + p[1] * sa;
  const up = (-p[0] * sa + p[1] * ca) * Math.sin(PITCH) + p[2] * Math.cos(PITCH);
  return [O[0] + X * S, O[1] - up * S];
}
/** 보는 쪽(이쪽을 향한 면이 보인다) */
const VIEW: V3 = [Math.sin(YAW) * Math.cos(PITCH), -Math.cos(YAW) * Math.cos(PITCH), Math.sin(PITCH)];

/** 밑면 꼭짓점의 각: 꼭짓점 4 → 0 사이의 옆면이 앞을 본다 */
const ANG = Array.from({ length: N }, (_, i) => -Math.PI / 2 + Math.PI / N + (2 * Math.PI * i) / N);
const BOT = ANG.map((a) => project([Math.cos(a), Math.sin(a), 0]));
const TOP = ANG.map((a) => project([Math.cos(a), Math.sin(a), H]));
/** 옆면 i(꼭짓점 i → i+1)가 보이나 */
const SIDE_SEEN = ANG.map((a) => {
  const m = a + Math.PI / N;
  return Math.cos(m) * VIEW[0] + Math.sin(m) * VIEW[1] > 0;
});
const prev = (i: number) => (i + N - 1) % N;
const next = (i: number) => (i + 1) % N;
/** 밑면의 한 변 */
const EDGE_A = 2 * Math.sin(Math.PI / N);

const FACE_SIDE = mix(C.functionSoft, C.surface, 0.15);
const FACE_TOP = mix(C.geometrySoft, C.geometry, 0.18);

/* ───── 모서리 세 무리와 줄 ───── */

const GROUP_COLOR = [C.geometry, C.algebra, C.number];
const GROUP_NAME = ["아래 밑면 둘레", "위 밑면 둘레", "옆 모서리"];

interface Edge {
  g: number;
  a: Pt;
  b: Pt;
  hidden: boolean;
  len: number;
  /** 줄에서의 자리(왼쪽부터) */
  slot: number;
}

const RAW: Omit<Edge, "slot">[] = [
  ...ANG.map((_, i) => ({ g: 0, a: BOT[i], b: BOT[next(i)], hidden: !SIDE_SEEN[i], len: EDGE_A })),
  ...ANG.map((_, i) => ({ g: 1, a: TOP[i], b: TOP[next(i)], hidden: false, len: EDGE_A })),
  ...ANG.map((_, i) => ({ g: 2, a: BOT[i], b: TOP[i], hidden: !SIDE_SEEN[i] && !SIDE_SEEN[prev(i)], len: H })),
];
const midX = (e: { a: Pt; b: Pt }) => (e.a[0] + e.b[0]) / 2;
/** 무리 안에서 화면 왼쪽에 있는 모서리부터 줄의 왼쪽 자리로 — 날아가는 길이 덜 엇갈린다 */
const EDGES: Edge[] = RAW.map((e) => ({ ...e, slot: RAW.filter((f) => f.g === e.g && midX(f) < midX(e)).length }));

/** 줄 가운데 높이 */
const ROW_Y = [66, 134, 202];
const STICK_X0 = 270;
const STICK_DX = 24;
/** 줄의 막대: 1칸 = 30(입체의 절반 비율) */
const KS = 30;
const COUNT_X = 392;
/** 맨 아래 줄(모두 몇 개) */
const SUM_Y = 264;
const SUM_LINE_Y = 236;

/** 무리마다 날아가는 시각: 시작, 간격, 걸리는 시간 */
const FLY = [
  { start: 2.9, gap: 0.35, dur: 0.9 },
  { start: 6.2, gap: 0.22, dur: 0.75 },
  { start: 8.0, gap: 0.22, dur: 0.75 },
];
const flyP = (t: number, e: Edge) => stagger(t, FLY[e.g].start, FLY[e.g].gap, FLY[e.g].dur, e.slot);
/** 무리의 이름표와 '5개'가 나오는 시각 */
const NAME_AT = [2.6, 6.05, 7.85];
const COUNT_AT = [5.3, 7.85, 9.5];

/** 모서리 하나: 입체 위 자리 → 줄의 세로 막대(가운데·각·길이를 따로 옮긴다) */
function stickAt(e: Edge, p: number): [Pt, Pt] {
  const c0: Pt = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
  const c1: Pt = [STICK_X0 + e.slot * STICK_DX, ROW_Y[e.g]];
  let th0 = Math.atan2(e.b[1] - e.a[1], e.b[0] - e.a[0]);
  // 줄에서는 세로(위를 향해) — 가까운 쪽으로 돌린다
  const th1 = -Math.PI / 2;
  while (th0 - th1 > Math.PI / 2) th0 -= Math.PI;
  while (th0 - th1 < -Math.PI / 2) th0 += Math.PI;
  const L0 = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]);
  const L1 = e.len * KS;
  // 가운데는 위로 살짝 떠서 간다
  const c: Pt = [lerp(c0[0], c1[0], p), lerp(c0[1], c1[1], p) - 26 * Math.sin(Math.PI * p)];
  const th = lerp(th0, th1, p);
  const L = lerp(L0, L1, p) / 2;
  return [
    [c[0] - Math.cos(th) * L, c[1] - Math.sin(th) * L],
    [c[0] + Math.cos(th) * L, c[1] + Math.sin(th) * L],
  ];
}

const seg2 = (a: Pt, b: Pt) => ({ x1: r2(a[0]), y1: r2(a[1]), x2: r2(b[0]), y2: r2(b[1]) });

export default function E6PrismCountRows({ t }: AnimProps) {
  const total = seg(t, 10.3, 10.7);
  const vertsIn = (i: number, top: boolean) => stagger(t, top ? 14.1 : 13.2, 0.12, 0.3, i);
  const vertCount = [seg(t, 13.95, 14.2), seg(t, 14.85, 15.1)];
  const vertTotal = seg(t, 15.2, 15.5);
  const rule = seg(t, 16.3, 16.8);

  return (
    <g>
      {/* 입체의 면(보이는 면만 — 볼록한 입체라 겹치지 않는다) */}
      {ANG.map((_, i) =>
        SIDE_SEEN[i] ? (
          <polygon
            key={`s${i}`}
            points={[BOT[i], BOT[next(i)], TOP[next(i)], TOP[i]].map(([x, y]) => `${r2(x)},${r2(y)}`).join(" ")}
            style={{ fill: FACE_SIDE, stroke: FACE_SIDE, strokeWidth: 0.5 }}
          />
        ) : null,
      )}
      <polygon points={TOP.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" ")} style={{ fill: FACE_TOP, stroke: FACE_TOP, strokeWidth: 0.5 }} />

      {/* 모서리가 빠져나간 자리(옅은 선) */}
      {EDGES.map((e, i) => (
        <line key={`g${i}`} {...seg2(e.a, e.b)} strokeDasharray={e.hidden ? "4 4" : undefined} style={{ stroke: C.inkFaint, strokeWidth: 1.2 }} />
      ))}

      {/* 꼭짓점: 아래 밑면(초록)·위 밑면(보라) */}
      {ANG.map((_, i) => {
        const hiddenB = !SIDE_SEEN[i] && !SIDE_SEEN[prev(i)];
        return (
          <g key={`v${i}`}>
            <Fade show={vertsIn(i, false)}>
              <Dot at={BOT[i]} r={7} color={C.geometry} opacity={hiddenB ? 0.5 : 1} />
            </Fade>
            <Fade show={vertsIn(i, true)}>
              <Dot at={TOP[i]} r={7} color={C.algebra} />
            </Fade>
          </g>
        );
      })}

      {/* 모서리: 입체 위에서 줄로 날아간다 */}
      {EDGES.map((e, i) => {
        const p = flyP(t, e);
        const [a, b] = stickAt(e, p);
        const flash = pulse(t, FLY[e.g].start + FLY[e.g].gap * e.slot - 0.05, 0.5);
        return (
          <g key={`e${i}`}>
            {/* 떠나는 순간의 빛: 제 무리 색으로(금색이면 주황 무리 '옆 모서리'와 헷갈린다) */}
            {flash > 0.001 && <line {...seg2(a, b)} strokeLinecap="round" opacity={r2(flash * 0.35)} style={{ stroke: GROUP_COLOR[e.g], strokeWidth: 10 }} />}
            <line
              {...seg2(a, b)}
              strokeLinecap="round"
              strokeDasharray={e.hidden && p < 0.3 ? "5 4" : undefined}
              style={{ stroke: GROUP_COLOR[e.g], strokeWidth: p > 0.5 ? 4 : 3 }}
            />
          </g>
        );
      })}

      {/* 줄 이름과 개수 */}
      {ROW_Y.map((y, g) => (
        <g key={`r${g}`}>
          <Fade show={seg(t, NAME_AT[g], NAME_AT[g] + 0.3)}>
            <Label x={STICK_X0 - 10} y={y - 36} size={18} anchor="start" color={GROUP_COLOR[g]}>
              {GROUP_NAME[g]}
            </Label>
          </Fade>
          <Fade show={seg(t, COUNT_AT[g], COUNT_AT[g] + 0.2)}>
            <Label x={COUNT_X} y={y} size={22} anchor="start" weight="bold" color={GROUP_COLOR[g]}>
              5개
            </Label>
          </Fade>
        </g>
      ))}

      {/* 세 줄을 더해 모서리 모두 — 정리 장면에서 곱셈으로 바뀐다 */}
      <Fade show={total}>
        <line x1={STICK_X0 - 14} x2={COUNT_X + 52} y1={SUM_LINE_Y} y2={SUM_LINE_Y} style={{ stroke: C.inkSoft, strokeWidth: 1.5 }} />
      </Fade>
      <Fade show={total * (1 - rule)}>
        <Label x={STICK_X0 - 10} y={SUM_Y} size={20} anchor="start">
          모서리 모두
        </Label>
        <Label x={COUNT_X} y={SUM_Y} size={22} anchor="start" weight="bold">
          15개
        </Label>
      </Fade>
      <Fade show={rule}>
        <MathLabel tex="\text{모서리} = 5 \times 3 = 15" x={(STICK_X0 - 10 + COUNT_X + 50) / 2} y={SUM_Y} size={22} />
      </Fade>

      {/* 꼭짓점 개수 */}
      <Fade show={vertCount[0]}>
        <Label x={BOT[0][0] + 16} y={BOT[0][1] + 6} size={20} anchor="start" color={C.geometry} weight="bold">
          5개
        </Label>
      </Fade>
      <Fade show={vertCount[1]}>
        <Label x={TOP[1][0] + 16} y={TOP[1][1] - 4} size={20} anchor="start" color={C.algebra} weight="bold">
          5개
        </Label>
      </Fade>
      <Fade show={vertTotal * (1 - rule)}>
        <Label x={O[0] - 4} y={SUM_Y} size={20} anchor="end">
          꼭짓점 모두
        </Label>
        <Label x={O[0] + 4} y={SUM_Y} size={22} anchor="start" weight="bold">
          10개
        </Label>
      </Fade>
      <Fade show={rule}>
        <MathLabel tex="\text{꼭짓점} = 5 \times 2 = 10" x={O[0]} y={SUM_Y} size={22} />
      </Fade>
    </g>
  );
}
