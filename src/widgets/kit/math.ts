/**
 * 위젯 kit의 순수 수학 도우미. React와 무관하므로 어디서든(테스트, 퍼즐 goal 함수) 쓸 수 있다.
 */

/** 수학 좌표의 점 [x, y] */
export type Vec2 = [number, number];

export const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const dist = (a: Vec2, b: Vec2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const sameVec = (a: Vec2, b: Vec2, eps = 1e-9) => Math.abs(a[0] - b[0]) < eps && Math.abs(a[1] - b[1]) < eps;

/** 0.1 + 0.2 같은 부동소수 찌꺼기를 지운다(−0도 0으로). */
export function cleanFloat(v: number): number {
  if (!Number.isFinite(v)) return v;
  if (Math.abs(v) < 1e-12) return 0;
  return parseFloat(v.toPrecision(12));
}

/** step 간격(기준점 origin)으로 반올림 */
export function roundTo(v: number, step: number, origin = 0): number {
  if (!(step > 0)) return v;
  return cleanFloat(Math.round((v - origin) / step) * step + origin);
}

/** step의 소수 자릿수(0.25 → 2). 표시 자릿수를 정할 때 쓴다. */
export function decimalsOf(step: number): number {
  if (!Number.isFinite(step) || Number.isInteger(step)) return 0;
  const s = cleanFloat(step).toString();
  if (s.includes("e-")) return Number(s.split("e-")[1]);
  return s.split(".")[1]?.length ?? 0;
}

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) [a, b] = [b, a % b];
  return a;
}

/**
 * 실수를 가장 가까운 분수로(연분수 근사). 분모가 maxDen을 넘지 않고, 오차 tol 안이면 정확한 분수로 본다.
 * 반환값 exact=false면 근사일 뿐이니 소수로 보여 주는 편이 정직하다.
 */
export function toFraction(x: number, maxDen = 100, tol = 1e-9): { n: number; d: number; exact: boolean } {
  if (!Number.isFinite(x)) return { n: x, d: 1, exact: false };
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  let h0 = 0, h1 = 1, k0 = 1, k1 = 0; // 수렴분수
  let r = ax;
  for (let i = 0; i < 32; i++) {
    const a = Math.floor(r);
    const h2 = a * h1 + h0;
    const k2 = a * k1 + k0;
    if (k2 > maxDen) break;
    h0 = h1; h1 = h2; k0 = k1; k1 = k2;
    if (Math.abs(ax - h1 / k1) <= tol * Math.max(1, ax)) break;
    const frac = r - a;
    if (frac < 1e-12) break;
    r = 1 / frac;
  }
  if (k1 === 0) return { n: sign * Math.round(ax), d: 1, exact: false };
  return { n: sign * h1, d: k1, exact: Math.abs(ax - h1 / k1) <= tol * Math.max(1, ax) };
}

/* ───────── 눈금 ───────── */

/** 1·2·5×10ⁿ 중 raw 이상인 가장 작은 "좋은" 간격 */
export function niceStep(raw: number): number {
  if (!(raw > 0) || !Number.isFinite(raw)) return 1;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / mag;
  return cleanFloat((n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag);
}

/** 한 단위가 pxPerUnit 픽셀일 때 눈금 사이가 minPx 이상 되는 좋은 간격 */
export const autoStep = (pxPerUnit: number, minPx: number) => niceStep(minPx / Math.max(pxPerUnit, 1e-9));

/** [min, max] 안의 step 배수들 */
export function ticks(min: number, max: number, step: number, origin = 0): number[] {
  if (!(step > 0)) return [];
  const out: number[] = [];
  const start = Math.ceil((min - origin) / step - 1e-9);
  const end = Math.floor((max - origin) / step + 1e-9);
  if (end - start > 2000) return out; // 실수로 너무 촘촘하게 준 경우
  for (let i = start; i <= end; i++) out.push(cleanFloat(origin + i * step));
  return out;
}

/* ───────── 끌기: snap ───────── */

/**
 * 끌린 점을 어디에 맞출지.
 * - 숫자: x·y 모두 그 간격의 격자
 * - [sx, sy]: 축마다 다른 간격(0이면 그 축은 맞추지 않음)
 * - 함수: 마음대로
 */
export type Snap = number | Vec2 | ((p: Vec2) => Vec2);

export function applySnap(p: Vec2, snap?: Snap): Vec2 {
  if (snap == null) return p;
  if (typeof snap === "function") return snap(p);
  const [sx, sy] = typeof snap === "number" ? [snap, snap] : snap;
  return [sx > 0 ? roundTo(p[0], sx) : p[0], sy > 0 ? roundTo(p[1], sy) : p[1]];
}

/** 정해 둔 점들 중 radius(수학 단위) 안에 있는 가장 가까운 점에 붙는다. 없으면 그대로(또는 fallback). */
export function snapToPoints(points: Vec2[], radius = Infinity, fallback?: Snap): (p: Vec2) => Vec2 {
  return (p) => {
    let best: Vec2 | null = null;
    let bd = radius;
    for (const q of points) {
      const d = dist(p, q);
      if (d <= bd) {
        bd = d;
        best = q;
      }
    }
    return best ? [best[0], best[1]] : applySnap(p, fallback);
  };
}

/* ───────── 끌기: 제약(constraint) ───────── */

/**
 * 제약 = 점을 허용된 곳으로 옮기는 함수(사영).
 * along이 있으면 키보드 화살표가 그 길을 따라 움직인다(원, 그래프처럼 사영만으로는 걸리는 경우).
 */
export interface Constraint {
  (p: Vec2): Vec2;
  /** dir: +1(→·↑) / −1(←·↓), step: 키보드 한 걸음(x 단위) */
  along?: (p: Vec2, dir: 1 | -1, step: number) => Vec2;
}

const withAlong = (fn: (p: Vec2) => Vec2, along?: Constraint["along"]): Constraint => {
  const c = fn as Constraint;
  if (along) c.along = along;
  return c;
};

/** 직사각형 범위 안 */
export const inBox = (xMin: number, xMax: number, yMin: number, yMax: number): Constraint =>
  withAlong((p) => [clamp(p[0], xMin, xMax), clamp(p[1], yMin, yMax)]);

/** 가로선 y = y0 위(수직선의 점). 위·아래 화살표도 x를 움직인다. */
export const onHorizontal = (y0 = 0, xMin = -Infinity, xMax = Infinity): Constraint =>
  withAlong(
    (p) => [clamp(p[0], xMin, xMax), y0],
    (p, dir, step) => [clamp(p[0] + dir * step, xMin, xMax), y0],
  );

/** 세로선 x = x0 위 */
export const onVertical = (x0 = 0, yMin = -Infinity, yMax = Infinity): Constraint =>
  withAlong(
    (p) => [x0, clamp(p[1], yMin, yMax)],
    (p, dir, step) => [x0, clamp(p[1] + dir * step, yMin, yMax)],
  );

function projectT(p: Vec2, a: Vec2, b: Vec2): number {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = dx * dx + dy * dy;
  return L === 0 ? 0 : ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L;
}

/** 두 점 a, b를 지나는 직선 위 */
export const onLine = (a: Vec2, b: Vec2): Constraint =>
  withAlong(
    (p) => {
      const t = projectT(p, a, b);
      return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
    },
    (p, dir, step) => {
      const L = dist(a, b) || 1;
      let ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      if (ux < 0 || (ux === 0 && uy < 0)) [ux, uy] = [-ux, -uy]; // →가 오른쪽(또는 위)으로
      return [p[0] + dir * step * ux, p[1] + dir * step * uy];
    },
  );

/** 선분 ab 위 */
export const onSegment = (a: Vec2, b: Vec2): Constraint => {
  const line = onLine(a, b);
  const clampT = (p: Vec2): Vec2 => {
    const t = clamp(projectT(p, a, b), 0, 1);
    return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
  };
  return withAlong(clampT, (p, dir, step) => clampT(line.along!(p, dir, step)));
};

/** 중심 c, 반지름 r인 원 위. 화살표는 원을 따라 돈다(→·↑ = 시계 반대 방향). */
export const onCircle = (c: Vec2, r: number): Constraint =>
  withAlong(
    (p) => {
      const ang = Math.atan2(p[1] - c[1], p[0] - c[0]) || 0;
      return [c[0] + r * Math.cos(ang), c[1] + r * Math.sin(ang)];
    },
    (p, dir, step) => {
      const ang = Math.atan2(p[1] - c[1], p[0] - c[0]) + (dir * step) / Math.max(r, 1e-9);
      return [c[0] + r * Math.cos(ang), c[1] + r * Math.sin(ang)];
    },
  );

/** 함수 y = f(x)의 그래프 위(x만 자유). */
export const onGraph = (f: (x: number) => number, xMin = -Infinity, xMax = Infinity): Constraint => {
  const at = (x: number): Vec2 => {
    const cx = clamp(x, xMin, xMax);
    return [cx, f(cx)];
  };
  return withAlong(
    (p) => at(p[0]),
    (p, dir, step) => at(p[0] + dir * step),
  );
};

/** 여러 제약을 차례로 적용(마지막 것의 along을 쓴다). */
export const combine = (...cs: Constraint[]): Constraint => {
  const last = [...cs].reverse().find((c) => c.along);
  return withAlong(
    (p) => cs.reduce((q, c) => c(q), p),
    last?.along ? (p, dir, step) => cs.reduce((q, c) => c(q), last.along!(p, dir, step)) : undefined,
  );
};

/* ───────── 기하 ───────── */

/** 꼭짓점 v에서 a, b로 가는 두 반직선 사이의 각(도, 0~180) */
export function angleDeg(v: Vec2, a: Vec2, b: Vec2): number {
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  const a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
  let d = Math.abs(a2 - a1);
  if (d > Math.PI) d = 2 * Math.PI - d;
  return (d * 180) / Math.PI;
}
