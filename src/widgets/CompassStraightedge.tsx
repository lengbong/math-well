"use client";
import { useState, type KeyboardEvent, type PointerEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  KitButton,
  Label,
  Readout,
  Segmented,
  Stage,
  WidgetFrame,
  dist,
  tone as toneOf,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "눈금 없는 자와 컴퍼스",
  description: "자로 선분을 긋고 컴퍼스로 원을 그려, 길이가 같은 선분·크기가 같은 각·삼각형·평행선을 직접 작도해요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - task: 무엇을 작도할지
 *     "free"(자유, 기본) | "segment"(선분 AB와 길이가 같은 선분 PQ) | "angle"(∠XOY와 크기가 같은 각)
 *     | "triangle-sss" | "triangle-sas" | "triangle-asa"(주어진 조각으로 삼각형) | "parallel"(점 P를 지나고 l에 평행한 직선)
 * - tools: 쓸 수 있는 도구. 기본 ["ruler", "compass", "transfer"]
 *
 * 조작: 도구를 고르고 점을 누른다. 이미 있는 점(주어진 점, 교점) 가까이 누르면 그 점에 붙고,
 *   선이나 원 위를 누르면 그 위에, 빈 곳을 누르면 그 자리에 새 점(임의의 점)이 생긴다.
 *   - 자: 두 점을 누르면 그 두 점을 잇는 선분
 *   - 컴퍼스: 바늘 꽂을 점(중심) → 연필 댈 점을 누르면 원. 그 벌림이 기억된다.
 *   - 벌림 옮기기: 처음 두 점으로 벌림을 재고(그리지 않음), 그다음부터 누르는 점마다 같은 벌림의 원
 *
 * onState: { task, done, segments, circles, points }  done = 작도가 완성되었는지(task가 free면 늘 false)
 */
type Tool = "ruler" | "compass" | "transfer";
type Task = "free" | "segment" | "angle" | "triangle-sss" | "triangle-sas" | "triangle-asa" | "parallel";
type Params = { task?: Task; tools?: Tool[] };
export type CompassStraightedgeState = { task: Task; done: boolean; segments: number; circles: number; points: number };

type Item = { type: "free"; p: Vec2 } | { type: "seg"; a: Vec2; b: Vec2 } | { type: "circle"; c: Vec2; r: number } | { type: "open"; r: number };
/** 주어진(움직이지 않는) 도형 */
type GSeg = { a: Vec2; b: Vec2; kind: "segment" | "ray" | "line"; tone?: "ink" | "soft" | "geometry"; label?: string; labelAt?: "start" | "mid" };
type GPoint = { p: Vec2; name: string };
type Scene = { points: GPoint[]; segs: GSeg[]; check: (ctx: Ctx) => boolean; goal: string };
type Ctx = { cands: Vec2[]; segs: { a: Vec2; b: Vec2 }[] };

const EPS = 1e-6;
const sub = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]];
const crs = (a: Vec2, b: Vec2) => a[0] * b[1] - a[1] * b[0];
const dt = (a: Vec2, b: Vec2) => a[0] * b[0] + a[1] * b[1];
const near = (a: Vec2, b: Vec2, e = EPS) => dist(a, b) < e;
const polar = (o: Vec2, deg: number, r: number): Vec2 => [o[0] + r * Math.cos((deg * Math.PI) / 180), o[1] + r * Math.sin((deg * Math.PI) / 180)];
const angAt = (v: Vec2, a: Vec2, b: Vec2) => {
  const u = sub(a, v), w = sub(b, v);
  return Math.atan2(Math.abs(crs(u, w)), dt(u, w));
};
/** 선분 s의 한 끝이 P이고 다른 끝 방향이 조건을 만족하는지 */
const fromP = (s: { a: Vec2; b: Vec2 }, P: Vec2): Vec2 | null => (near(s.a, P) ? s.b : near(s.b, P) ? s.a : null);
const hasSeg = (segs: { a: Vec2; b: Vec2 }[], p: Vec2, q: Vec2) => segs.some((s) => (near(s.a, p) && near(s.b, q)) || (near(s.a, q) && near(s.b, p)));

/* 삼각형 문제: BC = 4.2, CA = 3.2, AB = 2.8 */
const TA = 4.2, TB = 3.2, TC = 2.8;
const ANG_B = (Math.acos((TA * TA + TC * TC - TB * TB) / (2 * TA * TC)) * 180) / Math.PI;
const ANG_C = (Math.acos((TA * TA + TB * TB - TC * TC) / (2 * TA * TB)) * 180) / Math.PI;
const TRI_B: Vec2 = [-3.6, -2.9];
function triangleCheck({ cands, segs }: Ctx) {
  const Cs = cands.filter((c) => Math.abs(c[1] - TRI_B[1]) < EPS && c[0] > TRI_B[0] && Math.abs(dist(c, TRI_B) - TA) < EPS);
  for (const C of Cs)
    for (const A of cands) {
      if (Math.abs(dist(A, TRI_B) - TC) < EPS && Math.abs(dist(A, C) - TB) < EPS && hasSeg(segs, A, TRI_B) && hasSeg(segs, A, C)) return true;
    }
  return false;
}
const piece = (y: number, len: number, label: string, x0 = -5.3): GSeg => ({ a: [x0, y], b: [x0 + len, y], kind: "segment", tone: "geometry", label, labelAt: "start" });
const anglePiece = (v: Vec2, deg: number, label: string): GSeg[] => [
  { a: v, b: polar(v, 0, 2), kind: "segment", tone: "geometry" },
  { a: v, b: polar(v, deg, 2), kind: "segment", tone: "geometry", label },
];

function sceneOf(task: Task): Scene {
  switch (task) {
    case "segment": {
      const A: Vec2 = [-4.6, 2], B: Vec2 = [-1.3, 2.9], P: Vec2 = [-3.8, -1.5];
      return {
        points: [{ p: A, name: "A" }, { p: B, name: "B" }, { p: P, name: "P" }],
        segs: [{ a: A, b: B, kind: "segment", tone: "geometry" }, { a: P, b: [0, -1.5], kind: "ray" }],
        goal: "반직선 위에 PQ = AB인 점 Q 찍기",
        check: ({ cands }) => cands.some((q) => Math.abs(q[1] + 1.5) < EPS && q[0] > P[0] && Math.abs(dist(P, q) - dist(A, B)) < EPS),
      };
    }
    case "angle": {
      const O: Vec2 = [-5, 0.6], X = polar(O, 0, 3), Y = polar(O, 52, 3), P: Vec2 = [-0.6, -2.4];
      const target = angAt(O, X, Y);
      return {
        points: [{ p: O, name: "O" }, { p: X, name: "X" }, { p: Y, name: "Y" }, { p: P, name: "P" }],
        segs: [{ a: O, b: X, kind: "segment" }, { a: O, b: Y, kind: "segment" }, { a: P, b: [1, -2.4], kind: "ray" }],
        goal: "점 P를 꼭짓점으로 ∠XOY와 크기가 같은 각 만들기",
        check: ({ segs }) =>
          segs.some((s) => {
            const Z = fromP(s, P);
            return !!Z && Z[1] > P[1] && Math.abs(angAt(P, [P[0] + 1, P[1]], Z) - target) < 1e-6;
          }),
      };
    }
    case "parallel": {
      const L1: Vec2 = [-6, -2.6], L2: Vec2 = [6, -1.6], P: Vec2 = [0.4, 1.6];
      return {
        points: [{ p: P, name: "P" }],
        segs: [{ a: L1, b: L2, kind: "line", label: "l" }],
        goal: "점 P를 지나고 직선 l에 평행한 직선 긋기",
        check: ({ segs }) =>
          segs.some((s) => {
            const Z = fromP(s, P);
            return !!Z && dist(Z, P) > 0.5 && Math.abs(crs(sub(Z, P), sub(L2, L1))) / dist(Z, P) / dist(L1, L2) < 1e-6;
          }),
      };
    }
    case "triangle-sss":
    case "triangle-sas":
    case "triangle-asa": {
      const base: GSeg = { a: TRI_B, b: [5.8, TRI_B[1]], kind: "ray" };
      const pieces: GSeg[] =
        task === "triangle-sss"
          ? [piece(3.1, TA, "a"), piece(2.1, TB, "b"), piece(1.1, TC, "c")]
          : task === "triangle-sas"
            ? [piece(3.1, TA, "a"), piece(2.1, TC, "c"), ...anglePiece([1.4, 1], ANG_B, "∠B")]
            : [piece(3.1, TA, "a"), ...anglePiece([-5.3, 0.6], ANG_B, "∠B"), ...anglePiece([0.6, 0.6], ANG_C, "∠C")];
      const pts: GPoint[] = [{ p: TRI_B, name: "B" }];
      // 조각의 끝점도 컴퍼스로 잴 수 있게 점으로
      pieces.forEach((s) => pts.push({ p: s.a, name: "" }, { p: s.b, name: "" }));
      const goal =
        task === "triangle-sss"
          ? "세 변의 길이가 a, b, c인 삼각형 ABC"
          : task === "triangle-sas"
            ? "BC = a, AB = c, 끼인각이 ∠B인 삼각형 ABC"
            : "BC = a, 양 끝각이 ∠B, ∠C인 삼각형 ABC";
      return { points: pts, segs: [base, ...pieces], goal, check: triangleCheck };
    }
    default: {
      const A: Vec2 = [-2, -0.5], B: Vec2 = [1.5, 0.5];
      return { points: [{ p: A, name: "A" }, { p: B, name: "B" }], segs: [], goal: "", check: () => false };
    }
  }
}

/* ───────── 교점 ───────── */

type Shape = { kind: "segment" | "ray" | "line"; a: Vec2; b: Vec2 } | { kind: "circle"; c: Vec2; r: number };

function onLinear(s: Extract<Shape, { a: Vec2 }>, t: number) {
  if (s.kind === "segment") return t >= -EPS && t <= 1 + EPS;
  if (s.kind === "ray") return t >= -EPS;
  return true;
}
function intersect(s1: Shape, s2: Shape): Vec2[] {
  if (s1.kind !== "circle" && s2.kind !== "circle") {
    const d1 = sub(s1.b, s1.a), d2 = sub(s2.b, s2.a);
    const den = crs(d1, d2);
    if (Math.abs(den) < 1e-12) return [];
    const w = sub(s2.a, s1.a);
    const t = crs(w, d2) / den, u = crs(w, d1) / den;
    return onLinear(s1, t) && onLinear(s2, u) ? [[s1.a[0] + t * d1[0], s1.a[1] + t * d1[1]]] : [];
  }
  if (s1.kind === "circle" && s2.kind === "circle") {
    const d = dist(s1.c, s2.c);
    if (d < 1e-12 || d > s1.r + s2.r + EPS || d < Math.abs(s1.r - s2.r) - EPS) return [];
    const a = (s1.r * s1.r - s2.r * s2.r + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, s1.r * s1.r - a * a));
    const ex = sub(s2.c, s1.c).map((v) => v / d) as Vec2;
    const m: Vec2 = [s1.c[0] + a * ex[0], s1.c[1] + a * ex[1]];
    if (h < 1e-9) return [m];
    return [
      [m[0] - h * ex[1], m[1] + h * ex[0]],
      [m[0] + h * ex[1], m[1] - h * ex[0]],
    ];
  }
  const C = (s1.kind === "circle" ? s1 : s2) as Extract<Shape, { kind: "circle" }>;
  const L = (s1.kind === "circle" ? s2 : s1) as Extract<Shape, { a: Vec2 }>;
  const d = sub(L.b, L.a), f = sub(L.a, C.c);
  const A = dt(d, d), B = 2 * dt(f, d), Cc = dt(f, f) - C.r * C.r;
  const disc = B * B - 4 * A * Cc;
  if (disc < -1e-12) return [];
  const sq = Math.sqrt(Math.max(0, disc));
  const ts = sq < 1e-12 ? [-B / (2 * A)] : [(-B - sq) / (2 * A), (-B + sq) / (2 * A)];
  return ts.filter((t) => onLinear(L, t)).map((t) => [L.a[0] + t * d[0], L.a[1] + t * d[1]] as Vec2);
}

/** 점 p에서 도형 위 가장 가까운 점 */
function project(s: Shape, p: Vec2): Vec2 {
  if (s.kind === "circle") {
    const v = sub(p, s.c), L = Math.hypot(v[0], v[1]) || 1;
    return [s.c[0] + (v[0] / L) * s.r, s.c[1] + (v[1] / L) * s.r];
  }
  const d = sub(s.b, s.a);
  let t = dt(sub(p, s.a), d) / (dt(d, d) || 1);
  if (s.kind === "segment") t = Math.max(0, Math.min(1, t));
  if (s.kind === "ray") t = Math.max(0, t);
  return [s.a[0] + t * d[0], s.a[1] + t * d[1]];
}

const VIEW = { xMin: -6, xMax: 6, yMin: -3.6, yMax: 3.6 };
const inView = (p: Vec2) => p[0] >= VIEW.xMin - EPS && p[0] <= VIEW.xMax + EPS && p[1] >= VIEW.yMin - EPS && p[1] <= VIEW.yMax + EPS;

const TOOL_KO: Record<Tool, string> = { ruler: "자", compass: "컴퍼스", transfer: "벌림 옮기기" };

export default function CompassStraightedge({ params, onState }: WidgetProps<Params, CompassStraightedgeState>) {
  const p = withDefaults(params, { task: "free" as string, tools: ["ruler", "compass", "transfer"] as Tool[] });
  const task = (["free", "segment", "angle", "triangle-sss", "triangle-sas", "triangle-asa", "parallel"].includes(p.task) ? p.task : "free") as Task;
  const tools = p.tools.filter((t): t is Tool => t === "ruler" || t === "compass" || t === "transfer");
  const [scene] = useState(() => sceneOf(task));
  const [items, setItems] = useState<Item[]>([]);
  const [tool, setTool] = useState<Tool>(tools.includes("compass") ? "compass" : (tools[0] ?? "ruler"));
  const [pending, setPending] = useState<Vec2[]>([]);
  const [measuring, setMeasuring] = useState(false);

  const opening = [...items].reverse().find((it) => it.type === "circle" || it.type === "open") as Extract<Item, { r: number }> | undefined;
  const drawnSegs = items.filter((it): it is Extract<Item, { type: "seg" }> => it.type === "seg");
  const circles = items.filter((it): it is Extract<Item, { type: "circle" }> => it.type === "circle");
  const frees = items.filter((it): it is Extract<Item, { type: "free" }> => it.type === "free").map((it) => it.p);

  const shapes: Shape[] = [
    ...scene.segs.map((s) => ({ kind: s.kind, a: s.a, b: s.b }) as Shape),
    ...drawnSegs.map((s) => ({ kind: "segment", a: s.a, b: s.b }) as Shape),
    ...circles.map((c) => ({ kind: "circle", c: c.c, r: c.r }) as Shape),
  ];
  const inters: Vec2[] = [];
  for (let i = 0; i < shapes.length; i++)
    for (let j = i + 1; j < shapes.length; j++)
      for (const q of intersect(shapes[i], shapes[j])) if (inView(q) && !inters.some((x) => near(x, q, 1e-7))) inters.push(q);
  const named = scene.points.map((g) => g.p);
  const cands: Vec2[] = [];
  for (const q of [...named, ...frees, ...circles.map((c) => c.c), ...inters]) if (!cands.some((x) => near(x, q, 1e-7))) cands.push(q);

  const done = task !== "free" && scene.check({ cands, segs: drawnSegs });
  useReportState(onState, { task, done, segments: drawnSegs.length, circles: circles.length, points: frees.length });

  /** 눌린 자리(수학 좌표)를 실제로 쓸 점으로: 가까운 점 → 도형 위 → 빈 곳(새 점) */
  const resolve = (raw: Vec2, unit: number): { p: Vec2; isNew: boolean } => {
    // 주어진 점이 가까이(14px) 있으면 그 점이 먼저: 조각 끝점 옆에 교점이 붙어 있어도 헷갈리지 않게
    let best: Vec2 | null = null, bd = 14 / unit;
    for (const q of named) {
      const d = dist(q, raw);
      if (d < bd) {
        best = q;
        bd = d;
      }
    }
    if (best) return { p: best, isNew: false };
    bd = 20 / unit;
    for (const q of cands) {
      const d = dist(q, raw);
      if (d < bd) {
        best = q;
        bd = d;
      }
    }
    if (best) return { p: best, isNew: false };
    let ps: Vec2 | null = null, pd = 12 / unit;
    for (const s of shapes) {
      const q = project(s, raw);
      const d = dist(q, raw);
      if (d < pd) {
        ps = q;
        pd = d;
      }
    }
    return { p: ps ?? raw, isNew: true };
  };

  const pick = (q: Vec2, isNew: boolean) => {
    const add: Item[] = isNew ? [{ type: "free", p: q }] : [];
    if (tool === "ruler") {
      if (pending.length === 0) {
        setItems((it) => [...it, ...add]);
        setPending([q]);
      } else {
        const a = pending[0];
        setPending([]);
        if (near(a, q, 1e-9)) return setItems((it) => [...it, ...add]);
        setItems((it) => [...it, ...add, { type: "seg", a, b: q }]);
      }
    } else if (tool === "compass") {
      if (pending.length === 0) {
        setItems((it) => [...it, ...add]);
        setPending([q]);
      } else {
        const c = pending[0];
        setPending([]);
        const r = dist(c, q);
        setItems((it) => [...it, ...add, ...(r > 1e-6 ? [{ type: "circle", c, r } as Item] : [])]);
      }
    } else {
      if (measuring || !opening) {
        if (pending.length === 0) {
          setItems((it) => [...it, ...add]);
          setPending([q]);
        } else {
          const r = dist(pending[0], q);
          setPending([]);
          setMeasuring(false);
          setItems((it) => [...it, ...add, ...(r > 1e-6 ? [{ type: "open", r } as Item] : [])]);
        }
      } else setItems((it) => [...it, ...add, { type: "circle", c: q, r: opening.r }]);
    }
  };

  const undo = () => {
    if (pending.length) return setPending([]);
    setItems((it) => it.slice(0, -1));
  };

  const hint =
    tool === "ruler"
      ? pending.length
        ? "선분의 다른 끝점을 누르세요"
        : "선분을 그을 첫 점을 누르세요"
      : tool === "compass"
        ? pending.length
          ? "연필을 댈 점을 누르세요(원이 그 점을 지나요)"
          : "컴퍼스 바늘을 꽂을 점(중심)을 누르세요"
        : measuring || !opening
          ? pending.length
            ? "벌림의 다른 끝점을 누르세요"
            : "벌릴 길이의 한 끝점을 누르세요"
          : "같은 벌림으로 원을 그릴 중심을 누르세요";

  return (
    <WidgetFrame
      hint="점 가까이 누르면 그 점에 붙어요"
      readout={
        <>
          <Readout tone="brand">{hint}</Readout>
          {task !== "free" && (
            <Readout tone={done ? "good" : "soft"} emphasis={done}>
              {done ? `완성! ${scene.goal}` : `목표: ${scene.goal}`}
            </Readout>
          )}
          {tool === "transfer" && opening && !measuring && <Readout tone="gold">벌림을 기억하고 있어요</Readout>}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {tools.length > 1 && (
            <Segmented
              label="도구"
              value={tool}
              onChange={(t) => {
                setTool(t);
                setPending([]);
                setMeasuring(false);
              }}
              options={tools.map((t) => ({ value: t, label: TOOL_KO[t] }))}
            />
          )}
          <div className="flex flex-wrap gap-2">
            {tool === "transfer" && opening && (
              <KitButton onClick={() => (setMeasuring(true), setPending([]))} disabled={measuring}>
                벌림 다시 재기
              </KitButton>
            )}
            <KitButton variant="ghost" onClick={undo} disabled={!items.length && !pending.length}>
              되돌리기
            </KitButton>
            <KitButton variant="ghost" onClick={() => (setItems([]), setPending([]), setMeasuring(false))} disabled={!items.length && !pending.length}>
              모두 지우기
            </KitButton>
          </div>
        </div>
      }
    >
      <Board
        scene={scene}
        drawnSegs={drawnSegs}
        circles={circles}
        frees={frees}
        inters={inters}
        cands={cands}
        pending={pending}
        resolve={resolve}
        pick={pick}
        done={done}
        transferR={tool === "transfer" && opening && !measuring ? opening.r : null}
      />
    </WidgetFrame>
  );
}

function Board({
  scene,
  drawnSegs,
  circles,
  frees,
  inters,
  cands,
  pending,
  resolve,
  pick,
  done,
  transferR,
}: {
  scene: Scene;
  drawnSegs: { a: Vec2; b: Vec2 }[];
  circles: { c: Vec2; r: number }[];
  frees: Vec2[];
  inters: Vec2[];
  cands: Vec2[];
  pending: Vec2[];
  resolve: (raw: Vec2, unit: number) => { p: Vec2; isNew: boolean };
  pick: (q: Vec2, isNew: boolean) => void;
  done: boolean;
  transferR: number | null;
}) {
  return (
    <Stage {...VIEW} maxHeight={430} label={`작도판. ${scene.goal}`}>
      <BoardInner {...{ scene, drawnSegs, circles, frees, inters, cands, pending, resolve, pick, done, transferR }} />
    </Stage>
  );
}

function BoardInner({
  scene,
  drawnSegs,
  circles,
  frees,
  inters,
  cands,
  pending,
  resolve,
  pick,
  done,
  transferR,
}: {
  scene: Scene;
  drawnSegs: { a: Vec2; b: Vec2 }[];
  circles: { c: Vec2; r: number }[];
  frees: Vec2[];
  inters: Vec2[];
  cands: Vec2[];
  pending: Vec2[];
  resolve: (raw: Vec2, unit: number) => { p: Vec2; isNew: boolean };
  pick: (q: Vec2, isNew: boolean) => void;
  done: boolean;
  transferR: number | null;
}) {
  const s = useStage();
  const [hover, setHover] = useState<Vec2 | null>(null);
  const L = (a: Vec2, b: Vec2, kind: GSeg["kind"]) => {
    // 그림 영역으로 잘라 그린다
    const d = sub(b, a);
    let t0 = kind === "segment" || kind === "ray" ? 0 : -1e3, t1 = kind === "segment" ? 1 : 1e3;
    const clip = (pp: number, q: number) => {
      if (Math.abs(pp) < 1e-12) return q >= 0;
      const r = q / pp;
      if (pp < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
      return true;
    };
    const ok = clip(-d[0], a[0] - VIEW.xMin) && clip(d[0], VIEW.xMax - a[0]) && clip(-d[1], a[1] - VIEW.yMin) && clip(d[1], VIEW.yMax - a[1]);
    if (!ok || t1 < t0) return null;
    const p1 = s.toSvg([a[0] + t0 * d[0], a[1] + t0 * d[1]]), p2 = s.toSvg([a[0] + t1 * d[0], a[1] + t1 * d[1]]);
    return { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] };
  };
  const onDown = (e: PointerEvent<SVGRectElement>) => {
    const raw = s.clientToMath(e.clientX, e.clientY);
    const r = resolve(raw, s.unitX);
    pick(r.p, r.isNew);
  };
  const onMove = (e: PointerEvent<SVGRectElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = resolve(s.clientToMath(e.clientX, e.clientY), s.unitX);
    setHover(r.isNew ? null : r.p);
  };
  const key = (e: KeyboardEvent, q: Vec2) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(q, false);
    }
  };
  const named = new Map(scene.points.map((g) => [`${g.p[0]},${g.p[1]}`, g.name]));
  // 키보드로 아무 곳(직선 위의 임의의 점 등)이나 찍을 수 있게: 화살표로 옮기는 연필 끝 + Enter
  const [pen, setPen] = useState<Vec2>([0, 0]);
  const penAt = resolve(pen, s.unitX);
  const penKey = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    pick(penAt.p, penAt.isNew);
  };

  return (
    <g>
      <rect
        x={0}
        y={0}
        width={s.width}
        height={s.height}
        fill="transparent"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        style={{ cursor: "crosshair", touchAction: "manipulation" }}
      />
      <g pointerEvents="none">
        {circles.map((c, i) => {
          const [cx, cy] = s.toSvg(c.c);
          return <circle key={`c${i}`} cx={cx} cy={cy} r={c.r * s.unitX} className="stroke-strand-function" strokeWidth={1.5} fill="none" opacity={0.75} clipPath={`url(#${s.clipId})`} />;
        })}
        {scene.segs.map((g, i) => {
          const l = L(g.a, g.b, g.kind);
          if (!l) return null;
          const t = toneOf(g.tone ?? "ink");
          return <line key={`g${i}`} {...l} className={t.stroke} strokeWidth={g.tone === "geometry" ? 3 : 2.25} strokeLinecap="round" />;
        })}
        {drawnSegs.map((g, i) => {
          const l = L(g.a, g.b, "segment");
          return l ? <line key={`d${i}`} {...l} className={done ? "stroke-good" : "stroke-ink"} strokeWidth={2.5} strokeLinecap="round" /> : null;
        })}
        {transferR && hover && (() => {
          const [cx, cy] = s.toSvg(hover);
          return <circle cx={cx} cy={cy} r={transferR * s.unitX} className="stroke-gold" strokeDasharray="4 4" strokeWidth={1.5} fill="none" />;
        })()}
        {inters.map((q, i) => {
          const [x, y] = s.toSvg(q);
          return <circle key={`i${i}`} cx={x} cy={y} r={3} className="fill-strand-function" />;
        })}
        {frees.map((q, i) => {
          const [x, y] = s.toSvg(q);
          return <circle key={`f${i}`} cx={x} cy={y} r={3.5} className="fill-ink-soft" />;
        })}
      </g>
      {scene.segs.map((g, i) =>
        g.label ? (
          g.labelAt === "start" ? (
            <Label key={`gl${i}`} x={g.a[0]} y={g.a[1]} place="w" gap={10} tone="geometry" weight="bold">{g.label}</Label>
          ) : (
            <Label key={`gl${i}`} x={(g.a[0] + g.b[0]) / 2} y={(g.a[1] + g.b[1]) / 2} place="n" tone={g.tone === "geometry" ? "geometry" : "ink"} weight="bold">{g.label}</Label>
          )
        ) : null,
      )}
      {/* 누를 수 있는 점들(키보드: Tab → Enter) */}
      {cands.map((q, i) => {
        const [x, y] = s.toSvg(q);
        const name = named.get(`${q[0]},${q[1]}`);
        const isPending = pending.some((pp) => near(pp, q, 1e-7));
        const isHover = hover && near(hover, q, 1e-7);
        return (
          <g
            key={`p${i}`}
            role="button"
            tabIndex={0}
            aria-label={name ? `점 ${name}` : name === "" ? `주어진 조각의 끝점 ${i + 1}` : `점 ${i + 1}`}
            onPointerDown={(e) => {
              // 점끼리 가까이 붙어 있으면 잡는 원이 겹친다: 실제로 누른 자리로 가장 알맞은 점을 다시 고른다
              const r = resolve(s.clientToMath(e.clientX, e.clientY), s.unitX);
              pick(r.p, r.isNew);
            }}
            onKeyDown={(e) => key(e, q)}
            className="cursor-pointer outline-none [&:focus-visible>.ring]:opacity-100"
            style={{ touchAction: "manipulation", outline: "none" }}
          >
            <circle cx={x} cy={y} r={16} fill="transparent" />
            <circle cx={x} cy={y} r={11} className="ring stroke-brand opacity-0" strokeWidth={2} fill="none" />
            {(isPending || isHover) && <circle cx={x} cy={y} r={9} className={isPending ? "fill-gold" : "fill-brand"} opacity={0.3} />}
            {name !== undefined && <circle cx={x} cy={y} r={4.5} className="fill-ink stroke-surface" strokeWidth={1.5} />}
          </g>
        );
      })}
      {scene.points.map((g) =>
        g.name ? (
          <Label key={g.name} x={g.p[0]} y={g.p[1]} place="sw" weight="bold">
            {g.name}
          </Label>
        ) : null,
      )}
      {/* 마우스로는 잡히지 않고(pointer-events 없음), Tab으로 들어왔을 때만 보인다 */}
      <g onKeyDown={penKey} className="pointer-events-none [&:not(:focus-within)]:opacity-0">
        <DragPoint
          x={pen[0]}
          y={pen[1]}
          onChange={setPen}
          label="연필 끝: 화살표로 옮기고 Enter로 그 자리를 찍어요(Shift는 크게)"
          keyStep={0.1}
          bubble={() => (penAt.isNew ? "Enter: 새 점" : "Enter: 이 점")}
          valueText={(q) => `x ${Math.round(q[0] * 10) / 10}, y ${Math.round(q[1] * 10) / 10}${penAt.isNew ? "" : ", 점 위"}`}
          tone="brand"
          radius={5}
        />
      </g>
    </g>
  );
}
