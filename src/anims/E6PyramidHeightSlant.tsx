/**
 * 초6 각뿔 — 높이와 옆 모서리 견주기(apex-height 단계, "옆 모서리로 높이를 재면 안 돼요" 바로 앞).
 * 사각뿔: 밑면은 한 변 2인 정사각형(꼭짓점 (±1, ±1, 0)), 각뿔의 꼭짓점은 밑면 가운데에서 1.6 위.
 * 높이 = 1.6, 옆 모서리 = √(1² + 1² + 1.6²) ≈ 2.14 — 옆 모서리가 약 0.54 더 길다.
 * 색은 레슨의 위젯과 같다: 높이는 빨간 점선(PrismPyramidViewer), 옆 모서리는 주황(E6SolidStackPrism의 옆 모서리 무리),
 * 밑면 초록, 옆면 파랑.
 * 오른쪽에 두 선을 꺼내 위를 맞춰 세울 때, 둘 다 이 카메라에서 세로로 선 길이(1칸 = S·cos(내려다본 각))로 그린다 — 같은 잣대.
 * 그림은 3차원 좌표를 평행 투영한다. 앞쪽 두 옆면만 보이고 나머지 모서리는 점선.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, RightAngle, alpha, lerp, mix, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, height: 2.8, edge: 6.2, compare: 9.6, sum: 13.4, end: 16.5 };

export const meta: AnimMeta = {
  title: "사각뿔의 높이와 옆 모서리를 꺼내 나란히 세우면 비스듬한 옆 모서리가 더 길어요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "사각뿔이에요. 옆면이 모두 만나는 맨 위의 점이 각뿔의 꼭짓점이에요." },
    { at: T.height, caption: "각뿔의 꼭짓점에서 밑면에 수직으로 선을 내려요. 이 길이가 높이예요." },
    { at: T.edge, caption: "주황 선은 옆 모서리예요. 꼭짓점에서 밑면의 꼭짓점까지 비스듬히 내려가요." },
    { at: T.compare, caption: "두 선을 꺼내 위를 맞춰 나란히 세워요. 옆 모서리가 더 아래까지 내려와요." },
    { at: T.sum, caption: "높이는 꼭짓점에서 밑면까지 곧장 내려간 가장 짧은 길이예요. 옆 모서리는 더 길어요." },
  ],
  still: T.end,
};

/* ───── 사각뿔과 카메라 ───── */

type V3 = readonly [number, number, number];
const H = 1.6;
const DEG = Math.PI / 180;
const YAW = 28 * DEG;
const PITCH = 18 * DEG;
/** 1칸 = 80 */
const S = 80;
/** 밑면 가운데(높이의 발)가 놓이는 자리 */
const O: Pt = [140, 212];

function project(p: V3): [number, number] {
  const ca = Math.cos(YAW);
  const sa = Math.sin(YAW);
  const X = p[0] * ca + p[1] * sa;
  const up = (-p[0] * sa + p[1] * ca) * Math.sin(PITCH) + p[2] * Math.cos(PITCH);
  return [O[0] + X * S, O[1] - up * S];
}
const VIEW: V3 = [Math.sin(YAW) * Math.cos(PITCH), -Math.cos(YAW) * Math.cos(PITCH), Math.sin(PITCH)];

/** 밑면 꼭짓점: 앞 왼쪽부터 시계 반대 방향 */
const BASE3: V3[] = [
  [-1, -1, 0],
  [1, -1, 0],
  [1, 1, 0],
  [-1, 1, 0],
];
const APEX3: V3 = [0, 0, H];
const BASE = BASE3.map(project);
const APEX = project(APEX3);
const FOOT = project([0, 0, 0]);
/** 옆면 i(밑면 꼭짓점 i → i+1)가 보이나 — 바깥쪽 법선이 보는 쪽을 향하면 보인다 */
const SIDE_SEEN = BASE3.map((p, i) => {
  const q = BASE3[(i + 1) % 4];
  const m: V3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0];
  // 밑변 가운데 방향(m)으로 기울어진 면: 법선 ∝ (m.x·H, m.y·H, 1)
  return m[0] * H * VIEW[0] + m[1] * H * VIEW[1] + VIEW[2] > 0;
});
/** 옆 모서리 i(각뿔의 꼭짓점 → 밑면 꼭짓점 i)가 보이나 */
const EDGE_SEEN = BASE3.map((_, i) => SIDE_SEEN[i] || SIDE_SEEN[(i + 3) % 4]);
/** 견줄 옆 모서리: 오른쪽 뒤(1, 1)로 내려가는 모서리 — 화면에서 가장 비스듬해 보인다 */
const PICK = 2;
const EDGE_LEN = Math.hypot(1, 1, H);
/** 세로로 선 선분의 화면 잣대 */
const VS = S * Math.cos(PITCH);

/* ───── 오른쪽: 꺼내 세운 두 선 ───── */

const TOP_Y = 70;
const HX = 300;
const EX = 372;
const H_PX = H * VS;
const E_PX = EDGE_LEN * VS;

const ptsAttr = (p: Pt[]) => p.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" ");
const segAttr = (a: Pt, b: Pt) => ({ x1: r2(a[0]), y1: r2(a[1]), x2: r2(b[0]), y2: r2(b[1]) });

/** 선분 a→b를 화면에서 세로(위 끝 top, 길이 len)로 옮기는 도중 — 가운데·각·길이를 따로 옮긴다 */
function moveToVertical(a: Pt, b: Pt, top: Pt, len: number, p: number): [Pt, Pt] {
  const c0: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const c1: Pt = [top[0], top[1] + len / 2];
  const th0 = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const th1 = Math.PI / 2;
  const L = lerp(Math.hypot(b[0] - a[0], b[1] - a[1]), len, p) / 2;
  const th = lerp(th0, th1, p);
  const c: Pt = [lerp(c0[0], c1[0], p), lerp(c0[1], c1[1], p) - 30 * Math.sin(Math.PI * p)];
  return [
    [c[0] - Math.cos(th) * L, c[1] - Math.sin(th) * L],
    [c[0] + Math.cos(th) * L, c[1] + Math.sin(th) * L],
  ];
}

export default function E6PyramidHeightSlant({ t }: AnimProps) {
  const apexName = seg(t, -0.6, -0.1);
  const drop = seg(t, 3.1, 4.2);
  const hMark = seg(t, 4.2, 4.5);
  const edgeOn = seg(t, 6.5, 6.9);
  const edgeFlash = pulse(t, 6.5, 0.9);
  const moveH = seg(t, 9.9, 11.0);
  const moveE = seg(t, 11.0, 12.4);
  const names = seg(t, 12.5, 12.9);
  const level = seg(t, 13.7, 14.2, (p) => p);
  const brace = seg(t, 14.3, 14.7);

  const footNow: Pt = [lerp(APEX[0], FOOT[0], drop), lerp(APEX[1], FOOT[1], drop)];
  const [hA, hB] = moveToVertical(APEX, FOOT, [HX, TOP_Y], H_PX, moveH);
  const [eA, eB] = moveToVertical(APEX, BASE[PICK], [EX, TOP_Y], E_PX, moveE);

  return (
    <g>
      {/* 밑면(초록) — 앞쪽 옆면에 비쳐 보인다 */}
      <polygon points={ptsAttr(BASE)} style={{ fill: mix(C.geometrySoft, C.geometry, 0.2), stroke: "none" }} />
      {/* 보이는 옆면(파랑, 조금 비치게) */}
      {BASE.map((p, i) =>
        SIDE_SEEN[i] ? <polygon key={`f${i}`} points={ptsAttr([p, BASE[(i + 1) % 4], APEX])} style={{ fill: alpha(C.functionSoft, 0.7), stroke: "none" }} /> : null,
      )}
      {/* 모서리: 보이지 않는 것은 점선 */}
      {BASE.map((p, i) => {
        const q = BASE[(i + 1) % 4];
        const seen = SIDE_SEEN[i];
        return <line key={`b${i}`} {...segAttr(p, q)} strokeDasharray={seen ? undefined : "5 4"} strokeLinecap="round" style={{ stroke: seen ? C.ink : C.inkFaint, strokeWidth: seen ? 2 : 1.4 }} />;
      })}
      {BASE.map((p, i) => (
        <line
          key={`s${i}`}
          {...segAttr(APEX, p)}
          strokeDasharray={EDGE_SEEN[i] ? undefined : "5 4"}
          strokeLinecap="round"
          style={{ stroke: EDGE_SEEN[i] ? C.ink : C.inkFaint, strokeWidth: EDGE_SEEN[i] ? 2 : 1.4 }}
        />
      ))}

      {/* 견줄 옆 모서리(주황) */}
      {edgeFlash > 0.001 && <line {...segAttr(APEX, BASE[PICK])} strokeLinecap="round" opacity={r2(edgeFlash * 0.8)} style={{ stroke: C.gold, strokeWidth: 9 }} />}
      <Fade show={edgeOn}>
        <line {...segAttr(APEX, BASE[PICK])} strokeLinecap="round" style={{ stroke: C.number, strokeWidth: 3.5 }} />
        <Label x={(APEX[0] + BASE[PICK][0]) / 2 + 14} y={(APEX[1] + BASE[PICK][1]) / 2 - 10} size={18} anchor="start" color={C.number} weight="bold">
          옆 모서리
        </Label>
      </Fade>

      {/* 높이(빨간 점선) — 꼭짓점에서 밑면 가운데로 */}
      {drop > 0.001 && <line {...segAttr(APEX, footNow)} strokeDasharray="7 5" style={{ stroke: C.bad, strokeWidth: 2.5 }} />}
      <Fade show={hMark}>
        <RightAngle at={FOOT} u={APEX} v={project([0, -1, 0])} size={13} color={C.bad} width={1.8} />
        <Dot at={FOOT} r={4} color={C.bad} />
        <Label x={FOOT[0] - 12} y={(APEX[1] + FOOT[1]) / 2 + 14} size={18} anchor="end" color={C.bad} weight="bold">
          높이
        </Label>
      </Fade>

      {/* 각뿔의 꼭짓점 */}
      <Dot at={APEX} r={6} />
      <Fade show={apexName}>
        <Label x={APEX[0] - 14} y={APEX[1] - 12} size={18} anchor="end" color={C.inkSoft}>
          각뿔의 꼭짓점
        </Label>
      </Fade>

      {/* 꺼내 세운 두 선 */}
      {moveH > 0.001 && <line {...segAttr(hA, hB)} strokeDasharray="7 5" style={{ stroke: C.bad, strokeWidth: 3 }} />}
      {moveE > 0.001 && <line {...segAttr(eA, eB)} strokeLinecap="round" style={{ stroke: C.number, strokeWidth: 4 }} />}
      <Fade show={names}>
        <Dot at={[HX, TOP_Y]} r={4} color={C.bad} />
        <Dot at={[EX, TOP_Y]} r={4} color={C.number} />
        <Label x={HX} y={TOP_Y - 22} size={18} color={C.bad} weight="bold">
          높이
        </Label>
        <Label x={EX} y={TOP_Y - 22} size={18} color={C.number} weight="bold">
          옆 모서리
        </Label>
      </Fade>

      {/* 높이의 끝을 가로로 이어 보면 */}
      {level > 0.001 && (
        <line x1={HX - 14} x2={r2(lerp(HX - 14, EX + 12, level))} y1={r2(TOP_Y + H_PX)} y2={r2(TOP_Y + H_PX)} strokeDasharray="3 4" style={{ stroke: C.inkSoft, strokeWidth: 1.5 }} />
      )}
      <Fade show={brace}>
        <line {...segAttr([EX, TOP_Y + H_PX], [EX, TOP_Y + E_PX])} strokeLinecap="round" style={{ stroke: C.gold, strokeWidth: 9 }} />
        <line {...segAttr([EX, TOP_Y + H_PX], [EX, TOP_Y + E_PX])} strokeLinecap="round" style={{ stroke: C.number, strokeWidth: 4 }} />
        <Label x={EX + 14} y={TOP_Y + (H_PX + E_PX) / 2} size={18} anchor="start" weight="bold">
          더 길어요
        </Label>
      </Fade>
    </g>
  );
}
