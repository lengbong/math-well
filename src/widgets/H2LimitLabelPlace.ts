/**
 * 고2 극한·미분 묶음(H2Limit*, H2DerivUse* 위젯) 공용 도우미. 위젯이 아니다(.ts라 등록되지 않는다).
 * 이름표(kit `Label`)를 점의 어느 쪽에 둘지 고른다: 곡선·직선·축 눈금·다른 점과 겹치지 않는 자리를 찾는다.
 * 후보를 앞에서부터 보고, 겹침이 가장 적은 첫 자리를 돌려준다.
 */
import { autoStep } from "@/widgets/kit";
import type { Place, StageApi, Vec2 } from "@/widgets/kit";

/** 화면(px) 상자 */
export type Box = { x0: number; x1: number; y0: number; y1: number };

export type Obstacles = {
  /** 함수 그래프(수학 좌표) */
  curves?: ((x: number) => number)[];
  /** 선분(수학 좌표) */
  segments?: [Vec2, Vec2][];
  /** 점(수학 좌표) — 반지름 r px(기본 8)의 원으로 본다 */
  points?: Vec2[];
  pointRadius?: number;
  /** 축과 눈금 숫자(x축 아래, y축 왼쪽 띠)를 피한다 */
  axes?: boolean;
  /** 이미 놓은 이름표 상자 */
  boxes?: Box[];
};

/** 글자 폭 어림(px): 한글은 글자 크기만큼, 나머지는 0.58배 */
export function textWidth(text: string, size: number, bold = false): number {
  let w = 0;
  for (const ch of text) w += /[ㄱ-힣]/.test(ch) ? size : ch === " " ? size * 0.3 : size * 0.58;
  return w * (bold ? 1.06 : 1);
}

/** kit Label이 (px, py)에서 place·gap으로 글자를 놓는 자리(어림) */
export function labelBox(px: number, py: number, place: Place, w: number, size: number, gap: number): Box {
  const east = place.includes("e");
  const west = place.includes("w");
  const north = place.startsWith("n");
  const south = place.startsWith("s");
  const g = place.length === 2 ? gap * 0.75 : gap;
  const x = px + (east ? g : west ? -g : 0);
  const y = py + (north ? -g : south ? g : 0);
  const x0 = east ? x : west ? x - w : x - w / 2;
  const y0 = north ? y - size : south ? y : y - size / 2;
  return { x0, x1: x0 + w, y0, y1: y0 + size };
}

const hit = (a: Box, b: Box) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

function segmentHits(b: Box, p: Vec2, q: Vec2): boolean {
  const n = Math.max(8, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4));
  for (let i = 0; i <= n; i++) {
    const x = p[0] + ((q[0] - p[0]) * i) / n;
    const y = p[1] + ((q[1] - p[1]) * i) / n;
    if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) return true;
  }
  return false;
}

function curveHits(s: StageApi, b: Box, f: (x: number) => number): boolean {
  let above = false;
  let below = false;
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const px = b.x0 + ((b.x1 - b.x0) * i) / n;
    const y = f(s.mx(px));
    if (!Number.isFinite(y)) continue;
    const py = s.sy(y);
    if (py > b.y0 && py < b.y1) return true;
    if (py <= b.y0) above = true;
    else below = true;
  }
  // 상자 폭 안에서 곡선이 위에서 아래로 건너가면(가파른 곡선) 겹친다
  return above && below;
}

/** 상자가 장애물과 몇 가지나 겹치는지(무대 밖으로 나가면 큰 벌점) */
export function collisions(s: StageApi, box: Box, ob: Obstacles): number {
  const m = 2;
  const b = { x0: box.x0 - m, x1: box.x1 + m, y0: box.y0 - m, y1: box.y1 + m };
  let n = 0;
  if (box.x0 < s.plot.left || box.x1 > s.plot.right || box.y0 < s.plot.top || box.y1 > s.plot.bottom) n += 10;
  for (const f of ob.curves ?? []) if (curveHits(s, b, f)) n += 2;
  for (const [p, q] of ob.segments ?? []) if (segmentHits(b, s.toSvg(p), s.toSvg(q))) n += 2;
  const r = ob.pointRadius ?? 8;
  for (const p of ob.points ?? []) {
    const [px, py] = s.toSvg(p);
    if (hit(b, { x0: px - r, x1: px + r, y0: py - r, y1: py + r })) n += 3;
  }
  if (ob.axes) {
    const ax = s.sy(0);
    const ay = s.sx(0);
    const hasX = s.yMin <= 0 && s.yMax >= 0;
    const hasY = s.xMin <= 0 && s.xMax >= 0;
    // 축 선
    if (hasX && box.y0 < ax + 2 && box.y1 > ax - 2) n += 2;
    if (hasY && box.x0 < ay + 2 && box.x1 > ay - 2) n += 2;
    // 눈금 숫자: x축 아래·y축 왼쪽. 간격은 kit Axes의 기본 규칙을 따라 어림한다. 원점에는 숫자가 없다
    if (hasX && b.y0 < ax + 20 && b.y1 > ax + 3) {
      const st = Math.max(autoStep(s.unitX, 34), s.xMax - s.xMin >= 5 ? 1 : 0);
      const near = Math.round(s.mx((b.x0 + b.x1) / 2) / st);
      if ([near - 1, near, near + 1].some((k) => k !== 0 && b.x0 < s.sx(k * st) + 10 && b.x1 > s.sx(k * st) - 10)) n += 2;
    }
    if (hasY && b.x0 < ay - 3 && b.x1 > ay - 26) {
      const st = Math.max(autoStep(s.unitY, 26), s.yMax - s.yMin >= 5 ? 1 : 0);
      const near = Math.round(s.my((b.y0 + b.y1) / 2) / st);
      if ([near - 1, near, near + 1].some((k) => k !== 0 && b.y0 < s.sy(k * st) + 8 && b.y1 > s.sy(k * st) - 8)) n += 2;
    }
  }
  for (const o of ob.boxes ?? []) if (hit(b, o)) n += 3;
  return n;
}

/**
 * 수학 좌표 at의 이름표를 어디에 둘지. 겹침이 가장 적은 첫 후보를 돌려준다.
 * maxScore를 주면, 가장 나은 자리도 그보다 많이 겹칠 때 null(그리지 않는 편이 낫다).
 */
export function pickPlace(
  s: StageApi,
  at: Vec2,
  text: string,
  opts: { size?: number; bold?: boolean; gap?: number; candidates: Place[]; maxScore?: number },
  ob: Obstacles,
): { place: Place; box: Box; score: number } | null {
  const size = opts.size ?? 14;
  const gap = opts.gap ?? 8;
  const w = textWidth(text, size, opts.bold);
  const [px, py] = s.toSvg(at);
  let best: { place: Place; box: Box; score: number } | null = null;
  for (const place of opts.candidates) {
    const box = labelBox(px, py, place, w, size, gap);
    const score = collisions(s, box, ob);
    if (!best || score < best.score) best = { place, box, score };
    if (score === 0) break;
  }
  if (best && opts.maxScore != null && best.score > opts.maxScore) return null;
  return best;
}
