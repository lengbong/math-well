/**
 * 고3 삼수선 정리 — 도전 과제 "삼각형 PBC의 넓이"(boss-triangle-area)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 평면 α 위에 한 변의 길이가 6인 정삼각형 ABC, α 밖의 점 P는 PA ⊥ α, PA = 3. △PBC의 넓이를 묻는다(칠한 삼각형과 물음표).
 * 좌표(x, y는 평면 α 위, z가 위): 무게중심을 원점에 두면 꼭짓점은 반지름 6 ÷ √3인 원 위에 120°씩, P = A + (0, 0, 3).
 * 풀이의 보조선(BC의 중점 M, AM, PM)은 그리지 않는다(학생이 긋는 선). 사면체 P-ABC로 보면 모서리 AC만 뒤에 가려 점선이다.
 * 투영: 수평으로 돌리고(YAW) 위에서 내려다본(PITCH) 평행 투영 — 같은 방향의 길이 비는 그대로다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, dist, mid, pts, r2, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "평면 알파 위의 정삼각형 ABC와, 꼭짓점 A에서 평면에 수직으로 세운 선분 PA. 한 변의 길이가 6, PA가 3일 때 삼각형 PBC의 넓이를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 200],
};

/* ───── 투영 ───── */

type V3 = readonly [number, number, number];
const DEG = Math.PI / 180;
const YAW = -22 * DEG;
const PITCH = 25 * DEG;
const S = 27; // 수학 1 = 27
const CX = 210;
const CY = 125;
const cy = Math.cos(YAW), sy = Math.sin(YAW), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
/** 수학 좌표 → 장면 좌표 */
const proj = (v: V3): Pt => {
  const x1 = v[1] * cy + v[0] * sy;
  const z1 = -v[1] * sy + v[0] * cy;
  return [r2(CX + S * x1), r2(CY - S * (v[2] * cp - z1 * sp))];
};

/* ───── 점 ───── */

const SIDE = 6;
const HEIGHT = 3; // PA
const RC = SIDE / Math.sqrt(3); // 무게중심에서 꼭짓점까지
const A_DEG = -88; // A가 왼쪽, B가 앞, C가 뒤 오른쪽에 오게
const corner = (deg: number): V3 => [RC * Math.cos(deg * DEG), RC * Math.sin(deg * DEG), 0];
const vA = corner(A_DEG);
const vB = corner(A_DEG + 120);
const vC = corner(A_DEG + 240);
const vP: V3 = [vA[0], vA[1], HEIGHT];
const A = proj(vA);
const B = proj(vB);
const PC = proj(vC);
const P = proj(vP);
/** 평면 α(직사각형 조각). 왼쪽을 넉넉히 두어 뒤 왼쪽 모서리가 PA와 겹쳐 보이지 않게 한다 */
const PLANE: Pt[] = [proj([4.6, -6.2, 0]), proj([4.6, 4, 0]), proj([-4.1, 4, 0]), proj([-4.1, -6.2, 0])];

/** 직각 표시(PA ⊥ AB): A에서 위로 k, B 쪽으로 k */
const K = 0.55;
const uAB: V3 = [(vB[0] - vA[0]) / SIDE, (vB[1] - vA[1]) / SIDE, 0];
const MARK: Pt[] = [
  proj([vA[0], vA[1], K]),
  proj([vA[0] + uAB[0] * K, vA[1] + uAB[1] * K, K]),
  proj([vA[0] + uAB[0] * K, vA[1] + uAB[1] * K, 0]),
];

const GIVEN = C.geometry; // 주어진 조건(같은 길이 표시)
const ASK = C.brand; // 묻는 것(△PBC의 넓이)

/** 선분 pq 한가운데의 같은 길이 표시(짧은 금) */
function Tick({ p, q }: { p: Pt; q: Pt }) {
  const m = mid(p, q);
  const d = dist(p, q);
  const n: Pt = [(-(q[1] - p[1]) / d) * 6.5, ((q[0] - p[0]) / d) * 6.5];
  return <Line from={[m[0] - n[0], m[1] - n[1]]} to={[m[0] + n[0], m[1] + n[1]]} color={GIVEN} width={3} />;
}

export default function H3FigPerpToPlane() {
  const mPA = mid(P, A);
  const mBC = mid(B, PC);
  // 물음표는 점선 AC 아래쪽(BC 가까이)에 둔다
  const ask: Pt = [0.14 * P[0] + 0.48 * B[0] + 0.38 * PC[0], 0.14 * P[1] + 0.48 * B[1] + 0.38 * PC[1]];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={pts(PLANE)} style={{ fill: C.geometrySoft, stroke: C.inkFaint, strokeWidth: 1.5 }} />

      {/* 가려진 모서리 AC */}
      <Line from={A} to={PC} color={C.inkSoft} width={2} dashed />
      <Tick p={A} q={PC} />

      {/* 넓이를 묻는 삼각형 PBC */}
      <polygon points={pts([P, B, PC])} style={{ fill: alpha(ASK, 0.18), stroke: ASK, strokeWidth: 3 }} />

      <Line from={A} to={B} color={C.ink} width={2.5} />
      <Line from={P} to={A} color={C.ink} width={2.5} />
      <polyline points={pts(MARK)} style={{ fill: "none", stroke: C.ink, strokeWidth: 1.8 }} />
      <Tick p={A} q={B} />
      <Tick p={B} q={PC} />

      {[A, B, PC, P].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}

      <MathLabel tex="3" x={mPA[0] - 14} y={mPA[1]} size={21} valign="middle" halo={false} />
      <MathLabel tex="6" x={mBC[0] + 15} y={mBC[1] + 15} size={21} valign="middle" halo={C.geometrySoft} />
      <MathLabel tex="?" x={ask[0]} y={ask[1]} size={24} valign="middle" color={ASK} halo={false} />

      <MathLabel tex="P" x={P[0]} y={P[1] - 17} size={21} valign="middle" />
      <MathLabel tex="A" x={A[0] - 16} y={A[1] + 8} size={21} valign="middle" halo={C.geometrySoft} />
      <MathLabel tex="B" x={B[0] + 17} y={B[1] + 7} size={21} valign="middle" halo={C.geometrySoft} />
      <MathLabel tex="C" x={PC[0] + 17} y={PC[1] + 5} size={21} valign="middle" halo={C.geometrySoft} />
      <MathLabel tex="\alpha" x={PLANE[0][0] + 48} y={PLANE[0][1] - 10} size={22} valign="middle" color={C.inkSoft} halo={C.geometrySoft} />
    </g>
  );
}
