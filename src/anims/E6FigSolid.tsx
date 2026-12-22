/**
 * 초6 각기둥·각뿔 — 확인 문제·도전 과제의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 밑면이 정n각형인 각기둥 또는 각뿔 하나를 실제 비율로 그린다(길이의 단위는 cm). 숨은 모서리는 점선.
 * show:
 * - "lengths": 밑면의 한 변과 높이에 길이를 적는다.
 * - "edges": 고르기 문제의 보기 ①(밑면의 모서리)·②(두 밑면을 잇는 모서리)를 같은 색·같은 굵기로 표시한다.
 * - "ways": 각뿔의 높이를 재는 네 가지 방법 ①~④(밑면의 한 변, 옆 모서리, 꼭짓점에서 밑면까지 수직인 선분, 옆면의 둘레)를
 *   모두 같은 색으로 표시한다 — 위젯의 '높이'(빨간 점선)와 같은 색을 쓰지 않아 답이 드러나지 않게.
 * 번호는 화면의 보기 번호(①부터)와 짝이 맞아야 한다 — 레슨의 보기 차례를 바꾸면 여기도 고친다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Dot, Label, Line, mid, mix, pts, type Pt } from "@/anims/kit";
import { DEG, camera, convexSolid, type V3 } from "@/anims/kit/solid";

export const meta: AnimMeta = {
  title: "각기둥·각뿔 문제의 입체. 길이 또는 보기의 번호가 표시된 겨냥도",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 236],
};

interface Params {
  kind?: "prism" | "pyramid";
  /** 밑면의 변의 수 */
  n?: number;
  /** 밑면의 한 변 */
  side?: number;
  height?: number;
  show?: "lengths" | "edges" | "ways";
}

const GIVEN = C.geometry; // 주어진 길이
const PICK = C.brand; // 보기로 고르는 것
/** 입체가 들어가는 자리 */
const BOX = { cx: 180, cy: 110, w: 264, h: 178 };
const FACE_SIDE = mix(C.functionSoft, C.surface, 0.15);
const FACE_BASE = mix(C.geometrySoft, C.geometry, 0.18);

const pos = (v: unknown, fallback: number, max = 30) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.min(v, max) : fallback);
const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** 보기 번호 */
function Badge({ at, no }: { at: Pt; no: number }) {
  return (
    <g>
      <circle cx={at[0]} cy={at[1]} r={12} style={{ fill: C.surface, stroke: PICK, strokeWidth: 1.8 }} />
      <Label x={at[0]} y={at[1] + 0.5} size={18} weight="bold" color={PICK} halo={false}>
        {String(no)}
      </Label>
    </g>
  );
}

function model(kind: "prism" | "pyramid", n: number, side: number, height: number) {
  const R = side / (2 * Math.sin(Math.PI / n));
  // 꼭짓점 n−1 → 0이 앞쪽 변이 되게 놓는다
  const ring = (z: number) => Array.from({ length: n }, (_, i): V3 => {
    const a = -Math.PI / 2 + Math.PI / n + (2 * Math.PI * i) / n;
    return [R * Math.cos(a), R * Math.sin(a), z];
  });
  const bottom = ring(0);
  const up = kind === "prism" ? ring(height) : [[0, 0, height] as V3];
  const verts = [...bottom, ...up];
  const idx = bottom.map((_, i) => i);
  const sides = idx.map((i) => {
    const j = (i + 1) % n;
    return kind === "prism" ? [i, j, n + j, n + i] : [i, j, n];
  });
  const faces = [idx, ...(kind === "prism" ? [idx.map((i) => n + i)] : []), ...sides];
  return { verts, faces, baseCount: kind === "prism" ? 2 : 1 };
}

export default function E6FigSolid({ params }: AnimProps<Params>) {
  const kind = params?.kind === "pyramid" ? "pyramid" : "prism";
  const n = Math.round(Math.min(Math.max(pos(params?.n, 4), 3), 10));
  const side = pos(params?.side, 3);
  const height = pos(params?.height, 5);
  const show = params?.show ?? "lengths";

  const { verts, faces, baseCount } = model(kind, n, side, height);
  // 옆면이 둘 이상 보이게 돌리고(삼각형 밑면은 더 돌려야 한다), 자리에 꼭 맞게 키운다
  const view = { yaw: (n === 3 ? 48 : 26) * DEG, pitch: 19 * DEG };
  const flat = verts.map(camera({ ...view, scale: 1, at: [0, 0] }).project);
  const xs = flat.map((p) => p[0]);
  const ys = flat.map((p) => p[1]);
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(BOX.w / (r - l), BOX.h / (b - t));
  const cam = camera({ ...view, scale, at: [BOX.cx - ((l + r) / 2) * scale, BOX.cy - ((t + b) / 2) * scale] });
  const P = verts.map(cam.project);
  const solid = convexSolid(cam, verts, faces);

  const front: [Pt, Pt] = [P[n - 1], P[0]];
  const frontMid = mid(front[0], front[1]);
  const apex = P[n];

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {solid.faces.map((f, i) => f.seen && <polygon key={i} points={pts(f.points)} style={{ fill: i < baseCount ? FACE_BASE : FACE_SIDE }} />)}
      {solid.edges.map((e) => (
        <Line key={`${e.i}-${e.j}`} from={e.from} to={e.to} dashed={e.hidden} color={e.hidden ? C.inkFaint : C.ink} width={e.hidden ? 1.6 : 2.5} />
      ))}

      {show === "lengths" && (
        <>
          <Line from={front[0]} to={front[1]} color={GIVEN} width={4} />
          <Label x={frontMid[0] - 4} y={frontMid[1] + 20} size={20} color={GIVEN}>
            {`${side} cm`}
          </Label>
          <LeftHeight P={P} n={n} label={`${height} cm`} />
        </>
      )}

      {show === "edges" && kind === "prism" && (
        <>
          <Line from={front[0]} to={front[1]} color={PICK} width={5} />
          <Line from={P[0]} to={P[n]} color={PICK} width={5} />
          <Badge at={[frontMid[0] - 3, frontMid[1] + 20]} no={1} />
          <Badge at={[(P[0][0] + P[n][0]) / 2 + 21, (P[0][1] + P[n][1]) / 2]} no={2} />
        </>
      )}

      {show === "ways" && kind === "pyramid" && <Ways cam={cam} verts={verts} n={n} P={P} front={front} apex={apex} />}
    </g>
  );
}

/** 각기둥의 높이: 화면에서 가장 왼쪽에 있는 옆 모서리 밖에 치수선 */
function LeftHeight({ P, n, label }: { P: Pt[]; n: number; label: string }) {
  let k = 0;
  for (let i = 1; i < n; i++) if (P[i][0] < P[k][0]) k = i;
  if (!P[n + k]) return null;
  return <Dim from={P[k]} to={P[n + k]} offset={-34} label={label} size={20} color={GIVEN} />;
}

/** 각뿔의 높이를 재는 네 가지 방법(보기 ①~④) */
function Ways({ cam, verts, n, P, front, apex }: { cam: ReturnType<typeof camera>; verts: V3[]; n: number; P: Pt[]; front: [Pt, Pt]; apex: Pt }) {
  const top = verts[n];
  const foot3: V3 = [0, 0, 0];
  const foot = cam.project(foot3);
  const k = Math.hypot(verts[0][0], verts[0][1]) * 0.13;
  const mark = ([[k, 0, 0], [k, 0, k], [0, 0, k]] as V3[]).map(cam.project);
  // ④ 오른쪽 옆면의 둘레: 면 안쪽으로 조금 줄여 그린다(무게중심 쪽으로)
  const tri = [verts[0], verts[1], top];
  const g: V3 = [(tri[0][0] + tri[1][0] + tri[2][0]) / 3, (tri[0][1] + tri[1][1] + tri[2][1]) / 3, (tri[0][2] + tri[1][2] + tri[2][2]) / 3];
  const loop = tri.map((v) => cam.project(lerpV(v, g, 0.24)));
  const gAt = cam.project(g);
  const left = P[n - 1];
  const e2 = mid(apex, left);
  return (
    <>
      <Line from={front[0]} to={front[1]} color={PICK} width={5} />
      <Line from={apex} to={left} color={PICK} width={5} />
      <Line from={apex} to={foot} color={PICK} width={3.4} dashed />
      <polyline points={pts(mark)} style={{ fill: "none", stroke: PICK, strokeWidth: 1.8 }} />
      <Dot at={foot} r={4} color={PICK} />
      <polygon points={pts(loop)} style={{ fill: "none", stroke: PICK, strokeWidth: 3 }} />
      <Badge at={[(front[0][0] + front[1][0]) / 2 - 4, (front[0][1] + front[1][1]) / 2 + 20]} no={1} />
      <Badge at={[e2[0] - 18, e2[1] - 10]} no={2} />
      <Badge at={[foot[0] - 18, (foot[1] + apex[1]) / 2 + 22]} no={3} />
      <Badge at={[gAt[0], gAt[1] + 2]} no={4} />
    </>
  );
}
