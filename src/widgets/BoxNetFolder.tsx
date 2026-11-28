"use client";
/**
 * 상자 전개도 접기: 직육면체(또는 정육면체) 전개도를 접었다 폈다 하며
 * 면·모서리가 어떻게 이어지는지 본다.
 *
 * - 왼쪽(모바일은 위) = 펼친 전개도(2D). 면을 누르면 고르고(cuboid), 칸을 누르면 붙였다 뗀다(build).
 * - 오른쪽(모바일은 아래) = 등축에 가까운 평행 투영으로 그린 입체. 좌우로 끌면 돌아간다.
 * - "접기" 슬라이더 0 → 1: 모든 경첩이 0° → 90°로 함께 접힌다.
 *
 * 접기 계산: 전개도를 z=0 평면에 놓고, 각 면을 부모 면과 맞닿은 모서리(경첩) 둘레로 위(+z)로 돌린다.
 * 가장 깊은 경첩부터 바깥 경첩 순서로 돌리면(모든 경첩이 펼친 자리 기준) 겹친 접기가 바르게 된다.
 * 다 접은 뒤 면의 중심이 모두 다르면 상자가 닫힌 것이다.
 */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Readout,
  Segmented,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  fmtNum,
  isLocked,
  tone,
  useReducedMotion,
  useReportState,
  useStage,
  withDefaults,
  type Tone,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "상자 전개도 접기",
  description: "직육면체 전개도를 접었다 폈다 하며 마주 보는 면과 만나는 모서리를 찾고, 정육면체 전개도를 직접 만들어 봐요.",
  strand: "geometry",
  lab: true,
};

/* ───────── 타입 ───────── */

type Layout = "cross" | "side" | "stair";
type Cell = [number, number];

export interface BoxNetFolderParams {
  /** cuboid = 직육면체 전개도 보기, build = 정육면체 전개도 만들기(칸 붙이기). 기본 cuboid */
  mode?: "cuboid" | "build";
  /** 가로·세로·높이(cm). 기본 4, 3, 2 */
  a?: number;
  b?: number;
  c?: number;
  /** 직육면체 전개도 모양. 기본 cross */
  layout?: Layout;
  /** 고를 수 있는 전개도 모양(둘 이상이면 고르기 버튼이 보임). 기본 [layout] */
  layouts?: Layout[];
  /** build 모드 처음 칸들 [열, 행] (5×5 격자, 행은 위에서부터) */
  cells?: Cell[];
  /** 처음 접힌 정도 0~1. 기본 0 */
  fold?: number;
  /** 마주 보는 면을 같은 색으로. 기본 true */
  colorOpposite?: boolean;
  /** 별표로 표시할 면 id(cuboid: 0 아랫면 1 앞면 2 뒷면 3 왼쪽 4 오른쪽 5 윗면) */
  mark?: number;
  /** 만나는 모서리 보기 토글을 처음부터 켤지. 기본 false */
  edges?: boolean;
  /** 길이 표시. 기본 true */
  showDims?: boolean;
  /** 전개도에 면 이름(아랫면, 앞면…) 쓰기. 기본 true */
  names?: boolean;
  /** 잠금: "dims"(크기 슬라이더 숨김), "fold", "layout", "cells" */
  lock?: boolean | string[];
}

export interface BoxNetFolderState {
  mode: "cuboid" | "build";
  a: number;
  b: number;
  c: number;
  layout: Layout;
  fold: number;
  /** build 모드 칸들(정렬됨) */
  cells: Cell[];
  faceCount: number;
  /** 다 접으면 상자가 되는지 */
  valid: boolean;
  /** 다 접혀서 닫혔는지(valid && fold = 1) */
  closed: boolean;
  /** 고른 면 id(없으면 null) */
  selected: number | null;
  /** 고른 면과 마주 보는 면 id */
  opposite: number | null;
  mark: number | null;
  /** build: 한 줄에 4칸 이상 이어진 줄이 있는지 */
  hasFourInRow: boolean;
}

type V3 = [number, number, number];
interface Face {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  parent: number;
  name: string;
}

const CUBOID_NAMES = ["아랫면", "앞면", "뒷면", "왼쪽 면", "오른쪽 면", "윗면"];
const GRID = 5;

/* ───────── 전개도 만들기 ───────── */

function cuboidFaces(layout: Layout, a: number, b: number, c: number): Face[] {
  const f = (id: number, x: number, y: number, w: number, h: number, parent: number): Face => ({ id, x, y, w, h, parent, name: CUBOID_NAMES[id] });
  const base = f(0, 0, 0, a, b, -1);
  const front = f(1, 0, -c, a, c, 0);
  const back = f(2, 0, b, a, c, 0);
  if (layout === "side")
    return [base, front, back, f(3, -c, 0, c, b, 0), f(4, a, 0, c, b, 0), f(5, a + c, 0, a, b, 4)];
  if (layout === "stair")
    return [base, front, back, f(3, -b, -c, b, c, 1), f(4, a, b, b, c, 2), f(5, 0, b + c, a, b, 2)];
  return [base, front, back, f(3, -c, 0, c, b, 0), f(4, a, 0, c, b, 0), f(5, 0, b + c, a, b, 2)];
}

const key = (c: Cell) => `${c[0]},${c[1]}`;

/** 칸들로 정육면체 전개도 면 목록(BFS 나무). 이어지지 않은 칸은 parent=-2 */
function buildFaces(cells: Cell[]): Face[] {
  if (!cells.length) return [];
  const idx = new Map(cells.map((c, i) => [key(c), i]));
  const nb = (c: Cell): number[] =>
    ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const)
      .map(([dx, dy]) => idx.get(key([c[0] + dx, c[1] + dy])))
      .filter((v): v is number => v !== undefined);
  // 이웃이 가장 많은 칸을 뿌리로(밑면이 가운데쯤 오게)
  let root = 0;
  cells.forEach((c, i) => {
    if (nb(c).length > nb(cells[root]).length) root = i;
  });
  const parent = new Array<number>(cells.length).fill(-2);
  parent[root] = -1;
  const q = [root];
  while (q.length) {
    const i = q.shift()!;
    for (const j of nb(cells[i])) if (parent[j] === -2) {
      parent[j] = i;
      q.push(j);
    }
  }
  // 넷 좌표: x = 열, y = 위로(행은 위에서부터이므로 뒤집는다)
  return cells.map((c, i) => ({ id: i, x: c[0], y: GRID - 1 - c[1], w: 1, h: 1, parent: parent[i], name: `${i + 1}번 면` }));
}

/* ───────── 접기 ───────── */

interface Hinge {
  h: V3;
  axis: V3;
}

function hingeOf(f: Face, p: Face): Hinge | null {
  const E = 1e-6;
  // 바깥 방향 n(자식이 있는 쪽)에서 축 = n × z = (ny, −nx, 0) — 이 축으로 돌리면 자식이 위(+z)로 올라온다
  if (Math.abs(f.y + f.h - p.y) < E) return { h: [0, p.y, 0], axis: [-1, 0, 0] };
  if (Math.abs(f.y - (p.y + p.h)) < E) return { h: [0, f.y, 0], axis: [1, 0, 0] };
  if (Math.abs(f.x + f.w - p.x) < E) return { h: [p.x, 0, 0], axis: [0, 1, 0] };
  if (Math.abs(f.x - (p.x + p.w)) < E) return { h: [f.x, 0, 0], axis: [0, -1, 0] };
  return null;
}

function rotate(p: V3, { h, axis: a }: Hinge, th: number): V3 {
  const v: V3 = [p[0] - h[0], p[1] - h[1], p[2] - h[2]];
  const c = Math.cos(th), s = Math.sin(th);
  const cr: V3 = [a[1] * v[2] - a[2] * v[1], a[2] * v[0] - a[0] * v[2], a[0] * v[1] - a[1] * v[0]];
  const d = a[0] * v[0] + a[1] * v[1] + a[2] * v[2];
  return [0, 1, 2].map((k) => h[k] + v[k] * c + cr[k] * s + a[k] * d * (1 - c)) as V3;
}

const corners = (f: Face): V3[] => [
  [f.x, f.y, 0],
  [f.x + f.w, f.y, 0],
  [f.x + f.w, f.y + f.h, 0],
  [f.x, f.y + f.h, 0],
];

/** 각 면의 접힌 네 꼭짓점 */
function foldAll(faces: Face[], t: number): V3[][] {
  const th = (t * Math.PI) / 2;
  const byId = new Map(faces.map((f) => [f.id, f]));
  return faces.map((f) => {
    const chain: Hinge[] = [];
    let cur = f;
    while (cur.parent >= 0) {
      const p = byId.get(cur.parent)!;
      const hg = hingeOf(cur, p);
      if (hg) chain.push(hg);
      cur = p;
    }
    return corners(f).map((pt) => chain.reduce((q, hg) => rotate(q, hg, th), pt));
  });
}

const r3 = (v: number) => Math.round(v * 1000) / 1000 + 0; // +0: −0 없애기
const vkey = (p: V3) => p.map(r3).join(",");
const centerOf = (ps: V3[]): V3 => [0, 1, 2].map((k) => ps.reduce((s, p) => s + p[k], 0) / ps.length) as V3;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

interface Analysis {
  valid: boolean;
  /** 겹치는 면 id */
  clash: Set<number>;
  opposite: Map<number, number>;
  /** 만나는 모서리 짝: 면 id, 모서리 번호(0 아래,1 오른쪽,2 위,3 왼쪽), 짝 번호 */
  edgePairs: { face: number; edge: number; pair: number }[];
  /** 마주 보는 면 묶음 번호(0,1,2) */
  group: Map<number, number>;
}

function analyse(faces: Face[], need6: boolean): Analysis {
  const res: Analysis = { valid: false, clash: new Set(), opposite: new Map(), edgePairs: [], group: new Map() };
  if (!faces.length) return res;
  const connected = faces.every((f) => f.parent !== -2);
  const full = foldAll(faces, 1);
  const centers = full.map(centerOf);
  const seen = new Map<string, number>();
  centers.forEach((c, i) => {
    const k = vkey(c);
    if (seen.has(k)) {
      res.clash.add(faces[i].id);
      res.clash.add(faces[seen.get(k)!].id);
    } else seen.set(k, i);
  });
  res.valid = connected && res.clash.size === 0 && (!need6 || faces.length === 6);
  // 마주 보는 면: 접은 법선이 나란하고 중심이 다른 면
  const normals = full.map((ps) => norm(cross(sub(ps[1], ps[0]), sub(ps[3], ps[0]))));
  let g = 0;
  faces.forEach((f, i) => {
    faces.forEach((o, j) => {
      if (i >= j) return;
      const d = Math.abs(normals[i][0] * normals[j][0] + normals[i][1] * normals[j][1] + normals[i][2] * normals[j][2]);
      if (d > 0.999 && vkey(centers[i]) !== vkey(centers[j])) {
        res.opposite.set(f.id, o.id);
        res.opposite.set(o.id, f.id);
        if (!res.group.has(f.id)) {
          res.group.set(f.id, g);
          res.group.set(o.id, g);
          g++;
        }
      }
    });
  });
  if (!res.valid) return res;
  // 경첩이 아닌 모서리끼리, 다 접었을 때 겹치는 것을 짝짓는다
  const byId = new Map(faces.map((f) => [f.id, f]));
  const isHinge = (f: Face, e: number) =>
    faces.some((o) => {
      if (o.parent !== f.id && f.parent !== o.id) return false;
      const ch = o.parent === f.id ? o : f;
      const pa = byId.get(ch.parent)!;
      const hg = hingeOf(ch, pa);
      if (!hg) return false;
      // f의 모서리 e가 그 경첩 위에 있는지
      const P = corners(f);
      const A = P[e], B = P[(e + 1) % 4];
      return hg.axis[0] !== 0 ? Math.abs(A[1] - hg.h[1]) < 1e-6 && Math.abs(B[1] - hg.h[1]) < 1e-6 : Math.abs(A[0] - hg.h[0]) < 1e-6 && Math.abs(B[0] - hg.h[0]) < 1e-6;
    });
  const groups = new Map<string, { face: number; edge: number }[]>();
  faces.forEach((f, i) => {
    for (let e = 0; e < 4; e++) {
      if (isHinge(f, e)) continue;
      const A = vkey(full[i][e]), B = vkey(full[i][(e + 1) % 4]);
      const k = A < B ? `${A}|${B}` : `${B}|${A}`;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k)!.push({ face: f.id, edge: e });
    }
  });
  let n = 0;
  for (const list of groups.values()) {
    if (list.length !== 2) continue;
    for (const it of list) res.edgePairs.push({ ...it, pair: n });
    n++;
  }
  return res;
}

function fourInRow(cells: Cell[]): boolean {
  const s = new Set(cells.map(key));
  return cells.some(([x, y]) =>
    [0, 1, 2, 3].every((k) => s.has(key([x + k, y]))) || [0, 1, 2, 3].every((k) => s.has(key([x, y + k]))),
  );
}

/* ───────── 투영 ───────── */

/** 평행 투영: 위에서 비스듬히 본다. yaw = z축 둘레 회전, elev = 올려 본 각(라디안). 깊이가 클수록 멀다. */
function projector(yaw: number, elev: number) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), ce = Math.cos(elev), se = Math.sin(elev);
  return (p: V3): [number, number, number] => {
    const x1 = p[0] * cy - p[1] * sy;
    const y1 = p[0] * sy + p[1] * cy;
    return [x1, p[2] * ce + y1 * se, y1 * ce - p[2] * se];
  };
}

/* ───────── 색 ───────── */

const GROUP_TONES: Tone[] = ["geometry", "function", "number"];
const PAIR_TONES: Tone[] = ["function", "number", "data", "algebra", "gold", "brand", "bad"];

/* ───────── 위젯 ───────── */

const DEFAULT_CELLS: Cell[] = [
  [1, 1],
  [2, 1],
  [3, 1],
  [1, 2],
  [2, 2],
  [3, 2],
];

export default function BoxNetFolder({ params, onState }: WidgetProps<BoxNetFolderParams, BoxNetFolderState>) {
  const p = withDefaults(params as Record<string, unknown> | undefined, {
    mode: "cuboid" as string,
    a: 4,
    b: 3,
    c: 2,
    layout: "cross" as string,
    layouts: undefined as Layout[] | undefined,
    cells: undefined as Cell[] | undefined,
    fold: 0,
    colorOpposite: true,
    mark: undefined as number | undefined,
    edges: false,
    showDims: true,
    names: true,
    lock: false as boolean | string[],
  });
  const mode: "cuboid" | "build" = p.mode === "build" ? "build" : "cuboid";
  const layoutList: Layout[] = (p.layouts ?? [p.layout as Layout]).filter((l): l is Layout => l === "cross" || l === "side" || l === "stair");
  const [layout, setLayout] = useState<Layout>(layoutList.includes(p.layout as Layout) ? (p.layout as Layout) : (layoutList[0] ?? "cross"));
  const [a, setA] = useState(p.a);
  const [b, setB] = useState(p.b);
  const [c, setC] = useState(p.c);
  const [cells, setCells] = useState<Cell[]>(() =>
    (Array.isArray(p.cells) ? p.cells : DEFAULT_CELLS).filter((q) => Array.isArray(q) && q[0] >= 0 && q[0] < GRID && q[1] >= 0 && q[1] < GRID),
  );
  const [fold, setFold] = useState(Math.min(1, Math.max(0, p.fold)));
  const [selected, setSelected] = useState<number | null>(null);
  const [showEdges, setShowEdges] = useState(p.edges);
  const [yaw, setYaw] = useState(-0.6);
  const reduced = useReducedMotion();
  const tween = useRef(0);

  const faces = useMemo(() => (mode === "build" ? buildFaces(cells) : cuboidFaces(layout, a, b, c)), [mode, cells, layout, a, b, c]);
  const an = useMemo(() => analyse(faces, mode === "build"), [faces, mode]);
  const folded = useMemo(() => foldAll(faces, fold), [faces, fold]);
  const mark = p.mark ?? null;

  const sortedCells = useMemo(() => [...cells].sort((u, v) => u[1] - v[1] || u[0] - v[0]), [cells]);
  const hasFour = mode === "build" && fourInRow(cells);
  const closed = an.valid && fold >= 0.999;
  const opposite = selected != null && an.opposite.has(selected) ? an.opposite.get(selected)! : null;

  useReportState(onState, {
    mode,
    a,
    b,
    c,
    layout,
    fold: Math.round(fold * 1000) / 1000,
    cells: mode === "build" ? sortedCells : [],
    faceCount: faces.length,
    valid: an.valid,
    closed,
    selected,
    opposite,
    mark,
    hasFourInRow: hasFour,
  } satisfies BoxNetFolderState);

  useEffect(() => () => cancelAnimationFrame(tween.current), []);
  const animateTo = (target: number) => {
    cancelAnimationFrame(tween.current);
    if (reduced) return setFold(target);
    const from = fold;
    const t0 = performance.now();
    const dur = 1100 * Math.abs(target - from) + 1;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      setFold(from + (target - from) * e);
      if (k < 1) tween.current = requestAnimationFrame(tick);
    };
    tween.current = requestAnimationFrame(tick);
  };
  const setFoldUser = (v: number) => {
    cancelAnimationFrame(tween.current);
    setFold(v);
  };

  const toggleCell = (cell: Cell) => {
    if (isLocked(p.lock, "cells")) return;
    setSelected(null);
    setCells((cs) => (cs.some((q) => key(q) === key(cell)) ? cs.filter((q) => key(q) !== key(cell)) : cs.length >= 6 ? cs : [...cs, cell]));
  };

  // 상태 문구
  let status: { text: string; t: Tone };
  if (mode === "build") {
    if (cells.length < 6) status = { text: `면이 ${cells.length}개예요. 6개가 필요해요`, t: "soft" };
    else if (faces.some((f) => f.parent === -2)) status = { text: "떨어진 칸이 있어요", t: "bad" };
    else if (!an.valid) status = { text: fold > 0.6 ? "면이 겹쳐요 — 상자가 되지 않아요" : "접어 보면 알 수 있어요", t: fold > 0.6 ? "bad" : "soft" };
    else status = { text: closed ? "상자가 닫혔어요!" : "접어 보면 알 수 있어요", t: closed ? "good" : "soft" };
  } else status = { text: closed ? "직육면체가 되었어요" : fold < 0.001 ? "펼친 전개도" : "접는 중", t: closed ? "good" : "soft" };

  const faceTone = (id: number): Tone => {
    if (an.clash.has(id) && fold > 0.6) return "bad";
    if (p.colorOpposite && an.valid && an.group.has(id)) return GROUP_TONES[an.group.get(id)!];
    return "geometry";
  };

  const lockFold = isLocked(p.lock, "fold");
  const lockDims = isLocked(p.lock, "dims") || mode === "build";
  const net2d = (
    <NetView
      faces={faces}
      mode={mode}
      cells={cells}
      fold={fold}
      selected={selected}
      opposite={opposite}
      mark={mark}
      faceTone={faceTone}
      edgePairs={showEdges && an.valid ? an.edgePairs : []}
      dims={p.showDims && mode === "cuboid" ? { a, b, c } : null}
      names={p.names}
      onFace={(id) => setSelected((s) => (s === id ? null : id))}
      onCell={toggleCell}
      cellsLocked={isLocked(p.lock, "cells")}
    />
  );

  return (
    <WidgetFrame
      hint={mode === "build" ? "칸을 눌러 면을 붙이거나 떼고, 접어 보세요" : "면을 눌러 고르고, 접어 보세요. 입체는 좌우로 끌면 돌아가요"}
      readout={
        <>
          <Readout tone={status.t} emphasis={status.t !== "soft"}>
            {status.text}
          </Readout>
          {selected != null && faces.find((f) => f.id === selected) && (
            <Readout label="고른 면">{faces.find((f) => f.id === selected)!.name}</Readout>
          )}
          {selected != null && opposite != null && an.valid && fold > 0.95 && (
            <Readout label="마주 보는 면" tone="brand">
              {faces.find((f) => f.id === opposite)?.name}
            </Readout>
          )}
          {mode === "cuboid" && p.showDims && (
            <Readout label="가로·세로·높이">
              {fmtNum(a)} cm, {fmtNum(b)} cm, {fmtNum(c)} cm
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!lockFold && (
            <div className="flex w-full flex-wrap items-end gap-3">
              <Slider label="접기" value={fold} onChange={setFoldUser} min={0} max={1} step={0.01} format={(v) => `${Math.round(v * 90)}°`} tone="geometry" />
              <KitButton onClick={() => animateTo(fold > 0.5 ? 0 : 1)}>{fold > 0.5 ? "펼치기" : "끝까지 접기"}</KitButton>
            </div>
          )}
          {!lockDims && (
            <div className="grid w-full gap-x-6 gap-y-1 sm:grid-cols-3">
              <Slider label="가로" value={a} onChange={setA} min={1} max={6} step={0.5} unit="cm" />
              <Slider label="세로" value={b} onChange={setB} min={1} max={6} step={0.5} unit="cm" />
              <Slider label="높이" value={c} onChange={setC} min={1} max={6} step={0.5} unit="cm" />
            </div>
          )}
          {mode === "cuboid" && layoutList.length > 1 && !isLocked(p.lock, "layout") && (
            <Segmented
              label="전개도 모양"
              value={layout}
              onChange={(v) => {
                setLayout(v);
                setSelected(null);
              }}
              tone="geometry"
              options={layoutList.map((l, i) => ({ value: l, label: `전개도 ${"가나다"[i]}` }))}
            />
          )}
          {mode === "build" && !isLocked(p.lock, "cells") && (
            <KitButton variant="ghost" onClick={() => (setCells([]), setSelected(null), setFoldUser(0))}>
              모두 지우기
            </KitButton>
          )}
          <Toggle label="만나는 모서리" checked={showEdges} onChange={setShowEdges} tone="function" />
        </>
      }
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <p className="px-1 text-xs text-ink-faint">전개도</p>
          {net2d}
        </div>
        <div>
          <p className="px-1 text-xs text-ink-faint">입체</p>
          <SolidView
            faces={faces}
            folded={folded}
            fold={fold}
            yaw={yaw}
            setYaw={setYaw}
            selected={selected}
            opposite={an.valid && fold > 0.95 ? opposite : null}
            mark={mark}
            faceTone={faceTone}
            onFace={(id) => setSelected((s) => (s === id ? null : id))}
            span={mode === "build" ? { flat: GRID * 1.15, box: 1 } : { flat: Math.hypot(a + 2 * c + (layout === "side" ? a : 0), 2 * b + 2 * c), box: Math.hypot(a, b, c) }}
          />
        </div>
      </div>
    </WidgetFrame>
  );
}

/* ───────── 2D 전개도 ───────── */

function NetView({
  faces,
  mode,
  cells,
  fold,
  selected,
  opposite,
  mark,
  faceTone,
  edgePairs,
  dims,
  onFace,
  onCell,
  cellsLocked,
  names,
}: {
  faces: Face[];
  mode: "cuboid" | "build";
  cells: Cell[];
  fold: number;
  selected: number | null;
  opposite: number | null;
  mark: number | null;
  faceTone: (id: number) => Tone;
  edgePairs: { face: number; edge: number; pair: number }[];
  dims: { a: number; b: number; c: number } | null;
  onFace: (id: number) => void;
  onCell: (c: Cell) => void;
  cellsLocked: boolean;
  names: boolean;
}) {
  let x0: number, x1: number, y0: number, y1: number;
  if (mode === "build") {
    x0 = 0;
    x1 = GRID;
    y0 = 0;
    y1 = GRID;
  } else {
    x0 = Math.min(...faces.map((f) => f.x));
    x1 = Math.max(...faces.map((f) => f.x + f.w));
    y0 = Math.min(...faces.map((f) => f.y));
    y1 = Math.max(...faces.map((f) => f.y + f.h));
  }
  const m = mode === "build" ? 0.1 : 0.9;
  return (
    <Stage xMin={x0 - m} xMax={x1 + (mode === "build" ? m : 1.5)} yMin={y0 - m} yMax={y1 + m} maxHeight={330} padding={6} label="펼친 전개도">
      <NetDrawing {...{ faces, mode, cells, fold, selected, opposite, mark, faceTone, edgePairs, dims, onFace, onCell, cellsLocked, names }} />
    </Stage>
  );
}

function NetDrawing({
  faces,
  mode,
  cells,
  fold,
  selected,
  opposite,
  mark,
  faceTone,
  edgePairs,
  dims,
  onFace,
  onCell,
  cellsLocked,
  names,
}: Parameters<typeof NetView>[0]) {
  const showName = mode === "cuboid" && names;
  const s = useStage();
  const on = new Set(cells.map(key));
  const canEdit = mode === "build" && fold < 0.001 && !cellsLocked;
  const pressKey = (fn: () => void) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fn();
    }
  };
  const rectOf = (f: { x: number; y: number; w: number; h: number }) => ({
    x: s.sx(f.x),
    y: s.sy(f.y + f.h),
    width: f.w * s.unitX,
    height: f.h * s.unitY,
  });

  return (
    <g>
      {/* build: 빈 격자 칸 */}
      {mode === "build" &&
        Array.from({ length: GRID * GRID }, (_, i) => {
          const cell: Cell = [i % GRID, Math.floor(i / GRID)];
          if (on.has(key(cell))) return null;
          const r = rectOf({ x: cell[0], y: GRID - 1 - cell[1], w: 1, h: 1 });
          return (
            <rect
              key={key(cell)}
              {...r}
              rx={3}
              className={`fill-sunken stroke-line ${canEdit ? "cursor-pointer hover:fill-strand-geometry-soft" : ""}`}
              strokeWidth={1}
              strokeDasharray="3 3"
              role={canEdit ? "button" : undefined}
              tabIndex={canEdit ? 0 : undefined}
              aria-label={canEdit ? `${cell[1] + 1}행 ${cell[0] + 1}열 칸 붙이기` : undefined}
              onClick={canEdit ? () => onCell(cell) : undefined}
              onKeyDown={canEdit ? pressKey(() => onCell(cell)) : undefined}
            />
          );
        })}
      {faces.map((f) => {
        const r = rectOf(f);
        const t = tone(faceTone(f.id));
        const isSel = selected === f.id;
        const isOpp = opposite === f.id && fold > 0.95;
        const cell: Cell = [f.x, GRID - 1 - f.y];
        const act = mode === "build" ? (canEdit ? () => onCell(cell) : undefined) : () => onFace(f.id);
        return (
          <g key={f.id}>
            <rect
              {...r}
              className={`${t.fillSoft} ${isSel ? "stroke-brand" : "stroke-ink-soft"} ${act ? "cursor-pointer" : ""}`}
              strokeWidth={isSel ? 3 : 1.5}
              role={act ? "button" : undefined}
              tabIndex={act ? 0 : undefined}
              aria-pressed={mode === "cuboid" ? isSel : undefined}
              aria-label={mode === "build" ? `${cell[1] + 1}행 ${cell[0] + 1}열 칸 떼기` : f.name}
              onClick={act}
              onKeyDown={act ? pressKey(act) : undefined}
            />
            {isOpp && <rect {...r} className="fill-none stroke-brand" strokeWidth={3} strokeDasharray="6 4" pointerEvents="none" />}
            {((showName && (edgePairs.length === 0 || r.width >= 16 * f.name.length + 24)) || mark === f.id) && (
              <text
                x={r.x + r.width / 2}
                y={r.y + r.height / 2 + 4}
                textAnchor="middle"
                className={`${t.fill} pointer-events-none`}
                fontSize={Math.max(9, Math.min(13, (r.width - 6) / ((showName ? f.name.length : 1) + (mark === f.id ? 1 : 0))))}
                fontWeight={600}
              >
                {mark === f.id ? "★" : ""}
                {showName ? f.name : ""}
              </text>
            )}
          </g>
        );
      })}
      {/* 만나는 모서리 */}
      {edgePairs.map(({ face, edge, pair }) => {
        const f = faces.find((q) => q.id === face)!;
        const P = corners(f).map((q) => s.toSvg([q[0], q[1]]));
        const A = P[edge], B = P[(edge + 1) % 4];
        const t = tone(PAIR_TONES[pair % PAIR_TONES.length]);
        const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
        const cx = s.sx(f.x + f.w / 2), cy = s.sy(f.y + f.h / 2);
        const L = Math.hypot(cx - mx, cy - my) || 1;
        return (
          <g key={`${face}-${edge}`} pointerEvents="none">
            <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} className={t.stroke} strokeWidth={4.5} strokeLinecap="round" />
            <text x={mx + ((cx - mx) / L) * 11} y={my + ((cy - my) / L) * 11 + 4} textAnchor="middle" className={t.fill} fontSize={11} fontWeight={700}>
              {pair + 1}
            </text>
          </g>
        );
      })}
      {/* 길이 */}
      {dims && <DimLabels faces={faces} dims={dims} />}
    </g>
  );
}

function DimLabels({ faces, dims }: { faces: Face[]; dims: { a: number; b: number; c: number } }) {
  const s = useStage();
  const front = faces.find((f) => f.id === 1)!;
  // 세로(b) 길이: 오른쪽이 비어 있는 세로 모서리 가운데 길이가 b인 것(가장 오른쪽)
  const E = 1e-6;
  const free = faces
    .filter((f) => Math.abs(f.h - dims.b) < E && !faces.some((o) => Math.abs(o.x - (f.x + f.w)) < E && o.y < f.y + f.h - E && o.y + o.h > f.y + E))
    .sort((u, v) => v.x + v.w - (u.x + u.w))[0];
  const txt = (x: number, y: number, t: string, anchor: "start" | "middle" | "end" = "middle") => (
    <text x={x} y={y} textAnchor={anchor} className="fill-ink-soft stroke-surface" strokeWidth={3} paintOrder="stroke" fontSize={12} pointerEvents="none">
      {t}
    </text>
  );
  return (
    <g>
      {txt(s.sx(front.x + front.w / 2), s.sy(front.y) + 15, `${fmtNum(dims.a)} cm`)}
      {txt(s.sx(front.x + front.w) + 4, s.sy(front.y + front.h / 2) + 4, `${fmtNum(dims.c)} cm`, "start")}
      {free && txt(s.sx(free.x + free.w) + 4, s.sy(free.y + free.h / 2) + 4, `${fmtNum(dims.b)} cm`, "start")}
    </g>
  );
}

/* ───────── 3D 입체 ───────── */

function SolidView(props: {
  faces: Face[];
  folded: V3[][];
  fold: number;
  yaw: number;
  setYaw: (v: number) => void;
  selected: number | null;
  opposite: number | null;
  mark: number | null;
  faceTone: (id: number) => Tone;
  onFace: (id: number) => void;
  span: { flat: number; box: number };
}) {
  const R0 = props.span.flat * 0.55;
  const R1 = props.span.box * 0.75;
  const R = R0 + (R1 - R0) * Math.min(1, props.fold * 1.25);
  return (
    <Stage xMin={-R} xMax={R} yMin={-R * 0.8} yMax={R * 0.8} maxHeight={330} padding={6} label="접히는 입체">
      <SolidDrawing {...props} />
    </Stage>
  );
}

function SolidDrawing({ faces, folded, fold, yaw, setYaw, selected, opposite, mark, faceTone, onFace }: Parameters<typeof SolidView>[0]) {
  const s = useStage();
  const drag = useRef<{ id: number; x: number; yaw: number; moved: boolean; face: number | null } | null>(null);
  const elev = ((62 - 30 * fold) * Math.PI) / 180;
  const proj = projector(yaw, elev);
  // 가운데 맞추기: 지금 모양의 상자 중심
  const all = folded.flat();
  const mid: V3 = all.length
    ? ([0, 1, 2].map((k) => (Math.min(...all.map((q) => q[k])) + Math.max(...all.map((q) => q[k]))) / 2) as V3)
    : [0, 0, 0];
  const polys = faces
    .map((f, i) => {
      const pts = folded[i].map((q) => proj(sub(q, mid)));
      const depth = pts.reduce((acc, q) => acc + q[2], 0) / 4;
      // 화면에서 도는 방향 = 어느 쪽 면이 보이는지(펼친 전개도의 윗면 = 상자 안쪽)
      const area = pts.reduce((acc, q, k) => {
        const n = pts[(k + 1) % 4];
        return acc + (q[0] * n[1] - n[0] * q[1]);
      }, 0);
      return { f, pts, depth, inside: area > 0 };
    })
    .sort((u, v) => v.depth - u.depth);

  const onDown = (e: RPointerEvent<SVGGElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const fa = (e.target as Element).getAttribute("data-face");
    drag.current = { id: e.pointerId, x: e.clientX, yaw, moved: false, face: fa == null ? null : Number(fa) };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* 무시 */
    }
  };
  const onMove = (e: RPointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) d.moved = true;
    if (d.moved) setYaw(d.yaw - dx * 0.012);
  };
  const onUp = (e: RPointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved && d.face != null) onFace(d.face);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") setYaw(yaw + 0.2);
    else if (e.key === "ArrowRight") setYaw(yaw - 0.2);
    else return;
    e.preventDefault();
  };

  return (
    <g
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={() => (drag.current = null)}
      tabIndex={0}
      role="slider"
      aria-label="입체 돌려 보기(왼쪽·오른쪽 화살표)"
      aria-valuenow={Math.round((yaw * 180) / Math.PI)}
      aria-valuetext={`${Math.round((((-yaw * 180) / Math.PI) % 360 + 360) % 360)}도 돌림`}
      onKeyDown={onKey}
      className="cursor-grab outline-none focus-visible:[&>rect:first-child]:stroke-brand"
      style={{ touchAction: "pan-y" }}
    >
      <rect x={0} y={0} width={s.width} height={s.height} fill="transparent" className="stroke-transparent" strokeWidth={2} rx={8} />
      {/* 바닥 그림자 */}
      {polys.map(({ f, pts, inside }) => {
        const t = tone(faceTone(f.id));
        const sel = selected === f.id;
        const opp = opposite === f.id;
        const d = pts.map((q, k) => `${k ? "L" : "M"}${s.sx(q[0])} ${s.sy(q[1])}`).join("") + "Z";
        const c = pts.reduce((acc, q) => [acc[0] + q[0] / 4, acc[1] + q[1] / 4], [0, 0]);
        return (
          <g key={f.id}>
            <path
              d={d}
              data-face={f.id}
              className={`${inside ? t.fillSoft : t.fill} ${sel ? "stroke-brand" : "stroke-ink"}`}
              fillOpacity={inside ? 0.92 : 0.5}
              strokeWidth={sel || opp ? 3 : 1.25}
              strokeDasharray={opp ? "6 4" : undefined}
              strokeLinejoin="round"
            />
            {mark === f.id && (
              <text x={s.sx(c[0])} y={s.sy(c[1]) + 5} textAnchor="middle" className={`${t.fill} pointer-events-none`} fontSize={15} fontWeight={700}>
                ★
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
