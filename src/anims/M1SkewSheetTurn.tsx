/**
 * 중1 위치 관계 — 꼬인 위치(skew-lines, 꼬인 위치를 말로 정하기 바로 앞).
 * 직육면체 ABCD-EFGH(위젯 CuboidRelations와 같은 꼭짓점·같은 방향에서 본 모습).
 * 색은 위젯과 같게: 기준 AB 금색(gold), 평행한 CD 청록(brand), 꼬인 위치 CG 보라(algebra).
 * 1) AB와 CD, AB와 CG — 둘 다 만나지 않는다.
 * 2) 윗면을 넓힌 종이 한 장에 AB와 CD가 함께 눕는다 → 평행.
 * 3) CG에 붙인 종이(CG를 품은 평면)를 돌리면 AB는 그 종이를 한 점에서 뚫고 지나간다.
 *    뚫는 점은 B에서 A까지 미끄러진다 — AB 전체가 종이에 눕는 위치는 없다
 *    (종이가 뒷면 DCGH와 겹치면 AB와 나란해져 아예 만나지 않는다. 그 위치는 보여 주지 않는다).
 * 4) 한 평면에 함께 놓을 수 없는 AB와 CG → 꼬인 위치.
 * 투영: 수평으로 32°, 위에서 24° 내려다본 평행 투영(위젯의 처음 모습).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Label, Line, alpha, lerp, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, parallel: 3.5, door: 8.5, skew: 14, end: 18 };

export const meta: AnimMeta = {
  title: "모서리 AB와 CD는 종이 한 장에 함께 놓여 평행하지만, AB는 CG에 붙인 종이를 뚫고 지나갈 뿐 그 위에 눕지 않아서 AB와 CG는 꼬인 위치예요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "모서리 AB와 CD, AB와 CG는 둘 다 만나지 않아요. 무엇이 다를까요?" },
    { at: T.parallel, caption: "AB와 CD는 종이 한 장(평면) 위에 함께 놓여요. 그래서 평행해요." },
    { at: T.door, caption: "CG에 붙인 종이를 돌려 가며 봐요. AB는 종이를 한 점에서 뚫고 지나갈 뿐, 종이 위에 눕지 않아요." },
    { at: T.skew, caption: "AB와 CG는 한 평면 위에 함께 놓을 수 없어요. 이런 두 직선은 꼬인 위치에 있어요." },
  ],
  still: T.end,
};

/* ───── 상자와 투영 ───── */

type V3 = readonly [number, number, number];
const BOX_W = 3.2; // AB 방향(x)
const BOX_D = 1.8; // BC 방향(y)
const BOX_H = 2; // AE 방향(z)
const PSI = (32 * Math.PI) / 180;
const PHI = (24 * Math.PI) / 180;
const SCALE = 60;
const CX = 205;
const CY = 152;

const proj = (v: V3): Pt => {
  const x1 = v[0] * Math.cos(PSI) + v[1] * Math.sin(PSI);
  const y1 = -v[0] * Math.sin(PSI) + v[1] * Math.cos(PSI);
  const up = v[2] * Math.cos(PHI) + y1 * Math.sin(PHI);
  return [r2(CX + SCALE * x1), r2(CY - SCALE * up)];
};

const hw = BOX_W / 2, hd = BOX_D / 2, hh = BOX_H / 2;
const V3S: Record<string, V3> = {
  A: [-hw, -hd, hh],
  B: [hw, -hd, hh],
  C: [hw, hd, hh],
  D: [-hw, hd, hh],
  E: [-hw, -hd, -hh],
  F: [hw, -hd, -hh],
  G: [hw, hd, -hh],
  H: [-hw, hd, -hh],
};
const P = Object.fromEntries(Object.entries(V3S).map(([k, v]) => [k, proj(v)])) as Record<string, Pt>;
const CENTER = proj([0, 0, 0]);

/** 가려진 모서리(점선) — 늘 종이 뒤에 있다 */
const HIDDEN_EDGES = ["DH", "HE", "GH"];
/** 보이는 모서리. 기준 AB와 견줄 CD·CG는 색을 칠한다 */
const EDGES = ["BC", "DA", "EF", "AE", "BF", "FG", "CD", "CG", "AB"];

/** 꼭짓점 이름: 상자 가운데에서 바깥쪽으로 16 */
const NAME_AT = Object.fromEntries(
  Object.entries(P).map(([k, p]) => {
    const dx = p[0] - CENTER[0], dy = p[1] - CENTER[1];
    const L = Math.hypot(dx, dy) || 1;
    return [k, [r2(p[0] + (dx / L) * 16), r2(p[1] + (dy / L) * 16)] as Pt];
  }),
) as Record<string, Pt>;

/** 보는 사람 쪽을 가리키는 방향 */
const VIEW: V3 = [Math.sin(PSI) * Math.cos(PHI), -Math.cos(PSI) * Math.cos(PHI), Math.sin(PHI)];
const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a: V3, b: V3, p: number): V3 => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];

/** 종이(평면): 지나는 점 o, 보는 사람 쪽 법선 n */
type Plane = { o: V3; n: V3 };
const facing = (o: V3, n: V3): Plane => (dot3(n, VIEW) < 0 ? { o, n: [-n[0], -n[1], -n[2]] } : { o, n });

/**
 * 모서리를 종이의 뒤(먼저 그림)와 앞(종이 다음에 그림)으로 나눈다.
 * 반투명한 종이 밑에 깔린 부분은 흐리게 비쳐 보인다 — AB가 종이를 뚫는 모습이 보인다.
 */
function split(a: V3, b: V3, plane: Plane | null): { back: [V3, V3] | null; front: [V3, V3] | null } {
  if (!plane) return { back: null, front: [a, b] };
  const EPS = 1e-6;
  const da = dot3(sub3(a, plane.o), plane.n);
  const db = dot3(sub3(b, plane.o), plane.n);
  if (da >= -EPS && db >= -EPS) return { back: null, front: [a, b] };
  if (da <= EPS && db <= EPS) return { back: [a, b], front: null };
  const m = lerp3(a, b, da / (da - db));
  return da < 0 ? { back: [a, m], front: [m, b] } : { back: [m, b], front: [a, m] };
}

/** 윗면을 넓힌 종이(AB와 CD가 함께 눕는 평면) */
const MARGIN = 0.45;
const TOP_SHEET = pts([
  proj([-hw - MARGIN, -hd - MARGIN, hh]),
  proj([hw + MARGIN, -hd - MARGIN, hh]),
  proj([hw + MARGIN, hd + MARGIN, hh]),
  proj([-hw - MARGIN, hd + MARGIN, hh]),
]);
const TOP_PLANE = facing([0, 0, hh], [0, 0, 1]);

/** CG에 붙인 종이: 직선 CG(x = hw, y = hd)를 축으로 돌며, AB 위의 점 X = (x, −hd, hh)를 지난다 */
const DOOR_Z0 = -hh - 0.3;
const DOOR_Z1 = hh + 0.3;
function door(xOnAB: number): { poly: string; hit: Pt; plane: Plane } {
  const dx = xOnAB - hw;
  const dy = -BOX_D;
  const L = Math.hypot(dx, dy);
  const s = L + 0.45;
  const far: [number, number] = [hw + (dx / L) * s, hd + (dy / L) * s];
  return {
    poly: pts([proj([hw, hd, DOOR_Z0]), proj([far[0], far[1], DOOR_Z0]), proj([far[0], far[1], DOOR_Z1]), proj([hw, hd, DOOR_Z1])]),
    hit: proj([xOnAB, -hd, hh]),
    plane: facing([hw, hd, 0], [dy / L, -dx / L, 0]),
  };
}

const AB_TEXT = mix(C.gold, C.ink, 0.35);
const CD_TEXT = mix(C.brand, C.ink, 0.15);
const CG_TEXT = mix(C.algebra, C.ink, 0.15);
const SHEET_FILL = alpha(C.paper, 0.62);
const SHEET_TINT = alpha(C.inkSoft, 0.1);
const SHEET_STROKE = alpha(C.inkSoft, 0.6);

/* ───── 움직임 ───── */

const topSheet = (t: number) => seg(t, 3.7, 4.3) * (1 - seg(t, 8.6, 8.9));
const parallelLabel = (t: number) => seg(t, 5.4, 5.8);
const doorShow = (t: number) => seg(t, 8.9, 9.3);
/** 뚫는 점이 B → A로 갔다가 AB 가운데로 돌아온다 */
const doorX = (t: number) => lerp(lerp(hw, -hw, seg(t, 9.6, 12.0)), 0, seg(t, 12.3, 13.4));
const skewLabel = (t: number) => seg(t, 14.4, 14.8);

export default function M1SkewSheetTurn({ t }: AnimProps) {
  const glow: Record<string, number> = {
    CD: pulse(t, 1.0, 0.9) + pulse(t, 4.5, 0.9),
    CG: pulse(t, 2.0, 0.9) + pulse(t, 14.4, 0.9),
    AB: pulse(t, 4.5, 0.9),
  };
  const sheet = topSheet(t);
  const d = doorShow(t);
  const dr = door(doorX(t));
  const plane = d > 0.001 ? dr.plane : sheet > 0.001 ? TOP_PLANE : null;

  const style = (e: string) =>
    e === "AB"
      ? { color: C.gold, width: r2(4.5 + 2 * glow.AB) }
      : e === "CD"
        ? { color: C.brand, width: r2(4 + 2 * glow.CD) }
        : e === "CG"
          ? { color: C.algebra, width: r2(4 + 2 * glow.CG) }
          : { color: C.ink, width: 2 };
  const parts = EDGES.map((e) => ({ e, ...split(V3S[e[0]], V3S[e[1]], plane), ...style(e) }));

  return (
    <g>
      {/* 가려진 모서리 */}
      {HIDDEN_EDGES.map((e) => (
        <Line key={e} from={P[e[0]]} to={P[e[1]]} color={C.inkFaint} width={1.8} dashed />
      ))}

      {/* 종이 뒤의 모서리 */}
      {parts.map((q) => q.back && <Line key={`b${q.e}`} from={proj(q.back[0])} to={proj(q.back[1])} color={q.color} width={q.width} />)}

      {/* 종이 한 장: 윗면 평면 / CG에 붙인 종이 */}
      {sheet > 0.001 && <Sheet points={TOP_SHEET} show={sheet} />}
      {d > 0.001 && <Sheet points={dr.poly} show={d} />}

      {/* 종이 앞의 모서리 */}
      {parts.map((q) => q.front && <Line key={`f${q.e}`} from={proj(q.front[0])} to={proj(q.front[1])} color={q.color} width={q.width} />)}

      {/* AB가 종이를 뚫는 한 점 */}
      {d > 0.001 && <Dot at={dr.hit} r={7} color={C.ink} ring opacity={d < 0.99 ? d : undefined} />}

      {/* 꼭짓점 이름 */}
      {Object.entries(NAME_AT).map(([k, q]) => (
        <Label key={k} x={q[0]} y={q[1]} size={19} weight="bold" color={k === "A" || k === "B" ? AB_TEXT : C.ink}>
          {k}
        </Label>
      ))}

      {/* 관계 이름 */}
      <Label x={238} y={60} size={20} weight="bold" color={CD_TEXT} opacity={parallelLabel(t)}>
        평행
      </Label>
      <Label x={330} y={154} size={20} weight="bold" anchor="start" color={CG_TEXT} opacity={skewLabel(t)}>
        꼬인 위치
      </Label>
    </g>
  );
}

/** 반투명 종이: 뒤를 흐리게 덮고 옅은 회색을 얹는다 */
function Sheet({ points, show }: { points: string; show: number }) {
  return (
    <g opacity={show < 0.99 ? show : undefined}>
      <polygon points={points} style={{ fill: SHEET_FILL }} />
      <polygon points={points} strokeLinejoin="round" style={{ fill: SHEET_TINT, stroke: SHEET_STROKE, strokeWidth: 1.5 }} />
    </g>
  );
}
