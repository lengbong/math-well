"use client";
/**
 * 쌓기나무 쌓기: 바닥 칸이나 쌓기나무의 면을 눌러 쌓고, 끌어서 돌려 보며
 * 위·앞·옆에서 본 모양, 층별로 나타낸 모양, 위에서 본 모양에 수를 쓴 것을 바로 확인한다.
 * 목표 모양(target)을 주면 내 모양이 맞는지 알려 주고, sketch를 주면 본 모양을 직접 그려 본다.
 *
 * 칸 좌표: heights[r][c] = r행 c열 자리에 쌓은 개수. r=0이 뒤쪽, 마지막 행이 앞쪽, c=0이 왼쪽.
 * 쌓기나무는 늘 바닥이나 다른 쌓기나무 위에 놓인다(공중에 뜨지 않는다).
 *
 * params
 * - rows, cols: 바닥 칸 수(기본 3×3), maxH: 가장 높은 층(기본 3)
 * - heights: 처음 모양
 * - lock: true면 쌓기·빼기 없이 돌려 보기만
 * - views: 함께 보여 줄 모양 ["top","front","side","layers","numbers"] (기본 ["top","front","side"])
 * - target: 목표 모양(heights 꼴), targetViews: 목표에서 보여 줄 모양(기본 ["top","front","side"])
 * - sketch: "top" | "front" | "side" | "layer1" | "layer2" | "layer3" — 그 모양을 직접 그려 보기
 * - colorByLayer: 층마다 다른 색(기본 false), layerFocus: 층 하나만 밝게 보는 버튼(기본 false)
 * - showCount: 개수 보이기(기본 true), pad: 위에서 본 칸 단추판(기본 true), padNumbers: 단추에 수 보이기(기본 true)
 *
 * onState: { heights, count, layerCounts, match: {top?,front?,side?,layers?,numbers?} | null, allMatch, sketchOk }
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, WidgetFrame, clamp, tone as toneOf, useReportState, withDefaults, type Tone } from "@/widgets/kit";
import {
  DEG,
  HaloText,
  RotateButtons,
  dot3,
  len3,
  makeScreen,
  ptsAttr,
  useMeasuredWidth,
  useOrbit,
  viewDir,
  type V3,
  type View3,
} from "@/widgets/PrismPyramidViewer";

export const meta: WidgetMeta = {
  title: "쌓기나무 쌓기",
  description: "쌓기나무를 쌓고 돌려 보며 위·앞·옆에서 본 모양과 층별 모양을 맞춰 봐요.",
  strand: "geometry",
  lab: true,
};

/* ═════════════════ 쌓기나무 공용 도구 ═════════════════ */

export type Heights = number[][];
type Grid = number[][];

export function normHeights(h: unknown, rows: number, cols: number, maxH: number): Heights {
  const src = Array.isArray(h) ? h : [];
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      const row = Array.isArray(src[r]) ? (src[r] as unknown[]) : [];
      const v = Number(row[c] ?? 0);
      return Number.isFinite(v) ? clamp(Math.round(v), 0, maxH) : 0;
    }),
  );
}
export const countOf = (h: Heights) => h.reduce((s, row) => s + row.reduce((a, b) => a + b, 0), 0);
const maxOf = (h: Heights) => Math.max(0, ...h.flat());

/** 위에서 본 모양(뒤가 위쪽 줄) */
export const topGrid = (h: Heights): Grid => h.map((row) => row.map((v) => (v > 0 ? 1 : 0)));
/** 앞에서 본 모양(위층이 위쪽 줄). 열마다 가장 높은 층 */
export function frontGrid(h: Heights, H: number): Grid {
  const cols = h[0]?.length ?? 0;
  const col = Array.from({ length: cols }, (_, c) => Math.max(0, ...h.map((row) => row[c])));
  return Array.from({ length: H }, (_, i) => col.map((v) => (v > H - 1 - i ? 1 : 0)));
}
/** 오른쪽 옆에서 본 모양: 왼쪽이 앞줄, 오른쪽이 뒷줄 */
export function sideGrid(h: Heights, H: number): Grid {
  const rows = h.length;
  const line = Array.from({ length: rows }, (_, j) => Math.max(0, ...h[rows - 1 - j]));
  return Array.from({ length: H }, (_, i) => line.map((v) => (v > H - 1 - i ? 1 : 0)));
}
export const layerGrid = (h: Heights, k: number): Grid => h.map((row) => row.map((v) => (v >= k ? 1 : 0)));

function bbox(g: Grid) {
  let r0 = Infinity,
    r1 = -1,
    c0 = Infinity,
    c1 = -1;
  g.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v) {
        r0 = Math.min(r0, r);
        r1 = Math.max(r1, r);
        c0 = Math.min(c0, c);
        c1 = Math.max(c1, c);
      }
    }),
  );
  return r1 < 0 ? null : { r0, r1, c0, c1 };
}
const cut = (g: Grid, b: { r0: number; r1: number; c0: number; c1: number } | null): Grid =>
  b ? g.slice(b.r0, b.r1 + 1).map((row) => row.slice(b.c0, b.c1 + 1)) : [];
/** 빈 가장자리를 잘라 낸 모양(자리가 옮겨져도 같은 모양이면 같다고 본다) */
export const trimGrid = (g: Grid) => cut(g, bbox(g));
export const sameGrid = (a: Grid, b: Grid) => JSON.stringify(trimGrid(a)) === JSON.stringify(trimGrid(b));
/** 층별 모양을 1층 기준으로 함께 잘라 비교 */
export function sameLayers(a: Heights, b: Heights) {
  const H = Math.max(maxOf(a), maxOf(b));
  const ba = bbox(topGrid(a)),
    bb = bbox(topGrid(b));
  for (let k = 1; k <= H; k++) if (JSON.stringify(cut(layerGrid(a, k), ba)) !== JSON.stringify(cut(layerGrid(b, k), bb))) return false;
  return true;
}
export const sameNumbers = (a: Heights, b: Heights) => JSON.stringify(cut(a, bbox(topGrid(a)))) === JSON.stringify(cut(b, bbox(topGrid(b))));

/* ── 3D 장면 ── */
const LAYER_TONES: Tone[] = ["number", "function", "geometry", "data", "algebra"];
const SHADE = { top: 0.3, z: 0.55, x: 0.8 };

export interface CubeSceneProps {
  heights: Heights;
  maxH: number;
  view: View3;
  W: number;
  H: number;
  colorByLayer?: boolean;
  /** 이 층(1부터)만 밝게 */
  focusLayer?: number | null;
  /** 기본 쌓기나무 색 */
  cubeTone?: Tone;
  /** 바닥 칸을 누를 수 있게 그린다 */
  floor?: boolean;
  /** 직육면체 상자 테두리(가로 cols × 세로 rows × 높이 maxH)를 그린다 */
  container?: boolean;
  /** 면을 누를 수 있게(data-tap) */
  tappable?: boolean;
  frontMark?: boolean;
  /** 장면 반지름 여유(1이 기본) */
  zoom?: number;
}

/**
 * 쌓기나무 장면 SVG 조각. 정사영에서 같은 크기 정육면체는 축마다 먼 쪽부터 그리면 겹침이 맞다.
 * data-tap: 바닥 "f:r:c", 윗면 "t:r:c", 옆면 "s:r:c:r2:c2"(r2,c2 = 그 면이 닿은 옆 칸)
 */
export function CubeScene({
  heights,
  maxH,
  view,
  W,
  H,
  colorByLayer,
  focusLayer,
  cubeTone = "number",
  floor = true,
  container,
  tappable,
  frontMark = true,
  zoom = 1,
}: CubeSceneProps) {
  const rows = heights.length,
    cols = heights[0]?.length ?? 0;
  const center: V3 = [cols / 2, maxH / 2, rows / 2];
  const R = 0.5 * len3([cols, maxH, rows]) + 0.25;
  const scale = (Math.min(W, H) / (2 * R)) * 1.04 * zoom;
  const S = makeScreen(view, center, scale, W, H);
  const vd = viewDir(view);
  const hAt = (r: number, c: number) => (r >= 0 && r < rows && c >= 0 && c < cols ? heights[r][c] : 0);
  const out: ReactNode[] = [];

  // 상자 테두리: 뒤쪽 모서리는 쌓기나무보다 먼저, 앞쪽은 나중에
  const boxEdges: { a: V3; b: V3; front: boolean }[] = [];
  if (container) {
    const L = [cols, maxH, rows];
    for (let ax = 0; ax < 3; ax++) {
      const o1 = (ax + 1) % 3,
        o2 = (ax + 2) % 3;
      for (const s1 of [0, 1])
        for (const s2 of [0, 1]) {
          const a: V3 = [0, 0, 0],
            b: V3 = [0, 0, 0];
          a[o1] = b[o1] = s1 * L[o1];
          a[o2] = b[o2] = s2 * L[o2];
          b[ax] = L[ax];
          const n1: V3 = [0, 0, 0],
            n2: V3 = [0, 0, 0];
          n1[o1] = s1 ? 1 : -1;
          n2[o2] = s2 ? 1 : -1;
          boxEdges.push({ a, b, front: dot3(n1, vd) > 0 || dot3(n2, vd) > 0 });
        }
    }
    boxEdges
      .filter((e) => !e.front)
      .forEach((e, i) => {
        const p = S(e.a),
          q = S(e.b);
        out.push(
          <line key={`bb${i}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} className="stroke-brand" strokeWidth={1.4} strokeDasharray="5 4" opacity={0.7} />,
        );
      });
  }

  // 바닥
  if (floor) {
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const pts = [S([c, 0, r]), S([c + 1, 0, r]), S([c + 1, 0, r + 1]), S([c, 0, r + 1])];
        out.push(
          <polygon
            key={`fl${r}-${c}`}
            points={ptsAttr(pts)}
            className={`fill-sunken stroke-line ${tappable ? "cursor-pointer" : ""}`}
            strokeWidth={1}
            data-tap={tappable ? `f:${r}:${c}` : undefined}
          />,
        );
      }
  }
  if (frontMark) {
    const a = S([cols / 2, 0, rows + 0.95]),
      b = S([cols / 2, 0, rows + 0.25]);
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const hx = (k: number) => b[0] - 7 * Math.cos(ang + k),
      hy = (k: number) => b[1] - 7 * Math.sin(ang + k);
    out.push(
      <g key="front" className="pointer-events-none">
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="stroke-brand" strokeWidth={2} />
        <polygon points={`${b[0]},${b[1]} ${hx(0.5)},${hy(0.5)} ${hx(-0.5)},${hy(-0.5)}`} className="fill-brand" />
        <HaloText x={a[0]} y={a[1] + 9} size={12} className="fill-brand">
          앞
        </HaloText>
      </g>,
    );
  }

  const order = (n: number, d: number) => {
    const a = Array.from({ length: n }, (_, i) => i);
    return d >= 0 ? a : a.reverse();
  };
  const xs = order(cols, vd[0]),
    ys = order(maxH, vd[1]),
    zs = order(rows, vd[2]);
  for (const c of xs)
    for (const r of zs)
      for (const l of ys) {
        if (l >= heights[r][c]) continue;
        const t = toneOf(colorByLayer ? LAYER_TONES[l % LAYER_TONES.length] : cubeTone);
        const ghost = focusLayer != null && focusLayer !== l + 1;
        const x0 = c,
          x1 = c + 1,
          y0 = l,
          y1 = l + 1,
          z0 = r,
          z1 = r + 1;
        const faces: { pts: V3[]; shade: number; tap: string }[] = [];
        if (vd[1] > 0 && l === heights[r][c] - 1)
          faces.push({
            pts: [
              [x0, y1, z0],
              [x1, y1, z0],
              [x1, y1, z1],
              [x0, y1, z1],
            ],
            shade: SHADE.top,
            tap: `t:${r}:${c}`,
          });
        if (vd[2] > 0 && hAt(r + 1, c) <= l)
          faces.push({
            pts: [
              [x0, y0, z1],
              [x1, y0, z1],
              [x1, y1, z1],
              [x0, y1, z1],
            ],
            shade: SHADE.z,
            tap: `s:${r}:${c}:${r + 1}:${c}`,
          });
        if (vd[2] < 0 && hAt(r - 1, c) <= l)
          faces.push({
            pts: [
              [x0, y0, z0],
              [x1, y0, z0],
              [x1, y1, z0],
              [x0, y1, z0],
            ],
            shade: SHADE.z,
            tap: `s:${r}:${c}:${r - 1}:${c}`,
          });
        if (vd[0] > 0 && hAt(r, c + 1) <= l)
          faces.push({
            pts: [
              [x1, y0, z0],
              [x1, y0, z1],
              [x1, y1, z1],
              [x1, y1, z0],
            ],
            shade: SHADE.x,
            tap: `s:${r}:${c}:${r}:${c + 1}`,
          });
        if (vd[0] < 0 && hAt(r, c - 1) <= l)
          faces.push({
            pts: [
              [x0, y0, z0],
              [x0, y0, z1],
              [x0, y1, z1],
              [x0, y1, z0],
            ],
            shade: SHADE.x,
            tap: `s:${r}:${c}:${r}:${c - 1}`,
          });
        out.push(
          <g key={`c${r}-${c}-${l}`} opacity={ghost ? 0.13 : 1}>
            {faces.map((f, i) => {
              const pts = ptsAttr(f.pts.map(S));
              return (
                <g key={i} data-tap={tappable ? f.tap : undefined} className={tappable ? "cursor-pointer" : undefined}>
                  {!ghost && <polygon points={pts} className="fill-surface" />}
                  <polygon points={pts} className={`${t.fill} stroke-ink`} fillOpacity={f.shade} strokeOpacity={0.6} strokeWidth={1.1} strokeLinejoin="round" />
                </g>
              );
            })}
          </g>,
        );
      }

  if (container)
    boxEdges
      .filter((e) => e.front)
      .forEach((e, i) => {
        const p = S(e.a),
          q = S(e.b);
        out.push(<line key={`bf${i}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} className="stroke-brand" strokeWidth={1.8} opacity={0.85} />);
      });
  return <>{out}</>;
}

/* ── 평면 모양(위·앞·옆·층·수) ── */
export function FlatView({
  grid,
  title,
  tone: tn = "number",
  numbers,
  ok,
  cell = 20,
  frame,
}: {
  grid: Grid;
  title: ReactNode;
  tone?: Tone;
  numbers?: boolean;
  ok?: boolean | null;
  cell?: number;
  frame?: [number, number];
}) {
  const t = toneOf(tn);
  const rows = Math.max(frame?.[0] ?? 0, grid.length),
    cols = Math.max(frame?.[1] ?? 0, grid[0]?.length ?? 0);
  const W = Math.max(cols, 1) * cell + 2,
    H = Math.max(rows, 1) * cell + 2;
  return (
    <figure className="flex flex-col items-center gap-1">
      <figcaption className="flex items-center gap-1 text-xs font-medium text-ink-soft">
        {title}
        {ok === true && <span className="text-good">✓</span>}
        {ok === false && <span className="text-ink-faint">✗</span>}
      </figcaption>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block" aria-hidden="true">
        {[0, 1].map((pass) =>
          Array.from({ length: rows }, (_, r) =>
            Array.from({ length: cols }, (_, c) => {
              const v = grid[r]?.[c] ?? 0;
              // 빈 칸(점선)을 먼저, 채운 칸을 나중에 그려 테두리가 덮이지 않게
              if ((pass === 0) !== !v) return null;
              return (
                <g key={`${pass}-${r}-${c}`}>
                  <rect
                    x={1 + c * cell}
                    y={1 + r * cell}
                    width={cell}
                    height={cell}
                    className={v ? `${t.fill} stroke-ink` : "fill-transparent stroke-line"}
                    fillOpacity={v ? (numbers ? 0.25 : 0.55) : 0}
                    strokeWidth={v ? 1.2 : 0.8}
                    strokeDasharray={v ? undefined : "2 2"}
                  />
                  {numbers && v > 0 && (
                    <text
                      x={1 + c * cell + cell / 2}
                      y={1 + r * cell + cell / 2}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="fill-ink"
                      style={{ fontSize: cell * 0.6, fontWeight: 700 }}
                    >
                      {v}
                    </text>
                  )}
                </g>
              );
            }),
          ),
        )}
      </svg>
    </figure>
  );
}

/* ── 그려 보기 판 ── */
function SketchPad({ grid, onToggle, label }: { grid: Grid; onToggle: (r: number, c: number) => void; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs font-medium text-ink-soft">{label}</span>
      <div role="group" aria-label={label} className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${grid[0]?.length ?? 1}, 2.75rem)` }}>
        {grid.map((row, r) =>
          row.map((v, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              aria-pressed={!!v}
              aria-label={`${r + 1}번째 줄 ${c + 1}번째 칸`}
              onClick={() => onToggle(r, c)}
              className={`size-11 rounded-md border outline-none transition-colors focus-visible:ring-4 focus-visible:ring-brand/30 ${v ? "border-ink bg-strand-data/60" : "border-dashed border-line bg-surface hover:bg-sunken"}`}
              style={{ touchAction: "manipulation" }}
            />
          )),
        )}
      </div>
    </div>
  );
}

/* ═════════════════ 위젯 ═════════════════ */

type ViewKind = "top" | "front" | "side" | "layers" | "numbers";
type SketchKind = "top" | "front" | "side" | "layer1" | "layer2" | "layer3";

export interface StackBlockState {
  heights: Heights;
  count: number;
  layerCounts: number[];
  match: Partial<Record<ViewKind, boolean>> | null;
  allMatch: boolean;
  sketchOk: boolean | null;
}

const VIEW_TITLE: Record<ViewKind, string> = {
  top: "위에서 본 모양",
  front: "앞에서 본 모양",
  side: "옆에서 본 모양",
  layers: "층별 모양",
  numbers: "위에서 본 모양에 수 쓰기",
};
const SKETCH_TITLE: Record<SketchKind, string> = {
  top: "위에서 본 모양",
  front: "앞에서 본 모양",
  side: "옆(오른쪽)에서 본 모양",
  layer1: "1층 모양",
  layer2: "2층 모양",
  layer3: "3층 모양",
};

function viewGrid(kind: Exclude<ViewKind, "layers" | "numbers">, h: Heights, H: number) {
  return kind === "top" ? topGrid(h) : kind === "front" ? frontGrid(h, H) : sideGrid(h, H);
}
function sketchTruth(kind: SketchKind, h: Heights, H: number): Grid {
  if (kind === "top" || kind === "front" || kind === "side") return viewGrid(kind, h, H);
  return layerGrid(h, Number(kind.slice(5)));
}

export default function StackBlockBuilder({ params, onState }: WidgetProps<Record<string, unknown>, StackBlockState>) {
  const p = withDefaults(params, {
    rows: 3,
    cols: 3,
    maxH: 3,
    heights: undefined as unknown,
    lock: false as boolean | string[],
    views: ["top", "front", "side"] as string[],
    target: undefined as unknown,
    targetViews: ["top", "front", "side"] as string[],
    sketch: undefined as unknown,
    colorByLayer: false,
    layerFocus: false,
    showCount: true,
    pad: true,
    padNumbers: true,
    yaw: -32,
    pitch: 30,
  });
  const rows = clamp(Math.round(p.rows), 1, 6),
    cols = clamp(Math.round(p.cols), 1, 6),
    maxH = clamp(Math.round(p.maxH), 1, 5);
  const locked = p.lock === true;
  const [heights, setHeights] = useState<Heights>(() => normHeights(p.heights, rows, cols, maxH));
  const [tool, setTool] = useState<"add" | "remove">("add");
  const [focus, setFocus] = useState<number>(0);
  const target = p.target !== undefined ? normHeights(p.target, rows, cols, maxH) : null;
  const tViews = p.targetViews.filter((v) => ["top", "front", "side", "layers", "numbers"].includes(v)) as ViewKind[];
  const views = p.views.filter((v) => ["top", "front", "side", "layers", "numbers"].includes(v)) as ViewKind[];
  const sketchKind = (typeof p.sketch === "string" && p.sketch in SKETCH_TITLE ? p.sketch : null) as SketchKind | null;
  const sketchDims: [number, number] = sketchKind === "front" ? [maxH, cols] : sketchKind === "side" ? [maxH, rows] : [rows, cols];
  const [sketch, setSketch] = useState<Grid>(() => Array.from({ length: sketchDims[0] }, () => Array(sketchDims[1]).fill(0)));

  const change = (r: number, c: number, d: number) => {
    if (locked || r < 0 || r >= rows || c < 0 || c >= cols) return;
    setHeights((h) => h.map((row, i) => (i !== r ? row : row.map((v, j) => (j !== c ? v : clamp(v + d, 0, maxH))))));
  };
  const onTap = (key: string) => {
    const [k, ...nums] = key.split(":");
    const [r, c, r2, c2] = nums.map(Number);
    if (tool === "remove") {
      if (k !== "f") change(r, c, -1);
      return;
    }
    if (k === "s") change(r2, c2, 1);
    else change(r, c, 1);
  };
  const orbit = useOrbit({ yaw: p.yaw * DEG, pitch: p.pitch * DEG }, { pitchMin: 8 * DEG, pitchMax: 88 * DEG, onTap, disabled: locked });

  const count = countOf(heights);
  const layerCounts = Array.from({ length: maxH }, (_, k) => countOf(layerGrid(heights, k + 1)));
  let match: Partial<Record<ViewKind, boolean>> | null = null;
  if (target) {
    match = {};
    for (const v of tViews) {
      if (v === "layers") match.layers = sameLayers(heights, target);
      else if (v === "numbers") match.numbers = sameNumbers(heights, target);
      else match[v] = sameGrid(viewGrid(v, heights, maxH), viewGrid(v, target, maxH));
    }
  }
  const allMatch = !!match && count > 0 && Object.values(match).every(Boolean);
  const sketchOk = sketchKind ? JSON.stringify(trimGrid(sketch)) === JSON.stringify(trimGrid(sketchTruth(sketchKind, heights, maxH))) && count > 0 : null;

  useReportState(onState, { heights, count, layerCounts, match, allMatch, sketchOk });

  const [wrapRef, W] = useMeasuredWidth<HTMLDivElement>();
  const H = Math.round(clamp(W * 0.62, 230, 360));

  /** trim: 목표처럼 자리와 상관없이 모양만 보여 줄 때 빈 가장자리를 잘라 낸다 */
  const flat = (kind: ViewKind, h: Heights, ok?: boolean | null, trim = false): ReactNode => {
    const key = `${trim ? "t" : "m"}-${kind}`;
    const tb = trim ? bbox(topGrid(h)) : null;
    if (kind === "layers")
      return (
        <div key={key} className="flex flex-wrap items-end justify-center gap-3">
          {Array.from({ length: Math.max(1, maxOf(h)) }, (_, k) => (
            <FlatView
              key={k}
              grid={trim ? cut(layerGrid(h, k + 1), tb) : layerGrid(h, k + 1)}
              title={`${k + 1}층`}
              tone={p.colorByLayer ? LAYER_TONES[k % LAYER_TONES.length] : "number"}
              ok={k === 0 ? ok : undefined}
            />
          ))}
        </div>
      );
    if (kind === "numbers") return <FlatView key={key} grid={trim ? cut(h, tb) : h} numbers title={VIEW_TITLE.numbers} ok={ok} />;
    const g = viewGrid(kind, h, maxH);
    return <FlatView key={key} grid={trim ? trimGrid(g) : g} title={VIEW_TITLE[kind]} ok={ok} />;
  };

  const editable = !locked;
  const desc = `쌓기나무 ${count}개. ` + (match ? (allMatch ? "목표와 같아요." : "목표와 아직 달라요.") : "");

  return (
    <WidgetFrame
      hint={editable ? (tool === "add" ? "바닥이나 쌓기나무 면을 누르면 쌓여요. 끌면 돌아가요" : "누른 자리의 맨 위 쌓기나무가 빠져요") : "끌어서 돌려 보세요"}
      readout={
        !p.showCount && !match && !sketchKind ? undefined : (
          <>
            {p.showCount && (
              <Readout label="쌓기나무" tone="number" emphasis>
                {`${count}개`}
              </Readout>
            )}
            {p.showCount && p.colorByLayer && layerCounts.map((n, k) => (n > 0 ? <Readout key={k} label={`${k + 1}층`}>{`${n}개`}</Readout> : null))}
            {match && (
              <Readout tone={allMatch ? "good" : "soft"} emphasis={allMatch}>
                {allMatch ? "목표 모양과 같아요" : `맞은 모양 ${Object.values(match).filter(Boolean).length}/${Object.keys(match).length}`}
              </Readout>
            )}
            {sketchKind && (
              <Readout tone={sketchOk ? "good" : "soft"} emphasis={!!sketchOk}>
                {sketchOk ? "그린 모양이 맞아요" : "아직 달라요"}
              </Readout>
            )}
          </>
        )
      }
      controls={
        <>
          {editable && (
            <>
              <Segmented
                label="도구"
                value={tool}
                onChange={setTool}
                tone="number"
                options={[
                  { value: "add", label: "쌓기" },
                  { value: "remove", label: "빼기" },
                ]}
              />
              <KitButton variant="secondary" onClick={() => setHeights(normHeights([], rows, cols, maxH))}>
                모두 치우기
              </KitButton>
            </>
          )}
          {p.layerFocus && (
            <Segmented
              label="층 골라 보기"
              value={focus}
              onChange={setFocus}
              options={[{ value: 0, label: "전체" }, ...Array.from({ length: maxH }, (_, k) => ({ value: k + 1, label: `${k + 1}층` }))]}
            />
          )}
          <RotateButtons rotate={orbit.rotate} />
        </>
      }
    >
      <div ref={wrapRef} className="w-full">
        <svg
          width="100%"
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`${desc} 화살표 키로 돌릴 수 있어요.`}
          tabIndex={0}
          className={`block select-none focus:outline-hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-brand ${orbit.dragging ? "cursor-grabbing" : "cursor-grab"}`}
          style={{ touchAction: "none" }}
          {...orbit.bind}
        >
          <CubeScene heights={heights} maxH={maxH} view={orbit.view} W={W} H={H} colorByLayer={p.colorByLayer} focusLayer={focus || null} tappable={editable} />
        </svg>
      </div>

      <div className="flex flex-wrap items-start justify-center gap-x-6 gap-y-4 px-1 pt-2 pb-2">
        {editable && p.pad && (
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-medium text-ink-soft">칸을 눌러 {tool === "add" ? "쌓기" : "빼기"} (아래가 앞)</span>
            <div role="group" aria-label="위에서 본 칸" className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${cols}, 2.75rem)` }}>
              {heights.map((row, r) =>
                row.map((v, c) => (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    aria-label={`뒤에서 ${r + 1}번째 줄, 왼쪽에서 ${c + 1}번째 칸: ${v}개`}
                    onClick={() => change(r, c, tool === "add" ? 1 : -1)}
                    className={`size-11 rounded-md border text-base font-semibold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-brand/30 ${
                      v ? "border-strand-number bg-strand-number-soft text-ink" : "border-line bg-surface text-ink-faint hover:bg-sunken"
                    }`}
                    style={{ touchAction: "manipulation" }}
                  >
                    {p.padNumbers ? v || "" : ""}
                  </button>
                )),
              )}
            </div>
          </div>
        )}
        {views.filter((v) => v !== sketchKind).map((v) => flat(v, heights))}
        {sketchKind && (
          <SketchPad
            grid={sketch}
            label={`${SKETCH_TITLE[sketchKind]}을 그려 보세요`}
            onToggle={(r, c) => setSketch((g) => g.map((row, i) => (i !== r ? row : row.map((v, j) => (j !== c ? v : v ? 0 : 1)))))}
          />
        )}
      </div>

      {target && (
        <div className="mx-1 mb-2 rounded-xl border border-dashed border-line bg-sunken/40 px-2 py-2">
          <p className="mb-1.5 text-center text-xs font-semibold text-ink-soft">목표</p>
          <div className="flex flex-wrap items-start justify-center gap-x-6 gap-y-3">{tViews.map((v) => flat(v, target, match?.[v] ?? null, true))}</div>
        </div>
      )}
    </WidgetFrame>
  );
}
