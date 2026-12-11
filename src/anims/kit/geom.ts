/**
 * 좌표 도우미. 장면 좌표는 SVG 그대로 — 왼쪽 위가 (0, 0), x는 오른쪽, **y는 아래로** 커진다.
 * 수학 좌표(y가 위로)가 필요하면 coordWindow(좌표 창)를 쓴다.
 */
import type { Pt } from "./time";

export type { Pt };

/** 소수 둘째 자리까지(그림 좌표를 짧고 안정되게) */
export const r2 = (n: number) => {
  const v = Math.round(n * 100) / 100;
  return Object.is(v, -0) ? 0 : v;
};

export const add = (a: Pt, b: Pt): [number, number] => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: Pt, b: Pt): [number, number] => [a[0] - b[0], a[1] - b[1]];
export const scale = (a: Pt, k: number): [number, number] => [a[0] * k, a[1] * k];
export const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const mid = (a: Pt, b: Pt): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/**
 * 중심 c에서 반지름 r, 각 angle(라디안)인 점. 각은 **수학처럼**: 0 = 오른쪽, 반시계 방향이 +
 * (화면 y가 아래로 커지므로 sin 쪽을 빼 준다).
 */
export const polar = (c: Pt, r: number, angle: number): [number, number] => [c[0] + r * Math.cos(angle), c[1] - r * Math.sin(angle)];

/** 점을 중심 c 둘레로 angle(라디안, 반시계 +)만큼 돌린다 */
export function rotate(p: Pt, c: Pt, angle: number): [number, number] {
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [c[0] + dx * cos + dy * sin, c[1] - dx * sin + dy * cos];
}

/** polygon/polyline의 points 문자열 */
export const pts = (points: readonly Pt[]) => points.map((p) => `${r2(p[0])},${r2(p[1])}`).join(" ");

/** 점 목록을 잇는 path d (closed면 닫는다) */
export const pathOf = (points: readonly Pt[], closed = false) =>
  points.length ? `M${points.map((p) => `${r2(p[0])} ${r2(p[1])}`).join("L")}${closed ? "Z" : ""}` : "";

/** 원호 path d — 중심 c, 반지름 r, 각 a0 → a1(라디안, 반시계 +). 부채꼴이면 sector=true */
export function arcPath(c: Pt, r: number, a0: number, a1: number, sector = false): string {
  const s = polar(c, r, a0);
  const e = polar(c, r, a1);
  const sweep = a1 > a0 ? 0 : 1; // 화면 좌표에서 반시계 = sweep 0
  const large = Math.abs(a1 - a0) % (2 * Math.PI) > Math.PI ? 1 : 0;
  if (Math.abs(a1 - a0) >= 2 * Math.PI - 1e-9) {
    // 한 바퀴: 반원 두 개로
    const m = polar(c, r, a0 + Math.PI);
    return `M${r2(s[0])} ${r2(s[1])}A${r2(r)} ${r2(r)} 0 1 ${sweep} ${r2(m[0])} ${r2(m[1])}A${r2(r)} ${r2(r)} 0 1 ${sweep} ${r2(s[0])} ${r2(s[1])}${sector ? "Z" : ""}`;
  }
  const arc = `A${r2(r)} ${r2(r)} 0 ${large} ${sweep} ${r2(e[0])} ${r2(e[1])}`;
  return sector ? `M${r2(c[0])} ${r2(c[1])}L${r2(s[0])} ${r2(s[1])}${arc}Z` : `M${r2(s[0])} ${r2(s[1])}${arc}`;
}

/** 다각형 넓이(점 순서와 상관없이 양수) */
export function polygonArea(points: readonly Pt[]): number {
  let s = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

/**
 * 화면에 쓸 수. 음수는 진짜 빼기 기호(−), 소수는 digits자리에서 반올림하고 끝의 0은 지운다.
 * 예: num(-2.50) → "−2.5", num(1/3, 2) → "0.33"
 */
export function num(n: number, digits = 2): string {
  const v = Math.round(n * 10 ** digits) / 10 ** digits;
  const s = Math.abs(v).toFixed(digits).replace(/\.?0+$/, "");
  return v < 0 && s !== "0" ? `−${s}` : s;
}
