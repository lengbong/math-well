/**
 * 개념 지도 배치(순수 함수). DOM을 재지 않고 숫자만으로 위치를 정한다.
 *
 * 우물 비유: 위가 초6(우물 입구), 아래로 내려갈수록 고3(깊은 곳). 지도 전체가 우물의 단면이다 —
 * 왼쪽 돌벽(학년 이름) · 오른쪽 돌벽(wall) · 맨 아래 우물 바닥의 물(foot).
 * 세로 줄(레인) = 갈래 5개, 가로 띠(밴드 = 지층) = 학년 7개.
 * 한 칸(학년×갈래)에 개념이 많으면 레인 폭에 맞춰 여러 열로 흘려 놓고, 띠 높이는 가장 붐비는 칸에 맞춘다.
 */
import type { Concept, GradeId, StrandId } from "@/content/types";

export interface NodeBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Band {
  grade: GradeId;
  y: number;
  h: number;
}
export interface Lane {
  strand: StrandId;
  x: number;
  w: number;
}
export interface MapLayout {
  width: number;
  height: number;
  gutter: number;
  header: number;
  /** 오른쪽 돌벽 폭 */
  wall: number;
  /** 맨 아래 우물 바닥(물) 높이 */
  foot: number;
  nodes: Map<string, NodeBox>;
  bands: Band[];
  lanes: Lane[];
}

export const NODE_H = 44;
const GAP_X = 6;
const GAP_Y = 8;
const BAND_PAD_Y = 14;
const LANE_PAD_X = 8;
const MIN_NODE_W = 108;
// 우물 바닥의 고인 물. 맨 아래까지 내렸을 때 구석의 "내 자리로" 단추가 마지막 줄 칩을 가리지 않을 만큼 깊게
const FOOT_H = 48;

export const gutterOf = (compact: boolean) => (compact ? 40 : 64);
export const wallOf = (compact: boolean) => (compact ? 8 : 12);
export const minMapWidth = (lanes: number, compact: boolean) =>
  gutterOf(compact) + wallOf(compact) + lanes * (MIN_NODE_W + 2 * LANE_PAD_X);

export function layoutMap(
  concepts: Concept[],
  grades: GradeId[],
  strands: StrandId[],
  width: number,
  compact: boolean,
): MapLayout {
  const gutter = gutterOf(compact);
  const wall = wallOf(compact);
  const header = 36;
  const W = Math.max(width, minMapWidth(strands.length, compact));
  const laneW = (W - gutter - wall) / Math.max(1, strands.length);
  const lanes: Lane[] = strands.map((s, i) => ({ strand: s, x: gutter + i * laneW, w: laneW }));
  const inner = laneW - 2 * LANE_PAD_X;
  const cols = Math.max(1, Math.floor((inner + GAP_X) / (MIN_NODE_W + GAP_X)));
  const nodeW = (inner - GAP_X * (cols - 1)) / cols;

  const order = new Map(concepts.map((c, i) => [c.id, i]));
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const nodes = new Map<string, NodeBox>();
  const bands: Band[] = [];
  let y = header;

  for (const g of grades) {
    const cells = strands.map((s) => concepts.filter((c) => c.grade === g && c.strand === s));
    const rows = Math.max(1, ...cells.map((list) => Math.ceil(list.length / cols)));
    const h = 2 * BAND_PAD_Y + rows * NODE_H + (rows - 1) * GAP_Y;

    cells.forEach((list, li) => {
      const lane = lanes[li];
      const inCell = new Set(list.map((c) => c.id));
      // 같은 칸 안에서의 깊이(칸 안 선수 개념이 먼저 오도록)
      const depth = new Map<string, number>();
      const depthOf = (id: string, guard = 0): number => {
        if (depth.has(id)) return depth.get(id)!;
        if (guard > 50) return 0;
        const ps = (byId.get(id)?.prereqs ?? []).filter((p) => inCell.has(p));
        const d = ps.length ? 1 + Math.max(...ps.map((p) => depthOf(p, guard + 1))) : 0;
        depth.set(id, d);
        return d;
      };
      // 위쪽에 이미 놓인 선수 개념들의 평균 x(선이 덜 꼬이도록)
      const bary = (c: Concept) => {
        const xs = c.prereqs.map((p) => nodes.get(p)).filter((n): n is NodeBox => !!n).map((n) => n.x + n.w / 2);
        return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : lane.x + lane.w / 2;
      };
      const sorted = [...list].sort(
        (a, b) => depthOf(a.id) - depthOf(b.id) || bary(a) - bary(b) || order.get(a.id)! - order.get(b.id)!,
      );
      // 마지막 줄이 덜 찼으면 가운데로 모은다
      const n = sorted.length;
      sorted.forEach((c, i) => {
        const r = Math.floor(i / cols);
        const k = i % cols;
        const inRow = Math.min(cols, n - r * cols);
        const rowW = inRow * nodeW + (inRow - 1) * GAP_X;
        const x0 = lane.x + LANE_PAD_X + (inner - rowW) / 2;
        nodes.set(c.id, {
          id: c.id,
          x: x0 + k * (nodeW + GAP_X),
          y: y + BAND_PAD_Y + r * (NODE_H + GAP_Y),
          w: nodeW,
          h: NODE_H,
        });
      });
    });
    bands.push({ grade: g, y, h });
    y += h;
  }

  return { width: W, height: y + FOOT_H, gutter, header, wall, foot: FOOT_H, nodes, bands, lanes };
}

/** 선수(p) → 다음(c) 연결선. 아래로 내려가면 세로 곡선, 같은 높이면 옆으로 잇는다. */
export function edgePath(p: NodeBox, c: NodeBox): string {
  if (c.y >= p.y + p.h - 1) {
    const x1 = p.x + p.w / 2;
    const y1 = p.y + p.h;
    const x2 = c.x + c.w / 2;
    const y2 = c.y;
    // 같은 열에서 사이에 다른 노드를 건너뛰는 선은 노드를 뚫지 않도록 옆으로 돌아간다
    if (Math.abs(x1 - x2) < 2 && y2 - y1 > NODE_H) {
      const sx = p.x + p.w;
      const sy1 = p.y + p.h / 2;
      const sy2 = c.y + c.h / 2;
      const bulge = Math.min(LANE_PAD_X + 2 + (y2 - y1) * 0.02, 14);
      return `M${sx} ${sy1}C${sx + bulge * 2} ${sy1} ${sx + bulge * 2} ${sy2} ${sx} ${sy2}`;
    }
    const dy = Math.max(16, (y2 - y1) * 0.5);
    return `M${x1} ${y1}C${x1} ${y1 + dy} ${x2} ${y2 - dy} ${x2} ${y2}`;
  }
  const right = c.x >= p.x + p.w;
  const x1 = right ? p.x + p.w : p.x;
  const x2 = right ? c.x : c.x + c.w;
  const y1 = p.y + p.h / 2;
  const y2 = c.y + c.h / 2;
  const dx = Math.max(10, Math.abs(x2 - x1) * 0.5) * (right ? 1 : -1);
  return `M${x1} ${y1}C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`;
}
