/**
 * 소품의 기본 크기(그림 단위, 축척 1 — 초6 친구의 머리 지름이 55쯤)와 여러 개 늘어놓기.
 * 그림 없이 계산만 한다(layout.ts와 props.tsx가 함께 쓴다).
 */
import type { PropId } from "@/content/types";

/** [가로, 세로]. 그림은 아래 가운데가 기준점이고 위로 세로만큼 올라간다 */
export const PROP_SIZES: Record<PropId, readonly [number, number]> = {
  cup: [28, 30],
  bottle: [20, 48],
  pizza: [58, 32],
  cake: [52, 52],
  apple: [26, 30],
  coin: [22, 22],
  bill: [48, 25],
  phone: [22, 40],
  calculator: [30, 42],
  ruler: [72, 12],
  protractor: [62, 32],
  compass: [34, 48],
  map: [58, 42],
  clock: [40, 40],
  calendar: [40, 46],
  dice: [26, 26],
  cards: [36, 42],
  ball: [30, 30],
  bicycle: [78, 44],
  car: [82, 36],
  bus: [112, 57],
  building: [56, 110],
  tree: [62, 92],
  ladder: [34, 100],
  box: [40, 33],
  book: [32, 44],
  barChart: [58, 46],
  pieChart: [44, 44],
  graph: [58, 46],
  scale: [66, 48],
  thermometer: [18, 54],
  trophy: [40, 44],
  flag: [36, 60],
  paper: [34, 44],
  pencil: [66, 10],
};

export interface ItemSpot {
  /** 그 소품의 아래 가운데 */
  x: number;
  y: number;
  /** 축척 */
  k: number;
}

export interface ItemGroup {
  spots: ItemSpot[];
  k: number;
  /** 실제로 그려지는 범위 */
  box: { l: number; t: number; r: number; b: number };
}

/** 한 개를 너무 크게 키우지 않는다 */
const K_MAX = 1.6;

/**
 * 같은 소품 n개(1~12)를 상자 안에 가지런히: 몇 열로 놓을지 모두 따져 가장 크게 그려지는 쪽을 고른다.
 * 아랫줄부터 꽉 채우고, 남는 것은 윗줄 가운데에 놓는다.
 */
export function arrangeItems(item: PropId, count: number, area: { cx: number; bottom: number; w: number; h: number }): ItemGroup {
  const n = Math.max(1, Math.min(12, Math.round(count) || 1));
  const [w, h] = PROP_SIZES[item];
  const gx = w * 0.2;
  const gy = h * 0.16;
  let best = { c: n, r: 1, k: 0 };
  for (let c = 1; c <= n; c++) {
    const r = Math.ceil(n / c);
    // 열을 늘려도 줄 수가 그대로면 더 볼 필요가 없다
    if (c > 1 && Math.ceil(n / (c - 1)) === r) continue;
    const W = c * w + (c - 1) * gx;
    const H = r * h + (r - 1) * gy;
    const k = Math.min(area.w / W, area.h / H, K_MAX);
    if (k > best.k + 1e-9) best = { c, r, k };
  }
  const { c, r, k } = best;
  const spots: ItemSpot[] = [];
  let left = n;
  for (let row = 0; row < r; row++) {
    const inRow = Math.min(c, left);
    left -= inRow;
    const rowW = (inRow * w + (inRow - 1) * gx) * k;
    const y = area.bottom - row * (h + gy) * k;
    for (let i = 0; i < inRow; i++) spots.push({ x: area.cx - rowW / 2 + (w / 2 + i * (w + gx)) * k, y, k });
  }
  const fullW = (Math.min(c, n) * w + (Math.min(c, n) - 1) * gx) * k;
  const fullH = (r * h + (r - 1) * gy) * k;
  return { spots, k, box: { l: area.cx - fullW / 2, r: area.cx + fullW / 2, b: area.bottom, t: area.bottom - fullH } };
}
