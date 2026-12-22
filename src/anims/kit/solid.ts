/**
 * 입체(3D) 도우미 — 공간의 점을 화면으로 옮기고, 보이는 면·모서리를 가린다. 그리는 것은 장면이 한다.
 * 공간 좌표: x 오른쪽, y 뒤쪽, **z 위**. 나란한 모서리는 화면에서도 나란하다(평행 투영).
 * index.ts는 이 파일을 내보내지 않는다 — 입체가 없는 레슨이 내려받지 않게 `@/anims/kit/solid`에서 바로 가져온다.
 */
import type { Pt } from "./time";

export type V3 = readonly [number, number, number];
/** 도 → 라디안: 25 * DEG */
export const DEG = Math.PI / 180;

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mean = (ps: readonly V3[]): V3 => {
  const [x, y, z] = ps.reduce<V3>((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]);
  return [x / ps.length, y / ps.length, z / ps.length];
};

export interface CameraOptions {
  /** 옆으로 돌아간 각(라디안): +면 오른쪽 옆면이, −면 왼쪽 옆면이 앞면과 함께 보인다 */
  yaw: number;
  /** 내려다보는 각(라디안): 0 = 정면, 90° = 바로 위 */
  pitch: number;
  /** 길이 1의 화면 크기 */
  scale: number;
  /** center가 놓이는 화면의 점 */
  at: Pt;
  /** 도는 중심(기본 원점) */
  center?: V3;
}

export interface Camera {
  /** 공간의 점 → 화면의 점 */
  project: (p: V3) => [number, number];
  /** 보는 사람 쪽을 가리키는 단위벡터 */
  view: V3;
  /** 가까운 정도(클수록 보는 사람에 가깝다) */
  depth: (p: V3) => number;
  /** 바깥쪽 법선이 normal인 면이 보이나(옆으로 선 면은 안 보이는 것으로 친다) */
  sees: (normal: V3) => boolean;
}

export function camera({ yaw, pitch, scale, at, center = [0, 0, 0] }: CameraOptions): Camera {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const view: V3 = [sy * cp, -cy * cp, sp];
  return {
    project: (p) => {
      const [x, y, z] = sub(p, center);
      return [at[0] + (x * cy + y * sy) * scale, at[1] - ((y * cy - x * sy) * sp + z * cp) * scale];
    },
    view,
    depth: (p) => dot(p, view),
    sees: (normal) => dot(normal, view) > 1e-6,
  };
}

/** 뒤에서 앞으로 늘어놓기(먼 것부터 그리면 가까운 것이 덮는다). pointsOf: 그 물건의 꼭짓점들(또는 가운데 한 점) */
export function backToFront<T>(cam: Camera, items: readonly T[], pointsOf: (item: T) => readonly V3[]): T[] {
  return items
    .map((item) => ({ item, near: cam.depth(mean(pointsOf(item))) }))
    .sort((a, b) => a.near - b.near)
    .map((o) => o.item);
}

export interface SolidFace {
  /** 화면의 다각형 */
  points: [number, number][];
  seen: boolean;
}
export interface SolidEdge {
  /** 꼭짓점 번호(i < j) */
  i: number;
  j: number;
  from: [number, number];
  to: [number, number];
  /** 뒤에 가려졌나 — 점선으로 그린다 */
  hidden: boolean;
}

/**
 * **볼록한** 입체의 보이는 면과 모서리. faces는 꼭짓점 번호를 둘레를 따라 적은 것(도는 방향은 상관없다).
 * faces는 적은 차례 그대로, edges는 숨은 것이 먼저(차례대로 그리면 보이는 모서리가 위에 온다).
 */
export function convexSolid(cam: Camera, vertices: readonly V3[], faces: readonly (readonly number[])[]): { faces: SolidFace[]; edges: SolidEdge[] } {
  const inside = mean(vertices);
  const at = vertices.map(cam.project);
  const edges = new Map<string, SolidEdge>();
  const out = faces.map((f) => {
    const [a, b, c] = f.map((k) => vertices[k]);
    const n = cross(sub(b, a), sub(c, a));
    const seen = cam.sees(dot(n, sub(a, inside)) > 0 ? n : [-n[0], -n[1], -n[2]]);
    f.forEach((p, k) => {
      const q = f[(k + 1) % f.length];
      const [i, j] = p < q ? [p, q] : [q, p];
      const e = edges.get(`${i}-${j}`);
      if (e) e.hidden &&= !seen;
      else edges.set(`${i}-${j}`, { i, j, from: at[i], to: at[j], hidden: !seen });
    });
    return { points: f.map((k) => at[k]), seen };
  });
  return { faces: out, edges: [...edges.values()].sort((a, b) => Number(b.hidden) - Number(a.hidden)) };
}
