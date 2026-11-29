"use client";
/**
 * 각기둥·각뿔 돌려 보기: 밑면의 변 수를 바꾸며 각기둥/각뿔을 만들고, 끌어서 돌려 보고,
 * 꼭짓점·모서리·면을 하나씩 눌러 세어 보고, 각기둥은 모서리를 잘라 전개도로 펼쳐 본다.
 *
 * 이 파일은 다른 입체 위젯(CuboidSurfacePainter, StackBlockBuilder, CubeVolumeBuilder)이 함께 쓰는
 * 3D 도구(정사영 투영, 끌어서 돌리기, 전개도 펼치기)도 내보낸다.
 *
 * params
 * - kind: "prism" | "pyramid" (기본 "prism")
 * - n: 밑면의 변의 수 3~maxN (기본 5), maxN 기본 8
 * - mode: "view" | "count" | "unfold" (기본 "view"). modes: 고를 수 있는 모드 목록
 * - lock: true 또는 ["kind", "n", "mode"]
 * - color: 밑면·옆면 색칠 처음값(기본 false), labels: 이름표(기본 false), height: 높이 표시(기본 false)
 * - count: 처음 세는 대상 "v" | "e" | "f" (기본 "v")
 * - totals: 보기 모드에서 꼭짓점·모서리·면의 수를 보여 줄지(기본 false)
 * - unfold: 처음 펼친 정도 0~1(기본 0)
 *
 * onState: { kind, n, name, mode, vertices, edges, faces, marked: { v, e, f }, unfold }
 */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Slider, Stepper, Toggle, WidgetFrame, clamp, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "각기둥·각뿔 돌려 보기",
  description: "각기둥과 각뿔을 돌려 보며 밑면·옆면을 알아보고, 꼭짓점·모서리·면을 세고, 각기둥을 전개도로 펼쳐요.",
  strand: "geometry",
  lab: true,
};

/* ═════════════════ 3D 공용 도구 ═════════════════ */

export type V3 = [number, number, number];
/** yaw: 세로축 둘레 회전, pitch: 내려다보는 각(라디안) */
export interface View3 {
  yaw: number;
  pitch: number;
}
export const DEG = Math.PI / 180;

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
export const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const centroid3 = (ps: V3[]): V3 =>
  mul3(
    ps.reduce((s, p) => add3(s, p), [0, 0, 0] as V3),
    1 / Math.max(ps.length, 1),
  );

/** 보는 사람 쪽을 가리키는 단위 벡터(세계 좌표). 면의 바깥 법선과 내적이 양수면 보이는 면이다. */
export const viewDir = (v: View3): V3 => [-Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), Math.cos(v.yaw) * Math.cos(v.pitch)];

/** 정사영: [화면 x, 화면 y(아래로 +), 깊이(클수록 가까움)] */
export function project(p: V3, v: View3): V3 {
  const cy = Math.cos(v.yaw),
    sy = Math.sin(v.yaw),
    cp = Math.cos(v.pitch),
    sp = Math.sin(v.pitch);
  const x1 = p[0] * cy + p[2] * sy;
  const z1 = -p[0] * sy + p[2] * cy;
  const y2 = p[1] * cp - z1 * sp;
  const z2 = p[1] * sp + z1 * cp;
  return [x1, -y2, z2];
}

/** yaw를 (−π, π]로 */
export const wrapAngle = (a: number) => {
  const t = (((a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return t - Math.PI;
};

/** 화면 변환기: 세계 좌표 → SVG px */
export function makeScreen(v: View3, center: V3, scale: number, W: number, H: number) {
  return (p: V3): V3 => {
    const q = project(sub3(p, center), v);
    return [W / 2 + q[0] * scale, H / 2 + q[1] * scale, q[2]];
  };
}
export const ptsAttr = (ps: V3[]) => ps.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

/* ── 아핀 변환(전개도 펼치기) ── */
export interface Affine {
  m: number[]; // 3×3 행 우선
  t: V3;
}
export const IDENTITY: Affine = { m: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] };
const rotApply = (m: number[], p: V3): V3 => [
  m[0] * p[0] + m[1] * p[1] + m[2] * p[2],
  m[3] * p[0] + m[4] * p[1] + m[5] * p[2],
  m[6] * p[0] + m[7] * p[1] + m[8] * p[2],
];
export const applyAffine = (A: Affine, p: V3): V3 => add3(rotApply(A.m, p), A.t);
export const applyLinear = (A: Affine, p: V3): V3 => rotApply(A.m, p);
const matMul = (a: number[], b: number[]) => {
  const o = new Array<number>(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return o;
};
/** P ∘ K : 먼저 K, 그다음 P */
export const composeAffine = (P: Affine, K: Affine): Affine => ({ m: matMul(P.m, K.m), t: add3(rotApply(P.m, K.t), P.t) });
/** 점 a를 지나고 방향 u(단위)인 직선 둘레로 ang만큼 회전(로드리게스) */
export function axisRotation(a: V3, u: V3, ang: number): Affine {
  const c = Math.cos(ang),
    s = Math.sin(ang),
    k = 1 - c;
  const [x, y, z] = u;
  const m = [
    c + x * x * k,
    x * y * k - z * s,
    x * z * k + y * s,
    y * x * k + z * s,
    c + y * y * k,
    y * z * k - x * s,
    z * x * k - y * s,
    z * y * k + x * s,
    c + z * z * k,
  ];
  return { m, t: sub3(a, rotApply(m, a)) };
}

/* ── 다면체와 전개도 ── */
export interface SolidFace {
  v: number[];
  /** 전개도에서 붙어 있는 면(없으면 뿌리) */
  parent?: number;
  role?: string;
}
export interface Solid {
  P: V3[];
  faces: SolidFace[];
}
export interface NetPlan {
  order: number[];
  normals: V3[];
  hinge: ([number, number] | null)[];
  angle: number[];
}

/** 접힌 입체에서 각 면의 바깥 법선, 전개도 경첩(공유 모서리), 다 펼칠 때의 회전각을 구한다. */
export function planNet(s: Solid): NetPlan {
  const C = centroid3(s.P);
  const normals = s.faces.map((f) => {
    const p = f.v.map((i) => s.P[i]);
    let n = unit3(cross3(sub3(p[1], p[0]), sub3(p[2], p[0])));
    if (dot3(n, sub3(centroid3(p), C)) < 0) n = mul3(n, -1);
    return n;
  });
  const hinge: ([number, number] | null)[] = s.faces.map((f) => {
    if (f.parent === undefined) return null;
    const pv = s.faces[f.parent].v;
    const shared = f.v.filter((i) => pv.includes(i));
    return shared.length >= 2 ? [shared[0], shared[1]] : null;
  });
  const angle = s.faces.map((f, k) => {
    const h = hinge[k];
    if (f.parent === undefined || !h) return 0;
    const nc = normals[k],
      np = normals[f.parent];
    const ang = Math.acos(clamp(dot3(nc, np), -1, 1));
    const u = unit3(sub3(s.P[h[1]], s.P[h[0]]));
    const plus = applyLinear(axisRotation([0, 0, 0], u, ang), nc);
    return dot3(plus, np) > 0.999 ? ang : -ang;
  });
  // 뿌리부터 차례로
  const order: number[] = [];
  const seen = new Set<number>();
  const visit = (k: number) => {
    if (seen.has(k)) return;
    const p = s.faces[k].parent;
    if (p !== undefined) visit(p);
    seen.add(k);
    order.push(k);
  };
  s.faces.forEach((_, k) => visit(k));
  return { order, normals, hinge, angle };
}

/** 펼친 정도 t(0=입체, 1=전개도)에서 각 면의 변환 */
export function netFrames(s: Solid, plan: NetPlan, t: number): Affine[] {
  const A: Affine[] = s.faces.map(() => IDENTITY);
  for (const k of plan.order) {
    const f = s.faces[k];
    const h = plan.hinge[k];
    if (f.parent === undefined || !h) continue;
    const u = unit3(sub3(s.P[h[1]], s.P[h[0]]));
    A[k] = composeAffine(A[f.parent], axisRotation(s.P[h[0]], u, plan.angle[k] * t));
  }
  return A;
}

/** 입체와 다 펼친 전개도가 모두 화면에 들어가는 중심과 반지름 */
export function netBounds(s: Solid, plan: NetPlan) {
  const c0 = centroid3(s.P);
  const r0 = Math.max(...s.P.map((p) => len3(sub3(p, c0))));
  const A = netFrames(s, plan, 1);
  const flat = s.faces.flatMap((f, k) => f.v.map((i) => applyAffine(A[k], s.P[i])));
  const lo: V3 = [Infinity, Infinity, Infinity],
    hi: V3 = [-Infinity, -Infinity, -Infinity];
  for (const p of flat)
    for (let i = 0; i < 3; i++) {
      lo[i] = Math.min(lo[i], p[i]);
      hi[i] = Math.max(hi[i], p[i]);
    }
  const c1 = lerp3(lo, hi, 0.5);
  const r1 = Math.max(...flat.map((p) => len3(sub3(p, c1))));
  return { c0, r0, c1, r1 };
}

export const smooth = (t: number) => t * t * (3 - 2 * t);

/* ── 화면 폭 재기 ── */
export function useMeasuredWidth<T extends HTMLElement>(initial = 520) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const nw = Math.round(entries[0].contentRect.width);
      if (nw > 0) setW(nw);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/* ── 끌어서 돌리기 + 누르기 ── */
/**
 * SVG 전체에 펼쳐 쓰는 끌기 훅. 6px 넘게 움직이면 돌리기, 그보다 적게 움직이고 떼면
 * 처음 누른 요소(또는 조상)의 data-tap 값을 onTap으로 알린다. 화살표 키로도 돌린다.
 */
export function useOrbit(init: View3, opts: { pitchMin?: number; pitchMax?: number; onTap?: (key: string) => void; disabled?: boolean } = {}) {
  const pmin = opts.pitchMin ?? -80 * DEG;
  const pmax = opts.pitchMax ?? 80 * DEG;
  const [view, setView] = useState<View3>(init);
  const [dragging, setDragging] = useState(false);
  const st = useRef<{ id: number; x: number; y: number; lx: number; ly: number; moved: boolean; key: string | null } | null>(null);
  const tapRef = useRef(opts.onTap);
  useEffect(() => {
    tapRef.current = opts.onTap;
  });
  const rotate = (dyaw: number, dpitch: number) => setView((v) => ({ yaw: v.yaw + dyaw, pitch: clamp(v.pitch + dpitch, pmin, pmax) }));

  const bind = {
    onPointerDown: (e: RPointerEvent<SVGSVGElement>) => {
      if (st.current) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const t = (e.target as Element).closest?.("[data-tap]");
      st.current = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, key: t?.getAttribute("data-tap") ?? null };
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* 무시 */
      }
    },
    onPointerMove: (e: RPointerEvent<SVGSVGElement>) => {
      const s = st.current;
      if (!s || s.id !== e.pointerId) return;
      if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 6) return;
      if (!s.moved) setDragging(true);
      s.moved = true;
      const dx = e.clientX - s.lx,
        dy = e.clientY - s.ly;
      s.lx = e.clientX;
      s.ly = e.clientY;
      rotate(dx * 0.011, dy * 0.011);
    },
    onPointerUp: (e: RPointerEvent<SVGSVGElement>) => {
      const s = st.current;
      if (!s || s.id !== e.pointerId) return;
      st.current = null;
      setDragging(false);
      if (!s.moved && s.key && !opts.disabled) tapRef.current?.(s.key);
    },
    onPointerCancel: () => {
      st.current = null;
      setDragging(false);
    },
    onKeyDown: (e: KeyboardEvent<SVGSVGElement>) => {
      const k = e.key;
      const step = (e.shiftKey ? 30 : 10) * DEG;
      if (k === "ArrowLeft") rotate(-step, 0);
      else if (k === "ArrowRight") rotate(step, 0);
      else if (k === "ArrowUp") rotate(0, -step);
      else if (k === "ArrowDown") rotate(0, step);
      else return;
      e.preventDefault();
    },
  };
  /**
   * 누를 수 있는 조각(data-tap)에 붙이는 props. 마우스 누르기와 똑같이 키보드로도 누를 수 있게
   * Tab으로 들어가 Enter/Space로 누른다(화살표는 그대로 위로 올라가 입체를 돌린다).
   * 이벤트를 멈추지(stopPropagation) 않는다: 퍼즐 엔진이 바깥에서 '만짐'을 듣는다.
   */
  const tap = (key: string, label: string, pressed?: boolean) => ({
    "data-tap": key,
    role: "button" as const,
    tabIndex: opts.disabled ? -1 : 0,
    "aria-label": label,
    "aria-pressed": pressed,
    onKeyDown: (e: KeyboardEvent<SVGElement>) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      if (!opts.disabled) tapRef.current?.(key);
    },
  });
  return { view, setView, rotate, bind, dragging, tap };
}

/** 키보드로 고른 조각을 보이게 하는 CSS(그 조각 안의 .mw-tap-ring 을 드러낸다). 위젯마다 한 번 넣는다. */
export const TAP_RING_CSS = `[data-tap]:focus{outline:none}[data-tap]:focus-visible .mw-tap-ring{opacity:1}`;

/** 돌리기 버튼 한 쌍(키보드·스위치 사용자용) */
export function RotateButtons({ rotate }: { rotate: (dy: number, dp: number) => void }) {
  const b = (label: string, sym: string, dy: number, dp: number) => (
    <KitButton variant="secondary" aria-label={label} title={label} className="w-11 !px-0 text-xl" onClick={() => rotate(dy * DEG, dp * DEG)}>
      <span aria-hidden="true">{sym}</span>
    </KitButton>
  );
  return (
    <div className="flex items-center gap-1" role="group" aria-label="돌리기">
      {b("왼쪽으로 돌리기", "↶", -20, 0)}
      {b("위에서 내려다보기", "↓", 0, 15)}
      {b("옆에서 보기", "↑", 0, -15)}
      {b("오른쪽으로 돌리기", "↷", 20, 0)}
    </div>
  );
}

/** 흰 테두리를 두른 SVG 글자 */
export function HaloText({
  x,
  y,
  children,
  className = "fill-ink",
  size = 13,
  anchor = "middle",
}: {
  x: number;
  y: number;
  children: ReactNode;
  className?: string;
  size?: number;
  anchor?: "start" | "middle" | "end";
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      dominantBaseline="central"
      className={`stroke-surface ${className}`}
      style={{ fontSize: size, paintOrder: "stroke", strokeWidth: 3.5, strokeLinejoin: "round", pointerEvents: "none", fontWeight: 600 }}
    >
      {children}
    </text>
  );
}

/* ═════════════════ 각기둥·각뿔 ═════════════════ */

const KOR = ["", "", "", "삼", "사", "오", "육", "칠", "팔", "구", "십"];
/** 3 → "삼각형" */
export const polygonName = (n: number) => `${KOR[n] ?? n}각형`;
export const solidName = (kind: "prism" | "pyramid", n: number) => `${KOR[n] ?? n}각${kind === "prism" ? "기둥" : "뿔"}`;

const PRISM_H = 1.5;
const PYR_H = 1.7;

/** 앞쪽(+z)에 옆면 하나가 오도록 놓은 정다각형 꼭짓점(외접원 반지름 1) */
const basePoint = (i: number, n: number, y: number): V3 => {
  const a = Math.PI / 2 + Math.PI / n - (2 * Math.PI * i) / n;
  return [Math.cos(a), y, Math.sin(a)];
};

export function makePrism(n: number): Solid {
  const P: V3[] = [];
  for (let i = 0; i < n; i++) P.push(basePoint(i, n, -PRISM_H / 2));
  for (let i = 0; i < n; i++) P.push(basePoint(i, n, PRISM_H / 2));
  const R = Math.floor((n - 1) / 2);
  const faces: SolidFace[] = [
    { v: Array.from({ length: n }, (_, i) => i), role: "base", parent: 2 },
    { v: Array.from({ length: n }, (_, i) => n + i), role: "base", parent: 2 },
  ];
  for (let k = 0; k < n; k++) {
    const k1 = (k + 1) % n;
    let parent: number | undefined;
    if (k === 0) parent = undefined;
    else if (k <= R) parent = 2 + (k - 1);
    else parent = 2 + ((k + 1) % n);
    faces.push({ v: [k, k1, n + k1, n + k], role: "side", parent });
  }
  return { P, faces };
}

export function makePyramid(n: number): Solid {
  const P: V3[] = [];
  for (let i = 0; i < n; i++) P.push(basePoint(i, n, -PYR_H / 2));
  P.push([0, PYR_H / 2, 0]);
  const faces: SolidFace[] = [{ v: Array.from({ length: n }, (_, i) => i), role: "base" }];
  for (let k = 0; k < n; k++) faces.push({ v: [k, (k + 1) % n, n], role: "side", parent: 0 });
  return { P, faces };
}

/** 면 목록에서 모서리(꼭짓점 쌍)와 그 모서리에 붙은 면들 */
export function edgesOf(s: Solid) {
  const map = new Map<string, { a: number; b: number; faces: number[] }>();
  s.faces.forEach((f, k) => {
    for (let i = 0; i < f.v.length; i++) {
      const a = f.v[i],
        b = f.v[(i + 1) % f.v.length];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      const e = map.get(key) ?? { a: Math.min(a, b), b: Math.max(a, b), faces: [] };
      e.faces.push(k);
      map.set(key, e);
    }
  });
  return [...map.entries()].map(([key, e]) => ({ key, ...e }));
}

type Kind = "prism" | "pyramid";
type Mode = "view" | "count" | "unfold";
type Target = "v" | "e" | "f";

export interface PrismPyramidState {
  kind: Kind;
  n: number;
  name: string;
  mode: Mode;
  vertices: number;
  edges: number;
  faces: number;
  marked: { v: number; e: number; f: number };
  unfold: number;
}

const TARGET_WORD: Record<Target, string> = { v: "꼭짓점", e: "모서리", f: "면" };
const TARGET_OBJ: Record<Target, string> = { v: "꼭짓점을", e: "모서리를", f: "면을" };

export default function PrismPyramidViewer({ params, onState }: WidgetProps<Record<string, unknown>, PrismPyramidState>) {
  const p = withDefaults(params, {
    kind: "prism" as string,
    n: 5,
    maxN: 8,
    mode: "view" as string,
    modes: ["view", "count", "unfold"] as string[],
    lock: false as boolean | string[],
    color: false,
    labels: false,
    height: false,
    count: "v" as string,
    totals: false,
    unfold: 0,
  });
  const maxN = clamp(Math.round(p.maxN), 3, 10);
  const [kind, setKind] = useState<Kind>(p.kind === "pyramid" ? "pyramid" : "prism");
  const [n, setN] = useState(() => clamp(Math.round(p.n), 3, maxN));
  const [mode, setModeRaw] = useState<Mode>(() => (["view", "count", "unfold"].includes(p.mode) ? (p.mode as Mode) : "view"));
  const [target, setTarget] = useState<Target>(() => (["v", "e", "f"].includes(p.count) ? (p.count as Target) : "v"));
  const [color, setColor] = useState(p.color);
  const [labels, setLabels] = useState(p.labels);
  const [showH, setShowH] = useState(p.height);
  const [t, setT] = useState(clamp(p.unfold, 0, 1));
  // 표시는 입체가 바뀌면 자동으로 비워진다(key가 다르면 빈 것으로 본다)
  const solidKey = `${kind}${n}`;
  const [marks, setMarks] = useState<{ key: string; v: number[]; e: string[]; f: number[] }>({ key: solidKey, v: [], e: [], f: [] });
  const mk = marks.key === solidKey ? marks : { key: solidKey, v: [], e: [], f: [] };

  const lockAll = p.lock === true;
  const canKind = !isLocked(p.lock, "kind");
  const canN = !isLocked(p.lock, "n");
  const allowedModes = (p.modes.filter((m) => m === "view" || m === "count" || m === "unfold") as Mode[]).filter((m) => m !== "unfold" || kind === "prism");
  const effMode: Mode = mode === "unfold" && kind !== "prism" ? "view" : mode;
  const setMode = (m: Mode) => setModeRaw(m);

  const solid = useMemo(() => (kind === "prism" ? makePrism(n) : makePyramid(n)), [kind, n]);
  const plan = useMemo(() => planNet(solid), [solid]);
  const edges = useMemo(() => edgesOf(solid), [solid]);
  const bounds = useMemo(() => (kind === "prism" ? netBounds(solid, plan) : null), [kind, solid, plan]);

  const V = kind === "prism" ? 2 * n : n + 1;
  const E = kind === "prism" ? 3 * n : 2 * n;
  const F = kind === "prism" ? n + 2 : n + 1;
  const totals = { v: V, e: E, f: F };

  const onTap = (key: string) => {
    if (effMode !== "count") return;
    const [type, id] = key.split(":");
    setMarks((prev) => {
      const cur = prev.key === solidKey ? prev : { key: solidKey, v: [], e: [], f: [] };
      if (type === "v") {
        const i = Number(id);
        return { ...cur, v: cur.v.includes(i) ? cur.v.filter((x) => x !== i) : [...cur.v, i] };
      }
      if (type === "e") return { ...cur, e: cur.e.includes(id) ? cur.e.filter((x) => x !== id) : [...cur.e, id] };
      if (type === "f") {
        const i = Number(id);
        return { ...cur, f: cur.f.includes(i) ? cur.f.filter((x) => x !== i) : [...cur.f, i] };
      }
      return cur;
    });
  };
  const orbit = useOrbit({ yaw: -28 * DEG, pitch: 24 * DEG }, { onTap });

  const unfoldT = effMode === "unfold" ? t : 0;
  useReportState(onState, {
    kind,
    n,
    name: solidName(kind, n),
    mode: effMode,
    vertices: V,
    edges: E,
    faces: F,
    marked: { v: mk.v.length, e: mk.e.length, f: mk.f.length },
    unfold: Math.round(unfoldT * 100) / 100,
  });

  /* ── 그리기 준비 ── */
  const [wrapRef, W] = useMeasuredWidth<HTMLDivElement>();
  const H = Math.round(clamp(W * 0.7, 240, 380));
  const e = smooth(unfoldT);
  const view: View3 = unfoldT > 0 ? { yaw: wrapAngle(orbit.view.yaw) * (1 - e), pitch: orbit.view.pitch * (1 - e) } : orbit.view;
  const c0 = bounds ? bounds.c0 : centroid3(solid.P);
  const center = bounds ? lerp3(bounds.c0, bounds.c1, e) : c0;
  const R = bounds ? bounds.r0 + (bounds.r1 - bounds.r0) * e : Math.max(...solid.P.map((q) => len3(sub3(q, c0))));
  const scale = (Math.min(W, H) / (2 * R)) * 0.9;
  const toS = makeScreen(view, center, scale, W, H);
  const vd = viewDir(view);

  const content: ReactNode[] = [];
  const faceFill = (k: number, front: boolean) => {
    const role = solid.faces[k].role;
    if (effMode === "count" && target === "f" && mk.f.includes(k)) return { cls: "fill-gold", op: 0.55 };
    if (color) return role === "base" ? { cls: "fill-strand-geometry", op: front ? 0.42 : 0.2 } : { cls: "fill-strand-function", op: front ? 0.2 : 0.1 };
    return { cls: "fill-brand", op: front ? 0.12 : 0.05 };
  };

  if (unfoldT > 0) {
    // 전개도: 면마다 변환, 깊이 순서로 그린다. 접히는 모서리(경첩)는 점선, 잘린 모서리는 실선.
    const A = netFrames(solid, plan, unfoldT);
    const hingeKeys = new Set(plan.hinge.filter(Boolean).map((h) => [Math.min(h![0], h![1]), Math.max(h![0], h![1])].join("-")));
    const items = solid.faces.map((f, k) => {
      const pts = f.v.map((i) => toS(applyAffine(A[k], solid.P[i])));
      const nrm = applyLinear(A[k], plan.normals[k]);
      return { k, f, pts, front: dot3(nrm, vd) > 0, depth: pts.reduce((s, q) => s + q[2], 0) / pts.length };
    });
    items.sort((a, b) => a.depth - b.depth);
    for (const it of items) {
      const fill = faceFill(it.k, it.front);
      content.push(
        <g key={`nf${it.k}`}>
          <polygon points={ptsAttr(it.pts)} className="fill-surface" />
          <polygon points={ptsAttr(it.pts)} className={fill.cls} fillOpacity={fill.op} />
          {it.f.v.map((a, i) => {
            const b = it.f.v[(i + 1) % it.f.v.length];
            const key = [Math.min(a, b), Math.max(a, b)].join("-");
            const fold = hingeKeys.has(key);
            const p1 = it.pts[i],
              p2 = it.pts[(i + 1) % it.pts.length];
            return (
              <line
                key={i}
                x1={p1[0]}
                y1={p1[1]}
                x2={p2[0]}
                y2={p2[1]}
                className={fold ? "stroke-ink-soft" : "stroke-ink"}
                strokeWidth={fold ? 1.4 : 1.8}
                strokeDasharray={fold ? "5 4" : undefined}
                strokeLinecap="round"
              />
            );
          })}
        </g>,
      );
    }
    if (labels || color) {
      for (const it of items) {
        if (!it.front) continue;
        const c = centroid3(it.pts);
        content.push(
          <HaloText key={`nl${it.k}`} x={c[0]} y={c[1]} size={12} className={it.f.role === "base" ? "fill-strand-geometry" : "fill-strand-function"}>
            {it.f.role === "base" ? "밑면" : "옆면"}
          </HaloText>,
        );
      }
    }
  } else {
    // 접힌 입체(볼록): 보이는 면만 칠하고, 보이지 않는 모서리는 점선
    const SP = solid.P.map(toS);
    const front = plan.normals.map((nv) => dot3(nv, vd) > 1e-6);
    solid.faces.forEach((f, k) => {
      if (!front[k]) return;
      const fill = faceFill(k, true);
      const pts = f.v.map((i) => SP[i]);
      const tapF = effMode === "count" && target === "f";
      content.push(
        tapF ? (
          <g key={`f${k}`} {...orbit.tap(`f:${k}`, `면 ${k + 1}`, mk.f.includes(k))} className="cursor-pointer">
            <polygon points={ptsAttr(pts)} className={fill.cls} fillOpacity={fill.op} />
            <polygon points={ptsAttr(pts)} className="mw-tap-ring fill-none stroke-brand opacity-0" strokeWidth={4} strokeLinejoin="round" />
          </g>
        ) : (
          <polygon key={`f${k}`} points={ptsAttr(pts)} className={fill.cls} fillOpacity={fill.op} />
        ),
      );
    });
    const vis = edges.map((ed) => ed.faces.some((k) => front[k]));
    edges.forEach((ed, i) => {
      if (vis[i]) return;
      const a = SP[ed.a],
        b = SP[ed.b];
      content.push(<line key={`he${ed.key}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="stroke-ink-faint" strokeWidth={1.3} strokeDasharray="5 4" />);
    });
    edges.forEach((ed, i) => {
      if (!vis[i]) return;
      const a = SP[ed.a],
        b = SP[ed.b];
      content.push(<line key={`ve${ed.key}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="stroke-ink" strokeWidth={1.8} strokeLinecap="round" />);
    });
    // 높이
    if (showH) {
      const top: V3 = kind === "prism" ? centroid3(solid.P.slice(n)) : solid.P[n];
      const bot: V3 = centroid3(solid.P.slice(0, n));
      const a = toS(top),
        b = toS(bot);
      content.push(
        <g key="height">
          <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="stroke-bad" strokeWidth={2.2} strokeDasharray="6 4" />
          <circle cx={a[0]} cy={a[1]} r={3} className="fill-bad" />
          <circle cx={b[0]} cy={b[1]} r={3} className="fill-bad" />
          <HaloText x={(a[0] + b[0]) / 2 + 10} y={(a[1] + b[1]) / 2} anchor="start" className="fill-bad">
            높이
          </HaloText>
        </g>,
      );
    }
    // 세기 표시
    if (effMode === "count" && target === "e") {
      edges.forEach((ed) => {
        const a = SP[ed.a],
          b = SP[ed.b];
        const on = mk.e.includes(ed.key);
        content.push(
          <g key={`te${ed.key}`} {...orbit.tap(`e:${ed.key}`, `모서리 ${ed.a + 1}-${ed.b + 1}`, on)} className="cursor-pointer">
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="mw-tap-ring stroke-brand opacity-0" strokeWidth={10} strokeLinecap="round" />
            {on && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="stroke-gold" strokeWidth={5} strokeLinecap="round" />}
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="transparent" strokeWidth={22} strokeLinecap="round" />
          </g>,
        );
      });
    }
    if (effMode === "count" || labels) {
      solid.P.forEach((_, i) => {
        const visible = solid.faces.some((f, k) => front[k] && f.v.includes(i));
        const q = SP[i];
        const on = effMode === "count" && target === "v" && mk.v.includes(i);
        const tapV = effMode === "count" && target === "v";
        content.push(
          <g key={`v${i}`} {...(tapV ? orbit.tap(`v:${i}`, `꼭짓점 ${i + 1}${visible ? "" : "(보이지 않는 쪽)"}`, on) : {})} className={tapV ? "cursor-pointer" : undefined}>
            {tapV && <circle cx={q[0]} cy={q[1]} r={20} fill="transparent" />}
            {tapV && <circle cx={q[0]} cy={q[1]} r={12} className="mw-tap-ring fill-none stroke-brand opacity-0" strokeWidth={3} />}
            {on ? (
              <circle cx={q[0]} cy={q[1]} r={7} className="fill-gold stroke-surface" strokeWidth={2} />
            ) : (
              <circle cx={q[0]} cy={q[1]} r={visible ? 4 : 3.5} className={visible ? "fill-ink" : "fill-surface stroke-ink-faint"} strokeWidth={1.3} />
            )}
          </g>,
        );
      });
    }
    // 이름표
    if (labels) {
      const fb = front.findIndex((fr, k) => fr && solid.faces[k].role === "base");
      const fsIdx = (() => {
        let best = -1,
          bd = -Infinity;
        solid.faces.forEach((f, k) => {
          if (f.role !== "side" || !front[k]) return;
          const d = dot3(plan.normals[k], vd);
          if (d > bd) {
            bd = d;
            best = k;
          }
        });
        return best;
      })();
      if (fb >= 0) {
        const c = centroid3(solid.faces[fb].v.map((i) => SP[i]));
        content.push(
          <HaloText key="lb" x={c[0]} y={c[1]} className="fill-strand-geometry">
            밑면
          </HaloText>,
        );
      }
      if (fsIdx >= 0) {
        const c = centroid3(solid.faces[fsIdx].v.map((i) => SP[i]));
        content.push(
          <HaloText key="ls" x={c[0]} y={c[1] + (kind === "pyramid" ? 12 : 0)} className="fill-strand-function">
            옆면
          </HaloText>,
        );
        // 그 옆면의 한 모서리와 꼭짓점
        const fv = solid.faces[fsIdx].v;
        const a = SP[fv[0]],
          b = SP[fv[1]];
        content.push(
          <HaloText key="le" x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 + 13} size={12} className="fill-ink-soft">
            모서리
          </HaloText>,
        );
      }
      // 맨 위 꼭짓점(화면에서 가장 위)
      let topI = 0;
      SP.forEach((q, i) => {
        if (q[1] < SP[topI][1]) topI = i;
      });
      const tq = SP[topI];
      content.push(
        <HaloText key="lv" x={tq[0]} y={tq[1] - 14} size={12} className="fill-ink-soft">
          {kind === "pyramid" ? "각뿔의 꼭짓점" : "꼭짓점"}
        </HaloText>,
      );
    }
  }

  const name = solidName(kind, n);
  const markedCount = effMode === "count" ? mk[target].length : 0;
  const done = effMode === "count" && markedCount === totals[target];
  const desc = `${name}. 밑면은 ${polygonName(n)}${kind === "prism" ? " 2개" : " 1개"}. ${effMode === "unfold" ? `${Math.round(unfoldT * 100)}% 펼침.` : ""}`;

  const modeLabel: Record<Mode, string> = { view: "보기", count: "세어 보기", unfold: "펼치기" };
  const hint =
    effMode === "count"
      ? `${TARGET_OBJ[target]} 눌러 표시해요. 다시 누르면 지워져요. 끌어 돌리면 뒤쪽도 보여요`
      : effMode === "unfold"
        ? "슬라이더로 펼쳐 보세요. 점선은 접히는 곳이에요"
        : "끌어서 이리저리 돌려 보세요";

  return (
    <WidgetFrame
      hint={hint}
      readout={
        <>
          <Readout tone="geometry" emphasis>
            {name}
          </Readout>
          <Readout label="밑면">{`${polygonName(n)} ${kind === "prism" ? "2개" : "1개"}`}</Readout>
          {effMode === "count" && (
            <Readout label={`표시한 ${TARGET_WORD[target]}`} tone={done ? "good" : "gold"} emphasis={done}>
              {`${markedCount}개${done ? " — 모두 찾았어요" : ""}`}
            </Readout>
          )}
          {effMode !== "count" && p.totals && (
            <>
              <Readout label="꼭짓점">{V}</Readout>
              <Readout label="모서리">{E}</Readout>
              <Readout label="면">{F}</Readout>
            </>
          )}
          {effMode === "unfold" && <Readout label="펼친 정도">{`${Math.round(unfoldT * 100)}%`}</Readout>}
        </>
      }
      controls={
        !lockAll && (
          <>
            {canKind && (
              <Segmented
                label="입체 종류"
                value={kind}
                onChange={(v) => setKind(v)}
                options={[
                  { value: "prism", label: "각기둥" },
                  { value: "pyramid", label: "각뿔" },
                ]}
              />
            )}
            {canN && <Stepper label="밑면 모양" value={n} onChange={setN} min={3} max={maxN} format={(v) => polygonName(v)} tone="geometry" />}
            {allowedModes.length > 1 && !isLocked(p.lock, "mode") && (
              <Segmented label="모드" value={effMode} onChange={setMode} options={allowedModes.map((m) => ({ value: m, label: modeLabel[m] }))} />
            )}
            {effMode === "count" && (
              <>
                <Segmented
                  label="세는 것"
                  value={target}
                  onChange={setTarget}
                  tone="gold"
                  options={[
                    { value: "v", label: "꼭짓점" },
                    { value: "e", label: "모서리" },
                    { value: "f", label: "면" },
                  ]}
                />
                <KitButton
                  variant="secondary"
                  onClick={() => setMarks({ key: solidKey, v: target === "v" ? [] : mk.v, e: target === "e" ? [] : mk.e, f: target === "f" ? [] : mk.f })}
                >
                  다시 세기
                </KitButton>
              </>
            )}
            {effMode === "view" && (
              <>
                <Toggle label="밑면·옆면 색칠" checked={color} onChange={setColor} tone="geometry" />
                <Toggle label="이름표" checked={labels} onChange={setLabels} />
                <Toggle label="높이" checked={showH} onChange={setShowH} tone="bad" />
              </>
            )}
            {effMode === "unfold" && (
              <>
                <Slider
                  label="펼치기"
                  value={Math.round(t * 100)}
                  onChange={(v) => setT(v / 100)}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  tone="geometry"
                  className="min-w-48 flex-1"
                />
                <Toggle label="밑면·옆면 색칠" checked={color} onChange={setColor} tone="geometry" />
              </>
            )}
            {effMode !== "unfold" && <RotateButtons rotate={orbit.rotate} />}
          </>
        )
      }
    >
      <div ref={wrapRef} className="w-full">
        <style href="mw-tap-ring" precedence="default">
          {TAP_RING_CSS}
        </style>
        <svg
          width="100%"
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          role={effMode === "count" ? "group" : "img"}
          aria-label={`${desc} 화살표 키로 돌릴 수 있어요.${effMode === "count" ? " Tab으로 하나씩 골라 Enter로 표시해요." : ""}`}
          tabIndex={0}
          className={`block select-none focus:outline-hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-brand rounded-xl ${orbit.dragging ? "cursor-grabbing" : "cursor-grab"}`}
          style={{ touchAction: "none" }}
          {...orbit.bind}
        >
          {content}
        </svg>
      </div>
    </WidgetFrame>
  );
}
