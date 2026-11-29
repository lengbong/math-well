/**
 * 고2 적분 위젯(H2Integral*)이 함께 쓰는 다항식 계산. 위젯이 아니다(.ts라 등록되지 않는다).
 * 다항식은 오름차순 계수 배열: [c0, c1, c2, …] = c0 + c1·x + c2·x² + …
 */
import { cleanFloat } from "@/widgets/kit";

export type Poly = number[];

export const isPoly = (v: unknown): v is Poly => Array.isArray(v) && v.length > 0 && v.every((k) => typeof k === "number" && Number.isFinite(k));

export function pEval(c: Poly, x: number): number {
  let y = 0;
  for (let i = c.length - 1; i >= 0; i--) y = y * x + c[i];
  return y;
}

/** 도함수의 계수 */
export const pDer = (c: Poly): Poly => (c.length <= 1 ? [0] : c.slice(1).map((k, i) => cleanFloat(k * (i + 1))));

/** 부정적분 하나(적분상수 C)의 계수 */
export const pInt = (c: Poly, C = 0): Poly => [C, ...c.map((k, i) => cleanFloat(k / (i + 1)))];

export const pSub = (p: Poly, q: Poly): Poly =>
  Array.from({ length: Math.max(p.length, q.length) }, (_, i) => cleanFloat((p[i] ?? 0) - (q[i] ?? 0)));

/** 두 다항식이 같은가(끝의 0은 무시) */
export const pEqual = (p: Poly, q: Poly, eps = 1e-9) => pSub(p, q).every((k) => Math.abs(k) < eps);

/** ∫_a^b p(x) dx = F(b) − F(a) */
export const pIntegral = (c: Poly, a: number, b: number) => {
  const F = pInt(c);
  return cleanFloat(pEval(F, b) - pEval(F, a));
};

/** 분수에 가까우면 그 분수로(분모 24 이하). 근을 깔끔히 */
function niceRoot(x: number, c: Poly): number {
  for (let d = 1; d <= 24; d++) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-6 && Math.abs(pEval(c, n / d)) < 1e-9) return n / d;
  }
  return cleanFloat(x);
}

/** (lo, hi) 안의 실근(부호가 바뀌는 곳과 접하는 곳). 작은 것부터. */
export function pRoots(c: Poly, lo: number, hi: number): number[] {
  const N = 1200;
  const out: number[] = [];
  const push = (r: number) => {
    const v = niceRoot(r, c);
    if (v > lo + 1e-9 && v < hi - 1e-9 && !out.some((u) => Math.abs(u - v) < 1e-6)) out.push(v);
  };
  let x0 = lo;
  let y0 = pEval(c, x0);
  for (let i = 1; i <= N; i++) {
    const x1 = lo + ((hi - lo) * i) / N;
    const y1 = pEval(c, x1);
    if (Math.abs(y1) < 1e-12) push(x1);
    else if (y0 * y1 < 0) {
      let l = x0, h = x1, yl = y0;
      for (let k = 0; k < 60; k++) {
        const m = (l + h) / 2;
        const ym = pEval(c, m);
        if (yl * ym <= 0) h = m;
        else {
          l = m;
          yl = ym;
        }
      }
      push((l + h) / 2);
    }
    x0 = x1;
    y0 = y1;
  }
  // 접하는 근(부호가 안 바뀜): 도함수의 근 중 값이 0인 것
  if (c.length > 2) {
    const d = pDer(c);
    for (const r of pRoots(d, lo, hi)) if (Math.abs(pEval(c, r)) < 1e-9) push(r);
  }
  return out.sort((u, v) => u - v);
}

/** ∫_a^b |p(x)| dx: 부호가 바뀌는 곳에서 나눠 더한다 */
export function pAbsIntegral(c: Poly, a: number, b: number): number {
  if (a === b) return 0;
  const [lo, hi] = a < b ? [a, b] : [b, a];
  const cuts = [lo, ...pRoots(c, lo, hi), hi];
  let s = 0;
  for (let i = 0; i + 1 < cuts.length; i++) s += Math.abs(pIntegral(c, cuts[i], cuts[i + 1]));
  return cleanFloat(s);
}
