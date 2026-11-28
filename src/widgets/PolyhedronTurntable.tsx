"use client";
/**
 * 다면체 돌려 보기(중1 입체도형의 성질).
 * 각기둥·각뿔·각뿔대·정다면체를 돌려 보며 면·모서리·꼭짓점을 세고, 밑면과 옆면의 모양을 살펴요.
 *
 * 이 파일은 중1 입체 위젯들이 함께 쓰는 작은 3D 도구(직교 투영, 볼록 다면체 그리기, 화가 알고리즘, 돌리기 판)도
 * named export로 내보낸다: RegularPolyhedronVertex, RevolutionSpinner, PrismCylinderUnroller,
 * ConeWaterPour, ConeNetSector, SphereCylinderArchimedes 가 가져다 쓴다.
 */
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Readout,
  Segmented,
  Stage,
  Stepper,
  WidgetFrame,
  clamp,
  isLocked,
  useDrag,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "다면체 돌려 보기",
  description: "각기둥·각뿔·각뿔대·정다면체를 돌려 보며 면·모서리·꼭짓점의 개수와 옆면의 모양을 찾아요.",
  strand: "geometry",
  lab: true,
};

/* ═════════════════ 3D 도구 ═════════════════ */

export type V3 = [number, number, number];
/** yaw: 세로축 둘레로 돌린 각(도), pitch: 위에서 내려다보는 각(도, +면 위에서) */
export interface View3 {
  yaw: number;
  pitch: number;
}

const RAD = Math.PI / 180;
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul3 = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len3 = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const unit3 = (a: V3): V3 => {
  const l = len3(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const mean3 = (ps: V3[]): V3 => mul3(ps.reduce((s, p) => add3(s, p), [0, 0, 0] as V3), 1 / Math.max(ps.length, 1));

/** 월드 좌표(y가 위) → 카메라 좌표(x 오른쪽, y 위, z 보는 사람 쪽) */
export function toCam(p: V3, v: View3): V3 {
  const a = v.yaw * RAD;
  const b = v.pitch * RAD;
  const x1 = p[0] * Math.cos(a) + p[2] * Math.sin(a);
  const z1 = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
  return [x1, p[1] * Math.cos(b) - z1 * Math.sin(b), p[1] * Math.sin(b) + z1 * Math.cos(b)];
}

/** 다각형의 법선(Newell). 바깥에서 볼 때 시계 반대 방향으로 놓인 점이면 바깥쪽을 향한다. */
export function newell(ps: V3[]): V3 {
  let x = 0, y = 0, z = 0;
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i], b = ps[(i + 1) % ps.length];
    x += (a[1] - b[1]) * (a[2] + b[2]);
    y += (a[2] - b[2]) * (a[0] + b[0]);
    z += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return [x, y, z];
}

/** 볼록 다면체의 면 찾기(점이 수십 개 이하일 때). 각 면은 바깥에서 볼 때 시계 반대 방향. */
export function convexHullFaces(pts: V3[]): number[][] {
  const n = pts.length;
  const ext = Math.max(...pts.map((p) => len3(p)), 1);
  const eps = 1e-6 * ext;
  const seen = new Set<string>();
  const faces: number[][] = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      for (let k = j + 1; k < n; k++) {
        const nr = cross3(sub3(pts[j], pts[i]), sub3(pts[k], pts[i]));
        const l = len3(nr);
        if (l < eps * eps) continue;
        const nu = mul3(nr, 1 / l);
        const d = dot3(nu, pts[i]);
        let pos = 0, neg = 0;
        const on: number[] = [];
        for (let m = 0; m < n; m++) {
          const s = dot3(nu, pts[m]) - d;
          if (s > eps) pos++;
          else if (s < -eps) neg++;
          else on.push(m);
        }
        if (pos && neg) continue;
        const key = on.join(",");
        if (seen.has(key)) continue;
        seen.add(key);
        const out = pos ? mul3(nu, -1) : nu;
        const fc = mean3(on.map((m) => pts[m]));
        const u = unit3(sub3(pts[on[0]], fc));
        const w = cross3(out, u);
        on.sort((p, q) => {
          const vp = sub3(pts[p], fc), vq = sub3(pts[q], fc);
          return Math.atan2(dot3(vp, w), dot3(vp, u)) - Math.atan2(dot3(vq, w), dot3(vq, u));
        });
        faces.push(on);
      }
  return faces;
}

/** 면 목록에서 모서리(두 꼭짓점 번호와 이웃 면) */
export function edgesOf(faces: number[][]): { a: number; b: number; faces: number[] }[] {
  const map = new Map<string, { a: number; b: number; faces: number[] }>();
  faces.forEach((f, fi) => {
    f.forEach((a, i) => {
      const b = f[(i + 1) % f.length];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      const e = map.get(key) ?? { a: Math.min(a, b), b: Math.max(a, b), faces: [] };
      e.faces.push(fi);
      map.set(key, e);
    });
  });
  return [...map.values()];
}

/** 빛: 카메라 좌표에서 왼쪽 위 앞 */
const LIGHT = unit3([-0.45, 0.75, 0.55]);

/** 토큰 색을 바탕색과 섞은 면 색(밝기 b: 0~1). style.fill에 쓴다. */
export function shadeFill(colorVar: string, b: number, strength = 1): string {
  const pct = Math.round((16 + 40 * (1 - clamp(b, 0, 1))) * strength);
  return `color-mix(in oklab, var(${colorVar}) ${pct}%, var(--color-surface))`;
}

/** 수학 좌표 → SVG 투영기 */
export function useProjector(view: View3, scale = 1, offset: Vec2 = [0, 0]) {
  const s = useStage();
  return (p: V3): Vec2 => {
    const c = toCam(p, view);
    return s.toSvg([offset[0] + c[0] * scale, offset[1] + c[1] * scale]);
  };
}

export const pathOf = (pts: Vec2[], close = true) =>
  pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join("") + (close ? "Z" : "");

export type Mark = "none" | "faces" | "edges" | "vertices";

/**
 * 볼록 다면체 그리기. 앞면만 칠하고, 보이지 않는 모서리는 점선.
 * smooth[i]가 같은 값인 이웃 면 사이 모서리는 윤곽(앞·뒤 경계)일 때만 그린다(원기둥·원뿔 옆면).
 */
export function ConvexMesh({
  verts,
  faces,
  view,
  scale = 1,
  offset = [0, 0],
  faceColor,
  smooth,
  hidden = "dashed",
  mark = "none",
  opacity = 1,
  edgeWeight = 1.6,
  glass = false,
  strength = 1,
}: {
  verts: V3[];
  faces: number[][];
  view: View3;
  scale?: number;
  offset?: Vec2;
  /** 면마다 CSS 색 변수 이름(기본 --color-strand-geometry) */
  faceColor?: (i: number) => string | undefined;
  smooth?: (i: number) => string | null | undefined;
  hidden?: "dashed" | "none";
  mark?: Mark;
  opacity?: number;
  edgeWeight?: number;
  /** 유리처럼: 면을 아주 옅게 */
  glass?: boolean;
  /** 면 색 진하기 배율(물 등) */
  strength?: number;
}) {
  const proj = useProjector(view, scale, offset);
  const cam = verts.map((p) => toCam(p, view));
  const sv = verts.map(proj);
  const normals = faces.map((f) => unit3(newell(f.map((i) => cam[i]))));
  const front = normals.map((n) => n[2] > 1e-6);
  const edges = edgesOf(faces);
  const vertFront = verts.map(() => false);
  faces.forEach((f, fi) => front[fi] && f.forEach((i) => (vertFront[i] = true)));

  const vis: string[] = [];
  const hid: string[] = [];
  edges.forEach((e) => {
    const fs = e.faces;
    const fr = fs.filter((f) => front[f]).length;
    const g0 = smooth?.(fs[0]);
    const sameSmooth = fs.length === 2 && g0 != null && g0 === smooth?.(fs[1]);
    const d = `M${sv[e.a][0].toFixed(2)} ${sv[e.a][1].toFixed(2)}L${sv[e.b][0].toFixed(2)} ${sv[e.b][1].toFixed(2)}`;
    if (sameSmooth) {
      if (fr === 1) vis.push(d);
      return;
    }
    if (fr > 0) vis.push(d);
    else hid.push(d);
  });

  return (
    <g pointerEvents="none" opacity={opacity}>
      {faces.map((f, fi) =>
        front[fi] ? (
          <path
            key={fi}
            d={pathOf(f.map((i) => sv[i]))}
            style={{
              fill: shadeFill(faceColor?.(fi) ?? "--color-strand-geometry", dot3(normals[fi], LIGHT), glass ? 0.35 : strength),
              fillOpacity: glass ? 0.3 : 1,
            }}
          />
        ) : null,
      )}
      {hidden === "dashed" && hid.length > 0 && (
        <path d={hid.join("")} className="fill-none stroke-ink-faint" strokeWidth={1.2} strokeDasharray="5 4" strokeLinecap="round" />
      )}
      <path d={vis.join("")} className="fill-none stroke-ink-soft" strokeWidth={edgeWeight} strokeLinejoin="round" strokeLinecap="round" />

      {mark === "edges" &&
        edges.map((e, i) => {
          const visible = e.faces.some((f) => front[f]);
          const m: Vec2 = [(sv[e.a][0] + sv[e.b][0]) / 2, (sv[e.a][1] + sv[e.b][1]) / 2];
          return (
            <g key={i}>
              <line
                x1={sv[e.a][0]}
                y1={sv[e.a][1]}
                x2={sv[e.b][0]}
                y2={sv[e.b][1]}
                className="stroke-strand-function"
                strokeWidth={visible ? 3 : 2}
                strokeDasharray={visible ? undefined : "5 4"}
                opacity={visible ? 0.9 : 0.5}
                strokeLinecap="round"
              />
              <NumTag x={m[0]} y={m[1]} n={i + 1} faint={!visible} tone="function" />
            </g>
          );
        })}
      {mark === "vertices" &&
        sv.map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={4.5} className="fill-strand-data stroke-surface" strokeWidth={1.5} opacity={vertFront[i] ? 1 : 0.45} />
            <NumTag x={p[0] + 10} y={p[1] - 10} n={i + 1} faint={!vertFront[i]} tone="data" />
          </g>
        ))}
      {mark === "faces" &&
        faces.map((f, fi) => {
          const c = proj(mean3(f.map((i) => verts[i])));
          return <NumTag key={fi} x={c[0]} y={c[1]} n={fi + 1} faint={!front[fi]} tone="number" />;
        })}
    </g>
  );
}

const TAG_TONE = {
  function: "fill-strand-function",
  data: "fill-strand-data",
  number: "fill-strand-number",
} as const;

function NumTag({ x, y, n, faint, tone }: { x: number; y: number; n: number; faint?: boolean; tone: keyof typeof TAG_TONE }) {
  return (
    <g opacity={faint ? 0.5 : 1}>
      <circle cx={x} cy={y} r={9} className={faint ? "fill-sunken" : TAG_TONE[tone]} />
      <text x={x} y={y + 3.8} textAnchor="middle" fontSize={11} fontWeight={600} className={faint ? "fill-ink-soft" : "fill-surface"}>
        {n}
      </text>
    </g>
  );
}

/** 화가 알고리즘용 면: 볼록이 아닌 입체(회전체, 펼쳐지는 전개도)에. 양면을 다 칠한다. */
export interface PFace {
  pts: V3[];
  /** CSS 색 변수 이름 */
  color?: string;
  /** 면마다 테두리를 그릴 변(i → i+1). true면 전부 */
  edges?: boolean | boolean[];
  /** 색 진하기 배율 */
  strength?: number;
  /** 정렬에 더할 깊이(같은 곳에 겹칠 때 앞에 오게) */
  bias?: number;
}

export function PainterMesh({
  faces,
  view,
  scale = 1,
  offset = [0, 0],
  edgeClass = "stroke-ink-soft",
  cull = false,
}: {
  faces: PFace[];
  view: View3;
  scale?: number;
  offset?: Vec2;
  edgeClass?: string;
  /** 닫힌 입체(면이 바깥을 향하게 놓인 경우): 뒤를 향한 면은 그리지 않는다 */
  cull?: boolean;
}) {
  const s = useStage();
  const all = faces.map((f, i) => {
    const cam = f.pts.map((p) => toCam(p, view));
    const n = unit3(newell(cam));
    const depth = cam.reduce((acc, p) => acc + p[2], 0) / Math.max(cam.length, 1) + (f.bias ?? 0);
    const sv = cam.map((c) => s.toSvg([offset[0] + c[0] * scale, offset[1] + c[1] * scale]));
    const facing = n[2] >= 0 ? 1 : -1;
    const b = Math.abs(dot3(n, LIGHT)) * (facing > 0 ? 1 : 0.55);
    return { i, f, sv, depth, b, facing };
  });
  const items = cull ? all.filter((it) => it.facing > 0) : all;
  items.sort((a, b) => a.depth - b.depth);
  return (
    <g pointerEvents="none">
      {items.map(({ i, f, sv, b }) => {
        const fill = shadeFill(f.color ?? "--color-strand-geometry", b, f.strength ?? 1);
        const edges = f.edges;
        let ed = "";
        if (edges)
          for (let k = 0; k < sv.length; k++) {
            if (edges === true || edges[k]) {
              const p = sv[k], q = sv[(k + 1) % sv.length];
              ed += `M${p[0].toFixed(2)} ${p[1].toFixed(2)}L${q[0].toFixed(2)} ${q[1].toFixed(2)}`;
            }
          }
        return (
          <g key={i}>
            <path d={pathOf(sv)} style={{ fill, stroke: fill }} strokeWidth={0.7} strokeLinejoin="round" />
            {ed && <path d={ed} className={`fill-none ${edgeClass}`} strokeWidth={1.5} strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  );
}

/**
 * 끌어서 돌리는 판(Stage 맨 아래에 깐다). 가로로 끌면 돌고, 마우스로 세로로 끌면 기울어진다.
 * 터치에서는 세로 스크롤을 막지 않는다(touch-pan-y). 키보드: ←→ 돌리기, ↑↓ 기울이기.
 */
export function OrbitPad({
  view,
  onChange,
  minPitch = -5,
  maxPitch = 85,
  label = "입체 돌려 보기",
}: {
  view: View3;
  onChange: (v: View3) => void;
  minPitch?: number;
  maxPitch?: number;
  label?: string;
}) {
  const s = useStage();
  const start = useRef(view);
  const [focus, setFocus] = useState(false);
  const drag = useDrag<SVGRectElement>({
    onStart: () => {
      start.current = view;
    },
    onMove: (i) =>
      onChange({
        yaw: start.current.yaw + i.dx * 0.6,
        pitch: clamp(start.current.pitch + i.dy * 0.4, minPitch, maxPitch),
      }),
  });
  const onKey = (e: KeyboardEvent<SVGRectElement>) => {
    const k = e.key;
    const big = e.shiftKey ? 3 : 1;
    let v: View3 | null = null;
    if (k === "ArrowLeft") v = { ...view, yaw: view.yaw - 15 * big };
    else if (k === "ArrowRight") v = { ...view, yaw: view.yaw + 15 * big };
    else if (k === "ArrowUp") v = { ...view, pitch: clamp(view.pitch + 10 * big, minPitch, maxPitch) };
    else if (k === "ArrowDown") v = { ...view, pitch: clamp(view.pitch - 10 * big, minPitch, maxPitch) };
    if (!v) return;
    e.preventDefault();
    onChange(v);
  };
  const yawShown = ((Math.round(view.yaw) % 360) + 360) % 360;
  return (
    <>
      <rect
        x={0}
        y={0}
        width={s.width}
        height={s.height}
        fill="transparent"
        className={`touch-pan-y ${drag.dragging ? "cursor-grabbing" : "cursor-grab"}`}
        style={{ outline: "none" }}
        tabIndex={0}
        role="slider"
        aria-label={`${label}: 좌우 화살표로 돌리고, 위아래 화살표로 기울여요`}
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={yawShown}
        aria-valuetext={`${yawShown}도 돌림, ${Math.round(view.pitch)}도 기울임`}
        onKeyDown={onKey}
        onFocus={(e) => setFocus(e.currentTarget.matches(":focus-visible"))}
        onBlur={() => setFocus(false)}
        {...drag.bind}
      />
      {focus && <rect x={2} y={2} width={s.width - 4} height={s.height - 4} rx={10} className="fill-none stroke-brand" strokeWidth={2} pointerEvents="none" />}
    </>
  );
}

/** 돌리기 안내 아이콘 겸 글 */
export function OrbitHint({ children }: { children?: ReactNode }) {
  return <span>{children ?? "그림을 좌우로 끌면 돌아가요"}</span>;
}

/** 면이 모두 바깥을 향하도록 뒤집는다(볼록 입체) */
export function orientOutward(m: { verts: V3[]; faces: number[][] }) {
  const c = mean3(m.verts);
  return {
    verts: m.verts,
    faces: m.faces.map((f) => {
      const ps = f.map((i) => m.verts[i]);
      return dot3(newell(ps), sub3(mean3(ps), c)) < 0 ? [...f].reverse() : f;
    }),
  };
}

/** 밑면(xz 평면의 점들)을 y0에서 y1까지 세운 기둥. faces[0]=아랫면, faces[1]=윗면, 나머지=옆면 */
export function prismMesh(base: Vec2[], y0: number, y1: number) {
  const n = base.length;
  const verts: V3[] = [...base.map(([x, z]) => [x, y0, z] as V3), ...base.map(([x, z]) => [x, y1, z] as V3)];
  const faces: number[][] = [Array.from({ length: n }, (_, i) => i), Array.from({ length: n }, (_, i) => n + i)];
  for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + ((i + 1) % n), n + i]);
  return orientOutward({ verts, faces });
}

/** 밑면(높이 y0)과 꼭짓점 apex로 만든 뿔. faces[0]=밑면, 나머지=옆면 */
export function pyramidMesh(base: Vec2[], y0: number, apex: V3) {
  const n = base.length;
  const verts: V3[] = [...base.map(([x, z]) => [x, y0, z] as V3), apex];
  const faces: number[][] = [Array.from({ length: n }, (_, i) => i)];
  for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n]);
  return orientOutward({ verts, faces });
}

/** 원을 n각형으로 어림한 점들(xz 평면) */
export const circlePts = (r: number, n = 48, phase = 0): Vec2[] =>
  Array.from({ length: n }, (_, i) => [r * Math.cos(phase + (2 * Math.PI * i) / n), r * Math.sin(phase + (2 * Math.PI * i) / n)] as Vec2);

/* ═════════════════ 입체 자료 ═════════════════ */

const PHI = (1 + Math.sqrt(5)) / 2;
export type RegularId = "tetra" | "cube" | "octa" | "dodeca" | "icosa";

const RAW_REGULAR: Record<RegularId, V3[]> = {
  tetra: [
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
  ],
  cube: [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z] as V3))),
  octa: [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ],
  icosa: [-1, 1].flatMap((a) =>
    [-1, 1].flatMap((b) => [
      [0, a, b * PHI] as V3,
      [a, b * PHI, 0] as V3,
      [b * PHI, 0, a] as V3,
    ]),
  ),
  dodeca: [
    ...[-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z] as V3))),
    ...[-1, 1].flatMap((a) =>
      [-1, 1].flatMap((b) => [
        [0, a / PHI, b * PHI] as V3,
        [a / PHI, b * PHI, 0] as V3,
        [b * PHI, 0, a / PHI] as V3,
      ]),
    ),
  ],
};

export const REGULAR_INFO: Record<RegularId, { name: string; face: string; perVertex: number; sides: number }> = {
  tetra: { name: "정사면체", face: "정삼각형", perVertex: 3, sides: 3 },
  cube: { name: "정육면체", face: "정사각형", perVertex: 3, sides: 4 },
  octa: { name: "정팔면체", face: "정삼각형", perVertex: 4, sides: 3 },
  dodeca: { name: "정십이면체", face: "정오각형", perVertex: 3, sides: 5 },
  icosa: { name: "정이십면체", face: "정삼각형", perVertex: 5, sides: 3 },
};

const meshCache = new Map<string, { verts: V3[]; faces: number[][] }>();

/** 정다면체(외접구 반지름 R) */
export function regularMesh(id: RegularId, R = 1.6) {
  const key = `${id}:${R}`;
  const hit = meshCache.get(key);
  if (hit) return hit;
  const raw = RAW_REGULAR[id];
  const r0 = len3(raw[0]);
  // 보기 좋게 살짝 돌려 둔다(한 면이 정면을 바로 보지 않게)
  const verts = raw.map((p) => mul3(p, R / r0));
  const m = { verts, faces: convexHullFaces(verts) };
  meshCache.set(key, m);
  return m;
}

export type SolidKind = "prism" | "pyramid" | "frustum" | "regular";

/** 밑면이 정n각형인 각기둥·각뿔·각뿔대 */
export function baseSolidMesh(kind: Exclude<SolidKind, "regular">, n: number) {
  const key = `${kind}:${n}`;
  const hit = meshCache.get(key);
  if (hit) return hit;
  const R = kind === "prism" ? 1.35 : 1.5;
  const h = kind === "pyramid" ? 2.3 : kind === "frustum" ? 1.7 : 2;
  const off = -Math.PI / 2 + Math.PI / n;
  const ring = (r: number, y: number) => Array.from({ length: n }, (_, i) => [r * Math.cos(off + (2 * Math.PI * i) / n), y, r * Math.sin(off + (2 * Math.PI * i) / n)] as V3);
  const verts =
    kind === "prism"
      ? [...ring(R, -h / 2), ...ring(R, h / 2)]
      : kind === "pyramid"
        ? [...ring(R, -h / 2), [0, h / 2, 0] as V3]
        : [...ring(R, -h / 2), ...ring(R * 0.5, h / 2)];
  const m = { verts, faces: convexHullFaces(verts) };
  meshCache.set(key, m);
  return m;
}

const KO = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
/** 1~99 한자어 수: 12 → "십이" */
export function koNum(n: number): string {
  if (n < 10) return KO[n];
  const t = Math.floor(n / 10), o = n % 10;
  return `${t > 1 ? KO[t] : ""}십${KO[o]}`;
}

export function solidName(kind: SolidKind, n: number, regular: RegularId) {
  if (kind === "regular") return REGULAR_INFO[regular].name;
  return `${koNum(n)}각${kind === "prism" ? "기둥" : kind === "pyramid" ? "뿔" : "뿔대"}`;
}

/* ═════════════════ 위젯 ═════════════════ */

type Params = {
  kind?: SolidKind;
  n?: number;
  regular?: RegularId;
  /** 고를 수 있는 종류. 기본 ["prism","pyramid","frustum"] */
  kinds?: SolidKind[];
  /** 처음 표시: "none" | "faces" | "edges" | "vertices" */
  mark?: Mark;
  /** 면·모서리·꼭짓점 개수를 숨긴다(직접 세는 문제) */
  hideCounts?: boolean;
  nMin?: number;
  nMax?: number;
  /** ["kind", "n", "regular"] 일부 또는 true */
  lock?: boolean | string[];
};

export interface PolyhedronTurntableState {
  kind: SolidKind;
  n: number;
  regular: RegularId;
  name: string;
  faces: number;
  edges: number;
  vertices: number;
  mark: Mark;
}

const KIND_LABEL: Record<SolidKind, string> = { prism: "각기둥", pyramid: "각뿔", frustum: "각뿔대", regular: "정다면체" };
const SIDE_SHAPE: Record<Exclude<SolidKind, "regular">, string> = { prism: "직사각형", pyramid: "삼각형", frustum: "사다리꼴" };

export default function PolyhedronTurntable({ params, onState }: WidgetProps<Params, PolyhedronTurntableState>) {
  const p = withDefaults(params, {
    kind: "prism" as string,
    n: 5,
    regular: "cube" as string,
    kinds: ["prism", "pyramid", "frustum"] as string[],
    mark: "none" as string,
    hideCounts: false,
    nMin: 3,
    nMax: 8,
    lock: false as boolean | string[],
  });
  const kinds = (p.kinds as SolidKind[]).filter((k) => k in KIND_LABEL);
  const [kind, setKind] = useState<SolidKind>((p.kind as SolidKind) in KIND_LABEL ? (p.kind as SolidKind) : "prism");
  const [n, setN] = useState(clamp(Math.round(p.n), 3, 10));
  const [regular, setRegular] = useState<RegularId>((p.regular as RegularId) in REGULAR_INFO ? (p.regular as RegularId) : "cube");
  const [mark, setMark] = useState<Mark>(["none", "faces", "edges", "vertices"].includes(p.mark) ? (p.mark as Mark) : "none");
  const [view, setView] = useState<View3>({ yaw: 24, pitch: 22 });

  const mesh = kind === "regular" ? regularMesh(regular) : baseSolidMesh(kind, n);
  const F = mesh.faces.length;
  const E = edgesOf(mesh.faces).length;
  const V = mesh.verts.length;
  const name = solidName(kind, n, regular);

  useReportState(onState, { kind, n, regular, name, faces: F, edges: E, vertices: V, mark });

  // 밑면(위·아래를 향한 면)은 노란색으로
  const isBase = (fi: number) => {
    if (kind === "regular") return false;
    const f = mesh.faces[fi];
    const nn = unit3(newell(f.map((i) => mesh.verts[i])));
    return Math.abs(nn[1]) > 0.999;
  };

  const lockKind = isLocked(p.lock, "kind");
  const lockN = isLocked(p.lock, "n");
  const lockReg = isLocked(p.lock, "regular");
  const regIds = Object.keys(REGULAR_INFO) as RegularId[];

  return (
    <WidgetFrame
      hint="그림을 좌우로 끌면 돌아가요"
      readout={
        <>
          <Readout tone="geometry" emphasis>
            {name}
            {kind !== "regular" && ` · ${koNum(F)}면체`}
          </Readout>
          {p.hideCounts ? (
            <Readout label="개수">직접 세어 보세요</Readout>
          ) : (
            <>
              <Readout label="면" tone="number">{F}</Readout>
              <Readout label="모서리" tone="function">{E}</Readout>
              <Readout label="꼭짓점" tone="data">{V}</Readout>
            </>
          )}
          {kind !== "regular" ? (
            <Readout label="옆면">{SIDE_SHAPE[kind]}</Readout>
          ) : (
            <Readout label="면 모양">
              {REGULAR_INFO[regular].face} · 한 꼭짓점에 {REGULAR_INFO[regular].perVertex}개
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!lockKind && kinds.length > 1 && (
            <Segmented label="입체 종류" value={kind} onChange={setKind} tone="geometry" options={kinds.map((k) => ({ value: k, label: KIND_LABEL[k] }))} />
          )}
          {kind !== "regular" && !lockN && (
            <Stepper label="밑면의 변의 수" value={n} onChange={setN} min={clamp(p.nMin, 3, 10)} max={clamp(p.nMax, 3, 10)} tone="geometry" />
          )}
          {kind === "regular" && !lockReg && (
            <Segmented label="정다면체" value={regular} onChange={setRegular} tone="geometry" options={regIds.map((r) => ({ value: r, label: REGULAR_INFO[r].name.slice(1) }))} />
          )}
          <Segmented
            label="세어 보기"
            value={mark}
            onChange={setMark}
            options={[
              { value: "none", label: "끄기" },
              { value: "faces", label: "면" },
              { value: "edges", label: "모서리" },
              { value: "vertices", label: "꼭짓점" },
            ]}
          />
        </>
      }
    >
      <Stage xMin={-2.5} xMax={2.5} yMin={-2.1} yMax={2.1} maxHeight={340} label={`${name} 그림. 끌어서 돌릴 수 있어요`}>
        <OrbitPad view={view} onChange={setView} />
        <ConvexMesh
          verts={mesh.verts}
          faces={mesh.faces}
          view={view}
          mark={mark}
          faceColor={(fi) => (isBase(fi) ? "--color-gold" : undefined)}
        />
      </Stage>
    </WidgetFrame>
  );
}
