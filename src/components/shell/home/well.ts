/**
 * 홈 우물 그림의 모델(순수 함수): 그림 좌표(viewBox 360×340)와, 기록으로 정하는 "얼마나 깊이 팠는지".
 *
 * 위가 초6, 아래로 한 층 내려갈 때마다 한 학년(층 = 학년, 7층).
 * 깊이 = 익힌 개념이 있는 가장 깊은 학년 k에서, 그 학년을 익힌 만큼 더 내려간다.
 *   depth = k + 0.5 + 0.5 × (k학년에서 익힌 수 / k학년 개념 수)      (고3을 다 익히면 7 = 바닥)
 * 아이 학년보다 얕게는 그리지 않는다(아래 학년은 아는 것으로 본다 — recommend와 같은 생각).
 * 개념을 하나 더 익혀서 얕아지는 일은 없다(단조 증가).
 *
 * 지금 파는 층만 크게 그리고 나머지 층은 얇게 그린다. 한 해 동안 파 내려가는 만큼이 눈에 보이고,
 * 그 학년의 보석(익힌 개념)도 넉넉히 보인다.
 */
import { GRADES, STRANDS, gradeIndex } from "@/content/curriculum";
import type { Concept, GradeId, StrandId } from "@/content/types";
import type { ConceptProgress } from "@/lib/progress/store";

export const WELL_VIEW = { w: 360, h: 340 } as const;
/** 땅 위(지붕·파고) / 땅속(지층 7개) / 바닥 */
export const GROUND_Y = 74;
/** 층 높이의 평균(땅속 전체 = LAYERS × LAYER_H) */
export const LAYER_H = 36;
export const LAYERS = GRADES.length;
export const BOTTOM_Y = GROUND_Y + LAYERS * LAYER_H;
/** 지금 파는 층의 높이(나머지 층은 남은 높이를 똑같이 나눈다) */
export const FOCUS_H = 92;
/** 우물 몸통: 돌벽 바깥 → 안쪽 */
export const SHAFT = { outerL: 147, innerL: 156, innerR: 234, outerR: 243 } as const;
export const SHAFT_MID = (SHAFT.innerL + SHAFT.innerR) / 2;
/** 학년 이름을 적는 자리(오른쪽 끝 x) */
export const LABEL_X = 27;
/** 파고가 서는 자리(땅 위, 우물 왼쪽) */
export const PAGO_X = 62;
/** 보석이 박히는 땅(우물 왼쪽·오른쪽) */
const FIELDS = [
  { x0: 36, x1: 139 },
  { x0: 251, x1: 354 },
] as const;

export type GemState = "mastered" | "learning" | "none";

export interface WellGem {
  id: string;
  strand: StrandId;
  state: GemState;
  x: number;
  y: number;
  /** 지금 파는 층의 보석(조금 크게 그린다) */
  focus: boolean;
}

export interface WellModel {
  /** 판 깊이(층 단위, 0 = 땅, LAYERS = 바닥) */
  depth: number;
  /** 지금 파고 있는 층(학년 index) */
  layer: number;
  /** 층 경계의 y(LAYERS + 1개, 맨 위 = 땅, 맨 아래 = 바닥) */
  edges: number[];
  /** 우물 밑바닥과 물낯의 y */
  floorY: number;
  waterY: number;
  mastered: number;
  total: number;
  /** 바닥(고3 끝)까지 팠는지 */
  bottom: boolean;
  gems: WellGem[];
}

export function wellDepth(all: Concept[], concepts: Record<string, ConceptProgress>, grade?: GradeId): number {
  const count = new Array<number>(LAYERS).fill(0);
  const done = new Array<number>(LAYERS).fill(0);
  for (const c of all) {
    const i = gradeIndex(c.grade);
    count[i]++;
    if (concepts[c.id]?.mastered) done[i]++;
  }
  let reached = 0;
  for (let k = LAYERS - 1; k >= 0; k--) {
    if (done[k] > 0) {
      reached = k + 0.5 + (0.5 * done[k]) / count[k];
      break;
    }
  }
  const floor = (grade ? gradeIndex(grade) : 0) + 0.5;
  return Math.min(LAYERS, Math.max(floor, reached));
}

/** 깊이가 속한 층(바닥에 닿은 깊이는 그 위층) */
export function layerOf(depth: number): number {
  return Math.min(LAYERS - 1, Math.max(0, Math.ceil(depth) - 1));
}

/** 층 경계의 y. 지금 파는 층(focus)만 FOCUS_H, 나머지는 남은 높이를 나눈다. */
export function layerEdges(focus: number): number[] {
  const other = (LAYERS * LAYER_H - FOCUS_H) / (LAYERS - 1);
  const ys = [GROUND_Y];
  for (let i = 0; i < LAYERS; i++) ys.push(ys[i] + (i === focus ? FOCUS_H : other));
  ys[LAYERS] = BOTTOM_Y; // 소수 오차 없이 바닥에 맞춘다
  return ys;
}

/** 깊이(층 단위) → 그림의 y */
export function depthToY(depth: number, edges: number[]): number {
  const i = Math.min(LAYERS - 1, Math.max(0, Math.floor(depth)));
  const f = depth - i;
  return f >= 1 ? edges[i + 1] : edges[i] + f * (edges[i + 1] - edges[i]);
}

/** 같은 개념은 늘 같은 자리에 조금씩 비껴 놓는다(id로 정하는 흔들림) */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 층마다 그 학년 개념을 한 자리씩. 같은 갈래끼리 모여 색 줄기(광맥)가 된다. */
export function placeGems(
  all: Concept[],
  concepts: Record<string, ConceptProgress>,
  edges: number[] = layerEdges(0),
  focus = 0,
): WellGem[] {
  const strandOrder = new Map(STRANDS.map((s, i) => [s.id, i]));
  const gems: WellGem[] = [];
  GRADES.forEach((g, li) => {
    const list = all
      .filter((c) => c.grade === g.id)
      .sort((a, b) => (strandOrder.get(a.strand) ?? 0) - (strandOrder.get(b.strand) ?? 0));
    const big = li === focus;
    const top = edges[li];
    const h = edges[li + 1] - top;
    const perSide = Math.ceil(list.length / 2);
    const rows = big ? (perSide <= 6 ? 2 : 3) : perSide <= 8 ? 1 : 2;
    const cols = Math.max(1, Math.ceil(perSide / rows));
    list.forEach((c, i) => {
      const side = i < perSide ? 0 : 1;
      const j = side ? i - perSide : i;
      const r = Math.floor(j / cols);
      const k = j % cols;
      const f = FIELDS[side];
      const dx = (f.x1 - f.x0) / cols;
      const hs = hash(c.id);
      const jx = ((hs & 0xff) / 255 - 0.5) * Math.min(4, dx * 0.3);
      const jy = (((hs >>> 8) & 0xff) / 255 - 0.5) * (big ? 6 : 2);
      const p = concepts[c.id];
      gems.push({
        id: c.id,
        strand: c.strand,
        state: p?.mastered ? "mastered" : p ? "learning" : "none",
        x: f.x0 + dx * (k + 0.5) + jx,
        y: top + (h * (r + 1)) / (rows + 1) + jy,
        focus: big,
      });
    });
  });
  return gems;
}

export function wellModel(all: Concept[], concepts: Record<string, ConceptProgress>, grade?: GradeId): WellModel {
  const depth = wellDepth(all, concepts, grade);
  const layer = layerOf(depth);
  const edges = layerEdges(layer);
  const floorY = depthToY(depth, edges);
  // 물은 판 깊이의 3분의 1쯤(얕을 때도 물낯이 보이게 아주 얇게는 하지 않는다)
  const water = Math.min(24, Math.max(8, (floorY - GROUND_Y) * 0.3));
  const gems = placeGems(all, concepts, edges, layer);
  return {
    depth,
    layer,
    edges,
    floorY,
    waterY: floorY - water,
    mastered: gems.filter((g) => g.state === "mastered").length,
    total: all.length,
    bottom: depth >= LAYERS,
    gems,
  };
}
